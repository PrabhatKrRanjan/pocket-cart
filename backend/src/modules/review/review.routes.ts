import { Router } from 'express';
import { authenticate, optionalAuthenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import type { ReviewController } from './review.controller.js';
import { createReviewSchema, listReviewsSchema } from './review.validation.js';

export function createProductReviewRouter(controller: ReviewController): Router {
  const router = Router({ mergeParams: true });
  router.get('/', optionalAuthenticate, validate(listReviewsSchema), controller.listForProduct);
  router.post('/', authenticate, validate(createReviewSchema), controller.create);
  return router;
}

export function createReviewRouter(controller: ReviewController): Router {
  const router = Router();
  router.post('/:reviewId/helpful', authenticate, controller.toggleHelpful);
  return router;
}
