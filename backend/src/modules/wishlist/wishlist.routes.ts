import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import type { WishlistController } from './wishlist.controller.js';
import { moveToCartSchema, toggleWishlistSchema } from './wishlist.validation.js';

export function createWishlistRouter(controller: WishlistController): Router {
  const router = Router();
  router.use(authenticate);
  router.get('/', controller.getWishlist);
  router.post('/toggle', validate(toggleWishlistSchema), controller.toggle);
  router.delete('/:productId', controller.remove);
  router.post('/:productId/move-to-cart', validate(moveToCartSchema), controller.moveToCart);
  return router;
}
