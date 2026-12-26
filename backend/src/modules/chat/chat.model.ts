import { Schema, model, type Types } from 'mongoose';

export type ChatSenderRole = 'CUSTOMER' | 'SELLER' | 'SUPPORT';

export interface ChatMessageEntity {
  _id: Types.ObjectId;
  productId: Types.ObjectId;
  roomId: string;
  senderId?: Types.ObjectId | null;
  senderName: string;
  senderRole: ChatSenderRole;
  message: string;
  createdAt: Date;
}

const chatMessageSchema = new Schema<ChatMessageEntity>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    roomId: { type: String, required: true, index: true },
    senderId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    senderName: { type: String, required: true, trim: true, maxlength: 100 },
    senderRole: { type: String, enum: ['CUSTOMER', 'SELLER', 'SUPPORT'], default: 'CUSTOMER' },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

chatMessageSchema.index({ productId: 1, createdAt: 1 });

export const ChatMessageModel = model<ChatMessageEntity>('ChatMessage', chatMessageSchema);
