// Phase 3: program registry, rights-cleared corpus derivation, graph expansion,
// operational tasks, verification, MCP onboarding, Lab export and the CLI.
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync, rmSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import worker,{hash} from '../apps/contributor/worker.mjs';
import {loadLanguageCatalog} from '../apps/contributor/catalog.mjs';
import {
  validateProgramRegistry, coverageSummary, programReadiness, nextAssignments,
  validateTaskPlan, validateExpansionBatch, validateExpansionReview, integrateExpansion,
  runFactoryVerification, validateReviewDecisions
} from '../dist/packages/language-intelligence/src/index.js';

const root = new URL('..', import.meta.url).pathname;
const read = path => JSON.parse(readFileSync(root + path, 'utf8'));
const run = (...args) => spawnSync(process.execPath, args, {cwd: root, encoding: 'utf8'});
const registry = read('languages/programs.json');
const taskPlan = read('languages/tasks.json');
const verification = read('languages/verification-report.json');
const derivation = read('corpora/derived/ud-es-gsd.json');

test('six real program profiles share one explicit registry contract', () => {
  const result = validateProgramRegistry(registry);
  assert.equal(result.valid, true, result.errors.join('; '));
  assert.equal(registry.programs.length, 6);
  assert.deepEqual(registry.programs.map(p => p.language), ['es-ES', 'zh-CN', 'ja-JP', 'ar', 'ko-KR', 'pl-PL']);
  assert.equal(registry.programs.filter(p => p.primaryLearnerFacing).length, 1);
  assert.equal(registry.programs.find(p => p.primaryLearnerFacing).language, 'zh-CN');
  for (const program of registry.programs) {
    assert.equal(program.researchRequirements.length >= 2, true);
    assert.equal(program.sources.length >= 1, true);
    assert.equal(program.nextAssignments.length >= 2, true);
    assert.deepEqual(Object.keys(coverageSummary(program)).sort(), ['assessment','audio','competency','construction','corpus','morphological','phonological','semantic','syntactic'].sort());
    assert.equal(['blocked','partial','structural','reviewed'].includes(programReadiness(program).status), true);
    assert.equal(program.limitations.some(x => /course/i.test(x)), true);
    for (const area of Object.values(program.coverage)) if (area.status === 'covered') assert(area.evidence.length > 0);
  }
  const assignments = nextAssignments(registry.programs);
  assert.equal(assignments.length > 0, true);
  assert.equal(assignments.every(a => a.id.includes('/')), true);
  assert.deepEqual([...assignments].map(a => a.priority), [...assignments].map(a => a.priority).sort());
});

