import { e2eOrigins } from '../fixtures/e2eOrigins.ts';

const isGatewayDown = (status: number): boolean => status === 502 || status === 503 || status === 504;

const isFunctionJson = (value: unknown): value is { readonly ok: unknown } =>
  typeof value === 'object' && value !== null && 'ok' in value;

export const isApiReady = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${e2eOrigins.api}/functions/v1/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    if (isGatewayDown(response.status)) return false;
    const payload: unknown = await response.json().catch(() => null);
    return isFunctionJson(payload);
  } catch {
    return false;
  }
};
