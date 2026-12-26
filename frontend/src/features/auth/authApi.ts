import { API_PATHS } from '@/utils/apiPaths';
import type { CountryCode, CurrencyCode } from '@/config/currencies';
import { api, type ApiEnvelope } from '@/services/api';
import { logout, setSession, setUser } from './authSlice';
import type { Address, User } from './authStorage';

export interface AuthPayload {
  user: User;
  accessToken: string;
}

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<ApiEnvelope<AuthPayload>, { email: string; password: string }>({
      query: (body) => ({ url: API_PATHS.AUTH.LOGIN, method: 'POST', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setSession({ token: data.data.accessToken, user: data.data.user }));
        } catch {
          // Handled by toast listener
        }
      },
      invalidatesTags: ['User', 'Wishlist', 'Cart', 'Order'],
    }),
    register: build.mutation<
      ApiEnvelope<AuthPayload>,
      {
        name: string;
        email: string;
        password: string;
        country?: CountryCode;
        phone?: string;
        accountType?: 'CUSTOMER' | 'SELLER';
      }
    >({
      query: (body) => ({ url: API_PATHS.AUTH.REGISTER, method: 'POST', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setSession({ token: data.data.accessToken, user: data.data.user }));
        } catch {
          // Handled by toast listener
        }
      },
      invalidatesTags: ['User', 'Wishlist', 'Cart', 'Order'],
    }),
    logoutUser: build.mutation<void, void>({
      query: () => ({ url: API_PATHS.AUTH.LOGOUT, method: 'POST' }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(logout());
          dispatch(api.util.resetApiState());
        }
      },
    }),
    getMe: build.query<ApiEnvelope<User>, void>({
      query: () => API_PATHS.AUTH.ME,
      providesTags: ['User'],
    }),
    updateProfile: build.mutation<
      ApiEnvelope<User>,
      { name?: string; phone?: string; country?: CountryCode; currency?: CurrencyCode }
    >({
      query: (body) => ({ url: API_PATHS.USERS.ME, method: 'PATCH', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.data));
        } catch {
          // Handled by listener
        }
      },
      invalidatesTags: ['User'],
    }),
    addAddress: build.mutation<ApiEnvelope<User>, Omit<Address, 'id'>>({
      query: (body) => ({ url: API_PATHS.USERS.ADDRESSES, method: 'POST', body }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.data));
        } catch {
          // Handled by listener
        }
      },
      invalidatesTags: ['User'],
    }),
    updateAddress: build.mutation<
      ApiEnvelope<User>,
      { addressId: string; body: Partial<Omit<Address, 'id'>> }
    >({
      query: ({ addressId, body }) => ({
        url: API_PATHS.USERS.ADDRESS_BY_ID(addressId),
        method: 'PATCH',
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.data));
        } catch {
          // Handled by listener
        }
      },
      invalidatesTags: ['User'],
    }),
    deleteAddress: build.mutation<ApiEnvelope<User>, string>({
      query: (addressId) => ({ url: API_PATHS.USERS.ADDRESS_BY_ID(addressId), method: 'DELETE' }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.data));
        } catch {
          // Handled by listener
        }
      },
      invalidatesTags: ['User'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useLogoutUserMutation,
  useGetMeQuery,
  useUpdateProfileMutation,
  useAddAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
} = authApi;
