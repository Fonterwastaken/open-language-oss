// The Language Graph describes linguistic knowledge, separately from the
// Competency Graph (what humans can demonstrate) and the Personal Knowledge
// Graph (what a learner has shown). It does not privilege English categories:
// every concept, sense and construction is language-scoped or explicitly shared.
import type { EvidenceLevel } from '../../learning-science/src/claims.js';
import { validateConstruction, type Construction, type Provenance } from './construction.js';

export type NodeKind = 'concept' | 'sense' | 'unit' | 'construction';
export type ConceptScope = 'shared' | 'language-specific';
export type UnitKind = 'word' | 'morpheme' | 'character' | 'multiword' | 'phrase';
export type MappingRelation = 'realizes' | 'expresses' | 'evokes' | 'partially-equivalent' | 'contrasts-with' | 'requires';
export type MappingConfidence = 'hypothesis' | 'documented' | 'contested';

export interface ExternalIdentifier {
  scheme: 'UniversalDependencies' | 'FrameNet' | 'WordNet' | 'Concepticon' | 'Wikidata' | 'OntoLex-Lemon' | 'other';
  id: string;
  status: 'verified' | 'unverified' | 'deprecated';
  note?: string;
}

export interface SemanticConcept {
  id: string;
  label: string;
  definition: string;
  scope: ConceptScope;
  language?: string;
  frameIds?: string[];
  externalIds?: ExternalIdentifier[];
  limitations: string[];
}

export interface PronunciationRecord {
  transcription: string;
  segments?: string[];
  tones?: string[];
  prosody?: string[];
  notes?: string[];
}

export interface LexicalUnit {
  id: string;
  language: string;
  form: string;
  transliteration?: string;
  script: string;
  kind: UnitKind;
  senseIds: string[];
  constructionIds?: string[];
  pronunciation?: PronunciationRecord;
  provenance: Provenance;
  limitations?: string[];
}

export interface LexicalSense {
  id: string;
  unitId: string;
  conceptIds: string[];
  definition: string;
  register: string[];
  contexts: string[];
  polysemyIndex: number;
  evidenceLevel: EvidenceLevel;
  limitations: string[];
}

export interface GraphMapping {
  id: string;
  from: { kind: NodeKind; id: string };
  to: { kind: NodeKind; id: string };
  relation: MappingRelation;
  confidence: MappingConfidence;
  evidenceLevel: EvidenceLevel;
  provenance: Provenance;
  limitations: string[];
}

export interface LanguageGraph {
  schemaVersion: 1;
  id: string;
  targetLanguage: string;
  teachingLocale: string;
  title: string;
  concepts: SemanticConcept[];
  units: LexicalUnit[];
  senses: LexicalSense[];
  constructions: Construction[];
  mappings: GraphMapping[];
  provenance: Provenance;
  limitations: string[];
}

export interface GraphValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface GraphGap {
  id: string;
  kind:
    | 'unrealized-concept'
    | 'unit-without-sense'
    | 'sense-without-concept'
    | 'construction-without-competency'
    | 'construction-without-counterexample'
    | 'unit-without-pronunciation'
    | 'mapping-without-evidence'
    | 'unverified-external-id';
  nodeIds: string[];
  description: string;
  severity: 'blocker' | 'high' | 'medium' | 'low';
  suggestedCapability: string;
}

const isText = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isTexts = (x: unknown): x is string[] => Array.isArray(x) && x.every(isText);

