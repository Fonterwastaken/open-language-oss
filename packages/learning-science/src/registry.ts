// The scientific problem registry is machine-readable so that documents,
// research programs, experiments and code can share stable identifiers.
import type { EvidenceLevel } from './claims.js';

export const SCIENCE_DOMAINS = [
  'acquisition',
  'interlanguage',
  'transfer',
  'probabilistic',
  'fluency',
  'phonology',
  'input',
  'compositional',
  'optimal-teaching',
  'motivation',
  'pragmatics',
  'causal-evaluation',
  'governance',
  'agents'
] as const;
export type ScienceDomain = (typeof SCIENCE_DOMAINS)[number];

export type TheoryStatus = 'contested' | 'plausible' | 'supported-weakly' | 'partially-disconfirmed';
export type QuestionStatus = 'open' | 'partially-answered' | 'contested' | 'answered';

export interface TheoryRecord {
  id: string;
  name: string;
  summary: string;
  status: TheoryStatus;
  evidenceLevel: EvidenceLevel;
  sources: string[];
  /** Explicitly false unless causal-human evidence and independent replication exist. */
  settled: false;
}

export interface ResearchQuestion {
  id: string;
  question: string;
  status: QuestionStatus;
}

export interface ProblemDependency {
  on: string;
  relation: 'requires' | 'informs' | 'evaluated-by';
}

export interface MeasurementRecord {
  id: string;
  construct: string;
  instrument: string;
  evidenceLevel: EvidenceLevel;
  limitations: string[];
}

export interface ContributorProgram {
  roles: string[];
  deliverables: string[];
  verification: string[];
  nonGoals: string[];
}

export interface ScienceProblem {
  id: string;
  domain: ScienceDomain;
  title: string;
  responsibility: string;
  problem: string;
  requiresCompetingTheories: boolean;
  researchQuestions: ResearchQuestion[];
  theories: TheoryRecord[];
  dependencies: ProblemDependency[];
  packageMapping: string[];
  existingMechanisms: string[];
  contractsNow: string[];
  evidenceStatus: {
    level: EvidenceLevel;
    summary: string;
    limitations: string[];
    lastReviewed: string;
  };
  measurements: MeasurementRecord[];
  failureModes: string[];
  revisionCriteria: string[];
  roadmapMilestone: string;
  contributorProgram: ContributorProgram;
}

export interface ScienceRegistry {
  schemaVersion: 1;
  reviewedAt: string;
  problems: ScienceProblem[];
}

const KNOWN_PACKAGES = new Set([
  'language-ir',
  'learning-science',
  'learning-runtime',
  'learner-experience',
  'speech-core',
  'storage',
  'science-data',
  'docs'
]);

const isNonEmptyString = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isStringArray = (x: unknown): x is string[] => Array.isArray(x) && x.every(isNonEmptyString);

