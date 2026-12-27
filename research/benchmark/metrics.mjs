// Metric computation for benchmark runs. All headline metrics are computed
// from the learner's TRUE state (probeProb), never from policy estimates —
// estimates are only used for calibration metrics, where the gap between
// prediction and truth is precisely the quantity of interest.
//
// No single composite score is produced anywhere in this framework:
// acquisition, retention, transfer, burden and calibration routinely trade
// off against each other, and a composite would hide exactly the failure
// modes this benchmark exists to expose (see METHODOLOGY.md).

export const RETENTION_HORIZONS_DAYS = [1, 7, 30, 90];
export const MASTERY_THRESHOLD = 0.8;

function percentile(sortedAsc, q) {
  if (!sortedAsc.length) return null;
  const pos = q * (sortedAsc.length - 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sortedAsc[lo];
  const frac = pos - lo;
  return sortedAsc[lo] * (1 - frac) + sortedAsc[hi] * frac;
}

const mean = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const fracGE = (xs, t) => (xs.length ? xs.filter(x => x >= t).length / xs.length : 0);

export function computeCalibration(pairs) {
  const n = pairs.length;
  if (!n) return {n: 0, brier: null, ece: null, meanPred: null, baseRate: null};
  let brierSum = 0;
  let predSum = 0;
  let outSum = 0;
  const bins = Array.from({length: 10}, () => ({pred: 0, out: 0, n: 0}));
  for (const {pred, outcome} of pairs) {
    const p = Math.min(1, Math.max(0, pred));
    brierSum += (p - outcome) ** 2;
    predSum += p;
    outSum += outcome;
    const b = bins[Math.min(9, Math.floor(p * 10))];
    b.pred += p;
    b.out += outcome;
    b.n += 1;
  }
  let ece = 0;
  for (const b of bins) {
    if (b.n) ece += (b.n / n) * Math.abs(b.pred / b.n - b.out / b.n);
  }
  return {n, brier: brierSum / n, ece, meanPred: predSum / n, baseRate: outSum / n};
}

export function computeMetrics({
  learner,
  curriculum,
  estimator,
  endDay,
  totals,
  calibrationPairs,
  crossings, // Map compId -> {day, studyMinutes}
  loopAttempts,
}) {
  const perCompetency = [];
  const attempted = [];
  let acquiredOwnCount = 0;
  let acquiredProdCount = 0;
  let eligibleStarvedCount = 0;
  let peakMasteredCount = 0;
  let reviewStarvedCount = 0;
  // Coverage-vs-competence funnel (P0.3). Stages are nested by construction
  // except the cross-modality transfer probe, reported alongside:
  //   exposed -> attempted -> understood -> independently recalled
  //     -> mastered (recalled AND retained at +7d)
  // "Coverage" in every artifact means attempted/total — it must never be
  // read as mastery. Definitions are end-of-training true-recall probes on
  // UNSEEN variants (probeProb unseen=true), at the competency's own
  // modality unless stated.
  let exposedCount = 0;
  let understoodCount = 0;
  let retained7Count = 0;
  let retained30Count = 0;
  let masteredCount = 0;
  let transferredProd7Count = 0;
  const masteryHours = [];

  for (const comp of curriculum.competencies) {
    const st = learner.state.get(comp.id);
    const obs = estimator.get(comp.id);
    const rOwn = learner.probeProb(comp.id, endDay, comp.modality, true);
    const rProd = learner.probeProb(comp.id, endDay, 'production', true);
    const rRec = learner.probeProb(comp.id, endDay, 'recognition', true);
    const rTrained = learner.probeProb(comp.id, endDay, comp.modality, false);
    const acquiredOwn = rOwn >= MASTERY_THRESHOLD;
    const acquiredProd = rProd >= MASTERY_THRESHOLD;
    if (acquiredOwn) acquiredOwnCount += 1;
    if (acquiredProd) acquiredProdCount += 1;
    const everAttempted = st.attempts > 0;
    const prereqsAttempted = comp.prereqs.every(p => learner.state.get(p).attempts > 0);
    if (everAttempted || prereqsAttempted) exposedCount += 1;
    if (everAttempted) {
      attempted.push({comp, rOwn, rProd, rRec, rTrained});
      if (rOwn >= 0.5) understoodCount += 1;
      const r7 = learner.probeProb(comp.id, endDay + 7, comp.modality, true);
      const r30 = learner.probeProb(comp.id, endDay + 30, comp.modality, true);
      const r7Prod = learner.probeProb(comp.id, endDay + 7, 'production', true);
      if (r7 >= MASTERY_THRESHOLD) retained7Count += 1;
      if (r30 >= MASTERY_THRESHOLD) retained30Count += 1;
      // Mastered = independently recalled at end-of-training AND still
      // >=0.8 seven days later. (+30d retention is reported separately:
      // at the 0.8 threshold it is structurally near-zero for typical
      // profiles, which is itself informative but useless as a stage.)
      if (acquiredOwn && r7 >= MASTERY_THRESHOLD) masteredCount += 1;
      // Cross-modality transfer probe: production recall at +7d. For
      // production competencies this coincides with retained7 by
      // definition; for others it is a strictly harder transfer test.
      if (r7Prod >= MASTERY_THRESHOLD) transferredProd7Count += 1;
    }
    if (!everAttempted && comp.prereqs.every(p => learner.state.get(p).attempts > 0)) {
      eligibleStarvedCount += 1;
    }
    if (st.peakR >= MASTERY_THRESHOLD) {
      peakMasteredCount += 1;
      const noRecentAttempt = obs.lastAttemptIndex < totals.attempts * 0.75;
      if (rOwn < 0.3 && noRecentAttempt) reviewStarvedCount += 1;
    }
    const crossing = crossings.get(comp.id);
    if (crossing) masteryHours.push(crossing.studyMinutes / 60);
    perCompetency.push({
      id: comp.id,
      modality: comp.modality,
      attempts: st.attempts,
      unaidedSuccesses: st.unaidedSuccesses,
      rOwnEnd: round6(rOwn),
      rProdEnd: round6(rProd),
      rRecEnd: round6(rRec),
      peakR: round6(st.peakR),
      acquiredOwn,
      acquiredProd,
      timeToMasteryHours: crossing ? round6(crossing.studyMinutes / 60) : null,
    });
  }

  masteryHours.sort((a, b) => a - b);
  const studyHours = totals.studyMinutes / 60;
  const acquiredSet = new Set(perCompetency.filter(c => c.acquiredOwn).map(c => c.id));

  const retention = {};
  for (const h of RETENTION_HORIZONS_DAYS) {
    const rs = [...acquiredSet].map(id => learner.probeProb(id, endDay + h, learner.curriculum.byId.get(id).modality, true));
    const rsAll = attempted.map(a => learner.probeProb(a.comp.id, endDay + h, a.comp.modality, true));
    retention[`d${h}`] = {
      acquiredMeanR: round6(mean(rs)),
      acquiredFracGE80: round6(fracGE(rs, 0.8)),
      acquiredFracGE50: round6(fracGE(rs, 0.5)),
      attemptedMeanR: round6(mean(rsAll)),
      acquiredCount: rs.length,
    };
  }

  const compsWithStreak5 = perCompetency.filter(c => {
    const obs = estimator.get(c.id);
    return obs.maxStreakFails >= 5;
  }).length;

  // End-state calibrations between the shared estimator and true recall.
  let estBiasSum = 0;
  for (const a of attempted) {
    estBiasSum += estimator.estimate(a.comp.id, endDay) - a.rOwn;
  }

  return {
    metrics: {
      totalCompetencies: curriculum.competencies.length,
      attemptedEver: attempted.length,
      coverage: round6(attempted.length / curriculum.competencies.length),
      acquiredOwnCount,
      acquiredProdCount,
      acquiredOwnPerHour: studyHours > 0 ? round6(acquiredOwnCount / studyHours) : null,
      acquiredProdPerHour: studyHours > 0 ? round6(acquiredProdCount / studyHours) : null,
      acquisitionStarvation: round6(1 - attempted.length / curriculum.competencies.length),
      eligibleStarvedCount,
      eligibleStarvationRate: round6(eligibleStarvedCount / curriculum.competencies.length),
      funnel: {
        total: curriculum.competencies.length,
        exposedCount,
        attemptedCount: attempted.length,
        understoodCount,
        recalledCount: acquiredOwnCount,
        masteredCount,
        retained7Count,
        retained30Count,
        transferredProd7Count,
        durablePerHour: studyHours > 0 ? round6(retained30Count / studyHours) : null,
        masteredPerHour: studyHours > 0 ? round6(masteredCount / studyHours) : null,
      },
      retention,
      transferGap: round6(mean(attempted.map(a => a.rTrained)) - mean(attempted.map(a => a.rOwn))),
      productiveGap: round6(mean(attempted.map(a => a.rRec)) - mean(attempted.map(a => a.rProd))),
      // Delayed (+7d) gaps: at end-of-training, recency masks both effects
      // (everything was just practiced); after a delay, variant familiarity
      // and productive-mode decay separate from true competency strength.
      transferGapDelayed7: round6(mean(attempted.map(a =>
        learner.probeProb(a.comp.id, endDay + 7, a.comp.modality, false)
        - learner.probeProb(a.comp.id, endDay + 7, a.comp.modality, true)))),
      productiveGapDelayed7: round6(mean(attempted.map(a =>
        learner.probeProb(a.comp.id, endDay + 7, 'recognition', true)
        - learner.probeProb(a.comp.id, endDay + 7, 'production', true)))),
      reviewBurden: totals.attempts ? round6(totals.reviewAttempts / totals.attempts) : 0,
      failureLoops: {
        attemptsInStreaks4Plus: loopAttempts,
        attemptsInStreaks4PlusRate: totals.attempts ? round6(loopAttempts / totals.attempts) : 0,
        maxStreakFails: Math.max(0, ...perCompetency.map(c => estimator.get(c.id).maxStreakFails)),
        competenciesWithStreak5Plus: compsWithStreak5,
      },
      reviewStarvation: {
        peakMasteredCount,
        forgottenAndStarvedCount: reviewStarvedCount,
        rateOfPeakMastered: peakMasteredCount ? round6(reviewStarvedCount / peakMasteredCount) : 0,
      },
      timeToMastery: {
        everCrossedCount: masteryHours.length,
        medianHours: masteryHours.length ? round6(percentile(masteryHours, 0.5)) : null,
        p90Hours: masteryHours.length ? round6(percentile(masteryHours, 0.9)) : null,
      },
      calibration: computeCalibration(calibrationPairs),
      estimatorEndBias: attempted.length ? round6(estBiasSum / attempted.length) : null,
      outcomes: {
        attempts: totals.attempts,
        unhintedAttempts: totals.unhintedAttempts,
        unhintedAccuracy: totals.unhintedAttempts ? round6(totals.correctUnhinted / totals.unhintedAttempts) : null,
        genuineUnaidedAccuracy: totals.unhintedAttempts ? round6(totals.genuineUnaided / totals.unhintedAttempts) : null,
        hintedAttempts: totals.hintedAttempts,
        guessedSuccesses: totals.guessedSuccesses,
      },
      studyHours: round6(studyHours),
      daysSimulated: round6(endDay),
    },
    perCompetency,
  };
}

function round6(x) {
  return x === null || x === undefined ? x : Math.round(x * 1e6) / 1e6;
}

export function summarizeDistribution(values) {
  const xs = values.filter(v => v !== null && v !== undefined).sort((a, b) => a - b);
  if (!xs.length) return {n: 0, mean: null, median: null, p10: null, p90: null, min: null, max: null};
  return {
    n: xs.length,
    mean: round6(mean(xs)),
    median: round6(percentile(xs, 0.5)),
    p10: round6(percentile(xs, 0.1)),
    p90: round6(percentile(xs, 0.9)),
    min: round6(xs[0]),
    max: round6(xs[xs.length - 1]),
  };
}
