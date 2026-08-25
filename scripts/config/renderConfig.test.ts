import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, test } from 'node:test';
import {
  ConfigLoadError,
  ConfigRenderError,
  mergeConfigData,
  renderConfig,
  renderTemplate,
  RenderErrorCode,
} from './renderConfig.ts';
import type { ConfigData, RenderError, RenderFailure, RenderSuccess } from './renderConfig.ts';

const placeholder = (path: string): string => `{{${path}}}`;

const assertSuccess = (result: ReturnType<typeof renderTemplate>, rendered: string): RenderSuccess => {
  assert.equal(result.ok, true);
  assert.ok(result.ok);
  assert.equal(result.rendered, rendered);
  return result;
};

const assertFailure = (result: ReturnType<typeof renderTemplate>): RenderFailure => {
  assert.equal(result.ok, false);
  assert.ok(!result.ok);
  assert.ok(result.errors.length > 0);
  return result;
};

const findError = <TCode extends RenderError['code']>(
  errors: readonly RenderError[],
  code: TCode,
): Extract<RenderError, { readonly code: TCode }> => {
  const match = errors.find((error): error is Extract<RenderError, { readonly code: TCode }> => error.code === code);
  assert.ok(match, `expected an error with code ${code}`);
  return match;
};

describe('mergeConfigData', (): void => {
  test('overrides primitive keys from the overlay', (): void => {
    const merged = mergeConfigData({ host: '127.0.0.1', port: 5432 }, { port: 5433 });

    assert.deepEqual(merged, { host: '127.0.0.1', port: 5433 });
  });

  test('deep-merges nested objects', (): void => {
    const merged = mergeConfigData(
      { db: { host: '127.0.0.1', port: 5432, user: 'ankor' }, fe: { port: 5173 } },
      { db: { port: 5433 } },
    );

    assert.deepEqual(merged, {
      db: { host: '127.0.0.1', port: 5433, user: 'ankor' },
      fe: { port: 5173 },
    });
  });

  test('replaces arrays instead of concatenating them', (): void => {
    const merged = mergeConfigData({ corsOrigins: ['http://a', 'http://b'] }, { corsOrigins: ['http://c'] });

    assert.deepEqual(merged, { corsOrigins: ['http://c'] });
  });

  test('adds keys that exist only on the overlay', (): void => {
    const merged = mergeConfigData({ host: '127.0.0.1' }, { password: 'secret' });

    assert.deepEqual(merged, { host: '127.0.0.1', password: 'secret' });
  });

  test('does not mutate the base or overlay objects', (): void => {
    const base = { db: { host: '127.0.0.1', port: 5432 } };
    const overlay = { db: { port: 5433 } };

    mergeConfigData(base, overlay);

    assert.deepEqual(base, { db: { host: '127.0.0.1', port: 5432 } });
    assert.deepEqual(overlay, { db: { port: 5433 } });
  });
});

