// Simulated learner models for the learning-engine benchmark.
//
// CRITICAL DESIGN RULE: the learner's true state (stability, variant
// familiarity, productive/receptive gap) is the ground truth the benchmark
// measures against. It is NEVER exposed to scheduling policies, which only
// see outcome-derived estimates (see policies.mjs estimator + simulate.mjs
// view construction). Conflating the two is exactly how inflated-mastery
// pathologies hide, so the separation is structural, not conventional.
//
// Model summary (full assumptions in research/LEARNER-MODEL.md):
// - Each competency has a receptive-scale memory stability S (days).
//   True recall probability decays exponentially: R = 2^(-dt / S_mode),
//   where S_mode scales S by modality (recognition = S, recall = 0.8S,
//   production/pronunciation = productiveGap * S). Exponential decay is a
//   deliberate simplification; the forgetting-curve literature itself finds
//   power/log functions fit single-learner savings data better than a pure
//   exponential (Murre & Dros 2015). Sensitivity runs vary stability
//   multipliers to check ranking robustness under this simplification.
// - Successful unaided retrieval grows S, more so after a spacing gap
//   (desirable-difficulty/spacing effect), mirroring in spirit — but not
//   copying — the production memory update.
// - Hints and lucky guesses (choice items) count as successes behaviorally
//   but produce much smaller stability growth. This is what lets the
//   benchmark detect hint-dependence and inflated mastery.
// - Trained prompt variants accumulate familiarity that boosts recall on
//   those variants only. Held-out transfer variants get none, so
//   prompt memorization shows up as a large train/transfer gap.
// - Same-cluster interference: practicing one competency recently
//   transiently depresses recall of its unpracticed cluster siblings.
// - Transfer: mastered prerequisites raise first-attempt success on
//   dependents; unmastered prerequisites slow encoding.
//
// Simulated learners are engineering tools for comparing schedulers under
// known ground truth. They are NOT substitutes for human participants.
import {subRng} from './rng.mjs';
import {TRAINED_VARIANTS} from './curriculum.mjs';

export const LEARNER_DEFAULTS = Object.freeze({
  baseStabilityDays: 1.2,
  stabilityMult: 1,
  learningRate: 1,
  productiveGap: 0.55,
  recallModeFactor: 0.8,
  spacingBonus: 1.8,
  failDecay: 0.85,
  guessSuccessGrowth: 1.12,
  hintGrowthFactor: 0.35,
  hintStabilityCapMult: 2,
  hintBoost: 0.55,
  guessGivenFail: 0.3,
  interference: 0.25,
  interferenceWindowDays: 1.0,
  transferBoostPerPrereq: 0.12,
  transferBoostCap: 0.35,
  variantFamiliarityGain: 0.4,
  variantHalfLifeDays: 3,
  lapseProb: 0,
  noiseSigma: 0,
  encodeProb: 0.9,
  priorKnowledgeFraction: 0,
  minutesPerDay: 30,
  skipDayProb: 0,
  scheduleGapDays: 0,
  gapAfterDay: 25,
  perfect: false,
  // Alternative dynamics (P1.1/P1.4). Defaults preserve the original model
  // exactly; non-defaults are explicit experimental conditions.
  decayModel: 'exponential', // or 'power' (power-law decay, see _decayR)
  spacingSensitivity: 1, // multiplier on spacing-driven stability growth
  misconceptionFraction: 0, // fraction of competencies carrying a misconception
  misconceptionPenalty: 0.6, // max recall suppression at full misconception strength
  misconceptionIds: null, // explicit id list overriding the fraction draw
});