test('rights-cleared corpus derivation is aggregate-only and reproducible', () => {
  assert.equal(derivation.source.license, 'CC BY-SA 4.0');
  assert.match(derivation.source.commit, /^[0-9a-f]{40}$/);
  assert.equal(derivation.analysis.totals.sentences, 16013);
  assert.equal(derivation.analysis.totals.tokens, 382595);
  assert.equal(derivation.analysis.inputs.length, 3);
  assert.equal(derivation.analysis.graphCrossCheck.missing.length, 2);
  assert.equal(derivation.claims.notClaimed.some(x => /Frequency-ranked/i.test(x)), true);
  assert.equal(derivation.limitations.length >= 4, true);
  const raw = JSON.stringify(derivation);
  assert.equal(/"text"\s*:/.test(raw), false);
  assert.equal(/"sentences"\s*:\s*\[/.test(raw), false);
  assert.equal(existsSync(root + 'corpora/sources'), false, 'raw corpus directory must not be committed');
  const source = process.env.OL_UD_ES_DIR ?? '/tmp/ud-es';
  if (existsSync(source)) {
    const check = run('scripts/corpus-derive.mjs', '--source', source, '--check');
    assert.equal(check.status, 0, check.stderr || check.stdout);
  }
});

test('graph expansion separates candidates from structurally verified integration', () => {
  for (const lang of ['es','zh']) {
    const graph = read(`languages/${lang}/graph.json`);
    const batch = read(`languages/expansions/${lang}-batch-001.json`);
    const review = read(`languages/expansions/${lang}-review-001.json`);
    const batchCheck = validateExpansionBatch(graph, batch);
    const reviewCheck = validateExpansionReview(graph, batch, review);
    assert.equal(batchCheck.valid, true, batchCheck.errors.join('; '));
    assert.equal(reviewCheck.valid, true, reviewCheck.errors.join('; '));
    const result = integrateExpansion(graph, batch, review);
    assert.equal(result.errors.length, 0);
    assert.equal(result.linguisticReview, 'absent');
    assert.equal(result.applied.length, 0, 'committed graph should already be integrated (idempotent demo)');
    for (const decision of review.decisions.filter(d => d.decision === 'accepted')) {
      const candidate = batch.candidates.find(c => c.id === decision.candidateId);
      const unit = graph.units.find(u => u.id === candidate.patch.unitId);
      assert.equal(unit.constructionIds.includes(candidate.patch.constructionId), true);
      assert(unit.limitations.some(x => x.includes('Deterministic form-occurrence check only')));
    }
  }
  const demo = run('scripts/graph-expansion.mjs', 'demo');
  assert.equal(demo.status, 0, demo.stderr || demo.stdout);
  assert.match(demo.stdout, /Graph expansion: PASS/);
  const report = read('languages/expansions/report.json');
  assert.equal(report.programs.every(p => p.integration.idempotent), true);
  assert.equal(report.linguisticReview, 'absent');
});

test('operational tasks are dependency-aware, explained and free of filler', () => {
  const validation = validateTaskPlan(taskPlan);
  assert.equal(validation.valid, true, validation.errors.join('; '));
  assert.equal(taskPlan.tasks.length, 45);
  assert.equal(taskPlan.summary.ready > 0, true);
  assert.equal(taskPlan.summary.blocked > 0, true);
  assert.equal(taskPlan.tasks.every(t => t.evidenceNeeded.length > 0 && t.expectedOutput && t.provenanceRequirement), true);
  assert.equal(taskPlan.tasks.every(t => t.priority.rationale.includes('learner value')), true);
  assert.equal(taskPlan.tasks.filter(t => t.status === 'ready').every(t => t.blockedBy.length === 0), true);
  assert.equal(taskPlan.tasks.some(t => t.id === 'TASK-RES-ES-01'), true);
  assert.equal(taskPlan.tasks.some(t => t.id === 'TASK-CORPUS-ES-RECONCILE' && t.status === 'ready'), true);
  assert.match(taskPlan.limitations.join(' '), /not an assignment to a person/i);
});

test('verification distinguishes deterministic checks from linguistic and human evidence', () => {
  const check = run('scripts/factory-verify.mjs', '--check');
  assert.equal(check.status, 0, check.stderr || check.stdout);
  assert.equal(verification.summary.deterministicFailures.length, 0);
  assert.equal(verification.summary.linguisticReview, 'absent');
  assert.equal(verification.summary.humanEvidence, 'absent');
  assert.equal(verification.checks.some(c => c.kind === 'deterministic'), true);
  assert.equal(verification.checks.some(c => c.kind === 'linguistic-judgment' && c.status === 'not-run'), true);
  assert.equal(verification.checks.some(c => c.kind === 'human-evidence' && c.status === 'not-run'), true);
  assert.equal(verification.stagedAcceptance.level, 'L0');
  assert.match(verification.stagedAcceptance.blockers.join(' '), /linguistic review/i);
  assert.match(verification.stagedAcceptance.blockers.join(' '), /human learner evidence/i);
});

test('verification rejects anonymous review, self-review and unsupported publication', () => {
  const anonymous = validateReviewDecisions([{artifactId:'ART-1',decision:'accept',reviewer:{id:'',role:'reviewer',independent:true},rationale:'ok',evidence:['x'],attribution:''}]);
  assert(anonymous.some(x => /reviewer id and role required/.test(x)));
  const selfReview = validateReviewDecisions([
    {artifactId:'ART-1',decision:'accept',reviewer:{id:'same',role:'reviewer',independent:false},rationale:'ok',evidence:['x'],attribution:'A'},
    {artifactId:'ART-1',decision:'accept',reviewer:{id:'same',role:'reviewer',independent:false},rationale:'ok',evidence:['x'],attribution:'A'}
  ]);
  assert(selfReview.some(x => /two distinct reviewers/.test(x)));
  const published = structuredClone(registry);
  published.programs[0].status = 'published';
  published.programs[0].verification.l4 = 'none';
  const report = runFactoryVerification({registry: published, artifacts: {}});
  const claim = report.checks.find(c => c.id === 'L2-CLAIMS-PROG-LANG-ES-01');
  assert.equal(claim.status, 'fail');
  assert(claim.details.some(x => /published without empirical L4/.test(x)));
});

test('assessment leakage is detected deterministically', () => {
  const graph = read('languages/es/graph.json');
  const pack = read('languages/es/pack.json');
  const leaked = structuredClone(pack);
  const assessment = leaked.exercises.find(e => e.partition === 'assessment');
  assessment.prompt = `Say ${assessment.answers[0]}`;
  const report = runFactoryVerification({
    registry,
    artifacts: {'PROG-LANG-ES-01': {graph, pack: leaked, competencies: read('languages/es/competencies.json')}}
  });
  const leakage = report.checks.find(c => c.id === 'L3-LEAKAGE');
  assert.equal(leakage.status, 'fail');
  assert(leakage.details.some(x => /prompt contains its own answer/.test(x)));
});

test('existing MCP exposes program, dependency, evidence and dry-run validation tools', async () => {
  const catalog = await loadLanguageCatalog();
  const seed = catalog.taskSeeds[0];
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(root + 'apps/contributor/schema.sql', 'utf8'));
  db.prepare('INSERT INTO tasks(id,language,kind,priority,revision,context) VALUES (?,?,?,?,?,?)').run(seed.id, seed.language, seed.kind, seed.priority, seed.revision, JSON.stringify(seed.context));
  db.prepare('INSERT INTO tasks(id,language,kind,priority,revision,context) VALUES (?,?,?,?,?,?)').run('TASK-CORPUS-ES-RECONCILE','es','corpus-analysis',2,'taskplan-001',JSON.stringify(catalog.operationalTasks.find(t => t.id === 'TASK-CORPUS-ES-RECONCILE')));
  const tokens = ['a','b','c'].map(() => randomBytes(32).toString('hex'));
  for (const [i, token] of tokens.entries()) db.prepare('INSERT INTO contributors(id,token_hash,created_at) VALUES (?,?,?)').run('id'+i, await hash(token), Date.now());
  const DB = {prepare(q){return {bind(...args){const s = db.prepare(q);return {first:async()=>s.get(...args) ?? null, all:async()=>({results:s.all(...args)}), run:async()=>s.run(...args)}}}}};
  const call = async (name, args = {}) => {
    const response = await worker.fetch(new Request('https://pilot.example/mcp', {method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tokens[0]},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})}), {CONTRIBUTOR_DB:DB,LANGUAGE_CATALOG:catalog});
    assert.equal(response.status, 200);
    const result = (await response.json()).result;
    return {...JSON.parse(result.content[0].text), error: result.isError};
  };
  const program = await call('get_program', {program_id:'PROG-LANG-ZH-01'});
  assert.equal(program.language, 'zh-CN');
  assert.equal(program.coverage.morphological.status, 'not-covered');
  const deps = await call('get_task_dependencies', {task_id:'TASK-CORPUS-ES-RECONCILE'});
  assert.equal(deps.ready, true);
  const evidence = await call('get_evidence', {program_id:'PROG-LANG-ES-01',task_id:'TASK-CORPUS-ES-RECONCILE'});
  assert.equal(evidence.corpus_derivation.id, 'CORPUS-UD-ES-GSD-STATS');
  const before = db.prepare('SELECT COUNT(*) AS n FROM tasks').get().n;
  const dry = await call('validate_submission', {task_id:'TASK-CORPUS-ES-RECONCILE',verdict:'correct',explanation:'Local synthetic dry run with a substantive explanation and no claim of linguistic truth.',suggestion:'',source_url:'https://github.com/UniversalDependencies/UD_Spanish-GSD'});
  assert.equal(dry.writes, 0);
  assert.equal(dry.accepted, false);
  assert.equal(dry.would_enter_review, true);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM tasks').get().n, before);
});

