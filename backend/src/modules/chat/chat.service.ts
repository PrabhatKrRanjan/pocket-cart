import { Types } from 'mongoose';
import { emitChatMessage } from '../../realtime/socket.js';
import { NotFoundError } from '../../utils/AppError.js';
import type { ProductRepository } from '../product/product.repository.js';
import type { UserService } from '../user/user.service.js';
import type { ChatSenderRole } from './chat.model.js';
import type { ChatRepository } from './chat.repository.js';
import { toChatDTO, type ChatMessageDTO } from './chat.types.js';

function buildSellerAutoReply(message: string, productTitle: string): string | null {
  const lower = message.toLowerCase();
  if (lower.includes('deliver') || lower.includes('ship') || lower.includes('days') || lower.includes('eta')) {
    return `Orders for ${productTitle} dispatch within 24 hours via PocketExpress Air with live tracking from our nearest hub.`;
  }
  if (lower.includes('warranty') || lower.includes('return') || lower.includes('replace')) {
    return 'Every verified seller offer includes our 7-day easy replacement policy and brand warranty coverage right out of the box.';
  }
  if (lower.includes('original') || lower.includes('authentic') || lower.includes('genuine')) {
    return 'Yes, 100% authentic and sealed in original packaging with invoice verification included inside the parcel.';
  }
  if (lower.includes('size') || lower.includes('fit') || lower.includes('color') || lower.includes('stock')) {
    return 'Stock shown on the seller cards is live. If a variant feels tight or not as expected, doorstep exchange is free within 7 days.';
  }
  return null;
}

export class ChatService {
  constructor(
    private readonly repo: ChatRepository,
    private readonly productRepo: ProductRepository,
    private readonly userService: UserService,
  ) {}

  async listMessages(productIdOrSlug: string, limit = 60): Promise<ChatMessageDTO[]> {
    const product = await this.productRepo.findBySlugOrId(productIdOrSlug);
    if (!product) throw new NotFoundError('Product');
    const docs = await this.repo.findByProductId(product._id, limit);
    return docs.map(toChatDTO);
  }

  async sendMessage(
    productIdOrSlug: string,
    userId: string,
    role: string,
    text: string,
  ): Promise<{ message: ChatMessageDTO; reply?: ChatMessageDTO }> {
    const product = await this.productRepo.findBySlugOrId(productIdOrSlug);
    if (!product) throw new NotFoundError('Product');

    const user = await this.userService.getProfile(userId);
    const senderRole: ChatSenderRole =
      role === 'SELLER' ? 'SELLER' : role === 'ADMIN' ? 'SUPPORT' : 'CUSTOMER';
    const roomId = `product:${String(product._id)}`;

    const dto = toChatDTO(
      await this.repo.create({
        productId: product._id,
        roomId,
        senderId: new Types.ObjectId(userId),
        senderName: user.name,
        senderRole,
        message: text.trim(),
      }),
    );
    emitChatMessage(String(product._id), dto);

    let replyDto: ChatMessageDTO | undefined;
    if (senderRole === 'CUSTOMER') {
      const autoReply = buildSellerAutoReply(text, product.title);
      if (autoReply) {
        replyDto = toChatDTO(
          await this.repo.create({
            productId: product._id,
            roomId,
            senderId: null,
            senderName: 'PocketCart Seller Desk',
            senderRole: 'SELLER',
            message: autoReply,
          }),
        );
        emitChatMessage(String(product._id), replyDto);
      }
    }

    return { message: dto, ...(replyDto ? { reply: replyDto } : {}) };
  }

  async listActiveRooms() {
    const agg = await this.repo.aggregateActiveRooms(15);
    const products = await this.productRepo.findByIds(agg.map((a) => String(a._id)));
    const pMap = new Map(products.map((p) => [String(p._id), p]));

    return agg
      .map((row) => {
        const product = pMap.get(String(row._id));
        if (!product) return null;
        return {
          productId: String(product._id),
          slug: product.slug,
          title: product.title,
          thumbnail: product.thumbnail,
          lastMessage: row.lastMessage,
          lastSender: row.lastSender,
          lastAt: row.lastAt.toISOString(),
          count: row.count,
        };
      })
      .filter(Boolean);
  }

  async countDistinctRooms(): Promise<number> {
    return this.repo.countDistinctRooms();
  }
}
