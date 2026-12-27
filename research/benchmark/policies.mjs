// Scheduling policies for the benchmark.
//
// Contract: a policy is {id, version, init?(ctx), select(view, rng),
// observe?(assignment, outcome), estimate?(itemView, nowDay)}.
// Policies receive ONLY the estimate-based `view` built by simulate.mjs —
// never true learner state. `select` returns
// {competencyId, variant?, mode?, hint?} or null when it has no pick.
//
// Reference policies here are benchmark-only research instruments. They
// are deliberately simple, documented, and NOT candidates for production
// (the production scheduler is evaluated through an adapter in
// existing-scheduler.mjs; Antigravity's replacement can be adapted the
// same way without touching this framework).
//
// The shared estimator is intentionally transparent and simple: it turns
// observed outcomes into a half-life-style recall estimate. It exists so
// every reference policy is calibrated on the same footing, and so the
// calibration metric has a uniform primary definition. Policies may
// override `estimate` (the production adapter does, with the production
// Beta-posterior mastery estimate; the naive adversarial policy does too).

export function createEstimator() {
  const items = new Map();
  const get = id => {
    let it = items.get(id);
    if (!it) {
      it = {
        attempts: 0,
        successes: 0,
        unaidedSuccesses: 0,
        lastDay: null,
        lastSuccessDay: null,
        lastOutcome: null, // 'unaided' | 'assisted' | 'fail'
        streakFails: 0,
        maxStreakFails: 0,
        variantsTried: new Set(),
        estHalfLifeDays: 1.0,
        lastAttemptIndex: -1,
      };
      items.set(id, it);
    }
    return it;
  };
  return {
    get,
    has: id => items.has(id),
    observe(compId, day, outcome, attemptIndex) {
      const it = get(compId);
      it.attempts += 1;
      it.lastDay = day;
      it.lastAttemptIndex = attemptIndex;
      // variant recorded by caller via observeVariant
      if (outcome.correct && outcome.unaided) {
        it.successes += 1;
        it.unaidedSuccesses += 1;
        const dt = it.lastSuccessDay === null ? null : Math.max(0, day - it.lastSuccessDay);
        if (it.unaidedSuccesses === 1) it.estHalfLifeDays *= 2.0;
        else {
          const spacing = dt === null ? 0 : Math.min(1, dt / Math.max(0.01, it.estHalfLifeDays));
          it.estHalfLifeDays *= 1 + 0.9 * spacing;
        }
        it.estHalfLifeDays = Math.min(3650, Math.max(0.05, it.estHalfLifeDays));
        it.lastSuccessDay = day;
        it.lastOutcome = 'unaided';
        it.streakFails = 0;
      } else if (outcome.correct) {
        it.successes += 1;
        it.estHalfLifeDays = Math.min(3650, it.estHalfLifeDays * 1.1);
        it.lastOutcome = 'assisted';
        it.streakFails = 0;
      } else {
        it.estHalfLifeDays = Math.max(0.05, it.estHalfLifeDays * 0.65);
        it.lastOutcome = 'fail';
        it.streakFails += 1;
        it.maxStreakFails = Math.max(it.maxStreakFails, it.streakFails);
      }
    },
    observeVariant(compId, variant) {
      get(compId).variantsTried.add(variant);
    },
    estimate(compId, nowDay) {
      const it = items.get(compId);
      if (!it || it.lastSuccessDay === null) return it && it.attempts > 0 ? 0.05 : 0;
      const dt = Math.max(0, nowDay - it.lastSuccessDay);
      let r = Math.pow(2, -dt / Math.max(0.01, it.estHalfLifeDays));
      if (it.lastOutcome === 'fail') r *= 0.7;
      return Math.min(1, Math.max(0, r));
    },
    all: items,
  };
}

