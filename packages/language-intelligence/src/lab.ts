// Open Language Lab contracts: a public, read-only research interface kept
// separate from the learner app. Lab data says what is known, what is missing
// and how it was verified. Empty activity is shown as empty, never fabricated.
import type { CompetencyGap } from './competency.js';
import type { CorpusDataset } from './corpus.js';
import type { GraphGap } from './graph.js';
import type { ContributorTask, TaskStatus } from './tasks.js';

export interface LabProgramSummary {
  id: string;
  title: string;
  language: string;
  status: string;
  qualityStatus: string;
  graphCoverage: Record<string, number>;
  competencies: number;
  objectives: number;
  assessments: number;
  gaps: number;
  limitations: string[];
}

export interface LabGapSummary {
  id: string;
  kind: string;
  severity: 'blocker' | 'high' | 'medium' | 'low';
  description: string;
  nodeIds: string[];
  suggestedCapability: string;
}

export interface LabCorpusSummary {
  corpusId: string;
  version: string;
  language: string;
  kind: string;
  license: string;
  rightsStatus: string;
  sampleSize: number;
  sampleUnit: string;
  statistics: number;
  publishable: boolean;
  limitations: string[];
}

export interface LabActivity {
  at: string;
  kind: 'submission' | 'review' | 'acceptance' | 'rejection' | 'proposal';
  taskId: string;
  summary: string;
}

export interface LabSnapshot {
  schemaVersion: 1;
  dataVersion: string;
  readOnly: true;
  synthetic: boolean;
  noLearnerData: true;
  generatedFrom: string[];
  programs: LabProgramSummary[];
  gaps: LabGapSummary[];
  tasks: { total: number; byStatus: Record<TaskStatus | 'total', number>; byKind: Record<string, number> };
  corpora: LabCorpusSummary[];
  verification: { levels: string[]; statuses: Record<string, number>; note: string };
  activity: LabActivity[];
  limitations: string[];
}

export interface LabInput {
  dataVersion: string;
  synthetic: boolean;
  generatedFrom: string[];
  programs: LabProgramSummary[];
  gaps: (GraphGap | CompetencyGap)[];
  tasks: ContributorTask[];
  corpora: CorpusDataset[];
  activity?: LabActivity[];
  verificationLevels?: string[];
  limitations?: string[];
}

export function buildLabSnapshot(input: LabInput): LabSnapshot {
  const byStatus: Record<TaskStatus | 'total', number> = { total: input.tasks.length, proposed: 0, approved: 0, available: 0, leased: 0, review: 0, accepted: 0, rejected: 0, blocked: 0 };
  const byKind: Record<string, number> = {};
  for (const task of input.tasks) { byStatus[task.status] += 1; byKind[task.kind] = (byKind[task.kind] ?? 0) + 1; }
  const statuses: Record<string, number> = {};
  for (const program of input.programs) statuses[program.qualityStatus] = (statuses[program.qualityStatus] ?? 0) + 1;
  return {
    schemaVersion: 1,
    dataVersion: input.dataVersion,
    readOnly: true,
    synthetic: input.synthetic,
    noLearnerData: true,
    generatedFrom: [...input.generatedFrom].sort(),
    programs: input.programs,
    gaps: input.gaps.map(g => ({ id: g.id, kind: g.kind, severity: g.severity, description: g.description, nodeIds: g.nodeIds, suggestedCapability: g.suggestedCapability })),
    tasks: { total: input.tasks.length, byStatus, byKind },
    corpora: input.corpora.map(c => ({
      corpusId: c.metadata.corpusId,
      version: c.metadata.version,
      language: c.metadata.language,
      kind: c.metadata.kind,
      license: c.metadata.license,
      rightsStatus: c.metadata.rightsStatus,
      sampleSize: c.metadata.sampleSize,
      sampleUnit: c.metadata.sampleUnit,
      statistics: c.statistics.length,
      publishable: c.metadata.rightsStatus === 'cleared' || c.metadata.kind === 'synthetic',
      limitations: c.metadata.limitations
    })),
    verification: {
      levels: input.verificationLevels ?? ['L0 structural', 'L1 linguistic', 'L2 pedagogical', 'L3 independent assessment', 'L4 human learner evidence'],
      statuses,
      note: 'Counts describe recorded program status, not independent verification. L4 evidence is absent unless a program says otherwise.'
    },
    activity: input.activity ?? [],
    limitations: [
      'Read-only research snapshot; no learner data or private contributor records.',
      ...(input.synthetic ? ['Programs, gaps and corpus statistics come from synthetic repository fixtures.'] : []),
      'Empty activity means no recorded activity, not hidden activity.',
      ...(input.limitations ?? [])
    ]
  };
}

/** Public task view for Lab/MCP: no lease identifiers, contributor identities or
 * private context. Context is reduced to provenance-safe metadata. */
export function publicTaskSummary(task: ContributorTask): {
  id: string; programId: string; language: string; kind: string; objective: string; status: string;
  riskLevel: string; dependencies: string[]; capabilities: string[]; acceptanceCriteria: string[];
  evidenceRequirements: string[]; verificationProcedure: string; roadmapMilestone: string; limitations: string[];
} {
  return {
    id: task.id,
    programId: task.programId,
    language: task.language,
    kind: task.kind,
    objective: task.objective,
    status: task.status,
    riskLevel: task.riskLevel,
    dependencies: task.dependencies,
    capabilities: task.capabilities,
    acceptanceCriteria: task.acceptanceCriteria,
    evidenceRequirements: task.evidenceRequirements,
    verificationProcedure: task.verificationProcedure,
    roadmapMilestone: task.roadmapMilestone,
    limitations: task.limitations
  };
}
