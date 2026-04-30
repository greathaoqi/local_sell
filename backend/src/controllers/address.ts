import type { Request, Response } from 'express';
import { AddressModel } from '../models/address.js';
import type { ApiResponse, AuthRequest } from '../middleware/auth.js';

export const AddressController = {
  async list(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const addresses = await AddressModel.findByUserId(userId);
    const response: ApiResponse = { success: true, data: addresses };
    res.json(response);
  },

  async create(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { name, phone, address, latitude, longitude, tag, is_default } = req.body;

    if (!name || !phone || !address) {
      const response: ApiResponse = { success: false, error: '请填写完整信息' };
      return res.status(400).json(response);
    }

    const newAddress = await AddressModel.create({
      user_id: userId,
      name,
      phone,
      address,
      latitude,
      longitude,
      tag,
      is_default,
    });

    const response: ApiResponse = { success: true, data: newAddress, message: '添加成功' };
    res.json(response);
  },

  async update(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;
    const data = req.body;

    const address = await AddressModel.update(id, userId, data);

    if (!address) {
      const response: ApiResponse = { success: false, error: '地址不存在' };
      return res.status(404).json(response);
    }

    const response: ApiResponse = { success: true, data: address, message: '更新成功' };
    res.json(response);
  },

  async delete(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;

    const success = await AddressModel.delete(id, userId);

    if (!success) {
      const response: ApiResponse = { success: false, error: '删除失败' };
      return res.status(400).json(response);
    }

    const response: ApiResponse = { success: true, message: '删除成功' };
    res.json(response);
  },

  async setDefault(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;

    const address = await AddressModel.setDefault(id, userId);

    if (!address) {
      const response: ApiResponse = { success: false, error: '设置失败' };
      return res.status(400).json(response);
    }

    const response: ApiResponse = { success: true, data: address, message: '设置成功' };
    res.json(response);
  },
};
