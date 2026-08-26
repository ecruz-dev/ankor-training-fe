import { e2eOrigins } from '../fixtures/e2eOrigins.ts';

export const isAppReady = async (): Promise<boolean> => {
  try {
    const response = await fetch(e2eOrigins.app);
    return response.ok;
  } catch {
    return false;
  }
};
