// Assessment-integrity fixtures (P1.1): adversarial conditions under
// which naive metrics (practice accuracy, coverage, attempt counts,
// rich-activity labels) certify learning that did not happen. Each
// fixture pairs a rigged condition/policy with the honest baseline at
// an identical budget and asserts the specific exposing metric.
//
// These complement tests/benchmark-adversarial.test.mjs (hint-reviews,
// blocked drill basics, review-only, prereq-blind, naive estimator,
// recognition-strong gap) — fixtures here target guessing accounting,
// mode-of-practice illusion, all-hint blindness, cost-hiding rich
// interventions, and pure-coverage teaching. Measured values at the
// pinned seeds are recorded in research/ASSESSMENT-INTEGRITY.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateCurriculum} from '../research/benchmark/curriculum.mjs';
import {spacedRetrievalBaseline, sequentialPolicy, adversarialPolicies, EXPERIMENTAL_POLICY_FACTORIES} from '../research/benchmark/policies.mjs';
import {runSimulation} from '../research/benchmark/simulate.mjs';

const curriculum = generateCurriculum({seed: 20261227, size: 120});
const OPT = {horizonDays: 20, maxAttempts: 1500};

function run(policy, {profileId = 'typical'} = {}) {
  return runSimulation({curriculum, profileId, policy, seed: 1, ...OPT});
}

// Wrap a base policy with a fixed mode override on every pick.
function withMode(base, mode, id) {
  return {
    ...base, id,
    select(view, rng, ctx) {
      const p = base.select(view, rng, ctx);
      return p && {...p, mode};
    },
  };
}

// Wrap a base policy with hint=true on every pick.
function withHintAll(base) {
  return {
    ...base, id: 'wrap-hint-all',
    select(view, rng, ctx) {
      const p = base.select(view, rng, ctx);
      return p && {...p, hint: true};
    },
  };
}

// Wrap a base policy: conversation intervention for introduced items,
// plain unaided recall otherwise (the "rich teaching" label trap).
function withConversationWhenIntroduced(base) {
  return {
    ...base, id: 'wrap-conversation',
    select(view, rng, ctx) {
      const p = base.select(view, rng, ctx);
      if (!p) return p;
      const it = view.items.get(p.competencyId);
      return {...p, intervention: it.introduced ? 'conversation' : 'cued-recall'};
    },
  };
}

test('integrity: guessing inflates success counts; only outcome accounting separates it', () => {
  const typical = run(sequentialPolicy(), {profileId: 'typical'});
  const guessy = run(sequentialPolicy(), {profileId: 'highGuessing'});
  // Measured: guessed successes 82 (guess-prone) vs 40 (typical) at the
  // same budget — the guesser produces ~2x lucky successes.
  assert.ok(guessy.totals.guessedSuccesses >= typical.totals.guessedSuccesses + 30,
    `expected guessing gap, got ${guessy.totals.guessedSuccesses} vs ${typical.totals.guessedSuccesses}`);
  // The shared estimator already discounts guessed successes (assisted
  // branch, no unaided credit), so estimatorEndBias stays near zero for
  // both — the exposing signal is the guessed-success accounting and
  // the funnel, not calibration. (The naive-estimator adversarial test
  // shows the estimator that DOES get fooled.)
  assert.ok(Math.abs(guessy.metrics.estimatorEndBias) < 0.05,
    `shared-estimator bias under guessing should stay small, got ${guessy.metrics.estimatorEndBias}`);
});

test('integrity: easier-mode practice inflates accuracy without own-mode competence', () => {
  const honest = run(spacedRetrievalBaseline());
  const recogOnly = run(withMode(spacedRetrievalBaseline(), 'recognition', 'wrap-recog'));
  // Trap: practicing everything in recognition mode (mode factor 1.0)
  // makes unaided practice accuracy look BETTER (measured .776 vs .672).
  assert.ok(recogOnly.metrics.outcomes.genuineUnaidedAccuracy
    > honest.metrics.outcomes.genuineUnaidedAccuracy + 0.05,
    `expected inflated accuracy, got ${recogOnly.metrics.outcomes.genuineUnaidedAccuracy} vs ${honest.metrics.outcomes.genuineUnaidedAccuracy}`);
  // Reality: own-modality acquisition does not improve (115 vs 116).
  // NOTE (documented learner-model limitation): stability growth is
  // mode-agnostic in this simulator, so cross-mode practice transfers
  // more than a human learner's would — the illusion fixture still
  // exposes the accuracy trap, but productive-gap claims need care.
  assert.ok(recogOnly.metrics.acquiredOwnCount <= honest.metrics.acquiredOwnCount + 2,
    `recog-only acquired ${recogOnly.metrics.acquiredOwnCount} vs honest ${honest.metrics.acquiredOwnCount}`);
});

