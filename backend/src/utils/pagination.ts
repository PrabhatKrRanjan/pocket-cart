import type { PageMeta } from './ApiResponse.js';

export interface PageParams {
  page: number;
  limit: number;
}

export const toSkipLimit = ({ page, limit }: PageParams) => ({
  skip: (page - 1) * limit,
  limit,
});

export const buildMeta = ({ page, limit }: PageParams, total: number): PageMeta => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});

export function parsePageQuery(
  query: Record<string, unknown>,
  defaultLimit = 20,
  maxLimit = 50,
): PageParams {
  const page = Math.max(1, Number(query.page ?? 1) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number(query.limit ?? defaultLimit) || defaultLimit));
  return { page, limit };
}
