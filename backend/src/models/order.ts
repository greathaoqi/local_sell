import { query, queryOne, pool } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';

export type OrderStatus = 'pending' | 'paid' | 'accepted' | 'preparing' | 'delivering' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  order_no: string;
  user_id: string;
  merchant_id: string;
  type: 'delivery' | 'service';
  status: OrderStatus;
  total_amount: number;
  delivery_fee: number;
  final_amount: number;
  delivery_address: {
    name: string;
    phone: string;
    address: string;
    latitude?: number;
    longitude?: number;
  };
  remark?: string;
  rating?: number;
  review?: string;
  created_at: Date;
  paid_at?: Date;
  completed_at?: Date;
  cancelled_at?: Date;
  items?: OrderItem[];
  merchant?: {
    id: string;
    name: string;
    logo?: string;
  };
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_image?: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export const OrderModel = {
  async findById(id: string): Promise<Order | null> {
    return queryOne<Order>('SELECT * FROM orders WHERE id = $1', [id]);
  },

  async findByOrderNo(orderNo: string): Promise<Order | null> {
    return queryOne<Order>('SELECT * FROM orders WHERE order_no = $1', [orderNo]);
  },

  async findByUserId(userId: string, options?: { status?: OrderStatus; page?: number; pageSize?: number }): Promise<{ list: Order[]; total: number }> {
    const page = options?.page || 1;
    const pageSize = options?.pageSize || 10;
    const offset = (page - 1) * pageSize;
    const conditions = ['user_id = $1'];
    const values: unknown[] = [userId];
    let paramIndex = 2;

    if (options?.status) {
      conditions.push(`status = $${paramIndex}`);
      values.push(options.status);
      paramIndex++;
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const countResult = await queryOne<{ count: string }>(
      `SELECT COUNT(*)::text as count FROM orders ${whereClause}`,
      values
    );
    const total = parseInt(countResult?.count || '0', 10);

    const list = await query<Order>(
      `SELECT o.*, m.name as merchant_name, m.logo as merchant_logo
       FROM orders o
       LEFT JOIN merchants m ON o.merchant_id = m.id
       ${whereClause}
       ORDER BY o.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...values, pageSize, offset]
    );

    // 获取订单商品
    for (const order of list) {
      (order as any).items = await this.getOrderItems(order.id);
      (order as any).merchant = { id: order.merchant_id, name: (order as any).merchant_name, logo: (order as any).merchant_logo };
    }

    return { list, total };
  },

  async findByMerchantId(merchantId: string, options?: { status?: OrderStatus; page?: number; pageSize?: number }): Promise<{ list: Order[]; total: number }> {
    const page = options?.page || 1;
    const pageSize = options?.pageSize || 10;
    const offset = (page - 1) * pageSize;
    const conditions = ['merchant_id = $1'];
    const values: unknown[] = [merchantId];
    let paramIndex = 2;

    if (options?.status) {
      conditions.push(`status = $${paramIndex}`);
      values.push(options.status);
      paramIndex++;
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const countResult = await queryOne<{ count: string }>(
      `SELECT COUNT(*)::text as count FROM orders ${whereClause}`,
      values
    );
    const total = parseInt(countResult?.count || '0', 10);

    const list = await query<Order>(
      `SELECT * FROM orders ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...values, pageSize, offset]
    );

    for (const order of list) {
      (order as any).items = await this.getOrderItems(order.id);
    }

    return { list, total };
  },

  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return query<OrderItem>('SELECT * FROM order_items WHERE order_id = $1', [orderId]);
  },

  async create(data: {
    user_id: string;
    merchant_id: string;
    items: { product_id: string; quantity: number }[];
    delivery_address: Order['delivery_address'];
    remark?: string;
  }): Promise<Order> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // 获取商品信息
      const productIds = data.items.map(i => i.product_id);
      const productsResult = await client.query(
        `SELECT id, name, image, price, stock FROM products WHERE id = ANY($1)`,
        [productIds]
      );
      const products = productsResult.rows;

      // 计算金额
      let totalAmount = 0;
      const orderItems: { product_id: string; name: string; image: string; price: number; quantity: number; subtotal: number }[] = [];

      for (const item of data.items) {
        const product = products.find(p => p.id === item.product_id);
        if (!product) {
          throw new Error(`商品 ${item.product_id} 不存在`);
        }
        if (product.stock >= 0 && product.stock < item.quantity) {
          throw new Error(`商品 ${product.name} 库存不足`);
        }
        const subtotal = parseFloat(product.price) * item.quantity;
        totalAmount += subtotal;
        orderItems.push({
          product_id: product.id,
          name: product.name,
          image: product.image,
          price: parseFloat(product.price),
          quantity: item.quantity,
          subtotal,
        });
      }

      // 获取商家配送费
      const merchantResult = await client.query(
        'SELECT delivery_fee, min_order_amount FROM merchants WHERE id = $1',
        [data.merchant_id]
      );
      const merchant = merchantResult.rows[0];
      if (!merchant) {
        throw new Error('商家不存在');
      }

      const deliveryFee = parseFloat(merchant.delivery_fee || 0);
      const finalAmount = totalAmount + deliveryFee;

      // 生成订单号
      const orderNo = dayjs().format('YYYYMMDDHHmmss') + Math.random().toString(36).slice(2, 8).toUpperCase();

      // 创建订单
      const orderResult = await client.query<Order>(
        `INSERT INTO orders (id, order_no, user_id, merchant_id, type, status, total_amount, delivery_fee, final_amount, delivery_address, remark)
         VALUES ($1, $2, $3, $4, 'delivery', 'pending', $5, $6, $7, $8, $9)
         RETURNING *`,
        [uuidv4(), orderNo, data.user_id, data.merchant_id, totalAmount, deliveryFee, finalAmount, JSON.stringify(data.delivery_address), data.remark]
      );
      const order = orderResult.rows[0];

      // 创建订单商品
      for (const item of orderItems) {
        await client.query(
          `INSERT INTO order_items (id, order_id, product_id, product_name, product_image, price, quantity, subtotal)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [uuidv4(), order.id, item.product_id, item.name, item.image, item.price, item.quantity, item.subtotal]
        );

        // 扣减库存
        await client.query(
          'UPDATE products SET stock = stock - $1, sales = sales + $1 WHERE id = $2',
          [item.quantity, item.product_id]
        );
      }

      await client.query('COMMIT');
      return order;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async updateStatus(id: string, status: OrderStatus): Promise<Order | null> {
    const now = dayjs().toISOString();
    let updateFields = 'status = $1, updated_at = CURRENT_TIMESTAMP';
    const values: unknown[] = [status, id];

    if (status === 'paid') {
      updateFields += ', paid_at = $3';
      values.push(now);
    } else if (status === 'completed') {
      updateFields += ', completed_at = $3';
      values.push(now);
    } else if (status === 'cancelled') {
      updateFields += ', cancelled_at = $3';
      values.push(now);
    }

    return queryOne<Order>(
      `UPDATE orders SET ${updateFields} WHERE id = $2 RETURNING *`,
      values
    );
  },

  async addReview(id: string, rating: number, review: string): Promise<Order | null> {
    return queryOne<Order>(
      `UPDATE orders SET rating = $1, review = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *`,
      [rating, review, id]
    );
  },

  async cancelExpiredOrders(): Promise<number> {
    // 取消30分钟未支付的订单
    const result = await query(
      `UPDATE orders SET status = 'cancelled', cancelled_at = CURRENT_TIMESTAMP
       WHERE status = 'pending' AND created_at < NOW() - INTERVAL '30 minutes'
       RETURNING id`
    );
    return result.length;
  },
};
