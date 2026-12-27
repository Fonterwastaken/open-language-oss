// A Misconception Graph represents the learner's evolving internal system as
// competing, testable explanations. Authored error patterns are observations,
// not diagnoses. Every explanation remains a hypothesis with a likelihood.
import type { Exercise, Pack } from '../../language-ir/src/index.js';
import type { EvidenceLevel } from './claims.js';

export const EXPLANATION_KINDS = [
  'systematic-error',
  'incorrect-generalization',
  'incomplete-knowledge',
  'retrieval-failure',
  'accidental-mistake'
] as const;
export type ExplanationKind = (typeof EXPLANATION_KINDS)[number];

export const EXPLANATION_META: Record<
  ExplanationKind,
  { label: string; summary: string; baseRate: number; typicalSignature: string; evidenceLevel: EvidenceLevel }
> = {
  'systematic-error': {
    label: 'Systematic error',
    summary: 'A stable, context-independent substitution or rule application that recurs.',
    baseRate: 0.24,
    typicalSignature: 'Recurs across formats and contexts, including supported recognition.',
    evidenceLevel: 'theory'
  },
  'incorrect-generalization': {
    label: 'Incorrect generalization',
    summary: 'A rule learned too broadly or applied to an exception.',
    baseRate: 0.12,
    typicalSignature: 'Correct on regular exemplars, incorrect on the exception or reverse contrast.',
    evidenceLevel: 'theory'
  },
  'incomplete-knowledge': {
    label: 'Incomplete knowledge',
    summary: 'The relevant form, meaning or mapping has not been acquired.',
    baseRate: 0.24,
    typicalSignature: 'Failure across formats, including recognition with unlimited time.',
    evidenceLevel: 'theory'
  },
  'retrieval-failure': {
    label: 'Retrieval failure',
    summary: 'Knowledge may exist but is not accessible under the current cue or time pressure.',
    baseRate: 0.24,
    typicalSignature: 'Failure in production or timed tasks, success with recognition or a cue.',
    evidenceLevel: 'theory'
  },
  'accidental-mistake': {
    label: 'Accidental mistake',
    summary: 'A slip, typo, misclick or momentary lapse unrelated to stable knowledge.',
    baseRate: 0.16,
    typicalSignature: 'Isolated, inconsistent, often corrected on retry; success on equivalent tasks.',
    evidenceLevel: 'theory'
  }
};

export type ActivityFormat =
  | 'recognition'
  | 'cued-recall'
  | 'free-production'
  | 'timed-production'
  | 'contrast-discrimination'
  | 'metalinguistic-reflection';

/** Heuristic predicted probability of a correct response, by explanation.
 * These are transparent research priors, not calibrated parameters. */
export const PREDICTED_SUCCESS: Record<ActivityFormat, Record<ExplanationKind, number>> = {
  recognition: {
    'systematic-error': 0.35,
    'incorrect-generalization': 0.45,
    'incomplete-knowledge': 0.25,
    'retrieval-failure': 0.75,
    'accidental-mistake': 0.92
  },
  'cued-recall': {
    'systematic-error': 0.3,
    'incorrect-generalization': 0.4,
    'incomplete-knowledge': 0.25,
    'retrieval-failure': 0.68,
    'accidental-mistake': 0.9
  },
  'free-production': {
    'systematic-error': 0.18,
    'incorrect-generalization': 0.3,
    'incomplete-knowledge': 0.2,
    'retrieval-failure': 0.48,
    'accidental-mistake': 0.88
  },
  'timed-production': {
    'systematic-error': 0.16,
    'incorrect-generalization': 0.28,
    'incomplete-knowledge': 0.18,
    'retrieval-failure': 0.32,
    'accidental-mistake': 0.82
  },
  'contrast-discrimination': {
    'systematic-error': 0.25,
    'incorrect-generalization': 0.2,
    'incomplete-knowledge': 0.3,
    'retrieval-failure': 0.6,
    'accidental-mistake': 0.9
  },
  'metalinguistic-reflection': {
    'systematic-error': 0.3,
    'incorrect-generalization': 0.25,
    'incomplete-knowledge': 0.25,
    'retrieval-failure': 0.55,
    'accidental-mistake': 0.85
  }
};

