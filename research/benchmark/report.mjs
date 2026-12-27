// Markdown report rendering for benchmark result documents.
// Distributions (median, p10–p90 over seeds) are always shown; there is
// deliberately NO single composite score — trade-offs stay visible.
import {summarizeDistribution} from './metrics.mjs';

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

  // 2. Perfect-learner starvation focus
  const perfect = runs.filter(r => r.meta.profileId === 'perfect');
  if (perfect.length) {
    L.push('## Acquisition-starvation focus (perfect learner)');
    L.push('');
    L.push('The known production defect: under a perfect learner the existing');
    L.push('scheduler completed only 492 of 2,287 competencies after 5,000 attempts');
    L.push('on the production curriculum, because decayed introduced items');
    L.push('permanently outscore new ones. Same failure mode, synthetic fixture:');
    L.push('');
    L.push('| Policy | Coverage (median) | Acquired own (median) | Starvation (median) | Review burden (median) |');
    L.push('| --- | --- | --- | --- | --- |');
    const byP2 = groupBy(perfect, r => r.meta.policyId);
    for (const [pid, rs] of [...byP2.entries()].sort()) {
      L.push(`| ${pid} | ${rng3(distOf(rs, r => r.metrics.coverage))} | ${f3(distOf(rs, r => r.metrics.acquiredOwnCount).median)} | ${rng3(distOf(rs, r => r.metrics.acquisitionStarvation))} | ${rng3(distOf(rs, r => r.metrics.reviewBurden))} |`);
    }
    L.push('');
  }

  // 3. Head-to-head: existing vs evidence baseline, per profile
  const existing = runs.filter(r => r.meta.policyId === 'open-language-existing-scheduler');
  const baseline = runs.filter(r => r.meta.policyId === 'evidence-baseline');
  if (existing.length && baseline.length) {
    L.push('## Head-to-head: existing production scheduler vs evidence baseline');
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
