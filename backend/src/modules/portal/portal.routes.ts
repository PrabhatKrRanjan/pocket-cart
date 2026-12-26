import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { createCategorySchema, updateCategorySchema } from '../category/category.validation.js';
import { updateOrderStatusSchema } from '../order/order.validation.js';
import { createProductSchema, updateProductSchema } from '../product/product.validation.js';
import { createSellerSchema, updateSellerSchema } from '../seller/seller.validation.js';
import type { PortalController } from './portal.controller.js';
import { importDummySchema } from './portal.validation.js';

export function createPortalRouter(controller: PortalController): Router {
  const router = Router();
  router.use(authenticate, authorize('SELLER', 'ADMIN'));

  router.get('/dashboard', controller.getDashboard);

  router.post('/products', validate(createProductSchema), controller.createProduct);
  router.patch('/products/:id', validate(updateProductSchema), controller.updateProduct);
  router.delete('/products/:id', controller.deleteProduct);

  router.get('/orders', controller.listOrders);
  router.patch('/orders/:id/status', validate(updateOrderStatusSchema), controller.updateOrderStatus);

  router.post('/sellers', authorize('ADMIN'), validate(createSellerSchema), controller.createSeller);
  router.patch('/sellers/:id', authorize('ADMIN'), validate(updateSellerSchema), controller.updateSeller);
  router.delete('/sellers/:id', authorize('ADMIN'), controller.deleteSeller);

  router.post('/categories', authorize('ADMIN'), validate(createCategorySchema), controller.createCategory);
  router.patch('/categories/:id', authorize('ADMIN'), validate(updateCategorySchema), controller.updateCategory);
  router.delete('/categories/:id', authorize('ADMIN'), controller.deleteCategory);

  router.post('/import-dummy', validate(importDummySchema), controller.importDummy);
  return router;
}
