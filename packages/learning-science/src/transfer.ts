// Cross-linguistic transfer is modelled from a declared linguistic repertoire
// and explicit, sourced language-pair features. It is never inferred from
// nationality, ethnicity, accent, name, location or other demographic proxies.
import type { EvidenceLevel } from './claims.js';
import type { ActivityFormat } from './misconceptions.js';

export const TRANSFER_KINDS = [
  'phonological',
  'lexical',
  'morphosyntactic',
  'orthographic',
  'pragmatic',
  'conceptual',
  'discourse'
] as const;
export type TransferKind = (typeof TRANSFER_KINDS)[number];

export type Predicts = 'positive' | 'negative' | 'neutral' | 'unknown';

export interface LanguageProfile {
  tag: string;
  label?: string;
  proficiency: {
    listening: 'none' | 'beginner' | 'intermediate' | 'advanced' | 'native-like' | 'unknown';
    speaking: 'none' | 'beginner' | 'intermediate' | 'advanced' | 'native-like' | 'unknown';
    reading: 'none' | 'beginner' | 'intermediate' | 'advanced' | 'native-like' | 'unknown';
    writing: 'none' | 'beginner' | 'intermediate' | 'advanced' | 'native-like' | 'unknown';
  };
  acquisitionContext: 'instructed' | 'naturalistic' | 'heritage' | 'mixed' | 'unknown';
  script?: string;
  notes?: string;
}

export interface Repertoire {
  id: string;
  label: string;
  languages: LanguageProfile[];
  notes?: string;
}

const REPERTOIRE_KEYS = new Set(['id', 'label', 'languages', 'notes']);
const LANGUAGE_KEYS = new Set([
  'tag',
  'label',
  'proficiency',
  'acquisitionContext',
  'script',
  'notes'
]);
const PROHIBITED_KEYS = new Set([
  'nationality',
  'ethnicity',
  'race',
  'religion',
  'accent',
  'nativeLanguageIs',
  'immigrant',
  'foreigner'
]);

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/** Validate a repertoire and reject demographic inference fields. */
export function validateRepertoire(input: unknown): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, errors: ['Repertoire must be an object'], warnings };
  }
  const r = input as Record<string, unknown>;
  for (const key of Object.keys(r)) {
    if (PROHIBITED_KEYS.has(key)) errors.push(`Demographic field is prohibited for transfer inference: ${key}`);
    else if (!REPERTOIRE_KEYS.has(key)) warnings.push(`Unknown repertoire field: ${key}`);
  }
  if (typeof r.id !== 'string' || !r.id.trim()) errors.push('Repertoire id is required');
  if (typeof r.label !== 'string' || !r.label.trim()) errors.push('Repertoire label is required');
  if (!Array.isArray(r.languages) || r.languages.length === 0) errors.push('At least one language is required');
  if (Array.isArray(r.languages)) {
    const tags = new Set<string>();
    for (const [index, raw] of r.languages.entries()) {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        errors.push(`Language ${index} must be an object`);
        continue;
      }
      const l = raw as Record<string, unknown>;
      for (const key of Object.keys(l)) {
        if (PROHIBITED_KEYS.has(key)) errors.push(`Demographic field is prohibited: languages[${index}].${key}`);
        else if (!LANGUAGE_KEYS.has(key)) warnings.push(`Unknown language field: ${key}`);
      }
      if (typeof l.tag !== 'string' || !l.tag.trim()) errors.push(`Language ${index} needs a BCP-47 tag`);
      else if (tags.has(l.tag)) errors.push(`Duplicate language tag: ${l.tag}`);
      else tags.add(l.tag);
      const p = l.proficiency;
      if (!p || typeof p !== 'object' || Array.isArray(p)) errors.push(`Language ${index} needs proficiency`);
      else {
        const proficiency = p as Record<string, unknown>;
        for (const mode of ['listening', 'speaking', 'reading', 'writing']) {
          if (!['none', 'beginner', 'intermediate', 'advanced', 'native-like', 'unknown'].includes(String(proficiency[mode]))) {
            errors.push(`Invalid ${mode} proficiency for ${String(l.tag)}`);
          }
        }
      }
      if (!['instructed', 'naturalistic', 'heritage', 'mixed', 'unknown'].includes(String(l.acquisitionContext))) {
        errors.push(`Invalid acquisitionContext for ${String(l.tag)}`);
      }
    }
  }
  return { valid: errors.length === 0, errors, warnings };
}

export interface TransferFeature {
  id: string;
  sourceLanguage: string;
  targetLanguage: string;
  kind: TransferKind;
  description: string;
  predicts: Predicts;
  evidenceLevel: EvidenceLevel;
  sources: string[];
  /** A testable prediction, written before looking at learner data. */
  predictedObservation: string;
  testFormat: ActivityFormat;
  limitations: string[];
}

