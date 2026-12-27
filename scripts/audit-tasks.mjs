#!/usr/bin/env node
// Audit the operational task plan against contributor-readiness criteria.
//
//   node scripts/audit-tasks.mjs --write languages/task-audit.json
//   node scripts/audit-tasks.mjs --check
//
// The audit does not promote blocked work. It records why a task is ready,
// blocked or unsuitable for an initial external contributor.
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const read = path => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const registry = read('languages/programs.json');
const plan = read('languages/tasks.json');
const derivation = read('corpora/derived/ud-es-gsd.json');
const batches = ['es', 'zh'].map(lang => read(`languages/expansions/${lang}-batch-001.json`));
const byId = new Map(plan.tasks.map(task => [task.id, task]));

const RECOMMENDED = [
  {id:'TASK-RES-ES-01', role:'scientific-agent', why:'Answers the Spanish scope question that blocks the first cross-language assignments.'},
  {id:'TASK-RES-ZH-01', role:'linguistic-agent', why:'Bounded Mandarin character/tone/construction scoping for the primary demo path.'},
  {id:'TASK-RES-ZH-02', role:'software-engineer', why:'Measurable segmentation/tone-sandhi methods with a reproducible comparison artifact.'},
  {id:'TASK-RES-AR-02', role:'software-engineer', why:'RTL/bidi/tokenization fixture exposes concrete engineering failures without requiring a variety decision.'},
  {id:'TASK-CORPUS-ES-RECONCILE', role:'scientific-agent', why:'A genuine, reproducible corpus/graph mismatch with a checkable reconciliation deliverable.'},
  {id:'TASK-EXP-ES-PARTIAL-EQUIVALENCE', role:'linguistic-agent', why:'One hypothesis mapping; small enough for a first independent linguistic review.'},
  {id:'TASK-EXP-ZH-MORPHOLOGY', role:'linguistic-agent', why:'Two phrase-structure candidates with an explicit, bounded accept/reject format.'},
  {id:'TASK-EXP-ZH-POLYSEMY', role:'linguistic-agent', why:'A single polysemy decision with contrast evidence requirements.'},
  {id:'TASK-EXP-ES-PROVENANCE', role:'reviewer', why:'Five hypothesis mappings teach the review workflow without auto-changing confidence.'},
  {id:'TASK-EXP-ES-COLLOCATION', role:'reviewer', why:'Frequency-evidence review; the correct outcome may be “leave unknown”, which tests honest rejection.'}
];

function sourceProblem(task) {
  if (task.id.startsWith('TASK-RES-')) {
    const req = task.id.slice('TASK-'.length);
    const program = registry.programs.find(p => p.id === task.programId);
    return program?.researchRequirements?.some(r => r.id === req) ? {ok:true, evidence:`research requirement ${req}`} : {ok:false, evidence:'no matching research requirement'};
  }
  if (task.id.startsWith('TASK-ASSIGN-')) {
    const assignment = task.id.slice('TASK-'.length);
    const program = registry.programs.find(p => p.id === task.programId);
    return program?.nextAssignments?.some(a => a.id === assignment) ? {ok:true, evidence:`program assignment ${assignment}`} : {ok:false, evidence:'no matching program assignment'};
  }
  if (task.id === 'TASK-CORPUS-ES-RECONCILE') {
    const missing = derivation.analysis.graphCrossCheck.missing;
    return missing.length ? {ok:true, evidence:`${missing.length} recorded graph/lemma mismatches`} : {ok:false, evidence:'no recorded mismatch'};
  }
  if (task.id.startsWith('TASK-EXP-')) {
    const batch = batches.find(b => task.id.includes(b.id.split('-')[1]));
    const kind = task.id.replace(/^TASK-EXP-[A-Z]+-/, '').toLowerCase().replace(/-/g, '-');
    const count = batch?.candidates?.filter(c => c.kind === kind).length ?? 0;
    return count > 0 ? {ok:true, evidence:`${count} ${kind} candidate(s) in ${batch.id}`} : {ok:false, evidence:'candidate batch/kind not found'};
  }
  return {ok:false, evidence:'unrecognised task ID'};
}

