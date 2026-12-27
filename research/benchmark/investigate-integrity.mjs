// Phase 4 (P0.5): benchmark-integrity measurements.
// Quantifies three previously characterized weaknesses so the audit
// (research/BENCHMARK-INTEGRITY-AUDIT.md) reports magnitudes, not just
// existence:
//  1. Horizon-visibility advantage of the evidence baseline: how much
//     does knowing the true horizon (ctx.horizonDays) help vs a
//     mis-specified horizon?
//  2. Calibration gaming: greedy-immediate's ECE vs baseline ECE at
//     collapsed coverage (ECE alone is gameable by cowardice).
//  3. Intervention cost accounting overshoot: with long interventions
//     (conversation 120s), how far can study minutes exceed the daily
//     budget? (The day-boundary check uses the nominal 20s attempt;
//     totals.studyMinutes itself is exact.)
// Simulation only.
import {execSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {generateCurriculum} from './curriculum.mjs';
import {spacedRetrievalBaseline, EXPERIMENTAL_POLICY_FACTORIES} from './policies.mjs';
import {runSimulation} from './simulate.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPORTS = resolve(HERE, '..', 'reports');
const CUR = generateCurriculum({seed: 20261227, size: 240});
const HORIZON = 45;

// 1. Horizon visibility: wrap baseline with a lying ctx.
function withHorizon(ctxHorizon, id) {
  const base = spacedRetrievalBaseline();
  return {
    ...base, id,
    select(view, rng, ctx) {
      return base.select(view, rng, {...ctx, horizonDays: ctxHorizon});
    },
  };
}
const horizonRuns = [];
for (const claimed of [22, 45, 90, 180]) {
  for (const profileId of ['typical', 'struggling']) {
    for (const seed of [1, 2, 3]) {
      const r = runSimulation({
        curriculum: CUR, profileId, policy: withHorizon(claimed, `horizon-${claimed}`),
        seed, horizonDays: HORIZON,
      });
      horizonRuns.push({
        claimedHorizon: claimed, profileId, seed,
        masteredPerHour: r.metrics.funnel.masteredPerHour,
        coverage: r.metrics.coverage,
      });
    }
  }
}
const med = xs => xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)];
console.log('== horizon visibility (true horizon 45d) ==');
for (const claimed of [22, 45, 90, 180]) {
  const rs = horizonRuns.filter(r => r.claimedHorizon === claimed);
  console.log(`  claimed=${claimed}: mastered/hr=${med(rs.map(r => r.masteredPerHour))?.toFixed(3)} coverage=${med(rs.map(r => r.coverage))}`);
}

// 2. Calibration gaming.
console.log('\n== calibration gaming (typical/struggling, seeds 1-3) ==');
const calib = {};
for (const [pid, factory] of [
  ['evidence-baseline', () => spacedRetrievalBaseline()],
  ['exp-greedy-immediate', EXPERIMENTAL_POLICY_FACTORIES['exp-greedy-immediate']],
]) {
  const rs = [];
  for (const profileId of ['typical', 'struggling']) {
    for (const seed of [1, 2, 3]) {
      const r = runSimulation({curriculum: CUR, profileId, policy: factory(), seed, horizonDays: HORIZON});
      rs.push({ece: r.metrics.calibration.ece, coverage: r.metrics.coverage, n: r.metrics.calibration.n});
    }
  }
  calib[pid] = rs;
  console.log(`  ${pid}: ECE=${med(rs.map(r => r.ece))?.toFixed(4)} coverage=${med(rs.map(r => r.coverage))} calibN=${med(rs.map(r => r.n))}`);
}

// 3. Cost overshoot with conversation-heavy assignments.
function withConversation(base) {
  return {
    ...base, id: 'probe-conversation',
    select(view, rng, ctx) {
      const p = base.select(view, rng, ctx);
      if (!p) return p;
      const it = view.items.get(p.competencyId);
      return {...p, intervention: it.introduced ? 'conversation' : 'cued-recall'};
    },
  };
}
const conv = runSimulation({
  curriculum: CUR, profileId: 'typical', policy: withConversation(spacedRetrievalBaseline()),
  seed: 1, horizonDays: 30,
});
const nominalMaxHours = 30 * 30 / 60;
console.log(`\n== cost accounting (conversation-heavy, 30d) ==`);
console.log(`  studyHours=${conv.metrics.studyHours} nominalBudgetHours=${nominalMaxHours} ratio=${(conv.metrics.studyHours / nominalMaxHours).toFixed(4)} attempts=${conv.metrics.outcomes.attempts}`);

const config = {size: 240, horizonDays: HORIZON, curriculumSeed: 20261227};
const hash = createHash('sha256').update(JSON.stringify(config)).digest('hex').slice(0, 12);
const doc = {
  kind: 'benchmark-integrity-probe',
  config,
  env: {
    gitHead: (() => { try { return execSync('git rev-parse HEAD', {encoding: 'utf8'}).trim(); } catch { return 'unknown'; } })(),
    generatedAt: new Date().toISOString(), node: process.version,
  },
  horizonVisibilityRuns: horizonRuns,
  calibrationGaming: calib,
  costAccounting: {
    studyHours: conv.metrics.studyHours,
    nominalBudgetHours: nominalMaxHours,
    ratio: conv.metrics.studyHours / nominalMaxHours,
    attempts: conv.metrics.outcomes.attempts,
  },
};
const outPath = join(REPORTS, `integrity-probe-${hash}.json`);
writeFileSync(outPath, JSON.stringify(doc, null, 2));
console.log(`\nWrote -> ${outPath}`);
