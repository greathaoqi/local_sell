import { query, queryOne } from '../config/database.js';

export interface Merchant {
  id: string;
  user_id?: string;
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
  status: string;
  rating: number;
  distance?: number;
}

export const MerchantModel = {
  async findById(id: string): Promise<Merchant | null> {
    return queryOne<Merchant>(
      `SELECT id, user_id, name, logo, description, category_id, phone, address,
              ST_Y(location::geometry) as latitude, ST_X(location::geometry) as longitude,
              business_hours, delivery_radius, min_order_amount, delivery_fee, status, rating
       FROM merchants WHERE id = $1`,
      [id]
    );
  },

  async findByUserId(userId: string): Promise<Merchant | null> {
    return queryOne<Merchant>(
      `SELECT id, user_id, name, logo, description, category_id, phone, address,
              ST_Y(location::geometry) as latitude, ST_X(location::geometry) as longitude,
              business_hours, delivery_radius, min_order_amount, delivery_fee, status, rating
       FROM merchants WHERE user_id = $1`,
      [userId]
    );
  },

  async list(options: {
    category_id?: string;
    keyword?: string;
    lat?: number;
    lng?: number;
    page?: number;
    pageSize?: number;
  }): Promise<{ list: Merchant[]; total: number }> {
    const page = options.page || 1;
    const pageSize = options.pageSize || 20;
    const offset = (page - 1) * pageSize;
    const conditions: string[] = ["status = 'approved'"];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (options.category_id) {
      conditions.push(`category_id = $${paramIndex}`);
      values.push(options.category_id);
      paramIndex++;
    }

    if (options.keyword) {
      conditions.push(`name ILIKE $${paramIndex}`);
      values.push(`%${options.keyword}%`);
      paramIndex++;
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    // 获取总数
    const countResult = await queryOne<{ count: string }>(
      `SELECT COUNT(*)::text as count FROM merchants ${whereClause}`,
      values
    );
    const total = parseInt(countResult?.count || '0', 10);

    // 获取列表，支持距离排序
    let distanceSelect = '';
    let distanceOrder = '';
    if (options.lat && options.lng) {
      distanceSelect = `, ST_Distance(
        location,
        ST_SetSRID(ST_MakePoint(${options.lng}, ${options.lat}), 4326)
      )::numeric(10,2) as distance`;
      distanceOrder = 'ORDER BY distance ASC';
    }

    const list = await query<Merchant>(
      `SELECT id, name, logo, description, category_id, phone, address,
              delivery_radius, min_order_amount, delivery_fee, rating
              ${distanceSelect}
       FROM merchants ${whereClause}
       ${distanceOrder || 'ORDER BY rating DESC, created_at DESC'}
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...values, pageSize, offset]
    );

    return { list, total };
  },
};