// The ten required learner profiles. Parameters are modeling assumptions,
// documented in LEARNER-MODEL.md; they are not empirical claims about any
// human population.
export const LEARNER_PROFILES = Object.freeze({
  perfect: {perfect: true, minutesPerDay: 60},
  typical: {},
  fast: {stabilityMult: 1.6, learningRate: 1.5, baseStabilityDays: 1.8, encodeProb: 0.97},
  struggling: {stabilityMult: 0.55, learningRate: 0.6, baseStabilityDays: 0.8, encodeProb: 0.72},
  inconsistent: {lapseProb: 0.08, noiseSigma: 0.35, skipDayProb: 0.25},
  recognitionStrong: {productiveGap: 0.28},
  rapidForgetting: {stabilityMult: 0.35},
  priorKnowledge: {priorKnowledgeFraction: 0.25},
  returning: {scheduleGapDays: 45, gapAfterDay: 25},
  limitedTime: {minutesPerDay: 10},
  // Heterogeneous-population extensions (P1.1). All parameters remain
  // explicitly hypothetical modeling assumptions (LEARNER-MODEL.md);
  // none is an empirically established human distribution.
  slowAcquisition: {encodeProb: 0.55, learningRate: 0.75, baseStabilityDays: 0.9},
  durableLearner: {stabilityMult: 2.2, learningRate: 0.9},
  heritageLearner: {priorKnowledgeFraction: 0.4, productiveGap: 0.3, misconceptionFraction: 0.2, encodeProb: 0.92},
  misconceptionProne: {misconceptionFraction: 0.4, misconceptionPenalty: 0.75},
  highGuessing: {guessGivenFail: 0.65},
  microDose: {minutesPerDay: 5},
  sporadic: {skipDayProb: 0.6, lapseProb: 0.05},
  lowSpacingBenefit: {spacingSensitivity: 0.35, learningRate: 1.1},
});

export function resolveProfile(profileId, overrides = {}) {
  if (!(profileId in LEARNER_PROFILES)) {
    throw new RangeError(`unknown learner profile: ${profileId} (known: ${Object.keys(LEARNER_PROFILES).join(', ')})`);
  }
  return {...LEARNER_DEFAULTS, ...LEARNER_PROFILES[profileId], ...overrides};
}

const MODE_FACTOR_KEYS = {
  recognition: () => 1,
  recall: p => p.recallModeFactor,
  production: p => p.productiveGap,
  pronunciation: p => p.productiveGap * 0.9,
};

export class SimulatedLearner {
  constructor({profileId = 'typical', params = {}, curriculum, seed = 1}) {
    this.profileId = profileId;
    this.params = resolveProfile(profileId, params);
    this.curriculum = curriculum;
    this.rng = subRng(seed, 'learner');
    this.p = this.params;
    this.state = new Map();
    for (const comp of curriculum.competencies) {
      this.state.set(comp.id, {
        stability: this.p.baseStabilityDays * this.p.stabilityMult,
        lastSuccessDay: null,
        lastAttemptDay: null,
        attempts: 0,
        unaidedSuccesses: 0,
        successes: 0,
        variantFam: Object.fromEntries(TRAINED_VARIANTS.map(v => [v, {value: 0, day: -Infinity}])),
        peakR: 0,
        misconception: 0, // strength in [0,1]; seeded below
      });
    }
    this.clusterLastSuccess = new Map(); // cluster -> {day, compId}
    // Memo for _trueMastered (compId@day -> bool). probeProb recurses
    // through prerequisites via _transferBoost; without memoization the
    // cost grows exponentially in DAG depth and long-horizon runs stall.
    // Cleared on every attempt() (state mutation invalidates entries).
    this._masteredCache = new Map();
    this._seedPriorKnowledge();
    this._seedMisconceptions();
  }

  // Persistent misconceptions (P1.1): a competing wrong form that
  // suppresses retrieval of the correct form. Strength starts at 1 when
  // seeded; unaided successes weaken it (x0.5), hinted successes barely
  // (x0.85), failures leave it intact — so a misconception item can trap
  // a repair-driven scheduler in a failure loop (P0.1 counterexample
  // target). Assignment is by explicit id list when provided, else a
  // seeded fraction draw (no RNG draws at all for the default profiles,
  // preserving their original streams).
  _seedMisconceptions() {
    const p = this.p;
    if (Array.isArray(p.misconceptionIds)) {
      for (const id of p.misconceptionIds) {
        const st = this.state.get(id);
        if (!st) throw new RangeError(`misconceptionIds: unknown competency ${id}`);
        st.misconception = 1;
      }
      return;
    }
    if (!p.misconceptionFraction) return;
    for (const comp of this.curriculum.competencies) {
      if (this.rng.next() < p.misconceptionFraction) {
        this.state.get(comp.id).misconception = 1;
      }
    }
  }

