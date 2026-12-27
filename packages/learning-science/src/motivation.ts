// Motivation and habit formation are educational outcomes, not engagement
// metrics to maximise. The design rejects manipulative mechanics and separates
// productive cognitive effort from unnecessary interface friction.
import type { EvidenceLevel } from './claims.js';

export interface MotivationSignals {
  autonomy: number;
  competence: number;
  relatedness: number;
  intrinsicInterest: number;
  personalRelevance: number;
  effort: number;
  friction: number;
  source: 'self-report' | 'behavioural' | 'mixed';
  at: number;
  limitations: string[];
}

const scaleCheck = (value: number) => Number.isFinite(value) && value >= 1 && value <= 7;

export interface MotivationAssessment {
  status: 'insufficient-evidence' | 'mixed' | 'supportive' | 'at-risk';
  averages: Record<'autonomy' | 'competence' | 'relatedness' | 'intrinsicInterest' | 'personalRelevance', number | null>;
  warnings: string[];
  notes: string[];
}

export function assessMotivation(signals: readonly MotivationSignals[]): MotivationAssessment {
  if (!signals.length) {
    return {
      status: 'insufficient-evidence',
      averages: {
        autonomy: null,
        competence: null,
        relatedness: null,
        intrinsicInterest: null,
        personalRelevance: null
      },
      warnings: ['No motivation signal collected.'],
      notes: ['Do not infer motivation from engagement time alone.']
    };
  }
  const valid = signals.filter(
    s =>
      scaleCheck(s.autonomy) &&
      scaleCheck(s.competence) &&
      scaleCheck(s.relatedness) &&
      scaleCheck(s.intrinsicInterest) &&
      scaleCheck(s.personalRelevance)
  );
  const average = (key: keyof MotivationSignals): number | null => {
    const values = valid.map(s => s[key]).filter((x): x is number => typeof x === 'number');
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
  };
  const averages = {
    autonomy: average('autonomy'),
    competence: average('competence'),
    relatedness: average('relatedness'),
    intrinsicInterest: average('intrinsicInterest'),
    personalRelevance: average('personalRelevance')
  };
  const low = Object.entries(averages).filter(([, v]) => v !== null && v < 3.5).map(([k]) => k);
  const status: MotivationAssessment['status'] =
    valid.length < 3 ? 'insufficient-evidence' : low.length >= 3 ? 'at-risk' : low.length ? 'mixed' : 'supportive';
  return {
    status,
    averages,
    warnings: [
      ...(valid.length < 3 ? ['Fewer than three valid self-reports.'] : []),
      ...(low.length ? [`Low self-reported ${low.join(', ')}.`] : []),
      'Self-report, behavioural return and learning outcomes can disagree; report them separately.'
    ],
    notes: [
      'Autonomy, competence and relatedness are investigated, not assumed to be universal mechanisms.',
      'Enjoyment is not the same as learning, and learning can be effortful.',
      'Never use pressure, guilt or fear of loss as a retention strategy.'
    ]
  };
}

export type EngagementMechanic =
  | 'streak'
  | 'leaderboard'
  | 'loss-framed-reminder'
  | 'artificial-scarcity'
  | 'variable-reward'
  | 'autoplay'
  | 'infinite-scroll'
  | 'pay-to-avoid-loss'
  | 'social-comparison'
  | 'guilt-copy'
  | 'timed-pressure'
  | 'optional-reminder'
  | 'goal-setting'
  | 'progress-visualisation'
  | 'social-support'
  | 'choice-of-content';

export interface EngagementFeature {
  mechanic: EngagementMechanic;
  description: string;
  canBeDisabled: boolean;
  evidenceLevel: EvidenceLevel;
  limitations: string[];
}

export interface DesignEvaluation {
  accepted: EngagementFeature[];
  rejected: EngagementFeature[];
  warnings: string[];
  principles: string[];
}

const MANIPULATIVE = new Set<EngagementMechanic>([
  'loss-framed-reminder',
  'artificial-scarcity',
  'variable-reward',
  'autoplay',
  'infinite-scroll',
  'pay-to-avoid-loss',
  'guilt-copy',
  'timed-pressure'
]);

