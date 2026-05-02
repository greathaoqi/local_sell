import { OrderModel, type Order, type OrderStatus } from '../models/order.js';
import { PaymentModel } from '../models/payment.js';
import { CartModel } from '../models/cart.js';
import { io, broadcastToRoom } from '../index.js';
import type { ApiResponse } from '../types/index.js';

export const OrderService = {
  async createOrder(userId: string, data: {
    merchant_id: string;
    items: { product_id: string; quantity: number }[];
    delivery_address: Order['delivery_address'];
    remark?: string;
  }): Promise<ApiResponse<Order>> {
    try {
      const order = await OrderModel.create({
        user_id: userId,
        merchant_id: data.merchant_id,
        items: data.items,
        delivery_address: data.delivery_address,
        remark: data.remark,
      });

      // 清空购物车
      await CartModel.clearByUserAndMerchant(userId, data.merchant_id);

      // 通知商家有新订单
      this.pushNewOrder(data.merchant_id, order);

      return { success: true, data: order, message: '订单创建成功' };
    } catch (err: any) {
      return { success: false, error: err.message || '订单创建失败' };
    }
  },

  async payOrder(userId: string, orderId: string): Promise<ApiResponse<{ payment: any; order: Order }>> {
    const order = await OrderModel.findById(orderId);

    if (!order) {
      return { success: false, error: '订单不存在' };
    }

    if (order.user_id !== userId) {
      return { success: false, error: '无权操作此订单' };
    }

    if (order.status !== 'pending') {
      return { success: false, error: '订单状态不允许支付' };
    }

    // 创建支付记录
    const payment = await PaymentModel.create({
      order_id: orderId,
      amount: order.final_amount,
      channel: 'mock',
    });

    // 模拟支付成功
    await PaymentModel.updateStatus(payment.id, 'success');
    const updatedOrder = await OrderModel.updateStatus(orderId, 'paid');

    // 推送订单状态
    this.pushOrderStatus(orderId, 'paid');

    return {
      success: true,
      data: {
        payment: { ...payment, status: 'success' },
        order: updatedOrder!,
      },
      message: '支付成功',
    };
  },

  async updateOrderStatus(orderId: string, status: OrderStatus, operatorId?: string): Promise<ApiResponse<Order>> {
    const order = await OrderModel.findById(orderId);

    if (!order) {
      return { success: false, error: '订单不存在' };
    }

    // 状态流转校验
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      pending: ['paid', 'cancelled'],
      paid: ['accepted', 'cancelled'],
      accepted: ['preparing', 'cancelled'],
      preparing: ['delivering', 'cancelled'],
      delivering: ['completed', 'cancelled'],
      completed: [],
      cancelled: [],
    };

    if (!validTransitions[order.status]?.includes(status)) {
      return { success: false, error: `订单状态不能从 ${order.status} 变更为 ${status}` };
    }

    const updatedOrder = await OrderModel.updateStatus(orderId, status);

    // 推送订单状态
    this.pushOrderStatus(orderId, status);

    return { success: true, data: updatedOrder!, message: '状态更新成功' };
  },

  async addReview(userId: string, orderId: string, rating: number, review: string): Promise<ApiResponse<Order>> {
    const order = await OrderModel.findById(orderId);

    if (!order) {
      return { success: false, error: '订单不存在' };
    }

    if (order.user_id !== userId) {
      return { success: false, error: '无权操作此订单' };
    }

    if (order.status !== 'completed') {
      return { success: false, error: '只能评价已完成的订单' };
    }

    if (order.rating) {
      return { success: false, error: '订单已评价' };
    }

    const updatedOrder = await OrderModel.addReview(orderId, rating, review);

    return { success: true, data: updatedOrder!, message: '评价成功' };
  },

  pushOrderStatus(orderId: string, status: OrderStatus, data?: any) {
    // Socket.io for web admin
    io.to(`order:${orderId}`).emit('order-status', {
      orderId,
      status,
      timestamp: new Date().toISOString(),
      ...data,
    });

    // Native WebSocket for mini program
    broadcastToRoom(`order:${orderId}`, 'order-status', {
      orderId,
      status,
      timestamp: new Date().toISOString(),
      ...data,
    });
  },

  pushNewOrder(merchantId: string, order: Order) {
    // Socket.io for web admin
    io.to(`merchant:${merchantId}`).emit('new-order', order);

    // Native WebSocket for mini program
    broadcastToRoom(`merchant:${merchantId}`, 'new-order', {
      orderId: order.id,
      orderNo: order.order_no,
      amount: order.total_amount,
      customerName: order.delivery_address?.name || '顾客',
      itemsCount: order.items?.length || 0,
      status: order.status,
    });
  },
};
