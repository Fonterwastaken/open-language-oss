// Language Factory: language specs, graphs, competencies, objectives and packs
// are assembled into a program. Readiness reports are honest about missing
// learner evidence; structural completeness never becomes a launch claim.
import type { Pack } from '../../language-ir/src/index.js';
import { validatePack } from '../../language-ir/src/index.js';
import { validateLanguageGraph, graphGaps, graphCoverage, type LanguageGraph, type GraphGap } from './graph.js';
import { validateLanguageSpec, specMatchesPack, type LanguageSpec, type ValidationLevel } from './language-spec.js';
import { validateCompetencyGraph, competencyGaps, validateLearningObjectives, type CompetencyGraph, type CompetencyGap, type LearningObjective } from './competency.js';
import { validateCorpus, corpusLimitations, type CorpusDataset } from './corpus.js';
import type { Construction, Provenance } from './construction.js';

export interface LanguageProgram {
  schemaVersion: 1;
  id: string;
  title: string;
  language: string;
  version: string;
  status: 'proposed' | 'in-progress' | 'review' | 'ready' | 'published' | 'paused';
  specPath: string;
  graphPath: string;
  competencyGraphPath: string;
  objectivesPath: string;
  packPath?: string;
  corpusPaths: string[];
  assessmentIds: string[];
  conversationIds: string[];
  audioRefs: string[];
  contributorProgramId: string;
  qualityStatus: 'unverified' | 'structural-only' | 'linguistically-reviewed' | 'empirically-tested';
  provenance: Provenance;
  limitations: string[];
}

export type CheckStatus = 'pass' | 'partial' | 'fail' | 'blocked' | 'not-applicable';

export interface ReadinessCheck {
  id: string;
  level: ValidationLevel | 'licensing' | 'operations';
  status: CheckStatus;
  detail: string;
  evidence: string[];
}

export interface ReadinessReport {
  programId: string;
  generatedFrom: string;
  checks: ReadinessCheck[];
  blockers: string[];
  gaps: (GraphGap | CompetencyGap)[];
  coverage: ReturnType<typeof graphCoverage>;
  claimBoundary: string[];
}

const isText = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isTexts = (x: unknown): x is string[] => Array.isArray(x) && x.every(isText);

export function validateLanguageProgram(input: unknown): { valid: boolean; errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { valid: false, errors: ['Language program must be an object'], warnings };
  const p = input as Partial<LanguageProgram> & Record<string, unknown>;
  if (p.schemaVersion !== 1) errors.push('Unsupported language program schemaVersion');
  if (!isText(p.id) || !/^PROG-[A-Z0-9-]+$/.test(p.id)) errors.push('Program ID must look like PROG-LANG-ES-01');
  for (const key of ['title', 'language', 'version', 'specPath', 'graphPath', 'competencyGraphPath', 'objectivesPath', 'contributorProgramId'] as const) if (!isText(p[key])) errors.push(`Program: ${key} is required`);
  if (!['proposed', 'in-progress', 'review', 'ready', 'published', 'paused'].includes(String(p.status))) errors.push('Program: invalid status');
  if (!['unverified', 'structural-only', 'linguistically-reviewed', 'empirically-tested'].includes(String(p.qualityStatus))) errors.push('Program: invalid qualityStatus');
  if (!isTexts(p.corpusPaths)) errors.push('Program: corpusPaths must be an explicit list');
  if (!isTexts(p.assessmentIds)) errors.push('Program: assessmentIds must be an explicit list');
  if (!isTexts(p.conversationIds)) errors.push('Program: conversationIds must be an explicit list');
  if (!isTexts(p.audioRefs)) errors.push('Program: audioRefs must be an explicit list');
  if (!isTexts(p.limitations) || !p.limitations.length) errors.push('Program: limitations are required');
  if (!p.provenance || !isText(p.provenance.author) || !isText(p.provenance.license)) errors.push('Program: provenance is required');
  if (p.status === 'ready' && p.qualityStatus === 'unverified') errors.push('Program cannot be ready while qualityStatus is unverified');
  if (p.status === 'published' && p.qualityStatus !== 'empirically-tested') warnings.push('Published program has no empirical learner evidence recorded');
  return { valid: errors.length === 0, errors, warnings };
}

export interface ProgramArtifacts {
  spec: LanguageSpec;
  graph: LanguageGraph;
  competencies: CompetencyGraph;
  objectives: LearningObjective[];
  pack?: Pack;
  corpora?: CorpusDataset[];
  constructions?: Construction[];
}

