import { spawn, type ChildProcess } from 'node:child_process';
import type { RunCommandOptions } from './runCommand.ts';
import { resolveBin } from './resolveBin.ts';

export const spawnManaged = (command: string, args: readonly string[], options: RunCommandOptions): ChildProcess =>
  spawn(resolveBin(command), [...args], {
    cwd: options.cwd,
    env: options.env,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
