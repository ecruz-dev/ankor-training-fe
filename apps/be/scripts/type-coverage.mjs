#!/usr/bin/env node

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const beRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const denoArgs = ['check', '--config', 'supabase/functions/deno.json', 'supabase/functions/api/index.ts'];

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

const stripAnsi = (text) => text.replace(/\u001b\[[0-9;]*m/g, '');

const readMaxErrors = (pkg) => {
  if (!isRecord(pkg) || !isRecord(pkg.typeCoverage)) {
    throw new Error('apps/be/package.json is missing typeCoverage.maxErrors');
  }

  const maxErrors = pkg.typeCoverage.maxErrors;
  if (typeof maxErrors !== 'number' || !Number.isInteger(maxErrors) || maxErrors < 0) {
    throw new Error('typeCoverage.maxErrors must be a non-negative integer');
  }

  return maxErrors;
};

const parseErrorCount = (output) => {
  const matches = [...stripAnsi(output).matchAll(/Found (\d+) errors?\./g)];
  if (matches.length === 0) {
    return null;
  }

  return Number(matches[matches.length - 1][1]);
};

const pkg = JSON.parse(readFileSync(join(beRoot, 'package.json'), 'utf8'));
const maxErrors = readMaxErrors(pkg);
const denoCli = createRequire(import.meta.url).resolve('deno/bin.cjs');

const result = spawnSync(process.execPath, [denoCli, ...denoArgs], {
  cwd: beRoot,
  encoding: 'utf8',
  env: process.env,
});

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;
const parsedCount = parseErrorCount(output);
const errorCount = result.status === 0 ? (parsedCount ?? 0) : parsedCount;

if (errorCount === null) {
  console.error('deno check failed without an error count. Fix the toolchain, then retry.');
  process.stderr.write(output);
  process.exit(1);
}

if (errorCount > maxErrors) {
  console.error(`deno check: ${errorCount} errors (ceiling ${maxErrors}). Run pnpm typecheck:be for details.`);
  process.stderr.write(output);
  process.exit(1);
}

console.log(`deno check: ${errorCount} errors (ceiling ${maxErrors}).`);
if (errorCount < maxErrors) {
  console.log(`Lower typeCoverage.maxErrors in apps/be/package.json to ${errorCount}.`);
}
