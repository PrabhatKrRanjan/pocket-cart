import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import type { UserController } from './user.controller.js';
import {
  addressParamSchema,
  createAddressSchema,
  updateAddressSchema,
  updateProfileSchema,
} from './user.validation.js';

export function createUserRouter(controller: UserController): Router {
  const router = Router();
  router.use(authenticate);
  router.get('/me', controller.getMe);
  router.patch('/me', validate(updateProfileSchema), controller.updateMe);
  router.get('/me/addresses', controller.listAddresses);
  router.post('/me/addresses', validate(createAddressSchema), controller.addAddress);
  router.patch('/me/addresses/:addressId', validate(updateAddressSchema), controller.updateAddress);
  router.delete('/me/addresses/:addressId', validate(addressParamSchema), controller.deleteAddress);
  return router;
}
