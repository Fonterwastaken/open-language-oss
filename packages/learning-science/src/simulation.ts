// Reproducible simulation baselines. Simulation evidence is useful for
// debugging a decision rule; it is never evidence about human learning.
import { mulberry32 } from './teaching.js';
import {
  EXPLANATION_KINDS,
  EXPLANATION_META,
  PREDICTED_SUCCESS,
  inferExplanations,
  selectDiscriminatingActivity,
  type ActivityFormat,
  type ExplanationKind,
  type ExplanationObservation,
  type MisconceptionGraph
} from './misconceptions.js';

export const SIMULATION_DISCLAIMER =
  'Simulation only. Synthetic learners, heuristic outcome probabilities and no human participants. Not evidence about human learning.';

const FORMATS: ActivityFormat[] = [
  'recognition',
  'cued-recall',
  'free-production',
  'timed-production',
  'contrast-discrimination',
  'metalinguistic-reflection'
];

function simulationGraph(): MisconceptionGraph {
  const activities = FORMATS.flatMap((format, formatIndex) =>
    [1, 2].map(index => ({
      id: `SIM-${formatIndex}-${index}`,
      competencyIds: ['sim-competency'],
      format,
      expectedSeconds: format === 'recognition' ? 5 : format === 'timed-production' ? 4 : 8,
      predictedSuccess: { ...PREDICTED_SUCCESS[format] },
      statisticalBasis: 'heuristic-prior' as const,
      evidenceLevel: 'theory' as const,
      limitations: ['Synthetic activity; heuristic outcome probabilities.'],
      seen: false
    }))
  );
  return {
    packId: 'simulation',
    nodes: [],
    edges: [],
    activities,
    notes: ['Synthetic diagnostic selection benchmark.']
  };
}

function drawExplanation(rng: () => number): ExplanationKind {
  const r = rng();
  let cumulative = 0;
  for (const kind of EXPLANATION_KINDS) {
    cumulative += EXPLANATION_META[kind].baseRate;
    if (r <= cumulative) return kind;
  }
  return EXPLANATION_KINDS[EXPLANATION_KINDS.length - 1];
}

export interface SimulationInput {
  learners?: number;
  probes?: number;
  seed?: number;
  policies?: readonly ('random' | 'information-gain')[];
}

export interface PolicyResult {
  accuracyAtOneProbe: number;
  accuracyAtMaxProbes: number;
  resolvedRate: number;
  accuracyAmongResolved: number;
  meanPosteriorEntropy: number;
  meanInformationGained: number;
  meanTopPosterior: number;
  confusion: Record<string, Record<string, number>>;
}

export interface SimulationResult {
  simulationOnly: true;
  notEvidenceAboutHumans: true;
  seed: number;
  learners: number;
  probes: number;
  policies: Record<string, PolicyResult>;
  disclaimer: string;
  limitations: string[];
}

const entropy = (probs: readonly number[]): number =>
  -probs.reduce((sum, p) => (p > 0 ? sum + p * Math.log2(p) : sum), 0);

const emptyConfusion = (): Record<string, Record<string, number>> =>
  Object.fromEntries(EXPLANATION_KINDS.map(k => [k, Object.fromEntries(EXPLANATION_KINDS.map(j => [j, 0]))]));

export function simulateDiagnosticSelection(input: SimulationInput = {}): SimulationResult {
  const learners = input.learners ?? 2000;
  const probes = input.probes ?? 5;
  const seed = input.seed ?? 20261227;
  const policies = input.policies ?? (['random', 'information-gain'] as const);
  const graph = simulationGraph();
  const result: Record<string, PolicyResult> = {};

  for (const policy of policies) {
    const rng = mulberry32(seed ^ (policy === 'random' ? 0x9e3779b9 : 0x85ebca6b));
    let oneProbeCorrect = 0;
    let maxProbeCorrect = 0;
    let resolved = 0;
    let resolvedCorrect = 0;
    let entropySum = 0;
    let gainSum = 0;
    let topSum = 0;
    const confusion = emptyConfusion();

    for (let learner = 0; learner < learners; learner++) {
      const truth = drawExplanation(rng);
      const observations: ExplanationObservation[] = [];
      const used = new Set<string>();
      const available = graph.activities.slice();
      for (let step = 0; step < probes; step++) {
        let activity = available.find(a => !used.has(a.id));
        if (policy === 'information-gain') {
          const inference = inferExplanations(graph, observations);
          const selected = selectDiscriminatingActivity(graph, inference, { exclude: [...used] });
          if (selected) activity = selected.activity;
        } else if (available.length) {
          const candidates = available.filter(a => !used.has(a.id));
          activity = candidates[Math.floor(rng() * candidates.length)];
        }
        if (!activity) break;
        used.add(activity.id);
        const p = activity.predictedSuccess[truth];
        const correct = rng() < p;
        observations.push({
          id: `sim-${learner}-${step}`,
          activityId: activity.id,
          at: step * 1000,
          correct,
          assisted: false,
          confidence: 1,
          errorPatternIds: []
        });
        if (step === 0) {
          const first = inferExplanations(graph, observations);
          if (first.top === truth) oneProbeCorrect++;
        }
      }
      const finalInference = inferExplanations(graph, observations);
      if (finalInference.top === truth) maxProbeCorrect++;
      if (finalInference.status !== 'insufficient-evidence') {
        resolved++;
        if (finalInference.top === truth) resolvedCorrect++;
        confusion[truth][finalInference.top ?? 'accidental-mistake']++;
      }
      entropySum += finalInference.posteriorEntropy;
      gainSum += finalInference.informationGained;
      topSum += finalInference.ranked[0]?.posterior ?? 0;
    }

    result[policy] = {
      accuracyAtOneProbe: oneProbeCorrect / learners,
      accuracyAtMaxProbes: maxProbeCorrect / learners,
      resolvedRate: resolved / learners,
      accuracyAmongResolved: resolved ? resolvedCorrect / resolved : 0,
      meanPosteriorEntropy: entropySum / learners,
      meanInformationGained: gainSum / learners,
      meanTopPosterior: topSum / learners,
      confusion
    };
  }

  return {
    simulationOnly: true,
    notEvidenceAboutHumans: true,
    seed,
    learners,
    probes,
    policies: result,
    disclaimer: SIMULATION_DISCLAIMER,
    limitations: [
      'Synthetic learners are generated from the same heuristic probabilities used by the diagnostic model.',
      'The simulation cannot validate the explanation taxonomy or prior probabilities.',
      'No accessibility, motivation, fatigue or learning effects are modelled.',
      'Higher diagnostic accuracy in simulation does not imply better learning in humans.',
      'The benchmark is not preregistered and is not a substitute for a human study.'
    ]
  };
}

export function comparePolicies(result: SimulationResult): {
  policy: string;
  accuracyAtMaxProbes: number;
  resolvedRate: number;
  meanPosteriorEntropy: number;
  deltaVsRandom: number;
}[] {
  const baseline = result.policies.random?.accuracyAtMaxProbes ?? 0;
  return Object.entries(result.policies)
    .map(([policy, value]) => ({
      policy,
      accuracyAtMaxProbes: value.accuracyAtMaxProbes,
      resolvedRate: value.resolvedRate,
      meanPosteriorEntropy: value.meanPosteriorEntropy,
      deltaVsRandom: value.accuracyAtMaxProbes - baseline
    }))
    .sort((a, b) => b.accuracyAtMaxProbes - a.accuracyAtMaxProbes || a.policy.localeCompare(b.policy));
}

export function posteriorEntropyOfExplanations(distribution: readonly number[]): number {
  return entropy(distribution);
}
