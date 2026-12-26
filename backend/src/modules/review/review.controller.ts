import type { Request, Response } from 'express';
import { requireUser } from '../../middlewares/authenticate.js';
import { sendSuccess } from '../../utils/ApiResponse.js';
import type { ReviewService } from './review.service.js';

export class ReviewController {
  constructor(private readonly service: ReviewService) {}

  /**
   * @desc    List paginated reviews and star distribution for a product
   * @route   GET /api/v1/products/:productId/reviews
   * @access  Public
   */
  listForProduct = async (req: Request, res: Response) => {
    const query = req.validatedQuery as unknown as {
      rating?: number;
      sort: string;
      page: number;
      limit: number;
    };
    const data = await this.service.listForProduct(
      String(req.params.productId),
      query,
      req.user?.id,
    );
    return sendSuccess(res, { items: data.items, distribution: data.distribution }, 200, data.meta);
  };

  /**
   * @desc    Submit a review for a product and recalculate ratings
   * @route   POST /api/v1/products/:productId/reviews
   * @access  Private
   */
  create = async (req: Request, res: Response) => {
    const result = await this.service.create(
      String(req.params.productId),
      requireUser(req).id,
      req.body,
    );
    return sendSuccess(res, result, 201);
  };

  /**
   * @desc    Toggle helpful vote on a review
   * @route   POST /api/v1/reviews/:reviewId/helpful
   * @access  Private
   */
  toggleHelpful = async (req: Request, res: Response) => {
    const dto = await this.service.toggleHelpful(String(req.params.reviewId), requireUser(req).id);
    return sendSuccess(res, dto);
  };
}