export interface TransferHypothesis {
  id: string;
  featureId: string;
  sourceLanguage: string;
  targetLanguage: string;
  kind: TransferKind;
  direction: 'positive' | 'negative' | 'neutral' | 'unknown';
  statement: string;
  predictedObservation: string;
  testFormat: ActivityFormat;
  evidenceLevel: EvidenceLevel;
  status: 'hypothesis' | 'testable' | 'tested' | 'contested';
  limitations: string[];
}

/** Generate testable hypotheses only for features whose source language is in
 * the declared repertoire. Prioritisation uses proficiency, not stereotypes. */
export function generateTransferHypotheses(
  repertoire: Repertoire,
  features: readonly TransferFeature[],
  targetLanguage: string
): TransferHypothesis[] {
  const validation = validateRepertoire(repertoire);
  if (!validation.valid) throw new Error(`Invalid repertoire: ${validation.errors.join('; ')}`);
  const spoken = new Map(repertoire.languages.map(l => [l.tag, l]));
  return features
    .filter(f => f.targetLanguage === targetLanguage)
    .filter(f => spoken.has(f.sourceLanguage))
    .filter(f => f.evidenceLevel !== 'none')
    .map((f): TransferHypothesis => {
      const language = spoken.get(f.sourceLanguage)!;
      const anySkill = Object.values(language.proficiency).some(
        p => p !== 'none' && p !== 'unknown'
      );
      const status: TransferHypothesis['status'] =
        f.evidenceLevel === 'causal-human' ? 'tested' : anySkill ? 'testable' : 'hypothesis';
      return {
        id: `XFR-${f.id}`,
        featureId: f.id,
        sourceLanguage: f.sourceLanguage,
        targetLanguage: f.targetLanguage,
        kind: f.kind,
        direction: f.predicts,
        statement: `${f.description} (${language.label ?? f.sourceLanguage} -> ${targetLanguage})`,
        predictedObservation: f.predictedObservation,
        testFormat: f.testFormat,
        evidenceLevel: f.evidenceLevel,
        status,
        limitations: [
          ...f.limitations,
          'The hypothesis is about a language pair and a learner’s repertoire, not a group of people.',
          'Individual variation and multilingual interaction may override any pair-level prior.'
        ]
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** A language-pair research program is a bounded contributor assignment. */
export interface LanguagePairProgram {
  id: string;
  sourceLanguage: string;
  targetLanguage: string;
  featureIds: string[];
  researchQuestions: string[];
  contributorRoles: string[];
  requiredEvidence: string[];
  verification: string[];
  status: 'proposed' | 'active' | 'paused';
}

export function validateLanguagePairProgram(
  program: LanguagePairProgram,
  features: readonly TransferFeature[]
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!/^LPP-[A-Z]{2,3}-[A-Z]{2,3}-\d{2}$/.test(program.id)) errors.push('Program ID must look like LPP-EN-ZH-01');
  if (program.sourceLanguage === program.targetLanguage) errors.push('A language-pair program needs two languages');
  if (!program.researchQuestions.length) errors.push('Program needs at least one research question');
  if (!program.contributorRoles.length) errors.push('Program needs contributor roles');
  if (!program.requiredEvidence.length) errors.push('Program needs required evidence');
  if (!program.verification.length) errors.push('Program needs verification requirements');
  const byId = new Map(features.map(f => [f.id, f]));
  for (const id of program.featureIds) {
    const feature = byId.get(id);
    if (!feature) errors.push(`Unknown transfer feature: ${id}`);
    else if (feature.sourceLanguage !== program.sourceLanguage || feature.targetLanguage !== program.targetLanguage) {
      errors.push(`Feature ${id} does not belong to the declared language pair`);
    }
  }
  if (program.status === 'active' && !program.verification.length) {
    errors.push('An active program needs independent verification requirements');
  }
  if (program.status === 'active') warnings.push('Active programs must link every contribution to the experiment registry');
  return { valid: errors.length === 0, errors, warnings };
}

/** A transparent ordering prior for research attention, not a learner model. */
export function researchPriority(
  hypotheses: readonly TransferHypothesis[]
): { id: string; score: number; reason: string }[] {
  return hypotheses
    .map(h => ({
      id: h.id,
      score:
        (h.direction === 'negative' ? 2 : h.direction === 'positive' ? 1 : 0.5) +
        (h.evidenceLevel === 'theory' ? 0.5 : 0) +
        (h.status === 'testable' ? 1 : 0),
      reason: `${h.kind} ${h.direction} transfer hypothesis with ${h.evidenceLevel} evidence`
    }))
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}
