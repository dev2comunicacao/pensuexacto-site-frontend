import 'server-only';

import { serverEnv } from '@/lib/env.server';

type ApiErrorBody = { message?: string | string[] };

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(path: `/${string}`, init?: RequestInit): Promise<T> {
  const response = await fetch(`${serverEnv.API_URL}${path}`, init);
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    const detail = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
    throw new ApiError(detail ?? 'API request failed', response.status);
  }
  return response.json() as Promise<T>;
}
