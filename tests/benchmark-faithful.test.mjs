// P0.2 production-faithful adapter tests: session exclusion, boundaries,
// resumption, anti-starvation boost path, loud stalls.
// The adapter under test is research/benchmark/existing-scheduler-faithful.mjs
// driving the real production rankCandidates from dist/ (read-only).
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateCurriculum, curriculumFromCompetencies} from '../research/benchmark/curriculum.mjs';
import {createFaithfulSchedulerPolicy} from '../research/benchmark/existing-scheduler-faithful.mjs';
import {runSimulation} from '../research/benchmark/simulate.mjs';

const START = 1_800_000_000_000;
const DAY = 86_400_000;

function feedCorrect(policy, exerciseId, atMs) {
  const competencyId = exerciseId.split('.')[0];
  policy.observe(
    {competencyId, exerciseId, atMs, durationSec: 20, hint: false, variant: exerciseId.endsWith('.v1') ? 'v1' : 'v0'},
    {correct: true, unaided: true, guessed: false, hinted: false},
  );
}

// Boost path, isolated: A and B demonstrated (retention 7.5w bound),
// N new (acquisition 8w). All three sit in the active milestone, so the
// focus multiplier (x2.1) applies equally and cancels. At +30d the
// demonstrated retention total for weight 2.5 (retention 7.5*(0.85-r)
// with r=0.445, plus 0.5 fluency, all x2.1) lands strictly between N's
// no-boost total (13.44+1.68) and boosted total (20.16+1.68) — measured
// directly from rankCandidates components. Control policy has <2 seen
// picks, so the boost condition cannot fire.
test('anti-starvation boost fires through session exclusion (and not without)', () => {
  const curriculum = curriculumFromCompetencies([
    {id: 'A', weight: 2.5},
    {id: 'B', weight: 2.5},
    {id: 'N', weight: 0.8},
  ]);

  // Boost-active: last two seen picks are demonstrated-only.
  const boosted = createFaithfulSchedulerPolicy(curriculum);
  feedCorrect(boosted, 'A.v0', START);
  feedCorrect(boosted, 'A.v1', START + 1000);
  feedCorrect(boosted, 'B.v0', START + 2000);
  feedCorrect(boosted, 'B.v1', START + 3000);
  boosted.restoreState({schema: 1, seen: ['A.v0', 'B.v0'], count: 2, sessionDay: 0});
  const pickBoosted = boosted.select({day: 0, nowMs: START + 30 * DAY});
  assert.equal(pickBoosted.competencyId, 'N',
    `with boost active, acquisition should win; got ${pickBoosted?.competencyId}`);
  assert.equal(boosted.stats.boostEligiblePicks, 1);

  // Control: same demonstrated state, but only one seen pick -> the
  // boost condition (last TWO picks demonstrated-only) cannot fire.
  const control = createFaithfulSchedulerPolicy(curriculum);
  feedCorrect(control, 'A.v0', START);
  feedCorrect(control, 'A.v1', START + 1000);
  feedCorrect(control, 'B.v0', START + 2000);
  feedCorrect(control, 'B.v1', START + 3000);
  control.restoreState({schema: 1, seen: ['A.v0'], count: 1, sessionDay: 0});
  const pickControl = control.select({day: 0, nowMs: START + 30 * DAY});
  assert.equal(pickControl.competencyId, 'A',
    `without boost, decayed demonstrated retention should win; got ${pickControl?.competencyId}`);
  assert.equal(control.stats.boostEligiblePicks, 0);
});

test('session boundary resets exclusion at 60 picks and on day rollover', () => {
  const defs = Array.from({length: 40}, (_, i) => ({id: `s${i}`}));
  const curriculum = curriculumFromCompetencies(defs);
  const policy = createFaithfulSchedulerPolicy(curriculum);
  let now = START;
  for (let i = 0; i < 61; i++) {
    const pick = policy.select({day: 0, nowMs: now});
    assert.ok(pick, `pick ${i} should exist (session reset prevents exhaustion)`);
    feedCorrect(policy, pick.exerciseId, now);
    now += 1000;
  }
  assert.ok(policy.stats.sessions >= 2, `expected >=2 sessions after 61 picks, got ${policy.stats.sessions}`);
  assert.equal(policy.stats.stalls, 0);
  assert.ok(policy.sessionSeen().length <= 1, 'seen should have reset at the boundary');

  // Day rollover also resets.
  const before = policy.stats.sessions;
  const pick = policy.select({day: 1, nowMs: now + DAY});
  assert.ok(pick);
  assert.ok(policy.stats.sessions > before, 'day rollover should start a new session');
});

test('snapshot/restore round-trips and rejects invalid snapshots loudly', () => {
  const curriculum = generateCurriculum({size: 48, seed: 11});
  const a = createFaithfulSchedulerPolicy(curriculum);
  let now = START;
  for (let i = 0; i < 5; i++) {
    const pick = a.select({day: 0, nowMs: now});
    feedCorrect(a, pick.exerciseId, now);
    now += 1000;
  }
  const snap = a.snapshotState();
  const b = createFaithfulSchedulerPolicy(curriculum);
  assert.equal(b.restoreState(snap), true);
  assert.deepEqual(b.sessionSeen(), a.sessionSeen());

  // Production validSequence: >2 occurrences of one exercise is invalid.
  assert.throws(
    () => b.restoreState({schema: 1, seen: ['c0001.v0', 'c0002.v0', 'c0003.v0', 'c0001.v0', 'c0004.v0', 'c0001.v0'], count: 6, sessionDay: 0}),
    /invalid session snapshot/,
  );
  // Unknown exercise id.
  assert.throws(
    () => b.restoreState({schema: 1, seen: ['nope.v0'], count: 1, sessionDay: 0}),
    /invalid session snapshot/,
  );
  // Count mismatch.
  assert.throws(
    () => b.restoreState({schema: 1, seen: ['c0001.v0'], count: 7, sessionDay: 0}),
    /invalid session snapshot/,
  );
});

test('stalls are loud: exhausted session returns null instead of a fallback pick', () => {
  // One competency (2 exercises), same session: after both are seen the
  // production ranking is empty. The faithful adapter must NOT invent a
  // pick — it counts a stall and returns null (P0.2 requirement).
  const curriculum = curriculumFromCompetencies([{id: 'only'}]);
  const policy = createFaithfulSchedulerPolicy(curriculum);
  const v = {day: 0, nowMs: START};
  const p1 = policy.select(v);
  feedCorrect(policy, p1.exerciseId, START);
  const p2 = policy.select(v);
  feedCorrect(policy, p2.exerciseId, START + 1000);
  const p3 = policy.select(v);
  assert.equal(p3, null);
  assert.equal(policy.stats.stalls, 1);
  assert.equal(policy.stats.picks, 2);
});

test('faithful simulation: perfect learner completes with boost active and zero stalls', () => {
  const curriculum = generateCurriculum({size: 240, seed: 20261227});
  const result = runSimulation({
    curriculum, profileId: 'perfect',
    policy: createFaithfulSchedulerPolicy(curriculum),
    seed: 1, horizonDays: 45,
  });
  assert.equal(result.metrics.coverage, 1);
  assert.equal(result.meta.policyStats.stalls, 0);
  assert.equal(result.meta.policyStats.rejectedEvents, 0);
  assert.ok(result.meta.policyStats.boostEligiblePicks > 0,
    'anti-starvation boost condition never fired in faithful execution');
  assert.ok(result.meta.policyStats.sessions > 1);
});
