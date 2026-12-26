import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().min(1).default('/api/v1'),
  VITE_API_TIMEOUT_MS: z.coerce.number().int().positive().default(15_000),
  VITE_SOCKET_URL: z.string().min(1).optional(),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
}

const apiBaseUrl = parsed.data.VITE_API_BASE_URL.replace(/\/$/, '');

function resolveSocketUrl(explicitUrl: string | undefined, baseUrl: string): string {
  if (explicitUrl) return explicitUrl.replace(/\/$/, '');
  if (/^https?:\/\//i.test(baseUrl)) return new URL(baseUrl).origin;
  return typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
}

export const env = {
  appName: 'PocketCart',
  apiBaseUrl,
  apiTimeoutMs: parsed.data.VITE_API_TIMEOUT_MS,
  socketUrl: resolveSocketUrl(parsed.data.VITE_SOCKET_URL, apiBaseUrl),
} as const;
