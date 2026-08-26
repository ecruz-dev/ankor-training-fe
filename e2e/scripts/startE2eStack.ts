import { e2eOrigins } from '../fixtures/e2eOrigins.ts';
import { isExecutedAsMain } from './isExecutedAsMain.ts';
import { resetE2eDatabase } from './resetE2eDatabase.ts';
import { serveApp } from './serveApp.ts';

export const startE2eStack = async (): Promise<void> => {
  const reset = await resetE2eDatabase();
  if (!reset.ok) {
    console.error(reset.message);
    process.exit(1);
  }

  console.log(`E2E database reset. Starting functions and frontend at ${e2eOrigins.app}.`);
  const served = await serveApp();
  if (!served.ok) {
    console.error(served.message);
    process.exit(1);
  }
  process.exit(0);
};

if (isExecutedAsMain(import.meta.url)) {
  await startE2eStack();
}
