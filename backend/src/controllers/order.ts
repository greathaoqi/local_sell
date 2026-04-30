import type { Request, Response } from 'express';
import { OrderModel, type OrderStatus } from '../models/order.js';
import { OrderService } from '../services/order.js';
import type { ApiResponse, PaginatedResponse } from '../types/index.js';
import type { AuthRequest } from '../middleware/auth.js';

export const OrderController = {
  async list(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { status, page = '1', pageSize = '10' } = req.query;

    const { list, total } = await OrderModel.findByUserId(userId, {
      status: status as OrderStatus,
      page: parseInt(page as string, 10),
      pageSize: parseInt(pageSize as string, 10),
    });

    const response: ApiResponse<PaginatedResponse<typeof list[0]>> = {
      success: true,
      data: { list, total, page: parseInt(page as string, 10), pageSize: parseInt(pageSize as string, 10) },
    };
    res.json(response);
  },

  async detail(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;

    const order = await OrderModel.findById(id);

    if (!order) {
      const response: ApiResponse = { success: false, error: '订单不存在' };
      return res.status(404).json(response);
    }

    if (order.user_id !== userId) {
      const response: ApiResponse = { success: false, error: '无权查看此订单' };
      return res.status(403).json(response);
    }

    const items = await OrderModel.getOrderItems(id);

    const response: ApiResponse = { success: true, data: { ...order, items } };
    res.json(response);
  },

  async create(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { merchant_id, items, delivery_address, remark } = req.body;

    if (!merchant_id || !items?.length || !delivery_address) {
      const response: ApiResponse = { success: false, error: '缺少必要参数' };
      return res.status(400).json(response);
    }

    const result = await OrderService.createOrder(userId, {
      merchant_id,
      items,
      delivery_address,
      remark,
    });

    res.json(result);
  },

  async pay(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;

    const result = await OrderService.payOrder(userId, id);
    res.json(result);
  },

  async cancel(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;

    const order = await OrderModel.findById(id);

    if (!order) {
      const response: ApiResponse = { success: false, error: '订单不存在' };
      return res.status(404).json(response);
    }

    if (order.user_id !== userId) {
      const response: ApiResponse = { success: false, error: '无权操作此订单' };
      return res.status(403).json(response);
    }

    if (!['pending', 'paid'].includes(order.status)) {
      const response: ApiResponse = { success: false, error: '订单状态不允许取消' };
      return res.status(400).json(response);
    }

    const result = await OrderService.updateOrderStatus(id, 'cancelled');
    res.json(result);
  },

  async review(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;
    const { rating, review } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      const response: ApiResponse = { success: false, error: '请选择1-5星评分' };
      return res.status(400).json(response);
    }

    const result = await OrderService.addReview(userId, id, rating, review);
    res.json(result);
  },

  // 商家端：获取订单列表
  async merchantList(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { status, page = '1', pageSize = '10' } = req.query;

    // 获取商家ID
    const { MerchantModel } = await import('../models/merchant.js');
    const merchant = await MerchantModel.findByUserId(userId);

    if (!merchant) {
      const response: ApiResponse = { success: false, error: '您还不是商家' };
      return res.status(403).json(response);
    }

    const { list, total } = await OrderModel.findByMerchantId(merchant.id, {
      status: status as OrderStatus,
      page: parseInt(page as string, 10),
      pageSize: parseInt(pageSize as string, 10),
    });

    const response: ApiResponse<PaginatedResponse<typeof list[0]>> = {
      success: true,
      data: { list, total, page: parseInt(page as string, 10), pageSize: parseInt(pageSize as string, 10) },
    };
    res.json(response);
  },

  // 商家端：接单
  async accept(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;

    const order = await OrderModel.findById(id);

    if (!order) {
      const response: ApiResponse = { success: false, error: '订单不存在' };
      return res.status(404).json(response);
    }

    // 验证商家身份
    const { MerchantModel } = await import('../models/merchant.js');
    const merchant = await MerchantModel.findByUserId(userId);

    if (!merchant || merchant.id !== order.merchant_id) {
      const response: ApiResponse = { success: false, error: '无权操作此订单' };
      return res.status(403).json(response);
    }

    const result = await OrderService.updateOrderStatus(id, 'accepted');
    res.json(result);
  },

  // 商家端：开始配送
  async startDelivery(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;

    const order = await OrderModel.findById(id);

    if (!order) {
      const response: ApiResponse = { success: false, error: '订单不存在' };
      return res.status(404).json(response);
    }

    const { MerchantModel } = await import('../models/merchant.js');
    const merchant = await MerchantModel.findByUserId(userId);

    if (!merchant || merchant.id !== order.merchant_id) {
      const response: ApiResponse = { success: false, error: '无权操作此订单' };
      return res.status(403).json(response);
    }

    const result = await OrderService.updateOrderStatus(id, 'delivering');
    res.json(result);
  },

  // 商家端：完成订单
  async complete(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;

    const order = await OrderModel.findById(id);

    if (!order) {
      const response: ApiResponse = { success: false, error: '订单不存在' };
      return res.status(404).json(response);
    }

    const { MerchantModel } = await import('../models/merchant.js');
    const merchant = await MerchantModel.findByUserId(userId);

    if (!merchant || merchant.id !== order.merchant_id) {
      const response: ApiResponse = { success: false, error: '无权操作此订单' };
      return res.status(403).json(response);
    }

    const result = await OrderService.updateOrderStatus(id, 'completed');
    res.json(result);
  },
};
