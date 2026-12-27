// Candidate extraction and verified integration for the Language Graph.
//
// Two stages are deliberately separate:
//   1. extraction reads a graph and proposes candidates (never edits it);
//   2. integration applies only explicitly reviewed structural patches.
//
// "Structural" verification means the patch is well-formed, referentially
// valid and supported by a deterministic check. It is NOT linguistic review
// and it is NOT learner evidence. Integrated nodes keep their existing
// provenance reviewStatus (synthetic/draft) and gain a limitation saying so.
import type {LanguageGraph} from './graph.js';
import type {Provenance} from './construction.js';

export type ExpansionKind =
  | 'concept'
  | 'frame'
  | 'sense'
  | 'polysemy'
  | 'construction'
  | 'slot-constraint'
  | 'collocation'
  | 'morphology'
  | 'phonology'
  | 'register'
  | 'language-specific-concept'
  | 'partial-equivalence'
  | 'provenance'
  | 'link';

export type PatchOperation = 'set-unit-construction';

export interface ExpansionPatch {
  op: PatchOperation;
  unitId: string;
  constructionId: string;
}

export interface ExpansionCandidate {
  id: string;
  graphId: string;
  kind: ExpansionKind;
  title: string;
  nodeIds: string[];
  finding: string;
  proposal: string;
  patch: ExpansionPatch | null;
  evidenceNeeded: string[];
  confidence: 'low' | 'medium' | 'high';
  limitations: string[];
}

export interface ExpansionBatch {
  schemaVersion: 1;
  id: string;
  graph: string;
  generatedBy: string;
  candidates: ExpansionCandidate[];
  limitations: string[];
  provenance: Provenance;
}

export interface ExpansionDecision {
  candidateId: string;
  decision: 'accepted' | 'rejected';
  /** A deterministic gate is not a person and not linguistic review. */
  source: 'deterministic' | 'maintainer';
  reason: string;
  evidence: string[];
  reviewerIds: string[];
}

export interface ExpansionReview {
  schemaVersion: 1;
  id: string;
  batchId: string;
  graphId: string;
  decisions: ExpansionDecision[];
  limitations: string[];
  provenance: Provenance;
}

export interface ExpansionValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface IntegrationResult {
  graph: LanguageGraph;
  applied: string[];
  skipped: string[];
  errors: string[];
  warnings: string[];
  /** Always true in this OSS snapshot: no independent linguistic review exists. */
  linguisticReview: 'absent';
}

const isText = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isTexts = (x: unknown): x is string[] => Array.isArray(x) && x.every(isText);
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const fold = (text: string, locale: string) => text.toLocaleLowerCase(locale);
// Link evidence is narrower than "occurs somewhere in an example": the form
// must occur in an authored slot example or in the literal part of the
// template. A mention inside a dialogue example is not constructional evidence.
const linkHaystack = (construction: LanguageGraph['constructions'][number]) => [
  ...construction.slots.flatMap(slot => slot.examples ?? []),
  construction.formTemplate.replace(/\{[a-z][a-z0-9_-]*\}/giu, ' ')
];

const provenance: Provenance = {
  author: 'Open Language contributors / scripts/graph-expansion.mjs',
  license: 'CC0-1.0 (synthetic fixtures)',
  reviewStatus: 'synthetic',
  notes: 'Candidates are generated from the graph fixture; they are not verified linguistic findings.',
  limitations: ['No independent linguistic review', 'No learner evidence', 'No external corpus is used for extraction'],
};

function prefixFor(graph: LanguageGraph): string {
  const map: Record<string, string> = {'es-ES': 'ES', 'zh-CN': 'ZH'};
  return map[graph.targetLanguage] ?? graph.targetLanguage.slice(0, 2).toUpperCase();
}

