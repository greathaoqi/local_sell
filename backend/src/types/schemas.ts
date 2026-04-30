import { z } from 'zod';

// 用户登录Schema
export const userLoginSchema = z.object({
  code: z.string().optional(), // 微信登录code
  phone: z.string().optional(), // 手机号登录
  code_verifier: z.string().optional(), // 验证码
});

// 商家登录Schema
export const merchantLoginSchema = z.object({
  phone: z.string().min(11, '手机号格式不正确'),
  code: z.string().length(6, '验证码为6位'),
});

// 管理员登录Schema
export const adminLoginSchema = z.object({
  username: z.string().min(1, '用户名不能为空'),
  password: z.string().min(6, '密码至少6位'),
});

// 商家入驻申请Schema
export const merchantApplySchema = z.object({
  name: z.string().min(2, '店铺名称至少2个字符'),
  phone: z.string().min(11, '手机号格式不正确'),
  address: z.string().min(5, '地址至少5个字符'),
  latitude: z.number(),
  longitude: z.number(),
  category_id: z.string(),
  description: z.string().optional(),
  logo: z.string().optional(),
});

// 类型导出
export type UserLoginInput = z.infer<typeof userLoginSchema>;
export type MerchantLoginInput = z.infer<typeof merchantLoginSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
export type MerchantApplyInput = z.infer<typeof merchantApplySchema>;
