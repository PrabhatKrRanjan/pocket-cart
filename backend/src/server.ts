import { createServer } from 'node:http';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env, isCorsDefault, isProd } from './config/env.js';
import { logger } from './config/logger.js';
import { attachSocketServer, closeSocketServer } from './realtime/socket.js';

async function bootstrap() {
  await connectDatabase();
  const app = createApp();
  const httpServer = createServer(app);
  attachSocketServer(httpServer);

  if (isProd && isCorsDefault) {
    logger.warn(
      { corsOrigins: env.CORS_ORIGINS },
      'CORS_ORIGINS is not set in production — defaulting to localhost origins. Set CORS_ORIGINS to your deployed frontend URL.',
    );
  }

  httpServer.listen(env.PORT, () => {
    logger.info(
      {
        port: env.PORT,
        env: env.NODE_ENV,
        logLevel: env.LOG_LEVEL,
        corsOrigins: env.CORS_ORIGINS,
      },
      `PocketCart API listening on http://localhost:${env.PORT}`,
    );
  });

  const shutdown = (signal: string) => {
    logger.info({ signal }, 'Shutting down PocketCart API...');
    closeSocketServer();
    httpServer.close(() => {
      void disconnectDatabase().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('unhandledRejection', (reason) => {
    logger.fatal({ reason }, 'Unhandled rejection');
    shutdown('unhandledRejection');
  });
}

bootstrap().catch((err) => {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});
