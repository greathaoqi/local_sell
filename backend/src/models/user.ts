import { query, queryOne } from '../config/database.js';
import type { User } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

export const UserModel = {
  async findById(id: string): Promise<User | null> {
    return queryOne<User>('SELECT * FROM users WHERE id = $1', [id]);
  },

  async findByOpenid(openid: string): Promise<User | null> {
    return queryOne<User>('SELECT * FROM users WHERE openid = $1', [openid]);
  },

  async findByPhone(phone: string): Promise<User | null> {
    return queryOne<User>('SELECT * FROM users WHERE phone = $1', [phone]);
  },

  async create(data: { openid?: string; phone?: string; nickname?: string; avatar?: string }): Promise<User> {
    const id = uuidv4();
    const result = await queryOne<User>(
      `INSERT INTO users (id, openid, phone, nickname, avatar, status)
       VALUES ($1, $2, $3, $4, $5, 'active')
       RETURNING *`,
      [id, data.openid, data.phone, data.nickname, data.avatar]
    );
    return result!;
  },

  async update(id: string, data: Partial<User>): Promise<User | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(data)) {
      if (key !== 'id' && key !== 'created_at') {
        fields.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    return queryOne<User>(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
  },
};
