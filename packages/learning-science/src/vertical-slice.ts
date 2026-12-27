// Adapter from the existing Language Factory vertical slice (pack + evidence)
// to the scientific contracts. It consumes authored packs and product evidence
// without changing the production policy or claiming causal learning gains.
import type { Pack } from '../../language-ir/src/index.js';
import {
  ACQUISITION_DIMENSIONS,
  acquisitionProfile,
  type AcquisitionDimension,
  type AcquisitionObservation,
  type AcquisitionProfile
} from './acquisition.js';
import {
  applyObservation,
  beliefForAll,
  evidenceSufficiency,
  type BeliefObservation,
  type LearnerBelief
} from './belief.js';
import { usesCausalLanguage, type Claim } from './claims.js';
import {
  buildMisconceptionGraph,
  inferExplanations,
  selectDiscriminatingActivity,
  summarizeMisconceptionGraph,
  type DiscriminatingSelection,
  type ExplanationInference,
  type ExplanationObservation,
  type MisconceptionGraph,
  type ResearchHypothesis
} from './misconceptions.js';

export const DAY_MS = 86_400_000;

export interface SliceObservation {
  id: string;
  exerciseId: string;
  at: number;
  correct: boolean;
  hintsUsed: number;
  durationMs: number;
  confidence?: number;
  errorIds?: string[];
}

export interface SliceReport {
  packId: string;
  packVersion: string;
  observedAt: number;
  observations: number;
  evidenceLevel: 'observational';
  beliefs: Record<string, LearnerBelief>;
  acquisition: Record<string, AcquisitionProfile>;
  misconceptionGraph: {
    summary: ReturnType<typeof summarizeMisconceptionGraph>;
    /** Explanations are inferred per competency; they are never pooled across
     * unrelated targets. */
    explanationsByCompetency: Record<string, ExplanationInference>;
    recommendation: DiscriminatingSelection | null;
    graph: MisconceptionGraph;
  };
  claims: Claim[];
  integrity: {
    causalClaims: boolean;
    masteryFromSingleResponse: boolean;
    asrPronunciationClaims: boolean;
    demographicInference: boolean;
    simulationEvidence: boolean;
    productTelemetryIsObservational: true;
  };
  limitations: string[];
}