export type MisconceptionNodeKind = 'error-pattern' | 'explanation-hypothesis';

export interface MisconceptionNode {
  id: string;
  kind: MisconceptionNodeKind;
  label: string;
  competencyIds: string[];
  source: 'pack' | 'research-hypothesis';
  evidenceLevel: EvidenceLevel;
  limitations: string[];
}

export interface MisconceptionEdge {
  from: string;
  to: string;
  relation: 'may-explain' | 'competes-with' | 'co-occurs';
  note: string;
}

export interface DiagnosticActivity {
  id: string;
  exerciseId?: string;
  competencyIds: string[];
  format: ActivityFormat;
  expectedSeconds: number;
  predictedSuccess: Record<ExplanationKind, number>;
  statisticalBasis: 'heuristic-prior';
  evidenceLevel: EvidenceLevel;
  limitations: string[];
  seen?: boolean;
}

export interface MisconceptionGraph {
  packId: string;
  nodes: MisconceptionNode[];
  edges: MisconceptionEdge[];
  activities: DiagnosticActivity[];
  notes: string[];
}

export interface ResearchHypothesis {
  id: string;
  label: string;
  kind: ExplanationKind;
  competencyIds: string[];
  relatedErrorPatternIds?: string[];
  rationale: string;
  evidenceLevel: EvidenceLevel;
}

const explanationNodeId = (kind: ExplanationKind) => `explanation:${kind}`;

function formatForExercise(e: Exercise): ActivityFormat {
  if (e.choices) return 'recognition';
  if (e.scenario || e.immersiveCue || e.courseVariant) return 'free-production';
  if (e.type === 'construct') return 'free-production';
  if (e.type === 'recognize') return 'recognition';
  if (e.durationSec <= 5) return 'timed-production';
  return 'cued-recall';
}

const unique = (xs: string[]): string[] => [...new Set(xs)];

/** Build a graph from authored pack metadata. Authored error patterns become
 * observable nodes; explanation nodes are explicit research hypotheses. */
export function buildMisconceptionGraph(
  pack: Pack,
  hypotheses: readonly ResearchHypothesis[] = []
): MisconceptionGraph {
  const errorNodes = new Map<string, MisconceptionNode>();
  const errorEdges: MisconceptionEdge[] = [];
  const seenActivities = new Set<string>();

  for (const e of pack.exercises) {
    for (const p of e.errorPatterns ?? []) {
      const existing = errorNodes.get(p.id);
      const node: MisconceptionNode = existing ?? {
        id: p.id,
        kind: 'error-pattern',
        label: p.feedback ?? p.id,
        competencyIds: [],
        source: 'pack',
        evidenceLevel: 'theory',
        limitations: [
          'An authored error pattern is a hypothesis about a response, not a diagnosis.',
          'Unmatched responses may still be valid or reflect an unknown misconception.'
        ]
      };
      node.competencyIds = unique([...node.competencyIds, ...e.competencyIds]);
      errorNodes.set(p.id, node);
    }
  }

  const explanationNodes: MisconceptionNode[] = EXPLANATION_KINDS.map(kind => ({
    id: explanationNodeId(kind),
    kind: 'explanation-hypothesis',
    label: EXPLANATION_META[kind].label,
    competencyIds: [],
    source: 'research-hypothesis',
    evidenceLevel: EXPLANATION_META[kind].evidenceLevel,
    limitations: [EXPLANATION_META[kind].typicalSignature, 'Competing explanations are not mutually exclusive.']
  }));

  for (const hypothesis of hypotheses) {
    const node: MisconceptionNode = {
      id: hypothesis.id,
      kind: 'explanation-hypothesis',
      label: hypothesis.label,
      competencyIds: hypothesis.competencyIds,
      source: 'research-hypothesis',
      evidenceLevel: hypothesis.evidenceLevel,
      limitations: [hypothesis.rationale, 'Research hypothesis; requires verification.']
    };
    errorNodes.set(node.id, node);
    for (const related of hypothesis.relatedErrorPatternIds ?? []) {
      errorEdges.push({
        from: hypothesis.id,
        to: related,
        relation: 'may-explain',
        note: 'This research hypothesis predicts the authored response pattern.'
      });
    }
  }

  const nodes = [...errorNodes.values(), ...explanationNodes];
  const edges: MisconceptionEdge[] = [...errorEdges];

  for (const errorNode of errorNodes.values()) {
    if (errorNode.kind !== 'error-pattern') continue;
    for (const kind of EXPLANATION_KINDS) {
      edges.push({
        from: explanationNodeId(kind),
        to: errorNode.id,
        relation: 'may-explain',
        note: `${EXPLANATION_META[kind].label} is a candidate explanation for the authored pattern.`
      });
    }
  }
  for (let i = 0; i < EXPLANATION_KINDS.length; i++) {
    for (let j = i + 1; j < EXPLANATION_KINDS.length; j++) {
      edges.push({
        from: explanationNodeId(EXPLANATION_KINDS[i]),
        to: explanationNodeId(EXPLANATION_KINDS[j]),
        relation: 'competes-with',
        note: 'Diagnostic activities should separate these explanations where feasible.'
      });
    }
  }

  const activities: DiagnosticActivity[] = [];
  for (const e of pack.exercises) {
    if (e.partition === 'assessment' || !e.probeFor?.length) continue;
    if (seenActivities.has(e.id)) continue;
    seenActivities.add(e.id);
    const format = formatForExercise(e);
    activities.push({
      id: `activity:${e.id}`,
      exerciseId: e.id,
      competencyIds: e.competencyIds,
      format,
      expectedSeconds: e.durationSec,
      predictedSuccess: { ...PREDICTED_SUCCESS[format] },
      statisticalBasis: 'heuristic-prior',
      evidenceLevel: 'theory',
      limitations: [
        'Predicted probabilities are heuristic priors, not fitted to learner data.',
        'Accessibility and familiarity with the task format can dominate the signal.'
      ],
      seen: false
    });
  }

  return {
    packId: pack.id,
    nodes,
    edges,
    activities,
    notes: [
      'The graph separates observed response patterns from competing explanations.',
      'A learner may have multiple simultaneous misconceptions.',
      'Absence of a matching authored pattern is not evidence of accurate knowledge.',
      'The graph must not be used to label a learner; it ranks testable explanations.'
    ]
  };
}

