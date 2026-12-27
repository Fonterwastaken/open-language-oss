// Partially observable learner knowledge. Beliefs are distributions, not
// mastery flags. Assistance, guessing, slips and missing evidence widen the
// distribution; a single success never produces a mastery claim.
export interface Beta {
  alpha: number;
  beta: number;
}

export const betaMean = (b: Beta): number => (b.alpha + b.beta === 0 ? 0.5 : b.alpha / (b.alpha + b.beta));
export const betaVariance = (b: Beta): number => {
  const n = b.alpha + b.beta;
  return n <= 0 ? 0.25 : (b.alpha * b.beta) / (n * n * (n + 1));
};
export const betaStdDev = (b: Beta): number => Math.sqrt(betaVariance(b));
export const priorBelief = (): Beta => ({ alpha: 1, beta: 1 });

export interface BeliefObservation {
  id: string;
  competencyId: string;
  at: number;
  correct: boolean;
  assisted: boolean;
  /** 0..1 evidence confidence from the evaluator. Below 0.7 is weak evidence. */
  confidence: number;
  contextId: string;
  novelContext?: boolean;
  delayed?: boolean;
  latencyMs?: number;
  communicative?: boolean;
  /** Recognition is evidence of declarative access, not independent production. */
  evidenceKind: 'recognition' | 'produced' | 'communicative' | 'other';
}

export type BeliefStatus =
  | 'insufficient-evidence'
  | 'emerging'
  | 'provisional'
  | 'demonstrated'
  | 'durable';

export interface LearnerBelief {
  competencyId: string;
  prior: Beta;
  posterior: Beta;
  mean: number;
  standardDeviation: number;
  observations: number;
  effectiveEvidence: number;
  independentSuccesses: number;
  recognitionSuccesses: number;
  assistedSuccesses: number;
  failures: number;
  distinctContexts: string[];
  delayedSuccesses: number;
  recentFailure: boolean;
  lastAt: number | null;
  status: BeliefStatus;
  reasons: string[];
  caveats: string[];
}

export interface BeliefConfig {
  /** Evidence weight for an assisted attempt. */
  assistedWeight: number;
  /** Evidence weight for a low-confidence evaluation. */
  lowConfidenceWeight: number;
  /** Minimum independent successes before a mastery-like status is possible. */
  minIndependentSuccesses: number;
  /** Minimum distinct contexts for a demonstrated status. */
  minDistinctContexts: number;
  /** Minimum delayed independent successes for a durable status. */
  minDelayedSuccesses: number;
}

export const DEFAULT_BELIEF_CONFIG: BeliefConfig = {
  assistedWeight: 0.3,
  lowConfidenceWeight: 0.35,
  minIndependentSuccesses: 2,
  minDistinctContexts: 2,
  minDelayedSuccesses: 2
};

export function observationWeight(o: BeliefObservation, config: BeliefConfig = DEFAULT_BELIEF_CONFIG): number {
  const confidence = Math.max(0, Math.min(1, o.confidence));
  if (!Number.isFinite(confidence) || confidence <= 0) return 0;
  const assisted = o.assisted ? config.assistedWeight : 1;
  const weak = confidence < 0.7 ? config.lowConfidenceWeight : 1;
  return confidence * assisted * weak;
}

export function isIndependentEvidence(o: BeliefObservation, config: BeliefConfig = DEFAULT_BELIEF_CONFIG): boolean {
  // Recognition and unspecified evidence can raise the belief distribution,
  // but they cannot satisfy a mastery-status requirement that needs independent
  // production or communication.
  if (o.evidenceKind === 'recognition' || o.evidenceKind === 'other') return false;
  return o.correct && !o.assisted && o.confidence >= 0.7 && observationWeight(o, config) >= 0.7;
}

const unique = (xs: string[]): string[] => [...new Set(xs)];

