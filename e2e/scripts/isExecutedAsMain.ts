import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const normalizePath = (filePath: string): string => resolve(filePath).replaceAll('\\', '/').toLowerCase();

export const isExecutedAsMain = (moduleUrl: string): boolean => {
  const entry = process.argv[1];
  if (!entry) return false;
  return normalizePath(fileURLToPath(moduleUrl)) === normalizePath(entry);
};
