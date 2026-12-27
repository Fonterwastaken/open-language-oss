// Fluency and automaticity are separate constructs. Response latency is noisy,
// context-dependent and easily gamed; speed is never optimised at the expense
// of communicative competence.
import type { EvidenceLevel } from './claims.js';

export const FLUENCY_LEVELS = [
  'declarative',
  'controlled-production',
  'independent-production',
  'automatic',
  'fluent',
  'transferable'
] as const;
export type FluencyLevel = (typeof FLUENCY_LEVELS)[number];

export interface FluencyLevelMeta {
  requirement: string;
  notImpliedBy: string[];
  evidenceLevel: EvidenceLevel;
}

export const FLUENCY_LEVEL_META: Record<FluencyLevel, FluencyLevelMeta> = {
  declarative: {
    requirement: 'Can recognise or explain the form; no production requirement.',
    notImpliedBy: ['recognition accuracy', 'explanation quality'],
    evidenceLevel: 'observational'
  },
  'controlled-production': {
    requirement: 'Accurate production with a model, cue or generous time.',
    notImpliedBy: ['hint-supported success', 'copying'],
    evidenceLevel: 'observational'
  },
  'independent-production': {
    requirement: 'Accurate unassisted production across distinct contexts.',
    notImpliedBy: ['one success', 'same-context repetition'],
    evidenceLevel: 'observational'
  },
  automatic: {
    requirement: 'Accurate, low-effort access with stable latency across trials and contexts.',
    notImpliedBy: ['speed alone', 'typing speed', 'familiar prompt wording'],
    evidenceLevel: 'observational'
  },
  fluent: {
    requirement: 'Spontaneous, coherent communication with repair and appropriate register.',
    notImpliedBy: ['words per minute', 'automaticity in drills', 'low latency on single items'],
    evidenceLevel: 'observational'
  },
  transferable: {
    requirement: 'Fluent performance in a delayed, authentic context outside the training setting.',
    notImpliedBy: ['same-session performance', 'simulation completion'],
    evidenceLevel: 'observational'
  }
};

export interface LatencyObservation {
  id: string;
  competencyId: string;
  at: number;
  latencyMs: number;
  correct: boolean;
  assisted: boolean;
  contextId: string;
  /** Optional task-format baseline measured on comparable items. */
  baselineMs?: number;
  /** Self-reported or observer-rated effort, 1..7. */
  effort?: number;
  communicative?: boolean;
}

export interface LatencyEvidence {
  status: 'insufficient' | 'weak' | 'moderate';
  observations: number;
  independentCorrect: number;
  medianLatencyMs: number | null;
  medianBaselineMs: number | null;
  medianRatio: number | null;
  coefficientOfVariation: number | null;
  evidenceLevel: EvidenceLevel;
  permittedStatement: string;
  caveats: string[];
}