export function beliefStatus(
  input: {
    posterior: Beta;
    independentSuccesses: number;
    distinctContexts: number;
    delayedSuccesses: number;
    recentFailure: boolean;
    effectiveEvidence: number;
  },
  config: BeliefConfig = DEFAULT_BELIEF_CONFIG
): { status: BeliefStatus; reasons: string[] } {
  const reasons: string[] = [];
  const mean = betaMean(input.posterior);
  if (input.effectiveEvidence < 1.5) reasons.push('Less than 1.5 observations of evidence');
  if (input.independentSuccesses < config.minIndependentSuccesses) {
    reasons.push(`Fewer than ${config.minIndependentSuccesses} independent successes`);
  }
  if (input.distinctContexts < config.minDistinctContexts) {
    reasons.push(`Fewer than ${config.minDistinctContexts} distinct contexts`);
  }
  if (input.recentFailure) reasons.push('A recent failure remains unrepaired');
  if (input.delayedSuccesses < config.minDelayedSuccesses) reasons.push('Insufficient delayed retention evidence');

  if (input.effectiveEvidence < 1.5 || input.independentSuccesses < config.minIndependentSuccesses) {
    return { status: 'insufficient-evidence', reasons };
  }
  if (
    input.delayedSuccesses >= config.minDelayedSuccesses &&
    input.distinctContexts >= config.minDistinctContexts &&
    mean >= 0.75 &&
    !input.recentFailure
  ) {
    return { status: 'durable', reasons: ['Delayed independent evidence supports retention, not universal mastery'] };
  }
  if (
    input.independentSuccesses >= config.minIndependentSuccesses &&
    input.distinctContexts >= config.minDistinctContexts &&
    mean >= 0.7 &&
    !input.recentFailure
  ) {
    return { status: 'demonstrated', reasons: ['Two or more independent successes across contexts; durability not yet shown'] };
  }
  if (mean >= 0.7 && !input.recentFailure) {
    return { status: 'provisional', reasons: ['Belief is high but independent cross-context evidence is incomplete', ...reasons] };
  }
  return { status: 'emerging', reasons };
}

export function applyObservation(
  competencyId: string,
  observations: readonly BeliefObservation[],
  config: BeliefConfig = DEFAULT_BELIEF_CONFIG
): LearnerBelief {
  const prior = priorBelief();
  let posterior: Beta = { ...prior };
  let recentFailure = false;
  let lastAt: number | null = null;
  let independentSuccesses = 0;
  let recognitionSuccesses = 0;
  let assistedSuccesses = 0;
  let failures = 0;
  let delayedSuccesses = 0;
  let effectiveEvidence = 0;
  const contexts: string[] = [];

  for (const o of observations.filter(x => x.competencyId === competencyId).sort((a, b) => a.at - b.at || a.id.localeCompare(b.id))) {
    const weight = observationWeight(o, config);
    if (weight <= 0) continue;
    effectiveEvidence += weight;
    posterior = {
      alpha: posterior.alpha + (o.correct ? weight : 0),
      beta: posterior.beta + (o.correct ? 0 : weight)
    };
    if (isIndependentEvidence(o, config)) {
      independentSuccesses++;
      contexts.push(o.contextId);
      if (o.delayed) delayedSuccesses++;
    } else if (o.correct && o.evidenceKind === 'recognition') {
      recognitionSuccesses++;
    } else if (o.correct && o.assisted) {
      assistedSuccesses++;
    }
    if (!o.correct) failures++;
    recentFailure = !o.correct;
    lastAt = lastAt === null ? o.at : Math.max(lastAt, o.at);
  }

  const distinctContexts = unique(contexts);
  const status = beliefStatus(
    { posterior, independentSuccesses, distinctContexts: distinctContexts.length, delayedSuccesses, recentFailure, effectiveEvidence },
    config
  );
  const caveats = [
    'Product observations are observational, not a controlled measurement model.',
    'Assisted responses are down-weighted and never count as independent evidence.',
    'Recognition success is not independent production evidence.',
    'Guessing, accidental mistakes and evaluator error remain possible.',
    'A high posterior is not a mastery certificate.'
  ];
  return {
    competencyId,
    prior,
    posterior,
    mean: betaMean(posterior),
    standardDeviation: betaStdDev(posterior),
    observations: observations.filter(x => x.competencyId === competencyId).length,
    effectiveEvidence,
    independentSuccesses,
    recognitionSuccesses,
    assistedSuccesses,
    failures,
    distinctContexts,
    delayedSuccesses,
    recentFailure,
    lastAt,
    status: status.status,
    reasons: status.reasons,
    caveats
  };
}