test('local synthetic contribution demo runs from a genuine gap to staged attribution', () => {
  const result = run('examples/factory-contribution.mjs');
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const demo = JSON.parse(result.stdout);
  assert.equal(demo.synthetic, true);
  assert.equal(demo.localOnly, true);
  assert.equal(demo.genuineGap.taskId, 'TASK-CORPUS-ES-RECONCILE');
  assert.deepEqual(demo.genuineGap.missingForms, ['gracias','por favor']);
  assert.equal(demo.steps.find(s => s.step === 'local_validation').writes, 0);
  assert.equal(demo.final_status, 'accepted');
  assert.equal(demo.receipt.publication, 'staged only');
  assert.equal(demo.attribution.externalContributors, 0);
  assert.match(demo.attribution.note, /No external person/);
  assert.equal(demo.boundary.some(x => /No fabricated external contributor/.test(x)), true);
});

test('Lab snapshot is regenerated from six programs with no invented activity', () => {
  const check = run('scripts/export-lab.mjs', '--check');
  assert.equal(check.status, 0, check.stderr || check.stdout);
  const snapshot = read('apps/lab-explorer/snapshot.json');
  assert.equal(snapshot.schemaVersion, 2);
  assert.equal(snapshot.readOnly, true);
  assert.equal(snapshot.noLearnerData, true);
  assert.equal(snapshot.programs.length, 6);
  assert.equal(snapshot.activity.length, 0);
  assert.equal(snapshot.gaps.length > 0, true);
  assert.equal(snapshot.verification.summary.deterministicFailures.length, 0);
  assert.equal(snapshot.entryPoints.agent.tools.includes('validate_submission'), true);
  assert.match(snapshot.entryPoints.agent.onboardingPrompt, /Do not invent/);
  const html = readFileSync(root + 'apps/lab-explorer/index.html', 'utf8');
  assert.match(html, /No recorded activity/);
  assert.doesNotMatch(html, /leaderboard.*(join|sign|login)/i);
});

