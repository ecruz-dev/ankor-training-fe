import type { CommandResult } from './commandResult.ts';
import { waitForFrontend } from './waitForFrontend.ts';
import { waitForFunctions } from './waitForFunctions.ts';

export const waitForStack = async (): Promise<CommandResult> => {
  const [functions, frontend] = await Promise.all([waitForFunctions(), waitForFrontend()]);
  if (!functions.ok) return functions;
  if (!frontend.ok) return frontend;
  return { ok: true };
};