export function validateLanguageGraph(input: unknown): GraphValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { valid: false, errors: ['Language graph must be an object'], warnings };
  const g = input as Partial<LanguageGraph> & Record<string, unknown>;
  if (g.schemaVersion !== 1) errors.push('Unsupported language graph schemaVersion');
  if (!isText(g.id) || !/^GRAPH-[A-Z0-9-]+$/.test(g.id)) errors.push('Language graph ID must look like GRAPH-ZH-01');
  for (const key of ['targetLanguage', 'teachingLocale', 'title'] as const) if (!isText(g[key])) errors.push(`Language graph: ${key} is required`);
  for (const key of ['targetLanguage', 'teachingLocale'] as const) {
    if (isText(g[key])) { try { new Intl.Locale(g[key]); } catch { errors.push(`Language graph: invalid locale ${g[key]}`); } }
  }
  if (!g.provenance || typeof g.provenance !== 'object') errors.push('Language graph: provenance is required');
  else if (!isText(g.provenance.author) || !isText(g.provenance.license)) errors.push('Language graph: provenance author/license are required');
  if (!isTexts(g.limitations) || !g.limitations.length) errors.push('Language graph: limitations are required');

  const arrays: [string, unknown[] | undefined][] = [
    ['concepts', g.concepts], ['units', g.units], ['senses', g.senses], ['constructions', g.constructions], ['mappings', g.mappings]
  ];
  const ids = new Set<string>();
  for (const [name, values] of arrays) {
    if (!Array.isArray(values)) { errors.push(`Language graph: ${name} must be an array`); continue; }
    for (const [index, value] of values.entries()) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) { errors.push(`Language graph: ${name}[${index}] must be an object`); continue; }
      const id = (value as { id?: unknown }).id;
      if (!isText(id)) errors.push(`Language graph: ${name}[${index}] needs an ID`);
      else if (ids.has(id)) errors.push(`Language graph: duplicate global node ID ${id}`);
      else ids.add(id);
    }
  }

  const concepts = new Map((g.concepts ?? []).map(c => [c.id, c]));
  const units = new Map((g.units ?? []).map(u => [u.id, u]));
  const senses = new Map((g.senses ?? []).map(s => [s.id, s]));
  const constructions = new Map((g.constructions ?? []).map(c => [c.id, c]));

  for (const concept of g.concepts ?? []) {
    if (!isText(concept.id) || !/^CONCEPT-[A-Z0-9-]+$/.test(concept.id)) errors.push(`Concept ${String(concept.id)}: invalid ID`);
    if (!isText(concept.label) || !isText(concept.definition)) errors.push(`Concept ${String(concept.id)}: label and definition are required`);
    if (!['shared', 'language-specific'].includes(String(concept.scope))) errors.push(`Concept ${String(concept.id)}: scope must be shared or language-specific`);
    if (concept.scope === 'language-specific' && !isText(concept.language)) errors.push(`Concept ${String(concept.id)}: language-specific concepts need a language tag`);
    if (!isTexts(concept.limitations) || !concept.limitations.length) warnings.push(`Concept ${String(concept.id)}: no limitations recorded`);
    for (const external of concept.externalIds ?? []) {
      if (!isText(external.scheme) || !isText(external.id)) errors.push(`Concept ${String(concept.id)}: external IDs need scheme and id`);
      if (external.status === 'unverified') warnings.push(`Concept ${String(concept.id)}: external ID ${external.scheme}:${external.id} is unverified`);
    }
  }

  for (const unit of g.units ?? []) {
    if (!isText(unit.id) || !/^[A-Z]{2,3}-(LEX|MOR|CHR|MWE)-[A-Z0-9-]+$/.test(unit.id)) errors.push(`Unit ${String(unit.id)}: invalid ID`);
    if (!isText(unit.language) || !isText(unit.form) || !isText(unit.script)) errors.push(`Unit ${String(unit.id)}: language, form and script are required`);
    if (!['word', 'morpheme', 'character', 'multiword', 'phrase'].includes(String(unit.kind))) errors.push(`Unit ${String(unit.id)}: invalid kind`);
    if (!isTexts(unit.senseIds) || !unit.senseIds.length) errors.push(`Unit ${String(unit.id)}: at least one sense is required`);
    for (const senseId of unit.senseIds ?? []) if (!senses.has(senseId)) errors.push(`Unit ${String(unit.id)}: unknown sense ${senseId}`);
    for (const constructionId of unit.constructionIds ?? []) if (!constructions.has(constructionId)) errors.push(`Unit ${String(unit.id)}: unknown construction ${constructionId}`);
    if (!unit.provenance || !isText(unit.provenance.author) || !isText(unit.provenance.license)) errors.push(`Unit ${String(unit.id)}: provenance is required`);
    if (!unit.pronunciation) warnings.push(`Unit ${String(unit.id)}: no pronunciation record`);
    if (unit.script !== 'Latn' && !isText(unit.transliteration)) warnings.push(`Unit ${String(unit.id)}: non-Latin script has no transliteration`);
  }

  for (const sense of g.senses ?? []) {
    if (!isText(sense.id) || !/^[A-Z]{2,3}-SENSE-[A-Z0-9-]+$/.test(sense.id)) errors.push(`Sense ${String(sense.id)}: invalid ID`);
    if (!units.has(sense.unitId)) errors.push(`Sense ${String(sense.id)}: unknown unit ${String(sense.unitId)}`);
    if (!isTexts(sense.conceptIds) || !sense.conceptIds.length) errors.push(`Sense ${String(sense.id)}: at least one concept is required`);
    for (const conceptId of sense.conceptIds ?? []) if (!concepts.has(conceptId)) errors.push(`Sense ${String(sense.id)}: unknown concept ${conceptId}`);
    if (!isText(sense.definition)) errors.push(`Sense ${String(sense.id)}: definition is required`);
    if (!isTexts(sense.register) || !isTexts(sense.contexts)) errors.push(`Sense ${String(sense.id)}: register and contexts are required`);
    if (!Number.isInteger(sense.polysemyIndex) || sense.polysemyIndex < 0) errors.push(`Sense ${String(sense.id)}: polysemyIndex must be a non-negative integer`);
    if (!['none', 'theory', 'simulation', 'observational', 'causal-human'].includes(String(sense.evidenceLevel))) errors.push(`Sense ${String(sense.id)}: invalid evidence level`);
    if (!isTexts(sense.limitations) || !sense.limitations.length) warnings.push(`Sense ${String(sense.id)}: no limitations recorded`);
  }

  for (const construction of g.constructions ?? []) {
    const validation = validateConstruction(construction);
    errors.push(...validation.errors);
    warnings.push(...validation.warnings);
    for (const confusable of construction.confusableIds ?? []) if (!constructions.has(confusable)) errors.push(`Construction ${String(construction.id)}: unknown confusable ${confusable}`);
  }

  for (const mapping of g.mappings ?? []) {
    if (!isText(mapping.id) || !/^MAP-[A-Z0-9-]+$/.test(mapping.id)) errors.push(`Mapping ${String(mapping.id)}: invalid ID`);
    const resolve = (ref: { kind: NodeKind; id: string } | undefined) => {
      if (!ref) return false;
      return ref.kind === 'concept' ? concepts.has(ref.id) : ref.kind === 'unit' ? units.has(ref.id) : ref.kind === 'sense' ? senses.has(ref.id) : constructions.has(ref.id);
    };
    if (!resolve(mapping.from) || !resolve(mapping.to)) errors.push(`Mapping ${String(mapping.id)}: unresolved endpoint`);
    if (!['realizes', 'expresses', 'evokes', 'partially-equivalent', 'contrasts-with', 'requires'].includes(String(mapping.relation))) errors.push(`Mapping ${String(mapping.id)}: invalid relation`);
    if (!['hypothesis', 'documented', 'contested'].includes(String(mapping.confidence))) errors.push(`Mapping ${String(mapping.id)}: invalid confidence`);
    if (mapping.confidence !== 'documented' && !isTexts(mapping.limitations)) warnings.push(`Mapping ${String(mapping.id)}: non-documented mapping needs limitations`);
    if (mapping.evidenceLevel === 'none') warnings.push(`Mapping ${String(mapping.id)}: no evidence level beyond none`);
  }

  if (!Array.isArray(g.constructions) || !g.constructions.length) warnings.push('Language graph has no constructions');
  if (!Array.isArray(g.mappings) || !g.mappings.length) warnings.push('Language graph has no cross-node mappings');
  return { valid: errors.length === 0, errors, warnings };
}

