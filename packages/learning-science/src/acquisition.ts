// Acquisition is represented as a set of evidenced dimensions, never as a
// universal linear sequence. A learner may show recognition without production,
// production without automaticity, or fluent formulaic speech without
// compositional control. Dependencies below are evidence requirements, not a
// mandated teaching order.
import type { EvidenceLevel } from './claims.js';

export const ACQUISITION_DIMENSIONS = [
  'noticing',
  'declarative-knowledge',
  'controlled-production',
  'independent-production',
  'automaticity',
  'fluency',
  'generalization',
  'transfer'
] as const;
export type AcquisitionDimension = (typeof ACQUISITION_DIMENSIONS)[number];

export interface DimensionMeta {
  label: string;
  requirement: string;
  notImpliedBy: string[];
  evidenceLevel: EvidenceLevel;
}

export const ACQUISITION_DIMENSION_META: Record<AcquisitionDimension, DimensionMeta> = {
  noticing: {
    label: 'Noticing',
    requirement: 'At least one attended exposure or explicit contrast; no correctness claim.',
    notImpliedBy: ['exposure alone', 'time on task', 'scroll depth'],
    evidenceLevel: 'theory'
  },
  'declarative-knowledge': {
    label: 'Declarative knowledge',
    requirement: 'Correct recognition or explicit explanation on at least two items, including one after a delay.',
    notImpliedBy: ['recognition speed', 'repeated exposure', 'a single correct choice'],
    evidenceLevel: 'observational'
  },
  'controlled-production': {
    label: 'Controlled production',
    requirement: 'Correct production with a cue, model, hint or generous time limit.',
    notImpliedBy: ['assisted success', 'recognition', 'copying'],
    evidenceLevel: 'observational'
  },
  'independent-production': {
    label: 'Independent production',
    requirement: 'Two unassisted correct productions in distinct contexts.',
    notImpliedBy: ['one success', 'guided success', 'recognition'],
    evidenceLevel: 'observational'
  },
  automaticity: {
    label: 'Automaticity',
    requirement: 'Stable unassisted accuracy with reduced latency across at least three trials and two contexts.',
    notImpliedBy: ['speed without accuracy', 'a single fast response', 'interface fluency'],
    evidenceLevel: 'observational'
  },
  fluency: {
    label: 'Fluency',
    requirement: 'Spontaneous, coherent communication with appropriate repair; accuracy and communicative success retained.',
    notImpliedBy: ['word-per-minute alone', 'typing speed', 'automaticity in drills'],
    evidenceLevel: 'observational'
  },
  generalization: {
    label: 'Generalization',
    requirement: 'Correct performance on an independent, novel combination or context not used in teaching.',
    notImpliedBy: ['performance on taught exemplars', 'similarity to the prompt', 'hint-supported transfer'],
    evidenceLevel: 'observational'
  },
  transfer: {
    label: 'Transfer',
    requirement: 'Independent success in a delayed, authentic communicative context outside the training task family.',
    notImpliedBy: ['same-day success', 'same-context success', 'simulated dialogue completion'],
    evidenceLevel: 'observational'
  }
};

export interface AcquisitionObservation {
  id: string;
  competencyId: string;
  dimension: AcquisitionDimension;
  at: number;
  correct: boolean;
  assisted: boolean;
  contextId: string;
  novelContext?: boolean;
  delayed?: boolean;
  latencyMs?: number;
  /** Comparable baseline latency for the same task family and context. */
  baselineLatencyMs?: number;
  communicative?: boolean;
  confidence: number;
}

export interface DimensionEvidence {
  dimension: AcquisitionDimension;
  trials: number;
  independentCorrect: number;
  assistedCorrect: number;
  contexts: string[];
  novelContexts: string[];
  delayedSuccesses: number;
  medianLatencyMs: number | null;
  status: 'unobserved' | 'insufficient' | 'emerging' | 'observed';
  missing: string[];
  evidenceLevel: EvidenceLevel;
  note: string;
}

