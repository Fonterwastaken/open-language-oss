#!/usr/bin/env node
// Cross-artifact verification for the language factory.
//
//   node scripts/factory-verify.mjs --write languages/verification-report.json
//   node scripts/factory-verify.mjs --check
//
// Deterministic checks can block L0. Linguistic review (L1), pedagogical
// judgement (L2), independent assessment (L3) and human evidence (L4) are not
// manufactured here; they remain not-run until real reviewers/participants exist.
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {runFactoryVerification} from '../dist/packages/language-intelligence/src/index.js';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const read = path => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const optional = path => (existsSync(resolve(root, path)) ? read(path) : undefined);
const registry = read('languages/programs.json');
const taskPlan = optional('languages/tasks.json');
const derivations = ['corpora/derived/ud-es-gsd.json'].map(optional).filter(Boolean);

const artifactPaths = {
  'PROG-LANG-ES-01': {
    graph: 'languages/es/graph.json',
    competencies: 'languages/es/competencies.json',
    objectives: 'languages/es/objectives.json',
    pack: 'languages/es/pack.json',
    spec: 'languages/es/spec.json',
  },
  'PROG-LANG-ZH-01': {
    graph: 'languages/zh/graph.json',
    demo: 'examples/mandarin-demo.json',
    spec: 'languages/zh/spec.json',
  },
  'PROG-LANG-JA-01': {spec: 'languages/ja/spec.json'},
  'PROG-LANG-AR-01': {spec: 'languages/ar/spec.json'},
  'PROG-LANG-KO-01': {spec: 'languages/ko/spec.json'},
  'PROG-LANG-PL-01': {spec: 'languages/pl/spec.json'},
};
const artifacts = {};
for (const [programId, paths] of Object.entries(artifactPaths)) {
  artifacts[programId] = Object.fromEntries(Object.entries(paths).map(([key, path]) => [key, optional(path)]).filter(([, value]) => value !== undefined));
}

const report = runFactoryVerification({registry, artifacts, taskPlan, derivations});
const serialized = `${JSON.stringify(report, null, 2)}\n`;
if (args.includes('--write')) {
  writeFileSync(resolve(root, 'languages/verification-report.json'), serialized);
  console.log(`Wrote languages/verification-report.json: ${report.summary.pass} pass, ${report.summary.fail} fail, ${report.summary.attention} attention, ${report.summary.notRun} not-run.`);
  console.log(`Staged acceptance: ${report.stagedAcceptance.level}; blockers: ${report.stagedAcceptance.blockers.join(' | ') || 'none'}`);
  if (report.summary.deterministicFailures.length) console.log(`Deterministic failures: ${report.summary.deterministicFailures.join(', ')}`);
  process.exit(0);
}

if (args.includes('--check')) {
  const existing = read('languages/verification-report.json');
  if (JSON.stringify(existing) !== JSON.stringify(report)) {
    console.error('Verification report is stale. Run node scripts/factory-verify.mjs --write.');
    process.exit(1);
  }
  if (report.summary.fail) {
    console.error(`Verification contains ${report.summary.fail} failing check(s): ${report.checks.filter(c => c.status === 'fail').map(c => c.id).join(', ')}`);
    process.exit(1);
  }
  console.log(`Verification report matches: ${report.summary.pass} pass, ${report.summary.attention} attention, ${report.summary.notRun} not-run; L0 deterministic checks have no failures.`);
  console.log('L1 linguistic review, L3 independent assessment and L4 human evidence remain not-run.');
  process.exit(0);
}

console.log(JSON.stringify(report, null, 2));
