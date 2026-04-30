import type { Request, Response } from 'express';
import { MerchantModel } from '../models/merchant.js';
import { ProductCategoryModel, ProductModel } from '../models/product.js';
import { query, queryOne } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';
import type { ApiResponse } from '../types/index.js';
import type { AuthRequest } from '../middleware/auth.js';

export const ShopController = {
  // 获取当前商家信息
  async info(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const merchant = await MerchantModel.findByUserId(userId);

    if (!merchant) {
      return res.json({ success: true, data: null, message: '您还不是商家' });
    }

    res.json({ success: true, data: merchant });
  },

  // 申请入驻
  async apply(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { name, phone, address, latitude, longitude, category_id, description, logo } = req.body;

    if (!name || !phone || !address || !category_id) {
      return res.status(400).json({ success: false, error: '请填写完整信息' });
    }

    // 检查是否已申请
    const existing = await MerchantModel.findByUserId(userId);
    if (existing) {
      return res.status(400).json({ success: false, error: '您已申请过入驻' });
    }

    const merchant = await MerchantModel.create({
      user_id: userId,
      name,
      phone,
      address,
      latitude,
      longitude,
      category_id,
      description,
      logo,
    });

    res.json({ success: true, data: merchant, message: '申请已提交，等待审核' });
  },

  // 更新店铺信息
  async update(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const merchant = await MerchantModel.findByUserId(userId);

    if (!merchant) {
      return res.status(403).json({ success: false, error: '您还不是商家' });
    }

    const { name, phone, address, business_hours, delivery_radius, min_order_amount, delivery_fee } = req.body;
    const updated = await MerchantModel.update(merchant.id, {
      name,
      phone,
      address,
      business_hours,
      delivery_radius,
      min_order_amount,
      delivery_fee,
    });

    res.json({ success: true, data: updated });
  },

  // 切换营业状态
  async toggleStatus(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const merchant = await MerchantModel.findByUserId(userId);

    if (!merchant) {
      return res.status(403).json({ success: false, error: '您还不是商家' });
    }

    const newStatus = merchant.status === 'approved' ? 'disabled' : 'approved';
    const updated = await MerchantModel.update(merchant.id, { status: newStatus });
    res.json({ success: true, data: updated });
  },

  // 商品分类管理
  async listCategories(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const merchant = await MerchantModel.findByUserId(userId);

    if (!merchant) {
      return res.status(403).json({ success: false, error: '您还不是商家' });
    }

    const categories = await ProductCategoryModel.findByMerchantId(merchant.id);
    res.json({ success: true, data: categories });
  },

  async createCategory(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const merchant = await MerchantModel.findByUserId(userId);

    if (!merchant) {
      return res.status(403).json({ success: false, error: '您还不是商家' });
    }

    const { name, sort_order } = req.body;
    const category = await ProductCategoryModel.create({
      merchant_id: merchant.id,
      name,
      sort_order,
    });

    res.json({ success: true, data: category });
  },

  // 商品管理
  async listProducts(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const merchant = await MerchantModel.findByUserId(userId);

    if (!merchant) {
      return res.status(403).json({ success: false, error: '您还不是商家' });
    }

    const products = await ProductModel.findByMerchantId(merchant.id);
    res.json({ success: true, data: products });
  },

  async createProduct(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const merchant = await MerchantModel.findByUserId(userId);

    if (!merchant) {
      return res.status(403).json({ success: false, error: '您还不是商家' });
    }

    const { category_id, name, description, image, price, original_price, stock, unit } = req.body;

    const result = await queryOne<any>(
      `INSERT INTO products (id, merchant_id, category_id, name, description, image, price, original_price, stock, unit, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'active')
       RETURNING *`,
      [uuidv4(), merchant.id, category_id, name, description, image, price, original_price, stock || -1, unit]
    );

    res.json({ success: true, data: result });
  },

  async updateProduct(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const merchant = await MerchantModel.findByUserId(userId);
    const { id } = req.params;

    if (!merchant) {
      return res.status(403).json({ success: false, error: '您还不是商家' });
    }

    const { name, description, image, price, original_price, stock, status } = req.body;

    const result = await queryOne<any>(
      `UPDATE products SET name = COALESCE($1, name), description = COALESCE($2, description),
       image = COALESCE($3, image), price = COALESCE($4, price), original_price = COALESCE($5, original_price),
       stock = COALESCE($6, stock), status = COALESCE($7, status), updated_at = CURRENT_TIMESTAMP
       WHERE id = $8 AND merchant_id = $9 RETURNING *`,
      [name, description, image, price, original_price, stock, status, id, merchant.id]
    );

    res.json({ success: true, data: result });
  },

  // 数据统计
  async stats(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const merchant = await MerchantModel.findByUserId(userId);

    if (!merchant) {
      return res.status(403).json({ success: false, error: '您还不是商家' });
    }

    // 今日数据
    const todayStats = await queryOne<any>(
      `SELECT COUNT(*) as order_count, COALESCE(SUM(final_amount), 0) as revenue
       FROM orders WHERE merchant_id = $1 AND DATE(created_at) = CURRENT_DATE`,
      [merchant.id]
    );

    // 总数据
    const totalStats = await queryOne<any>(
      `SELECT COUNT(*) as total_orders, COALESCE(SUM(final_amount), 0) as total_revenue
       FROM orders WHERE merchant_id = $1`,
      [merchant.id]
    );

    res.json({
      success: true,
      data: {
        today: { orders: parseInt(todayStats?.order_count || '0'), revenue: parseFloat(todayStats?.revenue || '0') },
        total: { orders: parseInt(totalStats?.total_orders || '0'), revenue: parseFloat(totalStats?.total_revenue || '0') },
      },
    });
  },
};
