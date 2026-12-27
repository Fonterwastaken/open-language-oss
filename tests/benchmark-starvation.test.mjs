// Regression guard: acquisition starvation behind retention in the
// production scheduler.
//
// History: this test originally REPRODUCED the known production defect —
// a perfect simulated learner completed only 492 of 2,287 competencies
// after 5,000 attempts on the production curriculum, because previously
// demonstrated competencies could permanently outscore eligible new ones
// (retention component up to 12.75 * weight vs acquisition 8-10 * weight).
// On this synthetic fixture at the same attempts-per-competency ratio
// (~2.2), the pre-fix scheduler reached coverage 0.748 vs the evidence
// baseline's 1.000 (gap 0.252), and 0.548 at full 2,287 scale.
//
// The defect was then fixed in production (integration commit eef67dd:
// demonstrated-item retention bounded to 7.5 * weight + 0.5 * weight
// fluency, below brand-new acquisition at 8 * weight + 1 * weight, plus a
// deterministic anti-starvation boost). Post-fix, this harness measures
// coverage 1.000 for the existing scheduler at this configuration — the
// fix works, and this test now guards against recurrence. If coverage
// drops again, the production scheduling change that caused it is the
// regression: restore coverage rather than weakening these assertions.
// (Known residual, documented in research/METHODOLOGY.md: for
// non-perfect learners at tight budgets, introduced-but-unmastered items
// still outscore new ones — that slower-learner gap is tracked in the
// benchmark reports, not asserted here.)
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

test('anti-starvation guard: existing scheduler covers curriculum like the baseline', () => {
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
  // Anti-starvation fix must hold: existing scheduler also covers the
  // curriculum (pre-fix value at this config: 0.748).
  assert.ok(existing.metrics.coverage >= 0.95,
    `existing coverage ${existing.metrics.coverage} < 0.95 (starvation regression?)`);
  assert.ok(baseline.metrics.coverage - existing.metrics.coverage <= 0.05,
    `coverage gap ${baseline.metrics.coverage - existing.metrics.coverage} > 0.05 (pre-fix gap: 0.252)`);
  // And it must not buy coverage with runaway review burden.
  assert.ok(existing.metrics.reviewBurden <= baseline.metrics.reviewBurden + 0.10,
    `existing review burden ${existing.metrics.reviewBurden} exceeds baseline ${baseline.metrics.reviewBurden} by > 0.10`);
});
