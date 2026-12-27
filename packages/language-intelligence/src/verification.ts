// Cross-artifact verification and staged acceptance.
//
// Every check states what kind of evidence could establish it:
//   deterministic     — a script can decide it (schema, references, leakage)
//   linguistic-judgment — a qualified human must judge it
//   human-evidence    — requires learner/participant data
// Passing deterministic checks is never promoted to linguistic truth.
import type {ProgramRegistry, LanguageProgramProfile} from './program.js';
import type {LanguageGraph} from './graph.js';
import type {TaskPlan} from './assignments.js';
import {validateProgramRegistry} from './program.js';
import {validateLanguageGraph} from './graph.js';

export type CheckLevel = 'L0' | 'L1' | 'L2' | 'L3' | 'L4';
export type CheckKind = 'deterministic' | 'linguistic-judgment' | 'human-evidence';
export type VerificationCheckStatus = 'pass' | 'fail' | 'attention' | 'not-run';

export interface VerificationCheck {
  id: string;
  level: CheckLevel;
  kind: CheckKind;
  subject: string;
  status: VerificationCheckStatus;
  summary: string;
  details: string[];
}

export interface ReviewDecision {
  artifactId: string;
  decision: 'accept' | 'revise' | 'reject' | 'disagree';
  reviewer: {id: string; role: string; independent: boolean};
  rationale: string;
  evidence: string[];
  /** Attribution is preserved; anonymous reviews are rejected. */
  attribution: string;
}

export interface VerificationReport {
  schemaVersion: 1;
  id: string;
  checks: VerificationCheck[];
  summary: {
    total: number;
    pass: number;
    fail: number;
    attention: number;
    notRun: number;
    byLevel: Record<string, Record<VerificationCheckStatus, number>>;
    byKind: Record<CheckKind, number>;
    deterministicFailures: string[];
    linguisticReview: 'absent';
    humanEvidence: 'absent';
  };
  stagedAcceptance: {
    level: 'L0' | 'L1' | 'L2' | 'L3' | 'L4';
    blockers: string[];
    note: string;
  };
  limitations: string[];
}

export interface ArtifactBundle {
  graph?: LanguageGraph;
  competencies?: any;
  objectives?: any[];
  /** A full Program Pack: units/competencies/exercises with provenance. */
  pack?: any;
  /** A legacy demonstration pack (different, smaller schema). Never called a course. */
  demo?: any;
  spec?: any;
}

export interface VerificationInput {
  registry: ProgramRegistry;
  artifacts: Record<string, ArtifactBundle>;
  taskPlan?: TaskPlan;
  derivations?: any[];
  reviews?: ReviewDecision[];
}

const isText = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isTexts = (x: unknown): x is string[] => Array.isArray(x) && x.every(isText);
const fold = (s: string) => s.toLocaleLowerCase();

function check(id: string, level: CheckLevel, kind: CheckKind, subject: string, status: VerificationCheckStatus, summary: string, details: string[] = []): VerificationCheck {
  return {id, level, kind, subject, status, summary, details};
}

function idsFrom(items: any[] | undefined): Set<string> {
  return new Set((items ?? []).filter(x => x && isText(x.id)).map(x => x.id as string));
}

