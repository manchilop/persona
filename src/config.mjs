import { readFile } from 'node:fs/promises';
import { parse } from 'yaml';

export class ConfigError extends Error {
  constructor(errors, file) {
    super(`Invalid configuration in ${file}:\n${errors.map((e) => `  • ${e}`).join('\n')}`);
    this.name = 'ConfigError';
    this.errors = errors;
  }
}

const isBlank = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

const EMAIL =/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FORMATS = {
  email: (v) => EMAIL.test(v),
  uri: (v) => {
    try {
      const { protocol } = new URL(v);
      return protocol === 'http:' || protocol === 'https:';
    } catch {
      return false;
    }
  },
};

const TYPES = {
  object: (v) => v !== null && typeof v === 'object' && !Array.isArray(v),
  array: Array.isArray,
  string: (v) => typeof v === 'string',
  boolean: (v) => typeof v === 'boolean',
};

/**
 * Validates `value` against the subset of JSON Schema used by
 * config.schema.json, so the schema stays the single source of truth for
 * both editor autocompletion and build-time validation.
 */
export function validate(value, schema, path = 'config') {
  if (schema.type && !TYPES[schema.type](value)) {
    return [`${path}: expected ${schema.type}, got ${value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value}`];
  }

  const errors = [];

  if (schema.enum && !schema.enum.includes(value)) {
    errors.push(`${path}: must be one of ${schema.enum.map((v) => `"${v}"`).join(', ')} (got "${value}")`);
  }

  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push(`${path}: must not be empty`);
    }
    if (value !== '' && schema.format && FORMATS[schema.format] && !FORMATS[schema.format](value)) {
      errors.push(`${path}: "${value}" is not a valid ${schema.format === 'uri' ? 'http(s) URL' : schema.format}`);
    } else if (schema.pattern && !new RegExp(schema.pattern).test(value)) {
      errors.push(`${path}: "${value}" has an invalid format`);
    }
  }

  if (TYPES.object(value)) {
    const properties = schema.properties ?? {};
    for (const key of schema.required ?? []) {
      if (isBlank(value[key])) errors.push(`${path}.${key}: is required`);
    }
    for (const [key, child] of Object.entries(value)) {
      if (properties[key]) {
        // Empty optional fields are treated as "not set" so users can leave them blank.
        if (!isBlank(child)) errors.push(...validate(child, properties[key], `${path}.${key}`));
      } else if (schema.additionalProperties === false) {
        errors.push(`${path}.${key}: unknown option (typo?) — allowed: ${Object.keys(properties).join(', ')}`);
      }
    }
  }

  if (Array.isArray(value) && schema.items) {
    value.forEach((item, i) => errors.push(...validate(item, schema.items, `${path}[${i}]`)));
  }

  return errors;
}

export async function loadConfig(configPath, schemaPath) {
  const [source, schemaSource] = await Promise.all([
    readFile(configPath, 'utf8'),
    readFile(schemaPath, 'utf8'),
  ]);

  let config;
  try {
    config = parse(source);
  } catch (error) {
    throw new ConfigError([`YAML syntax error: ${error.message}`], configPath);
  }

  const errors = validate(config ?? {}, JSON.parse(schemaSource));
  if (errors.length) throw new ConfigError(errors, configPath);
  return config;
}
