// Operational, gap-driven task generation.
//
// A task exists only if it has a concrete evidence requirement and output.
// Priorities are additive, bounded and explained per factor; no task is created
// to fill a dashboard. Dependencies are explicit and cycles are rejected.
import type {LanguageProgramProfile, ProgramRegistry, ResearchRequirement} from './program.js';
import type {ExpansionBatch} from './expansion.js';
import type {Provenance} from './construction.js';

export type OperationalTaskStatus = 'ready' | 'blocked' | 'complete';
export type OperationalTaskKind = 'research' | 'linguistic-review' | 'corpus-analysis' | 'competency-design' | 'assessment-design' | 'audio' | 'graph-bootstrap' | 'engineering-validation' | 'pronunciation-review' | 'expansion-review' | 'program-design';

export interface TaskPriorityFactors {
  /** 0-5: value to a learner if the task succeeds. */
  learnerValue: number;
  /** 0-5: importance for the scientific/linguistic validity of the program. */
  scientificImportance: number;
  /** 0-5: how many other tasks depend on this one. */
  dependencyCentrality: number;
  /** 0-5: quality of evidence currently available to execute the task. */
  evidenceQuality: number;
  /** 0-5: dependency readiness. */
  readiness: number;
  /** 0-5: how feasible independent verification of the output is. */
  verificationFeasibility: number;
  /** 0-5, inverted in the score: larger effort lowers priority. */
  effort: number;
}

export interface OperationalTask {
  id: string;
  programId: string;
  title: string;
  kind: OperationalTaskKind;
  status: OperationalTaskStatus;
  dependencies: string[];
  blockedBy: string[];
  evidenceNeeded: string[];
  expectedOutput: string;
  capabilities: string[];
  provenanceRequirement: string;
  priority: {
    score: number;
    band: 'P0' | 'P1' | 'P2';
    factors: TaskPriorityFactors;
    rationale: string;
  };
  limitations: string[];
}

export interface TaskPlan {
  schemaVersion: 1;
  id: string;
  inputs: Array<{path: string; role: string}>;
  tasks: OperationalTask[];
  summary: {
    total: number;
    ready: number;
    blocked: number;
    complete: number;
    byKind: Record<string, number>;
    topReady: string[];
  };
  limitations: string[];
  provenance: Provenance;
}

export interface TaskPlanValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const WEIGHTS: Record<keyof TaskPriorityFactors, number> = {
  learnerValue: 20,
  scientificImportance: 20,
  dependencyCentrality: 15,
  evidenceQuality: 15,
  readiness: 15,
  verificationFeasibility: 10,
  effort: 5,
};
const FACTOR_KEYS = Object.keys(WEIGHTS) as Array<keyof TaskPriorityFactors>;

const clamp = (n: number) => Math.max(0, Math.min(5, Math.round(n)));
const band = (score: number): 'P0' | 'P1' | 'P2' => score >= 70 ? 'P0' : score >= 50 ? 'P1' : 'P2';
const isText = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isTexts = (x: unknown): x is string[] => Array.isArray(x) && x.every(isText);

function score(factors: TaskPriorityFactors): number {
  let total = 0;
  for (const key of FACTOR_KEYS) {
    const value = key === 'effort' ? 5 - factors.effort : factors[key];
    total += value * WEIGHTS[key];
  }
  return Math.round((total / 5) * 10) / 10;
}

function explain(factors: TaskPriorityFactors): string {
  const parts = [
    `learner value ${factors.learnerValue}/5`,
    `scientific importance ${factors.scientificImportance}/5`,
    `dependency centrality ${factors.dependencyCentrality}/5`,
    `available evidence quality ${factors.evidenceQuality}/5`,
    `readiness ${factors.readiness}/5`,
    `verification feasibility ${factors.verificationFeasibility}/5`,
    `effort ${factors.effort}/5 (inverted)`,
  ];
  return `${parts.join('; ')}.`;
}