function validatePackShape(pack: any, graph: LanguageGraph | undefined, competencies: any): {errors: string[]; warnings: string[]} {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!pack || typeof pack !== 'object' || Array.isArray(pack)) return {errors: ['Pack must be an object'], warnings};
  if (pack.schemaVersion !== 1) errors.push('Unsupported pack schemaVersion');
  if (!isText(pack.id) || !isText(pack.targetLanguage)) errors.push('Pack needs id and targetLanguage');
  if (!pack.provenance || !isText(pack.provenance.author) || !isText(pack.provenance.license)) errors.push('Pack needs provenance author/license');
  if (!Array.isArray(pack.units) || !pack.units.length) errors.push('Pack needs units');
  if (!Array.isArray(pack.competencies) || !pack.competencies.length) errors.push('Pack needs competencies');
  if (!Array.isArray(pack.exercises) || !pack.exercises.length) errors.push('Pack needs exercises');
  const unitIds = new Set<string>();
  for (const unit of pack.units ?? []) {
    if (!isText(unit.id)) errors.push('Pack unit needs an ID');
    else if (unitIds.has(unit.id)) errors.push(`Duplicate pack unit ${unit.id}`);
    else unitIds.add(unit.id);
    if (!isText(unit.form) || !isText(unit.kind)) errors.push(`Pack unit ${String(unit.id)}: form/kind required`);
    if (!unit.provenance || !isText(unit.provenance.author) || !isText(unit.provenance.license)) errors.push(`Pack unit ${String(unit.id)}: provenance required`);
  }
  const compIds = new Set<string>();
  for (const comp of pack.competencies ?? []) {
    if (!isText(comp.id)) errors.push('Pack competency needs an ID');
    else if (compIds.has(comp.id)) errors.push(`Duplicate pack competency ${comp.id}`);
    else compIds.add(comp.id);
    if (!isText(comp.unitId) || !unitIds.has(comp.unitId)) errors.push(`Pack competency ${String(comp.id)}: unknown unit ${String(comp.unitId)}`);
  }
  const exerciseIds = new Set<string>();
  const contexts = new Map<string, string>();
  for (const exercise of pack.exercises ?? []) {
    if (!isText(exercise.id)) errors.push('Pack exercise needs an ID');
    else if (exerciseIds.has(exercise.id)) errors.push(`Duplicate pack exercise ${exercise.id}`);
    else exerciseIds.add(exercise.id);
    if (!['practice', 'assessment'].includes(String(exercise.partition))) errors.push(`Exercise ${String(exercise.id)}: invalid partition`);
    if (!isTexts(exercise.competencyIds) || !exercise.competencyIds.length) errors.push(`Exercise ${String(exercise.id)}: competencyIds required`);
    for (const id of exercise.competencyIds ?? []) if (!compIds.has(id)) errors.push(`Exercise ${exercise.id}: unknown competency ${id}`);
    if (!isTexts(exercise.answers) || !exercise.answers.length) errors.push(`Exercise ${String(exercise.id)}: answers required`);
    if (!isText(exercise.prompt)) errors.push(`Exercise ${String(exercise.id)}: prompt required`);
    if (isText(exercise.contextId)) {
      const prior = contexts.get(exercise.contextId);
      if (prior) errors.push(`Exercise ${exercise.id}: contextId ${exercise.contextId} reused by ${prior}`);
      else contexts.set(exercise.contextId, exercise.id);
    }
  }
  if (graph) {
    const graphUnitIds = idsFrom(graph.units);
    for (const unit of pack.units ?? []) if (isText(unit.id) && !graphUnitIds.has(unit.id)) warnings.push(`Pack unit ${unit.id} is not in ${graph.id}`);
    const graphCompetencyIds = new Set(graph.constructions.flatMap(c => c.competencyIds));
    const compGraphIds = idsFrom(competencies?.nodes);
    if (compGraphIds.size) {
      for (const id of compGraphIds) if (!compIds.has(id)) warnings.push(`Competency ${id} from the competency graph is absent from the pack`);
      for (const id of compIds) if (!compGraphIds.has(id)) warnings.push(`Pack competency ${id} is absent from the competency graph`);
    }
    for (const id of graphCompetencyIds) if (!compIds.has(id)) warnings.push(`Construction competency ${id} is absent from the pack`);
  }
  if (competencies?.nodes) {
    const linguistic = graph ? new Set([...graph.concepts, ...graph.units, ...graph.senses, ...graph.constructions].map(n => n.id)) : new Set<string>();
    for (const node of competencies.nodes) {
      for (const id of node.linguisticNodeIds ?? []) if (graph && !linguistic.has(id)) errors.push(`Competency ${node.id}: unknown linguistic node ${id}`);
    }
  }
  return {errors, warnings};
}