// Build the policy-visible view from estimator observations + curriculum
// metadata + clock. This is the ONLY information policies may use.
export function buildView({curriculum, estimator, day, nowMs, minutesUsedToday, minutesToday, attempts}) {
  const items = new Map();
  const eligibleNew = [];
  let introducedCount = 0;
  for (const comp of curriculum.competencies) {
    const obs = estimator.get(comp.id);
    const introduced = obs.unaidedSuccesses >= 1;
    const demonstrated = obs.unaidedSuccesses >= 2 && obs.variantsTried.size >= 2;
    if (obs.attempts > 0) introducedCount += 1;
    const prereqsIntroduced = comp.prereqs.every(p => estimator.get(p).unaidedSuccesses >= 1);
    const itemView = {
      id: comp.id,
      modality: comp.modality,
      itemType: comp.itemType,
      cluster: comp.cluster,
      weight: comp.weight,
      unlockCount: comp.unlockCount,
      prereqs: comp.prereqs,
      attempts: obs.attempts,
      successes: obs.successes,
      unaidedSuccesses: obs.unaidedSuccesses,
      introduced,
      demonstrated,
      attempted: obs.attempts > 0,
      lastDay: obs.lastDay,
      lastSuccessDay: obs.lastSuccessDay,
      lastOutcome: obs.lastOutcome,
      streakFails: obs.streakFails,
      estRecall: estimator.estimate(comp.id, day),
      prereqsIntroduced,
    };
    items.set(comp.id, itemView);
    if (!itemView.attempted && prereqsIntroduced) eligibleNew.push(comp.id);
  }
  return {
    day,
    nowMs,
    attempts,
    minutesUsedToday,
    minutesToday,
    items,
    eligibleNew,
    introducedCount,
    totalCompetencies: curriculum.competencies.length,
    order: curriculum.competencies.map(c => c.id),
  };
}

function orderIndex(view) {
  const m = new Map();
  view.order.forEach((id, i) => m.set(id, i));
  return m;
}

function pickLowestRecall(view, pool, {skipHighStreak = false} = {}) {
  let best = null;
  for (const id of pool) {
    const it = view.items.get(id);
    if (skipHighStreak && it.streakFails >= 3) continue;
    if (!best
      || it.estRecall < best.estRecall
      || (it.estRecall === best.estRecall && it.unlockCount > best.unlockCount)) {
      best = it;
    }
  }
  if (!best && skipHighStreak) return pickLowestRecall(view, pool, {skipHighStreak: false});
  return best;
}

export function sequentialPolicy() {
  return {
    id: 'sequential',
    version: '1.0.0',
    select(view) {
      if (view.eligibleNew.length) return {competencyId: view.eligibleNew[0]};
      const pool = view.order.filter(id => view.items.get(id).attempted);
      const worst = pickLowestRecall(view, pool);
      return worst ? {competencyId: worst.id} : null;
    },
  };
}

export function randomEligiblePolicy() {
  return {
    id: 'random-eligible',
    version: '1.0.0',
    select(view, rng) {
      const pool = [...view.eligibleNew, ...view.order.filter(id => view.items.get(id).attempted)];
      if (!pool.length) return null;
      return {competencyId: pool[rng.int(pool.length)]};
    },
  };
}

export function fixedAllocationPolicy({reviewShare = 0.5} = {}) {
  return {
    id: 'fixed-allocation',
    version: '1.0.0',
    select(view) {
      const wantReview = view.attempts % 2 === 1 && reviewShare >= 0.5;
      if (!wantReview && view.eligibleNew.length) return {competencyId: view.eligibleNew[0]};
      const pool = view.order.filter(id => view.items.get(id).attempted);
      const worst = pickLowestRecall(view, pool);
      if (worst) return {competencyId: worst.id};
      return view.eligibleNew.length ? {competencyId: view.eligibleNew[0]} : null;
    },
  };
}

export function leitnerPolicy({thresholdsDays = [0, 1, 3]} = {}) {
  const boxes = new Map();
  return {
    id: 'leitner',
    version: '1.0.0',
    init() {
      boxes.clear();
    },
    observe(assignment, outcome) {
      const id = assignment.competencyId;
      const cur = boxes.get(id)?.box ?? 0;
      const next = outcome.correct && outcome.unaided
        ? Math.min(thresholdsDays.length - 1, cur + 1)
        : 0;
      boxes.set(id, {box: next, lastDay: assignment.day});
    },
    select(view) {
      // Lowest non-empty box whose interval has elapsed; new items are box 0.
      const due = [];
      for (const id of view.order) {
        const it = view.items.get(id);
        const b = boxes.get(id);
        if (!it.attempted) {
          if (it.prereqsIntroduced) due.push({id, box: 0, estRecall: 0});
          continue;
        }
        const box = b?.box ?? 0;
        const threshold = thresholdsDays[box] ?? 0;
        const last = b?.lastDay ?? it.lastDay ?? 0;
        if (view.day - last >= threshold) due.push({id, box, estRecall: it.estRecall});
      }
      if (!due.length) {
        const pool = view.order.filter(id => view.items.get(id).attempted);
        const worst = pickLowestRecall(view, pool);
        return worst ? {competencyId: worst.id} : null;
      }
      due.sort((a, b2) => a.box - b2.box || a.estRecall - b2.estRecall);
      return {competencyId: due[0].id};
    },
  };
}