export function beliefForAll(
  competencyIds: readonly string[],
  observations: readonly BeliefObservation[],
  config: BeliefConfig = DEFAULT_BELIEF_CONFIG
): Record<string, LearnerBelief> {
  return Object.fromEntries(competencyIds.map(id => [id, applyObservation(id, observations, config)]));
}

// --- Bayesian Knowledge Tracing (investigated, bounded baseline) ------------
// Four-parameter BKT is a baseline, not a validated account of learning.
export interface BktParameters {
  priorMastery: number;
  learn: number;
  slip: number;
  guess: number;
}

export const DEFAULT_BKT: BktParameters = { priorMastery: 0.2, learn: 0.15, slip: 0.1, guess: 0.2 };

export function bktPosterior(prior: number, correct: boolean, p: BktParameters = DEFAULT_BKT): number {
  const clamp = (x: number) => Math.max(0.000001, Math.min(0.999999, x));
  const m = clamp(prior);
  const likelihoodCorrect = m * (1 - p.slip) + (1 - m) * p.guess;
  const likelihoodWrong = m * p.slip + (1 - m) * (1 - p.guess);
  const conditioned = correct
    ? (m * (1 - p.slip)) / likelihoodCorrect
    : (m * p.slip) / likelihoodWrong;
  // Learning opportunity after the observation.
  return clamp(conditioned + (1 - conditioned) * p.learn);
}

export function bktSequence(
  outcomes: readonly boolean[],
  p: BktParameters = DEFAULT_BKT
): { mastery: number; trace: number[] } {
  let mastery = p.priorMastery;
  const trace: number[] = [];
  for (const correct of outcomes) {
    mastery = bktPosterior(mastery, correct, p);
    trace.push(mastery);
  }
  return { mastery, trace };
}

// --- Calibration ------------------------------------------------------------
export interface CalibrationResult {
  count: number;
  brier: number;
  logLoss: number;
  bins: { low: number; high: number; count: number; predicted: number; observed: number }[];
  note: string;
}

export function calibration(
  predictions: readonly { probability: number; outcome: boolean }[]
): CalibrationResult {
  const valid = predictions.filter(p => Number.isFinite(p.probability) && p.probability >= 0 && p.probability <= 1);
  if (!valid.length) {
    return { count: 0, brier: 0, logLoss: 0, bins: [], note: 'No calibration observations' };
  }
  let brier = 0;
  let logLoss = 0;
  const bins = Array.from({ length: 5 }, (_, i) => ({
    low: i / 5,
    high: (i + 1) / 5,
    count: 0,
    predicted: 0,
    observed: 0
  }));
  for (const p of valid) {
    const outcome = p.outcome ? 1 : 0;
    const clamped = Math.max(0.0001, Math.min(0.9999, p.probability));
    brier += (p.probability - outcome) ** 2;
    logLoss += -(outcome * Math.log(clamped) + (1 - outcome) * Math.log(1 - clamped));
    const bin = bins[Math.min(4, Math.floor(p.probability * 5))];
    bin.count++;
    bin.predicted += p.probability;
    bin.observed += outcome;
  }
  for (const bin of bins) {
    if (bin.count) {
      bin.predicted /= bin.count;
      bin.observed /= bin.count;
    }
  }
  return {
    count: valid.length,
    brier: brier / valid.length,
    logLoss: logLoss / valid.length,
    bins,
    note: 'Calibration requires held-out predictions; in-sample fit is not evidence of calibration.'
  };
}