function makeTask(input: TaskSeed): OperationalTask {
  const factors = clampFactors(input.factors);
  const priorityScore = score(factors);
  return {
    id: input.id,
    programId: input.programId,
    title: input.title,
    kind: input.kind,
    status: input.status,
    dependencies: input.dependencies,
    blockedBy: input.blockedBy ?? [],
    evidenceNeeded: input.evidenceNeeded,
    expectedOutput: input.expectedOutput,
    capabilities: input.capabilities,
    provenanceRequirement: input.provenanceRequirement,
    priority: {score: priorityScore, band: band(priorityScore), factors, rationale: explain(factors)},
    limitations: input.limitations,
  };
}

function clampFactors(f: TaskPriorityFactors): TaskPriorityFactors {
  return Object.fromEntries(FACTOR_KEYS.map(key => [key, clamp(f[key])])) as unknown as TaskPriorityFactors;
}

type TaskSeed = Omit<OperationalTask, 'priority' | 'blockedBy'> & {factors: TaskPriorityFactors; blockedBy?: string[]};

const RESEARCH_KIND: Record<ResearchRequirement['status'], OperationalTaskStatus> = {
  answered: 'complete',
  blocked: 'blocked',
  'in-progress': 'ready',
  open: 'ready',
};

const RESEARCH_EFFORT: Record<ResearchRequirement['priority'], number> = {P0: 3, P1: 3, P2: 2};
const RESEARCH_LIMITATIONS = ['Research tasks are not learner experiments; they produce evidence requirements or reviewed findings.', 'No external contributor is assigned by this plan.'];

function researchTask(program: LanguageProgramProfile, requirement: ResearchRequirement, centrality: number): TaskSeed {
  const status = RESEARCH_KIND[requirement.status];
  return {
    id: `TASK-${requirement.id}`,
    programId: program.id,
    title: `Research: ${requirement.question}`,
    kind: 'research',
    status,
    dependencies: [],
    blockedBy: requirement.status === 'blocked' ? ['No cleared source or decision exists yet'] : [],
    evidenceNeeded: requirement.evidenceNeeded,
    expectedOutput: `A reviewed answer or an explicit "not answered" record for ${requirement.id}, with sources and limitations.`,
    capabilities: ['linguistic research', 'source evaluation'],
    provenanceRequirement: 'Every source needs licence, version, rights status and attribution before use.',
    factors: {
      learnerValue: program.primaryLearnerFacing ? 3 : 2,
      scientificImportance: requirement.priority === 'P0' ? 5 : requirement.priority === 'P1' ? 4 : 2,
      dependencyCentrality: centrality,
      evidenceQuality: requirement.status === 'blocked' ? 0 : 3,
      readiness: status === 'ready' ? 5 : status === 'complete' ? 5 : 1,
      verificationFeasibility: 2,
      effort: RESEARCH_EFFORT[requirement.priority],
    },
    limitations: RESEARCH_LIMITATIONS,
  };
}

function kindEffort(kind: OperationalTaskKind): number {
  if (kind === 'linguistic-review' || kind === 'pronunciation-review') return 3;
  if (kind === 'assessment-design' || kind === 'competency-design') return 2;
  if (kind === 'corpus-analysis' || kind === 'audio') return 1;
  return 3;
}

