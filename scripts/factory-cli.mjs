#!/usr/bin/env node
// Open Language Factory CLI.
//
//   node scripts/factory-cli.mjs <command> [options]
//
// Commands: init, inspect, validate, analyze, gaps, tasks, provenance,
//           prepare, submit, readiness, lab, help
//
// The CLI never deploys, registers a contributor, writes a production database
// or submits a report to a remote service. `submit` is a local dry run.
import {readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync} from 'node:fs';
import {resolve, dirname, join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {
  validateLanguageSpec, validateLanguageGraph, validateCompetencyGraph, validateLearningObjectives,
  validateCorpus, validateProgramRegistry, validateTaskPlan, generateOperationalTasks,
  programReadiness, extractExpansionCandidates, validateExpansionBatch, validateExpansionReview
} from '../dist/packages/language-intelligence/src/index.js';
import {validatePack} from '../dist/packages/language-ir/src/index.js';
import {audit} from '../packages/content-factory/index.mjs';
import {inspectContribution} from '../apps/contributor/policy.mjs';

const root = resolve(import.meta.dirname, '..');
const argv = process.argv.slice(2);
const command = argv[0] ?? 'help';
const arg = (name, fallback) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback;
};
const has = name => argv.includes(name);
const read = path => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => {
  const out = resolve(root, path);
  mkdirSync(dirname(out), {recursive: true});
  writeFileSync(out, `${JSON.stringify(value, null, 2)}\n`);
};
const print = value => console.log(JSON.stringify(value, null, 2));
const run = (script, args = []) => spawnSync(process.execPath, [resolve(root, script), ...args], {cwd: root, encoding: 'utf8'});
const kv = pairs => Object.fromEntries(pairs);

function load() {
  return {
    registry: read('languages/programs.json'),
    taskPlan: read('languages/tasks.json'),
    verification: read('languages/verification-report.json'),
    derivation: read('corpora/derived/ud-es-gsd.json'),
    batches: ['es', 'zh'].map(lang => read(`languages/expansions/${lang}-batch-001.json`)),
    reviews: ['es', 'zh'].map(lang => read(`languages/expansions/${lang}-review-001.json`)),
  };
}

function graphFor(program) {
  const path = program.artifacts?.graph;
  return path && existsSync(resolve(root, path)) ? read(path) : undefined;
}

function programValidation(program) {
  const failures = [];
  const checks = [];
  const add = (name, result) => {
    checks.push({check: name, valid: result.valid, errors: result.errors ?? [], warnings: result.warnings ?? []});
    if (!result.valid) failures.push({check: name, errors: result.errors ?? []});
  };
  const specPath = program.artifacts?.spec;
  if (specPath && existsSync(resolve(root, specPath))) add('spec', validateLanguageSpec(read(specPath)));
  const graph = graphFor(program);
  if (graph) add('graph', validateLanguageGraph(graph));
  const competenciesPath = program.artifacts?.competencyGraph;
  if (competenciesPath && existsSync(resolve(root, competenciesPath))) add('competency graph', validateCompetencyGraph(read(competenciesPath), graph));
  const objectivesPath = program.artifacts?.objectives;
  if (objectivesPath && competenciesPath && existsSync(resolve(root, objectivesPath))) add('objectives', validateLearningObjectives(read(objectivesPath), graph, read(competenciesPath)));
  const packPath = program.artifacts?.pack;
  if (packPath && existsSync(resolve(root, packPath)) && packPath.startsWith('languages/')) {
    try {
      validatePack(read(packPath));
      const audited = audit(read(packPath));
      checks.push({check: 'pack', valid: audited.errors.length === 0, errors: audited.errors, warnings: audited.warnings});
      if (audited.errors.length) failures.push({check: 'pack', errors: audited.errors});
    } catch (error) {
      failures.push({check: 'pack', errors: [error instanceof Error ? error.message : String(error)]});
    }
  }
  return {failures, checks};
}

