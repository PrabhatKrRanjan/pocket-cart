import { z } from 'zod';

const envSchema = z.object({
  VITE_APP_NAME: z.string().min(1).default('PocketCart'),
  VITE_API_BASE_URL: z.string().min(1).default('/api/v1'),
  VITE_API_TIMEOUT_MS: z.coerce.number().int().positive().default(15_000),
  VITE_SOCKET_URL: z.string().min(1).default('http://localhost:4000'),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
}

export const env = {
  appName: parsed.data.VITE_APP_NAME,
  apiBaseUrl: parsed.data.VITE_API_BASE_URL.replace(/\/$/, ''),
  apiTimeoutMs: parsed.data.VITE_API_TIMEOUT_MS,
  socketUrl: parsed.data.VITE_SOCKET_URL,
} as const;
