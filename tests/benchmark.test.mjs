// Benchmark framework core tests: determinism, curriculum invariants,
// learner-model sanity, policy contract, and view isolation (policies must
// never see true learner state).
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateCurriculum} from '../research/benchmark/curriculum.mjs';
import {SimulatedLearner, LEARNER_PROFILES} from '../research/benchmark/learner.mjs';
import {
  createEstimator,
  buildView,
  sequentialPolicy,
  REFERENCE_POLICY_FACTORIES,
} from '../research/benchmark/policies.mjs';
import {createExistingSchedulerPolicy} from '../research/benchmark/existing-scheduler.mjs';
import {runSimulation} from '../research/benchmark/simulate.mjs';

test('curriculum generation is deterministic and hash-stable', () => {
  const a = generateCurriculum({seed: 42, size: 120});
  const b = generateCurriculum({seed: 42, size: 120});
  assert.equal(a.hash, b.hash);
  assert.deepEqual(a.competencies, b.competencies);
  const c = generateCurriculum({seed: 43, size: 120});
  assert.notEqual(a.hash, c.hash);
});

test('curriculum DAG: prerequisites always have lower indices (acyclic)', () => {
  const cur = generateCurriculum({seed: 7, size: 300});
  for (const comp of cur.competencies) {
    for (const pre of comp.prereqs) {
      assert.ok(cur.byId.get(pre).index < comp.index, `${pre} must precede ${comp.id}`);
    }
    assert.ok(comp.prereqs.length <= 3);
  }
  assert.ok(cur.stats.maxDepth >= 2);
  assert.ok(cur.stats.foundations >= 4);
});

test('learner profiles: all ten required profiles exist', () => {
  for (const name of [
    'perfect', 'typical', 'fast', 'struggling', 'inconsistent',
    'recognitionStrong', 'rapidForgetting', 'priorKnowledge', 'returning', 'limitedTime',
  ]) {
    assert.ok(name in LEARNER_PROFILES, `missing profile ${name}`);
  }
});

test('perfect learner: once successful, true recall stays ~perfect at +90d', () => {
  const cur = generateCurriculum({seed: 3, size: 24});
  const learner = new SimulatedLearner({profileId: 'perfect', curriculum: cur, seed: 5});
  const comp = cur.competencies[0];
  learner.attempt(comp.id, {day: 0, variant: 'v0'});
  assert.ok(learner.probeProb(comp.id, 90, comp.modality, true) > 0.99);
});

test('forgetting: true recall decays with delay (rapidForgetting faster than typical)', () => {
  const cur = generateCurriculum({seed: 3, size: 24});
  const comp = cur.competencies[0];
  const mk = pid => {
    const l = new SimulatedLearner({profileId: pid, curriculum: cur, seed: 5});
    l.attempt(comp.id, {day: 0, variant: 'v0'});
    l.attempt(comp.id, {day: 0.01, variant: 'v1'});
    return l;
  };
  const typical = mk('typical');
  const rapid = mk('rapidForgetting');
  const rTyp1 = typical.probeProb(comp.id, 1, comp.modality, true);
  const rTyp7 = typical.probeProb(comp.id, 7, comp.modality, true);
  const rRap7 = rapid.probeProb(comp.id, 7, comp.modality, true);
  assert.ok(rTyp7 < rTyp1, 'recall must decay over time');
  assert.ok(rRap7 < rTyp7, 'rapid forgetting profile must decay faster');
});

test('priorKnowledge profile seeds some foundations before any training', () => {
  const cur = generateCurriculum({seed: 11, size: 120});
  const learner = new SimulatedLearner({profileId: 'priorKnowledge', curriculum: cur, seed: 2});
  const seeded = cur.competencies.filter(c => c.depth <= 1 && learner.attemptedEver(c.id));
  assert.ok(seeded.length > 0, 'expected some pre-seeded foundations');
});

test('returning profile: true recall drops materially across the inactivity gap', () => {
  const cur = generateCurriculum({seed: 3, size: 24});
  const learner = new SimulatedLearner({profileId: 'typical', curriculum: cur, seed: 5});
  const comp = cur.competencies[0];
  learner.attempt(comp.id, {day: 24, variant: 'v0'});
  const before = learner.probeProb(comp.id, 25, comp.modality, true);
  const after = learner.probeProb(comp.id, 70, comp.modality, true);
  assert.ok(after < before - 0.2, `expected large drop across 45d gap, got ${before} -> ${after}`);
});

test('simulation determinism: same seed identical metrics, different seed differs', () => {
  const cur = generateCurriculum({seed: 99, size: 60});
  const run = seed => runSimulation({
    curriculum: cur, profileId: 'typical', policy: sequentialPolicy(),
    seed, horizonDays: 10, maxAttempts: 300,
  });
  const a = run(1);
  const b = run(1);
  assert.deepEqual(a.metrics, b.metrics);
  assert.deepEqual(a.totals, b.totals);
  const c = run(2);
  assert.notDeepEqual(c.metrics.outcomes, a.metrics.outcomes);
});

test('policy contract: every reference policy and the existing adapter run stably', () => {
  const cur = generateCurriculum({seed: 21, size: 48});
  const factories = [
    ...Object.values(REFERENCE_POLICY_FACTORIES),
    () => createExistingSchedulerPolicy(cur),
  ];
  for (const factory of factories) {
    const policy = factory();
    const res = runSimulation({
      curriculum: cur, profileId: 'typical', policy,
      seed: 3, horizonDays: 5, maxAttempts: 120,
    });
    assert.ok(res.totals.attempts > 0, `${policy.id} made no attempts`);
    assert.ok(res.metrics.coverage > 0, `${policy.id} covered nothing`);
  }
});

test('view isolation: policies see estimates only, never true learner state', () => {
  const cur = generateCurriculum({seed: 31, size: 24});
  const estimator = createEstimator();
  estimator.observe('c0001', 0, {correct: true, unaided: true}, 0);
  const view = buildView({
    curriculum: cur, estimator, day: 0.5, nowMs: 1800000000000,
    minutesUsedToday: 0, minutesToday: 30, attempts: 1,
  });
  for (const key of Object.keys(view)) {
    assert.ok(!/learner|true|stability/i.test(key), `view leaks ${key}`);
  }
  for (const item of view.items.values()) {
    assert.ok(!('stability' in item), 'item view leaks true stability');
    assert.ok(!('variantFam' in item), 'item view leaks variant familiarity');
    assert.equal(typeof item.estRecall, 'number');
  }
});
