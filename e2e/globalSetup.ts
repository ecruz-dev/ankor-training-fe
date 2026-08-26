import { resetE2eDatabase } from './scripts/resetE2eDatabase.ts';
import { waitForStack } from './scripts/waitForStack.ts';

export const globalSetup = async (): Promise<void> => {
  const ready = await waitForStack();
  if (!ready.ok) {
    throw new Error(ready.message);
  }

  if (process.env.E2E_SKIP_RESET === '1') return;

  const result = await resetE2eDatabase();
  if (!result.ok) {
    throw new Error(result.message);
  }
};

export default globalSetup;