function assignmentTask(program: LanguageProgramProfile, assignment: LanguageProgramProfile['nextAssignments'][number], dependencyStatus: Map<string, OperationalTaskStatus>): TaskSeed {
  const blockedBy = assignment.dependsOn
    .filter(dep => dep.startsWith('RES-'))
    .filter(dep => dependencyStatus.get(`TASK-${dep}`) !== 'complete');
  const status: OperationalTaskStatus = assignment.status === 'complete' ? 'complete' : assignment.status === 'blocked' || blockedBy.length ? 'blocked' : 'ready';
  return {
    id: `TASK-${assignment.id}`,
    programId: program.id,
    title: assignment.title,
    kind: assignment.kind as OperationalTaskKind,
    status,
    dependencies: assignment.dependsOn.map(dep => (dep.startsWith('RES-') ? `TASK-${dep}` : dep)),
    blockedBy: assignment.status === 'blocked' ? ['Assignment is explicitly marked blocked by the program owner.'] : blockedBy.map(dep => `${dep} is not answered`),
    evidenceNeeded: assignment.evidenceNeeded,
    expectedOutput: assignment.expectedOutput,
    capabilities: assignment.capabilities,
    provenanceRequirement: 'Output must carry source, licence, reviewer ids and limitations before integration.',
    factors: {
      learnerValue: program.primaryLearnerFacing ? 4 : program.status === 'in-progress' ? 3 : 2,
      scientificImportance: assignment.priority === 'P0' ? 5 : assignment.priority === 'P1' ? 3 : 2,
      dependencyCentrality: 2,
      evidenceQuality: status === 'blocked' ? 1 : 2,
      readiness: status === 'ready' ? 5 : status === 'complete' ? 5 : 1,
      verificationFeasibility: assignment.kind === 'engineering-validation' ? 5 : 2,
      effort: kindEffort(assignment.kind as OperationalTaskKind),
    },
    limitations: ['Assignment readiness is operational, not evidence that the work can be completed without an expert.'],
  };
}

export interface TaskGenerationInput {
  registry: ProgramRegistry;
  expansions?: Array<{programId: string; batch: ExpansionBatch}>;
  corpus?: Array<{programId: string; derivation: {id: string; source?: {license?: string}; analysis?: {graphCrossCheck?: {missing?: Array<{form: string; unitId: string}>}}}}>;
}