export function evaluateMotivationDesign(features: readonly EngagementFeature[]): DesignEvaluation {
  const accepted: EngagementFeature[] = [];
  const rejected: EngagementFeature[] = [];
  const warnings: string[] = [];
  for (const feature of features) {
    if (MANIPULATIVE.has(feature.mechanic)) {
      rejected.push(feature);
      warnings.push(`${feature.mechanic} is a manipulative engagement pattern and should not be shipped.`);
      continue;
    }
    if (['streak', 'leaderboard', 'social-comparison'].includes(feature.mechanic)) {
      warnings.push(`${feature.mechanic} can support some learners but risks anxiety and comparison; make it optional and non-punitive.`);
    }
    if (!feature.canBeDisabled && ['streak', 'leaderboard', 'social-comparison', 'optional-reminder'].includes(feature.mechanic)) {
      rejected.push(feature);
      warnings.push(`${feature.mechanic} must be disableable.`);
      continue;
    }
    accepted.push(feature);
  }
  return {
    accepted,
    rejected,
    warnings,
    principles: [
      'Support autonomy: defaults are suggestions, not obligations.',
      'Support competence: show meaningful progress, not vanity metrics.',
      'Support relatedness without public ranking by default.',
      'Prefer intrinsic relevance, choice and narrative interest over extrinsic pressure.',
      'Measure voluntary return, not coerced retention.'
    ]
  };
}

export type EffortKind = 'productive-cognitive-effort' | 'interface-friction' | 'unclear';

export interface EffortClassification {
  kind: EffortKind;
  reasons: string[];
  recommendation: string;
}

/** Classify a difficulty signal. Difficulty is not automatically productive. */
export function classifyEffort(input: {
  learnerReportsChallenge: boolean;
  errorsAreConceptual: boolean;
  timeLostToInterface: boolean;
  retriesSucceed: boolean;
  accessibilityBarrier: boolean;
}): EffortClassification {
  const reasons: string[] = [];
  if (input.accessibilityBarrier) {
    reasons.push('Accessibility barrier');
    return {
      kind: 'interface-friction',
      reasons,
      recommendation: 'Remove the barrier; do not present it as desirable difficulty.'
    };
  }
  if (input.timeLostToInterface) {
    reasons.push('Time lost to interface');
    return {
      kind: 'interface-friction',
      reasons,
      recommendation: 'Simplify the interaction before increasing challenge.'
    };
  }
  if (input.learnerReportsChallenge && input.errorsAreConceptual && input.retriesSucceed) {
    reasons.push('Conceptual challenge with productive retry');
    return {
      kind: 'productive-cognitive-effort',
      reasons,
      recommendation: 'Keep the challenge, provide feedback and adequate time.'
    };
  }
  reasons.push('Signal is ambiguous');
  return {
    kind: 'unclear',
    reasons,
    recommendation: 'Ask the learner; do not assume that struggle is beneficial.'
  };
}

export interface CohortObservation {
  learnerId: string;
  startedAt: number;
  sessions: number;
  lastActiveAt: number;
  progressUnits: number;
  voluntaryReturn: boolean;
  coercedReturn?: boolean;
  notes?: string;
}

export interface RetentionSummary {
  learners: number;
  voluntaryReturnRate: number | null;
  coercedReturnRate: number | null;
  medianSessions: number | null;
  continuedProgressRate: number | null;
  warnings: string[];
  notes: string[];
}

const median = (xs: number[]): number | null => {
  if (!xs.length) return null;
  const sorted = xs.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

export function summarizeRetention(cohort: readonly CohortObservation[]): RetentionSummary {
  const learners = cohort.length;
  if (!learners) {
    return {
      learners: 0,
      voluntaryReturnRate: null,
      coercedReturnRate: null,
      medianSessions: null,
      continuedProgressRate: null,
      warnings: ['No cohort data.'],
      notes: ['Do not report engagement as learning.']
    };
  }
  const voluntary = cohort.filter(c => c.voluntaryReturn && !c.coercedReturn).length;
  const coerced = cohort.filter(c => c.coercedReturn).length;
  const continued = cohort.filter(c => c.progressUnits > 0 && c.sessions >= 2).length;
  return {
    learners,
    voluntaryReturnRate: voluntary / learners,
    coercedReturnRate: coerced / learners,
    medianSessions: median(cohort.map(c => c.sessions)),
    continuedProgressRate: continued / learners,
    warnings: [
      ...(coerced > 0 ? ['Some returns were classified as coerced; do not count them as voluntary engagement.'] : []),
      ...(learners < 30 ? ['Small cohort; descriptive only, no causal claim.'] : [])
    ],
    notes: [
      'Voluntary return must be measured with a defined window and consent.',
      'Continued progress requires an independent competence measure, not session count.',
      'Attrition is an outcome and a limitation, not a failure to hide.'
    ]
  };
}
