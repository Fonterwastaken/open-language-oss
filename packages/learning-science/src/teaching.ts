// The long-term objective is durable communicative competence gained per unit
// of learner time, subject to goals, wellbeing, accessibility and uncertainty.
// Only reproducible baselines are deployed until causal evidence clears a gate.
import type { EvidenceLevel } from './claims.js';

export interface TeachingObjective {
  /** Primary outcome weight. Must remain dominant. */
  durableCommunicativeCompetence: number;
  immediatePerformance: number;
  enjoyment: number;
  accessibilityPenalty: number;
  wellbeingPenalty: number;
  uncertaintyPenalty: number;
  learnerGoal: 'everyday' | 'conversation' | 'reading' | 'travel';
  accessibilityNeeds: string[];
  notes: string[];
}

export const DEFAULT_TEACHING_OBJECTIVE: TeachingObjective = {
  durableCommunicativeCompetence: 1,
  immediatePerformance: 0.1,
  enjoyment: 0.1,
  accessibilityPenalty: 0.3,
  wellbeingPenalty: 0.5,
  uncertaintyPenalty: 0.4,
  learnerGoal: 'everyday',
  accessibilityNeeds: [],
  notes: [
    'Immediate performance is a weak proxy for learning.',
    'No universal best method is assumed.',
    'Learner goals and consent constrain optimisation.'
  ]
};

export interface TeachingCandidate {
  id: string;
  label: string;
  minutes: number;
  expectedDurableGain: number;
  gainUncertainty: number;
  immediatePerformanceGain: number;
  delayedRetentionEvidence: EvidenceLevel;
  accessibilityCost: number;
  wellbeingRisk: number;
  goalAlignment: number;
  prerequisitesMet: boolean;
  evidenceLevel: EvidenceLevel;
  limitations: string[];
}

export interface ScoredCandidate {
  candidate: TeachingCandidate;
  durableUtility: number;
  score: number;
  reason: string;
  warnings: string[];
}

export function scoreTeachingCandidate(
  candidate: TeachingCandidate,
  objective: TeachingObjective = DEFAULT_TEACHING_OBJECTIVE
): ScoredCandidate {
  const minutes = Math.max(0.25, candidate.minutes);
  const lowerBound = candidate.expectedDurableGain - objective.uncertaintyPenalty * candidate.gainUncertainty;
  const durable = objective.durableCommunicativeCompetence * Math.max(0, lowerBound) / minutes;
  const immediate = objective.immediatePerformance * candidate.immediatePerformanceGain / minutes;
  const enjoyment = objective.enjoyment * Math.max(0, candidate.goalAlignment) / minutes;
  const penalty =
    objective.accessibilityPenalty * candidate.accessibilityCost +
    objective.wellbeingPenalty * candidate.wellbeingRisk;
  const score = durable + immediate + enjoyment - penalty;
  const warnings: string[] = [];
  if (!candidate.prerequisitesMet) warnings.push('Prerequisites are not met; the activity may be inaccessible.');
  if (candidate.delayedRetentionEvidence === 'none' || candidate.delayedRetentionEvidence === 'theory') {
    warnings.push('No delayed retention evidence for this activity.');
  }
  if (candidate.wellbeingRisk >= 0.5) warnings.push('Wellbeing risk is high; do not optimise through it.');
  return {
    candidate,
    durableUtility: durable,
    score,
    reason: `Durable lower-bound gain ${Math.max(0, lowerBound).toFixed(3)} per ${minutes.toFixed(1)} min`,
    warnings: [...warnings, ...candidate.limitations]
  };
}

export type BaselinePolicy =
  | 'random'
  | 'round-robin'
  | 'greedy-immediate'
  | 'greedy-durable-lcb';

