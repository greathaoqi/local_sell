import type { Request, Response } from 'express';
import { MerchantModel } from '../models/merchant.js';
import { ProductCategoryModel, ProductModel } from '../models/product.js';
import type { ApiResponse, PaginatedResponse } from '../types/index.js';

export const MerchantController = {
  async list(req: Request, res: Response) {
    const { category_id, keyword, lat, lng, page = '1', pageSize = '20' } = req.query;

    const { list, total } = await MerchantModel.list({
      category_id: category_id as string,
      keyword: keyword as string,
      lat: lat ? parseFloat(lat as string) : undefined,
      lng: lng ? parseFloat(lng as string) : undefined,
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
    const merchant = await MerchantModel.findById(id);

    if (!merchant) {
      const response: ApiResponse = { success: false, error: '商家不存在' };
      return res.status(404).json(response);
    }

    // 获取商品分类和商品
    const categories = await ProductCategoryModel.findByMerchantId(id);
    const products = await ProductModel.findByMerchantId(id);

    const response: ApiResponse = {
      success: true,
      data: {
        ...merchant,
        categories,
        products,
      },
    };
    res.json(response);
  },
};