export interface ExplanationObservation {
  id: string;
  activityId: string;
  at: number;
  correct: boolean;
  assisted?: boolean;
  confidence?: number;
  latencyMs?: number;
  errorPatternIds?: string[];
}

export interface ExplanationPosterior {
  kind: ExplanationKind;
  posterior: number;
  logLikelihood: number;
}

export interface ExplanationInference {
  status: 'insufficient-evidence' | 'ranked-uncertain' | 'distinguishing';
  ranked: ExplanationPosterior[];
  top: ExplanationKind | null;
  effectiveObservations: number;
  priorEntropy: number;
  posteriorEntropy: number;
  informationGained: number;
  limitations: string[];
  notes: string[];
}

const entropy = (probs: readonly number[]): number =>
  -probs.reduce((sum, p) => (p > 0 ? sum + p * Math.log2(p) : sum), 0);

function normalizeLogWeights(logs: number[]): number[] {
  const max = Math.max(...logs);
  const exps = logs.map(l => Math.exp(l - max));
  const total = exps.reduce((a, b) => a + b, 0);
  return exps.map(x => x / total);
}

/** An authored response pattern is weak evidence for a systematic explanation
 * rather than a slip. It does not exclude any explanation; it only shifts the
 * prior. These multipliers are transparent heuristics, not calibrated
 * likelihood ratios, and must be validated against adjudicated cases. */
const ERROR_PATTERN_PRIOR_FACTORS: Record<ExplanationKind, number> = {
  'systematic-error': 1.5,
  'incorrect-generalization': 1.3,
  'incomplete-knowledge': 1.15,
  'retrieval-failure': 1.1,
  'accidental-mistake': 0.6
};

function priorFor(errorPatternIds: readonly string[]): Record<ExplanationKind, number> {
  const base = Object.fromEntries(EXPLANATION_KINDS.map(k => [k, EXPLANATION_META[k].baseRate])) as Record<
    ExplanationKind,
    number
  >;
  const weights = Object.fromEntries(
    EXPLANATION_KINDS.map(k => [
      k,
      base[k] * (errorPatternIds.length ? ERROR_PATTERN_PRIOR_FACTORS[k] : 1)
    ])
  ) as Record<ExplanationKind, number>;
  const total = EXPLANATION_KINDS.reduce((sum, k) => sum + weights[k], 0);
  return Object.fromEntries(
    EXPLANATION_KINDS.map(k => [k, weights[k] / total])
  ) as Record<ExplanationKind, number>;
}