function validateAll() {
  const data = load();
  const failures = [];
  const checks = [];
  const registryCheck = validateProgramRegistry(data.registry);
  checks.push({check: 'program registry', valid: registryCheck.valid, errors: registryCheck.errors, warnings: registryCheck.warnings});
  if (!registryCheck.valid) failures.push({check: 'program registry', errors: registryCheck.errors});
  for (const program of data.registry.programs) {
    const result = programValidation(program);
    checks.push(...result.checks.map(c => ({...c, program: program.id})));
    failures.push(...result.failures.map(f => ({...f, program: program.id})));
  }
  for (const entry of readdirSync(resolve(root, 'corpora')).filter(f => f.endsWith('.json'))) {
    const result = validateCorpus(read(`corpora/${entry}`));
    checks.push({check: `corpus ${entry}`, valid: result.valid, errors: result.errors, warnings: result.warnings});
    if (!result.valid) failures.push({check: `corpus ${entry}`, errors: result.errors});
  }
  const derivedProblems = [];
  for (const key of ['id', 'source', 'analysis', 'claims', 'limitations', 'provenance']) if (!data.derivation[key]) derivedProblems.push(`derived statistics missing ${key}`);
  if (!/^[0-9a-f]{40}$/.test(data.derivation.source?.commit ?? '')) derivedProblems.push('derived statistics need an exact source commit');
  checks.push({check: 'derived statistics', valid: derivedProblems.length === 0, errors: derivedProblems, warnings: []});
  if (derivedProblems.length) failures.push({check: 'derived statistics', errors: derivedProblems});
  const taskCheck = validateTaskPlan(data.taskPlan);
  checks.push({check: 'task plan', valid: taskCheck.valid, errors: taskCheck.errors, warnings: taskCheck.warnings});
  if (!taskCheck.valid) failures.push({check: 'task plan', errors: taskCheck.errors});
  for (const batch of data.batches) {
    const graph = data.registry.programs.find(p => p.id === (batch.graph === 'GRAPH-ES-01' ? 'PROG-LANG-ES-01' : 'PROG-LANG-ZH-01'));
    const graphData = graph ? graphFor(graph) : undefined;
    if (!graphData) continue;
    const result = validateExpansionBatch(graphData, batch);
    checks.push({check: `expansion ${batch.id}`, valid: result.valid, errors: result.errors, warnings: result.warnings});
    if (!result.valid) failures.push({check: `expansion ${batch.id}`, errors: result.errors});
  }
  for (const review of data.reviews) {
    const batch = data.batches.find(b => b.id === review.batchId);
    const graph = batch ? data.registry.programs.find(p => p.id === (batch.graph === 'GRAPH-ES-01' ? 'PROG-LANG-ES-01' : 'PROG-LANG-ZH-01')) : undefined;
    if (!batch || !graph) continue;
    const result = validateExpansionReview(graphFor(graph), batch, review);
    checks.push({check: `expansion review ${review.id}`, valid: result.valid, errors: result.errors, warnings: result.warnings});
    if (!result.valid) failures.push({check: `review ${review.id}`, errors: result.errors});
  }
  const verificationRun = run('scripts/factory-verify.mjs', ['--check']);
  const verificationValid = verificationRun.status === 0;
  checks.push({check: 'verification report', valid: verificationValid, errors: verificationValid ? [] : [(verificationRun.stderr || verificationRun.stdout || '').trim()], warnings: []});
  if (!verificationValid) failures.push({check: 'verification report', errors: [(verificationRun.stderr || verificationRun.stdout || '').trim()]});
  return {valid: failures.length === 0, checked: checks.length, failures, checks};
}

