import { readFile, writeFile } from 'node:fs/promises';

export type ConfigData = Record<string, unknown>;

export const RenderErrorCode = {
  MissingPath: 'missing_path',
  CircularReference: 'circular_reference',
  UnclosedPlaceholder: 'unclosed_placeholder',
  UnsupportedValue: 'unsupported_value',
} as const;

export type RenderErrorCode = (typeof RenderErrorCode)[keyof typeof RenderErrorCode];

export type MissingPathError = {
  readonly code: typeof RenderErrorCode.MissingPath;
  readonly message: string;
  readonly path: string;
};

export type CircularReferenceError = {
  readonly code: typeof RenderErrorCode.CircularReference;
  readonly message: string;
  readonly cycle: readonly string[];
};

export type UnclosedPlaceholderError = {
  readonly code: typeof RenderErrorCode.UnclosedPlaceholder;
  readonly message: string;
};

export type UnsupportedValueError = {
  readonly code: typeof RenderErrorCode.UnsupportedValue;
  readonly message: string;
  readonly path: string;
};

export type RenderError = MissingPathError | CircularReferenceError | UnclosedPlaceholderError | UnsupportedValueError;

export type RenderSuccess = {
  readonly ok: true;
  readonly rendered: string;
};

export type RenderFailure = {
  readonly ok: false;
  readonly errors: readonly RenderError[];
};

export type RenderResult = RenderSuccess | RenderFailure;

export class ConfigLoadError extends Error {
  readonly name = 'ConfigLoadError';
  readonly path: string;

  constructor(path: string, message: string) {
    super(message);
    this.path = path;
  }
}

export class ConfigRenderError extends Error {
  readonly name = 'ConfigRenderError';
  readonly errors: readonly RenderError[];

  constructor(errors: readonly RenderError[]) {
    const details = errors.map((error) => `${error.code}: ${error.message}`).join('\n');
    super(`Failed to render config:\n${details}`);
    this.errors = errors;
  }
}

const PLACEHOLDER_START = '{{';
const PLACEHOLDER_END = '}}';
const ARRAY_ITEM_SEPARATOR = ', ';

type TextToken = {
  readonly type: 'text';
  readonly value: string;
};

type PlaceholderToken = {
  readonly type: 'placeholder';
  readonly path: string;
};

type TemplateToken = TextToken | PlaceholderToken;

type ParseTemplateSuccess = {
  readonly ok: true;
  readonly tokens: readonly TemplateToken[];
};

type ParseTemplateFailure = {
  readonly ok: false;
  readonly error: UnclosedPlaceholderError;
};

type ParseTemplateResult = ParseTemplateSuccess | ParseTemplateFailure;

type PathLookupFound = {
  readonly found: true;
  readonly value: unknown;
};

type PathLookupMissing = {
  readonly found: false;
};

type PathLookupResult = PathLookupFound | PathLookupMissing;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isPrimitive = (value: unknown): value is string | number | boolean | null =>
  value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';

const toErrorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

const missingPathError = (path: string): MissingPathError => ({
  code: RenderErrorCode.MissingPath,
  message: `Config does not contain path: ${path}`,
  path,
});

const circularReferenceError = (cycle: readonly string[]): CircularReferenceError => ({
  code: RenderErrorCode.CircularReference,
  message: 'Circular reference detected',
  cycle,
});

const unsupportedValueError = (path: string): UnsupportedValueError => ({
  code: RenderErrorCode.UnsupportedValue,
  message: `Unsupported value at path: ${path}`,
  path,
});

const unclosedPlaceholderError = {
  code: RenderErrorCode.UnclosedPlaceholder,
  message: 'Unclosed placeholder',
} as const satisfies UnclosedPlaceholderError;

const failure = (errors: readonly RenderError[]): RenderFailure => ({
  ok: false,
  errors,
});

const success = (rendered: string): RenderSuccess => ({
  ok: true,
  rendered,
});

const parseTemplate = (template: string): ParseTemplateResult => {
  const tokens: TemplateToken[] = [];
  let currentPosition = 0;

  while (currentPosition < template.length) {
    const start = template.indexOf(PLACEHOLDER_START, currentPosition);

    if (start === -1) {
      tokens.push({ type: 'text', value: template.slice(currentPosition) });
      break;
    }

    if (start > currentPosition) {
      tokens.push({ type: 'text', value: template.slice(currentPosition, start) });
    }

    const end = template.indexOf(PLACEHOLDER_END, start + PLACEHOLDER_START.length);
    if (end === -1) {
      return { ok: false, error: unclosedPlaceholderError };
    }

    tokens.push({
      type: 'placeholder',
      path: template.slice(start + PLACEHOLDER_START.length, end).trim(),
    });
    currentPosition = end + PLACEHOLDER_END.length;
  }

  return { ok: true, tokens };
};

