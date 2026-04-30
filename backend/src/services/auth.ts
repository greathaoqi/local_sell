import bcryptjs from 'bcryptjs';
import { UserModel } from '../models/user.js';
import { AdminModel } from '../models/admin.js';
import { generateToken } from '../middleware/auth.js';
import { queryOne } from '../config/database.js';
import axios from 'axios';
import { env } from '../config/index.js';
import type { ApiResponse } from '../types/index.js';

const SALT_ROUNDS = 10;

export const AuthService = {
  // 微信登录
  async wxLogin(code: string): Promise<ApiResponse<{ token: string; user: unknown }>> {
    // 获取openid
    const wxRes = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
      params: {
        appid: env.wechat.appId,
        secret: env.wechat.secret,
        js_code: code,
        grant_type: 'authorization_code',
      },
    });

    if (wxRes.data.errcode) {
      return { success: false, error: `微信登录失败: ${wxRes.data.errmsg}` };
    }

    const openid = wxRes.data.openid;

    // 查找或创建用户
    let user = await UserModel.findByOpenid(openid);
    if (!user) {
      user = await UserModel.create({ openid });
    }

    const token = generateToken(user.id, 'user');
    return { success: true, data: { token, user } };
  },

  // 手机号登录（商家）
  async phoneLogin(phone: string, code: string): Promise<ApiResponse<{ token: string; user: unknown }>> {
    // 模拟验证码验证（生产环境需接入短信服务）
    if (code !== '123456') {
      return { success: false, error: '验证码错误' };
    }

    let user = await UserModel.findByPhone(phone);
    if (!user) {
      user = await UserModel.create({ phone });
    }

    const token = generateToken(user.id, 'user');
    return { success: true, data: { token, user } };
  },

  // 管理员登录
  async adminLogin(username: string, password: string): Promise<ApiResponse<{ token: string; admin: unknown }>> {
    const admin = await AdminModel.findByUsername(username);

    if (!admin) {
      return { success: false, error: '用户名不存在' };
    }

    const isValid = await bcryptjs.compare(password, admin.password_hash);
    if (!isValid) {
      return { success: false, error: '密码错误' };
    }

    const token = generateToken(admin.id, 'admin');
    return {
      success: true,
      data: {
        token,
        admin: { id: admin.id, username: admin.username, role: admin.role },
      },
    };
  },

  // 创建管理员
  async createAdmin(username: string, password: string, role: 'super_admin' | 'admin' = 'admin'): Promise<ApiResponse<unknown>> {
    const existing = await AdminModel.findByUsername(username);
    if (existing) {
      return { success: false, error: '用户名已存在' };
    }

    const passwordHash = await bcryptjs.hash(password, SALT_ROUNDS);
    const admin = await AdminModel.create({ username, passwordHash, role });

    return { success: true, data: admin };
  },

  // 发送验证码（模拟）
  async sendSmsCode(phone: string): Promise<ApiResponse<{ code: string }>> {
    // 生产环境接入短信服务
    const mockCode = '123456';
    // 存储到Redis（生产环境）
    console.log(`[模拟] 发送验证码 ${mockCode} 到 ${phone}`);
    return { success: true, data: { code: mockCode }, message: '验证码已发送（模拟）' };
  },
};