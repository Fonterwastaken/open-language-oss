// The Competency Graph describes what a person can do with language. It is
// deliberately separate from the Language Graph (linguistic structure) and the
// Personal Knowledge Graph (one learner's evidence).
import type { EvidenceLevel } from '../../learning-science/src/claims.js';
import type { LanguageGraph, NodeKind } from './graph.js';
import type { Provenance } from './construction.js';

export type Modality =
  | 'recognition' | 'comprehension' | 'recall' | 'production' | 'listening'
  | 'reading' | 'speaking' | 'writing' | 'pragmatics' | 'composition' | 'transfer' | 'retention';

export interface CompetencyNode {
  id: string;
  label: string;
  description: string;
  modality: Modality;
  targetLevel: 'foundation' | 'intermediate' | 'advanced';
  prerequisites: string[];
  linguisticNodeIds: string[];
  evidenceRequirements: string[];
  limitations: string[];
}

export interface CompetencyMapping {
  id: string;
  competencyId: string;
  nodeKind: NodeKind;
  nodeId: string;
  relation: 'assesses' | 'develops' | 'requires' | 'transfers-to';
  evidenceLevel: EvidenceLevel;
  confidence: 'hypothesis' | 'documented';
  limitations: string[];
}

export interface CompetencyGraph {
  schemaVersion: 1;
  id: string;
  language: string;
  nodes: CompetencyNode[];
  mappings: CompetencyMapping[];
  provenance: Provenance;
  limitations: string[];
}

export interface CompetencyValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface CompetencyGap {
  id: string;
  kind: 'unmapped-construction' | 'unmapped-unit' | 'competency-without-assessment' | 'prerequisite-cycle' | 'missing-linguistic-node';
  nodeIds: string[];
  description: string;
  severity: 'blocker' | 'high' | 'medium' | 'low';
  suggestedCapability: string;
}

export interface LearningObjective {
  id: string;
  label: string;
  goalDomains: string[];
  conceptIds: string[];
  constructionIds: string[];
  competencyIds: string[];
  assessmentIds: string[];
  priority: 'core' | 'supporting' | 'extension';
  provenance: Provenance;
  limitations: string[];
}

const isText = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isTexts = (x: unknown): x is string[] => Array.isArray(x) && x.every(isText);
const MODALITIES = new Set<Modality>(['recognition','comprehension','recall','production','listening','reading','speaking','writing','pragmatics','composition','transfer','retention']);

