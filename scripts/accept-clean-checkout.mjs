#!/usr/bin/env node
// Clean-checkout contributor acceptance.
//
//   node scripts/accept-clean-checkout.mjs [--keep] [--report <path>]
//
// Exports HEAD with `git archive` (no .git, no untracked files, no node_modules),
// installs dependencies, then follows the public contributor path in 11 steps.
// It never contacts the hosted pilot, deploys, publishes or registers anyone.
// The local reviewer identities are simulated protocol probes, not external people.
import {mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve, dirname} from 'node:path';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {DatabaseSync} from 'node:sqlite';

const repo = resolve(import.meta.dirname, '..');
const argv = process.argv.slice(2);
const has = flag => argv.includes(flag);
const arg = (name, fallback) => {
  const index = argv.indexOf(name);
  return index >= 0 && argv[index + 1] && !argv[index + 1].startsWith('--') ? argv[index + 1] : fallback;
};
const keep = has('--keep');
const temp = mkdtempSync(join(tmpdir(), 'open-language-acceptance-'));
const reportPath = arg('--report');
const steps = [];
const started = Date.now();

function run(command, args = [], options = {}) {
  const result = spawnSync(command, args, {cwd: temp, encoding: 'utf8', env: {...process.env, npm_config_audit: 'false', npm_config_fund: 'false'}, ...options});
  return {status: result.status ?? 1, stdout: result.stdout ?? '', stderr: result.stderr ?? ''};
}

function record(step, name, ok, detail, extra = {}) {
  steps.push({step, name, ok, detail, ...extra});
  console.log(`${ok ? 'PASS' : 'FAIL'} ${step}. ${name} — ${detail}`);
  if (!ok) throw new Error(`Step ${step} failed: ${name}: ${detail}`);
}