export function nodeIds(graph: LanguageGraph): Set<string> {
  return new Set([...graph.concepts, ...graph.units, ...graph.senses, ...graph.constructions].map(n => n.id));
}

export function graphCoverage(graph: LanguageGraph): {
  concepts: number;
  realizedConcepts: number;
  units: number;
  unitsWithSenses: number;
  constructions: number;
  constructionsWithCompetency: number;
  constructionsWithCounterexamples: number;
  mappings: number;
  transliteratedUnits: number;
  pronunciationRecords: number;
} {
  const realized = new Set(graph.senses.flatMap(s => s.conceptIds));
  return {
    concepts: graph.concepts.length,
    realizedConcepts: graph.concepts.filter(c => realized.has(c.id)).length,
    units: graph.units.length,
    unitsWithSenses: graph.units.filter(u => u.senseIds.length > 0).length,
    constructions: graph.constructions.length,
    constructionsWithCompetency: graph.constructions.filter(c => c.competencyIds.length > 0).length,
    constructionsWithCounterexamples: graph.constructions.filter(c => c.counterexamples.length > 0).length,
    mappings: graph.mappings.length,
    transliteratedUnits: graph.units.filter(u => !!u.transliteration).length,
    pronunciationRecords: graph.units.filter(u => !!u.pronunciation).length
  };
}