export function validateCompetencyGraph(input: unknown, graph?: LanguageGraph): CompetencyValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { valid: false, errors: ['Competency graph must be an object'], warnings };
  const c = input as Partial<CompetencyGraph> & Record<string, unknown>;
  if (c.schemaVersion !== 1) errors.push('Unsupported competency graph schemaVersion');
  if (!isText(c.id) || !/^COMP-[A-Z0-9-]+$/.test(c.id)) errors.push('Competency graph ID must look like COMP-ES-01');
  if (!isText(c.language)) errors.push('Competency graph: language is required');
  if (!c.provenance || !isText(c.provenance.author) || !isText(c.provenance.license)) errors.push('Competency graph: provenance author/license are required');
  if (!isTexts(c.limitations) || !c.limitations.length) errors.push('Competency graph: limitations are required');
  if (!Array.isArray(c.nodes)) { errors.push('Competency graph: nodes must be an array'); return { valid: false, errors, warnings }; }
  if (!Array.isArray(c.mappings)) errors.push('Competency graph: mappings must be an array');
  const ids = new Set<string>();
  for (const node of c.nodes) {
    if (!isText(node.id)) { errors.push('Competency node needs an ID'); continue; }
    if (ids.has(node.id)) errors.push(`Duplicate competency ID ${node.id}`);
    ids.add(node.id);
    if (!isText(node.label) || !isText(node.description)) errors.push(`Competency ${node.id}: label and description are required`);
    if (!MODALITIES.has(node.modality)) errors.push(`Competency ${node.id}: invalid modality`);
    if (!['foundation', 'intermediate', 'advanced'].includes(String(node.targetLevel))) errors.push(`Competency ${node.id}: invalid target level`);
    if (!isTexts(node.evidenceRequirements) || !node.evidenceRequirements.length) errors.push(`Competency ${node.id}: evidence requirements are required`);
    if (!isTexts(node.limitations) || !node.limitations.length) warnings.push(`Competency ${node.id}: no limitations recorded`);
    if (!isTexts(node.prerequisites)) errors.push(`Competency ${node.id}: prerequisites must be an explicit list`);
    if (!isTexts(node.linguisticNodeIds) || !node.linguisticNodeIds.length) warnings.push(`Competency ${node.id}: no linguistic node mapping`);
  }
  for (const node of c.nodes) for (const pre of node.prerequisites ?? []) if (!ids.has(pre)) errors.push(`Competency ${node.id}: unknown prerequisite ${pre}`);
  for (const node of c.nodes) if (node.prerequisites?.includes(node.id)) errors.push(`Competency ${node.id}: self prerequisite`);
  const cycle = findCycle(c.nodes);
  if (cycle.length) errors.push(`Competency prerequisite cycle: ${cycle.join(' -> ')}`);

  const linguistic = graph ? new Set([...graph.concepts, ...graph.units, ...graph.senses, ...graph.constructions].map(n => n.id)) : undefined;
  for (const mapping of c.mappings ?? []) {
    if (!isText(mapping.id) || !/^CMAP-[A-Z0-9-]+$/.test(mapping.id)) errors.push(`Competency mapping ${String(mapping.id)}: invalid ID`);
    if (!ids.has(mapping.competencyId)) errors.push(`Competency mapping ${String(mapping.id)}: unknown competency`);
    if (!['concept', 'sense', 'unit', 'construction'].includes(String(mapping.nodeKind))) errors.push(`Competency mapping ${String(mapping.id)}: invalid nodeKind`);
    if (linguistic && !linguistic.has(mapping.nodeId)) errors.push(`Competency mapping ${String(mapping.id)}: unknown linguistic node ${mapping.nodeId}`);
    if (!isTexts(mapping.limitations)) errors.push(`Competency mapping ${String(mapping.id)}: limitations must be a list`);
    if (mapping.confidence === 'documented' && mapping.evidenceLevel === 'none') errors.push(`Competency mapping ${String(mapping.id)}: documented mapping needs evidence`);
  }
  for (const node of c.nodes) if (!c.mappings?.some(m => m.competencyId === node.id)) warnings.push(`Competency ${node.id}: no mapping to a linguistic node`);
  return { valid: errors.length === 0, errors, warnings };
}

function findCycle(nodes: readonly CompetencyNode[]): string[] {
  const state = new Map<string, 0 | 1 | 2>();
  const stack: string[] = [];
  const visit = (id: string): string[] => {
    const mark = state.get(id) ?? 0;
    if (mark === 1) return [...stack.slice(stack.indexOf(id)), id];
    if (mark === 2) return [];
    state.set(id, 1);
    stack.push(id);
    for (const next of nodes.find(n => n.id === id)?.prerequisites ?? []) {
      const found = visit(next);
      if (found.length) return found;
    }
    stack.pop();
    state.set(id, 2);
    return [];
  };
  for (const node of nodes) { const found = visit(node.id); if (found.length) return found; }
  return [];
}

export function competencyGaps(graph: LanguageGraph, competencies: CompetencyGraph, objectives: readonly LearningObjective[] = []): CompetencyGap[] {
  const gaps: CompetencyGap[] = [];
  const mapped = new Set(competencies.mappings.map(m => `${m.nodeKind}:${m.nodeId}`));
  for (const construction of graph.constructions) if (!mapped.has(`construction:${construction.id}`)) {
    gaps.push({ id: `CGAP-CXN-${construction.id}`, kind: 'unmapped-construction', nodeIds: [construction.id], description: `Construction ${construction.id} has no competency mapping`, severity: 'high', suggestedCapability: 'competency design' });
  }
  for (const unit of graph.units) if (!mapped.has(`unit:${unit.id}`) && !unit.senseIds.some(id => mapped.has(`sense:${id}`))) {
    gaps.push({ id: `CGAP-UNIT-${unit.id}`, kind: 'unmapped-unit', nodeIds: [unit.id], description: `Unit ${unit.id} has no competency mapping`, severity: 'medium', suggestedCapability: 'competency design' });
  }
  for (const node of competencies.nodes) {
    const hasObjective = objectives.some(o => o.competencyIds.includes(node.id));
    const hasAssessment = objectives.some(o => o.competencyIds.includes(node.id) && o.assessmentIds.length > 0);
    if (!hasAssessment) gaps.push({ id: `CGAP-ASSESS-${node.id}`, kind: 'competency-without-assessment', nodeIds: [node.id], description: `Competency ${node.id} has no objective with an independent assessment`, severity: hasObjective ? 'high' : 'medium', suggestedCapability: 'assessment design' });
  }
  return gaps.sort((a, b) => a.severity.localeCompare(b.severity) || a.id.localeCompare(b.id));
}