/** Deterministic extraction. The same graph always yields the same candidate IDs. */
export function extractExpansionCandidates(graph: LanguageGraph): ExpansionBatch {
  const prefix = prefixFor(graph);
  const raw: Omit<ExpansionCandidate, 'id'>[] = [];
  const constructionById = new Map(graph.constructions.map(c => [c.id, c]));

  for (const unit of graph.units) {
    if (unit.constructionIds?.length) continue;
    for (const construction of graph.constructions) {
      const haystack = linkHaystack(construction).map(x => fold(x, graph.targetLanguage));
      const needle = fold(unit.form, graph.targetLanguage);
      if (!haystack.some(text => text.includes(needle))) continue;
      raw.push({
        graphId: graph.id,
        kind: 'link',
        title: `Link ${unit.form} to ${construction.id}`,
        nodeIds: [unit.id, construction.id],
        finding: `Unit ${unit.id} has no construction link, but its form occurs in an authored slot example or template literal of ${construction.id}.`,
        proposal: `Set constructionIds for ${unit.id} to include ${construction.id}.`,
        patch: {op: 'set-unit-construction', unitId: unit.id, constructionId: construction.id},
        evidenceNeeded: ['Human confirmation that the occurrence is the same sense', 'Register/context review'],
        confidence: 'low',
        limitations: ['String occurrence is not semantic evidence.', 'The slot example may use a different sense or a larger phrase.'],
      });
    }
  }

  for (const construction of graph.constructions) {
    if (construction.frequency === 'unknown') {
      raw.push({
        graphId: graph.id, kind: 'collocation', title: `Record frequency evidence for ${construction.id}`,
        nodeIds: [construction.id],
        finding: `${construction.id} has frequency "unknown"; any frequency claim would currently be unsupported.`,
        proposal: 'Either leave unknown or attach a licence-cleared corpus study with a stated unit of analysis.',
        patch: null, evidenceNeeded: ['Rights-cleared corpus', 'Count definition and denominator'], confidence: 'high',
        limitations: ['A corpus count for a template is not a count of the construction.'],
      });
    }
    if (construction.register.length < 2) {
      raw.push({
        graphId: graph.id, kind: 'register', title: `Check register coverage for ${construction.id}`,
        nodeIds: [construction.id],
        finding: `${construction.id} lists only ${construction.register.join(', ') || 'no'} register(s).`,
        proposal: 'Review whether the register list is complete for the intended teaching contexts.',
        patch: null, evidenceNeeded: ['Register source or human review'], confidence: 'medium',
        limitations: ['Register categories are analytical labels, not a complete sociolinguistic description.'],
      });
    }
    if (!construction.counterexamples.length) {
      raw.push({
        graphId: graph.id, kind: 'construction', title: `Add counterexamples for ${construction.id}`,
        nodeIds: [construction.id], finding: `${construction.id} has no counterexamples.`,
        proposal: 'Add near-miss forms that the construction does not license.', patch: null,
        evidenceNeeded: ['Reviewed negative examples'], confidence: 'high',
        limitations: ['Counterexamples require linguistic judgement.'],
      });
    }
    for (const slot of construction.slots) {
      if (!slot.limitations?.length) {
        raw.push({
          graphId: graph.id, kind: 'slot-constraint', title: `Document constraints for ${construction.id}/${slot.id}`,
          nodeIds: [construction.id, slot.id],
          finding: `Slot ${slot.id} has a constraint but no recorded limitations.`,
          proposal: 'Record where the constraint does not apply and what evidence supports it.', patch: null,
          evidenceNeeded: ['Construction/usage evidence'], confidence: 'medium',
          limitations: ['Slot constraints are currently authored prose, not machine-checked.'],
        });
      }
    }
    if (construction.competencyIds.length === 0) {
      raw.push({
        graphId: graph.id, kind: 'construction', title: `Map ${construction.id} to a competency`,
        nodeIds: [construction.id], finding: `${construction.id} cannot be assessed.`,
        proposal: 'Add a competency or record why it is not learner-facing.', patch: null,
        evidenceNeeded: ['Competency design'], confidence: 'high', limitations: ['A construction is not a learning objective.'],
      });
    }
  }

  for (const mapping of graph.mappings) {
    if (mapping.confidence !== 'hypothesis') continue;
    raw.push({
      graphId: graph.id,
      kind: mapping.relation === 'partially-equivalent' ? 'partial-equivalence' : 'provenance',
      title: `Verify mapping ${mapping.id}`,
      nodeIds: [mapping.id, mapping.from.id, mapping.to.id],
      finding: `${mapping.id} is marked "hypothesis" with evidence level "${mapping.evidenceLevel}".`,
      proposal: 'Attach independent linguistic evidence or keep the hypothesis label.',
      patch: null,
      evidenceNeeded: ['Annotated examples', 'Counterexamples', 'Independent review'],
      confidence: 'high',
      limitations: ['Changing confidence without evidence would be a provenance violation.'],
    });
  }

  for (const sense of graph.senses) {
    if (sense.evidenceLevel !== 'none') continue;
    raw.push({
      graphId: graph.id, kind: 'sense', title: `Attach evidence to ${sense.id}`,
      nodeIds: [sense.id], finding: `${sense.id} has evidenceLevel "none".`,
      proposal: 'Keep it labelled none or attach a citable source; do not upgrade by assertion.', patch: null,
      evidenceNeeded: ['Source reference'], confidence: 'high', limitations: ['No evidence currently supports this sense as an empirical claim.'],
    });
  }

  for (const unit of graph.units) {
    if (unit.kind === 'word' || unit.kind === 'morpheme') continue;
    if (unit.senseIds.length > 1) {
      raw.push({
        graphId: graph.id, kind: 'polysemy', title: `Review polysemy contrast for ${unit.id}`,
        nodeIds: [unit.id, ...unit.senseIds],
        finding: `${unit.id} has ${unit.senseIds.length} senses without a contrastive note.`,
        proposal: 'Add distinguishing contexts or a contrast record.', patch: null,
        evidenceNeeded: ['Contextual examples', 'Native-speaker judgement'], confidence: 'medium',
        limitations: ['Sense division is an analytical decision, not a count.'],
      });
    }
    if (unit.kind === 'phrase') {
      raw.push({
        graphId: graph.id, kind: 'morphology', title: `Record internal structure of ${unit.id}`,
        nodeIds: [unit.id], finding: `${unit.id} is a phrase unit with no morphological decomposition.`,
        proposal: 'Add component units or explicitly record why the phrase is stored whole.', patch: null,
        evidenceNeeded: ['Morphological analysis'], confidence: 'medium',
        limitations: ['Component segmentation depends on a theory of wordhood.'],
      });
    }
    if (!unit.pronunciation || !unit.pronunciation.notes?.length) {
      raw.push({
        graphId: graph.id, kind: 'phonology', title: `Document pronunciation evidence for ${unit.id}`,
        nodeIds: [unit.id], finding: `${unit.id} lacks a reviewed pronunciation record/notes.`,
        proposal: 'Add a reviewed transcription with stated variety; audio still needs its own record.', patch: null,
        evidenceNeeded: ['Reviewed phonological source'], confidence: 'high',
        limitations: ['A written transcription is not an audio asset or a learner pronunciation measure.'],
      });
    }
  }

  for (const concept of graph.concepts) {
    if (!concept.externalIds?.length) {
      raw.push({
        graphId: graph.id, kind: concept.scope === 'language-specific' ? 'language-specific-concept' : 'concept',
        title: `Check external identifiers for ${concept.id}`, nodeIds: [concept.id],
        finding: `${concept.id} has no external identifier.`,
        proposal: 'Add a verified external ID or record that none is claimed; unverified IDs stay marked unverified.', patch: null,
        evidenceNeeded: ['Identifier source'], confidence: 'low',
        limitations: ['External identifiers do not establish equivalence of meaning.'],
      });
    }
  }

  raw.sort((a, b) => a.kind.localeCompare(b.kind) || a.nodeIds.join('/').localeCompare(b.nodeIds.join('/')) || a.title.localeCompare(b.title));
  const candidates = raw.map((candidate, index) => ({...candidate, id: `EXP-${prefix}-${String(index + 1).padStart(3, '0')}`}));
  return {
    schemaVersion: 1,
    id: `EXPBATCH-${prefix}-CANDIDATES`,
    graph: graph.id,
    generatedBy: 'scripts/graph-expansion.mjs extract',
    candidates,
    limitations: [
      'Candidates are generated from a synthetic graph fixture, not from a corpus.',
      'Extraction is not linguistic analysis and does not modify the graph.',
      'No candidate implies that a construction is teachable, frequent or correct.',
    ],
    provenance,
  };
}

