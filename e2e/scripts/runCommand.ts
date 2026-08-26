import { spawn } from 'node:child_process';
import type { CommandResult } from './commandResult.ts';
import { resolveBin } from './resolveBin.ts';

export type RunCommandOptions = {
  readonly cwd: string;
  readonly env?: NodeJS.ProcessEnv;
};

export const runCommand = (
  command: string,
  args: readonly string[],
  options: RunCommandOptions,
): Promise<CommandResult> =>
  new Promise((resolve) => {
    const child = spawn(resolveBin(command), [...args], {
      cwd: options.cwd,
      env: options.env,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });

    child.on('error', (error) => {
      resolve({ ok: false, message: error.message });
    });

    child.on('exit', (code) => {
      if (code === 0) {
        resolve({ ok: true });
        return;
      }
      resolve({
        ok: false,
        message: `${command} ${args.join(' ')} exited with ${code ?? 'null'}`,
      });
    });
  });
