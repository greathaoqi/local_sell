import type { Request, Response } from 'express';
import { ServiceCategoryModel, ServiceModel, ServiceOrderModel } from '../models/service.js';
import type { ApiResponse } from '../types/index.js';
import type { AuthRequest } from '../middleware/auth.js';

export const ServiceController = {
  async categories(req: Request, res: Response) {
    const categories = await ServiceCategoryModel.list();
    res.json({ success: true, data: categories });
  },

  async list(req: Request, res: Response) {
    const { category_id } = req.query;
    const services = await ServiceModel.list(category_id as string);
    res.json({ success: true, data: services });
  },

  async detail(req: Request, res: Response) {
    const { id } = req.params;
    const service = await ServiceModel.findById(id);
    if (!service) {
      return res.status(404).json({ success: false, error: '服务不存在' });
    }
    res.json({ success: true, data: service });
  },

  async myOrders(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const orders = await ServiceOrderModel.findByUserId(userId);
    res.json({ success: true, data: orders });
  },

  async createOrder(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { service_id, appointment_time, address, contact_name, contact_phone, remark } = req.body;

    if (!service_id || !appointment_time || !address || !contact_name || !contact_phone) {
      return res.status(400).json({ success: false, error: '缺少必要参数' });
    }

    try {
      const order = await ServiceOrderModel.create({
        user_id: userId,
        service_id,
        appointment_time,
        address,
        contact_name,
        contact_phone,
        remark,
      });
      res.json({ success: true, data: order, message: '预约成功' });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  },

  async cancelOrder(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;

    const order = await ServiceOrderModel.updateStatus(id, 'cancelled');
    if (!order) {
      return res.status(404).json({ success: false, error: '订单不存在' });
    }
    res.json({ success: true, message: '取消成功' });
  },
};