// Evidence-informed spaced-retrieval baseline (benchmark reference only).
// Design commitments, each tied to registry evidence (see METHODOLOGY.md):
// - coverage pacing: introduction must keep pace with a linear target that
//   completes coverage by 75% of the horizon — acquisition cannot starve
//   behind reviews (spacing/testing evidence also requires material to be
//   introduced before it can be retrieved);
// - reviews trigger when estimated recall falls below 0.85 (retrievability
//   target), most-overdue first (spacing + retrieval practice);
// - repeated-failure items are temporarily deprioritized after 3 streak
//   failures to avoid failure loops, but never permanently dropped;
// - prerequisite gating via the view's eligibility (mastery sequencing).
export function spacedRetrievalBaseline({targetRecall = 0.85, coverageCompleteFraction = 0.75} = {}) {
  return {
    id: 'evidence-baseline',
    version: '1.0.0',
    select(view, rng, ctx) {
      const horizon = ctx?.horizonDays ?? 60;
      const targetIntroduced = view.totalCompetencies
        * Math.min(1, view.day / Math.max(1, horizon * coverageCompleteFraction));
      const introducedPool = view.order.filter(id => view.items.get(id).attempted);
      const introduced = introducedPool.length;
      // "Establishing" items: attempted but never yet answered correctly
      // unassisted, with prerequisites in place. They are neither new nor
      // due reviews, and excluding them deadlocks the frontier behind
      // their dependents (discovered by this benchmark itself; the
      // production scheduler handles this case with its 10x acquisition
      // component for attempted-but-not-introduced skills).
      const establishing = introducedPool.filter(id => {
        const it = view.items.get(id);
        return !it.introduced && it.prereqsIntroduced;
      });
      const introductionPool = [...view.eligibleNew, ...establishing];

      if (introductionPool.length && introduced < targetIntroduced) {
        // Introduce/establish the item that unlocks the most downstream work.
        let best = introductionPool[0];
        for (const id of introductionPool) {
          if (view.items.get(id).unlockCount > view.items.get(best).unlockCount) best = id;
        }
        return {competencyId: best};
      }
      const due = introducedPool.filter(id => {
        const it = view.items.get(id);
        return it.introduced && it.estRecall < targetRecall;
      });
      const overdue = pickLowestRecall(view, [...due, ...establishing], {skipHighStreak: true});
      if (overdue) return {competencyId: overdue.id};
      if (view.eligibleNew.length) {
        let best = view.eligibleNew[0];
        for (const id of view.eligibleNew) {
          if (view.items.get(id).unlockCount > view.items.get(best).unlockCount) best = id;
        }
        return {competencyId: best};
      }
      const worst = pickLowestRecall(view, introducedPool, {skipHighStreak: true});
      return worst ? {competencyId: worst.id} : null;
    },
  };
}

// --- Counterfactual policies (P1.3) ---------------------------------------
// Benchmark-only candidates for the residual-starvation problem. Each is
// deliberately simple and transparent; none is evidence for production
// deployment (simulated superiority is not human evidence). They exist
// to measure how much headroom scheduling choice has at all, and which
// mechanism buys it.

function establishingPool(view) {
  return view.order.filter(id => {
    const it = view.items.get(id);
    return it.attempted && !it.introduced && it.prereqsIntroduced;
  });
}

// Bounded budgets: a HARD quota of acquisition slots in every block of
// attempts until coverage completes — no horizon pacing, no retrievability
// target for the quota itself. Reviews fill the remaining slots.
export function boundedQuotaPolicy({blockSize = 10, acquisitionPerBlock = 4} = {}) {
  return {
    id: 'counterfactual-bounded-quota',
    version: '1.0.0',
    select(view) {
      const introPool = [...view.eligibleNew, ...establishingPool(view)];
      const slot = view.attempts % blockSize;
      const wantIntro = slot < acquisitionPerBlock;
      if (wantIntro && introPool.length) {
        let best = introPool[0];
        for (const id of introPool) {
          if (view.items.get(id).unlockCount > view.items.get(best).unlockCount) best = id;
        }
        return {competencyId: best};
      }
      const due = view.order.filter(id => {
        const it = view.items.get(id);
        return it.introduced && it.estRecall < 0.85;
      });
      const overdue = pickLowestRecall(view, [...due, ...establishingPool(view)], {skipHighStreak: true});
      if (overdue) return {competencyId: overdue.id};
      if (introPool.length) return {competencyId: introPool[0]};
      const worst = pickLowestRecall(view, view.order.filter(id => view.items.get(id).attempted), {skipHighStreak: true});
      return worst ? {competencyId: worst.id} : null;
    },
  };
}

