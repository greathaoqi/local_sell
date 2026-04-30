import { query, queryOne } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export interface ServiceCategory {
  id: string;
  name: string;
  icon?: string;
  sort_order: number;
}

export interface Service {
  id: string;
  category_id: string;
  name: string;
  description?: string;
  image?: string;
  price: number;
  duration?: number;
  unit?: string;
  status: string;
}

export interface ServiceOrder {
  id: string;
  order_no: string;
  user_id: string;
  service_id: string;
  service_name: string;
  appointment_time: Date;
  address: { name: string; phone: string; address: string };
  contact_name: string;
  contact_phone: string;
  status: string;
  amount: number;
  remark?: string;
  created_at: Date;
}

export const ServiceCategoryModel = {
  async list(): Promise<ServiceCategory[]> {
    return query<ServiceCategory>('SELECT * FROM service_categories ORDER BY sort_order ASC');
  },
};

export const ServiceModel = {
  async list(categoryId?: string): Promise<Service[]> {
    const conditions = ["status = 'active'"];
    const values: unknown[] = [];

    if (categoryId) {
      conditions.push('category_id = $1');
      values.push(categoryId);
    }

    return query<Service>(`SELECT * FROM services WHERE ${conditions.join(' AND ')} ORDER BY created_at DESC`, values);
  },

  async findById(id: string): Promise<Service | null> {
    return queryOne<Service>('SELECT * FROM services WHERE id = $1', [id]);
  },
};

export const ServiceOrderModel = {
  async findByUserId(userId: string): Promise<ServiceOrder[]> {
    return query<ServiceOrder>(
      `SELECT * FROM service_orders WHERE user_id = $1 ORDER BY appointment_time DESC`,
      [userId]
    );
  },

  async create(data: {
    user_id: string;
    service_id: string;
    appointment_time: string;
    address: ServiceOrder['address'];
    contact_name: string;
    contact_phone: string;
    remark?: string;
  }): Promise<ServiceOrder> {
    const service = await ServiceModel.findById(data.service_id);
    if (!service) throw new Error('服务不存在');

    const id = uuidv4();
    const orderNo = 'SVC' + Date.now() + Math.random().toString(36).slice(2, 6).toUpperCase();

    const result = await queryOne<ServiceOrder>(
      `INSERT INTO service_orders (id, order_no, user_id, service_id, service_name, appointment_time, address, contact_name, contact_phone, status, amount, remark)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending', $10, $11)
       RETURNING *`,
      [id, orderNo, data.user_id, data.service_id, service.name, data.appointment_time, JSON.stringify(data.address), data.contact_name, data.contact_phone, service.price, data.remark]
    );
    return result!;
  },

  async updateStatus(id: string, status: string): Promise<ServiceOrder | null> {
    return queryOne<ServiceOrder>(
      'UPDATE service_orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
  },
};
