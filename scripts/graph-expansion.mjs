#!/usr/bin/env node
// Reproducible graph-expansion pipeline.
//
//   node scripts/graph-expansion.mjs extract --graph languages/es/graph.json [--write languages/expansions/es-candidates.json]
//   node scripts/graph-expansion.mjs validate --graph languages/es/graph.json --batch languages/expansions/es-batch-001.json [--review ...]
//   node scripts/graph-expansion.mjs integrate --graph languages/es/graph.json --batch ... --review ... [--write languages/es/graph.json]
//   node scripts/graph-expansion.mjs demo [--json]
//
// Extraction never edits the graph. Integration applies only accepted,
// structurally validated patches; it cannot upgrade linguistic confidence.
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {
  extractExpansionCandidates, integrateExpansion, summarizeExpansion, validateExpansionBatch,
  validateExpansionReview
} from '../dist/packages/language-intelligence/src/index.js';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const command = args[0];
const value = name => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const read = path => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, data) => writeFileSync(resolve(root, path), `${JSON.stringify(data, null, 2)}\n`);
const fail = message => { console.error(message); process.exit(1); };

const LANGS = ['es', 'zh'];
const GRAPH = lang => `languages/${lang}/graph.json`;
const BATCH = lang => `languages/expansions/${lang}-batch-001.json`;
const REVIEW = lang => `languages/expansions/${lang}-review-001.json`;

if (command === 'extract') {
  const graphPath = value('--graph') ?? fail('extract needs --graph');
  const graph = read(graphPath);
  const batch = extractExpansionCandidates(graph);
  const batchId = value('--id');
  if (batchId) batch.id = batchId;
  const out = value('--write');
  const summary = summarizeExpansion(batch);
  if (out) write(out, batch);
  console.log(JSON.stringify({graph: graph.id, batch: batch.id, ...summary, patchable: batch.candidates.filter(c => c.patch).map(c => ({id: c.id, title: c.title}))}, null, 2));
  process.exit(0);
}

if (command === 'validate') {
  const graph = read(value('--graph') ?? fail('validate needs --graph'));
  const batch = read(value('--batch') ?? fail('validate needs --batch'));
  const batchCheck = validateExpansionBatch(graph, batch);
  let reviewCheck = null;
  const reviewPath = value('--review');
  if (reviewPath) reviewCheck = validateExpansionReview(graph, batch, read(reviewPath));
  const valid = batchCheck.valid && (!reviewCheck || reviewCheck.valid);
  console.log(JSON.stringify({graph: graph.id, batch: batch.id, valid, batch: batchCheck, review: reviewCheck}, null, 2));
  process.exit(valid ? 0 : 1);
}

if (command === 'integrate') {
  const graphPath = value('--graph') ?? fail('integrate needs --graph');
  const graph = read(graphPath);
  const batch = read(value('--batch') ?? fail('integrate needs --batch'));
  const review = read(value('--review') ?? fail('integrate needs --review'));
  const result = integrateExpansion(graph, batch, review);
  if (result.errors.length) {
    console.log(JSON.stringify({valid: false, errors: result.errors, warnings: result.warnings}, null, 2));
    process.exit(1);
  }
  const out = value('--write');
  if (out) write(out, result.graph);
  console.log(JSON.stringify({
    graph: graph.id, batch: batch.id, review: review.id, valid: true,
    applied: result.applied, skipped: result.skipped, warnings: result.warnings,
    linguisticReview: result.linguisticReview,
    wrote: out,
    note: 'Structural integration only. No claimed linguistic verification or learner evidence.'
  }, null, 2));
  process.exit(0);
}

if (command === 'demo') {
  const report = {generatedBy: 'scripts/graph-expansion.mjs demo', linguisticReview: 'absent', programs: []};
  for (const lang of LANGS) {
    const graph = read(GRAPH(lang));
    const historical = read(BATCH(lang));
    const review = read(REVIEW(lang));
    const batchCheck = validateExpansionBatch(graph, historical);
    const reviewCheck = validateExpansionReview(graph, historical, review);
    const integration = integrateExpansion(graph, historical, review);
    const fresh = extractExpansionCandidates(graph);
    const accepted = review.decisions.filter(d => d.decision === 'accepted').map(d => d.candidateId);
    const linked = historical.candidates
      .filter(c => accepted.includes(c.id) && c.patch)
      .map(c => ({candidate: c.id, unitId: c.patch.unitId, constructionId: c.patch.constructionId, present: graph.units.find(u => u.id === c.patch.unitId)?.constructionIds?.includes(c.patch.constructionId) ?? false}));
    if (!batchCheck.valid || !reviewCheck.valid) {
      report.programs.push({language: lang, valid: false, errors: [...batchCheck.errors, ...reviewCheck.errors]});
      continue;
    }
    if (integration.errors.length) {
      report.programs.push({language: lang, valid: false, errors: integration.errors});
      continue;
    }
    report.programs.push({
      language: lang,
      graph: graph.id,
      valid: true,
      historicalBatch: {id: historical.id, total: historical.candidates.length, patchable: summarizeExpansion(historical).patchable},
      review: {id: review.id, accepted, rejected: review.decisions.filter(d => d.decision === 'rejected').map(d => d.candidateId)},
      integration: {linked, idempotent: integration.applied.length === 0, pendingReapply: integration.applied},
      remainingCandidates: summarizeExpansion(fresh),
      remainingGapKinds: [...new Set(fresh.candidates.map(c => c.kind))].sort(),
    });
  }
  const valid = report.programs.every(p => p.valid);
  if (args.includes('--write')) write('languages/expansions/report.json', report);
  console.log(JSON.stringify(report, null, 2));
  console.log(valid
    ? '\nGraph expansion: PASS (deterministic validation; linguistic review absent; no learner evidence)'
    : '\nGraph expansion: FAIL');
  process.exit(valid ? 0 : 1);
}

console.error('Usage: node scripts/graph-expansion.mjs <extract|validate|integrate|demo> [options]');
process.exit(2);
