// Markdown report rendering for benchmark result documents.
// Distributions (median, p10–p90 over seeds) are always shown; there is
// deliberately NO single composite score — trade-offs stay visible.
import {summarizeDistribution, paretoFrontier} from './metrics.mjs';

const f3 = x => (x === null || x === undefined ? '—' : Number(x).toFixed(3));
const rng3 = d => (d.n === 0 ? '—' : `${f3(d.median)} [${f3(d.p10)}–${f3(d.p90)}]`);

function groupBy(runs, keyFn) {
  const m = new Map();
  for (const r of runs) {
    const k = keyFn(r);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(r);
  }
  return m;
}

function distOf(runs, pick) {
  return summarizeDistribution(runs.map(pick));
}

export function renderMarkdown(doc) {
  const cfg = doc.config;
  const runs = doc.runs ?? [];
  const L = [];
  L.push(`# Learning-engine benchmark — ${doc.kind}`);
  L.push('');
  L.push('> Independent evaluation of scheduling policies against seeded simulated');
  L.push('> learners on a synthetic, rights-cleared curriculum fixture. Simulated');
  L.push('> learners are engineering tools with a known ground truth; they are not');
  L.push('> human participants, and no human-outcome claim is made from this report.');
  L.push('> There is deliberately no single composite score: acquisition, retention,');
  L.push('> transfer, burden and calibration trade off, and the trade-offs are the');
  L.push('> result. See research/METHODOLOGY.md and the limitations section therein.');
  L.push('');
  L.push('## Run configuration');
  L.push('');
  L.push('| Field | Value |');
  L.push('| --- | --- |');
  L.push(`| Generated at | ${doc.env?.generatedAt ?? '—'} |`);
  L.push(`| Git HEAD | ${doc.env?.gitHead ?? '—'} |`);
  L.push(`| Node | ${doc.env?.node ?? '—'} (${doc.env?.platform ?? '—'}/${doc.env?.arch ?? '—'}) |`);
  L.push(`| Curriculum | ${cfg.curriculumId} v${cfg.curriculumVersion}, size ${cfg.curriculumSize}, seed ${cfg.curriculumSeed} |`);
  L.push(`| Curriculum SHA-256 | \`${String(cfg.curriculumHash ?? '').slice(0, 16)}…\` |`);
  L.push(`| Horizon | ${cfg.horizonDays} days${cfg.maxAttempts ? `, max ${cfg.maxAttempts} attempts/run` : ''} |`);
  L.push(`| Seeds | ${cfg.seeds.join(', ')} |`);
  L.push(`| Profiles | ${cfg.profiles.join(', ')} |`);
  L.push(`| Policies | ${cfg.policies.join(', ')} |`);
  L.push(`| Runs | ${runs.length} |`);
  L.push('');

  // 1. By policy, aggregated over profiles x seeds
  L.push('## Results by policy (median over profiles × seeds, [p10–p90])');
  L.push('');
  L.push('| Policy (version) | Acquired own-modality /hr | Coverage | Retention @30d mean R (acquired) | Transfer gap | Review burden | Calibration ECE | Acquisition starvation |');
  L.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
  const byPolicy = groupBy(runs, r => `${r.meta.policyId}@${r.meta.policyVersion}`);
  for (const [key, rs] of [...byPolicy.entries()].sort()) {
    L.push([
      key,
      rng3(distOf(rs, r => r.metrics.acquiredOwnPerHour)),
      rng3(distOf(rs, r => r.metrics.coverage)),
      rng3(distOf(rs, r => r.metrics.retention.d30.acquiredMeanR)),
      rng3(distOf(rs, r => r.metrics.transferGap)),
      rng3(distOf(rs, r => r.metrics.reviewBurden)),
      rng3(distOf(rs, r => r.metrics.calibration.ece)),
      rng3(distOf(rs, r => r.metrics.acquisitionStarvation)),
    ].join(' | ').replace(/^/, '| ').replace(/$/, ' |'));
  }
  L.push('');

  // 1b. Coverage-vs-competence funnel (P0.3): exposure is not mastery.
  L.push('## Coverage vs competence funnel (median counts; % of curriculum)');
  L.push('');
  L.push('Coverage means *attempted*. The funnel separates exposure from');
  L.push('understanding, independent recall, durable mastery (recalled AND');
  L.push('retained ≥0.8 at +7d), delayed retention (+30d), and cross-modality');
  L.push('transfer (production recall ≥0.8 at +7d). A policy at 100% coverage');
  L.push('has taught nothing by itself — read the whole row.');
  L.push('');
  L.push('| Policy | Exposed | Attempted (coverage) | Understood R≥0.5 | Recalled R≥0.8 | Mastered (+7d) | Retained +30d | Transferred prod +7d | Mastered/hr |');
  L.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  const funnelCell = (rs, key) => {
    const d = distOf(rs, r => r.metrics.funnel?.[key]);
    if (d.n === 0) return '—';
    const total = rs[0].metrics.funnel?.total ?? 0;
    const pct = total ? `${(d.median / total * 100).toFixed(0)}%` : '?';
    return `${f3(d.median)} (${pct})`;
  };
  for (const [key, rs] of [...byPolicy.entries()].sort()) {
    L.push(`| ${key} | ${funnelCell(rs, 'exposedCount')} | ${funnelCell(rs, 'attemptedCount')} | ${funnelCell(rs, 'understoodCount')} | ${funnelCell(rs, 'recalledCount')} | ${funnelCell(rs, 'masteredCount')} | ${funnelCell(rs, 'retained30Count')} | ${funnelCell(rs, 'transferredProd7Count')} | ${rng3(distOf(rs, r => r.metrics.funnel?.masteredPerHour))} |`);
  }
  L.push('');
  L.push('### Worst-case outcomes (across profiles × seeds)');
  L.push('');
  L.push('| Policy | Min coverage | p10 mastered/hr | Max review burden | Max failure-loop rate |');
  L.push('| --- | --- | --- | --- | --- |');
  for (const [key, rs] of [...byPolicy.entries()].sort()) {
    L.push(`| ${key} | ${f3(distOf(rs, r => r.metrics.coverage).min)} | ${f3(distOf(rs, r => r.metrics.funnel?.masteredPerHour).p10)} | ${f3(distOf(rs, r => r.metrics.reviewBurden).max)} | ${f3(distOf(rs, r => r.metrics.failureLoops.attemptsInStreaks4PlusRate).max)} |`);
  }
  L.push('');

  // 1c. Pareto frontier (P0.4): no single winner, by construction.
  if (byPolicy.size >= 2) {
    const items = [...byPolicy.entries()].map(([key, rs]) => ({
      key,
      objectives: [
        distOf(rs, r => r.metrics.funnel?.masteredPerHour).median,
        distOf(rs, r => r.metrics.funnel?.durablePerHour).median,
        distOf(rs, r => r.metrics.coverage).median,
        distOf(rs, r => r.metrics.failureLoops.attemptsInStreaks4PlusRate).median,
        distOf(rs, r => r.metrics.reviewBurden).median,
      ],
      directions: [1, 1, 1, -1, -1],
    }));
    const {frontier, dominated, excluded} = paretoFrontier(items);
    L.push('## Pareto frontier (no single winner)');
    L.push('');
    L.push('Objectives (policy medians over profiles × seeds): mastered/hr ↑,');
    L.push('durable retained+30d/hr ↑, coverage ↑, failure-loop rate ↓, review');
    L.push('burden ↓. A policy is on the frontier if no other policy is at');
    L.push('least as good on every objective and better on one. Frontier');
    L.push('membership is NOT a recommendation — read the trade-offs in the');
    L.push('tables above (objectives are correlated; medians hide worst cases,');
    L.push('see worst-case table).');
    L.push('');
    L.push(`Frontier: ${frontier.join(', ') || '—'}`);
    if (dominated.length) {
      L.push('');
      L.push('| Dominated policy | Dominated by |');
      L.push('| --- | --- |');
      for (const d of dominated) L.push(`| ${d.key} | ${d.dominatedBy.join(', ')} |`);
    }
    if (excluded.length) L.push('', `Excluded (missing objective data): ${excluded.join(', ')}`);
    L.push('');
  }

  // 2. Perfect-learner starvation focus
  const perfect = runs.filter(r => r.meta.profileId === 'perfect');
  if (perfect.length) {
    L.push('## Acquisition-starvation focus (perfect learner)');
    L.push('');
    L.push('Historical defect (pre-fix build): under a perfect learner the');
    L.push('existing scheduler completed only 492 of 2,287 competencies after');
    L.push('5,000 attempts on the production curriculum, because decayed');
    L.push('introduced items permanently outscored new ones. Post-fix rows');
    L.push('below measure the current build on the synthetic fixture; the');
    L.push('below-baseline residual for slower learners is analyzed in');
    L.push('research/RESIDUAL-STARVATION.md:');
    L.push('');
    L.push('| Policy | Coverage (median) | Acquired own (median) | Starvation (median) | Review burden (median) |');
    L.push('| --- | --- | --- | --- | --- |');
    const byP2 = groupBy(perfect, r => r.meta.policyId);
    for (const [pid, rs] of [...byP2.entries()].sort()) {
      L.push(`| ${pid} | ${rng3(distOf(rs, r => r.metrics.coverage))} | ${f3(distOf(rs, r => r.metrics.acquiredOwnCount).median)} | ${rng3(distOf(rs, r => r.metrics.acquisitionStarvation))} | ${rng3(distOf(rs, r => r.metrics.reviewBurden))} |`);
    }
    L.push('');
  }

  // 3. Head-to-head: existing vs evidence baseline, per profile.
  // Prefer the production-faithful adapter when present; fall back to the
  // simplified experimental adapter (labeled as such in its policy id —
  // pre-P0.2 artifacts use the simplified adapter's id).
  const faithfulRuns = runs.filter(r => r.meta.policyId === 'open-language-existing-scheduler-faithful');
  const simplifiedRuns = runs.filter(r => r.meta.policyId === 'open-language-existing-scheduler');
  const existing = faithfulRuns.length ? faithfulRuns : simplifiedRuns;
  const existingLabel = faithfulRuns.length
    ? 'existing production scheduler (faithful session adapter)'
    : 'existing production scheduler (simplified adapter, no session exclusion)';
  const baseline = runs.filter(r => r.meta.policyId === 'evidence-baseline');
  if (existing.length && baseline.length) {
    L.push(`## Head-to-head: ${existingLabel} vs evidence baseline`);
    L.push('');
    L.push('| Learner profile | Existing acquired/hr | Baseline acquired/hr | Existing coverage | Baseline coverage | Existing ECE | Baseline ECE |');
    L.push('| --- | --- | --- | --- | --- | --- | --- |');
    const profiles = [...new Set(runs.map(r => r.meta.profileId))].sort();
    for (const prof of profiles) {
      const e = existing.filter(r => r.meta.profileId === prof);
      const b = baseline.filter(r => r.meta.profileId === prof);
      L.push(`| ${prof} | ${rng3(distOf(e, r => r.metrics.acquiredOwnPerHour))} | ${rng3(distOf(b, r => r.metrics.acquiredOwnPerHour))} | ${rng3(distOf(e, r => r.metrics.coverage))} | ${rng3(distOf(b, r => r.metrics.coverage))} | ${rng3(distOf(e, r => r.metrics.calibration.ece))} | ${rng3(distOf(b, r => r.metrics.calibration.ece))} |`);
    }
    L.push('');
  }

  // 4. Retention horizons for the two headline policies
  L.push('## Retention by horizon (acquired competencies, mean true recall prob.)');
  L.push('');
  L.push('| Policy | @1d | @7d | @30d | @90d |');
  L.push('| --- | --- | --- | --- | --- |');
  for (const [key, rs] of [...byPolicy.entries()].sort()) {
    const cell = h => rng3(distOf(rs, r => r.metrics.retention[h].acquiredMeanR));
    L.push(`| ${key} | ${cell('d1')} | ${cell('d7')} | ${cell('d30')} | ${cell('d90')} |`);
  }
  L.push('');

  // 5. Sensitivity
  if (doc.sensitivity && Object.keys(doc.sensitivity).length) {
    L.push('## Sensitivity to learner-model assumptions');
    L.push('');
    L.push('Median acquired/hr under perturbed learner parameters (subset of');
    L.push('profiles/seeds). If the ordering between policies flips under a');
    L.push('perturbation, conclusions from the base model must be hedged.');
    L.push('');
    L.push('| Perturbation | Policy | Acquired/hr (median) | Coverage (median) |');
    L.push('| --- | --- | --- | --- |');
    for (const [name, sRuns] of Object.entries(doc.sensitivity)) {
      const byPol = groupBy(sRuns, r => r.meta.policyId);
      for (const [pid, rs] of [...byPol.entries()].sort()) {
        L.push(`| ${name} | ${pid} | ${rng3(distOf(rs, r => r.metrics.acquiredOwnPerHour))} | ${rng3(distOf(rs, r => r.metrics.coverage))} |`);
      }
    }
    L.push('');
  }

  // 6. Counterfactual policies (P1.3)
  if (doc.counterfactual?.length) {
    L.push('## Counterfactual policies vs baselines (subset grid)');
    L.push('');
    L.push('Benchmark-only candidate mechanisms against transparent baselines,');
    L.push('on the profiles where residual starvation bites. Simulated');
    L.push('superiority here is NOT evidence for production deployment; it');
    L.push('bounds how much headroom scheduling choice has and which');
    L.push('mechanism buys it. Read trade-offs across columns.');
    L.push('');
    L.push('| Policy | Mastered/hr | Coverage | Retained+30 meanR (acq) | Failure-loop rate | Review burden | ECE |');
    L.push('| --- | --- | --- | --- | --- | --- | --- |');
    const byCf = groupBy(doc.counterfactual, r => `${r.meta.policyId}@${r.meta.policyVersion}`);
    for (const [key, rs] of [...byCf.entries()].sort()) {
      L.push(`| ${key} | ${rng3(distOf(rs, r => r.metrics.funnel?.masteredPerHour))} | ${rng3(distOf(rs, r => r.metrics.coverage))} | ${rng3(distOf(rs, r => r.metrics.retention.d30.acquiredMeanR))} | ${rng3(distOf(rs, r => r.metrics.failureLoops.attemptsInStreaks4PlusRate))} | ${rng3(distOf(rs, r => r.metrics.reviewBurden))} | ${rng3(distOf(rs, r => r.metrics.calibration.ece))} |`);
    }
    L.push('');
  }

  // 7. Robust-experiments structure grid (P0.4)
  if (doc.robustStructures?.length) {
    L.push('## Robustness across graph structures');
    L.push('');
    L.push('Policy subset × curriculum structures × stress profiles (medians');
    L.push('over profiles × seeds). `Stalls` sums faithful-adapter session');
    L.push('exhaustions (meta.policyStats.stalls) over runs — read with');
    L.push('coverage: a stall-heavy row with low min-coverage is a deadlock');
    L.push('risk, not a rounding error. Monte Carlo variation across seeds');
    L.push('is shown; uncertainty about the learner model itself is NOT in');
    L.push('these intervals (see research/ROBUST-EXPERIMENTS.md).');
    L.push('');
    L.push('| Structure | Policy | Coverage (median) | Min coverage | Mastered/hr (median) | Stalls (sum) |');
    L.push('| --- | --- | --- | --- | --- | --- |');
    const byStruct = groupBy(doc.robustStructures,
      r => `${r.meta.curriculumStructure ?? String(r.meta.curriculumHash).slice(0, 8)}|${r.meta.policyId}`);
    for (const [key, rs] of [...byStruct.entries()].sort()) {
      const [structName, pid] = key.split('|');
      const stalls = rs.reduce((a, r) => a + (r.meta.policyStats?.stalls ?? 0), 0);
      L.push(`| ${structName} | ${pid} | ${f3(distOf(rs, r => r.metrics.coverage).median)} | ${f3(distOf(rs, r => r.metrics.coverage).min)} | ${rng3(distOf(rs, r => r.metrics.funnel?.masteredPerHour))} | ${stalls} |`);
    }
    L.push('');
  }

  // 8. Intervention-selection experiment (P0.3): main runs are the base
  // assumption set; bracket sets vary the targeted-repair claim.
  if (doc.assumptionSets && Object.keys(doc.assumptionSets).length) {
    L.push('## Intervention selection under assumption sets');
    L.push('');
    L.push('Main runs use the registry-default assumptions; bracket sets vary');
    L.push('the diagnostic/repair misconception-effect claim (see');
    L.push('research/INTERVENTION-SELECTION.md). A conclusion about switching');
    L.push('interventions is only as good as the sets it survives. Simulated');
    L.push('learners have no latency model: timed/automaticity interventions');
    L.push('are represented by cost/assistance only.');
    L.push('');
    const sets = [['base (registry defaults)', runs], ...Object.entries(doc.assumptionSets)];
    for (const [name, sRuns] of sets) {
      L.push(`### Assumptions: ${name}`);
      L.push('');
      L.push('| Policy | Mastered/hr | Coverage | Retained+30 meanR (acq) | Failure-loop rate | Switches after failure (median) |');
      L.push('| --- | --- | --- | --- | --- | --- |');
      const byPol = groupBy(sRuns, r => r.meta.policyId);
      for (const [pid, rs] of [...byPol.entries()].sort()) {
        L.push(`| ${pid} | ${rng3(distOf(rs, r => r.metrics.funnel?.masteredPerHour))} | ${rng3(distOf(rs, r => r.metrics.coverage))} | ${rng3(distOf(rs, r => r.metrics.retention.d30.acquiredMeanR))} | ${rng3(distOf(rs, r => r.metrics.failureLoops.attemptsInStreaks4PlusRate))} | ${f3(distOf(rs, r => r.metrics.interventions?.switchesAfterFailure).median)} |`);
      }
      L.push('');
    }
  }

  L.push('## Caveats');
  L.push('');
  L.push('- Synthetic fixture curriculum, not the production Mandarin course;');
  L.push('  coverage/competency counts are fixture-relative.');
  L.push('- Learner models are parametric simulators with documented assumptions');
  L.push('  (research/LEARNER-MODEL.md), not validated against human data.');
  L.push('- Exponential forgetting is a simplification (see evidence registry);');
  L.push('  sensitivity runs probe ranking stability under parameter changes.');
  L.push('- The existing-scheduler rows evaluate the production scheduler as-is');
  L.push('  on this branch, through the read-only adapter; they are not a');
  L.push('  proposed scheduler, and no production code was changed by this benchmark.');
  L.push('');
  return L.join('\n');
}
