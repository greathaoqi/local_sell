import { query, queryOne } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';

export type PaymentStatus = 'pending' | 'success' | 'failed';

export interface Payment {
  id: string;
  order_id: string;
  trade_no: string;
  amount: number;
  status: PaymentStatus;
  channel: string;
  paid_at?: Date;
  created_at: Date;
}

export const PaymentModel = {
  async findById(id: string): Promise<Payment | null> {
    return queryOne<Payment>('SELECT * FROM payments WHERE id = $1', [id]);
  },

  async findByOrderId(orderId: string): Promise<Payment | null> {
    return queryOne<Payment>('SELECT * FROM payments WHERE order_id = $1', [orderId]);
  },

  async findByTradeNo(tradeNo: string): Promise<Payment | null> {
    return queryOne<Payment>('SELECT * FROM payments WHERE trade_no = $1', [tradeNo]);
  },

  async create(data: { order_id: string; amount: number; channel?: string }): Promise<Payment> {
    const id = uuidv4();
    const tradeNo = 'PAY' + dayjs().format('YYYYMMDDHHmmss') + Math.random().toString(36).slice(2, 8).toUpperCase();

    const result = await queryOne<Payment>(
      `INSERT INTO payments (id, order_id, trade_no, amount, status, channel)
       VALUES ($1, $2, $3, $4, 'pending', $5)
       RETURNING *`,
      [id, data.order_id, tradeNo, data.amount, data.channel || 'mock']
    );
    return result!;
  },

  async updateStatus(id: string, status: PaymentStatus): Promise<Payment | null> {
    const now = dayjs().toISOString();
    const fields = status === 'success' ? 'status = $1, paid_at = $2' : 'status = $1';
    const values = status === 'success' ? [status, now, id] : [status, id];

    return queryOne<Payment>(
      `UPDATE payments SET ${fields} WHERE id = $${values.length} RETURNING *`,
      values
    );
  },
};
