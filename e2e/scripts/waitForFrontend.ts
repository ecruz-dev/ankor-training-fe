import { e2eOrigins } from '../fixtures/e2eOrigins.ts';
import type { CommandResult } from './commandResult.ts';
import { isAppReady } from './isAppReady.ts';
import { waitUntil } from './waitUntil.ts';

export const waitForFrontend = (): Promise<CommandResult> => waitUntil(isAppReady, `frontend at ${e2eOrigins.app}`);
