import { z } from 'zod';

const API_PREFIX = '/api/v1';

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().optional(),
  VITE_API_TIMEOUT_MS: z.coerce.number().int().positive().default(15_000),
  VITE_SOCKET_URL: z.string().min(1).optional(),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
}

function resolveApiBaseUrl(raw: string | undefined): string {
  const clean = (raw ?? '').trim().replace(/\/+$/, '');
  if (!clean) return API_PREFIX;
  return clean.endsWith(API_PREFIX) ? clean : `${clean}${API_PREFIX}`;
}

function resolveSocketUrl(explicitUrl: string | undefined, apiBaseUrl: string): string {
  if (explicitUrl) return explicitUrl.trim().replace(/\/+$/, '');
  if (/^https?:\/\//i.test(apiBaseUrl)) return new URL(apiBaseUrl).origin;
  return typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
}

const apiBaseUrl = resolveApiBaseUrl(parsed.data.VITE_API_BASE_URL);

export const env = {
  appName: 'PocketCart',
  apiBaseUrl,
  apiTimeoutMs: parsed.data.VITE_API_TIMEOUT_MS,
  socketUrl: resolveSocketUrl(parsed.data.VITE_SOCKET_URL, apiBaseUrl),
} as const;
