import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import type { OrderController } from './order.controller.js';
import { cancelOrderSchema, checkoutSchema } from './order.validation.js';

export function createOrderRouter(controller: OrderController): Router {
  const router = Router();
  router.use(authenticate);
  router.post('/checkout', validate(checkoutSchema), controller.checkout);
  router.get('/', controller.listMine);
  router.get('/:orderNumberOrId', controller.getDetail);
  router.post('/:orderNumberOrId/cancel', validate(cancelOrderSchema), controller.cancel);
  return router;
}