export function readinessReport(program: LanguageProgram, artifacts: ProgramArtifacts): ReadinessReport {
  const checks: ReadinessCheck[] = [];
  const blockers: string[] = [];
  const programValidation = validateLanguageProgram(program);
  checks.push({ id: 'program-contract', level: 'structural', status: programValidation.valid ? 'pass' : 'fail', detail: programValidation.valid ? 'Program contract validates' : programValidation.errors.join('; '), evidence: ['program fixture'] });
  const spec = validateLanguageSpec(artifacts.spec);
  checks.push({ id: 'language-spec', level: 'structural', status: spec.valid ? 'pass' : 'fail', detail: spec.valid ? `Spec ${artifacts.spec.id} declares ${artifacts.spec.writingSystems.length} writing system(s)` : spec.errors.join('; '), evidence: [`spec ${artifacts.spec.id}`] });
  const graph = validateLanguageGraph(artifacts.graph);
  checks.push({ id: 'language-graph', level: 'structural', status: graph.valid ? 'pass' : 'fail', detail: graph.valid ? `Graph ${artifacts.graph.id} validates` : graph.errors.join('; '), evidence: [`graph ${artifacts.graph.id}`] });
  const competencies = validateCompetencyGraph(artifacts.competencies, artifacts.graph);
  checks.push({ id: 'competency-graph', level: 'pedagogical', status: competencies.valid ? 'pass' : 'fail', detail: competencies.valid ? `Competency graph ${artifacts.competencies.id} validates` : competencies.errors.join('; '), evidence: [`competency graph ${artifacts.competencies.id}`] });
  const objectives = validateLearningObjectives(artifacts.objectives, artifacts.graph, artifacts.competencies);
  checks.push({ id: 'learning-objectives', level: 'pedagogical', status: objectives.valid ? 'pass' : 'fail', detail: objectives.valid ? `${artifacts.objectives.length} objectives validate` : objectives.errors.join('; '), evidence: ['objectives fixture'] });
  if (!artifacts.pack) {
    checks.push({ id: 'content-pack', level: 'structural', status: 'blocked', detail: 'No pack assigned to this program', evidence: [] });
    blockers.push('No content pack');
  } else {
    try {
      validatePack(artifacts.pack);
      checks.push({ id: 'content-pack', level: 'structural', status: 'pass', detail: `Pack ${artifacts.pack.id}@${artifacts.pack.version} validates`, evidence: [`pack ${artifacts.pack.id}`] });
      const match = specMatchesPack(artifacts.spec, artifacts.pack);
      checks.push({ id: 'spec-pack-consistency', level: 'structural', status: match.valid ? 'pass' : 'fail', detail: match.valid ? 'Spec and pack agree on language, script and direction' : match.errors.join('; '), evidence: ['spec + pack'] });
      const assessments = artifacts.pack.exercises.filter(e => e.partition === 'assessment');
      checks.push({ id: 'assessment-presence', level: 'independent-assessment', status: assessments.length ? 'partial' : 'fail', detail: assessments.length ? `${assessments.length} held-out item(s) exist; predictive validity is not established` : 'No held-out assessment items', evidence: assessments.map(e => e.id) });
      if (!assessments.length) blockers.push('No independent assessment items');
    } catch (error) {
      checks.push({ id: 'content-pack', level: 'structural', status: 'fail', detail: error instanceof Error ? error.message : 'Pack validation failed', evidence: [] });
      blockers.push('Pack invalid');
    }
  }
  for (const corpus of artifacts.corpora ?? []) {
    const c = validateCorpus(corpus, artifacts.graph);
    checks.push({ id: `corpus-${corpus.metadata.corpusId}`, level: 'linguistic', status: c.valid ? (corpus.metadata.rightsStatus === 'pending' ? 'blocked' : 'partial') : 'fail', detail: c.valid ? `${corpus.metadata.corpusId}@${corpus.metadata.version}: ${corpus.statistics.length} statistics; ${corpusLimitations(corpus).slice(-1)[0]}` : c.errors.join('; '), evidence: [corpus.metadata.license] });
    if (corpus.metadata.rightsStatus === 'pending') blockers.push(`Corpus rights pending: ${corpus.metadata.corpusId}`);
  }
  if (!(artifacts.corpora ?? []).length) checks.push({ id: 'corpus-evidence', level: 'linguistic', status: 'not-applicable', detail: 'No corpus assigned; no frequency claim may be made', evidence: [] });
  checks.push({ id: 'human-evidence', level: 'human-learner', status: program.qualityStatus === 'empirically-tested' ? 'partial' : 'blocked', detail: program.qualityStatus === 'empirically-tested' ? 'Empirical study exists; independent replication still required' : 'No human learner evidence for this program', evidence: [] });
  if (program.qualityStatus !== 'empirically-tested') blockers.push('No human learner evidence');
  const gaps = [...graphGaps(artifacts.graph), ...competencyGaps(artifacts.graph, artifacts.competencies, artifacts.objectives)];
  for (const gap of gaps) if (gap.severity === 'blocker' && !blockers.includes(gap.description)) blockers.push(gap.description);
  return {
    programId: program.id,
    generatedFrom: `${program.specPath}, ${program.graphPath}, ${program.competencyGraphPath}, ${program.objectivesPath}${program.packPath ? `, ${program.packPath}` : ''}`,
    checks,
    blockers: [...new Set(blockers)],
    gaps,
    coverage: graphCoverage(artifacts.graph),
    claimBoundary: [
      'Structural validation is not linguistic truth.',
      'Independent assessment items are not yet a validated assessment.',
      'No learner-facing claim is supported without L4 human learner evidence.',
      'Coverage counts are not mastery.'
    ]
  };
}