// --- Active diagnosis -------------------------------------------------------
export interface DiagnosticOption {
  id: string;
  competencyId: string;
  format: 'recognition' | 'cued-recall' | 'free-production' | 'timed-production' | 'contrast-discrimination';
  expectedSeconds: number;
  pCorrectIfKnown: number;
  pCorrectIfUnknown: number;
  /** 0..1 reliability of the observation (e.g. evaluator confidence). */
  reliability: number;
  assistance?: number;
  limitations?: string[];
}

export interface InformativeSelection {
  option: DiagnosticOption;
  expectedInformationGain: number;
  score: number;
  reason: string;
  limitations: string[];
}

const entropyBinary = (p: number): number => {
  const q = Math.max(0.000001, Math.min(0.999999, p));
  return -(q * Math.log2(q) + (1 - q) * Math.log2(1 - q));
};

/** Mutual information between the observed outcome and latent knowledge. */
export function expectedInformationGain(priorMastery: number, option: DiagnosticOption): number {
  const m = Math.max(0.000001, Math.min(0.999999, priorMastery));
  const assistance = Math.max(0, Math.min(0.8, option.assistance ?? 0));
  const known = Math.max(0.001, Math.min(0.999, option.pCorrectIfKnown));
  const unknown = Math.max(0.001, Math.min(0.999, option.pCorrectIfUnknown + assistance * (1 - option.pCorrectIfUnknown)));
  const pCorrect = m * known + (1 - m) * unknown;
  const conditional = m * entropyBinary(known) + (1 - m) * entropyBinary(unknown);
  const gain = entropyBinary(pCorrect) - conditional;
  return Math.max(0, gain * Math.max(0, Math.min(1, option.reliability)));
}

export function selectInformativeDiagnostic(
  options: readonly DiagnosticOption[],
  belief: Pick<LearnerBelief, 'competencyId' | 'mean' | 'standardDeviation' | 'status'>,
  input: { exclude?: readonly string[]; maxSeconds?: number; requireCompetency?: boolean } = {}
): InformativeSelection | null {
  const exclude = new Set(input.exclude ?? []);
  const scored = options
    .filter(o => !exclude.has(o.id))
    .filter(o => !input.requireCompetency || o.competencyId === belief.competencyId)
    .filter(o => Number.isFinite(o.expectedSeconds) && o.expectedSeconds > 0 && o.expectedSeconds <= (input.maxSeconds ?? Infinity))
    .map(option => {
      const gain = expectedInformationGain(belief.mean, option);
      const score = gain / option.expectedSeconds;
      return {
        option,
        expectedInformationGain: gain,
        score,
        reason: `${option.format} is estimated to reduce uncertainty about ${belief.competencyId}`,
        limitations: [
          'Information gain assumes the option probabilities are roughly calibrated.',
          'A high-gain activity can still be confusing, inaccessible or demotivating.',
          ...(option.limitations ?? [])
        ]
      };
    })
    .sort((a, b) => b.score - a.score || b.expectedInformationGain - a.expectedInformationGain || a.option.id.localeCompare(b.option.id));
  return scored[0] ?? null;
}

/** Product-level insufficiency report used by the vertical-slice adapter. */
export function evidenceSufficiency(belief: LearnerBelief): {
  sufficientForMasteryClaim: boolean;
  sufficientForDiagnosis: boolean;
  missing: string[];
} {
  const missing: string[] = [];
  if (belief.independentSuccesses < 2) missing.push('independent successes');
  if (belief.distinctContexts.length < 2) missing.push('distinct contexts');
  if (belief.delayedSuccesses < 1) missing.push('delayed observation');
  return {
    sufficientForMasteryClaim: missing.length === 0 && !belief.recentFailure,
    sufficientForDiagnosis: belief.effectiveEvidence >= 1.5,
    missing
  };
}