export function validateLearningObjectives(input: unknown, graph: LanguageGraph, competencies: CompetencyGraph): CompetencyValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  const values = Array.isArray(input) ? input : [];
  if (!Array.isArray(input)) errors.push('Learning objectives must be an array');
  const ids = new Set<string>();
  const compIds = new Set(competencies.nodes.map(n => n.id));
  const graphIds = new Set([...graph.concepts, ...graph.constructions].map(n => n.id));
  for (const objective of values as Partial<LearningObjective>[]) {
    if (!isText(objective.id) || !/^OBJ-[A-Z0-9-]+$/.test(objective.id)) errors.push(`Objective ${String(objective.id)}: invalid ID`);
    else if (ids.has(objective.id)) errors.push(`Objective ${String(objective.id)}: duplicate ID`);
    else ids.add(objective.id);
    if (!isText(objective.label)) errors.push(`Objective ${String(objective.id)}: label is required`);
    if (!isTexts(objective.goalDomains) || !objective.goalDomains.length) errors.push(`Objective ${String(objective.id)}: goal domains are required`);
    if (!isTexts(objective.conceptIds) || !isTexts(objective.constructionIds)) errors.push(`Objective ${String(objective.id)}: concept and construction lists are required`);
    for (const id of objective.conceptIds ?? []) if (!graphIds.has(id)) errors.push(`Objective ${String(objective.id)}: unknown concept ${id}`);
    for (const id of objective.constructionIds ?? []) if (!graphIds.has(id)) errors.push(`Objective ${String(objective.id)}: unknown construction ${id}`);
    if (!isTexts(objective.competencyIds) || !objective.competencyIds.length) errors.push(`Objective ${String(objective.id)}: competency IDs are required`);
    for (const id of objective.competencyIds ?? []) if (!compIds.has(id)) errors.push(`Objective ${String(objective.id)}: unknown competency ${id}`);
    if (!isTexts(objective.assessmentIds)) errors.push(`Objective ${String(objective.id)}: assessment IDs must be explicit (may be empty only before design)`);
    if (!['core', 'supporting', 'extension'].includes(String(objective.priority))) errors.push(`Objective ${String(objective.id)}: invalid priority`);
    if (!objective.provenance || !isText(objective.provenance.author) || !isText(objective.provenance.license)) errors.push(`Objective ${String(objective.id)}: provenance required`);
    if (!isTexts(objective.limitations) || !objective.limitations.length) warnings.push(`Objective ${String(objective.id)}: no limitations recorded`);
  }
  return { valid: errors.length === 0, errors, warnings };
}

export function competencyCoverage(competencies: CompetencyGraph, objectives: readonly LearningObjective[] = []): { nodes: number; mapped: number; withAssessmentObjective: number; byModality: Record<string, number> } {
  const byModality: Record<string, number> = {};
  for (const node of competencies.nodes) byModality[node.modality] = (byModality[node.modality] ?? 0) + 1;
  const assessed = new Set(objectives.filter(o => o.assessmentIds.length > 0).flatMap(o => o.competencyIds));
  return { nodes: competencies.nodes.length, mapped: new Set(competencies.mappings.map(m => m.competencyId)).size, withAssessmentObjective: competencies.nodes.filter(n => assessed.has(n.id)).length, byModality };
}
