#!/usr/bin/env node
import { relative } from 'node:path';
import { build } from '../src/build.mjs';
import { ConfigError } from '../src/config.mjs';

try {
  const { outDir, template, warnings } = await build();
  for (const warning of warnings) console.warn(`⚠ ${warning}`);
  console.log(`✔ Built "${template}" template → ${relative(process.cwd(), outDir) || '.'}`);
} catch (error) {
  console.error(error instanceof ConfigError ? `✖ ${error.message}` : error);
  process.exitCode = 1;
}