export interface AcquisitionProfile {
  competencyId: string;
  dimensions: Record<AcquisitionDimension, DimensionEvidence>;
  /** Explicitly documents that the engine does not assume a linear route. */
  sequenceAssumption: 'none';
  proposedNextEvidence: AcquisitionDimension[];
  limitations: string[];
}

const median = (xs: number[]): number | null => {
  if (!xs.length) return null;
  const sorted = xs.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

function evaluateDimension(
  dimension: AcquisitionDimension,
  observations: AcquisitionObservation[]
): DimensionEvidence {
  const relevant = observations.filter(o => o.dimension === dimension && o.confidence >= 0.5);
  const independent = relevant.filter(o => o.correct && !o.assisted);
  const assisted = relevant.filter(o => o.correct && o.assisted);
  const contexts = [...new Set(relevant.map(o => o.contextId))];
  const novelContexts = [...new Set(relevant.filter(o => o.novelContext).map(o => o.contextId))];
  const delayedSuccesses = independent.filter(o => o.delayed).length;
  const latencies = independent.map(o => o.latencyMs).filter((x): x is number => Number.isFinite(x) && (x as number) > 0);
  const baselinePairs = independent
    .filter(o => Number.isFinite(o.latencyMs) && (o.latencyMs as number) > 0 && Number.isFinite(o.baselineLatencyMs) && (o.baselineLatencyMs as number) > 0)
    .map(o => (o.latencyMs as number) / (o.baselineLatencyMs as number));
  const latencyMean = latencies.length ? latencies.reduce((a, b) => a + b, 0) / latencies.length : null;
  const latencyCv =
    latencyMean && latencies.length >= 2
      ? Math.sqrt(latencies.reduce((sum, x) => sum + (x - latencyMean) ** 2, 0) / latencies.length) / latencyMean
      : null;
  const missing: string[] = [];
  if (!relevant.length) missing.push('no observation');

  switch (dimension) {
    case 'noticing':
      if (!relevant.length) missing.push('no attended exposure recorded');
      break;
    case 'declarative-knowledge':
      if (relevant.filter(o => o.correct).length < 2) missing.push('fewer than two correct recognition observations');
      if (!relevant.some(o => o.correct && o.delayed)) missing.push('no delayed recognition observation');
      break;
    case 'controlled-production':
      if (!assisted.length) missing.push('no correct assisted production');
      break;
    case 'independent-production':
      if (independent.length < 2) missing.push('fewer than two independent successes');
      if (contexts.length < 2) missing.push('success in fewer than two contexts');
      break;
    case 'automaticity':
      if (independent.length < 3) missing.push('fewer than three independent trials');
      if (contexts.length < 2) missing.push('fewer than two contexts');
      if (latencies.length < 3) missing.push('fewer than three latency observations');
      if (baselinePairs.length < 2) missing.push('no comparable latency baseline');
      if (baselinePairs.length >= 2 && median(baselinePairs) !== null && (median(baselinePairs) as number) >= 0.85) {
        missing.push('latency has not reduced relative to baseline');
      }
      if (latencyCv === null || latencyCv >= 0.35) missing.push('latency is not stable enough');
      break;
    case 'fluency':
      if (!relevant.some(o => o.communicative && o.correct && !o.assisted)) missing.push('no independent communicative success');
      if (!novelContexts.length) missing.push('no novel communicative context');
      break;
    case 'generalization':
      if (!independent.some(o => o.novelContext)) missing.push('no independent novel-context success');
      break;
    case 'transfer':
      if (!independent.some(o => o.novelContext && o.delayed)) missing.push('no delayed novel-context success');
      break;
  }

  const status: DimensionEvidence['status'] = !relevant.length
    ? 'unobserved'
    : missing.length === 0
      ? 'observed'
      : independent.length || assisted.length || relevant.some(o => o.correct)
        ? 'emerging'
        : 'insufficient';

  return {
    dimension,
    trials: relevant.length,
    independentCorrect: independent.length,
    assistedCorrect: assisted.length,
    contexts,
    novelContexts,
    delayedSuccesses,
    medianLatencyMs: median(latencies),
    status,
    missing,
    evidenceLevel: ACQUISITION_DIMENSION_META[dimension].evidenceLevel,
    note: ACQUISITION_DIMENSION_META[dimension].notImpliedBy.join('; ')
  };
}

/** Build an evidence profile without presuming a teaching order. */
export function acquisitionProfile(
  competencyId: string,
  observations: readonly AcquisitionObservation[]
): AcquisitionProfile {
  const own = observations.filter(o => o.competencyId === competencyId);
  const dimensions = Object.fromEntries(
    ACQUISITION_DIMENSIONS.map(d => [d, evaluateDimension(d, own)])
  ) as Record<AcquisitionDimension, DimensionEvidence>;
  const proposedNextEvidence = ACQUISITION_DIMENSIONS.filter(
    d => dimensions[d].status === 'unobserved' || dimensions[d].status === 'insufficient'
  );
  return {
    competencyId,
    dimensions,
    sequenceAssumption: 'none',
    proposedNextEvidence,
    limitations: [
      'Dimensions are evidence states, not a mandated teaching sequence.',
      'A learner may reach any dimension first or never reach a dimension.',
      'Observation categories are product instrumentation, not a validated psychometric model.'
    ]
  };
}

/** A transition is a *proposal* with evidence requirements, not a stage in a
 * universal ladder. Callers may propose competing transitions. */
export interface AcquisitionTransition {
  id: string;
  from: AcquisitionDimension | 'none';
  to: AcquisitionDimension;
  intervention: AcquisitionInterventionKind;
  requiredEvidence: string[];
  evidenceLevel: EvidenceLevel;
  rationale: string;
  contested: true;
}

export type AcquisitionInterventionKind =
  | 'noticing'
  | 'explicit-rule'
  | 'contrastive-feedback'
  | 'input-flood'
  | 'cued-retrieval'
  | 'spaced-retrieval'
  | 'guided-production'
  | 'communicative-task'
  | 'metalinguistic-reflection';

export interface AcquisitionIntervention {
  kind: AcquisitionInterventionKind;
  description: string;
  evidenceLevel: EvidenceLevel;
  possibleBenefit: string;
  possibleHarm: string;
  limitations: string[];
}

export const ACQUISITION_INTERVENTIONS: Record<AcquisitionInterventionKind, AcquisitionIntervention> = {
  noticing: {
    kind: 'noticing',
    description: 'Draw attention to a form or contrast in meaningful input.',
    evidenceLevel: 'theory',
    possibleBenefit: 'Supports initial form-meaning mapping.',
    possibleHarm: 'Can interrupt comprehension if over-used.',
    limitations: ['Noticing is not evidence of retention.']
  },
  'explicit-rule': {
    kind: 'explicit-rule',
    description: 'State a rule or generalization and test it on examples.',
    evidenceLevel: 'observational',
    possibleBenefit: 'May accelerate declarative understanding for some learners.',
    possibleHarm: 'May create brittle knowledge or false confidence.',
    limitations: ['Effects vary by rule complexity, learner, and task.']
  },
  'contrastive-feedback': {
    kind: 'contrastive-feedback',
    description: 'Contrast the learner response with the target and explain the difference.',
    evidenceLevel: 'observational',
    possibleBenefit: 'Can disambiguate competing hypotheses.',
    possibleHarm: 'May be ignored or misread if not contingent.',
    limitations: ['Feedback quality and timing are uncontrolled in product telemetry.']
  },
  'input-flood': {
    kind: 'input-flood',
    description: 'Provide many meaningful examples of a form in context.',
    evidenceLevel: 'theory',
    possibleBenefit: 'Builds distributional evidence without forced production.',
    possibleHarm: 'May not support production without retrieval.',
    limitations: ['Exposure alone does not demonstrate learning.']
  },
  'cued-retrieval': {
    kind: 'cued-retrieval',
    description: 'Prompt retrieval with a partial cue or recognition option.',
    evidenceLevel: 'observational',
    possibleBenefit: 'Supports controlled access when retrieval fails.',
    possibleHarm: 'Can be mistaken for independent knowledge.',
    limitations: ['Assistance must be recorded and excluded from independent evidence.']
  },
  'spaced-retrieval': {
    kind: 'spaced-retrieval',
    description: 'Retrieve after a delay chosen to make recall effortful but possible.',
    evidenceLevel: 'observational',
    possibleBenefit: 'Supports retention and retrieval strength.',
    possibleHarm: 'Poorly chosen intervals can cause failure and demotivation.',
    limitations: ['Optimal spacing is learner- and item-dependent.']
  },
  'guided-production': {
    kind: 'guided-production',
    description: 'Produce with models, tiles, hints or generous time.',
    evidenceLevel: 'observational',
    possibleBenefit: 'Builds controlled production.',
    possibleHarm: 'Can inflate apparent mastery if assistance is not tracked.',
    limitations: ['Controlled production is not independent production.']
  },
  'communicative-task': {
    kind: 'communicative-task',
    description: 'Use language to achieve a meaningful goal with another person.',
    evidenceLevel: 'theory',
    possibleBenefit: 'Supports fluency, repair and pragmatic competence.',
    possibleHarm: 'Demanding; may overwhelm beginners without support.',
    limitations: ['Communicative success requires listener confirmation, not text matching.']
  },
  'metalinguistic-reflection': {
    kind: 'metalinguistic-reflection',
    description: 'Ask the learner to explain or compare a structure.',
    evidenceLevel: 'theory',
    possibleBenefit: 'May support explicit understanding and self-correction.',
    possibleHarm: 'May not transfer to spontaneous use.',
    limitations: ['Reflection can be accurate without procedural skill.']
  }
};

export function proposeTransitions(from: AcquisitionDimension | 'none'): AcquisitionTransition[] {
  // Competing proposals are intentionally shown together. The engine does not
  // choose a "correct" route; a teaching policy may test them.
  const base: AcquisitionTransition[] = [
    {
      id: 'TR-NOTICE-DECL',
      from: 'none',
      to: 'declarative-knowledge',
      intervention: 'explicit-rule',
      requiredEvidence: ['two correct recognition observations', 'one delayed recognition observation'],
      evidenceLevel: 'theory',
      rationale: 'Explicit understanding may scaffold later use for some learners.',
      contested: true
    },
    {
      id: 'TR-INPUT-NOTICE',
      from: 'none',
      to: 'noticing',
      intervention: 'input-flood',
      requiredEvidence: ['attended exposure recorded'],
      evidenceLevel: 'theory',
      rationale: 'Meaning-first exposure may support implicit learning.',
      contested: true
    },
    {
      id: 'TR-CONTROLLED-INDEP',
      from: 'controlled-production',
      to: 'independent-production',
      intervention: 'guided-production',
      requiredEvidence: ['assisted success', 'fading cues', 'two unassisted success opportunities'],
      evidenceLevel: 'observational',
      rationale: 'Proceduralization may reduce reliance on cues.',
      contested: true
    },
    {
      id: 'TR-INDEP-GEN',
      from: 'independent-production',
      to: 'generalization',
      intervention: 'communicative-task',
      requiredEvidence: ['two independent successes', 'one untrained novel combination'],
      evidenceLevel: 'observational',
      rationale: 'Productive use in a new context may indicate recombination.',
      contested: true
    },
    {
      id: 'TR-INDEP-TRANSFER',
      from: 'independent-production',
      to: 'transfer',
      intervention: 'communicative-task',
      requiredEvidence: ['independent novel-context success', 'delayed observation'],
      evidenceLevel: 'observational',
      rationale: 'Delayed authentic use is stronger evidence than immediate practice.',
      contested: true
    }
  ];
  return base.filter(t => t.from === from);
}
