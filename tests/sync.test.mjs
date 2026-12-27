// Repository synchronization guard (P0.3): manifest integrity, shared-file
// contract, export-surface snapshot, and cross-repo drift detection against
// a fixture Core checkout (including EOF-whitespace tolerance).
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {cp, mkdtemp, readFile, rm, writeFile, mkdir} from 'node:fs/promises';
import {promisify} from 'node:util';

const run = promisify(execFile);
const root = new URL('..', import.meta.url).pathname;
async function invoke(...args) {
  try {
    const {stdout, stderr} = await run('node', ['scripts/check-sync.mjs', ...args], {cwd: root});
    return {code: 0, out: stdout + stderr};
  } catch (e) { return {code: e.code, out: (e.stdout ?? '') + (e.stderr ?? '')}; }
}

test('sync check without Core passes: identity, manifest, contract, exports', async () => {
  const {code, out} = await invoke('--json');
  assert.equal(code, 0, out);
  const s = JSON.parse(out);
  assert.equal(s.package, 'open-language-oss');
  assert.equal(s.sharedFiles, 24);
  assert.equal(s.ossOnlyFiles, 83); // learner-experience + scientific/language-intelligence + OSS-canonical runtime index/session + integration files
  assert.equal(s.exportsChecked, 26);
});

test('cross-repo check: normalized-identical twin passes, semantic drift and missing files fail', async () => {
  const contract = JSON.parse(await readFile(new URL('../docs/SHARED-SOURCES.json', import.meta.url), 'utf8'));
  const tmp = await mkdtemp('/tmp/ol-sync-fixture-');
  try {
    const core = tmp + '/core';
    await mkdir(core + '/packages/content-factory', {recursive: true});
    await writeFile(core + '/packages/content-factory/index.mjs', '// fixture\n');
    for (const f of contract.sharedFiles) {
      await mkdir(core + '/' + f.slice(0, f.lastIndexOf('/')), {recursive: true});
      const text = await readFile(root + f, 'utf8');
      // Core form: exactly one trailing newline (OSS carries an extra blank line).
      await writeFile(core + '/' + f, text.replace(/\s+$/u, '') + '\n');
    }
    const ok = await invoke('--core', core);
    assert.equal(ok.code, 0, ok.out);

    // Semantic drift in one shared file must fail and be named.
    const victim = 'packages/speech-core/src/sandhi.ts';
    await writeFile(core + '/' + victim, (await readFile(core + '/' + victim, 'utf8')) + '\n// drift\n');
    const drifted = await invoke('--core', core);
    assert.equal(drifted.code, 1);
    assert.match(drifted.out, /sandhi\.ts/);

    // Missing shared file must fail.
    await rm(core + '/' + victim);
    const missing = await invoke('--core', core);
    assert.equal(missing.code, 1);
    assert.match(missing.out, /missing/);
  } finally {
    await rm(tmp, {recursive: true, force: true});
  }
});

test('manifest regeneration is a no-op on the current tree', async () => {
  const before = await readFile(new URL('../source-manifest.json', import.meta.url), 'utf8');
  await run('node', ['scripts/update-manifest.mjs'], {cwd: root});
  const after = await readFile(new URL('../source-manifest.json', import.meta.url), 'utf8');
  assert.equal(after, before);
});
