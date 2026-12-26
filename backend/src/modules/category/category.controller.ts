import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/ApiResponse.js';
import type { CategoryService } from './category.service.js';

export class CategoryController {
  constructor(private readonly service: CategoryService) {}

  /**
   * @desc    List all categories with live product counts
   * @route   GET /api/v1/categories
   * @access  Public
   */
  list = async (_req: Request, res: Response) => {
    const categories = await this.service.list();
    return sendSuccess(res, categories);
  };

  /**
   * @desc    Get a single category by slug
   * @route   GET /api/v1/categories/:slug
   * @access  Public
   */
  getBySlug = async (req: Request, res: Response) => {
    const slug = String(req.validatedParams?.slug ?? req.params.slug);
    const category = await this.service.getBySlug(slug);
    return sendSuccess(res, category);
  };
}
