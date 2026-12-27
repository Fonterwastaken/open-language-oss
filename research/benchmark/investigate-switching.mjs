// Phase 4 (P0.4): intervention-switching robustness probe.
// Question: does switching intervention after repeated failure robustly
// reduce failure loops across seeds, threshold variants, time costs,
// misconception dynamics, and graph structures — and at what
// mastered/hr cost? The never-switch control (repeat-same) separates
// the switching effect from intervention-mix effects; the fixed-
// retrieval arm is the no-intervention baseline. New in Phase 4: the
// TRUE-state loop metric (metrics-v2) is reported alongside the
// estimator-based one to detect definitional artifacts.
//
// Output: content-addressed JSON in research/reports/ plus console
// medians. Simulation only — no human-efficacy claim.
import {execSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {generateCurriculum} from './curriculum.mjs';
import {spacedRetrievalBaseline, withInterventions, EXPERIMENTAL_POLICY_FACTORIES} from './policies.mjs';
import {ASSUMPTION_SETS} from './interventions.mjs';
import {runSimulation} from './simulate.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPORTS = resolve(HERE, '..', 'reports');
const SIZE = 240;
const HORIZON = 45;
const CUR_SEED = 20261227;

// Failure-streak ladder with configurable thresholds.
const ladder = ({guidedAt = 1, repairAt = 2, explicitAt = 4} = {}) => (view, it) => {
  if (it.streakFails >= explicitAt) return 'explicit-explanation';
  if (it.streakFails >= repairAt) return 'targeted-repair';
  if (it.streakFails >= guidedAt) return 'guided-discovery';
  return 'cued-recall';
};

const switchStd = () => withInterventions(spacedRetrievalBaseline(), ladder(), 'probe-switch-std');
const switchSensitive = () => withInterventions(spacedRetrievalBaseline(),
  ladder({guidedAt: 1, repairAt: 1, explicitAt: 3}), 'probe-switch-sensitive');
const switchPersistent = () => withInterventions(spacedRetrievalBaseline(),
  ladder({guidedAt: 2, repairAt: 3, explicitAt: 6}), 'probe-switch-persistent');
const fixedRetrieval = () => EXPERIMENTAL_POLICY_FACTORIES['exp-interv-fixed-retrieval']();
const repeatSame = () => EXPERIMENTAL_POLICY_FACTORIES['exp-interv-repeat-same']();

const COST_CHEAP = {
  'guided-discovery': {durationSec: 25},
  'targeted-repair': {durationSec: 15},
  'explicit-explanation': {durationSec: 30},
};
const COST_EXPENSIVE = {
  'guided-discovery': {durationSec: 100},
  'targeted-repair': {durationSec: 60},
  'explicit-explanation': {durationSec: 120},
};

const curricula = {
  layered: generateCurriculum({seed: CUR_SEED, size: SIZE, structure: 'layered'}),
  chain: generateCurriculum({seed: CUR_SEED, size: SIZE, structure: 'chain'}),
};

function slim(result, label) {
  const m = result.metrics;
  return {
    label,
    policyId: result.meta.policyId,
    profileId: result.meta.profileId,
    seed: result.meta.seed,
    structure: result.meta.curriculumStructure,
    masteredPerHour: m.funnel.masteredPerHour,
    coverage: m.coverage,
    loopsEstimatorRate: m.failureLoops.attemptsInStreaks4PlusRate,
    loopsTrueRate: m.failureLoops.trueStreak4PlusRate,
    ret30: m.retention.d30.acquiredMeanR,
    studyHours: m.studyHours,
    attempts: m.outcomes.attempts,
    switchesAfterFailure: m.interventions.switchesAfterFailure,
    stoppedReason: result.meta.stoppedReason,
  };
}

const runs = [];
function grid({label, factories, profiles, structures, seeds, learnerParams = {}, interventionAssumptions = {}}) {
  for (const [policyId, factory] of Object.entries(factories)) {
    for (const structure of structures) {
      for (const profileId of profiles) {
        for (const seed of seeds) {
          const r = runSimulation({
            curriculum: curricula[structure], profileId, policy: factory(), seed,
            horizonDays: HORIZON, learnerParams, interventionAssumptions,
          });
          runs.push(slim(r, label));
        }
      }
    }
  }
  console.log(`${label}: ${Object.keys(factories).length * profiles.length * structures.length * seeds.length} runs done (total ${runs.length})`);
}

const P4 = ['typical', 'struggling', 'misconceptionProne', 'slowAcquisition'];
const S8 = [1, 2, 3, 4, 5, 6, 7, 8];

// A. Core: switching vs controls across seeds/profiles/structures.
grid({
  label: 'core',
  factories: {'fixed-retrieval': fixedRetrieval, 'repeat-same': repeatSame, 'switch-std': switchStd},
  profiles: P4, structures: ['layered', 'chain'], seeds: S8,
});
// B. Threshold variants (layered).
grid({
  label: 'thresholds',
  factories: {'switch-std': switchStd, 'switch-sensitive': switchSensitive, 'switch-persistent': switchPersistent},
  profiles: P4, structures: ['layered'], seeds: S8,
});
// C. Intervention time-cost variants (layered, seeds 1-4).
grid({
  label: 'cost-cheap', factories: {'switch-std': switchStd},
  profiles: P4, structures: ['layered'], seeds: [1, 2, 3, 4], interventionAssumptions: COST_CHEAP,
});
grid({
  label: 'cost-expensive', factories: {'switch-std': switchStd},
  profiles: P4, structures: ['layered'], seeds: [1, 2, 3, 4], interventionAssumptions: COST_EXPENSIVE,
});
// D. Misconception dynamics variants + diagnosis assumption sets.
for (const [label, learnerParams] of [
  ['dyn-fraction35', {misconceptionFraction: 0.35}],
  ['dyn-penalty85', {misconceptionFraction: 0.4, misconceptionPenalty: 0.85}],
]) {
  grid({
    label,
    factories: {'fixed-retrieval': fixedRetrieval, 'switch-std': switchStd},
    profiles: ['misconceptionProne', 'heritageLearner'], structures: ['layered'], seeds: S8, learnerParams,
  });
}
for (const setName of ['diagnosis-strong', 'diagnosis-none']) {
  grid({
    label: `assump-${setName}`,
    factories: {'fixed-retrieval': fixedRetrieval, 'switch-std': switchStd},
    profiles: ['misconceptionProne', 'heritageLearner'], structures: ['layered'], seeds: S8,
    interventionAssumptions: ASSUMPTION_SETS[setName],
  });
}

const med = xs => xs.length ? xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)] : null;
function summarize(label, subset) {
  const byPol = {};
  for (const r of subset) (byPol[r.policyId] ??= []).push(r);
  console.log(`\n== ${label} ==`);
  for (const [pid, rs] of Object.entries(byPol)) {
    console.log(`  ${pid}: mastered/hr=${med(rs.map(r => r.masteredPerHour))?.toFixed(3)} loopsEst=${med(rs.map(r => r.loopsEstimatorRate))?.toFixed(4)} loopsTrue=${med(rs.map(r => r.loopsTrueRate))?.toFixed(4)} cov=${med(rs.map(r => r.coverage))} ret30=${med(rs.map(r => r.ret30))?.toFixed(3)}`);
  }
}
for (const label of [...new Set(runs.map(r => r.label))]) {
  summarize(label, runs.filter(r => r.label === label));
}

const config = {size: SIZE, horizonDays: HORIZON, curriculumSeed: CUR_SEED, structures: Object.keys(curricula)};
const hash = createHash('sha256').update(JSON.stringify(config) + runs.length).digest('hex').slice(0, 12);
const doc = {
  kind: 'benchmark-switching-robustness',
  config,
  env: {
    gitHead: (() => { try { return execSync('git rev-parse HEAD', {encoding: 'utf8'}).trim(); } catch { return 'unknown'; } })(),
    generatedAt: new Date().toISOString(),
    node: process.version,
  },
  note: 'Simulation only. Intervention effects are assumptions (see interventions.mjs); loopTrue is the Phase 4 true-state metric (metrics-v2).',
  runs,
};
const outPath = join(REPORTS, `switching-robustness-${hash}.json`);
writeFileSync(outPath, JSON.stringify(doc, null, 2));
console.log(`\nWrote ${runs.length} runs -> ${outPath}`);
