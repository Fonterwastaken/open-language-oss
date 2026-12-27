// Reusable form-meaning-function constructions. A construction describes
// linguistic productivity; it is never evidence that a learner generalises.
import type { EvidenceLevel } from '../../learning-science/src/claims.js';

export type ProvenanceStatus = 'draft' | 'reviewed' | 'synthetic' | 'deprecated';
export type ConstructionProductivity = 'fixed' | 'semi-productive' | 'productive' | 'unknown';
export type FrequencyBand = 'unknown' | 'rare' | 'low' | 'medium' | 'high';

export interface Provenance {
  author: string;
  license: string;
  reviewStatus: ProvenanceStatus;
  sources?: string[];
  notes?: string;
  limitations?: string[];
}

export interface ConstructionSlot {
  id: string;
  label: string;
  constraint: string;
  required: boolean;
  examples?: string[];
  limitations?: string[];
}

export interface Construction {
  id: string;
  label: string;
  formTemplate: string;
  meaning: string;
  communicativeFunction: string;
  slots: ConstructionSlot[];
  examples: string[];
  counterexamples: string[];
  register: string[];
  contexts: string[];
  frequency: FrequencyBand;
  productivity: ConstructionProductivity;
  confusableIds: string[];
  pronunciationRequirements: string[];
  competencyIds: string[];
  provenance: Provenance;
  limitations: string[];
}

export interface ConstructionValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const isText = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isTexts = (x: unknown): x is string[] => Array.isArray(x) && x.every(isText);
const PLACEHOLDER = /\{([a-z][a-z0-9_-]*)\}/giu;

export function validateConstruction(input: unknown): ConstructionValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, errors: ['Construction must be an object'], warnings };
  }
  const c = input as Partial<Construction> & Record<string, unknown>;
  if (!isText(c.id) || !/^[A-Z]{2,3}-CXN-[A-Z0-9-]+$/.test(c.id)) errors.push('Construction ID must look like ZH-CXN-GREET-NAME');
  for (const field of ['label', 'formTemplate', 'meaning', 'communicativeFunction'] as const) {
    if (!isText(c[field])) errors.push(`Construction ${String(c.id)}: ${field} is required`);
  }
  if (!Array.isArray(c.slots)) errors.push(`Construction ${String(c.id)}: slots are required`);
  const slotIds = new Set<string>();
  if (Array.isArray(c.slots)) {
    for (const [index, slot] of c.slots.entries()) {
      if (!slot || typeof slot !== 'object') { errors.push(`Construction ${String(c.id)}: slot ${index} is invalid`); continue; }
      if (!isText(slot.id) || !/^[a-z][a-z0-9_-]*$/.test(slot.id)) errors.push(`Construction ${String(c.id)}: invalid slot ID`);
      else if (slotIds.has(slot.id)) errors.push(`Construction ${String(c.id)}: duplicate slot ${slot.id}`);
      else slotIds.add(slot.id);
      if (!isText(slot.label) || !isText(slot.constraint)) errors.push(`Construction ${String(c.id)}: slot ${index} needs label and constraint`);
      if (typeof slot.required !== 'boolean') errors.push(`Construction ${String(c.id)}: slot ${index} needs required`);
      if (slot.examples !== undefined && !isTexts(slot.examples)) errors.push(`Construction ${String(c.id)}: slot ${index} examples must be text`);
    }
  }
  if (!isText(c.formTemplate)) { /* already reported */ } else {
    const placeholders = [...c.formTemplate.matchAll(PLACEHOLDER)].map(m => m[1]!);
    for (const placeholder of placeholders) if (!slotIds.has(placeholder)) errors.push(`Construction ${String(c.id)}: placeholder {${placeholder}} has no slot`);
    for (const slot of c.slots ?? []) if (slot.required && !placeholders.includes(slot.id)) errors.push(`Construction ${String(c.id)}: required slot ${slot.id} is absent from formTemplate`);
    if (!placeholders.length && (c.productivity === 'productive' || c.productivity === 'semi-productive')) {
      warnings.push(`Construction ${String(c.id)} is marked ${String(c.productivity)} but has no slots`);
    }
  }
  if (!isTexts(c.examples) || !c.examples.length) errors.push(`Construction ${String(c.id)}: at least one example is required`);
  if (!isTexts(c.counterexamples)) errors.push(`Construction ${String(c.id)}: counterexamples must be an explicit list`);
  if (!isTexts(c.register)) errors.push(`Construction ${String(c.id)}: register is required`);
  if (!isTexts(c.contexts)) errors.push(`Construction ${String(c.id)}: contexts are required`);
  if (!['unknown', 'rare', 'low', 'medium', 'high'].includes(String(c.frequency))) errors.push(`Construction ${String(c.id)}: invalid frequency band`);
  if (!['fixed', 'semi-productive', 'productive', 'unknown'].includes(String(c.productivity))) errors.push(`Construction ${String(c.id)}: invalid productivity`);
  if (!isTexts(c.confusableIds)) errors.push(`Construction ${String(c.id)}: confusableIds must be a list`);
  if (!isTexts(c.pronunciationRequirements)) errors.push(`Construction ${String(c.id)}: pronunciationRequirements must be a list`);
  if (!isTexts(c.competencyIds) || !c.competencyIds.length) warnings.push(`Construction ${String(c.id)}: no competency mapping; learners cannot be assessed on it yet`);
  if (!isTexts(c.limitations) || !c.limitations.length) errors.push(`Construction ${String(c.id)}: limitations are required`);
  if (!c.provenance || typeof c.provenance !== 'object') errors.push(`Construction ${String(c.id)}: provenance is required`);
  else {
    const p = c.provenance as Partial<Provenance>;
    if (!isText(p.author) || !isText(p.license)) errors.push(`Construction ${String(c.id)}: provenance author and license are required`);
    if (!['draft', 'reviewed', 'synthetic', 'deprecated'].includes(String(p.reviewStatus))) errors.push(`Construction ${String(c.id)}: invalid provenance reviewStatus`);
  }
  if (c.frequency === 'high' && !c.provenance?.sources?.length) warnings.push(`Construction ${String(c.id)}: a high frequency claim needs a corpus source`);
  return { valid: errors.length === 0, errors, warnings };
}

