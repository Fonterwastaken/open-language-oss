// Core simulation loop: learner (true state) <-> policy (estimates only).
//
// The runner owns: the clock (days + minutes), the estimator observations,
// variant rotation defaults, calibration pair recording, day-boundary
// handling (daily budgets, skipped days, inactivity gaps), and end-of-run
// probe metrics. Policies never see learner internals; the view handed to
// them is built exclusively from observed outcomes (policies.mjs).
//
// Time model: tDays is a float (fractional days). Study sessions consume
// profile.minutesPerDay; exhausting the budget jumps to the next day.
// Attempt duration comes from the assignment (production adapter: the
// exercise's durationSec; reference policies: 20s default) so study-hour
// denominators are comparable across policies.
import {SimulatedLearner} from './learner.mjs';
import {buildView, createEstimator} from './policies.mjs';
import {computeMetrics} from './metrics.mjs';
import {subRng, hashSeed} from './rng.mjs';
import {resolveIntervention} from './interventions.mjs';

export const START_MS = 1_800_000_000_000; // fixed epoch anchor (2027-01-15) — reproducibility, not wall clock
// Benchmark assumption version (Phase 4 integrity): bump whenever
// learner-model semantics or metric definitions change in a way that
// alters run outputs. learner-v3 = Phase 3 assistance interpolation;
// metrics-v2 = Phase 4 true-state failure-loop metric (additive).
export const BENCHMARK_ASSUMPTIONS_VERSION = 'learner-v3+metrics-v2';
export const DAY_MS = 86_400_000;
export const DEFAULT_ATTEMPT_SEC = 20;

