import type { Request, Response } from 'express';
import { requireUser } from '../../middlewares/authenticate.js';
import { sendSuccess } from '../../utils/ApiResponse.js';
import type { ChatService } from './chat.service.js';

export class ChatController {
  constructor(private readonly service: ChatService) {}

  /**
   * @desc    List messages in a product live-chat room
   * @route   GET /api/v1/products/:productId/chat
   * @access  Public
   */
  listMessages = async (req: Request, res: Response) =>
    sendSuccess(res, await this.service.listMessages(String(req.params.productId)));

  /**
   * @desc    Send a chat message and emit real-time updates
   * @route   POST /api/v1/products/:productId/chat
   * @access  Private
   */
  sendMessage = async (req: Request, res: Response) => {
    const user = requireUser(req);
    const result = await this.service.sendMessage(
      String(req.params.productId),
      user.id,
      user.role,
      req.body.message,
    );
    return sendSuccess(res, result, 201);
  };

  /**
   * @desc    List recent active product chat rooms
   * @route   GET /api/v1/chat/rooms
   * @access  Public
   */
  listRooms = async (_req: Request, res: Response) =>
    sendSuccess(res, await this.service.listActiveRooms());
}
