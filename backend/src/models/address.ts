import { query, queryOne } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export interface Address {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  address: string;
  latitude?: number;
  longitude?: number;
  is_default: boolean;
  tag?: string;
  created_at: Date;
  updated_at: Date;
}

export const AddressModel = {
  async findById(id: string): Promise<Address | null> {
    return queryOne<Address>('SELECT * FROM addresses WHERE id = $1', [id]);
  },

  async findByUserId(userId: string): Promise<Address[]> {
    return query<Address>(
      `SELECT * FROM addresses WHERE user_id = $1
       ORDER BY is_default DESC, created_at DESC`,
      [userId]
    );
  },

  async create(data: {
    user_id: string;
    name: string;
    phone: string;
    address: string;
    latitude?: number;
    longitude?: number;
    tag?: string;
    is_default?: boolean;
  }): Promise<Address> {
    const id = uuidv4();
    const client = await (await import('../config/database.js')).pool.connect();

    try {
      await client.query('BEGIN');

      // 如果设置为默认，先取消其他默认地址
      if (data.is_default) {
        await client.query(
          'UPDATE addresses SET is_default = false WHERE user_id = $1',
          [data.user_id]
        );
      }

      const result = await client.query<Address>(
        `INSERT INTO addresses (id, user_id, name, phone, address, latitude, longitude, tag, is_default)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [id, data.user_id, data.name, data.phone, data.address, data.latitude, data.longitude, data.tag, data.is_default || false]
      );

      await client.query('COMMIT');
      return result.rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async update(id: string, userId: string, data: Partial<Address>): Promise<Address | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(data)) {
      if (key !== 'id' && key !== 'user_id' && key !== 'created_at' && value !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id, userId);

    return queryOne<Address>(
      `UPDATE addresses SET ${fields.join(', ')} WHERE id = $${paramIndex} AND user_id = $${paramIndex + 1} RETURNING *`,
      values
    );
  },

  async delete(id: string, userId: string): Promise<boolean> {
    const result = await queryOne<Address>(
      'DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );
    return !!result;
  },

  async setDefault(id: string, userId: string): Promise<Address | null> {
    const client = await (await import('../config/database.js')).pool.connect();

    try {
      await client.query('BEGIN');

      await client.query(
        'UPDATE addresses SET is_default = false WHERE user_id = $1',
        [userId]
      );

      const result = await client.query<Address>(
        `UPDATE addresses SET is_default = true, updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND user_id = $2
         RETURNING *`,
        [id, userId]
      );

      await client.query('COMMIT');
      return result.rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },
};