export function analyzeLearnerSlice(
  pack: Pack,
  observations: readonly SliceObservation[],
  input: { now?: number; extraHypotheses?: readonly ResearchHypothesis[]; maxDiagnosticSeconds?: number } = {}
): SliceReport {
  const byId = new Map(pack.exercises.map(e => [e.id, e]));
  const valid = observations
    .filter(o => byId.has(o.exerciseId) && Number.isFinite(o.at) && o.at >= 0)
    .slice()
    .sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  const now = input.now ?? (valid.length ? valid[valid.length - 1].at : 0);

  const firstAt = new Map<string, number>();
  const seenContexts = new Map<string, Set<string>>();
  const beliefObservations: BeliefObservation[] = [];
  const acquisitionObservations: AcquisitionObservation[] = [];
  const explanationObservations: Record<string, ExplanationObservation[]> = {};

  for (const o of valid) {
    const e = byId.get(o.exerciseId)!;
    const confidence = Math.max(0, Math.min(1, o.confidence ?? 1));
    const assisted = o.hintsUsed > 0 || !!e.guidedStage;
    const contextId = e.contextId ?? e.id;
    for (const competencyId of e.competencyIds) {
      const first = firstAt.get(competencyId);
      if (first === undefined) firstAt.set(competencyId, o.at);
      const delayed = first !== undefined && o.at - first >= DAY_MS;
      const previousContexts = seenContexts.get(competencyId) ?? new Set<string>();
      const novelContext = previousContexts.size > 0 && !previousContexts.has(contextId);
      beliefObservations.push({
        id: `${o.id}:${competencyId}`,
        competencyId,
        at: o.at,
        correct: o.correct,
        assisted,
        confidence,
        contextId,
        novelContext,
        delayed,
        latencyMs: o.durationMs,
        communicative: !!e.scenario || !!e.immersiveCue,
        evidenceKind: e.choices || e.type === 'recognize'
          ? 'recognition'
          : e.scenario || e.immersiveCue
            ? 'communicative'
            : 'produced'
      });
      if (o.correct) previousContexts.add(contextId);
      seenContexts.set(competencyId, previousContexts);

      const recognition = !!e.choices || e.type === 'recognize';
      const communicative = !!e.scenario || !!e.immersiveCue;
      const base: Omit<AcquisitionObservation, 'dimension'> = {
        id: `${o.id}:${competencyId}`,
        competencyId,
        at: o.at,
        correct: o.correct,
        assisted,
        contextId,
        novelContext,
        delayed,
        latencyMs: o.durationMs,
        communicative,
        confidence
      };
      const dimensions: AcquisitionDimension[] = [
        recognition ? 'declarative-knowledge' : assisted ? 'controlled-production' : 'independent-production'
      ];
      if (!assisted && !recognition) dimensions.push('automaticity');
      if (novelContext) dimensions.push('generalization');
      if (novelContext && delayed) dimensions.push('transfer');
      if (communicative && !assisted) dimensions.push('fluency');
      for (const dimension of dimensions) acquisitionObservations.push({ ...base, dimension });
    }
    if (e.probeFor?.length) {
      const observation: ExplanationObservation = {
        id: o.id,
        activityId: `activity:${e.id}`,
        at: o.at,
        correct: o.correct,
        assisted,
        confidence,
        latencyMs: o.durationMs,
        errorPatternIds: o.errorIds ?? []
      };
      for (const competencyId of e.competencyIds) {
        (explanationObservations[competencyId] ??= []).push(observation);
      }
    }
  }

  const graph = buildMisconceptionGraph(pack, input.extraHypotheses ?? []);
  const explanationsByCompetency = Object.fromEntries(
    Object.entries(explanationObservations)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([competencyId, observations]) => [competencyId, inferExplanations(graph, observations)])
  ) as Record<string, ExplanationInference>;
  const seenActivities = [
    ...new Set(Object.values(explanationObservations).flatMap(rows => rows.map(row => row.activityId)))
  ];
  const recommendations = Object.entries(explanationsByCompetency)
    .filter(([, inference]) => inference.status !== 'distinguishing')
    .map(([competencyId, inference]) =>
      selectDiscriminatingActivity(graph, inference, {
        exclude: seenActivities,
        maxSeconds: input.maxDiagnosticSeconds ?? 120,
        competencyIds: [competencyId]
      })
    )
    .filter((value): value is DiscriminatingSelection => !!value)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.expectedInformationGain - a.expectedInformationGain ||
        (a.activity.exerciseId ?? a.activity.id).localeCompare(b.activity.exerciseId ?? b.activity.id)
    );
  const recommendation = recommendations[0] ?? null;

  const competencyIds = pack.competencies.map(c => c.id);
  const beliefs = beliefForAll(competencyIds, beliefObservations);
  const acquisition = Object.fromEntries(
    competencyIds.map(id => [id, acquisitionProfile(id, acquisitionObservations)])
  );

  const claims: Claim[] = competencyIds.map((id, index) => {
    const belief = beliefs[id];
    const strength = evidenceSufficiency(belief).sufficientForMasteryClaim ? 'provisional' : 'hypothesis';
    const contexts = belief.distinctContexts.length;
    return {
      id: `CLAIM-SLICE-${String(index + 1).padStart(3, '0')}`,
      statement: `For ${id}, the product record contains ${belief.independentSuccesses} independent unassisted success(es) across ${contexts} context(s) and ${belief.delayedSuccesses} delayed success(es).`,
      scope: `Single learner, pack ${pack.id}@${pack.version}, observational product data`,
      evidenceLevel: 'observational',
      claimStrength: strength,
      replications: 0,
      preregistered: false,
      limitations: [
        ...belief.caveats,
        'Observational product data cannot establish that a teaching method caused the outcome.',
        'Selection, assistance and evaluator behaviour are uncontrolled.'
      ]
    };
  });

  const masteryFromSingleResponse = Object.values(beliefs).some(
    belief => belief.independentSuccesses < 2 && (belief.status === 'demonstrated' || belief.status === 'durable')
  );
  const causalClaims = claims.some(claim => usesCausalLanguage(claim.statement));

  return {
    packId: pack.id,
    packVersion: pack.version,
    observedAt: now,
    observations: valid.length,
    evidenceLevel: 'observational',
    beliefs,
    acquisition,
    misconceptionGraph: {
      summary: summarizeMisconceptionGraph(graph),
      explanationsByCompetency,
      recommendation,
      graph
    },
    claims,
    integrity: {
      causalClaims,
      masteryFromSingleResponse,
      asrPronunciationClaims: false,
      demographicInference: false,
      simulationEvidence: false,
      productTelemetryIsObservational: true
    },
    limitations: [
      'This report is a scientific projection of product telemetry, not a research result.',
      'It does not estimate a causal effect of any teaching intervention.',
      'Diagnostic probabilities are transparent priors, not calibrated parameters.',
      'A learner may hold knowledge, strategies or misconceptions not represented in the graph.',
      'Do not use this report to label, rank or gate a learner.',
      'No pronunciation or speech-perception claim is made from typed evidence.',
      'Missing observations are not evidence of missing knowledge.'
    ]
  };
}

export function observationCoverage(pack: Pack, observations: readonly SliceObservation[]): {
  exercises: number;
  observedExercises: number;
  diagnosticExercises: number;
  observedDiagnosticExercises: number;
} {
  const ids = new Set(observations.map(o => o.exerciseId));
  const diagnostics = pack.exercises.filter(e => e.probeFor?.length);
  return {
    exercises: pack.exercises.length,
    observedExercises: pack.exercises.filter(e => ids.has(e.id)).length,
    diagnosticExercises: diagnostics.length,
    observedDiagnosticExercises: diagnostics.filter(e => ids.has(e.id)).length
  };
}

/** Stable ordering helper for reports and tests. */
export function acquisitionDimensions(): readonly AcquisitionDimension[] {
  return ACQUISITION_DIMENSIONS;
}