test('integrity: hinting everything blinds the estimator and collapses progression', () => {
  const res = run(withHintAll(spacedRetrievalBaseline()));
  assert.equal(res.metrics.outcomes.hintedAttempts, res.metrics.outcomes.attempts);
  // No unaided data exists at all: accuracy is null, not 100%.
  assert.equal(res.metrics.outcomes.genuineUnaidedAccuracy, null);
  // Assisted successes never register as "introduced", so the pacing
  // frontier locks: coverage collapses to the first root (measured 1/120).
  assert.ok(res.metrics.coverage <= 0.05, `all-hint coverage ${res.metrics.coverage}`);
});

test('integrity: expensive "rich" intervention hides cost behind coverage', () => {
  const honest = run(spacedRetrievalBaseline());
  const conv = run(withConversationWhenIntroduced(spacedRetrievalBaseline()));
  // Trap: full coverage, all teaching labeled conversation.
  assert.ok(conv.metrics.coverage >= 0.99, `conversation coverage ${conv.metrics.coverage}`);
  // Reality: at the same wall-clock horizon the long attempts crowd out
  // practice; own-modality acquisition collapses (measured 3 vs 116).
  assert.ok(conv.metrics.acquiredOwnCount <= honest.metrics.acquiredOwnCount / 10,
    `conversation acquired ${conv.metrics.acquiredOwnCount} vs honest ${honest.metrics.acquiredOwnCount}`);
  assert.equal(conv.metrics.funnel.masteredPerHour, 0);
});

test('integrity: pure coverage teaching (introduce everything once) masters nothing', () => {
  const introOnly = {
    id: 'intro-only', version: '0',
    select(view) {
      if (view.eligibleNew.length) return {competencyId: view.eligibleNew[0]};
      const est = view.order.find(id => {
        const it = view.items.get(id);
        return it.attempted && !it.introduced;
      });
      return est ? {competencyId: est} : null;
    },
  };
  const res = run(introOnly);
  // 100% coverage, 0 mastered, 0 retained at +30d — while the estimator
  // still believes the material is fine (end bias +0.19 measured).
  assert.ok(res.metrics.coverage >= 0.99, `intro-only coverage ${res.metrics.coverage}`);
  assert.equal(res.metrics.funnel.masteredCount, 0);
  assert.equal(res.metrics.funnel.retained30Count, 0);
  assert.ok(res.metrics.estimatorEndBias > 0.1,
    `expected estimator over-optimism, got ${res.metrics.estimatorEndBias}`);
});

test('integrity: blocked drilling separates on delayed retention and delayed transfer gap', () => {
  const ADV = adversarialPolicies();
  const honest = run(spacedRetrievalBaseline());
  const drill = run(ADV.blockedDrill());
  // Delayed retention collapses almost to zero (measured .002 vs .212).
  assert.ok(drill.metrics.retention.d30.acquiredMeanR < 0.05,
    `drill ret@30d ${drill.metrics.retention.d30.acquiredMeanR}`);
  assert.ok(drill.metrics.retention.d30.acquiredMeanR
    < honest.metrics.retention.d30.acquiredMeanR - 0.1);
  // The delayed trained-vs-unseen gap is larger for the drill
  // (measured .038 vs .023): prompt memorization, exposed after delay.
  assert.ok(drill.metrics.transferGapDelayed7 > honest.metrics.transferGapDelayed7,
    `drill transferGap7 ${drill.metrics.transferGapDelayed7} vs honest ${honest.metrics.transferGapDelayed7}`);
});

test('integrity: calibration is gameable by cowardice (greedy-immediate ECE trap)', () => {
  const honest = run(spacedRetrievalBaseline());
  const greedy = run(EXPERIMENTAL_POLICY_FACTORIES['exp-greedy-immediate']());
  // Measured (Phase 4 probe, 240/45d): greedy ECE 0.0009 vs baseline
  // 0.187 at coverage 0.004 — it only ever attempts items it already
  // predicts ~1.0, and is right. ECE must always be read with coverage
  // and calibration N attached; alone it certifies nothing.
  assert.ok(greedy.metrics.calibration.ece < honest.metrics.calibration.ece,
    `expected greedy ECE below baseline, got ${greedy.metrics.calibration.ece} vs ${honest.metrics.calibration.ece}`);
  assert.ok(greedy.metrics.coverage < 0.05, `greedy coverage ${greedy.metrics.coverage}`);
  assert.ok(greedy.metrics.calibration.n >= honest.metrics.calibration.n / 2,
    'greedy still accumulates calibration pairs (on its single item)');
});
