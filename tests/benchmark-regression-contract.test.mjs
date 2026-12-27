// Production regression contract (P0.5): reproducible acceptance cases
// for future scheduler changes, derived from this benchmark's measured
// counterexamples. Each case is labeled:
//
//   BLOCKING        — deterministic invariant; a failure means the
//                     production change under test regressed a known
//                     requirement. Do not merge over it.
//   CHARACTERIZATION — asserts the CURRENT measured behavior of a known
//                     defect/limitation. A failure is a spec-change
//                     alarm: production changed (better or worse) and
//                     the benchmark docs (FINDINGS-FOR-PRODUCTION.md,
//                     RESIDUAL-STARVATION.md) must be updated in the
//                     same change. It is NOT automatically a defect.
//
// Simulation-based cases can never, by themselves, block a production
// change on effectiveness grounds — the BLOCKING cases here are
// software/behavioral invariants (coverage completion under generous
// budgets, session-size limits, no-stall guarantees), while comparative
// effectiveness findings are characterization. Full contract text and
// exact commands: research/PRODUCTION-REGRESSION-CONTRACT.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateCurriculum, curriculumFromCompetencies} from '../research/benchmark/curriculum.mjs';
import {LEARNER_PROFILES} from '../research/benchmark/learner.mjs';
import {createFaithfulSchedulerPolicy} from '../research/benchmark/existing-scheduler-faithful.mjs';
import {spacedRetrievalBaseline, EXPERIMENTAL_POLICY_FACTORIES} from '../research/benchmark/policies.mjs';
import {runSimulation} from '../research/benchmark/simulate.mjs';

const FULL_SEED = 20261227;

function run(curriculum, profileId, policy, opts = {}) {
  return runSimulation({curriculum, profileId, policy, seed: 1, ...opts});
}
const faithful = curriculum => createFaithfulSchedulerPolicy(curriculum);

// R1 — BLOCKING (regression guard for the acquisition-starvation fix).
// Historical defect: pre-fix build completed ~55% of the 2,287-competency
// curriculum at 5,000 attempts under a perfect learner because decayed
// introduced items permanently outscored new ones. Current build: 1.000.
test('contract R1 [blocking]: perfect learner, full scale — faithful adapter completes coverage', () => {
  const curriculum = generateCurriculum({seed: FULL_SEED, size: 2287});
  const res = run(curriculum, 'perfect', faithful(curriculum), {horizonDays: 40, maxAttempts: 5000});
  assert.equal(res.metrics.coverage, 1);
  assert.equal(res.meta.policyStats.stalls, 0);
  assert.equal(res.metrics.eligibleStarvedCount, 0);
});

// R2 — CHARACTERIZATION (known residual defect, slower learners at scale).
// Measured (typical, 600, 1,300 attempts): faithful 0.643 vs baseline 1.000.
// Band asserts the mechanism persists as documented; if production fixes
// the residual, this fails loudly so the docs get updated — by design.
test('contract R2 [characterization]: residual slow-learner starvation band (typical/600)', () => {
  const curriculum = generateCurriculum({size: 600, seed: FULL_SEED, structure: 'layered'});
  const base = run(curriculum, 'typical', spacedRetrievalBaseline(), {horizonDays: 15, maxAttempts: 1300});
  const faith = run(curriculum, 'typical', faithful(curriculum), {horizonDays: 15, maxAttempts: 1300});
  assert.ok(base.metrics.coverage >= 0.99, `baseline coverage ${base.metrics.coverage}`);
  assert.ok(faith.metrics.coverage >= 0.5 && faith.metrics.coverage <= 0.8,
    `faithful coverage ${faith.metrics.coverage} outside documented band [0.5, 0.8] (measured 0.643)`);
  assert.ok(faith.metrics.coverage < base.metrics.coverage);
});

// R3 — BLOCKING (session invariant): sessions never exceed 60 picks.
// The faithful adapter rotates sessions at 60 picks; a production change
// that breaks the session cap (or stalls) violates the session contract.
test('contract R3 [blocking]: faithful sessions respect the 60-pick cap, zero stalls', () => {
  const curriculum = generateCurriculum({size: 240, seed: FULL_SEED});
  const res = run(curriculum, 'perfect', faithful(curriculum), {horizonDays: 45});
  const s = res.meta.policyStats;
  assert.equal(s.stalls, 0);
  assert.ok(s.sessions >= 2, `expected multiple sessions, got ${s.sessions}`);
  assert.ok(s.picks <= 60 * s.sessions,
    `picks ${s.picks} exceed 60/session cap (sessions=${s.sessions})`);
  assert.equal(s.rejectedEvents, 0);
});