  // Recall decay over dt days at mode-scaled stability sMode. Exponential
  // is the default (half-life sMode). 'power' is a stylized power law
  // R = (1 + dt/(1.28*sMode))^-1.2, calibrated to the same half-life
  // (R = 0.5 at dt = sMode) but with a heavier tail — the functional-form
  // alternative the forgetting literature prefers (Murre & Dros 2015),
  // included so conclusions must survive a dynamics change (P1.4).
  _decayR(dt, sMode) {
    const s = Math.max(0.01, sMode);
    if (this.p.decayModel === 'power') {
      return Math.pow(1 + dt / (1.28 * s), -1.2);
    }
    return Math.pow(2, -dt / s);
  }

  _misconceptionFactor(st) {
    return 1 - this.p.misconceptionPenalty * (st?.misconception ?? 0);
  }

  _seedPriorKnowledge() {
    const frac = this.p.priorKnowledgeFraction;
    if (!frac) return;
    const rng = this.rng;
    for (const comp of this.curriculum.competencies) {
      if (comp.depth > 1) continue;
      if (rng.next() < frac) {
        const st = this.state.get(comp.id);
        st.stability = 30 * this.p.stabilityMult;
        st.lastSuccessDay = -1;
        st.lastAttemptDay = -1;
        st.attempts = 1;
        st.successes = 1;
        st.unaidedSuccesses = 1;
        st.peakR = 0.95;
      }
    }
  }

  modeFactor(mode) {
    const fn = MODE_FACTOR_KEYS[mode] ?? MODE_FACTOR_KEYS.recall;
    return fn(this.p);
  }

  _trueMastered(compId, day) {
    // Transfer source-of-truth: prerequisite recall on an unseen variant.
    const key = `${compId}@${day}`;
    let v = this._masteredCache.get(key);
    if (v === undefined) {
      v = this.probeProb(compId, day, this.curriculum.byId.get(compId).modality, true) >= 0.8;
      this._masteredCache.set(key, v);
    }
    return v;
  }

  _transferBoost(comp, day) {
    let boost = 0;
    for (const pre of comp.prereqs) {
      if (this._trueMastered(pre, day)) boost += this.p.transferBoostPerPrereq;
    }
    return Math.min(this.p.transferBoostCap, boost);
  }

  // Encoding without mastered prerequisites is fragile: the initial trace
  // is weaker. This gives prerequisite-neglecting policies a measurable
  // cost (mastery sequencing evidence, Kulik et al. 1990) without hard
  // blocking — a learner CAN brute-force dependents, at poor efficiency.
  _prereqFactor(comp, day) {
    if (!comp.prereqs.length) return 1;
    return comp.prereqs.every(p => this._trueMastered(p, day)) ? 1 : 0.55;
  }

  _variantFamiliarity(st, variant, day) {
    const fam = st.variantFam[variant];
    if (!fam || fam.value <= 0) return 0;
    const dt = Math.max(0, day - fam.day);
    return fam.value * Math.pow(2, -dt / this.p.variantHalfLifeDays);
  }

  // Clean true recall probability (no noise/lapses): used for probes and
  // metrics. `unseen=true` queries a held-out transfer variant (familiarity 0).
  probeProb(compId, day, mode, unseen = true) {
    const comp = this.curriculum.byId.get(compId);
    const st = this.state.get(compId);
    const effMode = mode ?? comp.modality;
    if (this.p.perfect && st.successes > 0) return 0.995;
    if (st.lastSuccessDay === null) {
      const base = comp.itemType === 'choice' ? 0.25 : 0.03;
      const modePenalty = effMode === comp.modality ? 0 : base * 0.5;
      return Math.min(0.9, Math.max(0.01, base - modePenalty) + this._transferBoost(comp, day));
    }
    const sMode = Math.max(0.01, st.stability * this.modeFactor(effMode));
    const dt = Math.max(0, day - st.lastSuccessDay);
    let r = this._decayR(dt, sMode) * this._misconceptionFactor(st);
    if (!unseen) {
      // Trained-variant familiarity: caller passes variant via attempt path;
      // probeProb with unseen=false uses the best decaying familiarity.
      let best = 0;
      for (const v of TRAINED_VARIANTS) best = Math.max(best, this._variantFamiliarity(st, v, day));
      r = r + (1 - r) * 0.45 * best;
    }
    // Same-cluster interference from a sibling's more recent success.
    const compMeta = comp;
    const recent = this.clusterLastSuccess.get(compMeta.cluster);
    if (recent && recent.compId !== compId && recent.day > (st.lastSuccessDay ?? -Infinity)
      && day - recent.day >= 0 && day - recent.day < this.p.interferenceWindowDays) {
      r *= (1 - this.p.interference * 0.4);
    }
    return Math.min(1, Math.max(0, r));
  }

