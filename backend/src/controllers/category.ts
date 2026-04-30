import type { Request, Response } from 'express';
import { CategoryModel } from '../models/category.js';
import type { ApiResponse } from '../types/index.js';

export const CategoryController = {
  async list(req: Request, res: Response) {
    const categories = await CategoryModel.list();
    const response: ApiResponse = { success: true, data: categories };
    res.json(response);
  },
};