export function validateExpansionBatch(graph: LanguageGraph, input: unknown): ExpansionValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {valid: false, errors: ['Expansion batch must be an object'], warnings};
  const batch = input as Partial<ExpansionBatch> & Record<string, unknown>;
  if (batch.schemaVersion !== 1) errors.push('Unsupported expansion batch schemaVersion');
  if (!isText(batch.id) || !/^EXPBATCH-[A-Z0-9-]+$/.test(batch.id)) errors.push('Expansion batch needs an EXPBATCH-* ID');
  if (batch.graph !== graph.id) errors.push(`Expansion batch targets ${String(batch.graph)}, not ${graph.id}`);
  if (!Array.isArray(batch.candidates)) return {valid: false, errors: [...errors, 'Expansion batch needs candidates'], warnings};
  if (!isTexts(batch.limitations) || !batch.limitations.length) errors.push('Expansion batch needs limitations');
  const unitById = new Map(graph.units.map(u => [u.id, u]));
  const constructionById = new Map(graph.constructions.map(c => [c.id, c]));
  const ids = new Set<string>();
  for (const candidate of batch.candidates) {
    const prefix = `Candidate ${String(candidate?.id)}`;
    if (!candidate || typeof candidate !== 'object') { errors.push('Candidate must be an object'); continue; }
    if (!isText(candidate.id) || !/^EXP-[A-Z0-9-]+$/.test(candidate.id)) errors.push(`${prefix}: invalid ID`);
    else if (ids.has(candidate.id)) errors.push(`${prefix}: duplicate ID`);
    else ids.add(candidate.id);
    if (!isText(candidate.title) || !isText(candidate.finding) || !isText(candidate.proposal)) errors.push(`${prefix}: title/finding/proposal required`);
    if (!isTexts(candidate.evidenceNeeded) || !candidate.evidenceNeeded.length) errors.push(`${prefix}: evidenceNeeded required`);
    if (!isTexts(candidate.limitations) || !candidate.limitations.length) errors.push(`${prefix}: limitations required`);
    if (!isTexts(candidate.nodeIds) || !candidate.nodeIds.length) errors.push(`${prefix}: nodeIds required`);
    if (candidate.patch === null) continue;
    const patch = candidate.patch;
    if (!patch || patch.op !== 'set-unit-construction') { errors.push(`${prefix}: unsupported patch operation`); continue; }
    const unit = unitById.get(patch.unitId);
    const construction = constructionById.get(patch.constructionId);
    if (!unit) errors.push(`${prefix}: unknown unit ${String(patch.unitId)}`);
    if (!construction) errors.push(`${prefix}: unknown construction ${String(patch.constructionId)}`);
    if (unit && construction) {
      const haystack = linkHaystack(construction).map(x => fold(x, graph.targetLanguage));
      if (!haystack.some(text => text.includes(fold(unit.form, graph.targetLanguage)))) {
        errors.push(`${prefix}: deterministic link evidence failed (form does not occur in a slot example or template literal)`);
      }
      if (unit.constructionIds?.includes(construction.id)) warnings.push(`${prefix}: unit is already linked to the construction`);
    }
  }
  return {valid: errors.length === 0, errors, warnings};
}

