import type { Request, Response } from 'express';
import { requireUser } from '../../middlewares/authenticate.js';
import { sendSuccess } from '../../utils/ApiResponse.js';
import type { CartService } from '../cart/cart.service.js';
import type { WishlistService } from './wishlist.service.js';

export class WishlistController {
  constructor(
    private readonly wishlistService: WishlistService,
    private readonly cartService: CartService,
  ) {}

  /**
   * @desc    Get user's hydrated wishlist
   * @route   GET /api/v1/wishlist
   * @access  Private
   */
  getWishlist = async (req: Request, res: Response) =>
    sendSuccess(res, await this.wishlistService.getHydrated(requireUser(req).id));

  /**
   * @desc    Toggle a product in user's wishlist
   * @route   POST /api/v1/wishlist/toggle
   * @access  Private
   */
  toggle = async (req: Request, res: Response) =>
    sendSuccess(
      res,
      await this.wishlistService.toggle(requireUser(req).id, req.body.productId, req.body.sellerId),
    );

  /**
   * @desc    Remove a product from user's wishlist
   * @route   DELETE /api/v1/wishlist/:productId
   * @access  Private
   */
  remove = async (req: Request, res: Response) =>
    sendSuccess(res, await this.wishlistService.remove(requireUser(req).id, String(req.params.productId)));

  /**
   * @desc    Move a wishlist item into the shopping cart
   * @route   POST /api/v1/wishlist/:productId/move-to-cart
   * @access  Private
   */
  moveToCart = async (req: Request, res: Response) => {
    const userId = requireUser(req).id;
    const productId = String(req.params.productId);
    const requestedSellerId = (req.body as { sellerId?: string } | undefined)?.sellerId;
    const targetSellerId = await this.wishlistService.resolveDefaultSellerId(productId, requestedSellerId);
    const cart = await this.cartService.addItem(userId, productId, targetSellerId, 1);
    const wishlist = await this.wishlistService.remove(userId, productId);
    return sendSuccess(res, { wishlist, cart });
  };
}
