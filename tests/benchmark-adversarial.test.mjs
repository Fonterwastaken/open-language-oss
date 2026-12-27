// Adversarial benchmark tests: systems that LOOK successful on naive
// metrics (practice accuracy, completion counts) while producing weak
// learning must be exposed by the benchmark's separating metrics. Each
// test pairs a rigged adversarial policy with the honest baseline under
// an identical budget and asserts the specific failure signature —
// proving the benchmark distinguishes genuinely different failure modes.
//
// Measured signatures at this configuration (seed 1, 2026-12-27):
//   baseline:      coverage .69, acquired 50, unaidedAcc .60, ret@7d .403
//   hint-reviews:  coverage .69, acquired 2,  unaidedAcc .92 (trap!)
//   blocked-drill: coverage .42, acquired 5,  unaidedAcc .99 (trap!), ret@7d .019
//   review-only:   coverage .04
//   prereq-blind:  acquired 19 vs sequential 24
//   naive-est:     ECE .486 vs baseline .258
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateCurriculum} from '../research/benchmark/curriculum.mjs';
import {spacedRetrievalBaseline, sequentialPolicy, adversarialPolicies} from '../research/benchmark/policies.mjs';
import {runSimulation} from '../research/benchmark/simulate.mjs';

const curriculum = generateCurriculum({seed: 20261227, size: 120});
const ADV = adversarialPolicies();

function run(policy, {profileId = 'typical', days = 10, seed = 1} = {}) {
  return runSimulation({
    curriculum, profileId, policy, seed, horizonDays: days, maxAttempts: 500,
  });
}

test('adversarial: hint dependence inflates practice success, collapses true acquisition', () => {
  const honest = run(spacedRetrievalBaseline());
  const hinted = run(ADV.hintReviewsOnly());
  assert.ok(hinted.metrics.outcomes.hintedAttempts > 200, 'hint policy should actually hint on reviews');
  // The trap: unhinted accuracy looks BETTER than the honest baseline...
  assert.ok(hinted.metrics.outcomes.genuineUnaidedAccuracy
    >= honest.metrics.outcomes.genuineUnaidedAccuracy,
  `expected hint-trap accuracy >= baseline, got ${hinted.metrics.outcomes.genuineUnaidedAccuracy} vs ${honest.metrics.outcomes.genuineUnaidedAccuracy}`);
  // ...while true acquisitions (unseen-variant probes against ground
  // truth) collapse, because assisted reviews build almost no stability.
  assert.ok(hinted.metrics.acquiredOwnCount <= honest.metrics.acquiredOwnCount / 4,
    `hinted acquired ${hinted.metrics.acquiredOwnCount} vs baseline ${honest.metrics.acquiredOwnCount}`);
});

test('adversarial: endless review starves acquisition almost completely', () => {
  const res = run(ADV.reviewOnly());
  assert.ok(res.metrics.coverage <= 0.2, `review-only coverage should collapse, got ${res.metrics.coverage}`);
  assert.ok(res.metrics.acquisitionStarvation >= 0.8);
  assert.ok(res.metrics.reviewBurden > 0.95, 'nearly all attempts are reviews');
});

test('adversarial: blocked massed drilling looks perfect, learns almost nothing', () => {
  const honest = run(spacedRetrievalBaseline());
  const drill = run(ADV.blockedDrill());
  // Trap: near-perfect practice accuracy from repeating one prompt variant.
  assert.ok(drill.metrics.outcomes.unhintedAccuracy > honest.metrics.outcomes.unhintedAccuracy + 0.1,
    `expected drill accuracy above baseline, got ${drill.metrics.outcomes.unhintedAccuracy} vs ${honest.metrics.outcomes.unhintedAccuracy}`);
  // Reality: far fewer true acquisitions and far worse delayed retention
  // (massed practice without spacing does not build durable memory).
  assert.ok(drill.metrics.acquiredOwnCount < honest.metrics.acquiredOwnCount - 20,
    `drill acquired ${drill.metrics.acquiredOwnCount} vs baseline ${honest.metrics.acquiredOwnCount}`);
  assert.ok(drill.metrics.retention.d7.acquiredMeanR < honest.metrics.retention.d7.acquiredMeanR - 0.15,
    `drill ret@7d ${drill.metrics.retention.d7.acquiredMeanR} vs baseline ${honest.metrics.retention.d7.acquiredMeanR}`);
});

test('adversarial: naive last-outcome mastery is badly calibrated (lucky guesses = "mastery")', () => {
  const honest = run(spacedRetrievalBaseline());
  const naive = run(ADV.naiveEstimator());
  assert.ok(naive.metrics.calibration.ece > honest.metrics.calibration.ece + 0.03,
    `expected naive ECE above baseline, got ${naive.metrics.calibration.ece} vs ${honest.metrics.calibration.ece}`);
  assert.ok(naive.metrics.calibration.brier > honest.metrics.calibration.brier,
    'naive estimator must also lose on Brier score');
});

test('adversarial: prerequisite neglect wastes attempts and acquires less', () => {
  const ordered = run(sequentialPolicy());
  const blind = run(ADV.prereqBlind());
  assert.ok(blind.metrics.acquiredOwnCount < ordered.metrics.acquiredOwnCount,
    `prereq-blind acquired ${blind.metrics.acquiredOwnCount} vs sequential ${ordered.metrics.acquiredOwnCount}`);
  assert.ok(blind.metrics.acquiredOwnPerHour < ordered.metrics.acquiredOwnPerHour - 1,
    `prereq-blind ${blind.metrics.acquiredOwnPerHour}/hr vs sequential ${ordered.metrics.acquiredOwnPerHour}/hr`);
});

test('adversarial: recognition-strong learner exposes the productive-recall gap', () => {
  // Same policy, same seed: only the learner's productive gap differs.
  const typical = run(sequentialPolicy(), {profileId: 'typical'});
  const recStrong = run(sequentialPolicy(), {profileId: 'recognitionStrong'});
  assert.ok(recStrong.metrics.productiveGapDelayed7 > typical.metrics.productiveGapDelayed7 + 0.02,
    `expected larger delayed productive gap, got ${recStrong.metrics.productiveGapDelayed7} vs ${typical.metrics.productiveGapDelayed7}`);
  assert.ok(recStrong.metrics.acquiredProdCount < typical.metrics.acquiredProdCount - 3,
    `productive acquisitions must drop when recognition masks weak production: ${recStrong.metrics.acquiredProdCount} vs ${typical.metrics.acquiredProdCount}`);
});
