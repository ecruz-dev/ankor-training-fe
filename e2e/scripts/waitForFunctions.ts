import { e2eOrigins } from '../fixtures/e2eOrigins.ts';
import type { CommandResult } from './commandResult.ts';
import { isApiReady } from './isApiReady.ts';
import { waitUntil } from './waitUntil.ts';

export const waitForFunctions = (): Promise<CommandResult> =>
  waitUntil(isApiReady, `edge functions at ${e2eOrigins.api}`);
