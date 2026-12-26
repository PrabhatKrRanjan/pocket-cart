import type { Request, Response } from 'express';
import { requireUser } from '../../middlewares/authenticate.js';
import { sendSuccess } from '../../utils/ApiResponse.js';
import type { CartService } from './cart.service.js';

export class CartController {
  constructor(private readonly service: CartService) {}

  /**
   * @desc    Get hydrated shopping cart and live pricing summary
   * @route   GET /api/v1/cart
   * @access  Private
   */
  getCart = async (req: Request, res: Response) =>
    sendSuccess(res, await this.service.getHydrated(requireUser(req).id));

  /**
   * @desc    Add item to shopping cart
   * @route   POST /api/v1/cart/items
   * @access  Private
   */
  addItem = async (req: Request, res: Response) =>
    sendSuccess(
      res,
      await this.service.addItem(
        requireUser(req).id,
        req.body.productId,
        req.body.sellerId,
        req.body.quantity,
      ),
      201,
    );

  /**
   * @desc    Update cart item quantity
   * @route   PATCH /api/v1/cart/items/:productId
   * @access  Private
   */
  updateItem = async (req: Request, res: Response) =>
    sendSuccess(
      res,
      await this.service.updateItemQty(
        requireUser(req).id,
        String(req.params.productId),
        req.body.sellerId,
        req.body.quantity,
      ),
    );

  /**
   * @desc    Remove item from cart
   * @route   DELETE /api/v1/cart/items/:productId
   * @access  Private
   */
  removeItem = async (req: Request, res: Response) => {
    const sellerId = typeof req.query.sellerId === 'string' ? req.query.sellerId : undefined;
    return sendSuccess(
      res,
      await this.service.removeItem(requireUser(req).id, String(req.params.productId), sellerId),
    );
  };

  /**
   * @desc    Move cart item into user wishlist
   * @route   POST /api/v1/cart/items/:productId/move-to-wishlist
   * @access  Private
   */
  moveToWishlist = async (req: Request, res: Response) => {
    const body = req.body as { sellerId?: string } | undefined;
    const sellerId = typeof body?.sellerId === 'string' ? body.sellerId : undefined;
    return sendSuccess(
      res,
      await this.service.moveToWishlist(requireUser(req).id, String(req.params.productId), sellerId),
    );
  };

  /**
   * @desc    Apply promotional coupon to cart
   * @route   POST /api/v1/cart/coupon
   * @access  Private
   */
  applyCoupon = async (req: Request, res: Response) =>
    sendSuccess(res, await this.service.applyCoupon(requireUser(req).id, req.body.code));

  /**
   * @desc    Remove active coupon from cart
   * @route   DELETE /api/v1/cart/coupon
   * @access  Private
   */
  removeCoupon = async (req: Request, res: Response) =>
    sendSuccess(res, await this.service.removeCoupon(requireUser(req).id));

  /**
   * @desc    Clear all items and coupons from cart
   * @route   DELETE /api/v1/cart
   * @access  Private
   */
  clear = async (req: Request, res: Response) =>
    sendSuccess(res, await this.service.clear(requireUser(req).id));
}