/** Fill a construction template. This demonstrates linguistic productivity;
 * it is not evidence that a human learner can produce or understand the result. */
export function realizeConstruction(
  construction: Construction,
  fills: Readonly<Record<string, string>>
): { text: string; missing: string[]; warnings: string[] } {
  const validation = validateConstruction(construction);
  if (!validation.valid) throw new Error(`Invalid construction: ${validation.errors.join('; ')}`);
  const missing: string[] = [];
  const warnings: string[] = [];
  const text = construction.formTemplate.replace(PLACEHOLDER, (_match, raw: string) => {
    const id = raw.toLowerCase();
    const fill = fills[id];
    if (!isText(fill)) { missing.push(id); return `{${id}}`; }
    const slot = construction.slots.find(s => s.id === id);
    if (slot?.examples?.length && !slot.examples.some(example => example.toLocaleLowerCase() === fill.toLocaleLowerCase())) {
      warnings.push(`Fill for ${id} is outside the authored examples; the constraint is not machine-verified`);
    }
    return fill;
  });
  return {
    text,
    missing,
    warnings: [
      ...warnings,
      'Template realization verifies form slots only; meaning, register and learner generalisation require separate evidence.'
    ]
  };
}

export function summarizeConstructionProductivity(constructions: readonly Construction[]): {
  constructions: number;
  productive: number;
  semiProductive: number;
  withSlots: number;
  withCounterexamples: number;
  withoutCompetency: number;
  notes: string[];
} {
  return {
    constructions: constructions.length,
    productive: constructions.filter(c => c.productivity === 'productive').length,
    semiProductive: constructions.filter(c => c.productivity === 'semi-productive').length,
    withSlots: constructions.filter(c => c.slots.length > 0).length,
    withCounterexamples: constructions.filter(c => c.counterexamples.length > 0).length,
    withoutCompetency: constructions.filter(c => c.competencyIds.length === 0).length,
    notes: [
      'Productivity is a linguistic property, not demonstrated learner composition.',
      'Frequency bands without a corpus source are hypotheses.',
      'Counterexamples are needed to test overgeneralisation.'
    ]
  };
}