const median = (xs: number[]): number | null => {
  if (!xs.length) return null;
  const sorted = xs.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

export function latencyEvidence(observations: readonly LatencyObservation[]): LatencyEvidence {
  const valid = observations.filter(
    o => o.correct && !o.assisted && Number.isFinite(o.latencyMs) && o.latencyMs > 0 && o.latencyMs < 300_000
  );
  const latencies = valid.map(o => o.latencyMs);
  const baselines = valid.map(o => o.baselineMs).filter((x): x is number => Number.isFinite(x) && (x as number) > 0);
  const med = median(latencies);
  const baseline = median(baselines);
  const ratios = valid
    .filter(o => Number.isFinite(o.baselineMs) && (o.baselineMs as number) > 0)
    .map(o => o.latencyMs / (o.baselineMs as number));
  const mean = latencies.length ? latencies.reduce((a, b) => a + b, 0) / latencies.length : null;
  const variance =
    mean === null ? null : latencies.reduce((sum, x) => sum + (x - mean) ** 2, 0) / latencies.length;
  const cv = mean && variance !== null ? Math.sqrt(variance) / mean : null;
  const contexts = new Set(valid.map(o => o.contextId)).size;

  const medianRatio = median(ratios);
  const status: LatencyEvidence['status'] =
    valid.length < 2 || med === null
      ? 'insufficient'
      : valid.length >= 3 &&
          contexts >= 2 &&
          cv !== null &&
          cv < 0.35 &&
          ratios.length >= 2 &&
          medianRatio !== null &&
          medianRatio < 0.85
        ? 'moderate'
        : 'weak';

  const permittedStatement =
    status === 'insufficient'
      ? 'Not enough independent correct responses to say anything about latency.'
      : status === 'weak'
        ? 'Latency is variable or context-limited; it is not evidence of automaticity.'
        : 'Latency is relatively stable and lower than a comparable baseline across at least two contexts, which is compatible with (but not proof of) automaticity.';

  return {
    status,
    observations: valid.length,
    independentCorrect: valid.length,
    medianLatencyMs: med,
    medianBaselineMs: baseline,
    medianRatio,
    coefficientOfVariation: cv,
    evidenceLevel: 'observational',
    permittedStatement,
    caveats: [
      'Latency depends on device, input method, item difficulty, accessibility and fatigue.',
      'Faster is not better unless accuracy and communicative success are retained.',
      'A single fast response is never evidence of automaticity.',
      'Baseline-relative ratios are more interpretable than absolute milliseconds.'
    ]
  };
}

export interface FluencyProfile {
  competencyId: string;
  accuracy: number | null;
  independentCommunicativeSuccesses: number;
  repairSequences: number;
  latency: LatencyEvidence | null;
  level: FluencyLevel | 'insufficient-evidence';
  reasons: string[];
  warnings: string[];
}

export function summarizeFluency(
  competencyId: string,
  input: {
    attempts: number;
    correct: number;
    independentCommunicativeSuccesses: number;
    repairSequences: number;
    contexts: number;
    delayed?: boolean;
    latency?: LatencyEvidence;
  }
): FluencyProfile {
  const accuracy = input.attempts ? input.correct / input.attempts : null;
  const warnings: string[] = [];
  const reasons: string[] = [];
  if (accuracy !== null && accuracy < 0.7) warnings.push('Accuracy is too low to interpret speed as fluency.');
  if (input.independentCommunicativeSuccesses < 1) reasons.push('No independent communicative success observed');
  if (input.contexts < 2) reasons.push('Fewer than two contexts');
  if (input.latency?.status === 'insufficient') reasons.push('Latency evidence insufficient');
  if (input.repairSequences < 1) reasons.push('No observed negotiation or repair');

  let level: FluencyProfile['level'] = 'insufficient-evidence';
  if (input.independentCommunicativeSuccesses >= 2 && input.contexts >= 2 && accuracy !== null && accuracy >= 0.75) {
    if (input.delayed) level = 'transferable';
    else if (input.repairSequences >= 1 && input.latency?.status === 'moderate') level = 'fluent';
    else level = 'independent-production';
  } else if (input.correct >= 2 && input.contexts >= 2 && accuracy !== null && accuracy >= 0.7 && input.latency?.status === 'moderate') {
    // Automaticity is only proposed with repeated, context-varied, accurate
    // performance and stable latency. It does not imply communicative fluency.
    level = 'automatic';
  } else if (input.correct > 0 && accuracy !== null && accuracy >= 0.5) {
    level = 'controlled-production';
  } else if (input.attempts > 0) {
    level = 'declarative';
  }

  return {
    competencyId,
    accuracy,
    independentCommunicativeSuccesses: input.independentCommunicativeSuccesses,
    repairSequences: input.repairSequences,
    latency: input.latency ?? null,
    level,
    reasons,
    warnings: [
      ...warnings,
      'Levels are evidence descriptions, not a universal developmental ladder.',
      'Do not rank learners or gate content on latency alone.'
    ]
  };
}

export interface SpeedGuardInput {
  targetMs: number;
  accuracy: number;
  communicativeSuccess: number | null;
  accessibilityNotes?: string[];
  learnerGoal?: 'accuracy' | 'fluency' | 'wellbeing';
}

/** Refuse a speed objective that is not paired with accuracy and communicative
 * competence. This is a design guard, not a learning model. */
export function speedOptimizationGuard(input: SpeedGuardInput): {
  allowed: boolean;
  reasons: string[];
  recommendations: string[];
} {
  const reasons: string[] = [];
  if (input.accuracy < 0.8) reasons.push('Accuracy is below 0.8; speed practice would risk fossilising errors.');
  if (input.communicativeSuccess === null) reasons.push('Communicative success has not been assessed.');
  else if (input.communicativeSuccess < 0.7) reasons.push('Communicative success is low; speed is not the binding constraint.');
  if (input.targetMs <= 0) reasons.push('A non-positive latency target is invalid.');
  if (input.accessibilityNotes?.length) reasons.push('Accessibility notes must be reviewed before imposing a latency target.');
  return {
    allowed: reasons.length === 0,
    reasons,
    recommendations: [
      'Optimise communicative success first; treat latency as a secondary, optional signal.',
      'Offer untimed alternatives and never punish slow but accurate responses.',
      'Report latency distributions with context and individual variation, not only means.'
    ]
  };
}

export function separateImmediateAndDelayed(input: {
  immediatePerformance: number | null;
  delayedRetention: number | null;
  delayedAssessmentIndependent: boolean;
}): {
  primaryOutcome: 'delayed-retention' | 'insufficient';
  warnings: string[];
} {
  const warnings: string[] = [];
  if (input.delayedRetention === null) warnings.push('No delayed retention measurement; immediate performance is not a durable learning outcome.');
  if (!input.delayedAssessmentIndependent) warnings.push('Delayed assessment is not independent of the teaching task.');
  if (input.immediatePerformance !== null && input.delayedRetention !== null && input.immediatePerformance - input.delayedRetention > 0.2) {
    warnings.push('Immediate performance substantially exceeds delayed retention; do not report the immediate gain as learning.');
  }
  return {
    primaryOutcome: input.delayedRetention === null || !input.delayedAssessmentIndependent ? 'insufficient' : 'delayed-retention',
    warnings
  };
}
