import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const configDir = dirname(fileURLToPath(import.meta.url));

export const repoRoot = resolve(configDir, '../..');

export const configFile = (name: string): string => resolve(configDir, name);

export const templateFile = (...segments: readonly string[]): string => resolve(configDir, ...segments);

export const secretsFile = (profile: string): string => configFile(`config.${profile}.secrets.json`);

export const hasSecrets = (profile: string): boolean => existsSync(secretsFile(profile));

export const configLayers = (profile: string): readonly string[] => {
  const basePath = configFile(`config.${profile}.json`);
  return hasSecrets(profile) ? [basePath, secretsFile(profile)] : [basePath];
};