const getValueAtPath = (data: unknown, path: string): PathLookupResult => {
  if (path === '') {
    return { found: false };
  }

  const segments = path.split('.');
  let current: unknown = data;

  for (const segment of segments) {
    if (Array.isArray(current)) {
      const index = Number(segment);
      if (!Number.isInteger(index) || index < 0 || index >= current.length || String(index) !== segment) {
        return { found: false };
      }

      current = current[index];
      continue;
    }

    if (!isRecord(current) || !Object.hasOwn(current, segment)) {
      return { found: false };
    }

    current = current[segment];
  }

  return { found: true, value: current };
};

const stringifyPrimitive = (value: string | number | boolean | null): string => String(value);

const stringifyArray = (path: string, values: readonly unknown[]): RenderResult => {
  const items: string[] = [];

  for (const item of values) {
    if (!isPrimitive(item)) {
      return failure([unsupportedValueError(path)]);
    }

    items.push(stringifyPrimitive(item));
  }

  return success(items.join(ARRAY_ITEM_SEPARATOR));
};

const stringifyValue = (config: ConfigData, value: unknown, path: string, trace: readonly string[]): RenderResult => {
  if (typeof value === 'string') {
    return renderString(config, value, trace);
  }

  if (Array.isArray(value)) {
    return stringifyArray(path, value);
  }

  if (isPrimitive(value)) {
    return success(stringifyPrimitive(value));
  }

  return failure([unsupportedValueError(path)]);
};

const resolvePath = (config: ConfigData, path: string, trace: readonly string[]): RenderResult => {
  if (trace.includes(path)) {
    return failure([circularReferenceError([...trace, path])]);
  }

  const lookup = getValueAtPath(config, path);
  if (!lookup.found) {
    return failure([missingPathError(path)]);
  }

  return stringifyValue(config, lookup.value, path, [...trace, path]);
};

const renderString = (config: ConfigData, template: string, trace: readonly string[]): RenderResult => {
  const parsed = parseTemplate(template);
  if (!parsed.ok) {
    return failure([parsed.error]);
  }

  const parts: string[] = [];
  const errors: RenderError[] = [];

  for (const token of parsed.tokens) {
    if (token.type === 'text') {
      parts.push(token.value);
      continue;
    }

    const resolved = resolvePath(config, token.path, trace);
    if (!resolved.ok) {
      errors.push(...resolved.errors);
      continue;
    }

    parts.push(resolved.rendered);
  }

  if (errors.length > 0) {
    return failure(errors);
  }

  return success(parts.join(''));
};

const loadConfigData = async (configJsonPath: string): Promise<ConfigData> => {
  let rawText: string;
  try {
    rawText = await readFile(configJsonPath, 'utf8');
  } catch (error) {
    throw new ConfigLoadError(configJsonPath, toErrorMessage(error));
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch (error) {
    throw new ConfigLoadError(configJsonPath, toErrorMessage(error));
  }

  if (!isRecord(parsed)) {
    throw new ConfigLoadError(configJsonPath, `Expected object config at ${configJsonPath}`);
  }

  return parsed;
};

/**
 * Recursively merges plain-object values. Arrays and primitives in `override`
 * fully replace the base value. Does not mutate `base` or `override`.
 */
export const mergeConfigData = (base: ConfigData, override: ConfigData): ConfigData => {
  const merged: Record<string, unknown> = { ...base };

  for (const [key, overrideValue] of Object.entries(override)) {
    const baseValue = merged[key];
    merged[key] =
      isRecord(baseValue) && isRecord(overrideValue) ? mergeConfigData(baseValue, overrideValue) : overrideValue;
  }

  return merged;
};

/**
 * Renders `template` with `{{dotted.path}}` placeholders resolved from
 * `config` (including placeholders nested in config values).
 */
export const renderTemplate = (config: ConfigData, template: string): RenderResult =>
  renderString(config, template, []);

/**
 * Loads and merges config JSON files (later files override earlier ones),
 * renders `templatePath`, and writes `outputPath`. Throws `ConfigLoadError`
 * when a config file cannot be read or is not a JSON object. Throws
 * `ConfigRenderError` when rendering fails and does not write `outputPath`.
 */
export const renderConfig = async (
  configJsonPaths: string | readonly string[],
  templatePath: string,
  outputPath: string,
): Promise<void> => {
  const configPathList: readonly string[] = Array.isArray(configJsonPaths) ? configJsonPaths : [configJsonPaths];
  const templatePromise = readFile(templatePath, 'utf8');
  const configDataListPromise = Promise.all(configPathList.map(loadConfigData));
  const [template, configDataList] = await Promise.all([templatePromise, configDataListPromise]);
  const mergedConfig = configDataList.reduce<ConfigData>((acc, data) => mergeConfigData(acc, data), {});
  const result = renderTemplate(mergedConfig, template);

  if (!result.ok) {
    throw new ConfigRenderError(result.errors);
  }

  await writeFile(outputPath, result.rendered, 'utf8');
  console.log(`Wrote ${outputPath}`);
};