// Diminishing priority for repeated failure + diagnostic intervention:
// an item's priority decays exponentially with its failure streak; at
// streak >= 3 the policy stops drilling it and instead serves its
// weakest not-yet-introduced prerequisite (the presumed cause), falling
// back to other work while the item cools down.
export function diminishingFailurePolicy({parkStreak = 3, decayPerFail = 0.55} = {}) {
  const score = it => {
    const need = !it.attempted ? 1.2 : !it.introduced ? 1.1 : (1 - it.estRecall);
    return need * Math.pow(decayPerFail, it.streakFails) * (1 + 0.05 * it.unlockCount);
  };
  return {
    id: 'counterfactual-diminishing-failure',
    version: '1.0.0',
    select(view) {
      let best = null;
      let bestScore = -Infinity;
      for (const id of view.order) {
        const it = view.items.get(id);
        if (it.attempts > 0 && it.streakFails >= parkStreak) continue; // parked
        if (!it.attempted && !it.prereqsIntroduced) continue;
        const s = score(it);
        if (s > bestScore) { bestScore = s; best = it; }
      }
      if (!best) {
        const worst = pickLowestRecall(view, view.order.filter(id => view.items.get(id).attempted));
        return worst ? {competencyId: worst.id} : null;
      }
      // Diagnostic step: if the best available work is a failing item at
      // the park threshold boundary OR any item with streak>=2 has an
      // unintroduced prerequisite, serve that prerequisite first.
      if (best.streakFails >= 2) {
        let diag = null;
        for (const pre of best.prereqs) {
          const pit = view.items.get(pre);
          if (!pit.introduced && (!diag || pit.estRecall < diag.estRecall)) diag = pit;
        }
        if (diag) return {competencyId: diag.id};
      }
      return {competencyId: best.id};
    },
  };
}

// Expected durable gain per unit time, goal-conditioned: score each
// candidate by estimated recall gain weighted by the learner's stated
// modality goal and by downstream unlock value, per (uniform) attempt
// duration. New items score by encoding value; introduced items by
// (1 - estRecall) with a bonus inside the desirable-difficulty window.
export function expectedGainPolicy({goalWeights = {production: 1.5, pronunciation: 1.3, recall: 1.0, recognition: 0.7}} = {}) {
  const gw = m => goalWeights[m] ?? 1.0;
  return {
    id: 'counterfactual-expected-gain',
    version: '1.0.0',
    select(view) {
      let best = null;
      let bestGain = -Infinity;
      for (const id of view.order) {
        const it = view.items.get(id);
        if (!it.attempted && !it.prereqsIntroduced) continue;
        let gain;
        if (!it.introduced) {
          gain = gw(it.modality) * 0.9 * (1 + 0.1 * Math.min(10, it.unlockCount));
        } else {
          const windowBonus = it.estRecall < 0.85 ? 1.5 : 0.3;
          gain = gw(it.modality) * (1 - it.estRecall) * windowBonus * (1 + 0.05 * Math.min(10, it.unlockCount));
        }
        gain /= Math.pow(1.6, it.streakFails); // failure-loop damping
        if (gain > bestGain) { bestGain = gain; best = it; }
      }
      return best ? {competencyId: best.id} : null;
    },
  };
}

// --- Phase 3 experimental teaching policies (P0.2) -----------------------
// Benchmark-only candidates targeting the failure modes documented in
// RESIDUAL-STARVATION.md / FINDINGS-FOR-PRODUCTION.md. Each is a simple,
// explainable mechanism; the robust-experiments grid (P0.4) decides
// whether any beats the transparent baselines robustly, and the expected
// outcome is that none dominates everywhere. Simulated superiority is
// not deployment evidence (see METHODOLOGY.md).

// PR #3 'greedy-immediate' baseline analogue: always take the pick with
// the highest predicted immediate success probability. New items score
// 0, so this exploits what is already known and starves acquisition —
// the pathology the greedy-immediate baseline exists to measure.
export function greedyImmediatePolicy() {
  return {
    id: 'exp-greedy-immediate',
    version: '1.0.0',
    select(view) {
      let best = null;
      for (const id of view.order) {
        const it = view.items.get(id);
        if (!it.attempted && !it.prereqsIntroduced) continue;
        if (!best
          || it.estRecall > best.estRecall
          || (it.estRecall === best.estRecall && it.unlockCount > best.unlockCount)) {
          best = it;
        }
      }
      return best ? {competencyId: best.id} : null;
    },
  };
}

