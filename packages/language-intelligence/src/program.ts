// Operational language-program registry. A program is a bounded development
// area, not a course. Coverage and verification statuses are explicit and must
// not be inferred from the existence of a file.
import type { Provenance } from './construction.js';

export type ProgramStatus = 'proposed' | 'in-progress' | 'review' | 'ready' | 'published' | 'paused';
export type QualityStatus = 'unverified' | 'structural-only' | 'linguistically-reviewed' | 'empirically-tested';
export type CoverageStatus = 'covered' | 'partial' | 'not-covered' | 'blocked';
export type EvidenceStatus = 'none' | 'synthetic' | 'candidate' | 'reviewed' | 'independent' | 'empirical';
export type AssignmentStatus = 'proposed' | 'ready' | 'blocked' | 'complete';

export interface LanguageProgramArtifacts {
  program?: string;
  spec?: string;
  graph?: string;
  competencyGraph?: string;
  objectives?: string;
  pack?: string;
  corpora?: string[];
  derivations?: string[];
  lab?: string;
}

export interface CoverageArea {
  status: CoverageStatus;
  evidence: string[];
  notes: string[];
}

export interface ResearchRequirement {
  id: string;
  question: string;
  purpose: string;
  evidenceNeeded: string[];
  status: 'open' | 'in-progress' | 'blocked' | 'answered';
  priority: 'P0' | 'P1' | 'P2';
}

export interface SourceReference {
  id: string;
  title: string;
  url: string;
  kind: 'corpus' | 'lexicon' | 'grammar' | 'treebank' | 'standard' | 'fixture' | 'other';
  version: string;
  license: string;
  rightsStatus: 'cleared' | 'pending' | 'blocked' | 'synthetic';
  redistribution: 'allowed' | 'restricted' | 'unknown';
  derivedStatistics: 'allowed' | 'restricted' | 'unknown';
  quality: string[];
  coverage: string[];
  biases: string[];
  notes: string[];
}

export interface NextAssignment {
  id: string;
  title: string;
  kind: string;
  rationale: string;
  priority: 'P0' | 'P1' | 'P2';
  dependsOn: string[];
  capabilities: string[];
  expectedOutput: string;
  evidenceNeeded: string[];
  status: AssignmentStatus;
}

export interface ProgramCoverage {
  semantic: CoverageArea;
  construction: CoverageArea;
  phonological: CoverageArea;
  morphological: CoverageArea;
  syntactic: CoverageArea;
  competency: CoverageArea;
  assessment: CoverageArea;
  audio: CoverageArea;
  corpus: CoverageArea;
}

export interface LanguageProgramProfile {
  schemaVersion: 1;
  id: string;
  title: string;
  language: string;
  kind: 'language' | 'research' | 'infrastructure';
  status: ProgramStatus;
  qualityStatus: QualityStatus;
  primaryLearnerFacing: boolean;
  artifacts: LanguageProgramArtifacts;
  researchRequirements: ResearchRequirement[];
  sources: SourceReference[];
  coverage: ProgramCoverage;
  audioRequirements: string[];
  verification: {
    l0: EvidenceStatus;
    l1: EvidenceStatus;
    l2: EvidenceStatus;
    l3: EvidenceStatus;
    l4: EvidenceStatus;
    notes: string[];
  };
  dependencies: string[];
  nextAssignments: NextAssignment[];
  limitations: string[];
  provenance: Provenance;
}

export interface ProgramRegistry {
  schemaVersion: 1;
  updatedAt: string;
  programs: LanguageProgramProfile[];
  limitations: string[];
  provenance: Provenance;
}

export interface ProgramValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const isText = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isTexts = (x: unknown): x is string[] => Array.isArray(x) && x.every(isText);
const AREAS = ['semantic','construction','phonological','morphological','syntactic','competency','assessment','audio','corpus'] as const;
const COVERAGE = new Set<CoverageStatus>(['covered','partial','not-covered','blocked']);
const EVIDENCE = new Set<EvidenceStatus>(['none','synthetic','candidate','reviewed','independent','empirical']);
const PROGRAM_STATUS = new Set<ProgramStatus>(['proposed','in-progress','review','ready','published','paused']);
const QUALITY = new Set<QualityStatus>(['unverified','structural-only','linguistically-reviewed','empirically-tested']);

