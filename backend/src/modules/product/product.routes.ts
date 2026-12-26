import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import type { ProductController } from './product.controller.js';
import { listProductsSchema, suggestProductsSchema } from './product.validation.js';

export function createProductRouter(controller: ProductController): Router {
  const router = Router();
  router.get('/home', controller.home);
  router.get('/suggestions', validate(suggestProductsSchema), controller.suggestions);
  router.get('/', validate(listProductsSchema), controller.list);
  router.get('/:id/recommendations', controller.recommendations);
  router.get('/:slugOrId', controller.detail);
  return router;
}