function gapsFor(programId) {
  const data = load();
  const programs = data.registry.programs.filter(p => !programId || p.id === programId);
  const gaps = [];
  for (const program of programs) {
    for (const [area, value] of Object.entries(program.coverage)) {
      if (value.status === 'not-covered' || value.status === 'blocked') gaps.push({
        id: `COVERAGE-${program.id}-${area}`.toUpperCase(), programId: program.id, kind: `coverage-${area}`,
        severity: value.status === 'blocked' ? 'blocker' : 'high',
        description: value.notes.join(' ') || `Coverage is ${value.status}.`,
        evidence: value.evidence, source: 'languages/programs.json'
      });
    }
    for (const requirement of program.researchRequirements.filter(r => r.status !== 'answered')) gaps.push({
      id: requirement.id, programId: program.id, kind: `research-${requirement.status}`,
      severity: requirement.priority === 'P0' ? 'high' : 'medium', description: requirement.question,
      evidence: requirement.evidenceNeeded, source: 'languages/programs.json'
    });
  }
  for (const batch of data.batches) {
    const program = data.registry.programs.find(p => (batch.graph === 'GRAPH-ES-01' ? 'PROG-LANG-ES-01' : 'PROG-LANG-ZH-01') === p.id);
    if (programId && program?.id !== programId) continue;
    const graph = program ? graphFor(program) : undefined;
    if (!graph) continue;
    const fresh = extractExpansionCandidates(graph);
    for (const candidate of fresh.candidates) gaps.push({
      id: candidate.id, programId: program.id, kind: candidate.kind, severity: candidate.kind === 'provenance' ? 'high' : 'medium',
      description: candidate.finding, evidence: candidate.evidenceNeeded, source: fresh.id
    });
  }
  for (const missing of data.derivation.analysis.graphCrossCheck.missing) gaps.push({
    id: `CORPUS-MISSING-${missing.unitId}`, programId: 'PROG-LANG-ES-01', kind: 'corpus-coverage',
    severity: 'medium', description: `${missing.form} cannot match the derivation lemma table as written.`,
    evidence: ['Derivation method', 'Human review'], source: data.derivation.id
  });
  for (const task of data.taskPlan.tasks.filter(t => t.status === 'blocked')) {
    if (programId && task.programId !== programId) continue;
    gaps.push({id: task.id, programId: task.programId, kind: 'blocked-task', severity: 'medium', description: `${task.title} — ${task.blockedBy.join('; ')}`, evidence: task.evidenceNeeded, source: 'languages/tasks.json'});
  }
  const unique = [...new Map(gaps.map(g => [g.id, g])).values()].sort((a, b) => ['blocker','high','medium','low'].indexOf(a.severity) - ['blocker','high','medium','low'].indexOf(b.severity) || a.id.localeCompare(b.id));
  return {programId: programId ?? null, total: unique.length, bySeverity: kv(['blocker','high','medium','low'].map(s => [s, unique.filter(g => g.severity === s).length])), gaps: unique};
}

function taskPlan() {
  const data = load();
  const registry = data.registry;
  return generateOperationalTasks({
    registry,
    expansions: [
      {programId: 'PROG-LANG-ES-01', batch: data.batches[0]},
      {programId: 'PROG-LANG-ZH-01', batch: data.batches[1]},
    ],
    corpus: [{programId: 'PROG-LANG-ES-01', derivation: data.derivation}],
  });
}

function inspect() {
  const data = load();
  const programId = arg('--program');
  const taskCounts = data.taskPlan.tasks.reduce((acc, task) => { acc[task.programId] ??= {ready: 0, blocked: 0, complete: 0, total: 0}; acc[task.programId][task.status === 'complete' ? 'total' : task.status] += 1; acc[task.programId].total += 1; return acc; }, {});
  const programs = data.registry.programs.filter(p => !programId || p.id === programId).map(p => ({
    id: p.id, title: p.title, language: p.language, status: p.status, qualityStatus: p.qualityStatus,
    primaryLearnerFacing: p.primaryLearnerFacing, readiness: programReadiness(p).status,
    blockers: programReadiness(p).blockers, coverage: Object.fromEntries(Object.entries(p.coverage).map(([k, v]) => [k, v.status])),
    verification: p.verification, tasks: taskCounts[p.id] ?? {ready: 0, blocked: 0, total: 0},
    sources: p.sources.map(s => ({id: s.id, license: s.license, rightsStatus: s.rightsStatus})),
    nextAssignments: p.nextAssignments.map(a => ({id: a.id, status: a.status, priority: a.priority})),
    limitations: p.limitations
  }));
  return {registry: data.registry.id ?? 'programs', updatedAt: data.registry.updatedAt, verificationLevel: data.verification.stagedAcceptance.level, programs};
}

