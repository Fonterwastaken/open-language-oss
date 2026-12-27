// Extended comprehensible input is a first-class learning experience, not a
// reward after micro-exercises. Comprehensibility predictions are transparent
// heuristics with uncertainty; they are not comprehension tests.
import type { EvidenceLevel } from './claims.js';

export const INPUT_KINDS = ['story', 'conversation', 'article', 'audio', 'narrative-world'] as const;
export type InputKind = (typeof INPUT_KINDS)[number];

export interface ExtensiveInput {
  id: string;
  title: string;
  kind: InputKind;
  worldId?: string;
  episode?: number;
  estimatedMinutes: number;
  interestTags: string[];
  discourse: {
    sentenceLength: number;
    clauseDepth: number;
    abstractness: number;
    cohesion: number;
    lexicalDensity: number;
  };
  provenance: { author: string; license: string; reviewStatus: 'draft' | 'reviewed' };
}

export interface CoverageCounts {
  lexicalTokens: number;
  knownLexicalTokens: number;
  /** Omit when constructions were not assessed. */
  constructionUses?: number;
  knownConstructionUses?: number;
  /** Names, loanwords and tokens without an authored unit. */
  unmatchedTokens?: number;
}

export interface ComprehensibilityPrediction {
  score: number;
  low: number;
  high: number;
  lexicalCoverage: number;
  constructionCoverage: number | null;
  method: 'coverage-heuristic';
  evidenceLevel: EvidenceLevel;
  confidence: 'low' | 'moderate';
  limitations: string[];
}

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

