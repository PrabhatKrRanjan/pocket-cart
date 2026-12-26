import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { MESSAGES } from '@/constants/messages';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function fromFetchError(error: FetchBaseQueryError): string {
  if (error.status === 'FETCH_ERROR') return MESSAGES.errors.network;
  if (error.status === 'TIMEOUT_ERROR') return MESSAGES.errors.timeout;
  const data = error.data;
  if (isRecord(data)) {
    if (typeof data.message === 'string' && data.message) return data.message;
    if (isRecord(data.error) && typeof data.error.message === 'string' && data.error.message) {
      return data.error.message;
    }
  }
  return MESSAGES.errors.generic;
}

export function getErrorMessage(error: unknown): string {
  if (!isRecord(error)) return MESSAGES.errors.generic;
  if ('status' in error) return fromFetchError(error as unknown as FetchBaseQueryError);
  if (typeof error.message === 'string' && error.message) return error.message;
  return MESSAGES.errors.generic;
}
