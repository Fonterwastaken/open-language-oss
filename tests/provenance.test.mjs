// Provenance registry gates (P0.2). The audit must pass with unresolved
// embedded text explicitly quarantined; the release gate must fail until
// the maintainer clears those records. Neither outcome may be faked by
// classifying asserted material as verified.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {readFile} from 'node:fs/promises';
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

test('provenance audit passes: registry complete, unresolved material quarantined', async () => {
  const {code, out} = await invoke('--json');
  assert.equal(code, 0, out);
  const summary = JSON.parse(out);
  assert.ok(summary.unresolvedRecordIds.length >= 10, 'embedded-text records must be listed unresolved, not hidden');
  assert.deepEqual(summary.errors, []);
  for (const id of summary.unresolvedRecordIds)
    assert.ok(summary.quarantinedSurfaces.length > 0);
});

test('release gate fails while unresolved embedded text is present, naming the blockers', async () => {
  const {code, out} = await invoke('--release');
  assert.equal(code, 1);
  assert.match(out, /release gate/);
  assert.match(out, /prov-embedded-domain-dialogues/);
});

test('registry: demo pack is the documented-synthetic cleared surface; nothing asserted is marked verified', async () => {
  const registry = JSON.parse(await readFile(new URL('../provenance-registry.json', import.meta.url), 'utf8'));
  const byId = new Map(registry.records.map(r => [r.id, r]));
  const demo = byId.get('prov-mandarin-demo-synthetic');
  assert.equal(demo.verificationStatus, 'documented-synthetic');
  assert.equal(demo.redistributionStatus, 'allowed');
  assert.equal(demo.license, 'CC BY 4.0');
  for (const r of registry.records) {
    for (const f of ['id', 'sourceId', 'sourceUrl', 'authorOrRightsHolder', 'license', 'attributionRequirements', 'redistributionStatus', 'modificationStatus', 'evidenceReference', 'verificationStatus', 'appliesTo'])
      assert.ok(f in r, `${r.id} missing ${f}`);
    if (r.verificationStatus === 'unresolved') {
      assert.equal(r.quarantine, true, `${r.id} must be quarantined`);
      assert.notEqual(r.redistributionStatus, 'allowed', `${r.id} must not claim cleared redistribution`);
    }
    if (r.redistributionStatus === 'allowed')
      assert.ok(!/(pending|unverified|replace|proposed)/i.test(r.license), `${r.id} allowed with placeholder licence`);
  }
  // The generated unresolved report must match the registry (no stale hand-edits).
  const report = await readFile(new URL('../docs/PROVENANCE-UNRESOLVED.md', import.meta.url), 'utf8');
  for (const r of registry.records.filter(r => r.verificationStatus === 'unresolved'))
    assert.ok(report.includes(r.id), `unresolved report missing ${r.id}`);
});
