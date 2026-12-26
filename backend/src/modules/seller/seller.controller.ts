import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/ApiResponse.js';
import type { SellerService } from './seller.service.js';

export class SellerController {
  constructor(private readonly service: SellerService) {}

  /**
   * @desc    List all verified marketplace sellers
   * @route   GET /api/v1/sellers
   * @access  Public
   */
  list = async (_req: Request, res: Response) => {
    const sellers = await this.service.list();
    return sendSuccess(res, sellers);
  };

  /**
   * @desc    Get a seller profile by ID
   * @route   GET /api/v1/sellers/:id
   * @access  Public
   */
  getById = async (req: Request, res: Response) => {
    const seller = await this.service.getById(String(req.params.id));
    return sendSuccess(res, seller);
  };
}
