import { Router } from 'express';
import type { SellerController } from './seller.controller.js';

export function createSellerRouter(controller: SellerController): Router {
  const router = Router();
  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  return router;
}
