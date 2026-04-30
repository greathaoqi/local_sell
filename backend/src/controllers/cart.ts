import type { Request, Response } from 'express';
import { CartModel } from '../models/cart.js';
import { ProductModel } from '../models/product.js';
import type { ApiResponse, AuthRequest } from '../middleware/auth.js';

export const CartController = {
  async list(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { merchantId } = req.query;

    let cartItems;
    if (merchantId) {
      cartItems = await CartModel.findByUserAndMerchant(userId, merchantId as string);
    } else {
      cartItems = await CartModel.findByUserId(userId);
    }

    const response: ApiResponse = { success: true, data: cartItems };
    res.json(response);
  },

  async add(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { product_id, quantity = 1, merchant_id } = req.body;

    if (!product_id || !merchant_id) {
      const response: ApiResponse = { success: false, error: '缺少商品或商家信息' };
      return res.status(400).json(response);
    }

    // 检查商品是否存在
    const product = await ProductModel.findById(product_id);
    if (!product) {
      const response: ApiResponse = { success: false, error: '商品不存在' };
      return res.status(404).json(response);
    }

    if (product.stock >= 0 && product.stock < quantity) {
      const response: ApiResponse = { success: false, error: '库存不足' };
      return res.status(400).json(response);
    }

    const cartItem = await CartModel.add({
      user_id: userId,
      merchant_id,
      product_id,
      quantity,
    });

    const response: ApiResponse = { success: true, data: cartItem, message: '添加成功' };
    res.json(response);
  },

  async updateQuantity(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;
    const { quantity } = req.body;

    if (quantity < 1) {
      const response: ApiResponse = { success: false, error: '数量不能小于1' };
      return res.status(400).json(response);
    }

    const cartItem = await CartModel.updateQuantity(id, quantity);
    const response: ApiResponse = { success: true, data: cartItem };
    res.json(response);
  },

  async updateSelected(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;
    const { selected } = req.body;

    const cartItem = await CartModel.updateSelected(id, selected);
    const response: ApiResponse = { success: true, data: cartItem };
    res.json(response);
  },

  async delete(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { id } = req.params;

    const success = await CartModel.delete(id, userId);

    if (!success) {
      const response: ApiResponse = { success: false, error: '删除失败' };
      return res.status(400).json(response);
    }

    const response: ApiResponse = { success: true, message: '删除成功' };
    res.json(response);
  },

  async clear(req: Request, res: Response) {
    const userId = (req as AuthRequest).user.userId;
    const { merchantId } = req.query;

    if (merchantId) {
      await CartModel.clearByUserAndMerchant(userId, merchantId as string);
    } else {
      await CartModel.clearByUser(userId);
    }

    const response: ApiResponse = { success: true, message: '清空成功' };
    res.json(response);
  },
};