function likelihoodFor(
  predicted: Record<ExplanationKind, number>,
  correct: boolean,
  assistance: number
): Record<ExplanationKind, number> {
  return Object.fromEntries(
    EXPLANATION_KINDS.map(k => {
      const adjusted = Math.max(
        0.01,
        Math.min(0.99, predicted[k] + assistance * (1 - predicted[k]) * 0.4)
      );
      return [k, correct ? adjusted : 1 - adjusted];
    })
  ) as Record<ExplanationKind, number>;
}

/** Infer competing explanations from activity outcomes. One observation can
 * rank hypotheses but can never confirm a misconception. */
export function inferExplanations(
  graph: MisconceptionGraph,
  observations: readonly ExplanationObservation[]
): ExplanationInference {
  const byActivity = new Map(graph.activities.map(a => [a.id, a]));
  let post = priorFor(observations.flatMap(o => o.errorPatternIds ?? []));
  let effectiveObservations = 0;
  let used = 0;
  const priorEntropy = entropy(EXPLANATION_KINDS.map(k => post[k]));
  const sorted = observations.slice().sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  for (const o of sorted) {
    const activity = byActivity.get(o.activityId);
    if (!activity) continue;
    const confidence = Math.max(0, Math.min(1, o.confidence ?? 1));
    if (confidence <= 0) continue;
    const assistance = o.assisted ? 1 : 0;
    const weight = confidence * (o.assisted ? 0.5 : 1);
    if (weight <= 0) continue;
    const likelihood = likelihoodFor(activity.predictedSuccess, o.correct, assistance);
    post = Object.fromEntries(
      EXPLANATION_KINDS.map(k => [k, post[k] * Math.pow(likelihood[k], weight)])
    ) as Record<ExplanationKind, number>;
    const normalizer = EXPLANATION_KINDS.reduce((sum, k) => sum + post[k], 0);
    if (normalizer <= 0) break;
    post = Object.fromEntries(EXPLANATION_KINDS.map(k => [k, post[k] / normalizer])) as Record<
      ExplanationKind,
      number
    >;
    effectiveObservations += weight;
    used++;
  }

  const ranked = EXPLANATION_KINDS.map(kind => ({
    kind,
    posterior: post[kind],
    logLikelihood: Math.log(Math.max(0.000001, post[kind]))
  })).sort((a, b) => b.posterior - a.posterior || a.kind.localeCompare(b.kind));
  const posteriorEntropy = entropy(ranked.map(r => r.posterior));
  const gap = (ranked[0]?.posterior ?? 0) - (ranked[1]?.posterior ?? 0);
  const status: ExplanationInference['status'] =
    used === 0 || effectiveObservations < 1.5
      ? 'insufficient-evidence'
      : (ranked[0]?.posterior ?? 0) >= 0.55 && gap >= 0.1
        ? 'distinguishing'
        : 'ranked-uncertain';

  return {
    status,
    ranked,
    top: status === 'insufficient-evidence' ? null : ranked[0]?.kind ?? null,
    effectiveObservations,
    priorEntropy,
    posteriorEntropy,
    informationGained: Math.max(0, priorEntropy - posteriorEntropy),
    limitations: [
      'Predicted response probabilities are heuristic priors, not calibrated psychometrics.',
      'Explanations may co-occur; a ranked list is not a diagnosis.',
      'The learner may hold an explanation outside this graph.',
      'Assisted observations are down-weighted but still influence the ranking.'
    ],
    notes: [
      'At least two informative observations are required before a distinguishing status.',
      'A close posterior gap is reported as uncertain rather than resolved.'
    ]
  };
}

export interface DiscriminatingSelection {
  activity: DiagnosticActivity;
  expectedInformationGain: number;
  score: number;
  expectedPosterior: { correct: number; incorrect: number };
  reason: string;
  limitations: string[];
}

