import type { Types } from 'mongoose';
import { ChatMessageModel, type ChatMessageEntity } from './chat.model.js';

export class ChatRepository {
  async findByProductId(productId: Types.ObjectId, limit = 60): Promise<ChatMessageEntity[]> {
    return ChatMessageModel.find({ productId })
      .sort({ createdAt: 1 })
      .limit(limit)
      .lean<ChatMessageEntity[]>();
  }

  async create(
    data: Omit<ChatMessageEntity, '_id' | 'createdAt' | 'updatedAt'>,
  ): Promise<ChatMessageEntity> {
    const created = await ChatMessageModel.create(data);
    return created.toObject() as ChatMessageEntity;
  }

  async aggregateActiveRooms(limit = 15) {
    return ChatMessageModel.aggregate<{
      _id: Types.ObjectId;
      lastMessage: string;
      lastSender: string;
      lastAt: Date;
      count: number;
    }>([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$productId',
          lastMessage: { $first: '$message' },
          lastSender: { $first: '$senderName' },
          lastAt: { $first: '$createdAt' },
          count: { $sum: 1 },
        },
      },
      { $sort: { lastAt: -1 } },
      { $limit: limit },
    ]);
  }

  async countDistinctRooms(): Promise<number> {
    const ids = await ChatMessageModel.distinct('productId');
    return ids.length;
  }
}