export function validateProgramRegistry(input: unknown): ProgramValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { valid: false, errors: ['Program registry must be an object'], warnings };
  const r = input as Partial<ProgramRegistry> & Record<string, unknown>;
  if (r.schemaVersion !== 1) errors.push('Unsupported program registry schemaVersion');
  if (!Array.isArray(r.programs) || !r.programs.length) errors.push('Program registry needs programs');
  if (!isTexts(r.limitations) || !r.limitations.length) errors.push('Program registry needs limitations');
  if (!r.provenance || !isText(r.provenance.author) || !isText(r.provenance.license)) errors.push('Program registry needs provenance');
  const ids = new Set<string>();
  for (const program of (r.programs ?? []) as LanguageProgramProfile[]) {
    const prefix = `Program ${String(program.id)}`;
    if (!isText(program.id) || !/^PROG-[A-Z0-9-]+$/.test(program.id)) errors.push(`${prefix}: invalid ID`);
    else if (ids.has(program.id)) errors.push(`${prefix}: duplicate ID`);
    else ids.add(program.id);
    if (!isText(program.title) || !isText(program.language)) errors.push(`${prefix}: title and language are required`);
    if (!['language','research','infrastructure'].includes(String(program.kind))) errors.push(`${prefix}: invalid kind`);
    if (!PROGRAM_STATUS.has(program.status)) errors.push(`${prefix}: invalid status`);
    if (!QUALITY.has(program.qualityStatus)) errors.push(`${prefix}: invalid qualityStatus`);
    if (typeof program.primaryLearnerFacing !== 'boolean') errors.push(`${prefix}: primaryLearnerFacing must be explicit`);
    if (!program.artifacts || typeof program.artifacts !== 'object' || Array.isArray(program.artifacts)) errors.push(`${prefix}: artifacts must be an object`);
    if (!Array.isArray(program.researchRequirements)) errors.push(`${prefix}: researchRequirements must be a list`);
    const reqIds = new Set<string>();
    for (const req of program.researchRequirements ?? []) {
      if (!isText(req.id) || !/^RES-[A-Z0-9-]+$/.test(req.id)) errors.push(`${prefix}: invalid research ID ${String(req.id)}`);
      else if (reqIds.has(req.id)) errors.push(`${prefix}: duplicate research ID ${req.id}`);
      else reqIds.add(req.id);
      if (!isText(req.question) || !isText(req.purpose)) errors.push(`${prefix}/${req.id}: question and purpose required`);
      if (!isTexts(req.evidenceNeeded) || !req.evidenceNeeded.length) errors.push(`${prefix}/${req.id}: evidenceNeeded required`);
      if (!['open','in-progress','blocked','answered'].includes(String(req.status))) errors.push(`${prefix}/${req.id}: invalid status`);
      if (!['P0','P1','P2'].includes(String(req.priority))) errors.push(`${prefix}/${req.id}: invalid priority`);
    }
    if (!Array.isArray(program.sources)) errors.push(`${prefix}: sources must be a list`);
    const sourceIds = new Set<string>();
    for (const source of program.sources ?? []) {
      if (!isText(source.id) || sourceIds.has(source.id)) errors.push(`${prefix}: invalid/duplicate source ID ${String(source.id)}`);
      else sourceIds.add(source.id);
      if (!isText(source.title) || !isText(source.url)) errors.push(`${prefix}/${source.id}: title and url required`);
      if (!['corpus','lexicon','grammar','treebank','standard','fixture','other'].includes(String(source.kind))) errors.push(`${prefix}/${source.id}: invalid kind`);
      for (const key of ['version','license'] as const) if (!isText(source[key])) errors.push(`${prefix}/${source.id}: ${key} required`);
      if (!['cleared','pending','blocked','synthetic'].includes(String(source.rightsStatus))) errors.push(`${prefix}/${source.id}: invalid rightsStatus`);
      if (!['allowed','restricted','unknown'].includes(String(source.redistribution)) || !['allowed','restricted','unknown'].includes(String(source.derivedStatistics))) errors.push(`${prefix}/${source.id}: invalid redistribution/derivedStatistics`);
      if (source.rightsStatus === 'cleared' && source.redistribution === 'unknown') warnings.push(`${prefix}/${source.id}: cleared rights but redistribution unknown`);
    }
    if (!program.coverage || typeof program.coverage !== 'object') errors.push(`${prefix}: coverage required`);
    else for (const area of AREAS) {
      const value = program.coverage[area];
      if (!value || !COVERAGE.has(value.status) || !isTexts(value.evidence) || !isTexts(value.notes)) errors.push(`${prefix}: coverage.${area} invalid`);
      if (value?.status === 'covered' && !value.evidence.length) errors.push(`${prefix}: coverage.${area}=covered without evidence`);
    }
    if (!isTexts(program.audioRequirements) || !program.audioRequirements.length) errors.push(`${prefix}: audio requirements required`);
    if (!program.verification || typeof program.verification !== 'object') errors.push(`${prefix}: verification required`);
    else for (const key of ['l0','l1','l2','l3','l4'] as const) if (!EVIDENCE.has(program.verification[key])) errors.push(`${prefix}: verification.${key} invalid`);
    if (!isTexts(program.dependencies)) errors.push(`${prefix}: dependencies must be an explicit list`);
    const assignmentIds = new Set<string>();
    for (const assignment of program.nextAssignments ?? []) {
      if (!isText(assignment.id) || !/^ASSIGN-[A-Z0-9-]+$/.test(assignment.id)) errors.push(`${prefix}: invalid assignment ID ${String(assignment.id)}`);
      else if (assignmentIds.has(assignment.id)) errors.push(`${prefix}: duplicate assignment ${assignment.id}`);
      else assignmentIds.add(assignment.id);
      if (!isText(assignment.title) || !isText(assignment.kind) || !isText(assignment.rationale)) errors.push(`${prefix}/${assignment.id}: title/kind/rationale required`);
      if (!['P0','P1','P2'].includes(String(assignment.priority))) errors.push(`${prefix}/${assignment.id}: invalid priority`);
      if (!isTexts(assignment.capabilities) || !isTexts(assignment.evidenceNeeded)) errors.push(`${prefix}/${assignment.id}: capabilities/evidence required`);
      if (!['proposed','ready','blocked','complete'].includes(String(assignment.status))) errors.push(`${prefix}/${assignment.id}: invalid status`);
      for (const dep of assignment.dependsOn ?? []) if (!reqIds.has(dep) && !ids.has(dep) && !dep.startsWith('TASK-')) warnings.push(`${prefix}/${assignment.id}: dependency ${dep} is not a known research/program/task ID`);
    }
    if (program.primaryLearnerFacing && program.qualityStatus === 'unverified') warnings.push(`${prefix}: primary learner-facing program is unverified`);
    if (program.status === 'published' && program.verification.l4 !== 'empirical') warnings.push(`${prefix}: published without empirical L4 evidence`);
    if (!isTexts(program.limitations) || !program.limitations.length) errors.push(`${prefix}: limitations required`);
    if (!program.provenance || !isText(program.provenance.author) || !isText(program.provenance.license)) errors.push(`${prefix}: provenance required`);
  }
  if ((r.programs ?? []).filter(p => p.primaryLearnerFacing).length > 1) warnings.push('More than one program is marked primary learner-facing; confirm this is intentional');
  return { valid: errors.length === 0, errors, warnings };
}