// R5a — BLOCKING (maintenance at feasible scale): with the typical
// learner at 240 competencies, both schedulers keep everything recalled
// (no review starvation) over 90 days.
test('contract R5a [blocking]: review maintenance holds at feasible scale (typical/240/90d)', () => {
  const curriculum = generateCurriculum({size: 240, seed: FULL_SEED});
  for (const [label, policy] of [['baseline', spacedRetrievalBaseline()], ['faithful', faithful(curriculum)]]) {
    const res = run(curriculum, 'typical', policy, {horizonDays: 90});
    assert.equal(res.metrics.coverage, 1, `${label} coverage`);
    assert.equal(res.metrics.reviewStarvation.forgottenAndStarvedCount, 0,
      `${label} review-starved items`);
    assert.ok(res.metrics.retention.d30.acquiredMeanR >= 0.6,
      `${label} ret@30d ${res.metrics.retention.d30.acquiredMeanR}`);
  }
});

// R5b — CHARACTERIZATION (maintenance limit): for a rapid-forgetting
// learner at 600 competencies, NEITHER scheduler can maintain the full
// set within budget (measured review-starved rate >0.6 of peak-mastered
// for both). Acquisition still completes under the baseline. A future
// scheduler claiming to fix this must show it here first.
test('contract R5b [characterization]: rapid-forgetting maintenance limit at scale', () => {
  const curriculum = generateCurriculum({size: 600, seed: FULL_SEED, structure: 'layered'});
  const base = run(curriculum, 'rapidForgetting', spacedRetrievalBaseline(), {horizonDays: 30, maxAttempts: 2600});
  assert.equal(base.metrics.coverage, 1);
  assert.ok(base.metrics.reviewStarvation.rateOfPeakMastered > 0.5,
    `baseline review-starved rate ${base.metrics.reviewStarvation.rateOfPeakMastered} (measured ~0.60)`);
  const faith = run(curriculum, 'rapidForgetting', faithful(curriculum), {horizonDays: 30, maxAttempts: 2600});
  assert.ok(faith.metrics.reviewStarvation.rateOfPeakMastered > 0.5,
    `faithful review-starved rate ${faith.metrics.reviewStarvation.rateOfPeakMastered} (measured ~0.61)`);
});

// R7 — BLOCKING (returning learner): after a 45-day inactivity gap, the
// baseline still completes coverage and retains durably.
test('contract R7 [blocking]: returning learner recovers after 45d gap', () => {
  const curriculum = generateCurriculum({size: 240, seed: FULL_SEED});
  const res = run(curriculum, 'returning', spacedRetrievalBaseline(), {horizonDays: 120});
  assert.equal(res.meta.inactivityGapApplied, true);
  assert.equal(res.metrics.coverage, 1);
  assert.ok(res.metrics.retention.d30.acquiredMeanR >= 0.4,
    `returning ret@30d ${res.metrics.retention.d30.acquiredMeanR} (measured 0.587)`);
  assert.ok(res.metrics.funnel.masteredCount >= 150,
    `returning mastered ${res.metrics.funnel.masteredCount} (measured 193)`);
});

// R10 — BLOCKING (heterogeneous profiles): the reference baseline must
// complete acquisition coverage for EVERY documented profile — no
// profile may be silently starved by the scheduling contract. Measured:
// coverage 1.000 for all 18 profiles (240 competencies, 90 days).
test('contract R10 [blocking]: baseline completes coverage for all 18 profiles', () => {
  const curriculum = generateCurriculum({size: 240, seed: FULL_SEED});
  for (const profileId of Object.keys(LEARNER_PROFILES)) {
    const res = run(curriculum, profileId, spacedRetrievalBaseline(), {horizonDays: 90});
    assert.ok(res.metrics.coverage >= 0.99,
      `${profileId} coverage ${res.metrics.coverage} < 0.99`);
  }
});

