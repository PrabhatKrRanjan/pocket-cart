import { API_PATHS } from '@/utils/apiPaths';
import { api, type ApiEnvelope } from '@/services/api';

export interface ChatMessage {
  id: string;
  productId: string;
  roomId: string;
  senderId: string | null;
  senderName: string;
  senderRole: 'CUSTOMER' | 'SELLER' | 'SUPPORT';
  message: string;
  createdAt: string;
}

export interface ChatRoomSummary {
  productId: string;
  slug: string;
  title: string;
  thumbnail: string;
  lastMessage: string;
  lastSender: string;
  lastAt: string;
  count: number;
}

export const chatApi = api.injectEndpoints({
  endpoints: (build) => ({
    getProductChat: build.query<ApiEnvelope<ChatMessage[]>, string>({
      query: (productId) => API_PATHS.CHAT.PRODUCT_MESSAGES(productId),
      providesTags: (_res, _err, productId) => [{ type: 'Chat', id: productId }],
    }),
    sendChatMessage: build.mutation<
      ApiEnvelope<{ message: ChatMessage; reply?: ChatMessage }>,
      { productId: string; message: string }
    >({
      query: ({ productId, message }) => ({
        url: API_PATHS.CHAT.PRODUCT_MESSAGES(productId),
        method: 'POST',
        body: { message },
      }),
      invalidatesTags: (_res, _err, { productId }) => [{ type: 'Chat', id: productId }],
    }),
    getChatRooms: build.query<ApiEnvelope<ChatRoomSummary[]>, void>({
      query: () => API_PATHS.CHAT.ROOMS,
      providesTags: ['Chat'],
    }),
  }),
});

export const { useGetProductChatQuery, useSendChatMessageMutation, useGetChatRoomsQuery } = chatApi;