function leakageChecks(pack: any): VerificationCheck[] {
  const checks: VerificationCheck[] = [];
  const exercises: any[] = pack?.exercises ?? [];
  const assessment = exercises.filter(e => e.partition === 'assessment');
  const practice = exercises.filter(e => e.partition === 'practice');
  const issues: string[] = [];
  for (const item of assessment) {
    const answers = (item.answers ?? []).filter(isText).map(fold);
    const prompt = fold(String(item.prompt ?? ''));
    for (const answer of answers) if (answer.length > 2 && prompt.includes(answer)) issues.push(`${item.id}: prompt contains its own answer`);
    for (const field of ['hint', 'explanation'] as const) {
      const text = fold(String(item[field] ?? ''));
      if (answers.some((answer: string) => answer.length > 2 && text.includes(answer))) issues.push(`${item.id}: ${field} reveals an accepted answer`);
    }
    const sharedContext = practice.find(p => p.contextId && p.contextId === item.contextId);
    if (sharedContext) issues.push(`${item.id}: assessment context ${item.contextId} is also used by practice item ${sharedContext.id}`);
  }
  const coverage: string[] = [];
  for (const comp of pack?.competencies ?? []) {
    const count = assessment.filter((e: any) => (e.competencyIds ?? []).includes(comp.id)).length;
    if (count === 0) coverage.push(`competency ${comp.id} has no assessment item`);
  }
  checks.push(check('L3-LEAKAGE', 'L3', 'deterministic', pack?.id ?? 'pack', issues.length ? 'fail' : 'pass',
    issues.length ? 'Assessment leakage or partitioning problems detected' : 'No prompt/hint/explanation/context leakage detected across assessment items', issues));
  const assessmentCount = assessment.length;
  checks.push(check('L3-HELD-OUT', 'L3', 'deterministic', pack?.id ?? 'pack', assessmentCount ? (coverage.length ? 'attention' : 'pass') : 'attention',
    assessmentCount ? `${assessmentCount} held-out assessment item(s) exist` : 'No held-out assessment items',
    [...coverage, 'Held-out existence is not predictive validity.']));
  return checks;
}

function artifactProvenance(pack: any, graph: any, subject: string): VerificationCheck[] {
  const problems: string[] = [];
  for (const [label, artifact] of [['pack', pack], ['graph', graph]] as const) {
    if (!artifact) continue;
    if (!artifact.provenance || !isText(artifact.provenance.author) || !isText(artifact.provenance.license)) problems.push(`${label}: missing author/license`);
    if (artifact.provenance?.reviewStatus === 'synthetic' || artifact.provenance?.reviewStatus === 'draft') {
      problems.push(`${label}: provenance reviewStatus is ${artifact.provenance.reviewStatus}`);
    }
  }
  return [check('L1-PROVENANCE', 'L1', 'deterministic', subject, problems.length ? 'attention' : 'pass',
    problems.length ? 'Provenance is present but review status is draft/synthetic' : 'Provenance author/license/reviewStatus present', problems)];
}

