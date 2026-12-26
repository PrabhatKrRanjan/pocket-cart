import type { Server as HttpServer } from 'node:http';
import { Server as SocketServer } from 'socket.io';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

let ioInstance: SocketServer | null = null;

export function attachSocketServer(httpServer: HttpServer): SocketServer {
  ioInstance = new SocketServer(httpServer, {
    cors: {
      origin: env.CORS_ORIGINS.length > 0 ? env.CORS_ORIGINS : true,
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('chat:join', (productId: string) => {
      if (typeof productId === 'string' && productId.length > 0) {
        void socket.join(`product:${productId}`);
      }
    });

    socket.on('chat:leave', (productId: string) => {
      if (typeof productId === 'string' && productId.length > 0) {
        void socket.leave(`product:${productId}`);
      }
    });

    socket.on('chat:typing', (payload: { productId?: string; userName?: string; typing?: boolean }) => {
      if (payload?.productId) {
        socket.to(`product:${payload.productId}`).emit('chat:typing', {
          userName: payload.userName ?? 'Shopper',
          typing: Boolean(payload.typing),
        });
      }
    });

    socket.on('order:subscribe', (orderNumber: string) => {
      if (typeof orderNumber === 'string' && orderNumber.length > 0) {
        void socket.join(`order:${orderNumber.toUpperCase()}`);
      }
    });

    socket.on('order:unsubscribe', (orderNumber: string) => {
      if (typeof orderNumber === 'string' && orderNumber.length > 0) {
        void socket.leave(`order:${orderNumber.toUpperCase()}`);
      }
    });
  });

  logger.info('Socket.IO server attached');
  return ioInstance;
}

export function emitChatMessage(productId: string, payload: unknown): void {
  ioInstance?.to(`product:${productId}`).emit('chat:message', payload);
}

export function emitOrderUpdate(order: { orderNumber: string }): void {
  ioInstance?.to(`order:${order.orderNumber.toUpperCase()}`).emit('order:updated', order);
}

export function closeSocketServer(): void {
  void ioInstance?.close();
  ioInstance = null;
}
