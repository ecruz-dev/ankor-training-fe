import type { CommandResult } from './commandResult.ts';

type WaitOptions = {
  readonly timeoutMs: number;
  readonly intervalMs: number;
};

const defaultWaitOptions = {
  timeoutMs: 120_000,
  intervalMs: 500,
} as const satisfies WaitOptions;

const delay = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export const waitUntil = async (
  check: () => Promise<boolean>,
  label: string,
  options: WaitOptions = defaultWaitOptions,
): Promise<CommandResult> => {
  const deadline = Date.now() + options.timeoutMs;

  while (Date.now() < deadline) {
    if (await check()) return { ok: true };
    await delay(options.intervalMs);
  }

  return { ok: false, message: `Timed out waiting for ${label}` };
};
