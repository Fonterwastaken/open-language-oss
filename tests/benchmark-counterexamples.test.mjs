// P0.1 minimal counterexamples for residual acquisition starvation.
// Each test isolates one mechanism at the smallest scale that exhibits
// it, against the same-budget baseline(s). Measured reference values are
// in research/RESIDUAL-STARVATION.md (investigate-residual.mjs probe);
// thresholds below carry margin around those measurements — they assert
// the MECHANISM, not the exact number.
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateCurriculum, curriculumFromCompetencies} from '../research/benchmark/curriculum.mjs';
import {createFaithfulSchedulerPolicy} from '../research/benchmark/existing-scheduler-faithful.mjs';
import {createExistingSchedulerPolicy} from '../research/benchmark/existing-scheduler.mjs';
import {spacedRetrievalBaseline} from '../research/benchmark/policies.mjs';
import {runSimulation} from '../research/benchmark/simulate.mjs';

// Mechanism 1: session exclusion + narrow frontier = deadlock stall.
// A 12-competency chain offers exactly one eligible competency (2
// exercises) at a time. Once both exercises are in the session's seen
// list, production ranking returns nothing. The faithful adapter stalls
// loudly (no fallback); the simplified adapter (no exclusion) runs on.
test('counterexample: session exclusion deadlocks a narrow chain frontier', () => {
  const defs = Array.from({length: 12}, (_, i) => ({id: `k${i + 1}`, prereqs: i ? [`k${i}`] : []}));
  const curriculum = curriculumFromCompetencies(defs);

  const faithful = runSimulation({
    curriculum, profileId: 'struggling',
    policy: createFaithfulSchedulerPolicy(curriculum),
    seed: 1, horizonDays: 30, maxAttempts: 300,
  });
  assert.equal(faithful.meta.stoppedReason, 'policy-exhausted');
  assert.equal(faithful.meta.policyStats.stalls, 1);
  assert.ok(faithful.metrics.outcomes.attempts <= 40,
    `faithful should stall early (measured 24), ran ${faithful.metrics.outcomes.attempts}`);

  const simplified = runSimulation({
    curriculum, profileId: 'struggling',
    policy: createExistingSchedulerPolicy(curriculum),
    seed: 1, horizonDays: 30, maxAttempts: 300,
  });
  assert.equal(simplified.meta.stoppedReason, 'max-attempts');
  assert.equal(simplified.metrics.outcomes.attempts, 300);
});

// Mechanism 2: chain topology amplifies starvation catastrophically for
// slow learners, while wide topology (same size/budget/learner) does not
// to the same degree. Measured at 600: chain coverage 0.040 vs wide 0.452.
test('counterexample: chain topology amplifies residual starvation', () => {
  const attempts = 1300;
  const chain = generateCurriculum({size: 600, seed: 20261227, structure: 'chain'});
  const wide = generateCurriculum({size: 600, seed: 20261227, structure: 'wide'});

  const chainRun = runSimulation({
    curriculum: chain, profileId: 'struggling',
    policy: createFaithfulSchedulerPolicy(chain),
    seed: 1, horizonDays: 15, maxAttempts: attempts,
  });
  const wideRun = runSimulation({
    curriculum: wide, profileId: 'struggling',
    policy: createFaithfulSchedulerPolicy(wide),
    seed: 1, horizonDays: 15, maxAttempts: attempts,
  });
  const baselineRun = runSimulation({
    curriculum: chain, profileId: 'struggling',
    policy: spacedRetrievalBaseline(),
    seed: 1, horizonDays: 15, maxAttempts: attempts,
  });

  assert.ok(chainRun.metrics.coverage <= 0.25,
    `chain coverage ${chainRun.metrics.coverage} should be <= 0.25 (measured 0.040)`);
  assert.ok(wideRun.metrics.coverage >= chainRun.metrics.coverage + 0.2,
    `wide ${wideRun.metrics.coverage} should exceed chain ${chainRun.metrics.coverage} by >= 0.2`);
  // Same budget, baseline completes the chain: the gap is scheduling
  // pathology, not time insufficiency.
  assert.ok(baselineRun.metrics.coverage >= 0.95,
    `baseline chain coverage ${baselineRun.metrics.coverage} should be >= 0.95`);
});

// Mechanism 3: repair priority creates self-reinforcing failure loops
// for slow learners. Measured at 600/layered/struggling/1300 attempts:
// faithful attempts-in-failure-streaks>=4 rate 0.128 vs baseline 0.002.
test('counterexample: repair priority sustains repeated-failure loops', () => {
  const curriculum = generateCurriculum({size: 600, seed: 20261227, structure: 'layered'});

  const faithful = runSimulation({
    curriculum, profileId: 'struggling',
    policy: createFaithfulSchedulerPolicy(curriculum),
    seed: 1, horizonDays: 15, maxAttempts: 1300,
  });
  const baseline = runSimulation({
    curriculum, profileId: 'struggling',
    policy: spacedRetrievalBaseline(),
    seed: 1, horizonDays: 15, maxAttempts: 1300,
  });

  const fRate = faithful.metrics.failureLoops.attemptsInStreaks4PlusRate;
  const bRate = baseline.metrics.failureLoops.attemptsInStreaks4PlusRate;
  assert.ok(fRate >= 0.08, `faithful failure-loop rate ${fRate} should be >= 0.08 (measured 0.128)`);
  assert.ok(bRate <= 0.02, `baseline failure-loop rate ${bRate} should be <= 0.02 (measured 0.002)`);
  assert.ok(fRate >= 4 * bRate, 'faithful loop rate should be at least 4x baseline');
});