test('Factory CLI validates, inspects, prepares and refuses remote submission', () => {
  const inspect = run('scripts/factory-cli.mjs', 'inspect', '--program', 'PROG-LANG-ZH-01');
  assert.equal(inspect.status, 0, inspect.stderr);
  const inspected = JSON.parse(inspect.stdout);
  assert.equal(inspected.programs[0].primaryLearnerFacing, true);
  assert.equal(inspected.programs[0].coverage.competency, 'not-covered');

  const validate = run('scripts/factory-cli.mjs', 'validate');
  assert.equal(validate.status, 0, validate.stderr || validate.stdout);
  assert.equal(JSON.parse(validate.stdout).valid, true);

  const gaps = run('scripts/factory-cli.mjs', 'gaps', '--program', 'PROG-LANG-ES-01');
  assert.equal(gaps.status, 0, gaps.stderr);
  assert(JSON.parse(gaps.stdout).total > 0);

  const tasks = run('scripts/factory-cli.mjs', 'tasks');
  assert.equal(tasks.status, 0, tasks.stderr);
  assert.equal(JSON.parse(tasks.stdout).summary.total, 45);

  const readiness = run('scripts/factory-cli.mjs', 'readiness');
  assert.equal(readiness.status, 0, readiness.stderr);
  assert.equal(JSON.parse(readiness.stdout).overall, 'structural');
  assert(JSON.parse(readiness.stdout).blockers.some(x => /linguistic review/i.test(x)));

  const packet = run('scripts/factory-cli.mjs', 'prepare', '--task', 'TASK-CORPUS-ES-RECONCILE', '--source-url', 'https://github.com/UniversalDependencies/UD_Spanish-GSD');
  assert.equal(packet.status, 0, packet.stderr);
  const prepared = JSON.parse(packet.stdout);
  assert.equal(prepared.submit, false);
  assert.equal(prepared.artifact.findings.length, 0);
  assert.match(prepared.nextSteps.join(' '), /validate_submission/);

  const out = `work/cli-test-${process.pid}`;
  rmSync(root + out, {recursive: true, force: true});
  const init = run('scripts/factory-cli.mjs', 'init', '--language', 'zz-ZZ', '--id', 'SPEC-ZZ-01', '--out', out);
  assert.equal(init.status, 0, init.stderr || init.stdout);
  assert.equal(readdirSync(root + out).sort().join(','), 'competencies.json,graph.json,objectives.json,spec.json');
  rmSync(root + out, {recursive: true, force: true});
});

test('Factory CLI submit is a local dry run and never claims success', () => {
  const out = `work/packet-${process.pid}.json`;
  const prepare = run('scripts/factory-cli.mjs', 'prepare', '--task', 'TASK-CORPUS-ES-RECONCILE', '--write', out);
  assert.equal(prepare.status, 0, prepare.stderr);
  const dry = run('scripts/factory-cli.mjs', 'submit', '--packet', out);
  assert.equal(dry.status, 1);
  const result = JSON.parse(dry.stdout);
  assert.equal(result.submitted, false);
  assert.equal(result.productionWrite, false);
  assert(result.problems.length > 0);
  rmSync(root + out, {force: true});
});