/** Detect structural gaps without pretending that a gap is a research finding. */
export function graphGaps(graph: LanguageGraph): GraphGap[] {
  const gaps: GraphGap[] = [];
  const realized = new Set(graph.senses.flatMap(s => s.conceptIds));
  for (const concept of graph.concepts) if (!realized.has(concept.id)) {
    gaps.push({ id: `GAP-UNREALIZED-${concept.id}`, kind: 'unrealized-concept', nodeIds: [concept.id], description: `Concept ${concept.id} has no lexical sense realization`, severity: 'high', suggestedCapability: 'semantic modeling and lexical research' });
  }
  for (const unit of graph.units) if (!unit.senseIds.length) {
    gaps.push({ id: `GAP-NOSENSE-${unit.id}`, kind: 'unit-without-sense', nodeIds: [unit.id], description: `Unit ${unit.id} has no sense`, severity: 'blocker', suggestedCapability: 'lexical semantics' });
  }
  for (const sense of graph.senses) if (!sense.conceptIds.length) {
    gaps.push({ id: `GAP-NOCONCEPT-${sense.id}`, kind: 'sense-without-concept', nodeIds: [sense.id], description: `Sense ${sense.id} is not linked to a concept`, severity: 'high', suggestedCapability: 'semantic modeling' });
  }
  for (const construction of graph.constructions) {
    if (!construction.competencyIds.length) gaps.push({ id: `GAP-NOCOMP-${construction.id}`, kind: 'construction-without-competency', nodeIds: [construction.id], description: `Construction ${construction.id} has no competency mapping`, severity: 'high', suggestedCapability: 'competency design' });
    if (!construction.counterexamples.length) gaps.push({ id: `GAP-NOCOUNTER-${construction.id}`, kind: 'construction-without-counterexample', nodeIds: [construction.id], description: `Construction ${construction.id} has no counterexample`, severity: 'medium', suggestedCapability: 'linguistic analysis' });
  }
  for (const unit of graph.units) if (!unit.pronunciation) gaps.push({ id: `GAP-NOPRON-${unit.id}`, kind: 'unit-without-pronunciation', nodeIds: [unit.id], description: `Unit ${unit.id} has no pronunciation record`, severity: 'medium', suggestedCapability: 'phonology' });
  for (const concept of graph.concepts) for (const external of concept.externalIds ?? []) if (external.status === 'unverified') {
    gaps.push({ id: `GAP-EXTERNAL-${concept.id}-${external.scheme}`, kind: 'unverified-external-id', nodeIds: [concept.id], description: `External ID ${external.scheme}:${external.id} is unverified`, severity: 'low', suggestedCapability: 'independent verification' });
  }
  return gaps.sort((a, b) => a.severity.localeCompare(b.severity) || a.id.localeCompare(b.id));
}

export function conceptsForUnit(graph: LanguageGraph, unitId: string): SemanticConcept[] {
  const senseIds = new Set(graph.units.find(u => u.id === unitId)?.senseIds ?? []);
  const conceptIds = new Set(graph.senses.filter(s => senseIds.has(s.id)).flatMap(s => s.conceptIds));
  return graph.concepts.filter(c => conceptIds.has(c.id));
}
