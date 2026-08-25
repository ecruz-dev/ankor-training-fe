import { resolve } from 'node:path';
import { configFile, configLayers, hasSecrets, repoRoot, secretsFile, templateFile } from './profilePaths.ts';
import { renderConfig } from './renderConfig.ts';

type HostedProfile = 'stand' | 'prod';

type HostedProfileOutputs = {
  readonly feEnv: string;
  readonly beSecretsEnv: string;
};

const outputsByProfile = {
  stand: {
    feEnv: 'apps/fe/.env.staging',
    beSecretsEnv: 'apps/be/supabase/.env.stand.secrets',
  },
  prod: {
    feEnv: 'apps/fe/.env.production',
    beSecretsEnv: 'apps/be/supabase/.env.prod.secrets',
  },
} as const satisfies Record<HostedProfile, HostedProfileOutputs>;

export const renderHostedProfile = async (profile: HostedProfile): Promise<void> => {
  const layers = configLayers(profile);
  const outputs = outputsByProfile[profile];
  const feJob = renderConfig(layers, templateFile('fe.env.template'), resolve(repoRoot, outputs.feEnv));

  if (!hasSecrets(profile)) {
    await feJob;
    console.warn(
      `Missing ${secretsFile(profile)}. Copy ${configFile(`config.${profile}.secrets.example.json`)} and fill values to render BE secrets.`,
    );
    return;
  }

  await Promise.all([
    feJob,
    renderConfig(layers, templateFile(profile, 'be.secrets.env.template'), resolve(repoRoot, outputs.beSecretsEnv)),
  ]);
};
