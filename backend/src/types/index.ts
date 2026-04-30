// 用户角色
export type UserRole = 'user' | 'merchant' | 'admin';

// 用户状态
export type UserStatus = 'active' | 'inactive' | 'banned';

// 商家状态
export type MerchantStatus = 'pending' | 'approved' | 'rejected' | 'disabled';

// 订单状态
export type OrderStatus = 'pending' | 'paid' | 'accepted' | 'preparing' | 'delivering' | 'completed' | 'cancelled';

// 基础实体接口
export interface BaseEntity {
  id: string;
  created_at: Date;
  updated_at: Date;
}

// 用户实体
export interface User extends BaseEntity {
  openid?: string;
  phone?: string;
  nickname?: string;
  avatar?: string;
  status: UserStatus;
}

// 商家实体
export interface Merchant extends BaseEntity {
  user_id: string;
  name: string;
  logo?: string;
  description?: string;
  category_id: string;
  phone: string;
  address: string;
  latitude: number;
  longitude: number;
  business_hours?: string;
  delivery_radius: number;
  min_order_amount: number;
  delivery_fee: number;
  status: MerchantStatus;
  rating: number;
}

// 管理员实体
export interface Admin extends BaseEntity {
  username: string;
  password_hash: string;
  role: 'super_admin' | 'admin';
}

// JWT Payload
export interface JwtPayload {
  userId: string;
  role: UserRole;
  iat: number;
  exp: number;
}

// API响应格式
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// 分页参数
export interface Pagination {
  page: number;
  pageSize: number;
}

// 分页响应
export interface PaginatedResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