export function validateExpansionReview(graph: LanguageGraph, batch: ExpansionBatch, input: unknown): ExpansionValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {valid: false, errors: ['Expansion review must be an object'], warnings};
  const review = input as Partial<ExpansionReview> & Record<string, unknown>;
  if (review.schemaVersion !== 1) errors.push('Unsupported expansion review schemaVersion');
  if (!isText(review.id) || !/^EXPREVIEW-[A-Z0-9-]+$/.test(review.id)) errors.push('Expansion review needs an EXPREVIEW-* ID');
  if (review.batchId !== batch.id) errors.push(`Review references ${String(review.batchId)}, not ${batch.id}`);
  if (review.graphId !== graph.id) errors.push(`Review references graph ${String(review.graphId)}, not ${graph.id}`);
  if (!isTexts(review.limitations) || !review.limitations.length) errors.push('Expansion review needs limitations');
  const candidates = new Map(batch.candidates.map(c => [c.id, c]));
  const decided = new Set<string>();
  for (const decision of review.decisions ?? []) {
    const prefix = `Decision ${String(decision?.candidateId)}`;
    if (!candidates.has(decision.candidateId)) { errors.push(`${prefix}: unknown candidate`); continue; }
    if (decided.has(decision.candidateId)) errors.push(`${prefix}: duplicate decision`);
    else decided.add(decision.candidateId);
    if (!['accepted', 'rejected'].includes(decision.decision)) errors.push(`${prefix}: invalid decision`);
    if (!['deterministic', 'maintainer'].includes(decision.source)) errors.push(`${prefix}: invalid decision source`);
    if (!isText(decision.reason)) errors.push(`${prefix}: reason required`);
    if (!isTexts(decision.evidence) || !decision.evidence.length) errors.push(`${prefix}: evidence required`);
    if (decision.decision === 'accepted') {
      if (!isTexts(decision.reviewerIds) || !decision.reviewerIds.length) errors.push(`${prefix}: accepted decisions need a reviewer identity`);
      const candidate = candidates.get(decision.candidateId);
      if (candidate && !candidate.patch) errors.push(`${prefix}: candidate has no structural patch; only patched candidates can be integrated`);
    }
  }
  const missing = batch.candidates.filter(c => !decided.has(c.id));
  if (missing.length) warnings.push(`${missing.length} candidate(s) remain undecided: ${missing.map(c => c.id).join(', ')}`);
  return {valid: errors.length === 0, errors, warnings};
}