describe('renderTemplate', (): void => {
  test('returns an empty string for an empty template', (): void => {
    assertSuccess(renderTemplate({}, ''), '');
  });

  test('returns plain text unchanged', (): void => {
    assertSuccess(renderTemplate({ name: 'ankor' }, 'HOST=127.0.0.1'), 'HOST=127.0.0.1');
  });

  test('resolves a simple placeholder', (): void => {
    assertSuccess(renderTemplate({ name: 'ankor' }, `app=${placeholder('name')}`), 'app=ankor');
  });

  test('resolves nested dotted paths', (): void => {
    const config = { user: { profile: { displayName: 'Ada' } } };

    assertSuccess(renderTemplate(config, `User: ${placeholder('user.profile.displayName')}`), 'User: Ada');
  });

  test('resolves hyphenated object keys', (): void => {
    const config = { 'db-e2e': { host: '127.0.0.1' } };

    assertSuccess(renderTemplate(config, `HOST=${placeholder('db-e2e.host')}`), 'HOST=127.0.0.1');
  });

  test('resolves multiple placeholders in one template', (): void => {
    const config = { first: 'Ada', last: 'Lovelace' };

    assertSuccess(renderTemplate(config, `${placeholder('first')} ${placeholder('last')}`), 'Ada Lovelace');
  });

  test('resolves adjacent placeholders', (): void => {
    const config = { a: 'x', b: 'y' };

    assertSuccess(renderTemplate(config, `${placeholder('a')}${placeholder('b')}`), 'xy');
  });

  test('resolves placeholders nested in config values', (): void => {
    const config = {
      db: {
        user: 'ankor',
        password: 'secret',
        host: '127.0.0.1',
        port: 5432,
        database: 'ankor',
        connectionString: `postgres://${placeholder('db.user')}:${placeholder('db.password')}@${placeholder('db.host')}:${placeholder('db.port')}/${placeholder('db.database')}`,
      },
    };

    assertSuccess(
      renderTemplate(config, `DATABASE_URL=${placeholder('db.connectionString')}`),
      'DATABASE_URL=postgres://ankor:secret@127.0.0.1:5432/ankor',
    );
  });

  test('resolves placeholder chains through other templates', (): void => {
    const config = {
      name: 'Ada',
      greeting: `Hello ${placeholder('name')}`,
      message: `${placeholder('greeting')}!`,
    };

    assertSuccess(renderTemplate(config, placeholder('message')), 'Hello Ada!');
  });

  test('stringifies numbers, booleans, and null', (): void => {
    const config = { port: 5173, swaggerUi: true, empty: null };

    assertSuccess(renderTemplate(config, `PORT=${placeholder('port')}`), 'PORT=5173');
    assertSuccess(renderTemplate(config, `SWAGGER_UI=${placeholder('swaggerUi')}`), 'SWAGGER_UI=true');
    assertSuccess(renderTemplate(config, `EMPTY=${placeholder('empty')}`), 'EMPTY=null');
  });

  test('joins primitive arrays with comma-space', (): void => {
    const config = { corsOrigins: ['http://127.0.0.1:5173', 'http://127.0.0.1:4173'] };

    assertSuccess(
      renderTemplate(config, `CORS_ORIGINS=${placeholder('corsOrigins')}`),
      'CORS_ORIGINS=http://127.0.0.1:5173, http://127.0.0.1:4173',
    );
  });

  test('joins mixed primitive arrays', (): void => {
    assertSuccess(renderTemplate({ tags: [1, 'a', false] }, placeholder('tags')), '1, a, false');
  });

  test('renders an empty array as an empty string', (): void => {
    assertSuccess(renderTemplate({ corsOrigins: [] }, `CORS_ORIGINS=${placeholder('corsOrigins')}`), 'CORS_ORIGINS=');
  });

  test('resolves an array item by numeric path', (): void => {
    const config = { tags: ['alpha', 'beta'] };

    assertSuccess(renderTemplate(config, placeholder('tags.0')), 'alpha');
  });

  test('trims whitespace inside placeholder delimiters', (): void => {
    const config = { db: { host: '127.0.0.1' } };

    assertSuccess(renderTemplate(config, `HOST=${placeholder(' db.host ')}`), 'HOST=127.0.0.1');
  });

  test('fails when a placeholder path is missing', (): void => {
    const result = assertFailure(renderTemplate({ name: 'ankor' }, `HOST=${placeholder('db.host')}`));
    const error = findError(result.errors, RenderErrorCode.MissingPath);

    assert.equal(error.path, 'db.host');
    assert.equal(error.message, 'Config does not contain path: db.host');
  });

  test('fails when a placeholder is empty', (): void => {
    const result = assertFailure(renderTemplate({ name: 'ankor' }, 'HOST={{}}'));
    const error = findError(result.errors, RenderErrorCode.MissingPath);

    assert.equal(error.path, '');
  });

  test('fails on a direct circular reference', (): void => {
    const result = assertFailure(renderTemplate({ a: placeholder('b'), b: placeholder('a') }, placeholder('a')));
    const error = findError(result.errors, RenderErrorCode.CircularReference);

    assert.deepEqual(error.cycle, ['a', 'b', 'a']);
    assert.equal(error.message, 'Circular reference detected');
  });

  test('fails on a self-referential circular template', (): void => {
    const result = assertFailure(renderTemplate({ self: placeholder('self') }, placeholder('self')));
    const error = findError(result.errors, RenderErrorCode.CircularReference);

    assert.deepEqual(error.cycle, ['self', 'self']);
  });

  test('fails on a longer circular cycle', (): void => {
    const result = assertFailure(
      renderTemplate({ a: placeholder('b'), b: placeholder('c'), c: placeholder('a') }, placeholder('a')),
    );
    const error = findError(result.errors, RenderErrorCode.CircularReference);

    assert.deepEqual(error.cycle, ['a', 'b', 'c', 'a']);
  });

  test('fails on an unclosed placeholder', (): void => {
    const result = assertFailure(renderTemplate({ name: 'ankor' }, 'HOST={{name'));
    const error = findError(result.errors, RenderErrorCode.UnclosedPlaceholder);

    assert.equal(error.message, 'Unclosed placeholder');
  });

  test('fails when a placeholder resolves to an object', (): void => {
    const result = assertFailure(renderTemplate({ db: { host: '127.0.0.1', port: 5432 } }, `DB=${placeholder('db')}`));
    const error = findError(result.errors, RenderErrorCode.UnsupportedValue);

    assert.equal(error.path, 'db');
    assert.equal(error.message, 'Unsupported value at path: db');
  });

  test('fails when an array contains a non-primitive', (): void => {
    const result = assertFailure(renderTemplate({ tags: [{ name: 'a' }] }, placeholder('tags')));
    const error = findError(result.errors, RenderErrorCode.UnsupportedValue);

    assert.equal(error.path, 'tags');
  });
});

