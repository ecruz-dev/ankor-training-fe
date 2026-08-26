import { spawn, type ChildProcess } from 'node:child_process';

export const stopChild = (child: ChildProcess): void => {
  if (child.pid === undefined || child.exitCode !== null) return;

  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' });
    return;
  }

  child.kill('SIGTERM');
};
