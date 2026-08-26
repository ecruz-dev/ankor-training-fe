import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { CommandResult } from './commandResult.ts';
import { e2ePaths } from './e2ePaths.ts';
import { isExecutedAsMain } from './isExecutedAsMain.ts';
import { killPidTree } from './stopChild.ts';
import { runCommand } from './runCommand.ts';

const execFileAsync = promisify(execFile);

const E2E_STACK_COMMAND_PATTERN =
  /startE2eStack\.ts|serveApp\.ts|e2e:stack|functions:serve|functions serve/i;

type ProcessRow = {
  readonly ProcessId?: number | string;
  readonly CommandLine?: string | null;
};

const parseJsonRows = (stdout: string): readonly ProcessRow[] => {
  const trimmed = stdout.trim();
  if (!trimmed) return [];
  const parsed: unknown = JSON.parse(trimmed);
  if (Array.isArray(parsed)) return parsed as readonly ProcessRow[];
  if (parsed && typeof parsed === 'object') return [parsed as ProcessRow];
  return [];
};

const readPid = (value: number | string | undefined): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

const listWindowsPidsByCommandMatch = async (pattern: RegExp): Promise<readonly number[]> => {
  const { stdout } = await execFileAsync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      "Get-CimInstance Win32_Process -Filter \"Name = 'node.exe'\" | Select-Object ProcessId, CommandLine | ConvertTo-Json -Compress",
    ],
    { windowsHide: true, maxBuffer: 20 * 1024 * 1024 },
  );

  const pids = new Set<number>();
  for (const row of parseJsonRows(stdout)) {
    const commandLine = typeof row.CommandLine === 'string' ? row.CommandLine : '';
    if (!pattern.test(commandLine)) continue;
    const pid = readPid(row.ProcessId);
    if (pid !== null && pid !== process.pid) pids.add(pid);
  }
  return [...pids];
};

const listUnixPidsByCommandMatch = async (pattern: RegExp): Promise<readonly number[]> => {
  try {
    const { stdout } = await execFileAsync('ps', ['-Ao', 'pid=,args=']);
    const pids = new Set<number>();
    for (const line of stdout.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const match = /^(\d+)\s+(.*)$/.exec(trimmed);
      if (!match) continue;
      const pid = Number.parseInt(match[1] ?? '', 10);
      const args = match[2] ?? '';
      if (!Number.isFinite(pid) || pid === process.pid) continue;
      if (pattern.test(args)) pids.add(pid);
    }
    return [...pids];
  } catch {
    return [];
  }
};

const listPortListenerPidsWindows = async (port: number): Promise<readonly number[]> => {
  const { stdout } = await execFileAsync('netstat', ['-ano'], { windowsHide: true });
  const needle = `:${port}`;
  const pids = new Set<number>();
  for (const line of stdout.split('\n')) {
    if (!line.includes('LISTENING') || !line.includes(needle)) continue;
    const parts = line.trim().split(/\s+/);
    const pidText = parts[parts.length - 1];
    const pid = Number.parseInt(pidText ?? '', 10);
    if (Number.isFinite(pid) && pid > 0 && pid !== process.pid) pids.add(pid);
  }
  return [...pids];
};

const listPortListenerPidsUnix = async (port: number): Promise<readonly number[]> => {
  try {
    const { stdout } = await execFileAsync('lsof', ['-ti', `tcp:${port}`]);
    const pids = new Set<number>();
    for (const part of stdout.split(/\s+/)) {
      const pid = Number.parseInt(part, 10);
      if (Number.isFinite(pid) && pid > 0 && pid !== process.pid) pids.add(pid);
    }
    return [...pids];
  } catch {
    return [];
  }
};

const uniquePids = (groups: readonly (readonly number[])[]): readonly number[] => [
  ...new Set(groups.flat()),
];

const stopNodeStackProcesses = async (): Promise<readonly number[]> => {
  const byCommand =
    process.platform === 'win32'
      ? await listWindowsPidsByCommandMatch(E2E_STACK_COMMAND_PATTERN)
      : await listUnixPidsByCommandMatch(E2E_STACK_COMMAND_PATTERN);

  const byPort =
    process.platform === 'win32'
      ? await listPortListenerPidsWindows(5173)
      : await listPortListenerPidsUnix(5173);

  const pids = uniquePids([byCommand, byPort]);
  for (const pid of pids) {
    killPidTree(pid);
  }
  return pids;
};

const stopSupabase = async (): Promise<CommandResult> =>
  runCommand('pnpm', ['supabase', 'stop', '--no-backup'], { cwd: e2ePaths.repoRoot });

export const stopE2eStack = async (): Promise<CommandResult> => {
  let killed: readonly number[] = [];
  try {
    killed = await stopNodeStackProcesses();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, message: `Failed to stop frontend/functions processes: ${message}` };
  }

  if (killed.length > 0) {
    console.log(`Stopped ${killed.length} e2e stack Node process tree(s).`);
  } else {
    console.log('No e2e frontend/functions processes found.');
  }

  const supabase = await stopSupabase();
  if (!supabase.ok) {
    return {
      ok: false,
      message: `Node processes stopped, but supabase stop failed: ${supabase.message}`,
    };
  }

  console.log('Supabase local stack stopped.');
  return { ok: true };
};

if (isExecutedAsMain(import.meta.url)) {
  const result = await stopE2eStack();
  if (!result.ok) {
    console.error(result.message);
    process.exit(1);
  }
}
