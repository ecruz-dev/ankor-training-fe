import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = dirname(fileURLToPath(import.meta.url));
const e2eDir = resolve(scriptsDir, '..');

export const e2ePaths = {
  e2eDir,
  repoRoot: resolve(e2eDir, '..'),
  seedSqlPathsArg: './seeds/e2e.sql',
} as const;