const wilson = (successes: number, n: number, z = 1.96): { low: number; high: number } => {
  if (n <= 0) return { low: 0, high: 1 };
  const p = successes / n;
  const denom = 1 + (z * z) / n;
  const center = (p + (z * z) / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / denom;
  return { low: clamp(center - half, 0, 1), high: clamp(center + half, 0, 1) };
};

/** Predict how comprehensible an input is for a learner with a known-unit set.
 * The formula is deliberately simple and inspectable. */
export function predictComprehensibility(counts: CoverageCounts): ComprehensibilityPrediction {
  const lexicalTokens = Math.max(0, Math.floor(counts.lexicalTokens));
  const known = clamp(counts.knownLexicalTokens, 0, lexicalTokens);
  const lexical = lexicalTokens ? known / lexicalTokens : 0;
  const constructionAssessed =
    Number.isFinite(counts.constructionUses) &&
    Number.isFinite(counts.knownConstructionUses) &&
    (counts.constructionUses ?? 0) > 0;
  const construction =
    constructionAssessed && counts.constructionUses
      ? clamp((counts.knownConstructionUses ?? 0) / counts.constructionUses, 0, 1)
      : null;
  const lexInterval = wilson(known, lexicalTokens);
  const unknownPenalty = counts.unmatchedTokens ? Math.min(0.1, (counts.unmatchedTokens / Math.max(1, lexicalTokens)) * 0.4) : 0;
  const score = clamp(0.04 + 0.76 * lexical + (construction === null ? 0 : 0.18 * construction) - unknownPenalty, 0.01, 0.98);
  const constructionUncertainty = construction === null ? 0.08 : 0.03;
  const sampleUncertainty = lexicalTokens ? 0.9 / Math.sqrt(lexicalTokens) : 0.3;
  const spread = Math.min(0.35, (lexInterval.high - lexInterval.low) * 0.55 + constructionUncertainty * 0.5 + sampleUncertainty * 0.08);
  return {
    score,
    low: clamp(score - spread, 0, 1),
    high: clamp(score + spread, 0, 1),
    lexicalCoverage: lexical,
    constructionCoverage: construction,
    method: 'coverage-heuristic',
    evidenceLevel: 'theory',
    confidence: lexicalTokens >= 80 && construction !== null ? 'moderate' : 'low',
    limitations: [
      'Coverage is not comprehension: inference, background knowledge, interest and discourse support matter.',
      'Tokenisation and authoring gaps can bias the denominator.',
      'The score is a planning heuristic and must not be reported as a measured comprehension outcome.',
      'Construction coverage is absent unless separately assessed.'
    ]
  };
}

export interface LearnerInputProfile {
  interests: string[];
  goal: 'everyday' | 'conversation' | 'reading' | 'travel';
  preferredSessionMinutes: number;
  /** The learner may explicitly prefer challenge or comfort; do not infer it. */
  challengePreference: 'supportive' | 'balanced' | 'challenging';
  accessibilityNotes?: string[];
}

export interface RankedInput {
  input: ExtensiveInput;
  prediction: ComprehensibilityPrediction;
  score: number;
  reasons: string[];
  warnings: string[];
}

export interface InputRecommendation {
  selected: RankedInput | null;
  ranked: RankedInput[];
  warnings: string[];
  limitations: string[];
}

/** Rank inputs for a comprehensible-but-engaging target range. This is a
 * planning baseline; the learner can always choose something else. */
export function rankExtensiveInput(
  inputs: readonly ExtensiveInput[],
  coverageById: Readonly<Record<string, CoverageCounts>>,
  profile: LearnerInputProfile
): InputRecommendation {
  const target =
    profile.challengePreference === 'supportive' ? 0.92 : profile.challengePreference === 'challenging' ? 0.78 : 0.86;
  const ranked = inputs
    .map(input => {
      const counts = coverageById[input.id];
      if (!counts) throw new Error(`Missing coverage for input ${input.id}`);
      const prediction = predictComprehensibility(counts);
      const interestHits = input.interestTags.filter(t => profile.interests.includes(t)).length;
      const interest = Math.min(1, interestHits / Math.max(1, profile.interests.length));
      const fit = 1 - Math.min(1, Math.abs(prediction.score - target) / 0.5);
      const recurrence = input.worldId && (input.episode ?? 0) > 1 ? 0.08 : 0;
      const lengthFit =
        input.estimatedMinutes <= Math.max(3, profile.preferredSessionMinutes * 0.8)
          ? 0.08
          : input.estimatedMinutes > profile.preferredSessionMinutes * 1.5
            ? -0.08
            : 0;
      const uncertaintyPenalty = (prediction.high - prediction.low) * 0.25;
      const goalBonus =
        profile.goal === 'reading' && (input.kind === 'story' || input.kind === 'article')
          ? 0.06
          : profile.goal === 'conversation' && input.kind === 'conversation'
            ? 0.06
            : 0;
      const score = fit * 0.62 + interest * 0.16 + recurrence + lengthFit + goalBonus - uncertaintyPenalty;
      const reasons = [
        `Predicted comprehensibility ${(prediction.score * 100).toFixed(0)}% (range ${(prediction.low * 100).toFixed(0)}–${(prediction.high * 100).toFixed(0)}%)`,
        interestHits ? `${interestHits} interest match(es)` : 'No interest tags matched',
        input.worldId && (input.episode ?? 0) > 1 ? 'Continues a familiar narrative world' : ''
      ].filter(Boolean);
      const warnings = [
        ...(prediction.score < 0.6 ? ['Prediction is below the supportive range; preview or scaffold vocabulary.'] : []),
        ...(input.estimatedMinutes > profile.preferredSessionMinutes ? ['Longer than the learner’s preferred session length.'] : []),
        ...(prediction.confidence === 'low' ? ['Low-confidence prediction; do not present it as a certainty.'] : [])
      ];
      return { input, prediction, score, reasons, warnings };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.prediction.score - a.prediction.score ||
        a.input.id.localeCompare(b.input.id)
    );
  return {
    selected: ranked[0] ?? null,
    ranked,
    warnings: ranked.length
      ? []
      : ['No extensive input is available; micro-exercises alone are not a substitute.'],
    limitations: [
      'Predicted comprehensibility is not measured comprehension.',
      'Interest is partly inferred from explicit tags and must remain editable by the learner.',
      'No universal optimal difficulty is assumed; challenge preference is learner-declared.'
    ]
  };
}

export interface InputBalance {
  extensiveInputMinutes: number;
  focusedInstructionMinutes: number;
  retrievalMinutes: number;
  communicativePracticeMinutes: number;
}

/** Report the balance of learning experiences. No ratio is asserted as optimal. */
export function analyzeInputBalance(balance: InputBalance): {
  totalMinutes: number;
  shares: Record<keyof InputBalance, number>;
  warnings: string[];
  notes: string[];
} {
  const total = Object.values(balance).reduce((sum, x) => sum + Math.max(0, x), 0);
  const shares = Object.fromEntries(
    Object.entries(balance).map(([k, v]) => [k, total ? Math.max(0, v) / total : 0])
  ) as Record<keyof InputBalance, number>;
  const warnings: string[] = [];
  if (total === 0) warnings.push('No learning time recorded.');
  if (balance.extensiveInputMinutes === 0) warnings.push('No extended input; language learning is reduced to micro-exercises.');
  if (shares.extensiveInputMinutes > 0 && shares.extensiveInputMinutes < 0.15 && total >= 60) {
    warnings.push('Extended input is a small share of time; comprehension and enjoyment may be under-supported.');
  }
  if (balance.communicativePracticeMinutes === 0 && total >= 60) {
    warnings.push('No communicative practice; accuracy practice alone does not demonstrate communication.');
  }
  if (shares.focusedInstructionMinutes > 0.5) {
    warnings.push('Focused instruction dominates; consider whether it is crowding out meaningful input and use.');
  }
  return {
    totalMinutes: total,
    shares,
    warnings,
    notes: [
      'Shares are descriptive, not a prescription.',
      'No universal optimal balance is known; learner goals and stage matter.',
      'Extended input, focused instruction, retrieval and communication may interact rather than substitute.'
    ]
  };
}

export interface DiscourseComplexity {
  id: string;
  sentenceLength: number;
  clauseDepth: number;
  abstractness: number;
  cohesion: number;
  lexicalDensity: number;
  note: string;
}

export function describeDiscourse(input: ExtensiveInput): DiscourseComplexity {
  return {
    id: input.id,
    ...input.discourse,
    note: 'Discourse features are descriptive; comprehension depends on the learner and supports.'
  };
}

export interface NarrativeWorld {
  id: string;
  title: string;
  recurringCharacters: string[];
  episodeIds: string[];
  continuityNotes: string[];
  interests: string[];
}

export function narrativeWorldContinuity(world: NarrativeWorld): {
  episodes: number;
  continuityRisk: 'low' | 'medium' | 'high';
  notes: string[];
} {
  const episodes = world.episodeIds.length;
  const risk = episodes < 2 ? 'low' : world.continuityNotes.length >= episodes - 1 ? 'low' : episodes <= 4 ? 'medium' : 'high';
  return {
    episodes,
    continuityRisk: risk,
    notes: [
      'Recurring worlds can support motivation and background knowledge.',
      'Continuity must be authored and reviewed; confabulated continuity is a failure mode.',
      'Do not force a single narrative world on learners who prefer variety.'
    ]
  };
}
