import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/ApiResponse.js';
import type { ProductService } from './product.service.js';
import type { ListProductsQuery } from './product.validation.js';

export class ProductController {
  constructor(private readonly service: ProductService) {}

  list = async (req: Request, res: Response) => {
    const query = req.validatedQuery as unknown as ListProductsQuery;
    const { items, meta, brands } = await this.service.list(query);
    return res.status(200).json({ success: true, data: { items, brands }, meta });
  };

  home = async (_req: Request, res: Response) => {
    const feed = await this.service.getHomeFeed();
    return sendSuccess(res, feed);
  };

  suggestions = async (req: Request, res: Response) => {
    const query = req.validatedQuery as { q?: string; limit?: number } | undefined;
    const data = await this.service.suggest(query?.q ?? '', query?.limit ?? 6);
    return sendSuccess(res, data);
  };

  detail = async (req: Request, res: Response) => {
    const product = await this.service.getDetail(String(req.params.slugOrId));
    return sendSuccess(res, product);
  };

  recommendations = async (req: Request, res: Response) => {
    const data = await this.service.getRecommendations(String(req.params.id));
    return sendSuccess(res, data);
  };
}
