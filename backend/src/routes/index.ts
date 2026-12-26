import { Router } from 'express';
import { pingDatabase } from '../config/database.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { v1Router } from './v1.js';

export const rootRouter = Router();

rootRouter.get('/health/live', (_req, res) => {
  return sendSuccess(res, { status: 'ok', uptimeSeconds: Math.round(process.uptime()) });
});

rootRouter.get('/health/ready', async (_req, res) => {
  const dbUp = await pingDatabase();
  const status = dbUp ? 200 : 503;
  return res.status(status).json({
    success: dbUp,
    data: { status: dbUp ? 'ready' : 'degraded', database: dbUp ? 'up' : 'down' },
  });
});

rootRouter.use('/api/v1', v1Router);
