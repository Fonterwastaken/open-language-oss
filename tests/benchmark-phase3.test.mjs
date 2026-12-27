// Phase 3 framework tests (P0.2/P0.3): intervention registry integrity,
// learner assistance semantics (backward-compatible at a=0/1),
// intervention plumbing in the simulator (incl. the assessment-only
// leakage rejection), experimental teaching policies, goal conditioning,
// and the Pareto utility. Behavioral findings live in the artifacts and
// docs; these tests pin the framework's contracts.
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateCurriculum} from '../research/benchmark/curriculum.mjs';
import {SimulatedLearner} from '../research/benchmark/learner.mjs';
import {
  INTERVENTIONS, INTERVENTION_BY_ID, INTERVENTION_IDS, resolveIntervention, ASSUMPTION_SETS,
} from '../research/benchmark/interventions.mjs';
import {
  EXPERIMENTAL_POLICY_FACTORIES, GOAL_WEIGHTS, goalConditionedPolicy, spacedRetrievalBaseline,
} from '../research/benchmark/policies.mjs';
import {runSimulation, BENCHMARK_ASSUMPTIONS_VERSION} from '../research/benchmark/simulate.mjs';
import {paretoFrontier} from '../research/benchmark/metrics.mjs';

test('intervention registry: unique ids, valid costs/assistance, assessment-only marked', () => {
  assert.equal(new Set(INTERVENTION_IDS).size, INTERVENTION_IDS.length);
  for (const iv of INTERVENTIONS) {
    assert.ok(iv.durationSec > 0, `${iv.id} duration`);
    assert.ok(iv.assistance >= 0 && iv.assistance <= 1, `${iv.id} assistance`);
    assert.equal(typeof iv.trainable, 'boolean');
  }
  assert.equal(INTERVENTION_BY_ID.get('transfer-assessment').trainable, false);
  // Every intervention the framework names in docs exists.
  for (const id of ['comprehensible-input', 'explicit-explanation', 'contrastive-examples',
    'guided-discovery', 'recognition-practice', 'cued-recall', 'guided-production',
    'independent-production', 'error-diagnosis', 'targeted-repair', 'conversation',
    'delayed-retrieval', 'timed-production']) {
    assert.ok(INTERVENTION_BY_ID.has(id), `missing intervention ${id}`);
  }
});

test('resolveIntervention: overrides merge and validate loudly', () => {
  const r = resolveIntervention('error-diagnosis', ASSUMPTION_SETS['diagnosis-strong']['error-diagnosis']);
  assert.equal(r.misconceptionDecay, 0.15);
  assert.equal(r.durationSec, INTERVENTION_BY_ID.get('error-diagnosis').durationSec);
  assert.throws(() => resolveIntervention('nope'), /unknown intervention/);
  assert.throws(() => resolveIntervention('cued-recall', {assistance: 1.5}), /assistance/);
  assert.throws(() => resolveIntervention('cued-recall', {durationSec: 0}), /durationSec/);
  assert.throws(() => resolveIntervention('cued-recall', {misconceptionDecay: 2}), /misconceptionDecay/);
});

test('learner assistance: assistance=1 identical to hint=true, assistance=0 identical to hint=false', () => {
  const cur = generateCurriculum({seed: 7, size: 30});
  const seq = (learner, useAssistance, aVal) => {
    const out = [];
    for (const comp of cur.competencies) {
      for (let k = 0; k < 2; k++) {
        const args = {day: k * 0.5, variant: 'v0'};
        if (useAssistance) args.assistance = aVal; else args.hint = aVal === 1;
        const o = learner.attempt(comp.id, args);
        out.push([o.correct, o.unaided, o.guessed]);
      }
    }
    return out;
  };
  const mk = () => new SimulatedLearner({profileId: 'typical', curriculum: cur, seed: 42});
  assert.deepEqual(seq(mk(), true, 1), seq(mk(), false, 1));
  assert.deepEqual(seq(mk(), true, 0), seq(mk(), false, 0));
  // Stability after identical sequences must also match exactly.
  const l1 = mk(); seq(l1, true, 1);
  const l2 = mk(); seq(l2, false, 1);
  for (const comp of cur.competencies) {
    assert.equal(l1.state.get(comp.id).stability, l2.state.get(comp.id).stability);
  }
});

