import { resolve } from 'node:path';
import { configLayers, repoRoot, templateFile } from './profilePaths.ts';
import { renderConfig } from './renderConfig.ts';

const layers = configLayers('local');

await Promise.all([
  renderConfig(layers, templateFile('fe.env.template'), resolve(repoRoot, 'apps/fe/.env.local')),
  renderConfig(layers, templateFile('local', 'be.env.template'), resolve(repoRoot, 'apps/be/supabase/.env')),
]);