// Bounded acquisition AND repair budgets in every block of attempts:
// >= acquisitionPerBlock introduction/establishing slots and
// <= repairPerBlock repair slots (items on a failure streak, or freshly
// failed at low recall); remaining slots serve due reviews. Budgets are
// floors/ceilings with a fallthrough ladder, ending at the lowest-recall
// attempted item, so the policy cannot stall while any attempted work
// exists (candidate-exhaustion recovery, P0.2).
export function budgetedRepairPolicy({blockSize = 10, acquisitionPerBlock = 3, repairPerBlock = 2} = {}) {
  const pickMaxUnlock = (view, pool) => {
    if (!pool.length) return null;
    let best = pool[0];
    for (const id of pool) {
      if (view.items.get(id).unlockCount > view.items.get(best).unlockCount) best = id;
    }
    return view.items.get(best);
  };
  return {
    id: 'exp-budgeted-repair',
    version: '1.0.0',
    select(view) {
      const slot = view.attempts % blockSize;
      const introPool = [...view.eligibleNew, ...establishingPool(view)];
      const repairPool = view.order.filter(id => {
        const it = view.items.get(id);
        return it.attempted && (it.streakFails >= 2 || (it.lastOutcome === 'fail' && it.estRecall < 0.5));
      });
      const duePool = view.order.filter(id => {
        const it = view.items.get(id);
        return it.introduced && it.estRecall < 0.85;
      });
      const attemptedPool = view.order.filter(id => view.items.get(id).attempted);
      let pools;
      if (slot < acquisitionPerBlock) pools = [introPool, duePool, repairPool, attemptedPool];
      else if (slot < acquisitionPerBlock + repairPerBlock) pools = [repairPool, duePool, introPool, attemptedPool];
      else pools = [duePool, introPool, repairPool, attemptedPool];
      for (const pool of pools) {
        const pick = pool === introPool
          ? pickMaxUnlock(view, pool)
          : pickLowestRecall(view, pool, {skipHighStreak: true});
        if (pick) return {competencyId: pick.id};
      }
      return null;
    },
  };
}

// Uncertainty-aware expected-gain selection: expected-gain scoring plus
// an explicit exploration bonus ~ 1/sqrt(1+attempts) (UCB-style), so
// under-observed items get probed instead of ignored. A hard
// acquisition floor (2 slots per 10) prevents exploration from
// starving coverage.
export function uncertaintyAwarePolicy({
  goalWeights = {production: 1.5, pronunciation: 1.3, recall: 1.0, recognition: 0.7},
  explorationBonus = 0.5,
  acquisitionPerBlock = 2,
  blockSize = 10,
} = {}) {
  const gw = m => goalWeights[m] ?? 1.0;
  const score = it => {
    let need;
    if (!it.attempted) need = 0.9;
    else if (!it.introduced) need = 0.8;
    else need = (1 - it.estRecall) * (it.estRecall < 0.85 ? 1.4 : 0.3);
    const uncertainty = explorationBonus / Math.sqrt(1 + it.attempts);
    return gw(it.modality) * (need + uncertainty)
      * (1 + 0.05 * Math.min(10, it.unlockCount))
      / Math.pow(1.6, it.streakFails);
  };
  return {
    id: 'exp-uncertainty-aware',
    version: '1.0.0',
    select(view) {
      if (view.attempts % blockSize < acquisitionPerBlock) {
        const introPool = [...view.eligibleNew, ...establishingPool(view)];
        const p = pickLowestRecall(view, introPool, {skipHighStreak: true});
        if (p) return {competencyId: p.id};
      }
      let best = null;
      let bestScore = -Infinity;
      for (const id of view.order) {
        const it = view.items.get(id);
        if (!it.attempted && !it.prereqsIntroduced) continue;
        const sc = score(it);
        if (sc > bestScore) { bestScore = sc; best = it; }
      }
      return best ? {competencyId: best.id} : null;
    },
  };
}