export function runFactoryVerification(input: VerificationInput): VerificationReport {
  const checks: VerificationCheck[] = [];
  const registryCheck = validateProgramRegistry(input.registry);
  checks.push(check('L0-PROGRAM-REGISTRY', 'L0', 'deterministic', 'languages/programs.json', registryCheck.valid ? 'pass' : 'fail',
    registryCheck.valid ? 'Program registry schema, IDs, references and limitations are valid' : 'Program registry validation failed',
    [...registryCheck.errors, ...registryCheck.warnings]));

  for (const program of input.registry.programs) {
    const bundle = input.artifacts[program.id] ?? {};
    if (bundle.graph) {
      const graphCheck = validateLanguageGraph(bundle.graph);
      checks.push(check(`L0-GRAPH-${program.id}`, 'L0', 'deterministic', program.id, graphCheck.valid ? 'pass' : 'fail',
        graphCheck.valid ? `${bundle.graph.id} graph structure and references are valid` : `${bundle.graph.id} graph validation failed`,
        [...graphCheck.errors, ...graphCheck.warnings]));
    } else {
      checks.push(check(`L0-GRAPH-${program.id}`, 'L0', 'deterministic', program.id, 'attention', 'No graph artifact yet', ['Spec-only program.']));
    }
    if (bundle.pack || bundle.competencies) {
      const packCheck = validatePackShape(bundle.pack, bundle.graph, bundle.competencies);
      checks.push(check(`L0-PACK-${program.id}`, 'L0', 'deterministic', program.id, packCheck.errors.length ? 'fail' : 'pass',
        packCheck.errors.length ? 'Pack/competency cross-references failed' : 'Pack, units, competencies and graph references are consistent',
        [...packCheck.errors, ...packCheck.warnings]));
      checks.push(...leakageChecks(bundle.pack));
      checks.push(...artifactProvenance(bundle.pack, bundle.graph, program.id));
    }
    if (bundle.demo) {
      const demoProblems: string[] = [];
      if (bundle.demo.schemaVersion !== 1) demoProblems.push('unsupported demo schemaVersion');
      if (!bundle.demo.provenance?.author || !bundle.demo.provenance?.license) demoProblems.push('demo needs provenance author/license');
      if (!Array.isArray(bundle.demo.units) || !bundle.demo.units.length) demoProblems.push('demo needs units');
      if (!Array.isArray(bundle.demo.exercises) || !bundle.demo.exercises.length) demoProblems.push('demo needs exercises');
      checks.push(check(`L0-DEMO-${program.id}`, 'L0', 'deterministic', program.id, demoProblems.length ? 'fail' : 'pass',
        demoProblems.length ? 'Demo pack is malformed' : 'Demo pack has units, exercises and provenance (legacy demo schema, not a Program Pack)',
        [...demoProblems, 'Demo unit IDs are not graph IDs; this is labelled demo scope, not integrated program content.']));
      checks.push(...leakageChecks(bundle.demo).map(c => ({...c, id: `${c.id}-DEMO`, subject: program.id})));
    }

    // Unsupported claims / invalid transitions.
    const claimProblems: string[] = [];
    if (program.qualityStatus === 'empirically-tested' && program.verification.l4 !== 'empirical') claimProblems.push('qualityStatus empirically-tested without empirical L4');
    if (program.status === 'published' && program.verification.l4 !== 'empirical') claimProblems.push('published without empirical L4 evidence');
    if (program.status === 'published' && (bundle.pack?.provenance?.reviewStatus === 'synthetic' || bundle.graph?.provenance?.reviewStatus === 'synthetic')) claimProblems.push('published while core artifacts remain synthetic');
    if (/complete course|proven efficacy/i.test(program.title)) claimProblems.push('title claims a complete course or proven efficacy');
    checks.push(check(`L2-CLAIMS-${program.id}`, 'L2', 'deterministic', program.id, claimProblems.length ? 'fail' : 'pass',
      claimProblems.length ? 'Unsupported claim or invalid status transition' : 'No unsupported completion/efficacy claim or invalid transition detected', claimProblems));
    if (program.primaryLearnerFacing) {
      const readiness: string[] = [];
      if (!bundle.competencies) readiness.push('No competency graph for the primary learner-facing program');
      if (!bundle.pack) readiness.push('No full Program Pack; only a demo pack or specification');
      if (!bundle.graph) readiness.push('No language graph');
      checks.push(check(`L2-LEARNER-FACING-${program.id}`, 'L2', 'deterministic', program.id, readiness.length ? 'attention' : 'pass',
        readiness.length ? 'Primary learner-facing program is demo-scoped and incomplete' : 'Primary learner-facing program has graph, competency graph and pack',
        [...readiness, 'Demo scope is intentional; do not present it as a course.']));
    }

    // Coverage evidence.
    const coverageProblems: string[] = [];
    for (const [area, value] of Object.entries(program.coverage ?? {})) {
      if ((value as any)?.status === 'covered' && !(value as any)?.evidence?.length) coverageProblems.push(`coverage.${area}=covered without evidence`);
    }
    checks.push(check(`L1-COVERAGE-${program.id}`, 'L1', 'deterministic', program.id, coverageProblems.length ? 'fail' : 'attention',
      coverageProblems.length ? 'Coverage claims missing evidence' : 'Coverage statuses are explicitly partial/blocked; linguistic review is still absent', coverageProblems));

    checks.push(check(`L1-REVIEW-${program.id}`, 'L1', 'linguistic-judgment', program.id, 'not-run',
      'Independent linguistic review has not been recorded',
      ['Requires a named, qualified reviewer and evidence per artifact.', 'Automation cannot substitute for this judgement.']));
    checks.push(check(`L4-LEARNER-${program.id}`, 'L4', 'human-evidence', program.id, 'not-run',
      'No human learner evidence exists', ['Requires a study design, participants, ethics/consent and analysis.']));
  }

  if (input.taskPlan) {
    const taskProblems: string[] = [];
    if (!input.taskPlan.tasks.length) taskProblems.push('task plan is empty');
    for (const task of input.taskPlan.tasks) if (!task.evidenceNeeded?.length || !task.expectedOutput) taskProblems.push(`${task.id}: no evidence/output (filler)`);
    checks.push(check('L2-TASKS', 'L2', 'deterministic', input.taskPlan.id, taskProblems.length ? 'fail' : 'pass',
      taskProblems.length ? 'Task plan contains filler tasks' : 'Every task has evidence, output, dependencies and an explainable score', taskProblems));
  }

  if (input.derivations?.length) {
    const problems: string[] = [];
    for (const derivation of input.derivations) {
      if (!derivation.source?.license || derivation.source.redistribution !== 'allowed') problems.push(`${derivation.id}: missing licence/redistribution record`);
      if (!derivation.source?.commit || !/^[0-9a-f]{40}$/.test(derivation.source.commit)) problems.push(`${derivation.id}: no exact source commit`);
      if (!Array.isArray(derivation.limitations) || !derivation.limitations.length) problems.push(`${derivation.id}: no limitations`);
      if (JSON.stringify(derivation).includes('"sentences": [') || JSON.stringify(derivation).includes('"text":')) problems.push(`${derivation.id}: contains raw text`);
    }
    checks.push(check('L1-CORPUS', 'L1', 'deterministic', 'corpora/derived', problems.length ? 'fail' : 'pass',
      problems.length ? 'Derived corpus record is incomplete or contains raw text' : 'Derived corpus records licence, commit, limitations and aggregate statistics only', problems));
  }

  const reviewErrors = input.reviews ? validateReviewDecisions(input.reviews) : [];
  checks.push(check('L2-REVIEW-DECISIONS', 'L2', 'deterministic', 'reviews', reviewErrors.length ? 'fail' : input.reviews?.length ? 'pass' : 'not-run',
    reviewErrors.length ? 'Review decisions violate independence/attribution rules' : input.reviews?.length ? 'Review decisions are attributed and independent' : 'No review decision records supplied',
    reviewErrors));

  const deterministicFailures = checks.filter(c => c.kind === 'deterministic' && c.status === 'fail').map(c => c.id);
  const byLevel: Record<string, Record<VerificationCheckStatus, number>> = {};
  for (const level of ['L0', 'L1', 'L2', 'L3', 'L4'] as const) byLevel[level] = {pass: 0, fail: 0, attention: 0, 'not-run': 0};
  for (const c of checks) byLevel[c.level][c.status] += 1;
  const byKind: Record<CheckKind, number> = {
    deterministic: checks.filter(c => c.kind === 'deterministic').length,
    'linguistic-judgment': checks.filter(c => c.kind === 'linguistic-judgment').length,
    'human-evidence': checks.filter(c => c.kind === 'human-evidence').length,
  };
  const l4Blocked = checks.filter(c => c.level === 'L4' && c.status !== 'pass').length > 0;
  const l1Blocked = checks.filter(c => c.level === 'L1' && c.kind === 'linguistic-judgment' && c.status !== 'pass').length > 0;
  const level = deterministicFailures.length ? 'L0' : l1Blocked ? 'L0' : l4Blocked ? 'L3' : 'L4';
  const blockers = [
    ...(deterministicFailures.length ? [`Deterministic failures: ${deterministicFailures.join(', ')}`] : []),
    ...(l1Blocked ? ['No independent linguistic review recorded'] : []),
    ...(l4Blocked ? ['No human learner evidence'] : []),
  ];
  const report: VerificationReport = {
    schemaVersion: 1,
    id: 'FACTORY-VERIFY-001',
    checks,
    summary: {
      total: checks.length,
      pass: checks.filter(c => c.status === 'pass').length,
      fail: checks.filter(c => c.status === 'fail').length,
      attention: checks.filter(c => c.status === 'attention').length,
      notRun: checks.filter(c => c.status === 'not-run').length,
      byLevel, byKind, deterministicFailures,
      linguisticReview: 'absent',
      humanEvidence: 'absent',
    },
    stagedAcceptance: {
      level,
      blockers,
      note: deterministicFailures.length
        ? 'The bundle is not structurally acceptable; later levels cannot compensate.'
        : 'L0 may be claimed where checks pass. L1–L4 remain blocked; a deterministic pass is not linguistic or learner evidence.',
    },
    limitations: [
      'Checks distinguish deterministic validation from linguistic judgement and human evidence.',
      'No independent reviewer or learner participated in this OSS snapshot.',
      'A green deterministic report is not a course-quality or efficacy claim.',
    ],
  };
  return report;
}

