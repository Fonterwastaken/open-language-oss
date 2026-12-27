// Benchmark runner. Commands (see root package.json):
//   npm run benchmark:learning   single-policy deep run (default: existing
//                                scheduler, perfect learner, 5,000 attempts —
//                                the starvation-reproduction configuration)
//   npm run benchmark:compare    policies x profiles x seeds comparison
//   npm run benchmark:report     render a Markdown report from a compare run
//
// Outputs are content-addressed JSON documents under research/reports/
// (filename embeds a hash of the resolved configuration), plus console
// summaries. Every document records config, seeds, curriculum hash,
// scheduler versions, learner-parameter digest, git HEAD and environment.
import {execSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync, readdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {generateCurriculum, FIXTURE_ID, FIXTURE_VERSION} from './curriculum.mjs';
import {LEARNER_PROFILES, resolveProfile} from './learner.mjs';
import {REFERENCE_POLICY_FACTORIES, COUNTERFACTUAL_POLICY_FACTORIES, EXPERIMENTAL_POLICY_FACTORIES} from './policies.mjs';
import {ASSUMPTION_SETS} from './interventions.mjs';
import {createExistingSchedulerPolicy, EXISTING_POLICY_ID} from './existing-scheduler.mjs';
import {createFaithfulSchedulerPolicy, FAITHFUL_POLICY_ID} from './existing-scheduler-faithful.mjs';
import {runSimulation} from './simulate.mjs';
import {renderMarkdown} from './report.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPORTS_DIR = resolve(HERE, '..', 'reports');

function parseArgs(argv) {
  const out = {_: []};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        out[key] = next;
        i++;
      } else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

function parseList(v, fallback) {
  if (v === undefined || v === true) return fallback;
  return String(v).split(',').map(s => s.trim()).filter(Boolean);
}

function parseSeeds(v, fallback) {
  return parseList(v, fallback).map(s => Number(s));
}

function gitHead() {
  try {
    return execSync('git rev-parse HEAD', {encoding: 'utf8'}).trim();
  } catch {
    return 'unknown';
  }
}

function envMeta() {
  return {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    gitHead: gitHead(),
    generatedAt: new Date().toISOString(),
  };
}

function configHash(cfg) {
  return createHash('sha256').update(JSON.stringify(cfg)).digest('hex').slice(0, 12);
}

function makePolicy(policyId, curriculum) {
  if (policyId === FAITHFUL_POLICY_ID || policyId === 'existing-faithful') {
    return createFaithfulSchedulerPolicy(curriculum);
  }
  if (policyId === EXISTING_POLICY_ID || policyId === 'existing') {
    // Simplified experimental adapter (no session exclusion). Kept as an
    // explicitly labeled condition; not part of the default compare grid.
    return createExistingSchedulerPolicy(curriculum);
  }
  const factory = REFERENCE_POLICY_FACTORIES[policyId]
    ?? COUNTERFACTUAL_POLICY_FACTORIES[policyId]
    ?? EXPERIMENTAL_POLICY_FACTORIES[policyId];
  if (!factory) throw new RangeError(`unknown policy: ${policyId}`);
  return factory();
}

function executeRuns({curriculum, policies, profiles, seeds, horizonDays, maxAttempts, learnerParams, interventionAssumptions = {}, includePerCompetency}) {
  const runs = [];
  for (const policyId of policies) {
    for (const profileId of profiles) {
      for (const seed of seeds) {
        const policy = makePolicy(policyId, curriculum);
        const t0 = Date.now();
        const result = runSimulation({
          curriculum,
          profileId,
          learnerParams,
          interventionAssumptions,
          policy,
          seed,
          horizonDays,
          maxAttempts,
        });
        const run = {meta: result.meta, metrics: result.metrics, totals: result.totals, wallMs: Date.now() - t0};
        if (includePerCompetency) run.perCompetency = result.perCompetency;
        runs.push(run);
        console.log(`  ${policyId} x ${profileId} x seed ${seed}: acquired/hr=${result.metrics.acquiredOwnPerHour} coverage=${result.metrics.coverage} (${run.wallMs}ms)`);
      }
    }
  }
  return runs;
}

const SENSITIVITY_PERTURBATIONS = {
  'forgetting-half': {stabilityMult: 0.5},
  'forgetting-double': {stabilityMult: 2},
  'no-spacing-bonus': {spacingBonus: 0},
    'high-guessing': {guessGivenFail: 0.7},
    'wide-productive-gap': {productiveGap: 0.3},
  // Alternative-dynamics conditions (P1.4): conclusions must survive a
  // learner-model change, not just parameter perturbations.
  'power-law-forgetting': {decayModel: 'power'},
  'misconception-heavy': {misconceptionFraction: 0.35, misconceptionPenalty: 0.7},
};

function main() {
  const mode = process.argv[2] ?? 'compare';
  const args = parseArgs(process.argv.slice(3));
  if (!['learning', 'compare', 'report', 'robust', 'interventions'].includes(mode)) {
    console.error(`unknown mode: ${mode} (expected learning|compare|report|robust|interventions)`);
    process.exit(2);
  }
  mkdirSync(REPORTS_DIR, {recursive: true});

  if (mode === 'report' && !args.run) {
    const from = args.from ?? args.path;
    let docPath = from;
    if (!docPath) {
      const candidates = readdirSync(REPORTS_DIR)
        .filter(f => f.startsWith('compare-') && f.endsWith('.json'))
        .map(f => join(REPORTS_DIR, f))
        .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
      if (!candidates.length) {
        console.error('benchmark:report: no compare-*.json found in research/reports/ (run benchmark:compare first)');
        process.exit(1);
      }
      docPath = candidates[0];
    }
    const doc = JSON.parse(readFileSync(docPath, 'utf8'));
    const md = renderMarkdown(doc);
    const mdPath = docPath.replace(/\.json$/, '.md');
    writeFileSync(mdPath, md);
    console.log(`\nReport written: ${mdPath}`);
    return;
  }

  const isLearning = mode === 'learning';
  // Phase-3 grids (P0.4). Robust mode: main runs = policy subset x ALL
  // profiles on the layered structure; robustStructures = policy subset
  // x 4 graph structures x stress profiles. Interventions mode: the
  // intervention-policy set x stress profiles x assumption sets.
  // 'bounded-quota' is the factory key; the policy's own id is
  // 'counterfactual-bounded-quota'.
  const ROBUST_POLICIES = ['evidence-baseline', FAITHFUL_POLICY_ID, 'exp-budgeted-repair', 'exp-uncertainty-aware', 'exp-greedy-immediate', 'bounded-quota'];
  const ROBUST_MAIN_POLICIES = [...ROBUST_POLICIES, 'exp-goal-conversation', 'exp-goal-reading'];
  const ROBUST_PROFILES = ['typical', 'struggling', 'misconceptionProne', 'returning'];
  const INTERVENTION_POLICIES = ['evidence-baseline', 'exp-interv-fixed-input', 'exp-interv-fixed-retrieval', 'exp-interv-switch-on-fail', 'exp-interv-repeat-same', 'exp-interv-adaptive'];
  const INTERVENTION_PROFILES = ['typical', 'struggling', 'misconceptionProne', 'recognitionStrong', 'slowAcquisition'];
  const profiles = isLearning
    ? parseList(args.profile, ['perfect'])
    : (mode === 'interventions' && args.profile === undefined
      ? INTERVENTION_PROFILES
      : (args.profile === 'all' || args.profile === undefined ? Object.keys(LEARNER_PROFILES) : parseList(args.profile)));
  // Default compare grid: reference policies + the production-faithful
  // adapter. The simplified adapter ('existing') is an opt-in
  // experimental condition via --policy existing.
  const policies = isLearning
    ? parseList(args.policy, [FAITHFUL_POLICY_ID])
    : (args.policy === 'all'
      ? [...Object.keys(REFERENCE_POLICY_FACTORIES), FAITHFUL_POLICY_ID]
      : (args.policy !== undefined
        ? parseList(args.policy)
        : (mode === 'robust' ? ROBUST_MAIN_POLICIES
          : mode === 'interventions' ? INTERVENTION_POLICIES
          : [...Object.keys(REFERENCE_POLICY_FACTORIES), FAITHFUL_POLICY_ID])));
  const seeds = isLearning ? parseSeeds(args.seeds ?? args.seed, [1]) : parseSeeds(args.seeds, mode === 'robust' ? [1, 2] : [1, 2, 3]);
  const size = Number(args.size ?? (isLearning ? 2287 : 240));
  const maxAttempts = isLearning
    ? Number(args.maxAttempts ?? args.attempts ?? 5000)
    : (args.maxAttempts ? Number(args.maxAttempts) : Infinity);
  // Learning mode defaults to an attempt-capped reproduction configuration:
  // derive the horizon from the attempt budget and the profile's daily
  // minutes so pacing-based policies see the true planning horizon
  // (5000 attempts at 20s, 60 min/day ≈ 28 days for the perfect learner).
  let horizonDays;
  if (args.days) horizonDays = Number(args.days);
  else if (isLearning) {
    const mins = resolveProfile(profiles[0]).minutesPerDay;
    horizonDays = Math.ceil((maxAttempts * (20 / 60)) / mins) + 2;
  } else horizonDays = 45;
  const curriculumSeed = Number(args.curriculumSeed ?? 20261227);
  const structure = args.structure ?? 'layered';

  const curriculum = generateCurriculum({seed: curriculumSeed, size, structure});
  console.log(`Benchmark ${mode}: curriculum size=${size} seed=${curriculumSeed} hash=${curriculum.hash.slice(0, 12)}…`);
  console.log(`Policies: ${policies.join(', ')}`);
  console.log(`Profiles: ${profiles.join(', ')}`);
  console.log(`Seeds: ${seeds.join(', ')} horizonDays=${horizonDays} maxAttempts=${Number.isFinite(maxAttempts) ? maxAttempts : '∞'}`);

  const runs = executeRuns({
    curriculum,
    policies,
    profiles,
    seeds,
    horizonDays,
    maxAttempts,
    learnerParams: {},
    includePerCompetency: isLearning,
  });

  let sensitivity = null;
  if (!isLearning && args.sensitivity) {
    sensitivity = {};
    const sProfiles = ['typical', 'struggling'];
    const sPolicies = [...policies].filter(p =>
      p === EXISTING_POLICY_ID || p === FAITHFUL_POLICY_ID || p === 'evidence-baseline' || p === 'sequential');
    for (const [name, params] of Object.entries(SENSITIVITY_PERTURBATIONS)) {
      console.log(`Sensitivity: ${name}`);
      sensitivity[name] = executeRuns({
        curriculum,
        policies: sPolicies.length ? sPolicies : ['evidence-baseline'],
        profiles: sProfiles,
        seeds: [1, 2],
        horizonDays,
        maxAttempts,
        learnerParams: params,
        includePerCompetency: false,
      });
    }
  }

  // Counterfactual grid (P1.3): candidate policies vs transparent
  // baselines on the profiles where residual starvation bites hardest.
  let counterfactual = null;
  if (!isLearning && args.counterfactual) {
    const cfPolicies = [
      ...Object.keys(COUNTERFACTUAL_POLICY_FACTORIES),
      'evidence-baseline', FAITHFUL_POLICY_ID, 'sequential',
    ];
    const cfProfiles = ['typical', 'struggling', 'slowAcquisition', 'recognitionStrong', 'limitedTime', 'microDose', 'rapidForgetting'];
    console.log(`Counterfactual grid: ${cfPolicies.join(', ')}`);
    counterfactual = executeRuns({
      curriculum,
      policies: cfPolicies,
      profiles: cfProfiles,
      seeds: [1, 2, 3],
      horizonDays,
      maxAttempts,
      learnerParams: {},
      includePerCompetency: false,
    });
  }

  // Robust-experiments structure grid (P0.4): same policies across graph
  // structures, on the stress profiles where structure bites.
  let robustStructures = null;
  if (mode === 'robust') {
    robustStructures = [];
    for (const structureName of ['layered', 'chain', 'wide', 'clustered']) {
      const c = structureName === structure
        ? curriculum
        : generateCurriculum({seed: curriculumSeed, size, structure: structureName});
      console.log(`Robust structures: ${structureName} (hash=${c.hash.slice(0, 12)}…)`);
      robustStructures.push(...executeRuns({
        curriculum: c,
        policies: ROBUST_POLICIES,
        profiles: ROBUST_PROFILES,
        seeds,
        horizonDays,
        maxAttempts,
        learnerParams: {},
        includePerCompetency: false,
      }));
    }
  }

  // Intervention assumption sets (P0.3): main runs above are the `base`
  // assumptions; these are the bracket sets. Conclusions about switching
  // interventions must state which assumptions they survive.
  let assumptionSets = null;
  if (mode === 'interventions') {
    assumptionSets = {};
    for (const [setName, assumptions] of Object.entries(ASSUMPTION_SETS)) {
      if (setName === 'base') continue; // main runs = base assumptions
      console.log(`Intervention assumption set: ${setName}`);
      assumptionSets[setName] = executeRuns({
        curriculum,
        policies,
        profiles,
        seeds,
        horizonDays,
        maxAttempts,
        learnerParams: {},
        interventionAssumptions: assumptions,
        includePerCompetency: false,
      });
    }
  }

  const cfg = {
    curriculumId: FIXTURE_ID,
    curriculumVersion: FIXTURE_VERSION,
    curriculumHash: curriculum.hash,
    curriculumSize: size,
    curriculumSeed,
    structure,
    policies,
    profiles,
    seeds,
    horizonDays,
    maxAttempts: Number.isFinite(maxAttempts) ? maxAttempts : null,
    ...(mode === 'robust' ? {
      robustStructures: ['layered', 'chain', 'wide', 'clustered'],
      robustStructurePolicies: ROBUST_POLICIES,
      robustStructureProfiles: ROBUST_PROFILES,
    } : {}),
    ...(mode === 'interventions' ? {interventionAssumptionSets: Object.keys(ASSUMPTION_SETS)} : {}),
  };
  const doc = {
    kind: `benchmark-${mode}`,
    config: cfg,
    env: envMeta(),
    runs,
    ...(sensitivity ? {sensitivity} : {}),
    ...(counterfactual ? {counterfactual} : {}),
    ...(robustStructures ? {robustStructures} : {}),
    ...(assumptionSets ? {assumptionSets} : {}),
  };
  const outName = `${mode}-${configHash(cfg)}.json`;
  const outPath = join(REPORTS_DIR, outName);
  writeFileSync(outPath, JSON.stringify(doc, null, 2));
  console.log(`\nWrote ${runs.length} runs -> ${outPath}`);

  if (mode === 'report') {
    const mdPath = outPath.replace(/\.json$/, '.md');
    writeFileSync(mdPath, renderMarkdown(doc));
    console.log(`Report written: ${mdPath}`);
  } else {
    console.log(`Render a report with: npm run benchmark:report -- --from ${outPath}`);
  }
}

main();