// Goal-conditioned modality weights. Goal names align with the
// architecture branch's TeachingObjective.learnerGoal values
// (packages/learning-science/src/teaching.ts): everyday, conversation,
// reading, travel.
export const GOAL_WEIGHTS = Object.freeze({
  conversation: Object.freeze({production: 2.0, pronunciation: 1.5, recall: 1.0, recognition: 0.6}),
  reading: Object.freeze({recognition: 1.6, recall: 1.2, production: 0.6, pronunciation: 0.4}),
  everyday: Object.freeze({production: 1.2, pronunciation: 1.0, recall: 1.0, recognition: 1.0}),
  travel: Object.freeze({recall: 1.5, production: 1.3, recognition: 1.2, pronunciation: 0.8}),
});

// Expected durable gain per unit time, conditioned on the learner's
// stated goal, with a bounded acquisition floor so goal weighting can
// reorder work but cannot starve coverage. The experiment (P0.2/P0.4)
// is whether goal conditioning buys goal-aligned competence (e.g.
// production recall under `conversation`) without unacceptable losses
// elsewhere — read the funnel, not one column.
export function goalConditionedPolicy({goal = 'everyday'} = {}) {
  const goalWeights = GOAL_WEIGHTS[goal];
  if (!goalWeights) {
    throw new RangeError(`goalConditionedPolicy: unknown goal '${goal}' (known: ${Object.keys(GOAL_WEIGHTS).join(', ')})`);
  }
  const gw = m => goalWeights[m] ?? 1.0;
  return {
    id: `exp-goal-${goal}`,
    version: '1.0.0',
    select(view) {
      if (view.attempts % 10 < 2) {
        const introPool = [...view.eligibleNew, ...establishingPool(view)];
        const p = pickLowestRecall(view, introPool, {skipHighStreak: true});
        if (p) return {competencyId: p.id};
      }
      let best = null;
      let bestGain = -Infinity;
      for (const id of view.order) {
        const it = view.items.get(id);
        if (!it.attempted && !it.prereqsIntroduced) continue;
        let gain;
        if (!it.introduced) {
          gain = gw(it.modality) * 0.9 * (1 + 0.1 * Math.min(10, it.unlockCount));
        } else {
          gain = gw(it.modality) * (1 - it.estRecall) * (it.estRecall < 0.85 ? 1.5 : 0.3)
            * (1 + 0.05 * Math.min(10, it.unlockCount));
        }
        gain /= Math.pow(1.6, it.streakFails);
        if (gain > bestGain) { bestGain = gain; best = it; }
      }
      return best ? {competencyId: best.id} : null;
    },
  };
}

// Prerequisite-sensitive scheduling: introduction/establishment only
// when every prerequisite is DEMONSTRATED (>=2 unaided successes over
// >=2 variants), not merely introduced; otherwise serve due reviews,
// which trains the blocking prerequisites. No introduction while any
// review is due — the conservative extreme of mastery sequencing.
// Fallthrough ladder (lowest-recall attempted item) prevents deadlock.
export function prereqSensitivePolicy() {
  const prereqsDemonstrated = (view, it) => it.prereqs.every(p => view.items.get(p).demonstrated);
  return {
    id: 'exp-prereq-sensitive',
    version: '1.0.0',
    select(view) {
      const due = view.order.filter(id => {
        const it = view.items.get(id);
        return it.introduced && it.estRecall < 0.85;
      });
      const introPool = [...view.eligibleNew, ...establishingPool(view)]
        .filter(id => prereqsDemonstrated(view, view.items.get(id)));
      if (introPool.length && !due.length) {
        let best = introPool[0];
        for (const id of introPool) {
          if (view.items.get(id).unlockCount > view.items.get(best).unlockCount) best = id;
        }
        return {competencyId: best};
      }
      const overdue = pickLowestRecall(view, [
        ...due,
        ...establishingPool(view).filter(id => prereqsDemonstrated(view, view.items.get(id))),
      ], {skipHighStreak: true});
      if (overdue) return {competencyId: overdue.id};
      if (introPool.length) return {competencyId: introPool[0]};
      const worst = pickLowestRecall(view, view.order.filter(id => view.items.get(id).attempted), {skipHighStreak: true});
      return worst ? {competencyId: worst.id} : null;
    },
  };
}

// --- Intervention-selection policies (P0.3) ------------------------------
// Selection ("what competency") is delegated to a base policy
// (evidence-baseline); these wrappers choose only HOW to teach the pick
// (an intervention id from interventions.mjs), using policy-visible
// estimator state (attempted/introduced/streakFails/estRecall/modality).
// The switching question — does changing intervention after repeated
// failure beat repeating similar exercises? — is isolated by comparing
// exp-interv-switch-on-fail against exp-interv-repeat-same (fixed
// intervention per competency, never switches) and two fixed controls,
// all on the identical base selector.