function inputsAvailable(task) {
  const missing = [];
  for (const input of task.inputs ?? []) {
    if (/^https:\/\//.test(input.ref)) continue;
    if (!existsSync(resolve(root, input.ref))) missing.push(input.ref);
  }
  return {ok: missing.length === 0, missing};
}

function dependencies(task) {
  const incomplete = (task.dependencies ?? []).filter(dep => byId.get(dep)?.status !== 'complete');
  const satisfied = incomplete.length === 0 && (task.blockedBy ?? []).length === 0;
  const honest = task.status === 'ready'
    ? satisfied
    : task.status === 'blocked'
      ? incomplete.length > 0 || (task.blockedBy ?? []).length > 0
      : true;
  return {ok: satisfied, honest, incomplete, satisfied};
}

function verification(task) {
  const commands = [...String(task.verificationProcedure ?? '').matchAll(/node\s+(scripts\/[A-Za-z0-9._/-]+\.mjs)/g)].map(m => m[1]);
  const missing = commands.filter(cmd => !existsSync(resolve(root, cmd)));
  const hasExecutable = commands.length > 0 || /npm test/.test(task.verificationProcedure ?? '');
  return {ok: hasExecutable && missing.length === 0, commands, missing, hasExecutable};
}

function inspectTask(task) {
  const problem = sourceProblem(task);
  const inputs = inputsAvailable(task);
  const deps = dependencies(task);
  const verify = verification(task);
  const acceptance = task.acceptanceCriteria ?? [];
  const criteria = {
    realProblem: problem.ok,
    inputsAvailable: inputs.ok,
    dependenciesSatisfied: deps.satisfied,
    boundedDeliverable: Boolean(task.expectedOutput) && acceptance.length >= 2 && acceptance.every(x => typeof x === 'string' && x.length >= 20),
    inspectableCriteria: acceptance.length >= 2 && acceptance.every(x => !/^improve|^better$|^todo/i.test(x.trim())),
    licensingExplicit: Boolean(task.license) && Boolean(task.provenanceRequirement),
    verificationExecutable: verify.ok,
    meaningfulValue: Boolean(task.valueStatement) && task.valueStatement.length >= 20 && !/dashboard|leaderboard/i.test(task.valueStatement)
  };
  const failures = Object.entries(criteria).filter(([, value]) => !value).map(([key]) => key);
  return {
    id: task.id,
    programId: task.programId,
    title: task.title,
    kind: task.kind,
    role: task.role,
    status: task.status,
    priority: task.priority.band,
    score: task.priority.score,
    problemEvidence: problem.evidence,
    inputsMissing: inputs.missing,
    incompleteDependencies: deps.incomplete,
    statusHonest: deps.honest,
    verificationCommands: verify.commands,
    criteria,
    failures,
    qualityPass: failures.length === 0,
    readyForExternal: task.status === 'ready' && failures.length === 0 && deps.satisfied
  };
}

const inventory = plan.tasks.map(inspectTask);
const ready = inventory.filter(t => t.status === 'ready');
const recommended = RECOMMENDED.map(entry => {
  const task = inventory.find(t => t.id === entry.id);
  return {...entry, found: Boolean(task), qualityPass: task?.qualityPass ?? false, readyForExternal: task?.readyForExternal ?? false, status: task?.status};
});
const recommendationRoles = new Set(recommended.map(r => r.role));
const problems = [];
for (const r of recommended) {
  if (!r.found) problems.push(`recommended task missing: ${r.id}`);
  else if (!r.qualityPass) problems.push(`recommended task fails audit: ${r.id}`);
  else if (!r.readyForExternal) problems.push(`recommended task is not ready: ${r.id}`);
}
for (const role of ['software-engineer','linguistic-agent','scientific-agent','reviewer']) {
  if (!recommendationRoles.has(role)) problems.push(`no recommended task for role ${role}`);
}
const result = {
  schemaVersion: 1,
  id: 'TASK-AUDIT-001',
  taskPlan: plan.id,
  auditedAt: '2026-12-27',
  summary: {
    total: inventory.length,
    ready: ready.length,
    blocked: inventory.filter(t => t.status === 'blocked').length,
    qualityPass: inventory.filter(t => t.qualityPass).length,
    readyForExternal: inventory.filter(t => t.readyForExternal).length,
    recommended: recommended.length,
    byRole: Object.fromEntries(['software-engineer','linguistic-agent','scientific-agent','reviewer'].map(role => [role, inventory.filter(t => t.role === role).length])),
    readyByRole: Object.fromEntries(['software-engineer','linguistic-agent','scientific-agent','reviewer'].map(role => [role, ready.filter(t => t.role === role).length])),
    problems
  },
  recommended,
  tasks: inventory,
  limitations: [
    'The audit is deterministic against task metadata and repository files; it cannot judge whether a linguistic claim is true.',
    'A blocked task fails the dependencies-satisfied criterion by design; it is not a failure to be fixed by changing its status.',
    'Recommended means suitable for a first external contributor, not guaranteed to be completed successfully.',
    'No task was promoted to ready in order to increase counts.'
  ]
};
const serialized = `${JSON.stringify(result, null, 2)}\n`;
if (args.includes('--write')) {
  writeFileSync(resolve(root, 'languages/task-audit.json'), serialized);
  console.log(`Wrote languages/task-audit.json: ${result.summary.total} tasks, ${result.summary.ready} ready, ${result.summary.qualityPass} quality-pass, ${result.summary.readyForExternal} ready-for-external, ${result.summary.recommended} recommended.`);
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
} else if (args.includes('--check')) {
  const current = read('languages/task-audit.json');
  if (JSON.stringify(current) !== JSON.stringify(result)) {
    console.error('Task audit is stale. Run node scripts/audit-tasks.mjs --write.');
    process.exit(1);
  }
  if (problems.length || result.summary.readyForExternal < 10) {
    console.error(problems.join('\n') || 'Fewer than 10 ready-for-external tasks.');
    process.exit(1);
  }
  console.log(`Task audit matches: ${result.summary.total} tasks, ${result.summary.readyForExternal} ready-for-external, ${result.summary.recommended} recommended across all roles.`);
} else {
  console.log(serialized);
  if (problems.length) process.exit(1);
}