/** Generate a bounded, explainable, dependency-aware plan from the registry. */
export function generateOperationalTasks(input: TaskGenerationInput): TaskPlan {
  const research: TaskSeed[] = [];
  const assignments: TaskSeed[] = [];
  const reverseCount = new Map<string, number>();
  for (const program of input.registry.programs) {
    for (const assignment of program.nextAssignments) {
      for (const dep of assignment.dependsOn) reverseCount.set(dep, (reverseCount.get(dep) ?? 0) + 1);
    }
  }
  for (const program of input.registry.programs) {
    for (const requirement of program.researchRequirements) {
      research.push(researchTask(program, requirement, clamp((reverseCount.get(requirement.id) ?? 0) * 2)));
    }
  }
  const researchStatus = new Map(research.map(t => [t.id, t.status]));
  for (const program of input.registry.programs) {
    for (const assignment of program.nextAssignments) assignments.push(assignmentTask(program, assignment, researchStatus));
  }

  const corpusTasks: TaskSeed[] = [];
  for (const entry of input.corpus ?? []) {
    const missing = entry.derivation.analysis?.graphCrossCheck?.missing ?? [];
    if (!missing.length) continue;
    corpusTasks.push({
      id: `TASK-CORPUS-${entry.programId.replace(/^PROG-LANG-/, '').replace(/-\d+$/, '')}-RECONCILE`,
      programId: entry.programId,
      title: `Reconcile ${missing.length} graph form(s) absent from the derived corpus statistics`,
      kind: 'corpus-analysis',
      status: 'ready',
      dependencies: [],
      blockedBy: [],
      evidenceNeeded: ['Derivation file and source commit', 'Inflection/multiword explanation', 'Human review'],
      expectedOutput: `Annotated reconciliation of ${missing.map(m => m.form).join(', ')}: inflected form, multiword, sample artefact or genuine gap.`,
      capabilities: ['corpus analysis', 'Spanish morphology'],
      provenanceRequirement: `${entry.derivation.id} is CC BY-SA 4.0; derived output must keep attribution and share-alike.`,
      factors: {learnerValue: 2, scientificImportance: 3, dependencyCentrality: 1, evidenceQuality: 3, readiness: 5, verificationFeasibility: 4, effort: 3},
      limitations: ['Absence from a lemma column is not evidence that a form is absent from Spanish.', 'Do not turn counts into a teaching order.'],
    });
  }

  const expansionTasks: TaskSeed[] = [];
  for (const entry of input.expansions ?? []) {
    const counts = new Map<string, number>();
    for (const candidate of entry.batch.candidates) counts.set(candidate.kind, (counts.get(candidate.kind) ?? 0) + 1);
    for (const [kind, count] of [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      if (kind === 'link') continue; // patchable links are handled by the review/integration pipeline
      const prefix = entry.programId.replace(/^PROG-LANG-/, '').replace(/-\d+$/, '');
      expansionTasks.push({
        id: `TASK-EXP-${prefix}-${kind.toUpperCase().replace(/[^A-Z0-9]+/g, '-')}`,
        programId: entry.programId,
        title: `Review ${count} ${kind} candidate(s) from ${entry.batch.id}`,
        kind: 'expansion-review',
        status: 'ready',
        dependencies: [],
        blockedBy: [],
        evidenceNeeded: ['Candidate batch', 'Reviewed source or explicit rejection reason'],
        expectedOutput: `Decisions for ${count} candidate(s), with accepted patches or documented rejections; no confidence upgrades without evidence.`,
        capabilities: ['linguistic review', 'graph curation'],
        provenanceRequirement: 'Candidates remain synthetic until reviewed; integrated patches keep their original provenance status.',
        factors: {learnerValue: 2, scientificImportance: 3, dependencyCentrality: 1, evidenceQuality: 2, readiness: 5, verificationFeasibility: 4, effort: 2},
        limitations: ['Candidate extraction is not linguistic analysis.', 'Review task completion does not imply learner efficacy.'],
      });
    }
  }

  const tasks = [...research, ...assignments, ...corpusTasks, ...expansionTasks].map(makeTask);
  tasks.sort((a, b) => b.priority.score - a.priority.score || a.id.localeCompare(b.id));
  const byKind: Record<string, number> = {};
  for (const task of tasks) byKind[task.kind] = (byKind[task.kind] ?? 0) + 1;
  const topReady = tasks.filter(t => t.status === 'ready').slice(0, 5).map(t => t.id);
  return {
    schemaVersion: 1,
    id: 'TASKPLAN-001',
    inputs: [
      {path: 'languages/programs.json', role: 'program registry, research requirements and assignments'},
      ...(input.expansions ?? []).map(e => ({path: `languages/expansions/${e.batch.id.toLowerCase()}.json`, role: 'expansion candidates'})),
      ...(input.corpus ?? []).map(c => ({path: 'corpora/derived/ud-es-gsd.json', role: 'derived corpus statistics'})),
    ],
    tasks,
    summary: {
      total: tasks.length,
      ready: tasks.filter(t => t.status === 'ready').length,
      blocked: tasks.filter(t => t.status === 'blocked').length,
      complete: tasks.filter(t => t.status === 'complete').length,
      byKind,
      topReady,
    },
    limitations: [
      'A task plan is a proposal, not an assignment to a person or external contributor.',
      'Scores are deterministic heuristics, not measured learner value or scientific impact.',
      'Blocked tasks stay in the plan so dependencies remain visible; they are not a backlog to be cleared by volume.',
      'No task claims a complete course, proven efficacy or independent review that has not happened.',
    ],
    provenance: {
      author: 'Open Language contributors / scripts/operational-tasks.mjs',
      license: 'CC BY 4.0',
      reviewStatus: 'synthetic',
      notes: 'Generated from the program registry, expansion candidates and a rights-cleared corpus derivation.',
      limitations: ['Generated plan; review before claiming any priority as external truth.'],
    },
  };
}

export function validateTaskPlan(input: unknown): TaskPlanValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {valid: false, errors: ['Task plan must be an object'], warnings};
  const plan = input as Partial<TaskPlan> & Record<string, unknown>;
  if (plan.schemaVersion !== 1) errors.push('Unsupported task plan schemaVersion');
  if (!isText(plan.id) || !/^TASKPLAN-[A-Z0-9-]+$/.test(plan.id)) errors.push('Task plan needs a TASKPLAN-* ID');
  if (!Array.isArray(plan.tasks) || !plan.tasks.length) return {valid: false, errors: [...errors, 'Task plan needs tasks'], warnings};
  if (!isTexts(plan.limitations) || !plan.limitations.length) errors.push('Task plan needs limitations');
  const ids = new Set<string>();
  for (const task of plan.tasks as OperationalTask[]) {
    const prefix = `Task ${String(task?.id)}`;
    if (!task || typeof task !== 'object') { errors.push('Task must be an object'); continue; }
    if (!isText(task.id) || !/^TASK-[A-Z0-9-]+$/.test(task.id)) errors.push(`${prefix}: invalid ID`);
    else if (ids.has(task.id)) errors.push(`${prefix}: duplicate ID`);
    else ids.add(task.id);
    if (!isText(task.programId)) errors.push(`${prefix}: programId required`);
    if (!isText(task.title) || !isTexts(task.capabilities) || !task.capabilities.length) errors.push(`${prefix}: title/capabilities required`);
    if (!isTexts(task.evidenceNeeded) || !task.evidenceNeeded.length) errors.push(`${prefix}: evidenceNeeded required (no dashboard filler)`);
    if (!isText(task.expectedOutput) || !isText(task.provenanceRequirement)) errors.push(`${prefix}: output and provenance requirement required`);
    if (!isTexts(task.limitations) || !task.limitations.length) errors.push(`${prefix}: limitations required`);
    if (!['ready', 'blocked', 'complete'].includes(String(task.status))) errors.push(`${prefix}: invalid status`);
    if (!task.priority || typeof task.priority.score !== 'number') errors.push(`${prefix}: priority required`);
    else {
      for (const key of FACTOR_KEYS) {
        const value = task.priority.factors?.[key];
        if (typeof value !== 'number' || value < 0 || value > 5) errors.push(`${prefix}: factor ${key} must be 0-5`);
      }
      if (Math.abs(score(task.priority.factors) - task.priority.score) > 0.05) errors.push(`${prefix}: priority score does not match its factors`);
      if (task.priority.band !== band(task.priority.score)) errors.push(`${prefix}: priority band does not match score`);
      if (!isText(task.priority.rationale)) errors.push(`${prefix}: priority rationale required`);
    }
  }
  for (const task of plan.tasks as OperationalTask[]) {
    for (const dep of task.dependencies ?? []) if (!ids.has(dep)) errors.push(`Task ${task.id}: unknown dependency ${dep}`);
    if (task.status === 'ready' && task.blockedBy?.length) errors.push(`Task ${task.id}: ready task lists blockers`);
    if (task.status === 'blocked' && !task.dependencies?.length && !task.blockedBy?.length) warnings.push(`Task ${task.id}: blocked without a recorded dependency or blocker`);
  }
  // Cycle detection.
  const byId = new Map((plan.tasks as OperationalTask[]).map(t => [t.id, t]));
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const visit = (id: string): void => {
    if (visited.has(id)) return;
    if (visiting.has(id)) { errors.push(`Task dependency cycle at ${id}`); return; }
    visiting.add(id);
    for (const dep of byId.get(id)?.dependencies ?? []) if (byId.has(dep)) visit(dep);
    visiting.delete(id);
    visited.add(id);
  };
  for (const id of byId.keys()) visit(id);
  if ((plan.tasks as OperationalTask[]).some(t => /dashboard|leaderboard/i.test(t.title))) warnings.push('Task titles must not be dashboard filler');
  if (plan.summary) {
    const tasks = plan.tasks as OperationalTask[];
    if (plan.summary.total !== tasks.length) errors.push('Summary total does not match tasks');
    if (plan.summary.ready !== tasks.filter(t => t.status === 'ready').length) errors.push('Summary ready count does not match tasks');
    if (plan.summary.blocked !== tasks.filter(t => t.status === 'blocked').length) errors.push('Summary blocked count does not match tasks');
  }
  return {valid: errors.length === 0, errors, warnings};
}