export function validateScienceRegistry(
  input: unknown,
  knownContracts?: ReadonlySet<string>
): ScienceRegistry {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Science registry must be an object');
  const registry = input as ScienceRegistry;
  if (registry.schemaVersion !== 1) throw new Error('Unsupported science registry schemaVersion');
  if (!isNonEmptyString(registry.reviewedAt) || Number.isNaN(Date.parse(registry.reviewedAt))) {
    throw new Error('Science registry needs an ISO reviewedAt date');
  }
  if (!Array.isArray(registry.problems) || registry.problems.length === 0) throw new Error('Science registry needs problems');
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const p of registry.problems) {
    if (!p || typeof p !== 'object') {
      errors.push('Problem must be an object');
      continue;
    }
    if (!/^SCI-[A-Z]{3}-\d{3}$/.test(p.id)) errors.push(`Invalid problem ID: ${p.id}`);
    if (ids.has(p.id)) errors.push(`Duplicate problem ID: ${p.id}`);
    ids.add(p.id);
  }
  const idSet = new Set(registry.problems.map(p => p.id));
  for (const p of registry.problems) {
    if (!SCIENCE_DOMAINS.includes(p.domain)) errors.push(`${p.id}: unknown domain ${p.domain}`);
    for (const field of ['title', 'responsibility', 'problem'] as const) {
      if (!isNonEmptyString(p[field])) errors.push(`${p.id}: ${field} is required`);
    }
    if (typeof p.requiresCompetingTheories !== 'boolean') errors.push(`${p.id}: requiresCompetingTheories must be explicit`);
    if (!Array.isArray(p.researchQuestions) || !p.researchQuestions.length) errors.push(`${p.id}: research questions are required`);
    else {
      const qids = new Set<string>();
      for (const q of p.researchQuestions) {
        if (!/^RQ\d+$/.test(q.id)) errors.push(`${p.id}: invalid research question ID ${q.id}`);
        if (qids.has(q.id)) errors.push(`${p.id}: duplicate research question ${q.id}`);
        qids.add(q.id);
        if (!isNonEmptyString(q.question)) errors.push(`${p.id}/${q.id}: question is empty`);
        if (!['open', 'partially-answered', 'contested', 'answered'].includes(q.status)) {
          errors.push(`${p.id}/${q.id}: invalid status`);
        }
      }
    }
    if (!Array.isArray(p.theories) || !p.theories.length) errors.push(`${p.id}: theories or competing explanations are required`);
    else {
      const tids = new Set<string>();
      for (const t of p.theories) {
        if (!/^TH-[A-Z0-9-]{2,40}$/.test(t.id)) errors.push(`${p.id}: invalid theory ID ${t.id}`);
        if (tids.has(t.id)) errors.push(`${p.id}: duplicate theory ${t.id}`);
        tids.add(t.id);
        if (!isNonEmptyString(t.name) || !isNonEmptyString(t.summary)) errors.push(`${p.id}/${t.id}: theory text is empty`);
        if (!['contested', 'plausible', 'supported-weakly', 'partially-disconfirmed'].includes(t.status)) {
          errors.push(`${p.id}/${t.id}: invalid theory status`);
        }
        if (!isStringArray(t.sources)) errors.push(`${p.id}/${t.id}: sources must be a string array`);
        if (t.settled !== false) errors.push(`${p.id}/${t.id}: contested theories must never be marked settled`);
      }
      if (p.requiresCompetingTheories && new Set(p.theories.map(t => t.id)).size < 2) {
        errors.push(`${p.id}: at least two competing explanations are required`);
      }
    }
    if (!Array.isArray(p.dependencies)) errors.push(`${p.id}: dependencies must be an array`);
    else {
      for (const d of p.dependencies) {
        if (!idSet.has(d.on)) errors.push(`${p.id}: unknown dependency ${d.on}`);
        if (d.on === p.id) errors.push(`${p.id}: self-dependency is invalid`);
        if (!['requires', 'informs', 'evaluated-by'].includes(d.relation)) errors.push(`${p.id}: invalid dependency relation`);
      }
    }
    if (!isStringArray(p.packageMapping) || !p.packageMapping.length) errors.push(`${p.id}: package mapping is required`);
    else for (const name of p.packageMapping) if (!KNOWN_PACKAGES.has(name)) errors.push(`${p.id}: unknown package ${name}`);
    if (!isStringArray(p.existingMechanisms)) errors.push(`${p.id}: existing mechanisms must be listed`);
    if (!isStringArray(p.contractsNow)) errors.push(`${p.id}: contract list must be explicit`);
    else if (knownContracts) {
      for (const id of p.contractsNow) if (!knownContracts.has(id)) errors.push(`${p.id}: unknown contract ${id}`);
    }
    const evidence = p.evidenceStatus;
    if (!evidence || !['none', 'theory', 'simulation', 'observational', 'causal-human'].includes(evidence.level)) {
      errors.push(`${p.id}: evidence level is required`);
    } else {
      if (!isNonEmptyString(evidence.summary)) errors.push(`${p.id}: evidence summary is required`);
      if (!isStringArray(evidence.limitations) || !evidence.limitations.length) errors.push(`${p.id}: evidence limitations are required`);
      if (!isNonEmptyString(evidence.lastReviewed) || Number.isNaN(Date.parse(evidence.lastReviewed))) {
        errors.push(`${p.id}: lastReviewed must be an ISO date`);
      }
    }
    if (!Array.isArray(p.measurements) || !p.measurements.length) errors.push(`${p.id}: required measurements are missing`);
    else for (const m of p.measurements) {
      if (!isNonEmptyString(m.id) || !isNonEmptyString(m.construct) || !isNonEmptyString(m.instrument)) {
        errors.push(`${p.id}: measurement fields are required`);
      }
      if (!['none', 'theory', 'simulation', 'observational', 'causal-human'].includes(m.evidenceLevel)) {
        errors.push(`${p.id}/${m.id}: invalid measurement evidence level`);
      }
      if (!isStringArray(m.limitations) || !m.limitations.length) errors.push(`${p.id}/${m.id}: measurement limitations are required`);
    }
    if (!isStringArray(p.failureModes) || !p.failureModes.length) errors.push(`${p.id}: failure modes are required`);
    if (!isStringArray(p.revisionCriteria) || !p.revisionCriteria.length) errors.push(`${p.id}: revision criteria are required`);
    if (!/^M[0-5]-[A-Z-]+$/.test(p.roadmapMilestone)) errors.push(`${p.id}: invalid roadmap milestone ${p.roadmapMilestone}`);
    const program = p.contributorProgram;
    if (!program || !isStringArray(program.roles) || !program.roles.length) errors.push(`${p.id}: contributor roles are required`);
    else {
      if (!isStringArray(program.deliverables) || !program.deliverables.length) errors.push(`${p.id}: contributor deliverables are required`);
      if (!isStringArray(program.verification) || !program.verification.length) errors.push(`${p.id}: contributor verification is required`);
      if (!isStringArray(program.nonGoals) || !program.nonGoals.length) errors.push(`${p.id}: contributor non-goals are required`);
    }
  }
  detectCycles(registry.problems, errors);
  if (errors.length) throw new Error(`Invalid science registry:\n${errors.join('\n')}`);
  return registry;
}