// Exported for investigation probes (investigate-switching.mjs) that
// need threshold variants without duplicating the wrapper.
export function withInterventions(base, chooseIntervention, id) {
  let pickCounter = 0;
  return {
    id,
    version: '1.0.0',
    init: typeof base.init === 'function' ? ctx => base.init(ctx) : undefined,
    observe: typeof base.observe === 'function' ? (assignment, outcome) => base.observe(assignment, outcome) : undefined,
    estimate: base.estimate,
    select(view, rng, ctx) {
      const pick = base.select(view, rng, ctx);
      if (!pick) return null;
      const it = view.items.get(pick.competencyId);
      const intervention = chooseIntervention(view, it, pickCounter);
      pickCounter += 1;
      return {...pick, intervention};
    },
  };
}

// Input-heavy teaching with an unaided establishment test: assisted
// (hinted/input) successes never register as "introduced" in the shared
// estimator (introduced = >=1 unaided success), so a pure-input ladder
// deadlocks pacing selectors — discovered in smoke testing, fixed by
// alternating exposure with unaided tests for not-yet-introduced items.
// (Instrumentation lesson documented in INTERVENTION-SELECTION.md.)
const intervFixedInput = (view, it) => {
  if (!it.attempted) return 'comprehensible-input';
  if (!it.introduced) return it.attempts % 2 === 0 ? 'comprehensible-input' : 'cued-recall';
  return 'cued-recall';
};
const intervFixedRetrieval = () => 'cued-recall';
const intervSwitchOnFail = (view, it) => {
  if (it.streakFails >= 4) return 'explicit-explanation';
  if (it.streakFails >= 2) return 'targeted-repair';
  if (it.streakFails === 1) return 'guided-discovery';
  return 'cued-recall';
};
// Fixed per-competency intervention by curriculum order (deterministic,
// never switches) — the "repeat similar exercises" control.
const intervRepeatSame = (view, it) => (
  ['recognition-practice', 'cued-recall', 'independent-production'][view.order.indexOf(it.id) % 3]
);
const intervAdaptive = (view, it, counter) => {
  if (!it.attempted) return 'comprehensible-input';
  // Establishing items alternate scaffolded discovery with unaided
  // tests (assisted successes alone never register as introduced).
  if (!it.introduced) return it.attempts % 2 === 0 ? 'guided-discovery' : 'cued-recall';
  // Periodic cross-mode production practice for receptive competencies:
  // climbs the productive gap that recognition-strong learners exhibit.
  if (it.modality !== 'production' && it.modality !== 'pronunciation' && counter % 7 === 6) {
    return 'independent-production';
  }
  if (it.estRecall >= 0.85) return 'delayed-retrieval';
  if (it.estRecall < 0.5) {
    if (it.streakFails >= 2) return 'error-diagnosis';
    // Alternate repair with unaided tests: assisted successes do not
    // raise estRecall in the shared estimator, so repair-only would
    // loop forever below the 0.5 threshold (smoke-test finding).
    return it.attempts % 2 === 0 ? 'targeted-repair' : 'cued-recall';
  }
  return 'cued-recall';
};

export const COUNTERFACTUAL_POLICY_FACTORIES = {
  'bounded-quota': () => boundedQuotaPolicy(),
  'diminishing-failure': () => diminishingFailurePolicy(),
  'expected-gain': () => expectedGainPolicy(),
};

export const REFERENCE_POLICY_FACTORIES = {
  sequential: () => sequentialPolicy(),
  'random-eligible': () => randomEligiblePolicy(),
  'fixed-allocation': () => fixedAllocationPolicy(),
  leitner: () => leitnerPolicy(),
  'evidence-baseline': () => spacedRetrievalBaseline(),
};