test('learner assistance: partial assistance widens encoding success monotonically (same draws)', () => {
  const cur = generateCurriculum({seed: 7, size: 60});
  const mk = () => new SimulatedLearner({profileId: 'typical', curriculum: cur, seed: 99});
  const l0 = mk();
  const l5 = mk();
  let c0 = 0;
  let c5 = 0;
  for (const comp of cur.competencies) {
    const o0 = l0.attempt(comp.id, {day: 0, assistance: 0});
    const o5 = l5.attempt(comp.id, {day: 0, assistance: 0.5});
    if (o0.correct) c0 += 1;
    if (o5.correct) c5 += 1;
    assert.ok(!o0.correct || o5.correct, 'a=0.5 must succeed whenever a=0 does (same draw, higher threshold)');
  }
  assert.ok(c5 >= c0);
});

test('learner misconceptionDecay override replaces the success-weakening factor', () => {
  const cur = generateCurriculum({seed: 7, size: 30});
  const first = cur.competencies[10].id;
  const mk = () => new SimulatedLearner({
    profileId: 'typical', params: {misconceptionIds: [first]}, curriculum: cur, seed: 5,
  });
  const lDefault = mk();
  const lStrong = mk();
  assert.equal(lDefault.state.get(first).misconception, 1);
  lDefault.attempt(first, {day: 0, hint: true}); // guaranteed encoding success, assisted factor x0.85
  lStrong.attempt(first, {day: 0, hint: true, misconceptionDecay: 0.1});
  assert.equal(lDefault.state.get(first).misconception, 0.85);
  assert.equal(lStrong.state.get(first).misconception, 0.1);
});

test('simulator: assessment-only and unknown interventions are rejected loudly', () => {
  const cur = generateCurriculum({seed: 3, size: 24});
  const mkPolicy = intervention => ({
    id: `test-${intervention}`,
    version: '0',
    select(view) {
      const id = view.eligibleNew[0] ?? view.order.find(x => view.items.get(x).attempted);
      return id ? {competencyId: id, intervention} : null;
    },
  });
  assert.throws(
    () => runSimulation({curriculum: cur, profileId: 'typical', policy: mkPolicy('transfer-assessment'), seed: 1, horizonDays: 5, maxAttempts: 50}),
    /assessment-only.*leakage/,
  );
  assert.throws(
    () => runSimulation({curriculum: cur, profileId: 'typical', policy: mkPolicy('no-such-intervention'), seed: 1, horizonDays: 5, maxAttempts: 50}),
    /unknown intervention/,
  );
});

test('simulator: intervention accounting lands in totals and metrics', () => {
  const cur = generateCurriculum({seed: 20261227, size: 60});
  const r = runSimulation({
    curriculum: cur, profileId: 'typical',
    policy: EXPERIMENTAL_POLICY_FACTORIES['exp-interv-adaptive'](),
    seed: 1, horizonDays: 20,
  });
  assert.ok(r.totals.interventions && Object.keys(r.totals.interventions).length >= 3);
  const share = r.metrics.interventions.attributedMinutesShare;
  assert.ok(Math.abs(share - 1) < 1e-9, `adaptive assigns every attempt, share=${share}`);
  for (const id of Object.keys(r.metrics.interventions.byIntervention)) {
    assert.ok(INTERVENTION_BY_ID.has(id), `accounted unknown intervention ${id}`);
  }
  assert.ok(r.metrics.interventions.byIntervention['comprehensible-input'].attempts > 0);
});

test('switch-on-fail ladder: streak thresholds map to documented interventions', () => {
  const policy = EXPERIMENTAL_POLICY_FACTORIES['exp-interv-switch-on-fail']();
  const item = streakFails => ({
    id: 'c1', modality: 'recall', attempts: 5, attempted: true, introduced: true,
    prereqsIntroduced: true, eligible: true, estRecall: 0.2,
    streakFails, unlockCount: 0, prereqs: [], demonstrated: false,
  });
  const viewFor = streakFails => ({
    day: 1, attempts: 10, totalCompetencies: 1, order: ['c1'],
    eligibleNew: [], items: new Map([['c1', item(streakFails)]]),
  });
  const ctx = {horizonDays: 60};
  assert.equal(policy.select(viewFor(0), null, ctx).intervention, 'cued-recall');
  assert.equal(policy.select(viewFor(1), null, ctx).intervention, 'guided-discovery');
  assert.equal(policy.select(viewFor(2), null, ctx).intervention, 'targeted-repair');
  assert.equal(policy.select(viewFor(4), null, ctx).intervention, 'explicit-explanation');
});