function detectCycles(problems: readonly ScienceProblem[], errors: string[]): void {
  const graph = new Map(problems.map(p => [p.id, p.dependencies.map(d => d.on)]));
  const visiting = new Set<string>();
  const done = new Set<string>();
  const visit = (id: string): void => {
    if (visiting.has(id)) {
      errors.push(`Dependency cycle at ${id}`);
      return;
    }
    if (done.has(id)) return;
    visiting.add(id);
    for (const next of graph.get(id) ?? []) visit(next);
    visiting.delete(id);
    done.add(id);
  };
  for (const id of graph.keys()) visit(id);
}

/** Deterministic topological order. Dependencies precede dependants. */
export function dependencyOrder(registry: ScienceRegistry): string[] {
  const remaining = new Map(registry.problems.map(p => [p.id, new Set(p.dependencies.map(d => d.on))]));
  const order: string[] = [];
  while (remaining.size) {
    const ready = [...remaining.entries()]
      .filter(([, deps]) => deps.size === 0)
      .map(([id]) => id)
      .sort();
    if (!ready.length) throw new Error('Dependency cycle prevents ordering');
    for (const id of ready) {
      order.push(id);
      remaining.delete(id);
    }
    for (const deps of remaining.values()) for (const id of ready) deps.delete(id);
  }
  return order;
}

export function problemsByPackage(registry: ScienceRegistry, packageName: string): ScienceProblem[] {
  return registry.problems
    .filter(p => p.packageMapping.includes(packageName))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function problemsByMilestone(registry: ScienceRegistry): Record<string, ScienceProblem[]> {
  const out: Record<string, ScienceProblem[]> = {};
  for (const p of registry.problems) (out[p.roadmapMilestone] ??= []).push(p);
  for (const key of Object.keys(out)) out[key].sort((a, b) => a.id.localeCompare(b.id));
  return out;
}

export function unresolvedDependencies(registry: ScienceRegistry): { id: string; missing: string[] }[] {
  const ids = new Set(registry.problems.map(p => p.id));
  return registry.problems
    .map(p => ({ id: p.id, missing: p.dependencies.map(d => d.on).filter(on => !ids.has(on)) }))
    .filter(x => x.missing.length);
}

export function contractUsage(registry: ScienceRegistry): Record<string, string[]> {
  const usage: Record<string, string[]> = {};
  for (const p of registry.problems) {
    for (const id of p.contractsNow) (usage[id] ??= []).push(p.id);
  }
  for (const key of Object.keys(usage)) usage[key].sort();
  return usage;
}

/** Baseline integrity audit used by CI and authoring checks. */
export function auditRegistry(registry: ScienceRegistry): {
  problems: number;
  domains: number;
  theories: number;
  openQuestions: number;
  byEvidence: Record<string, number>;
  warnings: string[];
} {
  const byEvidence: Record<string, number> = {};
  for (const p of registry.problems) byEvidence[p.evidenceStatus.level] = (byEvidence[p.evidenceStatus.level] ?? 0) + 1;
  const warnings: string[] = [];
  if ((byEvidence['causal-human'] ?? 0) === 0) {
    warnings.push('No problem currently has causal human evidence; do not present any mechanism as established.');
  }
  for (const p of registry.problems) {
    if (p.requiresCompetingTheories && p.theories.length < 2) warnings.push(`${p.id}: competing explanations are missing`);
  }
  return {
    problems: registry.problems.length,
    domains: new Set(registry.problems.map(p => p.domain)).size,
    theories: registry.problems.reduce((n, p) => n + p.theories.length, 0),
    openQuestions: registry.problems.reduce(
      (n, p) => n + p.researchQuestions.filter(q => q.status === 'open' || q.status === 'contested').length,
      0
    ),
    byEvidence,
    warnings
  };
}
