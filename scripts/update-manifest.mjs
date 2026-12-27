#!/usr/bin/env node
// Regenerate source-manifest.json (SHA-256 per packages/**/*.ts source file)
// after an intentional source change. See docs/PUBLIC-REPOSITORIES.md.
// The 64 modules from the original Open Language baseline stay distinguished
// from additive modules (learning-science, language-intelligence, adapters).
// Usage: npm run manifest
import {createHash} from 'node:crypto';
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join, relative, resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = [];
const walk = dir => {
  for (const e of readdirSync(dir, {withFileTypes: true})) {
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full); else if (e.isFile() && e.name.endsWith('.ts')) files.push(relative(root, full));
  }
};
walk(join(root, 'packages'));
files.sort();
const digests = {};
for (const rel of files) digests[rel] = createHash('sha256').update(readFileSync(join(root, rel))).digest('hex');
writeFileSync(join(root, 'source-manifest.json'),
  JSON.stringify({
    schemaVersion: 1,
    originalSourceModules: 64,
    addedSourceModules: Math.max(0, files.length - 64),
    totalSourceModules: files.length,
    files: digests
  }, null, 2) + '\n');
console.log(`Wrote source-manifest.json with ${files.length} file digests.`);