export function coverageSummary(program: LanguageProgramProfile): Record<string, CoverageStatus> {
  return Object.fromEntries(AREAS.map(area => [area, program.coverage[area].status]));
}

export function programReadiness(program: LanguageProgramProfile): { status: 'blocked'|'partial'|'structural'|'reviewed'; blockers: string[]; next: NextAssignment[] } {
  const blockers: string[] = [];
  for (const area of AREAS) if (program.coverage[area].status === 'blocked') blockers.push(`${area} coverage blocked`);
  for (const key of ['l0','l1','l2','l3','l4'] as const) if (program.verification[key] === 'none' || program.verification[key] === 'synthetic') blockers.push(`${key} evidence is ${program.verification[key]}`);
  const open = program.nextAssignments.filter(a => a.status === 'ready' || a.status === 'proposed').sort((a,b) => a.priority.localeCompare(b.priority) || a.id.localeCompare(b.id));
  const status = program.verification.l0 === 'none' || program.qualityStatus === 'unverified' ? 'blocked' : program.verification.l1 === 'reviewed' || program.verification.l1 === 'independent' ? 'reviewed' : program.qualityStatus === 'structural-only' ? 'structural' : 'partial';
  return { status, blockers: [...new Set(blockers)], next: open };
}

export function nextAssignments(programs: readonly LanguageProgramProfile[]): NextAssignment[] {
  return programs.flatMap(p => p.nextAssignments.filter(a => a.status === 'ready' || a.status === 'proposed').map(a => ({...a, id: `${p.id}/${a.id}`, title: `${p.title}: ${a.title}`}))).sort((a,b) => a.priority.localeCompare(b.priority) || a.id.localeCompare(b.id));
}