/** Apply accepted, structurally validated patches. Never upgrades linguistic confidence. */
export function integrateExpansion(graph: LanguageGraph, batch: ExpansionBatch, review: ExpansionReview): IntegrationResult {
  const batchCheck = validateExpansionBatch(graph, batch);
  const reviewCheck = validateExpansionReview(graph, batch, review);
  const errors = [...batchCheck.errors, ...reviewCheck.errors];
  const warnings = [...batchCheck.warnings, ...reviewCheck.warnings];
  if (errors.length) return {graph: clone(graph), applied: [], skipped: [], errors, warnings, linguisticReview: 'absent'};
  const next = clone(graph);
  const byId = new Map(batch.candidates.map(c => [c.id, c]));
  const applied: string[] = [];
  const skipped: string[] = [];
  for (const decision of review.decisions.filter(d => d.decision === 'accepted')) {
    const candidate = byId.get(decision.candidateId)!;
    if (!candidate.patch) { skipped.push(`${candidate.id}: no patch`); continue; }
    const unit = next.units.find(u => u.id === candidate.patch!.unitId);
    if (!unit) { skipped.push(`${candidate.id}: unit missing after clone`); continue; }
    if (unit.constructionIds?.includes(candidate.patch.constructionId)) { skipped.push(`${candidate.id}: already linked`); continue; }
    unit.constructionIds = [...(unit.constructionIds ?? []), candidate.patch.constructionId].sort();
    const note = `Structurally linked to ${candidate.patch.constructionId} by ${batch.id}/${candidate.id} (${review.id}). Deterministic form-occurrence check only; no independent linguistic review.`;
    unit.limitations = [...(unit.limitations ?? []), note];
    applied.push(candidate.id);
  }
  return {
    graph: next,
    applied,
    skipped,
    errors,
    warnings,
    linguisticReview: 'absent',
  };
}

export function summarizeExpansion(batch: ExpansionBatch): {total: number; patchable: number; byKind: Record<string, number>} {
  const byKind: Record<string, number> = {};
  for (const candidate of batch.candidates) byKind[candidate.kind] = (byKind[candidate.kind] ?? 0) + 1;
  return {total: batch.candidates.length, patchable: batch.candidates.filter(c => c.patch).length, byKind};
}

export function candidateGapKinds(graph: LanguageGraph): Array<{kind: ExpansionKind; count: number}> {
  const batch = extractExpansionCandidates(graph);
  const counts = new Map<ExpansionKind, number>();
  for (const candidate of batch.candidates) counts.set(candidate.kind, (counts.get(candidate.kind) ?? 0) + 1);
  return [...counts.entries()].map(([kind, count]) => ({kind, count})).sort((a, b) => b.count - a.count || a.kind.localeCompare(b.kind));
}

