import { query, queryOne } from '../config/database.js';
import type { Merchant } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

export const MerchantModel = {
  async findById(id: string): Promise<Merchant | null> {
    return queryOne<Merchant>('SELECT * FROM merchants WHERE id = $1', [id]);
  },

  async findByUserId(userId: string): Promise<Merchant | null> {
    return queryOne<Merchant>('SELECT * FROM merchants WHERE user_id = $1', [userId]);
  },

  async create(data: {
    user_id: string;
    name: string;
    phone: string;
    address: string;
    latitude: number;
    longitude: number;
    category_id: string;
    description?: string;
    logo?: string;
  }): Promise<Merchant> {
    const id = uuidv4();
    const result = await queryOne<Merchant>(
      `INSERT INTO merchants (id, user_id, name, phone, address, location, category_id, description, logo, status)
       VALUES ($1, $2, $3, $4, $5, ST_SetSRID(ST_MakePoint($7, $6), 4326), $8, $9, $10, 'pending')
       RETURNING *`,
      [id, data.user_id, data.name, data.phone, data.address, data.latitude, data.longitude, data.category_id, data.description, data.logo]
    );
    return result!;
  },

  async update(id: string, data: Partial<Merchant>): Promise<Merchant | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(data)) {
      if (key !== 'id' && key !== 'created_at' && value !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    return queryOne<Merchant>(
      `UPDATE merchants SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
  },

  async list(options: { category_id?: string; status?: string; limit?: number; offset?: number }): Promise<Merchant[]> {
    const conditions: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (options.category_id) {
      conditions.push(`category_id = $${paramIndex}`);
      values.push(options.category_id);
      paramIndex++;
    }

    if (options.status) {
      conditions.push(`status = $${paramIndex}`);
      values.push(options.status);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limitClause = options.limit ? `LIMIT $${paramIndex}` : '';
    if (options.limit) values.push(options.limit);

    return query<Merchant>(
      `SELECT * FROM merchants ${whereClause} ORDER BY rating DESC, created_at DESC ${limitClause}`,
      values
    );
  },
};