  _attemptProb(compId, day, mode, variant) {
    const comp = this.curriculum.byId.get(compId);
    const st = this.state.get(compId);
    let prob;
    if (st.lastSuccessDay === null && st.attempts === 0) {
      prob = this.probeProb(compId, day, mode, true);
      // Familiarity cannot exist before first attempt; keep base behavior.
    } else {
      // Variant-specific probability: decay the specific variant's familiarity.
      const sMode = Math.max(0.01, st.stability * this.modeFactor(mode ?? comp.modality));
      if (st.lastSuccessDay === null) {
        prob = this.probeProb(compId, day, mode, true);
      } else {
        const dt = Math.max(0, day - st.lastSuccessDay);
        prob = this._decayR(dt, sMode) * this._misconceptionFactor(st);
        const fam = this._variantFamiliarity(st, variant, day);
        prob = prob + (1 - prob) * 0.45 * fam;
        const recent = this.clusterLastSuccess.get(comp.cluster);
        if (recent && recent.compId !== compId && recent.day > st.lastSuccessDay
          && day - recent.day >= 0 && day - recent.day < this.p.interferenceWindowDays) {
          prob *= (1 - this.p.interference * 0.4);
        }
      }
    }
    if (this.p.noiseSigma > 0) {
      prob = Math.min(1, Math.max(0, prob + this.rng.gauss() * this.p.noiseSigma * 0.15));
    }
    return prob;
  }

