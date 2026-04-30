import { query, queryOne } from '../config/database.js';
import type { Admin } from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

export const AdminModel = {
  async findById(id: string): Promise<Admin | null> {
    return queryOne<Admin>('SELECT * FROM admins WHERE id = $1', [id]);
  },

  async findByUsername(username: string): Promise<Admin | null> {
    return queryOne<Admin>('SELECT * FROM admins WHERE username = $1', [username]);
  },

  async create(data: { username: string; passwordHash: string; role?: 'super_admin' | 'admin' }): Promise<Admin> {
    const id = uuidv4();
    const result = await queryOne<Admin>(
      `INSERT INTO admins (id, username, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, role, created_at, updated_at`,
      [id, data.username, data.passwordHash, data.role || 'admin']
    );
    return result!;
  },
};
