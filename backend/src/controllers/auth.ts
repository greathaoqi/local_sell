import type { Request, Response } from 'express';
import { AuthService } from '../services/auth.js';
import type { ApiResponse } from '../types/index.js';

export const AuthController = {
  // 微信登录
  async wxLogin(req: Request, res: Response) {
    const { code } = req.body;

    if (!code) {
      const response: ApiResponse = { success: false, error: '缺少微信登录code' };
      return res.status(400).json(response);
    }

    const result = await AuthService.wxLogin(code);
    return res.json(result);
  },

  // 手机号登录
  async phoneLogin(req: Request, res: Response) {
    const { phone, code } = req.body;

    if (!phone || !code) {
      const response: ApiResponse = { success: false, error: '缺少手机号或验证码' };
      return res.status(400).json(response);
    }

    const result = await AuthService.phoneLogin(phone, code);
    return res.json(result);
  },

  // 发送验证码
  async sendCode(req: Request, res: Response) {
    const { phone } = req.body;

    if (!phone) {
      const response: ApiResponse = { success: false, error: '缺少手机号' };
      return res.status(400).json(response);
    }

    const result = await AuthService.sendSmsCode(phone);
    return res.json(result);
  },

  // 管理员登录
  async adminLogin(req: Request, res: Response) {
    const { username, password } = req.body;

    if (!username || !password) {
      const response: ApiResponse = { success: false, error: '缺少用户名或密码' };
      return res.status(400).json(response);
    }

    const result = await AuthService.adminLogin(username, password);
    return res.json(result);
  },

  // 获取当前用户信息
  async me(req: Request, res: Response) {
    const user = (req as any).user;
    if (!user) {
      const response: ApiResponse = { success: false, error: '未认证' };
      return res.status(401).json(response);
    }

    // 根据角色获取用户详情
    // TODO: 实现用户详情获取
    const response: ApiResponse = { success: true, data: user };
    return res.json(response);
  },
};