  // One practice attempt. Returns the behavioral outcome; mutates true state.
  //
  // Encoding vs retrieval: an attempt on a competency that has no memory
  // trace yet (never encoded) is a presentation/encoding event, not a
  // retrieval test — the learner cannot retrieve what was never taught.
  // Encoding succeeds with profile.encodeProb (a hint guarantees it) and
  // establishes the initial trace. Only once a trace exists do attempts
  // become retrieval practice governed by recall probability. This matches
  // the production distinction between guided introduction and practice.
  //
  // Assistance (Phase 3 intervention framework): callers may pass
  // assistance a in [0,1] instead of the boolean hint (a defaults to
  // hint?1:0, so all pre-existing callers behave exactly as before).
  // Intermediate a interpolates the success boost, the durability growth
  // factor (1 -> hintGrowthFactor) and misconception weakening
  // (x0.5 unaided -> x0.85 assisted). misconceptionDecay, when supplied
  // by an intervention assumption, overrides the weakening factor on
  // success. RNG draw counts are unchanged at a=0 and a=1, preserving
  // historical run reproducibility.
  attempt(compId, {day, variant = 'v0', mode, hint = false, assistance, misconceptionDecay = null}) {
    this._masteredCache.clear();
    const comp = this.curriculum.byId.get(compId);
    if (!comp) throw new RangeError(`learner.attempt: unknown competency ${compId}`);
    const st = this.state.get(compId);
    const effMode = mode ?? comp.modality;
    const p = this.p;
    const rng = this.rng;
    const a = assistance ?? (hint ? 1 : 0);
    const miscFactor = misconceptionDecay ?? (Math.pow(0.5, 1 - a) * Math.pow(0.85, a));

    if (!p.perfect && st.lastSuccessDay === null) {
      const correct = a >= 1 ? true : rng.next() < p.encodeProb + a * (1 - p.encodeProb);
      const unaided = correct && a === 0;
      if (correct) {
        const traced = 1 - 0.3 * a;
        st.stability = Math.max(
          st.stability,
          p.baseStabilityDays * p.stabilityMult * p.learningRate * traced
            * (1 + this._transferBoost(comp, day)) * this._prereqFactor(comp, day),
        );
        st.lastSuccessDay = day;
        st.misconception *= miscFactor;
        if (unaided) {
          st.unaidedSuccesses += 1;
          this.clusterLastSuccess.set(comp.cluster, {day, compId});
        }
      }
      st.attempts += 1;
      if (correct) st.successes += 1;
      st.lastAttemptDay = day;
      const fam0 = st.variantFam[variant];
      if (fam0) {
        fam0.value = Math.min(1, this._variantFamiliarity(st, variant, day) + p.variantFamiliarityGain);
        fam0.day = day;
      }
      st.peakR = Math.max(st.peakR, this.probeProb(compId, day, comp.modality, true));
      return {correct, guessed: false, hinted: a > 0, unaided, probUsed: a >= 1 ? 1 : p.encodeProb + a * (1 - p.encodeProb)};
    }

    let prob = this._attemptProb(compId, day, effMode, variant);
    prob = prob + a * p.hintBoost * (1 - prob);
    const rPre = prob;

    let correct;
    let guessed = false;
    if (p.perfect && st.successes > 0) correct = rng.next() < 0.995;
    else if (p.perfect) correct = rng.next() < 0.98;
    else {
      correct = rng.next() < prob;
      if (!correct && comp.itemType === 'choice' && rng.next() < p.guessGivenFail) {
        correct = true;
        guessed = true;
      }
      if (correct && p.lapseProb > 0 && rng.next() < p.lapseProb) correct = false;
    }

    const unaided = correct && a === 0 && !guessed;
    const dtSinceSuccess = st.lastSuccessDay === null ? null : Math.max(0, day - st.lastSuccessDay);
    const spacing = dtSinceSuccess === null ? 0
      : Math.min(1, dtSinceSuccess / Math.max(0.01, st.stability * this.modeFactor(effMode)));

    if (unaided) {
      if (st.unaidedSuccesses === 0) {
        const boost = (1 + this._transferBoost(comp, day)) * this._prereqFactor(comp, day);
        st.stability = Math.max(st.stability, p.baseStabilityDays * p.stabilityMult * p.learningRate * boost);
      } else {
        const factor = 1 + spacing * (0.55 + 0.7 * (1 - Math.min(1, rPre)));
        const growth = 1 + p.learningRate * p.spacingBonus * p.spacingSensitivity * (factor - 1);
        st.stability = Math.min(3650, st.stability * Math.max(1, growth));
      }
      st.lastSuccessDay = day;
      st.misconception *= miscFactor;
      st.unaidedSuccesses += 1;
      this.clusterLastSuccess.set(comp.cluster, {day, compId});
    } else if (correct && a > 0) {
      st.misconception *= miscFactor;
      if (st.lastSuccessDay !== null) {
        const factor = 1 + spacing * (0.55 + 0.7 * (1 - Math.min(1, rPre)));
        const growthFactor = 1 - a + a * p.hintGrowthFactor;
        const growth = 1 + (factor - 1) * growthFactor * p.learningRate * p.spacingSensitivity;
        st.stability = Math.min(3650, st.stability * Math.max(1, growth));
      } else {
        st.stability = Math.max(st.stability, p.baseStabilityDays * p.stabilityMult * (1 - 0.3 * a));
      }
    } else if (correct && guessed) {
      st.stability = st.unaidedSuccesses === 0
        ? Math.max(st.stability, p.baseStabilityDays * p.stabilityMult * 0.8)
        : Math.min(3650, st.stability * p.guessSuccessGrowth);
    } else {
      // Failure: modest stability loss only once something was learned.
      if (st.unaidedSuccesses > 0) st.stability = Math.max(0.05, st.stability * p.failDecay);
    }

    st.attempts += 1;
    if (correct) st.successes += 1;
    st.lastAttemptDay = day;
    const fam = st.variantFam[variant];
    if (fam) {
      const decayed = this._variantFamiliarity(st, variant, day);
      fam.value = Math.min(1, decayed + p.variantFamiliarityGain);
      fam.day = day;
    }
    st.peakR = Math.max(st.peakR, this.probeProb(compId, day, comp.modality, true));
    return {correct, guessed, hinted: a > 0, unaided, probUsed: rPre};
  }

  attemptedEver(compId) {
    return this.state.get(compId).attempts > 0;
  }
}