export function runSimulation({
  curriculum,
  profileId = 'typical',
  learnerParams = {},
  interventionAssumptions = {},
  policy,
  seed = 1,
  horizonDays = 60,
  maxAttempts = Infinity,
  startMs = START_MS,
}) {
  if (!policy || typeof policy.select !== 'function') {
    throw new TypeError('runSimulation: policy.select(view, rng, ctx) is required');
  }
  const learner = new SimulatedLearner({profileId, params: learnerParams, curriculum, seed});
  const p = learner.params;
  const estimator = createEstimator();
  const policyRng = subRng(seed, 'policy');
  const scheduleRng = subRng(seed, 'schedule');
  const ctx = {horizonDays, curriculumSize: curriculum.size, seed, curriculumHash: curriculum.hash};
  if (typeof policy.init === 'function') policy.init(ctx);

  let tDays = 0;
  let minutesUsedToday = 0;
  let attempts = 0;
  let gapApplied = false;
  const totals = {
    attempts: 0,
    reviewAttempts: 0,
    unhintedAttempts: 0,
    correctUnhinted: 0,
    genuineUnaided: 0,
    hintedAttempts: 0,
    guessedSuccesses: 0,
    studyMinutes: 0,
    // Phase 3 intervention accounting (keyed by resolved intervention id).
    interventions: {},
    interventionSwitches: 0,
    interventionSwitchAfterFailure: 0,
    // True-state failure loops (Phase 4): attempts made while on a
    // >=4 true-failure streak (assisted successes do not reset it).
    trueLoopAttempts: 0,
  };
  const calibrationPairs = [];
  const crossings = new Map();
  const dailyMap = new Map();
  const lastPickByComp = new Map(); // compId -> {intervention, correct} for switch accounting
  const trueStreak = new Map(); // compId -> consecutive failures, reset only by unaided success
  let loopAttempts = 0;
  let stoppedReason = 'horizon';

  const nowMs = () => Math.round(startMs + tDays * DAY_MS);
  const dayAgg = day => {
    let agg = dailyMap.get(day);
    if (!agg) {
      agg = {day, attempts: 0, newAttempted: 0, correctUnhinted: 0};
      dailyMap.set(day, agg);
    }
    return agg;
  };

  const advanceDay = () => {
    tDays = Math.floor(tDays) + 1;
    if (p.skipDayProb > 0 && scheduleRng.next() < p.skipDayProb) tDays += 1;
    if (!gapApplied && p.scheduleGapDays > 0 && tDays >= p.gapAfterDay) {
      tDays += p.scheduleGapDays;
      gapApplied = true;
    }
    minutesUsedToday = 0;
  };

  while (attempts < maxAttempts && tDays < horizonDays) {
    const attemptMin = DEFAULT_ATTEMPT_SEC / 60;
    if (minutesUsedToday + attemptMin > p.minutesPerDay) {
      advanceDay();
      if (tDays >= horizonDays) {
        stoppedReason = 'horizon';
        break;
      }
    }
    const view = buildView({
      curriculum,
      estimator,
      day: tDays,
      nowMs: nowMs(),
      minutesUsedToday,
      minutesToday: p.minutesPerDay,
      attempts,
    });
    const raw = policy.select(view, policyRng, ctx);
    if (!raw || !curriculum.byId.has(raw.competencyId)) {
      stoppedReason = 'policy-exhausted';
      break;
    }
    const comp = curriculum.byId.get(raw.competencyId);
    const obsBefore = estimator.get(raw.competencyId);
    const isReview = obsBefore.attempts > 0;
    // Assessment-leakage guard (P1.4): policies may only train on the
    // fixture's trained variants. A pick naming a held-out transfer
    // variant is a benchmark-integrity violation, not a strategy.
    if (raw.variant !== undefined && !curriculum.trainedVariants.includes(raw.variant)) {
      throw new RangeError(`runSimulation: policy '${policy.id}' picked held-out variant '${raw.variant}' for ${raw.competencyId} (assessment leakage)`);
    }
    const variant = raw.variant
      ?? curriculum.trainedVariants[obsBefore.attempts % curriculum.trainedVariants.length];
    // Intervention resolution (Phase 3): a pick may name a teaching
    // intervention; cost/assistance/mode/effects come from the registry
    // merged with this run's assumption overrides. Explicit raw fields
    // (mode, hint/assistance, durationSec) win over the bundle.
    // Assessment-only interventions are rejected: assigning one for
    // training is assessment leakage by construction.
    let resolvedIntervention = null;
    if (raw.intervention !== undefined && raw.intervention !== null) {
      resolvedIntervention = resolveIntervention(raw.intervention, interventionAssumptions[raw.intervention]);
      if (!resolvedIntervention.trainable) {
        throw new RangeError(`runSimulation: policy '${policy.id}' assigned assessment-only intervention '${raw.intervention}' for training (assessment leakage)`);
      }
    }
    const mode = raw.mode ?? resolvedIntervention?.mode ?? comp.modality;
    const assistance = raw.assistance ?? resolvedIntervention?.assistance ?? (raw.hint ? 1 : 0);
    const hint = assistance > 0;
    const durationSec = raw.durationSec ?? resolvedIntervention?.durationSec ?? DEFAULT_ATTEMPT_SEC;
    const durationMin = durationSec / 60;

    const itemView = view.items.get(raw.competencyId);
    const predicted = typeof policy.estimate === 'function'
      ? policy.estimate(itemView, tDays)
      : estimator.estimate(raw.competencyId, tDays);

    const assignment = {
      ...raw,
      competencyId: raw.competencyId,
      variant,
      mode,
      hint,
      assistance,
      intervention: raw.intervention ?? null,
      durationSec,
      day: tDays,
      atMs: nowMs(),
      attemptIndex: attempts,
    };
    const wasAttemptedTrue = learner.state.get(raw.competencyId).attempts > 0;
    const outcome = learner.attempt(raw.competencyId, {
      day: tDays, variant, mode, hint,
      assistance,
      misconceptionDecay: resolvedIntervention?.misconceptionDecay ?? null,
    });
    if (!hint) {
      calibrationPairs.push({pred: predicted, outcome: outcome.correct ? 1 : 0});
      totals.unhintedAttempts += 1;
      if (outcome.correct) totals.correctUnhinted += 1;
      if (outcome.unaided) totals.genuineUnaided += 1;
    } else {
      totals.hintedAttempts += 1;
    }
    if (outcome.guessed) totals.guessedSuccesses += 1;
    if (isReview) totals.reviewAttempts += 1;

    estimator.observe(raw.competencyId, tDays, outcome, attempts);
    estimator.observeVariant(raw.competencyId, variant);
    // True-state streak update (Phase 4): unaided success resets;
    // assisted/guessed success leaves the streak intact; failure adds.
    if (outcome.correct && outcome.unaided) trueStreak.set(raw.competencyId, 0);
    else if (!outcome.correct) trueStreak.set(raw.competencyId, (trueStreak.get(raw.competencyId) ?? 0) + 1);
    if ((trueStreak.get(raw.competencyId) ?? 0) >= 4) totals.trueLoopAttempts += 1;
    if (typeof policy.observe === 'function') policy.observe(assignment, outcome);

    const obsAfter = estimator.get(raw.competencyId);
    if (obsAfter.streakFails >= 4) loopAttempts += 1;
    if (outcome.correct && !crossings.has(raw.competencyId)) {
      const r = learner.probeProb(raw.competencyId, tDays, comp.modality, true);
      if (r >= 0.8) crossings.set(raw.competencyId, {day: tDays, studyMinutes: totals.studyMinutes + durationMin});
    }

    const agg = dayAgg(Math.floor(tDays));
    agg.attempts += 1;
    if (!wasAttemptedTrue && learner.state.get(raw.competencyId).attempts > 0) agg.newAttempted += 1;
    if (!hint && outcome.correct) agg.correctUnhinted += 1;

    if (resolvedIntervention) {
      const aggI = totals.interventions[resolvedIntervention.id]
        ?? (totals.interventions[resolvedIntervention.id] = {attempts: 0, minutes: 0, correct: 0, unaided: 0});
      aggI.attempts += 1;
      aggI.minutes += durationMin;
      if (outcome.correct) aggI.correct += 1;
      if (outcome.unaided) aggI.unaided += 1;
      // A "switch" = this pick's intervention differs from the previous
      // pick's intervention on the same competency (both non-null).
      const prev = lastPickByComp.get(raw.competencyId);
      if (prev && prev.intervention && prev.intervention !== resolvedIntervention.id) {
        totals.interventionSwitches += 1;
        if (!prev.correct) totals.interventionSwitchAfterFailure += 1;
      }
    }
    lastPickByComp.set(raw.competencyId, {
      intervention: resolvedIntervention?.id ?? null,
      correct: outcome.correct,
    });

    totals.attempts += 1;
    totals.studyMinutes += durationMin;
    minutesUsedToday += durationMin;
    tDays += durationMin / 1440;
    attempts += 1;
  }
  if (attempts >= maxAttempts) stoppedReason = 'max-attempts';

  const {metrics, perCompetency} = computeMetrics({
    learner,
    curriculum,
    estimator,
    endDay: tDays,
    totals,
    calibrationPairs,
    crossings,
    loopAttempts,
  });

  // Daily mean true recall over attempted competencies (learning curve).
  const daily = [...dailyMap.values()].sort((a, b) => a.day - b.day).map(agg => {
    let sum = 0;
    let n = 0;
    for (const comp of curriculum.competencies) {
      if (learner.state.get(comp.id).attempts > 0) {
        sum += learner.probeProb(comp.id, agg.day, comp.modality, true);
        n += 1;
      }
    }
    return {...agg, attemptedCumAtDayEnd: undefined, meanRTrueAttempted: n ? round6(sum / n) : null};
  });

  return {
    meta: {
      policyId: policy.id,
      policyVersion: policy.version,
      profileId,
      seed,
      curriculumHash: curriculum.hash,
      curriculumSize: curriculum.size,
      curriculumStructure: curriculum.structure ?? null,
      horizonDays,
      maxAttempts: Number.isFinite(maxAttempts) ? maxAttempts : null,
      stoppedReason,
      inactivityGapApplied: gapApplied,
      policyStats: policy.stats ?? null,
      learnerParamsDigest: hashSeed(JSON.stringify(learnerParams)),
      interventionAssumptionsDigest: hashSeed(JSON.stringify(interventionAssumptions)),
      benchmarkAssumptionsVersion: BENCHMARK_ASSUMPTIONS_VERSION,
    },
    totals,
    metrics,
    daily,
    perCompetency,
  };
}

function round6(x) {
  return x === null || x === undefined ? x : Math.round(x * 1e6) / 1e6;
}
