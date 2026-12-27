// Pragmatic competence is evaluated through communicated intention, mutual
// understanding and context-relative appropriateness. Fixed cultural rules and
// group labels are rejected as assessment inputs.
import type { EvidenceLevel } from './claims.js';

export interface PragmaticContext {
  setting: string;
  relationship: 'stranger' | 'acquaintance' | 'friend' | 'family' | 'colleague' | 'service' | 'authority' | 'unknown';
  powerDistance: 'low' | 'equal' | 'high' | 'unknown';
  imposition: 'low' | 'medium' | 'high' | 'unknown';
  formality: 'informal' | 'neutral' | 'formal' | 'unknown';
  channel: 'spoken' | 'written' | 'text' | 'asynchronous' | 'unknown';
  goal: string;
  notes?: string;
}

export interface CommunicativeIntention {
  id: string;
  speechAct: 'request' | 'offer' | 'apology' | 'refusal' | 'greeting' | 'leave-taking' | 'question' | 'repair' | 'other';
  content: string;
  desiredEffect: string;
}

export type RepairMove =
  | 'clarification-request'
  | 'confirmation-check'
  | 'reformulation'
  | 'topic-repair'
  | 'explicit-negotiation'
  | 'abandonment'
  | 'none';

export interface CommunicativeEpisode {
  id: string;
  at: number;
  context: PragmaticContext;
  intention: CommunicativeIntention;
  utterance: string;
  listenerInterpretation: string;
  listenerConfirmed: boolean;
  repairMoves: RepairMove[];
  outcome: 'understood' | 'partially-understood' | 'misunderstood' | 'not-assessed';
  appropriateness: {
    register: number;
    politeness: number;
    discourseManagement: number;
    clarity: number;
  };
  evidenceLevel: EvidenceLevel;
  limitations: string[];
}

export interface CommunicativeEvaluation {
  success: boolean;
  intentionCommunicated: boolean;
  mutualUnderstanding: boolean;
  repairSucceeded: boolean | null;
  appropriateness: { dimension: string; rating: number; note: string }[];
  evidenceLevel: EvidenceLevel;
  warnings: string[];
  notes: string[];
}

const PROHIBITED_RUBRIC_KEYS = new Set(['culture', 'nationality', 'ethnicity', 'race', 'religion', 'nativeSpeakerNorm']);

export interface RubricValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function validatePragmaticRubric(input: unknown): RubricValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, errors: ['Rubric must be an object'], warnings };
  }
  const rubric = input as Record<string, unknown>;
  for (const key of Object.keys(rubric)) {
    if (PROHIBITED_RUBRIC_KEYS.has(key)) errors.push(`Group-based pragmatic rubric is prohibited: ${key}`);
  }
  if (!('contextFactors' in rubric)) errors.push('Rubric must rate context factors, not groups of people');
  const factors = rubric.contextFactors;
  if (!factors || typeof factors !== 'object' || Array.isArray(factors)) {
    errors.push('contextFactors must be an object');
  } else {
    for (const key of ['relationship', 'powerDistance', 'imposition', 'formality', 'channel']) {
      if (!(key in (factors as Record<string, unknown>))) errors.push(`Missing context factor: ${key}`);
    }
  }
  if (!Array.isArray(rubric.dimensions) || !rubric.dimensions.length) {
    errors.push('Rubric needs explicit dimensions');
  }
  warnings.push('Appropriateness judgments require contextual knowledge and may be contested by participants.');
  return { valid: errors.length === 0, errors, warnings };
}

export function evaluateCommunicativeEpisode(episode: CommunicativeEpisode): CommunicativeEvaluation {
  const intention = episode.listenerInterpretation.trim() === episode.intention.content.trim();
  const mutual = episode.listenerConfirmed && intention;
  const success = mutual && episode.outcome === 'understood';
  const repairMoves = episode.repairMoves.filter(m => m !== 'none');
  const repairSucceeded =
    repairMoves.length === 0 ? null : success;
  const dimensions = [
    { dimension: 'register', rating: episode.appropriateness.register, note: 'Fit between form and context, not a fixed cultural rule.' },
    { dimension: 'politeness', rating: episode.appropriateness.politeness, note: 'Context-relative; participant interpretation should be recorded.' },
    { dimension: 'discourse-management', rating: episode.appropriateness.discourseManagement, note: 'Turn-taking, topic development and repair.' },
    { dimension: 'clarity', rating: episode.appropriateness.clarity, note: 'Listener-reported clarity, not grammatical accuracy.' }
  ];
  const warnings: string[] = [];
  if (episode.evidenceLevel === 'simulation') warnings.push('Simulated conversation success is not evidence of real communicative competence.');
  if (!episode.listenerConfirmed) warnings.push('Listener confirmation is missing; intention matching is unverified.');
  if (episode.appropriateness.register < 0 || episode.appropriateness.politeness < 0) {
    warnings.push('Appropriateness ratings must be documented with context.');
  }
  return {
    success,
    intentionCommunicated: intention,
    mutualUnderstanding: mutual,
    repairSucceeded,
    appropriateness: dimensions,
    evidenceLevel: episode.evidenceLevel,
    warnings,
    notes: [
      'Communicative success is not grammar scoring; listener confirmation is required.',
      'Intention matching is conservative and currently falls back to transcript equality when listener coding is absent.',
      'A misunderstanding can be a legitimate learning opportunity; repair is part of competence.',
      'Do not infer appropriateness from a learner’s identity or language background.',
      'Collect participant interpretations where feasible; expert ratings alone can encode bias.'
    ]
  };
}

export interface PragmaticSummary {
  episodes: number;
  understood: number;
  successRate: number | null;
  repairEpisodes: number;
  repairSuccessRate: number | null;
  warnings: string[];
  notes: string[];
}

export function summarizePragmaticCompetence(
  episodes: readonly CommunicativeEpisode[]
): PragmaticSummary {
  const assessed = episodes.filter(e => e.outcome !== 'not-assessed');
  const understood = assessed.filter(e => evaluateCommunicativeEpisode(e).success).length;
  const repairs = assessed.filter(e => e.repairMoves.some(m => m !== 'none'));
  const repaired = repairs.filter(e => evaluateCommunicativeEpisode(e).success).length;
  return {
    episodes: episodes.length,
    understood,
    successRate: assessed.length ? understood / assessed.length : null,
    repairEpisodes: repairs.length,
    repairSuccessRate: repairs.length ? repaired / repairs.length : null,
    warnings: [
      ...(assessed.length < 3 ? ['Fewer than three assessed episodes; do not claim pragmatic competence.'] : []),
      ...(repairs.length === 0 ? ['No repair episodes observed; misunderstanding repair is untested.'] : []),
      ...(episodes.some(e => e.evidenceLevel === 'simulation') ? ['Includes simulation evidence only.'] : [])
    ],
    notes: [
      'Report intention success and appropriateness separately.',
      'Pragmatic norms vary within communities; avoid a single native-speaker standard.',
      'Context, relationship and goal are part of the evidence record.'
    ]
  };
}