export function overallReadiness(report: ReadinessReport): CheckStatus {
  if (report.checks.some(c => c.status === 'fail')) return 'fail';
  if (report.blockers.length) return 'blocked';
  if (report.checks.some(c => c.status === 'partial')) return 'partial';
  return 'pass';
}

export function programGaps(program: LanguageProgram, artifacts: ProgramArtifacts): (GraphGap | CompetencyGap)[] {
  return [...graphGaps(artifacts.graph), ...competencyGaps(artifacts.graph, artifacts.competencies, artifacts.objectives)];
}

export function programSummary(program: LanguageProgram, artifacts: ProgramArtifacts): {
  id: string; language: string; status: string; qualityStatus: string; graphCoverage: ReturnType<typeof graphCoverage>; competencies: number; objectives: number; assessments: number; gaps: number; limitations: string[];
} {
  return {
    id: program.id,
    language: program.language,
    status: program.status,
    qualityStatus: program.qualityStatus,
    graphCoverage: graphCoverage(artifacts.graph),
    competencies: artifacts.competencies.nodes.length,
    objectives: artifacts.objectives.length,
    assessments: artifacts.pack?.exercises.filter(e => e.partition === 'assessment').length ?? program.assessmentIds.length,
    gaps: programGaps(program, artifacts).length,
    limitations: program.limitations
  };
}

export interface ProgramRegistryEntry {
  id: string;
  title: string;
  kind: 'language' | 'research' | 'infrastructure';
  language?: string;
  status: 'proposed' | 'in-progress' | 'review' | 'ready' | 'published' | 'paused';
  qualityStatus: LanguageProgram['qualityStatus'];
  artifacts: Record<string, string | string[]>;
  dependencies: string[];
  contributorProgramId?: string;
  evidence: Record<string, string | boolean>;
  limitations: string[];
}

export function validateProgramRegistryLegacy(input: unknown): { valid: boolean; errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { valid: false, errors: ['Program registry must be an object'], warnings };
  const r = input as { schemaVersion?: unknown; programs?: unknown; limitations?: unknown };
  if (r.schemaVersion !== 1) errors.push('Unsupported program registry schemaVersion');
  if (!Array.isArray(r.programs)) return { valid: false, errors: [...errors, 'Program registry: programs must be an array'], warnings };
  if (!isTexts(r.limitations) || !r.limitations.length) errors.push('Program registry: limitations are required');
  const ids = new Set<string>();
  for (const raw of r.programs) {
    const p = raw as Partial<ProgramRegistryEntry> & Record<string, unknown>;
    if (!isText(p.id) || !/^PROG-[A-Z0-9-]+$/.test(p.id)) errors.push(`Program registry: invalid program ID ${String(p.id)}`);
    else if (ids.has(p.id)) errors.push(`Program registry: duplicate program ${p.id}`);
    else ids.add(p.id);
    if (!isText(p.title)) errors.push(`Program ${String(p.id)}: title is required`);
    if (!['language', 'research', 'infrastructure'].includes(String(p.kind))) errors.push(`Program ${String(p.id)}: invalid kind`);
    if (!['proposed', 'in-progress', 'review', 'ready', 'published', 'paused'].includes(String(p.status))) errors.push(`Program ${String(p.id)}: invalid status`);
    if (!['unverified', 'structural-only', 'linguistically-reviewed', 'empirically-tested'].includes(String(p.qualityStatus))) errors.push(`Program ${String(p.id)}: invalid qualityStatus`);
    if (!p.artifacts || typeof p.artifacts !== 'object' || Array.isArray(p.artifacts)) errors.push(`Program ${String(p.id)}: artifacts are required`);
    if (!isTexts(p.dependencies)) errors.push(`Program ${String(p.id)}: dependencies must be an explicit list`);
    if (!p.evidence || typeof p.evidence !== 'object' || Array.isArray(p.evidence)) errors.push(`Program ${String(p.id)}: evidence must be an object`);
    if (!isTexts(p.limitations) || !p.limitations.length) errors.push(`Program ${String(p.id)}: limitations are required`);
    if (p.status === 'published' && p.qualityStatus !== 'empirically-tested') warnings.push(`Program ${String(p.id)}: published without empirical status`);
    if (p.qualityStatus === 'empirically-tested') warnings.push(`Program ${String(p.id)}: empirical status needs a linked study record`);
  }
  return { valid: errors.length === 0, errors, warnings };
}