function posteriorAfter(
  prior: Record<ExplanationKind, number>,
  activity: DiagnosticActivity,
  correct: boolean
): Record<ExplanationKind, number> {
  const likelihood = likelihoodFor(activity.predictedSuccess, correct, 0);
  const unnormalized = Object.fromEntries(
    EXPLANATION_KINDS.map(k => [k, prior[k] * likelihood[k]])
  ) as Record<ExplanationKind, number>;
  const total = EXPLANATION_KINDS.reduce((sum, k) => sum + unnormalized[k], 0);
  return Object.fromEntries(
    EXPLANATION_KINDS.map(k => [k, total > 0 ? unnormalized[k] / total : prior[k]])
  ) as Record<ExplanationKind, number>;
}

/** Expected reduction in explanation entropy per second of learner time. */
export function selectDiscriminatingActivity(
  graph: MisconceptionGraph,
  inference: Pick<ExplanationInference, 'ranked' | 'status' | 'effectiveObservations'>,
  input: { exclude?: readonly string[]; maxSeconds?: number; minGain?: number; competencyIds?: readonly string[] } = {}
): DiscriminatingSelection | null {
  const exclude = new Set(input.exclude ?? []);
  const competencyFilter = input.competencyIds?.length ? new Set(input.competencyIds) : null;
  const prior = Object.fromEntries(inference.ranked.map(r => [r.kind, r.posterior])) as Record<
    ExplanationKind,
    number
  >;
  const priorEntropy = entropy(Object.values(prior));
  const scored: DiscriminatingSelection[] = [];
  for (const activity of graph.activities) {
    if (exclude.has(activity.id) || exclude.has(activity.exerciseId ?? '')) continue;
    if (competencyFilter && !activity.competencyIds.some(id => competencyFilter.has(id))) continue;
    if (!Number.isFinite(activity.expectedSeconds) || activity.expectedSeconds <= 0) continue;
    if (activity.expectedSeconds > (input.maxSeconds ?? Infinity)) continue;
    const pCorrect = EXPLANATION_KINDS.reduce((sum, k) => sum + prior[k] * activity.predictedSuccess[k], 0);
    const afterCorrect = posteriorAfter(prior, activity, true);
    const afterIncorrect = posteriorAfter(prior, activity, false);
    const expectedEntropy =
      pCorrect * entropy(Object.values(afterCorrect)) +
      (1 - pCorrect) * entropy(Object.values(afterIncorrect));
    const expectedInformationGain = Math.max(0, priorEntropy - expectedEntropy);
    scored.push({
      activity,
      expectedInformationGain,
      score: expectedInformationGain / activity.expectedSeconds,
      expectedPosterior: {
        correct: afterCorrect[inference.ranked[0]?.kind ?? EXPLANATION_KINDS[0]],
        incorrect: afterIncorrect[inference.ranked[0]?.kind ?? EXPLANATION_KINDS[0]]
      },
      reason: `${activity.format} is expected to separate the leading explanations about ${activity.competencyIds.join(', ')}`,
      limitations: [
        'Information gain depends on heuristic priors and may not reflect real diagnostic value.',
        'Accessibility, anxiety and task familiarity can reduce the activity’s evidential value.',
        ...activity.limitations
      ]
    });
  }
  scored.sort(
    (a, b) =>
      b.score - a.score ||
      b.expectedInformationGain - a.expectedInformationGain ||
      (a.activity.exerciseId ?? a.activity.id).localeCompare(b.activity.exerciseId ?? b.activity.id)
  );
  const best = scored[0];
  if (!best) return null;
  if (best.expectedInformationGain < (input.minGain ?? 0)) return null;
  if (inference.effectiveObservations < 1.5) {
    best.reason = 'Insufficient evidence to rank explanations; collect a low-cost informative observation first.';
  }
  return best;
}

/** Deterministic summary used in learner-facing research reports. */
export function summarizeMisconceptionGraph(graph: MisconceptionGraph): {
  errorPatterns: number;
  explanations: number;
  diagnosticActivities: number;
  notes: string[];
} {
  return {
    errorPatterns: graph.nodes.filter(n => n.kind === 'error-pattern').length,
    explanations: graph.nodes.filter(n => n.kind === 'explanation-hypothesis').length,
    diagnosticActivities: graph.activities.length,
    notes: graph.notes
  };
}
