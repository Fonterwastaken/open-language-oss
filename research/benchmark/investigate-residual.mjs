// P0.1 residual-starvation investigation probe.
// Usage: node research/benchmark/investigate-residual.mjs
// Writes research/reports/reference-residual-investigation.json and prints
// Markdown tables (consumed by research/RESIDUAL-STARVATION.md).
//
// Questions:
// 1. Budget ladder: at matched attempt budgets, how large is the coverage
//    gap (existing-faithful vs evidence-baseline) per learner profile, and
//    where does it close? (pathological scheduling vs insufficient time:
//    a gap at EQUAL budget that closes only with 2-4x budget is scheduling;
//    proportional shortfall in all policies is time.)
// 2. Structure sweep: does prerequisite topology amplify the gap?
// 3. Pick composition: acquisition/repair/retention/variation share of
//    faithful-adapter picks (mechanism attribution).
// 4. Failure loops: streak>=4 failure-attempt rate per policy/profile.
import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {generateCurriculum} from './curriculum.mjs';
import {createExistingSchedulerPolicy} from './existing-scheduler.mjs';
import {createFaithfulSchedulerPolicy} from './existing-scheduler-faithful.mjs';
import {spacedRetrievalBaseline, sequentialPolicy} from './policies.mjs';
import {resolveProfile} from './learner.mjs';
import {runSimulation} from './simulate.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '..', 'reports', 'reference-residual-investigation.json');

const POLICIES = {
  faithful: c => createFaithfulSchedulerPolicy(c),
  simplified: c => createExistingSchedulerPolicy(c),
  baseline: () => spacedRetrievalBaseline(),
  sequential: () => sequentialPolicy(),
};

const horizonFor = (profileId, attempts) =>
  Math.ceil((attempts * (20 / 60)) / resolveProfile(profileId).minutesPerDay) + 2;

function runGrid({curriculum, profiles, policyIds, budgets, seed = 1}) {
  const rows = [];
  for (const profileId of profiles) {
    for (const pid of policyIds) {
      for (const attempts of budgets) {
        const r = runSimulation({
          curriculum,
          profileId,
          policy: POLICIES[pid](curriculum),
          seed,
          horizonDays: horizonFor(profileId, attempts),
          maxAttempts: attempts,
        });
        const m = r.metrics;
        rows.push({
          profileId, policyId: pid, attempts,
          coverage: m.coverage,
          burden: m.reviewBurden,
          eligibleStarved: m.eligibleStarvedCount,
          loopRate: m.failureLoops.attemptsInStreaks4PlusRate,
          mastered: m.funnel.masteredCount,
          masteredPerHour: m.funnel.masteredPerHour,
          acquiredPerHour: m.acquiredOwnPerHour,
          reasonCounts: r.meta.policyStats?.reasonCounts ?? null,
          boostEligiblePicks: r.meta.policyStats?.boostEligiblePicks ?? null,
          stalls: r.meta.policyStats?.stalls ?? null,
          stoppedReason: r.meta.stoppedReason,
        });
        console.log(`  ${profileId} x ${pid} x ${attempts}: cov=${m.coverage} mastered=${m.funnel.masteredCount} burden=${m.reviewBurden} loops=${m.failureLoops.attemptsInStreaks4PlusRate}`);
      }
    }
  }
  return rows;
}

function mdTable(headers, rows) {
  const L = [`| ${headers.join(' | ')} |`, `| ${headers.map(() => '---').join(' | ')} |`];
  for (const r of rows) L.push(`| ${r.join(' | ')} |`);
  return L.join('\n');
}

function main() {
  mkdirSync(dirname(OUT), {recursive: true});
  const out = {};

  // --- 1+3+4: budget ladder on the layered fixture ---
  console.log('== Budget ladder (size 600, layered) ==');
  const layered = generateCurriculum({size: 600, seed: 20261227, structure: 'layered'});
  out.ladder = runGrid({
    curriculum: layered,
    profiles: ['typical', 'struggling', 'slowAcquisition', 'recognitionStrong', 'microDose', 'perfect'],
    policyIds: ['faithful', 'simplified', 'baseline', 'sequential'],
    budgets: [650, 1300, 2600, 5200],
  });

  // --- 2: structure sweep at fixed budget ---
  console.log('== Structure sweep (size 600, 1300 attempts) ==');
  out.structures = {};
  for (const structure of ['layered', 'chain', 'wide', 'clustered']) {
    const c = generateCurriculum({size: 600, seed: 20261227, structure});
    out.structures[structure] = runGrid({
      curriculum: c,
      profiles: ['typical', 'struggling'],
      policyIds: ['faithful', 'baseline'],
      budgets: [1300],
    });
  }

  writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(`\nWrote ${OUT}`);

  // --- Markdown summary for the investigation report ---
  const f3 = x => x === null || x === undefined ? '—' : Number(x).toFixed(3);
  const byKey = (rows, prof, pol) => rows.find(r => r.profileId === prof && r.policyId === pol);

  console.log('\n## Budget ladder: coverage (faithful / baseline) — gap = scheduling pathology at equal budget');
  const ladderRows = [];
  for (const prof of ['typical', 'struggling', 'slowAcquisition', 'recognitionStrong', 'microDose', 'perfect']) {
    for (const att of [650, 1300, 2600, 5200]) {
      const f = byKey(out.ladder.filter(r => r.attempts === att), prof, 'faithful');
      const b = byKey(out.ladder.filter(r => r.attempts === att), prof, 'baseline');
      const s = byKey(out.ladder.filter(r => r.attempts === att), prof, 'sequential');
      ladderRows.push([prof, att, f3(f.coverage), f3(b.coverage), f3(b.coverage - f.coverage), f3(s.coverage), f3(f.loopRate), f3(b.loopRate)]);
    }
  }
  console.log(mdTable(['Profile', 'Attempts', 'Faithful cov', 'Baseline cov', 'Gap', 'Sequential cov', 'Faithful loopRate', 'Baseline loopRate'], ladderRows));

  console.log('\n## Structure sweep: coverage faithful vs baseline (1300 attempts)');
  const structRows = [];
  for (const [structure, rows] of Object.entries(out.structures)) {
    for (const prof of ['typical', 'struggling']) {
      const f = rows.find(r => r.profileId === prof && r.policyId === 'faithful');
      const b = rows.find(r => r.profileId === prof && r.policyId === 'baseline');
      structRows.push([structure, prof, f3(f.coverage), f3(b.coverage), f3(b.coverage - f.coverage), f3(f.eligibleStarved), f3(f.loopRate)]);
    }
  }
  console.log(mdTable(['Structure', 'Profile', 'Faithful cov', 'Baseline cov', 'Gap', 'Faithful eligible-starved', 'Faithful loopRate'], structRows));

  console.log('\n## Pick composition (faithful adapter, 1300-attempt runs, layered)');
  const compRows = [];
  for (const prof of ['typical', 'struggling', 'slowAcquisition', 'perfect']) {
    const f = byKey(out.ladder.filter(r => r.attempts === 1300), prof, 'faithful');
    const rc = f.reasonCounts ?? {};
    const tot = Object.values(rc).reduce((a, b) => a + b, 0) || 1;
    const share = k => `${((rc[k] ?? 0) / tot * 100).toFixed(1)}%`;
    compRows.push([prof, share('acquisition'), share('repair'), share('retention'), share('variation'), share('fluency'), f.boostEligiblePicks]);
  }
  console.log(mdTable(['Profile', 'Acquisition', 'Repair', 'Retention', 'Variation', 'Fluency', 'Boost-active picks'], compRows));
}

main();
