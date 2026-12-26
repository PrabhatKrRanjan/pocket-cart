import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import type { CartController } from './cart.controller.js';
import { addItemSchema, couponSchema, updateItemSchema } from './cart.validation.js';

export function createCartRouter(controller: CartController): Router {
  const router = Router();
  router.use(authenticate);
  router.get('/', controller.getCart);
  router.post('/items', validate(addItemSchema), controller.addItem);
  router.patch('/items/:productId', validate(updateItemSchema), controller.updateItem);
  router.delete('/items/:productId', controller.removeItem);
  router.post('/items/:productId/move-to-wishlist', controller.moveToWishlist);
  router.post('/coupon', validate(couponSchema), controller.applyCoupon);
  router.delete('/coupon', controller.removeCoupon);
  router.delete('/', controller.clear);
  return router;
}
