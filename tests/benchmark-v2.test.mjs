// P0.3/P1.1/P1.4 framework extensions: coverage funnel, heterogeneous
// profiles, alternative learner dynamics, graph structures,
// counterfactual policy sanity.
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateCurriculum, CURRICULUM_STRUCTURES} from '../research/benchmark/curriculum.mjs';
import {SimulatedLearner, LEARNER_PROFILES} from '../research/benchmark/learner.mjs';
import {spacedRetrievalBaseline, COUNTERFACTUAL_POLICY_FACTORIES, diminishingFailurePolicy, expectedGainPolicy} from '../research/benchmark/policies.mjs';
import {runSimulation} from '../research/benchmark/simulate.mjs';

test('coverage funnel is nested and separates exposure from mastery (P0.3)', () => {
  const curriculum = generateCurriculum({size: 240, seed: 20261227});
  const r = runSimulation({
    curriculum, profileId: 'typical',
    policy: spacedRetrievalBaseline(),
    seed: 1, horizonDays: 45,
  });
  const f = r.metrics.funnel;
  assert.ok(f.exposedCount >= f.attemptedCount, 'exposed >= attempted');
  assert.ok(f.attemptedCount >= f.understoodCount, 'attempted >= understood');
  assert.ok(f.understoodCount >= f.recalledCount, 'understood >= recalled');
  assert.ok(f.recalledCount >= f.masteredCount, 'recalled >= mastered');
  assert.equal(f.attemptedCount, r.metrics.attemptedEver);
  assert.equal(f.recalledCount, r.metrics.acquiredOwnCount);
  // The P0.3 point: full coverage does NOT imply mastery.
  assert.ok(f.masteredCount > 0, 'typical baseline should master something at 45d');
  assert.ok(f.masteredCount < f.attemptedCount,
    `mastered (${f.masteredCount}) must be strictly below attempted (${f.attemptedCount})`);
});

test('heterogeneous profiles resolve; power-law decay keeps half-life, lengthens tail (P1.1/P1.4)', () => {
  for (const name of ['slowAcquisition', 'durableLearner', 'heritageLearner', 'misconceptionProne',
    'highGuessing', 'microDose', 'sporadic', 'lowSpacingBenefit']) {
    assert.ok(name in LEARNER_PROFILES, `missing profile ${name}`);
  }
  assert.ok(Object.keys(LEARNER_PROFILES).length >= 18, 'expected >=18 profiles');

  const curriculum = generateCurriculum({size: 48, seed: 3});
  const mk = params => {
    const l = new SimulatedLearner({profileId: 'typical', params, curriculum, seed: 5});
    l.attempt('c0003', {day: 0});
    return l;
  };
  const exp = mk({});
  const pow = mk({decayModel: 'power'});
  const halfLife = exp.state.get('c0003').stability * exp.modeFactor('production');
  const atHalfExp = exp.probeProb('c0003', halfLife, 'production', true);
  const atHalfPow = pow.probeProb('c0003', halfLife, 'production', true);
  assert.ok(Math.abs(atHalfExp - 0.5) < 0.05, `exp half-life probe ${atHalfExp}`);
  assert.ok(Math.abs(atHalfPow - 0.5) < 0.05, `power half-life probe ${atHalfPow}`);
  const tailExp = exp.probeProb('c0003', halfLife * 18, 'production', true);
  const tailPow = pow.probeProb('c0003', halfLife * 18, 'production', true);
  assert.ok(tailPow > tailExp * 10, `power tail ${tailPow} should dwarf exp tail ${tailExp}`);
});

test('misconception mechanic suppresses recall until unaided success (P1.1)', () => {
  const curriculum = generateCurriculum({size: 48, seed: 3});
  const mk = params => new SimulatedLearner({profileId: 'typical', params, curriculum, seed: 5});
  const clean = mk({});
  const trapped = mk({misconceptionIds: ['c0003'], misconceptionPenalty: 0.9});
  clean.attempt('c0003', {day: 0, hint: true});
  trapped.attempt('c0003', {day: 0, hint: true});
  const rc = clean.probeProb('c0003', 0.05, 'production', true);
  const rt = trapped.probeProb('c0003', 0.05, 'production', true);
  assert.ok(rt < rc * 0.8, `misconception probe ${rt} should be suppressed vs clean ${rc}`);
  assert.equal(trapped.state.get('c0003').misconception, 0.85, 'hinted encode weakens only slightly');
});

