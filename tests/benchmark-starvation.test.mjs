// Regression test: reproduction of the known production scheduler defect
// — acquisition starvation behind retention.
//
// Known problem (production curriculum, prior measurement): a perfect
// simulated learner completed only 492 of 2,287 competencies after 5,000
// attempts, leaving 1,795 unvisited, because previously demonstrated
// competencies can permanently outscore eligible new competencies
// (retention component up to 12.75 * weight vs acquisition 8-10 * weight).
//
// This test reproduces the same failure mode at reduced scale on the
// synthetic fixture with the same attempts-per-competency ratio
// (~2.2) and a perfect learner, driving the REAL production scheduler
// through the read-only benchmark adapter (no production code modified).
//
// NOTE: if/when the production scheduler is fixed, this test is expected
// to start failing because the existing scheduler's coverage will rise to
// meet the baseline. That failure is the signal to update the thresholds
// below alongside the fix — do not weaken the baseline side to compensate.
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateCurriculum} from '../research/benchmark/curriculum.mjs';
import {spacedRetrievalBaseline} from '../research/benchmark/policies.mjs';
import {createExistingSchedulerPolicy} from '../research/benchmark/existing-scheduler.mjs';
import {runSimulation} from '../research/benchmark/simulate.mjs';

const CONFIG = {
  size: 600,
  profileId: 'perfect',
  seed: 1,
  horizonDays: 8,
  maxAttempts: 1300,
};

test('starvation reproduction: existing scheduler leaves curriculum unvisited, baseline does not', () => {
  const curriculum = generateCurriculum({seed: 20261227, size: CONFIG.size});
  const existing = runSimulation({
    curriculum, profileId: CONFIG.profileId,
    policy: createExistingSchedulerPolicy(curriculum),
    seed: CONFIG.seed, horizonDays: CONFIG.horizonDays, maxAttempts: CONFIG.maxAttempts,
  });
  const baseline = runSimulation({
    curriculum, profileId: CONFIG.profileId,
    policy: spacedRetrievalBaseline(),
    seed: CONFIG.seed, horizonDays: CONFIG.horizonDays, maxAttempts: CONFIG.maxAttempts,
  });

  // Baseline must (nearly) complete coverage under the identical budget.
  assert.ok(baseline.metrics.coverage >= 0.95,
    `baseline coverage ${baseline.metrics.coverage} < 0.95`);
  // Existing scheduler must demonstrably starve acquisition behind reviews.
  assert.ok(existing.metrics.coverage <= 0.82,
    `existing coverage ${existing.metrics.coverage} > 0.82 (starvation not reproduced?)`);
  assert.ok(baseline.metrics.coverage - existing.metrics.coverage >= 0.18,
    `expected coverage gap >= 0.18, got ${baseline.metrics.coverage - existing.metrics.coverage}`);
  // And the mechanism is visible: existing spends far more on reviews.
  assert.ok(existing.metrics.reviewBurden > baseline.metrics.reviewBurden,
    `existing review burden ${existing.metrics.reviewBurden} should exceed baseline ${baseline.metrics.reviewBurden}`);
});
