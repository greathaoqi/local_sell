import type { Request, Response } from 'express';
import { ProductModel } from '../models/product.js';
import type { ApiResponse, PaginatedResponse } from '../types/index.js';

export const ProductController = {
  async list(req: Request, res: Response) {
    const { merchantId, keyword, page = '1', pageSize = '20' } = req.query;

    const { list, total } = await ProductModel.list({
      merchantId: merchantId as string,
      keyword: keyword as string,
      page: parseInt(page as string, 10),
      pageSize: parseInt(pageSize as string, 10),
    });

    const response: ApiResponse<PaginatedResponse<typeof list[0]>> = {
      success: true,
      data: {
        list,
        total,
        page: parseInt(page as string, 10),
        pageSize: parseInt(pageSize as string, 10),
      },
    };
    res.json(response);
  },

  async detail(req: Request, res: Response) {
    const { id } = req.params;
    const product = await ProductModel.findById(id);

    if (!product) {
      const response: ApiResponse = { success: false, error: '商品不存在' };
      return res.status(404).json(response);
    }

    const response: ApiResponse = { success: true, data: product };
    res.json(response);
  },
};
