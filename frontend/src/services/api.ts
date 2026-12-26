import { createApi, fetchBaseQuery, retry } from '@reduxjs/toolkit/query/react';
import type { BaseQueryApi, BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { RootState } from '@/app/store';
import { API_PATHS } from '@/utils/apiPaths';
import { env } from '@/config/env';
import { logout, setSession } from '@/features/auth/authSlice';
import type { User } from '@/features/auth/authStorage';

const IDEMPOTENT_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const rawBaseQuery = fetchBaseQuery({
  baseUrl: env.apiBaseUrl,
  credentials: 'include',
  timeout: env.apiTimeoutMs,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

let refreshingPromise: Promise<boolean> | null = null;

async function refreshSession(api: BaseQueryApi, extraOptions: object): Promise<boolean> {
  const res = await rawBaseQuery(
    { url: API_PATHS.AUTH.REFRESH, method: 'POST', body: {} },
    api,
    extraOptions,
  );
  const payload = res.data as { data?: { accessToken: string; user: User } } | undefined;
  if (!payload?.data?.accessToken || !payload.data.user) return false;
  api.dispatch(setSession({ token: payload.data.accessToken, user: payload.data.user }));
  return true;
}

const methodOf = (args: string | FetchArgs): string =>
  (typeof args === 'string' ? 'GET' : (args.method ?? 'GET')).toUpperCase();

const guardedBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  let result = await rawBaseQuery(args, api, extraOptions);
  const reqUrl = typeof args === 'string' ? args : args.url;
  const isAuthEndpoint =
    reqUrl.includes(API_PATHS.AUTH.LOGIN) ||
    reqUrl.includes(API_PATHS.AUTH.REFRESH) ||
    reqUrl.includes(API_PATHS.AUTH.REGISTER);

  if (result.error?.status === 401 && !isAuthEndpoint) {
    refreshingPromise ??= refreshSession(api, extraOptions).finally(() => {
      refreshingPromise = null;
    });
    if (await refreshingPromise) {
      result = await rawBaseQuery(args, api, extraOptions);
    } else {
      api.dispatch(logout());
    }
  }

  if (result.error) {
    const { status } = result.error;
    const isServerOrNetwork = typeof status !== 'number' || status >= 500;
    if (!(IDEMPOTENT_METHODS.has(methodOf(args)) && isServerOrNetwork)) {
      retry.fail(result.error);
    }
  }

  return result;
};

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: retry(guardedBaseQuery, { maxRetries: 1 }),
  tagTypes: [
    'User',
    'Home',
    'Product',
    'Category',
    'Seller',
    'Review',
    'Wishlist',
    'Cart',
    'Order',
    'Chat',
    'Portal',
  ],
  endpoints: () => ({}),
});
