import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    testTimeout: 15_000,
    env: {
      NODE_ENV: 'test',
      PORT: '4001',
      LOG_LEVEL: 'silent',
      MONGODB_URI: 'mongodb://127.0.0.1:27017/pocket_cart_test',
      JWT_ACCESS_SECRET: 'test-jwt-secret-key-at-least-32-characters-long',
      JWT_ACCESS_TTL: '15m',
      REFRESH_TOKEN_TTL_DAYS: '30',
      CORS_ORIGINS: 'http://localhost:5173',
      RATE_LIMIT_WINDOW_MS: '900000',
      RATE_LIMIT_MAX: '1000',
    },
  },
});
