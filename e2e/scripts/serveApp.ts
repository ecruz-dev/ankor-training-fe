import type { ChildProcess } from 'node:child_process';
import { e2ePaths } from './e2ePaths.ts';
import { isExecutedAsMain } from './isExecutedAsMain.ts';
import type { CommandResult } from './commandResult.ts';
import { isAppReady } from './isAppReady.ts';
import { isApiReady } from './isApiReady.ts';
import { spawnManaged } from './spawnManaged.ts';
import { stopChild } from './stopChild.ts';
import { waitForFrontend } from './waitForFrontend.ts';
import { waitForFunctions } from './waitForFunctions.ts';

type AppProcesses = {
  readonly functions: ChildProcess | null;
  readonly frontend: ChildProcess | null;
};

const stopApp = (processes: AppProcesses): void => {
  if (processes.frontend) stopChild(processes.frontend);
  if (processes.functions) stopChild(processes.functions);
};

export const serveApp = async (): Promise<CommandResult> => {
  const functions = (await isApiReady()) ? null : spawnManaged('pnpm', ['dev:functions'], { cwd: e2ePaths.repoRoot });
  const functionsReady = await waitForFunctions();
  if (!functionsReady.ok) {
    if (functions) stopChild(functions);
    return functionsReady;
  }

  const frontend = (await isAppReady()) ? null : spawnManaged('pnpm', ['dev:fe'], { cwd: e2ePaths.repoRoot });
  const frontendReady = await waitForFrontend();
  if (!frontendReady.ok) {
    if (frontend) stopChild(frontend);
    if (functions) stopChild(functions);
    return frontendReady;
  }

  const processes = { functions, frontend } as const satisfies AppProcesses;

  return new Promise<CommandResult>((resolve) => {
    let stopped = false;

    const finish = (result: CommandResult): void => {
      if (stopped) return;
      stopped = true;
      stopApp(processes);
      resolve(result);
    };

    process.on('SIGINT', () => finish({ ok: true }));
    process.on('SIGTERM', () => finish({ ok: true }));
    functions?.on('exit', (code) => {
      finish({ ok: false, message: `dev:functions exited with ${code ?? 'null'}` });
    });
    frontend?.on('exit', (code) => {
      finish({ ok: false, message: `dev:fe exited with ${code ?? 'null'}` });
    });
  });
};

if (isExecutedAsMain(import.meta.url)) {
  const result = await serveApp();
  if (!result.ok) {
    console.error(result.message);
    process.exit(1);
  }
  process.exit(0);
}
