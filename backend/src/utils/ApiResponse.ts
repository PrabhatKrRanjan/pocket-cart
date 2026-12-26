import type { Response } from 'express';

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const sendSuccess = <T>(
  res: Response,
  data: T,
  statusCode = 200,
  meta?: PageMeta,
): Response => res.status(statusCode).json({ success: true, data, ...(meta && { meta }) });

export const sendNoContent = (res: Response): Response => res.status(204).send();
