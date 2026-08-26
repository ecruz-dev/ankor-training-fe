import { e2ePaths } from './e2ePaths.ts';
import { isExecutedAsMain } from './isExecutedAsMain.ts';
import type { CommandResult } from './commandResult.ts';
import { runCommand } from './runCommand.ts';

const supabase = async (args: readonly string[]): Promise<CommandResult> =>
  runCommand('pnpm', ['supabase', ...args], { cwd: e2ePaths.repoRoot });

const ensureSupabaseRunning = async (): Promise<CommandResult> => {
  const status = await supabase(['status']);
  if (status.ok) return status;
  return supabase(['start']);
};

export const resetE2eDatabase = async (): Promise<CommandResult> => {
  const running = await ensureSupabaseRunning();
  if (!running.ok) return running;
  return supabase(['db', 'reset', '--yes', '--sql-paths', e2ePaths.seedSqlPathsArg]);
};

if (isExecutedAsMain(import.meta.url)) {
  const result = await resetE2eDatabase();
  if (!result.ok) {
    console.error(result.message);
    process.exit(1);
  }
}
