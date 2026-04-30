import { query, queryOne } from '../config/database.js';

export interface ProductCategory {
  id: string;
  merchant_id: string;
  name: string;
  sort_order: number;
}

export interface Product {
  id: string;
  merchant_id: string;
  category_id: string;
  name: string;
  description?: string;
  image?: string;
  price: number;
  original_price?: number;
  stock: number;
  unit?: string;
  sales: number;
  status: string;
  sort_order: number;
}

export const ProductCategoryModel = {
  async findByMerchantId(merchantId: string): Promise<ProductCategory[]> {
    return query<ProductCategory>(
      `SELECT id, merchant_id, name, sort_order
       FROM product_categories
       WHERE merchant_id = $1
       ORDER BY sort_order ASC`,
      [merchantId]
    );
  },

  async create(data: { merchant_id: string; name: string; sort_order?: number }): Promise<ProductCategory> {
    const result = await queryOne<ProductCategory>(
      `INSERT INTO product_categories (merchant_id, name, sort_order)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [data.merchant_id, data.name, data.sort_order || 0]
    );
    return result!;
  },
};

export const ProductModel = {
  async findById(id: string): Promise<Product | null> {
    return queryOne<Product>('SELECT * FROM products WHERE id = $1', [id]);
  },

  async findByMerchantId(merchantId: string, categoryId?: string): Promise<Product[]> {
    const conditions = ['merchant_id = $1', "status = 'active'"];
    const values: unknown[] = [merchantId];

    if (categoryId) {
      conditions.push('category_id = $2');
      values.push(categoryId);
    }

    return query<Product>(
      `SELECT * FROM products WHERE ${conditions.join(' AND ')}
       ORDER BY sort_order ASC, created_at DESC`,
      values
    );
  },

  async list(options: { merchantId?: string; keyword?: string; page?: number; pageSize?: number }): Promise<{ list: Product[]; total: number }> {
    const page = options.page || 1;
    const pageSize = options.pageSize || 20;
    const offset = (page - 1) * pageSize;
    const conditions: string[] = ["status = 'active'"];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (options.merchantId) {
      conditions.push(`merchant_id = $${paramIndex}`);
      values.push(options.merchantId);
      paramIndex++;
    }

    if (options.keyword) {
      conditions.push(`name ILIKE $${paramIndex}`);
      values.push(`%${options.keyword}%`);
      paramIndex++;
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const countResult = await queryOne<{ count: string }>(
      `SELECT COUNT(*)::text as count FROM products ${whereClause}`,
      values
    );
    const total = parseInt(countResult?.count || '0', 10);

    const list = await query<Product>(
      `SELECT * FROM products ${whereClause}
       ORDER BY sort_order ASC, sales DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...values, pageSize, offset]
    );

    return { list, total };
  },

  async updateStock(id: string, quantity: number): Promise<void> {
    await query(
      `UPDATE products SET stock = stock - $1, sales = sales + $1 WHERE id = $2`,
      [quantity, id]
    );
  },
};
