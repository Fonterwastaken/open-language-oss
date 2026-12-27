#!/usr/bin/env node
// Generate or verify the operational task plan.
//
//   node scripts/operational-tasks.mjs --write languages/tasks.json
//   node scripts/operational-tasks.mjs --check
//
// Inputs are committed artifacts only. The plan is deterministic: no clock,
// no random ids, no network. Priorities are heuristics, not measurements.
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {generateOperationalTasks, validateTaskPlan} from '../dist/packages/language-intelligence/src/index.js';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const read = path => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const registry = read('languages/programs.json');
const expansions = ['es', 'zh'].map(lang => ({
  programId: lang === 'es' ? 'PROG-LANG-ES-01' : 'PROG-LANG-ZH-01',
  batch: read(`languages/expansions/${lang}-batch-001.json`),
}));
const corpus = [{
  programId: 'PROG-LANG-ES-01',
  derivation: read('corpora/derived/ud-es-gsd.json'),
}];
const plan = generateOperationalTasks({registry, expansions, corpus});
const validation = validateTaskPlan(plan);
if (!validation.valid) {
  console.error(JSON.stringify(validation, null, 2));
  process.exit(1);
}
const serialized = `${JSON.stringify(plan, null, 2)}\n`;
if (args.includes('--write')) {
  writeFileSync(resolve(root, 'languages/tasks.json'), serialized);
  console.log(`Wrote languages/tasks.json: ${plan.summary.total} tasks, ${plan.summary.ready} ready, ${plan.summary.blocked} blocked.`);
  console.log(`Top ready: ${plan.summary.topReady.join(', ')}`);
} else {
  const existing = readFileSync(resolve(root, 'languages/tasks.json'), 'utf8');
  if (existing !== serialized) {
    console.error('languages/tasks.json is stale. Run node scripts/operational-tasks.mjs --write.');
    process.exit(1);
  }
  console.log(`Task plan matches: ${plan.summary.total} tasks, ${plan.summary.ready} ready, ${plan.summary.blocked} blocked.`);
}