test('graph structures are DAGs with distinct hashes and layered continuity (P0.1)', () => {
  const hashes = new Set();
  for (const structure of CURRICULUM_STRUCTURES) {
    const c = generateCurriculum({size: 240, seed: 20261227, structure});
    const idx = new Map(c.competencies.map(x => [x.id, x.index]));
    for (const comp of c.competencies) {
      for (const p of comp.prereqs) assert.ok(idx.get(p) < comp.index, `${structure}: prereq order`);
    }
    hashes.add(c.hash);
  }
  assert.equal(hashes.size, CURRICULUM_STRUCTURES.length, 'each structure hashes distinctly');
  // Layered default keeps its pre-structure hash (reference continuity).
  const layered = generateCurriculum({size: 2287, seed: 20261227});
  assert.equal(layered.hash,
    'e85ef1749400045d2767c0c3bb616823e3c7fee1362601b174cc1175237aa9e7');
});

test('assessment leakage guard: held-out variant picks are rejected (P1.4)', () => {
  const curriculum = generateCurriculum({size: 48, seed: 3});
  const cheating = {
    id: 'test-heldout-picker',
    version: '0',
    select(view) {
      const id = view.eligibleNew[0] ?? view.order[0];
      return {competencyId: id, variant: 't0'};
    },
  };
  assert.throws(
    () => runSimulation({curriculum, profileId: 'typical', policy: cheating, seed: 1, horizonDays: 5, maxAttempts: 5}),
    /assessment leakage/,
  );
});

test('counterfactual factories exist and behave as labeled (P1.3)', () => {
  for (const id of ['bounded-quota', 'diminishing-failure', 'expected-gain']) {
    assert.ok(id in COUNTERFACTUAL_POLICY_FACTORIES, `missing counterfactual ${id}`);
    const p = COUNTERFACTUAL_POLICY_FACTORIES[id]();
    assert.equal(typeof p.select, 'function');
  }

  // Diminishing-failure parks a streak-3 item while alternatives exist.
  const item = (id, over) => ({
    id, modality: 'recall', itemType: 'constructed', cluster: 0, weight: 1, unlockCount: 0,
    prereqs: [], attempts: 2, successes: 0, unaidedSuccesses: 0, introduced: false,
    demonstrated: false, attempted: true, lastDay: 0, lastSuccessDay: null,
    lastOutcome: 'fail', streakFails: 3, estRecall: 0.05, prereqsIntroduced: true,
    ...over,
  });
  const view = {
    day: 1, nowMs: 0, attempts: 10, minutesUsedToday: 0, minutesToday: 30,
    items: new Map([
      ['hard', item('hard', {estRecall: 0.02})],
      ['new1', item('new1', {attempted: false, streakFails: 0, estRecall: 0, prereqsIntroduced: true})],
    ]),
    eligibleNew: ['new1'],
    introducedCount: 1,
    totalCompetencies: 2,
    order: ['hard', 'new1'],
  };
  const parked = diminishingFailurePolicy().select(view);
  assert.equal(parked.competencyId, 'new1', 'streak-3 item should be parked');

  // Expected-gain is goal-conditioned: equal-need production beats recognition.
  const eg = expectedGainPolicy();
  const view2 = {
    ...view,
    items: new Map([
      ['rec', item('rec', {modality: 'recognition', introduced: true, unaidedSuccesses: 2, streakFails: 0, estRecall: 0.4})],
      ['prod', item('prod', {modality: 'production', introduced: true, unaidedSuccesses: 2, streakFails: 0, estRecall: 0.4})],
    ]),
    order: ['rec', 'prod'],
  };
  assert.equal(eg.select(view2).competencyId, 'prod', 'production goal weight should win ties');
});