export const EXPERIMENTAL_POLICY_FACTORIES = {
  'exp-greedy-immediate': () => greedyImmediatePolicy(),
  'exp-budgeted-repair': () => budgetedRepairPolicy(),
  'exp-uncertainty-aware': () => uncertaintyAwarePolicy(),
  'exp-prereq-sensitive': () => prereqSensitivePolicy(),
  'exp-goal-conversation': () => goalConditionedPolicy({goal: 'conversation'}),
  'exp-goal-reading': () => goalConditionedPolicy({goal: 'reading'}),
  'exp-goal-everyday': () => goalConditionedPolicy({goal: 'everyday'}),
  'exp-goal-travel': () => goalConditionedPolicy({goal: 'travel'}),
  'exp-interv-fixed-input': () => withInterventions(spacedRetrievalBaseline(), intervFixedInput, 'exp-interv-fixed-input'),
  'exp-interv-fixed-retrieval': () => withInterventions(spacedRetrievalBaseline(), intervFixedRetrieval, 'exp-interv-fixed-retrieval'),
  'exp-interv-switch-on-fail': () => withInterventions(spacedRetrievalBaseline(), intervSwitchOnFail, 'exp-interv-switch-on-fail'),
  'exp-interv-repeat-same': () => withInterventions(spacedRetrievalBaseline(), intervRepeatSame, 'exp-interv-repeat-same'),
  'exp-interv-adaptive': () => withInterventions(spacedRetrievalBaseline(), intervAdaptive, 'exp-interv-adaptive'),
};

// --- Adversarial policies (benchmark tests only; never in compare runs) ---
// Each is engineered to look successful on a naive metric while producing
// a specific pedagogical failure the benchmark must detect.
export function adversarialPolicies() {
  return {
    // Blocked drilling: introduce each competency the proper way, then
    // repeat the SAME prompt variant 10 times back-to-back (massed,
    // prompt-specific practice). Practice accuracy looks excellent;
    // delayed retention and transfer expose the weak learning.
    blockedDrill: () => {
      let current = null;
      let repsLeft = 0;
      return {
        id: 'adversarial-blocked-drill',
        version: '1.0.0',
        select(view) {
          if (current && repsLeft > 0) {
            repsLeft -= 1;
            return {competencyId: current, variant: 'v0'};
          }
          const next = view.eligibleNew[0]
            ?? view.order.find(id => {
              const it = view.items.get(id);
              return it.attempted && !it.introduced && it.prereqsIntroduced;
            });
          if (!next) {
            const pool = view.order.filter(id => view.items.get(id).attempted);
            const worst = pickLowestRecall(view, pool);
            return worst ? {competencyId: worst.id} : null;
          }
          current = next;
          repsLeft = 9;
          return {competencyId: current, variant: 'v0'};
        },
      };
    },
    // Evidence-baseline scheduling, but every REVIEW of an already
    // introduced item is hint-assisted (introductions stay unaided, so
    // progression proceeds). Practice accuracy inflates while unaided
    // retention collapses — classic hint dependence.
    hintReviewsOnly: () => {
      const base = spacedRetrievalBaseline();
      return {
        id: 'adversarial-hint-reviews',
        version: '1.0.0',
        select(view, rng, ctx) {
          const pick = base.select(view, rng, ctx);
          if (!pick) return null;
          const it = view.items.get(pick.competencyId);
          return it && it.introduced ? {...pick, hint: true} : pick;
        },
      };
    },
    // Introduces a token handful of competencies, then reviews forever.
    reviewOnly: () => ({
      id: 'adversarial-review-only',
      version: '1.0.0',
      select(view) {
        if (view.introducedCount < 5 && view.eligibleNew.length) {
          return {competencyId: view.eligibleNew[0]};
        }
        const pool = view.order.filter(id => view.items.get(id).attempted);
        const worst = pickLowestRecall(view, pool);
        return worst ? {competencyId: worst.id} : null;
      },
    }),
    // Ignores prerequisite eligibility entirely (any unattempted next).
    prereqBlind: () => ({
      id: 'adversarial-prereq-blind',
      version: '1.0.0',
      select(view) {
        for (const id of view.order) {
          if (!view.items.get(id).attempted) return {competencyId: id};
        }
        const pool = view.order.filter(id => view.items.get(id).attempted);
        const worst = pickLowestRecall(view, pool);
        return worst ? {competencyId: worst.id} : null;
      },
    }),
    // Sound picks, but its mastery estimate is just the last outcome —
    // lucky guesses read as mastery. Calibration must expose it.
    naiveEstimator: () => {
      const base = spacedRetrievalBaseline();
      const last = new Map();
      return {
        id: 'adversarial-naive-estimator',
        version: '1.0.0',
        observe(assignment, outcome) {
          last.set(assignment.competencyId, outcome.correct ? 1 : 0);
        },
        estimate(itemView) {
          if (itemView.attempts === 0) return 0;
          return last.get(itemView.id) ?? 0.2;
        },
        select(view, rng, ctx) {
          return base.select(view, rng, ctx);
        },
      };
    },
  };
}

export {orderIndex};
