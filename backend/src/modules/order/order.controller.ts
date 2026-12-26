import type { Request, Response } from 'express';
import { requireUser } from '../../middlewares/authenticate.js';
import { sendSuccess } from '../../utils/ApiResponse.js';
import { parsePageQuery } from '../../utils/pagination.js';
import type { OrderService } from './order.service.js';

export class OrderController {
  constructor(private readonly service: OrderService) {}

  /**
   * @desc    Create order from cart or Buy Now item and reserve stock atomically
   * @route   POST /api/v1/orders/checkout
   * @access  Private
   */
  checkout = async (req: Request, res: Response) => {
    const order = await this.service.checkout(requireUser(req).id, req.body);
    return sendSuccess(res, order, 201);
  };

  /**
   * @desc    List authenticated user's orders
   * @route   GET /api/v1/orders
   * @access  Private
   */
  listMine = async (req: Request, res: Response) => {
    const { page, limit } = parsePageQuery(req.query as Record<string, unknown>);
    const data = await this.service.listForUser(requireUser(req).id, page, limit);
    return sendSuccess(res, data.items, 200, data.meta);
  };

  /**
   * @desc    Get single order with live tracking timeline
   * @route   GET /api/v1/orders/:orderNumberOrId
   * @access  Private
   */
  getDetail = async (req: Request, res: Response) => {
    const order = await this.service.getByNumberOrId(
      String(req.params.orderNumberOrId),
      requireUser(req),
    );
    return sendSuccess(res, order);
  };

  /**
   * @desc    Cancel order prior to packing and restore seller stock
   * @route   POST /api/v1/orders/:orderNumberOrId/cancel
   * @access  Private
   */
  cancel = async (req: Request, res: Response) => {
    const reason = (req.body as { reason?: string } | undefined)?.reason ?? 'Cancelled by customer';
    const order = await this.service.cancelOrder(
      String(req.params.orderNumberOrId),
      requireUser(req).id,
      reason,
    );
    return sendSuccess(res, order);
  };
}
