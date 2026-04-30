import { query, queryOne } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export interface CartItem {
  id: string;
  user_id: string;
  merchant_id: string;
  product_id: string;
  quantity: number;
  selected: boolean;
  product?: {
    id: string;
    name: string;
    image?: string;
    price: number;
    stock: number;
  };
  created_at: Date;
  updated_at: Date;
}

export const CartModel = {
  async findByUserId(userId: string): Promise<CartItem[]> {
    return query<CartItem>(
      `SELECT c.*, p.id as product_id, p.name as product_name, p.image as product_image,
              p.price as product_price, p.stock as product_stock
       FROM cart_items c
       LEFT JOIN products p ON c.product_id = p.id
       WHERE c.user_id = $1
       ORDER BY c.created_at DESC`,
      [userId]
    );
  },

  async findByUserAndMerchant(userId: string, merchantId: string): Promise<CartItem[]> {
    return query<CartItem>(
      `SELECT c.*, p.id as product_id, p.name as product_name, p.image as product_image,
              p.price as product_price, p.stock as product_stock
       FROM cart_items c
       LEFT JOIN products p ON c.product_id = p.id
       WHERE c.user_id = $1 AND c.merchant_id = $2
       ORDER BY c.created_at DESC`,
      [userId, merchantId]
    );
  },

  async findByUserAndProduct(userId: string, productId: string): Promise<CartItem | null> {
    return queryOne<CartItem>(
      'SELECT * FROM cart_items WHERE user_id = $1 AND product_id = $2',
      [userId, productId]
    );
  },

  async add(data: { user_id: string; merchant_id: string; product_id: string; quantity: number }): Promise<CartItem> {
    // 检查是否已存在
    const existing = await this.findByUserAndProduct(data.user_id, data.product_id);

    if (existing) {
      // 更新数量
      return this.updateQuantity(existing.id, existing.quantity + data.quantity);
    }

    const id = uuidv4();
    const result = await queryOne<CartItem>(
      `INSERT INTO cart_items (id, user_id, merchant_id, product_id, quantity, selected)
       VALUES ($1, $2, $3, $4, $5, true)
       RETURNING *`,
      [id, data.user_id, data.merchant_id, data.product_id, data.quantity]
    );
    return result!;
  },

  async updateQuantity(id: string, quantity: number): Promise<CartItem> {
    const result = await queryOne<CartItem>(
      `UPDATE cart_items SET quantity = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [quantity, id]
    );
    return result!;
  },

  async updateSelected(id: string, selected: boolean): Promise<CartItem | null> {
    return queryOne<CartItem>(
      `UPDATE cart_items SET selected = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [selected, id]
    );
  },

  async delete(id: string, userId: string): Promise<boolean> {
    const result = await queryOne<CartItem>(
      'DELETE FROM cart_items WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );
    return !!result;
  },

  async clearByUser(userId: string): Promise<void> {
    await query('DELETE FROM cart_items WHERE user_id = $1', [userId]);
  },

  async clearByUserAndMerchant(userId: string, merchantId: string): Promise<void> {
    await query('DELETE FROM cart_items WHERE user_id = $1 AND merchant_id = $2', [userId, merchantId]);
  },
};