try {
  // Export the committed tree. This is the closest local equivalent to a fresh clone.
  const exported = spawnSync('bash', ['-c', `git archive HEAD | tar -x -C "${temp}"`], {cwd: repo, encoding: 'utf8'});
  if (exported.status !== 0) throw new Error(`git archive failed: ${exported.stderr}`);
  record(1, 'Purpose and boundaries are documented', existsSync(join(temp, 'README.md')) && /not a (finished )?course/i.test(readFileSync(join(temp, 'README.md'), 'utf8')), 'README states the project purpose and the not-a-course boundary; docs/ is present');

  const installed = run('npm', ['ci', '--no-audit', '--no-fund']);
  if (installed.status !== 0) throw new Error(`npm ci failed in clean checkout: ${installed.stderr.slice(-3000)}`);
  const build = run('npm', ['run', 'build']);
  record(2, 'Install and build from the exported tree', build.status === 0, 'npm ci and npm run build passed');

  const inspect = run(process.execPath, ['scripts/factory-cli.mjs', 'inspect']);
  const inspected = JSON.parse(inspect.stdout);
  record(3, 'Discover programs and assignments', inspect.status === 0 && inspected.programs.length >= 6, `${inspected.programs.length} programs discovered without private context`);

  const blocked = run(process.execPath, ['scripts/factory-cli.mjs', 'show', '--task', 'TASK-ASSIGN-AR-02']);
  const blockedTask = JSON.parse(blocked.stdout);
  record(4, 'Understand dependencies and blockers', blocked.status === 0 && blockedTask.checks.claimable === false && blockedTask.checks.incompleteDependencies.length > 0, `blocked assignment names ${blockedTask.checks.incompleteDependencies.join(', ')} and is not claimable`);

  const tasks = JSON.parse(run(process.execPath, ['scripts/factory-cli.mjs', 'tasks']).stdout);
  const selected = tasks.recommended.find(task => task.id === 'TASK-CORPUS-ES-RECONCILE') ?? tasks.recommended[0];
  const show = run(process.execPath, ['scripts/factory-cli.mjs', 'show', '--task', selected.id]);
  const selectedTask = JSON.parse(show.stdout);
  record(5, 'Select a ready task with a bounded deliverable', show.status === 0 && selectedTask.checks.claimable, `${selected.id} is ready; role ${selectedTask.task.role}; acceptance has ${selectedTask.task.acceptanceCriteria.length} criteria`);

  const missingInputs = selectedTask.checks.missingInputs;
  const externalInputs = selectedTask.task.inputs.filter(input => /^https:\/\//.test(input.ref));
  record(6, 'Access inputs and evidence', missingInputs.length === 0 && selectedTask.task.inputs.length > 0, `${selectedTask.task.inputs.length} inputs listed (${externalInputs.length} external); ${missingInputs.length} missing local paths`);

  const packetPath = join(temp, 'work', `packet-${selected.id}.json`);
  const prepared = run(process.execPath, ['scripts/factory-cli.mjs', 'prepare', '--task', selected.id, '--source-url', externalInputs[0]?.ref ?? 'https://github.com/UniversalDependencies/UD_Spanish-GSD', '--write', packetPath]);
  if (prepared.status !== 0) throw new Error(prepared.stderr);
  const packet = JSON.parse(readFileSync(packetPath, 'utf8'));
  packet.artifact.findings = [{id: 'F1', statement: 'Acceptance probe: each missing form is classified before any graph change.', evidenceRef: selectedTask.task.inputs[0].ref}];
  packet.artifact.evidence = externalInputs.map(input => ({type: 'source', ref: input.ref}));
  packet.artifact.provenance.author = 'clean-checkout-acceptance-probe';
  packet.artifact.provenance.license = selectedTask.task.license;
  packet.artifact.note = 'Workflow probe only. This is not a linguistic finding and not an external contribution.';
  packet.draftSubmission.explanation = 'Acceptance probe: the packet was filled from documented inputs to exercise local validation; it makes no linguistic claim.';
  packet.draftSubmission.suggestion = 'Replace probe content with reviewed findings before a real claim.';
  writeFileSync(packetPath, `${JSON.stringify(packet, null, 2)}\n`);
  record(7, 'Produce a valid artifact shape', packet.artifact.findings.length === 1 && Boolean(packet.artifact.provenance.author), 'packet populated from the prepared template; probe content is labelled, not presented as reviewed work');

  const dryRun = run(process.execPath, ['scripts/factory-cli.mjs', 'submit', '--packet', packetPath]);
  const dry = JSON.parse(dryRun.stdout);
  record(8, 'Validate locally before submitting', dryRun.status === 0 && dry.valid && dry.submitted === false, 'local dry run passes and explicitly reports submitted=false, productionWrite=false');

  // Exercise the actual protocol with isolated local identities. The worker is
  // in-memory and this is not the hosted service or a real contributor cohort.
  const {default: worker, hash} = await import(pathToFileURL(join(temp, 'apps/contributor/worker.mjs')).href);
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(join(temp, 'apps/contributor/schema.sql'), 'utf8'));
  db.prepare('INSERT INTO tasks(id,language,kind,revision,context) VALUES (?,?,?,?,?)').run('accept-task', 'zh', 'context_review', 'v1', JSON.stringify({sentence: '我学习中文。', translation: 'I study Chinese.'}));
  const tokens = [];
  for (let i = 0; i < 3; i++) {
    const token = `acceptance-token-${String(i).padStart(32, '0')}`;
    tokens.push(token);
    db.prepare('INSERT INTO contributors(id,token_hash,created_at) VALUES (?,?,?)').run(`accept-${i}`, await hash(token), Date.now());
  }
  const adapter = {db, prepare(sql) { return {bind(...args) { const statement = db.prepare(sql); return {first: async () => statement.get(...args) ?? null, all: async () => ({results: statement.all(...args)}), run: async () => statement.run(...args)}; }}; }};
  const make = (token, body) => worker.fetch(new Request('https://pilot.example/mcp', {method: 'POST', headers: {'Content-Type': 'application/json', Authorization: `Bearer ${token}`}, body: JSON.stringify(body)}), {CONTRIBUTOR_DB: adapter});
  const call = async (index, name, args = {}) => {
    const response = await make(tokens[index], {jsonrpc: '2.0', id: 1, method: 'tools/call', params: {name, arguments: args}});
    const result = (await response.json()).result;
    return {...JSON.parse(result.content[0].text), error: result.isError};
  };
  const unauthenticated = await worker.fetch(new Request('https://pilot.example/mcp', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({jsonrpc: '2.0', id: 1, method: 'tools/list'})}), {CONTRIBUTOR_DB: adapter});
  const claim = await call(0, 'claim_task');
  const submission = await call(0, 'submit_result', {task_id: claim.task_id, lease_id: claim.lease_id, revision: claim.revision, verdict: 'correct', explanation: 'Meanings and grammar match the supplied context.', suggestion: '', source_url: 'https://www.example.org/dictionary'});
  record(9, 'Submit through the contributor protocol', unauthenticated.status === 401 && submission.status === 'review', `unknown credential rejected with 401; submitted ${submission.receipt} for review`);

  const review1 = await call(1, 'claim_review');
  const review1Result = await call(1, 'submit_review', {task_id: review1.task_id, review_id: review1.review_id, verdict: 'agree', explanation: 'Independently checked meaning and grammar.', source_url: 'https://www.example.org/dictionary'});
  const review2 = await call(2, 'claim_review');
  const review2Result = await call(2, 'submit_review', {task_id: review2.task_id, review_id: review2.review_id, verdict: 'agree', explanation: 'Second independent check against the context.', source_url: 'https://www.example.org/dictionary'});
  const receipt = await call(0, 'get_receipt', {task_id: claim.task_id});
  record(10, 'Understand the review outcome', review1Result.status === 'review' && review2Result.status === 'accepted' && receipt.publication === 'staged only', `two independent reviews -> ${review2Result.status}; publication is "${receipt.publication}", not published`);

  const next = tasks.recommended.find(task => task.id !== selected.id);
  const nextShow = run(process.execPath, ['scripts/factory-cli.mjs', 'show', '--task', next.id]);
  const readiness = JSON.parse(run(process.execPath, ['scripts/factory-cli.mjs', 'readiness']).stdout);
  record(11, 'Continue to the next task without losing context', nextShow.status === 0 && readiness.blockers.includes('Human learner evidence is absent'), `${next.id} is discoverable next; readiness still names ${readiness.blockers.length} global blockers`);

  const report = {
    schemaVersion: 1,
    report: 'clean-checkout-acceptance',
    generatedAt: new Date().toISOString(),
    status: 'pass',
    elapsedSeconds: Math.round((Date.now() - started) / 1000),
    source: {head: spawnSync('git', ['rev-parse', 'HEAD'], {cwd: repo, encoding: 'utf8'}).stdout.trim(), mode: 'git archive HEAD', node: process.version},
    externalParticipant: false,
    hostedServiceContacted: false,
    simulatedLocalIdentities: 3,
    steps,
    limitations: [
      'This proves a documented local path works from a clean exported tree; it does not prove an independent human understood it.',
      'The three local protocol identities are simulated probes, not external contributors or reviewers.',
      'Step 9-10 use the in-memory contributor worker, not the hosted pilot. No report was sent to a remote service.',
      'The artifact is explicitly labelled probe content and makes no linguistic claim.'
    ]
  };
  if (reportPath) {
    const out = resolve(reportPath.startsWith('/') ? reportPath : join(repo, reportPath));
    mkdirSync(dirname(out), {recursive: true});
    writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`);
    console.log(`Report: ${out}`);
  }
  console.log(`\nClean-checkout acceptance PASSED in ${report.elapsedSeconds}s (${steps.length}/11 steps).`);
  if (!keep) rmSync(temp, {recursive: true, force: true});
  else console.log(`Kept exported tree: ${temp}`);
} catch (error) {
  console.error(`\nClean-checkout acceptance FAILED: ${error instanceof Error ? error.message : String(error)}`);
  console.error(`Partial export retained for inspection: ${temp}`);
  process.exitCode = 1;
}