function show(taskId) {
  const data = load();
  const task = data.taskPlan.tasks.find(t => t.id === taskId);
  if (!task) throw new Error(`Unknown task ${taskId}`);
  const program = data.registry.programs.find(p => p.id === task.programId);
  const missingInputs = task.inputs.filter(input => !/^https:\/\//.test(input.ref) && !existsSync(resolve(root, input.ref))).map(input => input.ref);
  const incompleteDependencies = task.dependencies.filter(dep => data.taskPlan.tasks.find(t => t.id === dep)?.status !== 'complete');
  return {
    command: 'show',
    task: {
      id: task.id, title: task.title, kind: task.kind, role: task.role, status: task.status,
      programId: task.programId, priority: task.priority, valueStatement: task.valueStatement,
      inputs: task.inputs, dependencies: task.dependencies, blockedBy: task.blockedBy,
      acceptanceCriteria: task.acceptanceCriteria, expectedOutput: task.expectedOutput,
      verificationProcedure: task.verificationProcedure, license: task.license,
      evidenceNeeded: task.evidenceNeeded, provenanceRequirement: task.provenanceRequirement,
      limitations: task.limitations
    },
    program: program ? {id: program.id, title: program.title, readiness: programReadiness(program).status, qualityStatus: program.qualityStatus, limitations: program.limitations} : null,
    checks: {missingInputs, incompleteDependencies, claimable: task.status === 'ready' && missingInputs.length === 0},
    nextSteps: [
      'Open every input; if a source is unavailable, record that instead of substituting an invented one.',
      `Run the verification procedure before claiming: ${task.verificationProcedure}`,
      `Create a packet: node scripts/factory-cli.mjs prepare --task ${task.id} --write work/packet-${task.id}.json`,
      'Validate the completed packet with node scripts/factory-cli.mjs submit --packet <path> (local dry run).',
      'Claim through the contributor MCP only after the artifact is ready; two independent reviewers are required for acceptance.'
    ],
    note: 'This command reads repository data only. It does not claim the task or contact a service.'
  };
}

function prepare(taskId) {
  const data = load();
  const task = data.taskPlan.tasks.find(t => t.id === taskId);
  if (!task) throw new Error(`Unknown task ${taskId}`);
  const program = data.registry.programs.find(p => p.id === task.programId);
  const sourceUrl = arg('--source-url');
  const packet = {
    schemaVersion: 1,
    id: `PACKET-${task.id}`,
    generatedBy: 'scripts/factory-cli.mjs prepare',
    submit: false,
    task: {id: task.id, programId: task.programId, title: task.title, kind: task.kind, role: task.role, status: task.status},
    objective: task.title,
    inputs: task.inputs,
    acceptanceCriteria: task.acceptanceCriteria,
    verificationProcedure: task.verificationProcedure,
    license: task.license,
    valueStatement: task.valueStatement,
    expectedOutput: task.expectedOutput,
    evidenceNeeded: task.evidenceNeeded,
    capabilities: task.capabilities,
    dependencies: task.dependencies,
    blockedBy: task.blockedBy,
    provenanceRequirement: task.provenanceRequirement,
    artifact: {
      id: `ARTIFACT-${task.id}`,
      taskId: task.id,
      programId: task.programId,
      findings: [],
      evidence: [],
      provenance: {author: null, license: null, sources: program?.sources?.map(s => s.id) ?? []},
      limitations: task.limitations,
      note: 'Fill every field. Do not invent a source, reviewer or result.'
    },
    draftSubmission: {verdict: 'uncertain', explanation: '', suggestion: '', source_url: sourceUrl ?? null},
    nextSteps: [
      'Complete the artifact and provenance fields.',
      'Call validate_submission through the contributor MCP (dry run, no write).',
      'claim_task, then submit_result with a public HTTPS source URL.',
      'Two independent reviewers must agree before staged acceptance.'
    ],
    warnings: [
      ...(task.status !== 'ready' ? [`Task is ${task.status}; resolve blockers before claiming.`] : []),
      ...(!sourceUrl ? ['No --source-url supplied; a public HTTPS evidence URL is required before submission.'] : [])
    ]
  };
  packet.artifactSha256 = createHash('sha256').update(JSON.stringify(packet.artifact)).digest('hex');
  return packet;
}

function submitDryRun(packetPath) {
  if (!packetPath) throw new Error('submit needs --packet <path>');
  const packet = read(packetPath);
  const problems = [];
  if (packet.submit !== false) problems.push('Packet must be explicitly not submitted');
  if (!packet.task?.id) problems.push('Packet has no task');
  if (!packet.draftSubmission?.explanation || packet.draftSubmission.explanation.length < 15) problems.push('Draft explanation too short');
  if (!/^https:\/\//.test(packet.draftSubmission?.source_url ?? '')) problems.push('Public HTTPS source URL required');
  if (packet.artifact?.findings?.length === 0) problems.push('Artifact has no findings');
  if (!packet.artifact?.provenance?.author || !packet.artifact?.provenance?.license) problems.push('Artifact provenance author/license required');
  const policy = inspectContribution({explanation: packet.draftSubmission?.explanation, suggestion: packet.draftSubmission?.suggestion});
  problems.push(...policy.errors);
  return {
    submitted: false,
    productionWrite: false,
    valid: problems.length === 0,
    problems,
    policyWarnings: policy.warnings,
    note: 'This CLI does not submit. Use the contributor MCP validate_submission then submit_result. No report was sent.'
  };
}

try {
  if (command === 'init') {
    const out = arg('--out', 'languages/scaffold');
    if (existsSync(resolve(root, out))) throw new Error(`Refusing to overwrite ${out}`);
    const result = run('scripts/language-factory.mjs', ['init', '--language', arg('--language', 'xx-XX'), '--id', arg('--id', 'SPEC-XX-01'), '--out', out]);
    print({command: 'init', out, exitCode: result.status, stdout: result.stdout.trim(), stderr: result.stderr.trim(), note: 'Scaffold only; fill TODOs before validating.'});
    process.exitCode = result.status ?? 1;
  } else if (command === 'inspect') {
    print({command: 'inspect', ...inspect()});
  } else if (command === 'validate') {
    const result = validateAll();
    print({command: 'validate', ...result});
    process.exitCode = result.valid ? 0 : 1;
  } else if (command === 'analyze') {
    const source = arg('--source');
    if (!source) throw new Error('analyze needs --source <rights-cleared corpus checkout>');
    const mode = has('--check') ? '--check' : '--write';
    const result = run('scripts/corpus-derive.mjs', ['--source', source, mode, 'corpora/derived/ud-es-gsd.json']);
    print({command: 'analyze', source, mode, exitCode: result.status, stdout: result.stdout.trim(), stderr: result.stderr.trim(), note: 'Raw corpus text is never copied into the repository.'});
    process.exitCode = result.status ?? 1;
  } else if (command === 'gaps') {
    print({command: 'gaps', ...gapsFor(arg('--program'))});
  } else if (command === 'tasks') {
    const plan = taskPlan();
    const validation = validateTaskPlan(plan);
    const out = arg('--write');
    if (out) write(out, plan);
    const auditPath = resolve(root, 'languages/task-audit.json');
    const recommended = existsSync(auditPath) ? read('languages/task-audit.json').recommended : [];
    print({command: 'tasks', valid: validation.valid, errors: validation.errors, summary: plan.summary, ready: plan.tasks.filter(t => t.status === 'ready').map(t => ({id: t.id, band: t.priority.band, score: t.priority.score, role: t.role, title: t.title})), recommended, wrote: out ?? null});
    process.exitCode = validation.valid ? 0 : 1;
  } else if (command === 'provenance') {
    const result = run('scripts/check-provenance.mjs', has('--release') ? ['--release'] : []);
    print({command: 'provenance', release: has('--release'), exitCode: result.status, stdout: result.stdout.trim(), stderr: result.stderr.trim()});
    process.exitCode = result.status ?? 1;
  } else if (command === 'show') {
    const taskId = arg('--task');
    if (!taskId) throw new Error('show needs --task <TASK-ID>');
    print(show(taskId));
  } else if (command === 'prepare') {
    const taskId = arg('--task');
    if (!taskId) throw new Error('prepare needs --task <TASK-ID>');
    const packet = prepare(taskId);
    const out = arg('--write');
    if (out) write(out, packet);
    print({command: 'prepare', ...packet, wrote: out ?? null});
  } else if (command === 'submit') {
    const result = submitDryRun(arg('--packet'));
    print({command: 'submit', ...result});
    process.exitCode = result.valid ? 0 : 1;
  } else if (command === 'readiness') {
    const data = load();
    const programs = data.registry.programs.filter(p => !arg('--program') || p.id === arg('--program')).map(p => ({
      id: p.id, readiness: programReadiness(p).status, blockers: programReadiness(p).blockers,
      tasks: {ready: data.taskPlan.tasks.filter(t => t.programId === p.id && t.status === 'ready').length, blocked: data.taskPlan.tasks.filter(t => t.programId === p.id && t.status === 'blocked').length},
      verification: p.verification
    }));
    const overall = programs.every(p => p.readiness === 'reviewed') ? 'reviewed' : programs.some(p => p.readiness === 'structural') ? 'structural' : 'blocked';
    print({command: 'readiness', overall, programs, blockers: ['Independent linguistic review is absent', 'Human learner evidence is absent'], note: 'No program is ready for a course, publication or efficacy claim.'});
  } else if (command === 'lab') {
    const result = run('scripts/export-lab.mjs', has('--check') ? ['--check'] : ['--write']);
    print({command: 'lab', exitCode: result.status, stdout: result.stdout.trim(), stderr: result.stderr.trim()});
    process.exitCode = result.status ?? 1;
  } else {
    console.log(`Open Language Factory CLI

  node scripts/factory-cli.mjs init --language es-ES --id SPEC-ES-01 --out languages/<dir>
  node scripts/factory-cli.mjs inspect [--program PROG-LANG-ES-01]
  node scripts/factory-cli.mjs validate
  node scripts/factory-cli.mjs analyze --source <UD Spanish-GSD checkout> [--check]
  node scripts/factory-cli.mjs gaps [--program PROG-LANG-ES-01]
  node scripts/factory-cli.mjs tasks [--write languages/tasks.json]
  node scripts/factory-cli.mjs show --task TASK-CORPUS-ES-RECONCILE
  node scripts/factory-cli.mjs provenance [--release]
  node scripts/factory-cli.mjs prepare --task TASK-CORPUS-ES-RECONCILE [--source-url URL] [--write packet.json]
  node scripts/factory-cli.mjs submit --packet packet.json    # local dry run only
  node scripts/factory-cli.mjs readiness [--program PROG-LANG-ES-01]
  node scripts/factory-cli.mjs lab [--check]

No deployment, public registration, credential issuance or production write is performed.`);
    process.exitCode = command === 'help' ? 0 : 2;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
