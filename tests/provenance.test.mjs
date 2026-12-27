// Provenance registry gates. State after the 2026-12-27 replacements
// (docs/PROVENANCE-REPLACEMENTS.md): no unresolved records remain in HEAD
// contents, so both the audit and the release gate must pass. The gate
// would fail again if unresolved material (or an unrecorded binary asset)
// reappears.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {cp,mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {join,relative} from 'node:path';
import {promisify} from 'node:util';

const run = promisify(execFile);
const root = new URL('..', import.meta.url).pathname;
const script = 'scripts/check-provenance.mjs';

async function invoke(...args) {
  try {
    const {stdout, stderr} = await run('node', [script, ...args], {cwd: root});
    return {code: 0, out: stdout + stderr};
  } catch (e) {
    return {code: e.code, out: (e.stdout ?? '') + (e.stderr ?? '')};
  }
}

test('provenance audit passes with zero unresolved records', async () => {
  const {code, out} = await invoke('--json');
  assert.equal(code, 0, out);
  const summary = JSON.parse(out);
  assert.deepEqual(summary.unresolvedRecordIds, []);
  assert.deepEqual(summary.errors, []);
  assert.equal(summary.binaryAssets, 7); // 6 apps/web icons/SVGs + apps/landing/share.png integrated from open-language 2f559315
});

test('release gate passes: the release artifact (repository contents) contains no unresolved material', async () => {
  const {code, out} = await invoke('--release');
  assert.equal(code, 0, out);
  assert.match(out, /Release gate: PASS/);
});

test('registry: demo pack and all 12 replacements are documented-synthetic and cleared', async () => {
  const registry = JSON.parse(await readFile(new URL('../provenance-registry.json', import.meta.url), 'utf8'));
  const byId = new Map(registry.records.map(r => [r.id, r]));
  assert.equal(byId.get('prov-mandarin-demo-synthetic').verificationStatus, 'documented-synthetic');
  const replaced = [...byId.values()].filter(r => r.id.startsWith('prov-embedded-'));
  assert.equal(replaced.length, 12);
  for (const r of replaced) {
    assert.equal(r.verificationStatus, 'documented-synthetic', r.id);
    assert.equal(r.redistributionStatus, 'allowed', r.id);
    assert.equal(r.quarantine, false, r.id);
    assert.ok(r.evidenceReference.includes('PROVENANCE-REPLACEMENTS'), r.id);
  }
  for (const r of registry.records) {
    for (const f of ['id', 'sourceId', 'sourceUrl', 'authorOrRightsHolder', 'license', 'attributionRequirements', 'redistributionStatus', 'modificationStatus', 'evidenceReference', 'verificationStatus', 'appliesTo'])
      assert.ok(f in r, `${r.id} missing ${f}`);
    if (r.redistributionStatus === 'allowed')
      assert.ok(!/(pending|unverified|replace this|proposed)/i.test(r.license), `${r.id} allowed with placeholder licence`);
    if (r.verificationStatus === 'unresolved')
      assert.equal(r.quarantine, true, `${r.id} must be quarantined`);
  }
  const mobile = byId.get('prov-mobile-generated-draft-quarantine');
  assert.equal(mobile.verificationStatus, 'prohibited');
  assert.equal(mobile.redistributionStatus, 'prohibited');
  assert.equal(mobile.quarantine, true);
  const report = await readFile(new URL('../docs/PROVENANCE-UNRESOLVED.md', import.meta.url), 'utf8');
  assert.match(report, /No unresolved records/);
});

test('mobile payloads cannot bypass the quarantine gate', async () => {
  const tmp = await mkdtemp('/tmp/ol-provenance-mobile-');
  try {
    await cp(root, tmp, {
      recursive: true,
      filter: source => !/(^|\/)(?:\.git|node_modules|dist|work|\.core-sibling)(?:\/|$)/.test(relative(root, source)),
    });
    await mkdir(join(tmp, 'apps/mobile/generated'), {recursive: true});
    await writeFile(join(tmp, 'apps/mobile/App.js'), 'export default {};\n');
    await writeFile(join(tmp, 'apps/mobile/generated/mandarin.json'), JSON.stringify({
      provenance: {license: 'CC BY 4.0 proposed; not yet formally released'},
    }));
    await mkdir(join(tmp, 'work/quarantine/mobile'), {recursive: true});
    await writeFile(join(tmp, 'work/quarantine/mobile/ignored.sqlite'), 'ignored local-only payload');
    let result;
    try {
      const {stdout, stderr} = await run(process.execPath, [join(tmp, 'scripts/check-provenance.mjs'), '--release'], {cwd: tmp});
      result = {code: 0, out: stdout + stderr};
    } catch (error) {
      result = {code: error.code, out: (error.stdout ?? '') + (error.stderr ?? '')};
    }
    assert.notEqual(result.code, 0, result.out);
    assert.match(result.out, /apps\/mobile\/App\.js/);
    assert.match(result.out, /apps\/mobile\/generated\/mandarin\.json/);
    assert.match(result.out, /quarantined (?:file|surface)/);
    assert.doesNotMatch(result.out, /work\/quarantine\/mobile\/ignored\.sqlite/);
  } finally {
    await rm(tmp, {recursive: true, force: true});
  }
});
