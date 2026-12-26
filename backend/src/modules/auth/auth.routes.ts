import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authRateLimiter } from '../../middlewares/rateLimiter.js';
import { validate } from '../../middlewares/validate.js';
import type { AuthController } from './auth.controller.js';
import { loginSchema, refreshSchema, registerSchema } from './auth.validation.js';

export function createAuthRouter(controller: AuthController): Router {
  const router = Router();
  router.post('/register', authRateLimiter, validate(registerSchema), controller.register);
  router.post('/login', authRateLimiter, validate(loginSchema), controller.login);
  router.post('/refresh', validate(refreshSchema), controller.refresh);
  router.post('/logout', controller.logout);
  router.get('/me', authenticate, controller.me);
  return router;
}
