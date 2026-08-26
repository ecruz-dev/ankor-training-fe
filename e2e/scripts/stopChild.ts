import { spawn, type ChildProcess } from 'node:child_process';

export const killPidTree = (pid: number): void => {
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(pid), '/t', '/f'], { stdio: 'ignore' });
    return;
  }

  try {
    process.kill(pid, 'SIGTERM');
  } catch {
    // Process may already be gone.
  }
};

export const stopChild = (child: ChildProcess): void => {
  if (child.pid === undefined || child.exitCode !== null) return;
  killPidTree(child.pid);
};