// R11 — BLOCKING (slow-learner acquisition under the baseline at scale):
// the residual-starvation profiles complete with the transparent
// baseline at the same budget where the faithful adapter does not (R2).
test('contract R11 [blocking]: baseline completes 600 for struggling + slowAcquisition', () => {
  const curriculum = generateCurriculum({size: 600, seed: FULL_SEED, structure: 'layered'});
  for (const profileId of ['struggling', 'slowAcquisition']) {
    const res = run(curriculum, profileId, spacedRetrievalBaseline(), {horizonDays: 15, maxAttempts: 1300});
    assert.ok(res.metrics.coverage >= 0.99,
      `${profileId} baseline coverage ${res.metrics.coverage} (measured 1.000)`);
  }
});

// R12 — BLOCKING (empty-frontier / no-stall guarantee): on the narrow
// chain fixture where the faithful adapter deadlocks (case C1), the
// pacing baseline must keep producing picks (establishing pool), and a
// policy that returns null must terminate cleanly with zero attempts
// instead of hanging or crashing the runner.
test('contract R12 [blocking]: empty frontier does not stall the baseline; null policy stops cleanly', () => {
  const defs = Array.from({length: 12}, (_, i) => ({id: `k${i + 1}`, prereqs: i ? [`k${i}`] : []}));
  const curriculum = curriculumFromCompetencies(defs);
  const res = run(curriculum, 'struggling', spacedRetrievalBaseline(), {horizonDays: 30, maxAttempts: 300});
  assert.equal(res.metrics.outcomes.attempts, 300);
  assert.equal(res.meta.stoppedReason, 'max-attempts');

  const nullPolicy = {id: 'null-policy', version: '0', select: () => null};
  const empty = run(curriculum, 'typical', nullPolicy, {horizonDays: 5, maxAttempts: 10});
  assert.equal(empty.meta.stoppedReason, 'policy-exhausted');
  assert.equal(empty.metrics.outcomes.attempts, 0);
  assert.equal(empty.metrics.coverage, 0);
});

// R13 — BLOCKING (framework invariant): goal-conditioned selection must
// respect its acquisition floor — coverage completes under the typical
// learner at the standard budget (measured 1.000).
test('contract R13 [blocking]: goal-conditioned policy respects its acquisition floor', () => {
  const curriculum = generateCurriculum({size: 240, seed: FULL_SEED});
  const res = run(curriculum, 'typical',
    EXPERIMENTAL_POLICY_FACTORIES['exp-goal-conversation'](), {horizonDays: 45});
  assert.ok(res.metrics.coverage >= 0.99, `goal-conversation coverage ${res.metrics.coverage}`);
});

// R14 — CHARACTERIZATION (Phase 4 metrics-v2): the true-state loop
// metric (streak resets only on unaided success) vs the estimator
// metric. Measured (struggling, 120, seed 1): estimator loops collapse
// under switching (0.003 vs 0.104) but TRUE loops barely move
// (0.086 vs 0.105). If a future change makes switching reduce true
// loops dramatically, this case alarms so F9 gets rewritten with the
// new evidence — the definitional part is pinned, not hidden.
test('contract R14 [characterization]: estimator loops vs true-state loops under switching', () => {
  const curriculum = generateCurriculum({seed: FULL_SEED, size: 120});
  const opts = {horizonDays: 20, maxAttempts: 1500};
  const fixed = run(curriculum, 'struggling', EXPERIMENTAL_POLICY_FACTORIES['exp-interv-fixed-retrieval'](), opts);
  const sw = run(curriculum, 'struggling', EXPERIMENTAL_POLICY_FACTORIES['exp-interv-switch-on-fail'](), opts);
  assert.ok(sw.metrics.failureLoops.attemptsInStreaks4PlusRate
    < fixed.metrics.failureLoops.attemptsInStreaks4PlusRate / 5,
    'estimator loops should collapse under switching (definitional part)');
  assert.ok(sw.metrics.failureLoops.trueStreak4PlusRate
    < fixed.metrics.failureLoops.trueStreak4PlusRate,
    `true loops should still improve, got ${sw.metrics.failureLoops.trueStreak4PlusRate} vs ${fixed.metrics.failureLoops.trueStreak4PlusRate}`);
  assert.ok(sw.metrics.failureLoops.trueStreak4PlusRate
    > fixed.metrics.failureLoops.trueStreak4PlusRate / 2,
    'true-loop improvement is modest (measured ~18%), not the estimator-metric 97%');
});