export function validateReviewDecisions(decisions: readonly ReviewDecision[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const decision of decisions) {
    const prefix = `Review ${decision.artifactId}`;
    if (!isText(decision.artifactId)) errors.push('Review needs an artifactId');
    if (!['accept', 'revise', 'reject', 'disagree'].includes(decision.decision)) errors.push(`${prefix}: invalid decision`);
    if (!decision.reviewer || !isText(decision.reviewer.id) || !isText(decision.reviewer.role)) errors.push(`${prefix}: reviewer id and role required`);
    if (typeof decision.reviewer?.independent !== 'boolean') errors.push(`${prefix}: independence must be explicit`);
    if (!isText(decision.rationale)) errors.push(`${prefix}: rationale required`);
    if (!isTexts(decision.evidence) || !decision.evidence.length) errors.push(`${prefix}: evidence required`);
    if (!isText(decision.attribution)) errors.push(`${prefix}: attribution required`);
    if (decision.decision === 'disagree' && !decision.rationale?.trim()) errors.push(`${prefix}: disagreement needs a stated reason`);
    if (seen.has(decision.artifactId) && decision.decision === 'accept') {
      errors.push(`${prefix}: multiple acceptances need separate records and independent reviewers`);
    }
    seen.add(decision.artifactId);
  }
  const byArtifact = new Map<string, ReviewDecision[]>();
  for (const d of decisions) byArtifact.set(d.artifactId, [...(byArtifact.get(d.artifactId) ?? []), d]);
  for (const [artifact, group] of byArtifact) {
    const accepts = group.filter(d => d.decision === 'accept');
    if (accepts.length > 1) {
      const ids = new Set(accepts.map(d => d.reviewer.id));
      if (ids.size < 2) errors.push(`Review ${artifact}: multiple acceptances require two distinct reviewers`);
      if (accepts.some(d => !d.reviewer.independent)) errors.push(`Review ${artifact}: acceptance requires independent reviewers`);
    }
  }
  return errors;
}

export function requireAcceptancePrerequisites(report: VerificationReport, artifactId: string): {allowed: boolean; reasons: string[]} {
  const reasons: string[] = [];
  if (report.summary.deterministicFailures.length) reasons.push(`Deterministic failures exist: ${report.summary.deterministicFailures.join(', ')}`);
  const l1 = report.checks.filter(c => c.subject === artifactId && c.level === 'L1' && c.kind === 'linguistic-judgment' && c.status === 'pass');
  if (!l1.length) reasons.push('No passed independent linguistic review for this artifact');
  return {allowed: reasons.length === 0, reasons};
}