describe('renderConfig', (): void => {
  const tempDirs: string[] = [];

  after(async (): Promise<void> => {
    await Promise.all(tempDirs.map((dir) => rm(dir, { recursive: true, force: true })));
  });

  const createTempDir = async (): Promise<string> => {
    const dir = await mkdtemp(join(tmpdir(), 'ankor-render-config-'));
    tempDirs.push(dir);
    return dir;
  };

  const writeJson = async (dir: string, name: string, data: ConfigData): Promise<string> => {
    const path = join(dir, name);
    await writeFile(path, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    return path;
  };

  const writeText = async (dir: string, name: string, contents: string): Promise<string> => {
    const path = join(dir, name);
    await writeFile(path, contents, 'utf8');
    return path;
  };

  test('renders a template from a single config JSON path', async (): Promise<void> => {
    const dir = await createTempDir();
    const configPath = await writeJson(dir, 'config.json', { fe: { port: 5173 } });
    const templatePath = await writeText(dir, '.env.template', `PORT=${placeholder('fe.port')}\n`);
    const outputPath = join(dir, '.env');

    await renderConfig(configPath, templatePath, outputPath);

    assert.equal(await readFile(outputPath, 'utf8'), 'PORT=5173\n');
  });

  test('merges later config JSON files over earlier ones', async (): Promise<void> => {
    const dir = await createTempDir();
    const basePath = await writeJson(dir, 'config.json', {
      db: { user: 'ankor', password: 'change-me', host: '127.0.0.1' },
    });
    const secretsPath = await writeJson(dir, 'config.secrets.json', { db: { password: 'secret' } });
    const templatePath = await writeText(
      dir,
      '.env.template',
      `USER=${placeholder('db.user')}\nPASSWORD=${placeholder('db.password')}\n`,
    );
    const outputPath = join(dir, '.env');

    await renderConfig([basePath, secretsPath], templatePath, outputPath);

    assert.equal(await readFile(outputPath, 'utf8'), 'USER=ankor\nPASSWORD=secret\n');
  });

  test('throws ConfigRenderError and does not write output when rendering fails', async (): Promise<void> => {
    const dir = await createTempDir();
    const configPath = await writeJson(dir, 'config.json', { name: 'ankor' });
    const templatePath = await writeText(dir, '.env.template', `HOST=${placeholder('db.host')}\n`);
    const outputPath = join(dir, '.env');
    await writeFile(outputPath, 'stale\n', 'utf8');

    await assert.rejects(
      async (): Promise<void> => {
        await renderConfig(configPath, templatePath, outputPath);
      },
      (error: unknown) => {
        assert.ok(error instanceof ConfigRenderError);
        const missing = findError(error.errors, RenderErrorCode.MissingPath);
        assert.equal(missing.path, 'db.host');
        return true;
      },
    );

    assert.equal(await readFile(outputPath, 'utf8'), 'stale\n');
  });

  test('throws ConfigLoadError when a config file is not a JSON object', async (): Promise<void> => {
    const dir = await createTempDir();
    const configPath = join(dir, 'config.json');
    await writeFile(configPath, '[1, 2]\n', 'utf8');
    const templatePath = await writeText(dir, '.env.template', 'HOST=x\n');
    const outputPath = join(dir, '.env');

    await assert.rejects(
      async (): Promise<void> => {
        await renderConfig(configPath, templatePath, outputPath);
      },
      (error: unknown) => {
        assert.ok(error instanceof ConfigLoadError);
        assert.equal(error.path, configPath);
        assert.match(error.message, /Expected object config/);
        return true;
      },
    );
  });

  test('throws ConfigLoadError when a config file is invalid JSON', async (): Promise<void> => {
    const dir = await createTempDir();
    const configPath = join(dir, 'config.json');
    await writeFile(configPath, '{', 'utf8');
    const templatePath = await writeText(dir, '.env.template', 'HOST=x\n');
    const outputPath = join(dir, '.env');

    await assert.rejects(
      async (): Promise<void> => {
        await renderConfig(configPath, templatePath, outputPath);
      },
      (error: unknown) => {
        assert.ok(error instanceof ConfigLoadError);
        assert.equal(error.path, configPath);
        return true;
      },
    );
  });
});
