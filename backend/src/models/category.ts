import { query, queryOne } from '../config/database.js';
import type { Category } from '../types/index.js';

export const CategoryModel = {
  async list(): Promise<Category[]> {
    return query<Category>(
      `SELECT id, name, icon, sort_order, parent_id
       FROM categories
       ORDER BY sort_order ASC`
    );
  },

  async findById(id: string): Promise<Category | null> {
    return queryOne<Category>('SELECT * FROM categories WHERE id = $1', [id]);
  },
};

export interface Category {
  id: string;
  name: string;
  icon?: string;
  sort_order: number;
  parent_id?: string;
}
