import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import type { LocationController } from './location.controller.js';
import { pincodeSchema } from './location.validation.js';

export function createLocationRouter(controller: LocationController): Router {
  const router = Router();
  router.get('/pincode/:code', validate(pincodeSchema), controller.lookupPincode);
  return router;
}