/** Deterministic 32-bit PRNG for reproducible baselines. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SelectionResult {
  policy: BaselinePolicy;
  candidate: ScoredCandidate | null;
  considered: number;
  reason: string;
  reproducibleSeed?: number;
  warnings: string[];
}

export function selectTeachingAction(
  candidates: readonly TeachingCandidate[],
  input: {
    policy: BaselinePolicy;
    objective?: TeachingObjective;
    roundRobinIndex?: number;
    seed?: number;
    exclude?: readonly string[];
  }
): SelectionResult {
  const objective = input.objective ?? DEFAULT_TEACHING_OBJECTIVE;
  const exclude = new Set(input.exclude ?? []);
  const pool = candidates
    .filter(c => !exclude.has(c.id))
    .filter(c => Number.isFinite(c.minutes) && c.minutes > 0)
    .filter(c => c.prerequisitesMet);
  const warnings: string[] = [];
  if (!pool.length) {
    return {
      policy: input.policy,
      candidate: null,
      considered: 0,
      reason: 'No eligible candidate',
      warnings: ['No candidate passed prerequisites and validity checks.']
    };
  }
  const scored = pool.map(c => scoreTeachingCandidate(c, objective));
  if (input.policy === 'greedy-immediate') {
    scored.sort(
      (a, b) =>
        b.candidate.immediatePerformanceGain / Math.max(0.25, b.candidate.minutes) -
          a.candidate.immediatePerformanceGain / Math.max(0.25, a.candidate.minutes) ||
        a.candidate.id.localeCompare(b.candidate.id)
    );
    warnings.push('Immediate-performance greedy policy is a research baseline, not a recommended production policy.');
  } else if (input.policy === 'greedy-durable-lcb') {
    scored.sort((a, b) => b.durableUtility - a.durableUtility || a.candidate.id.localeCompare(b.candidate.id));
  } else if (input.policy === 'round-robin') {
    scored.sort((a, b) => a.candidate.id.localeCompare(b.candidate.id));
    const index = ((input.roundRobinIndex ?? 0) % scored.length + scored.length) % scored.length;
    return {
      policy: input.policy,
      candidate: scored[index],
      considered: scored.length,
      reason: 'Deterministic round-robin baseline',
      warnings
    };
  } else {
    const seed = input.seed ?? 1;
    const rng = mulberry32(seed);
    const index = Math.floor(rng() * scored.length);
    return {
      policy: input.policy,
      candidate: scored[index],
      considered: scored.length,
      reason: 'Seeded random baseline',
      reproducibleSeed: seed,
      warnings: [...warnings, 'Random selection is a baseline, not an adaptive policy.']
    };
  }
  return {
    policy: input.policy,
    candidate: scored[0] ?? null,
    considered: scored.length,
    reason: scored[0]?.reason ?? 'No eligible candidate',
    warnings
  };
}

export interface AdaptationGate {
  causalHumanEvidence: boolean;
  preregistered: boolean;
  independentReplications: number;
  delayedRetentionMeasured: boolean;
  independentAssessment: boolean;
  negativeResultsPublished: boolean;
  benchmarkContaminationControlled: boolean;
  assessmentLeakageControlled: boolean;
  wellbeingAndAccessibilityReviewed: boolean;
}

export interface GateDecision {
  deployable: boolean;
  allowedPolicies: BaselinePolicy[];
  blockedReasons: string[];
  notes: string[];
}

/** Complex adaptive optimisation is blocked until evidence clears this gate.
 * Baselines remain available. */
export function deploymentGate(gate: AdaptationGate): GateDecision {
  const blockedReasons: string[] = [];
  if (!gate.causalHumanEvidence) blockedReasons.push('No causal human evidence');
  if (!gate.preregistered) blockedReasons.push('Not preregistered');
  if (gate.independentReplications < 2) blockedReasons.push('Fewer than two independent replications');
  if (!gate.delayedRetentionMeasured) blockedReasons.push('No delayed retention outcome');
  if (!gate.independentAssessment) blockedReasons.push('Assessment is not independent of teaching');
  if (!gate.negativeResultsPublished) blockedReasons.push('Negative results not published');
  if (!gate.benchmarkContaminationControlled) blockedReasons.push('Benchmark contamination not controlled');
  if (!gate.assessmentLeakageControlled) blockedReasons.push('Assessment leakage not controlled');
  if (!gate.wellbeingAndAccessibilityReviewed) blockedReasons.push('Wellbeing and accessibility review missing');
  return {
    deployable: blockedReasons.length === 0,
    allowedPolicies: blockedReasons.length === 0
      ? ['random', 'round-robin', 'greedy-immediate', 'greedy-durable-lcb']
      : ['random', 'round-robin', 'greedy-durable-lcb'],
    blockedReasons,
    notes: [
      'Baselines are always permitted for research and comparison.',
      'A cleared gate permits deployment, not universal superiority.',
      'Re-evaluate the gate when learner population, content or objectives change.'
    ]
  };
}

export interface OutcomeSeparation {
  immediatePerformance: number | null;
  delayedRetention: number | null;
  transfer: number | null;
  selfReportedEnjoyment: number | null;
  primaryOutcome: 'durable-communicative-competence' | 'insufficient';
  warnings: string[];
}

export function separateOutcomes(input: OutcomeSeparation): OutcomeSeparation {
  const warnings: string[] = [];
  if (input.delayedRetention === null) warnings.push('Delayed retention is missing.');
  if (input.transfer === null) warnings.push('Transfer is missing.');
  if (input.immediatePerformance !== null && input.delayedRetention !== null) {
    const gap = input.immediatePerformance - input.delayedRetention;
    if (gap > 0.2) warnings.push(`Immediate performance exceeds delayed retention by ${(gap * 100).toFixed(0)} points.`);
  }
  return {
    ...input,
    primaryOutcome:
      input.delayedRetention !== null && input.transfer !== null
        ? 'durable-communicative-competence'
        : 'insufficient',
    warnings: [
      ...warnings,
      'Report immediate, delayed, transfer and enjoyment outcomes separately.',
      'Do not select a teaching method on immediate exercise performance alone.'
    ]
  };
}