test('repeat-same control never switches intervention within a run', () => {
  const cur = generateCurriculum({seed: 20261227, size: 60});
  const r = runSimulation({
    curriculum: cur, profileId: 'typical',
    policy: EXPERIMENTAL_POLICY_FACTORIES['exp-interv-repeat-same'](),
    seed: 1, horizonDays: 15,
  });
  assert.equal(r.metrics.interventions.switches, 0);
});

test('experimental teaching policies run to completion without stalls (typical + struggling)', () => {
  const cur = generateCurriculum({seed: 20261227, size: 120});
  for (const [id, factory] of Object.entries(EXPERIMENTAL_POLICY_FACTORIES)) {
    for (const profileId of ['typical', 'struggling']) {
      const r = runSimulation({curriculum: cur, profileId, policy: factory(), seed: 1, horizonDays: 30});
      assert.notEqual(r.meta.stoppedReason, 'policy-exhausted', `${id} x ${profileId} stalled`);
      assert.ok(r.metrics.outcomes.attempts > 500, `${id} x ${profileId} too few attempts`);
    }
  }
});

test('greedy-immediate starves acquisition (documented pathology, measured not assumed)', () => {
  const cur = generateCurriculum({seed: 20261227, size: 120});
  const r = runSimulation({
    curriculum: cur, profileId: 'typical',
    policy: EXPERIMENTAL_POLICY_FACTORIES['exp-greedy-immediate'](),
    seed: 1, horizonDays: 30,
  });
  assert.ok(r.metrics.coverage < 0.1, `greedy-immediate coverage ${r.metrics.coverage} should collapse`);
});

test('goal conditioning: weights align with goal names; unknown goal throws', () => {
  assert.ok(GOAL_WEIGHTS.conversation.production > GOAL_WEIGHTS.reading.production);
  assert.ok(GOAL_WEIGHTS.reading.recognition > GOAL_WEIGHTS.conversation.recognition);
  assert.throws(() => goalConditionedPolicy({goal: 'bogus'}), /unknown goal/);
});

test('communication proxy: threshold and hours consistent with crossings', () => {
  const cur = generateCurriculum({seed: 20261227, size: 120});
  const r = runSimulation({
    curriculum: cur, profileId: 'typical', policy: spacedRetrievalBaseline(),
    seed: 1, horizonDays: 30,
  });
  const t = r.metrics.timeToMastery;
  assert.equal(t.communicationProxyThreshold, 12); // min(100, ceil(0.1*120))
  if (t.everCrossedCount >= t.communicationProxyThreshold) {
    assert.equal(typeof t.communicationProxyHours, 'number');
    assert.ok(t.communicationProxyHours >= 0);
  } else {
    assert.equal(t.communicationProxyHours, null);
  }
});

test('paretoFrontier: domination, frontier membership, exclusion of nulls', () => {
  // Directions [maximize, minimize]: A=[10,0.1] B=[12,0.5] C=[9,0.2]
  // E=[8,0.01]. A dominates C; B beats A on obj1 but loses obj2;
  // E loses obj1 to everyone but wins obj2 — frontier {A,B,E}.
  const items = [
    {key: 'A', objectives: [10, 0.1], directions: [1, -1]},
    {key: 'B', objectives: [12, 0.5], directions: [1, -1]},
    {key: 'C', objectives: [9, 0.2], directions: [1, -1]},
    {key: 'D', objectives: [null, 5], directions: [1, -1]},
    {key: 'E', objectives: [8, 0.01], directions: [1, -1]},
  ];
  const {frontier, dominated, excluded} = paretoFrontier(items);
  assert.deepEqual([...frontier].sort(), ['A', 'B', 'E']);
  assert.deepEqual(dominated, [{key: 'C', dominatedBy: ['A']}]);
  assert.deepEqual(excluded, ['D']);
});

test('run meta carries the benchmark assumptions version (Phase 4 metrics-v2)', () => {
  const cur = generateCurriculum({seed: 5, size: 48});
  const r = runSimulation({
    curriculum: cur, profileId: 'typical', policy: spacedRetrievalBaseline(),
    seed: 1, horizonDays: 10, maxAttempts: 200,
  });
  assert.equal(r.meta.benchmarkAssumptionsVersion, BENCHMARK_ASSUMPTIONS_VERSION);
  assert.equal(typeof r.metrics.failureLoops.trueStreak4PlusRate, 'number');
  assert.equal(typeof r.totals.trueLoopAttempts, 'number');
});
