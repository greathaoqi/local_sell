import type { Request, Response } from 'express';
import { MerchantModel } from '../models/merchant.js';
import { OrderModel } from '../models/order.js';
import { query, queryOne } from '../config/database.js';
import type { ApiResponse } from '../types/index.js';
import type { AuthRequest } from '../middleware/auth.js';

export const AdminController = {
  // 商家审核列表
  async merchants(req: Request, res: Response) {
    const { status, page = '1', pageSize = '10' } = req.query;

    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (status) {
      conditions.push(`status = $${paramIndex}`);
      values.push(status);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (parseInt(page as string, 10) - 1) * parseInt(pageSize as string, 10);

    const countResult = await queryOne<{ count: string }>(
      `SELECT COUNT(*)::text as count FROM merchants ${whereClause}`,
      values
    );
    const total = parseInt(countResult?.count || '0', 10);

    const list = await query(
      `SELECT * FROM merchants ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...values, parseInt(pageSize as string, 10), offset]
    );

    res.json({ success: true, data: { list, total, page: parseInt(page as string, 10), pageSize: parseInt(pageSize as string, 10) } });
  },

  // 审核通过
  async approveMerchant(req: Request, res: Response) {
    const { id } = req.params;
    const adminId = (req as AuthRequest).user.userId;

    const result = await queryOne<any>(
      `UPDATE merchants SET status = 'approved', reviewed_by = $1, reviewed_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`,
      [adminId, id]
    );

    if (!result) {
      return res.status(404).json({ success: false, error: '商家不存在' });
    }

    res.json({ success: true, data: result, message: '审核通过' });
  },

  // 审核拒绝
  async rejectMerchant(req: Request, res: Response) {
    const { id } = req.params;
    const { reason } = req.body;
    const adminId = (req as AuthRequest).user.userId;

    const result = await queryOne<any>(
      `UPDATE merchants SET status = 'rejected', reject_reason = $1, reviewed_by = $2, reviewed_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *`,
      [reason, adminId, id]
    );

    if (!result) {
      return res.status(404).json({ success: false, error: '商家不存在' });
    }

    res.json({ success: true, data: result, message: '已拒绝' });
  },

  // 订单列表
  async orders(req: Request, res: Response) {
    const { status, page = '1', pageSize = '10' } = req.query;

    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (status) {
      conditions.push(`status = $${paramIndex}`);
      values.push(status);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (parseInt(page as string, 10) - 1) * parseInt(pageSize as string, 10);

    const countResult = await queryOne<{ count: string }>(
      `SELECT COUNT(*)::text as count FROM orders ${whereClause}`,
      values
    );
    const total = parseInt(countResult?.count || '0', 10);

    const list = await query(
      `SELECT o.*, m.name as merchant_name, u.nickname as user_name
       FROM orders o
       LEFT JOIN merchants m ON o.merchant_id = m.id
       LEFT JOIN users u ON o.user_id = u.id
       ${whereClause}
       ORDER BY o.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...values, parseInt(pageSize as string, 10), offset]
    );

    res.json({ success: true, data: { list, total, page: parseInt(page as string, 10), pageSize: parseInt(pageSize as string, 10) } });
  },

  // 平台数据统计
  async stats(req: Request, res: Response) {
    // 今日数据
    const todayOrders = await queryOne<any>(
      `SELECT COUNT(*) as count, COALESCE(SUM(final_amount), 0) as revenue
       FROM orders WHERE DATE(created_at) = CURRENT_DATE`
    );

    // 商家统计
    const merchantStats = await queryOne<any>(
      `SELECT COUNT(*) FILTER (WHERE status = 'approved') as active,
              COUNT(*) FILTER (WHERE status = 'pending') as pending,
              COUNT(*) as total FROM merchants`
    );

    // 用户统计
    const userStats = await queryOne<any>(
      `SELECT COUNT(*) as total FROM users`
    );

    res.json({
      success: true,
      data: {
        today: {
          orders: parseInt(todayOrders?.count || '0'),
          revenue: parseFloat(todayOrders?.revenue || '0'),
        },
        merchants: {
          total: parseInt(merchantStats?.total || '0'),
          active: parseInt(merchantStats?.active || '0'),
          pending: parseInt(merchantStats?.pending || '0'),
        },
        users: {
          total: parseInt(userStats?.total || '0'),
        },
      },
    });
  },
};
