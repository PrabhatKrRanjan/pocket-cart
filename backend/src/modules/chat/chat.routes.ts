import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import type { ChatController } from './chat.controller.js';
import { sendMessageSchema } from './chat.validation.js';

export function createProductChatRouter(controller: ChatController): Router {
  const router = Router({ mergeParams: true });
  router.get('/', controller.listMessages);
  router.post('/', authenticate, validate(sendMessageSchema), controller.sendMessage);
  return router;
}

export function createChatRouter(controller: ChatController): Router {
  const router = Router();
  router.get('/rooms', controller.listRooms);
  return router;
}
