import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import type { CategoryController } from './category.controller.js';
import { categorySlugSchema } from './category.validation.js';

export function createCategoryRouter(controller: CategoryController): Router {
  const router = Router();
  router.get('/', controller.list);
  router.get('/:slug', validate(categorySlugSchema), controller.getBySlug);
  return router;
}
