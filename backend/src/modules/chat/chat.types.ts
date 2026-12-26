import type { ChatMessageEntity, ChatSenderRole } from './chat.model.js';

export interface ChatMessageDTO {
  id: string;
  productId: string;
  roomId: string;
  senderId: string | null;
  senderName: string;
  senderRole: ChatSenderRole;
  message: string;
  createdAt: string;
}

export function toChatDTO(doc: ChatMessageEntity): ChatMessageDTO {
  return {
    id: String(doc._id),
    productId: String(doc.productId),
    roomId: doc.roomId,
    senderId: doc.senderId ? String(doc.senderId) : null,
    senderName: doc.senderName,
    senderRole: doc.senderRole,
    message: doc.message,
    createdAt: doc.createdAt.toISOString(),
  };
}
