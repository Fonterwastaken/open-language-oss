#!/usr/bin/env node
// OSS-side repository synchronization check (see docs/PUBLIC-REPOSITORIES.md).
//
// Usage:
//   node scripts/check-sync.mjs [--json] [--core <path-to-open-language-core>]
//   npm run sync:check                                  # local/CI without Core
//   npm run sync:check -- --core ../open-language-core  # with a Core checkout
//
// Without --core: verifies source-manifest.json digests match the OSS files,
// every contract shared/OSS-only file exists, the root package identity is
// open-language-oss, and the built runtime export surface of the 26 formerly
// shared modules matches tests/shared-exports.json (requires `npm run build`).
// With --core: additionally compares the 24 shared files against Core after
// normalizing CRLF and EOF whitespace (harmless trailing-whitespace-only
// differences never fail), reports missing files and unexpected
// Core-only/OSS-only files, and compares source-level export names.
// Exit: 0 = in sync, 1 = drift found, 2 = usage/IO error.
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join, relative, resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const jsonMode = args.includes('--json');
const coreIdx = args.indexOf('--core');
const corePath = coreIdx >= 0 ? args[coreIdx + 1] : null;
if (coreIdx >= 0 && !corePath) { console.error('Usage: node scripts/check-sync.mjs [--json] [--core <path>]'); process.exit(2); }

const errors = [];
const contract = JSON.parse(readFileSync(join(root, 'docs/SHARED-SOURCES.json'), 'utf8'));
const shared = contract.sharedFiles;
const ossOnlyExpected = new Set(contract.ossOnlyFiles);
const coreOnlyExpected = new Set(Object.keys(contract.coreOnlyExpected));
const normalize = t => t.replace(/\r\n/g, '\n').replace(/\s+$/u, '');
const sha256 = buf => createHash('sha256').update(buf).digest('hex');

function listPackages(base) {
  const out = [];
  const walk = dir => {
    for (const e of readdirSync(dir, {withFileTypes: true})) {
      if (e.name === 'node_modules' || e.name === 'dist') continue;
      const full = join(dir, e.name);
      if (e.isDirectory()) walk(full); else if (e.isFile()) out.push(relative(base, full));
    }
  };
  walk(join(base, 'packages'));
  return out.sort();
}

// 1. Package identity (P0.1): no collision with Core's root package name.
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
if (pkg.name !== 'open-language-oss') errors.push(`root package name is ${pkg.name}, expected open-language-oss`);
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
if (lock.name !== 'open-language-oss' || lock.packages?.['']?.name !== 'open-language-oss')
  errors.push('package-lock.json root name is not open-language-oss (regenerate with npm install)');

// 2. Manifest integrity + contract completeness.
const manifest = JSON.parse(readFileSync(join(root, 'source-manifest.json'), 'utf8'));
const ossFiles = listPackages(root);
for (const [rel, digest] of Object.entries(manifest.files ?? {})) {
  const full = join(root, rel);
  if (!existsSync(full)) errors.push(`manifest file missing: ${rel}`);
  else if (sha256(readFileSync(full)) !== digest) errors.push(`manifest digest mismatch: ${rel} (run npm run manifest if intentional)`);
}
for (const f of [...shared, ...contract.ossOnlyFiles])
  if (!ossFiles.includes(f)) errors.push(`contract file missing from OSS: ${f}`);
for (const f of ossFiles)
  if (!shared.includes(f) && !ossOnlyExpected.has(f)) errors.push(`OSS packages file not in sync contract: ${f} (add it to docs/SHARED-SOURCES.json deliberately)`);

// 3. Runtime export surface of shared modules (built output).
const snapshot = JSON.parse(readFileSync(join(root, 'tests/shared-exports.json'), 'utf8'));
let exportsChecked = 0;
for (const [distRel, expected] of Object.entries(snapshot)) {
  const full = join(root, distRel);
  if (!existsSync(full)) { errors.push(`built module missing: ${distRel} (run npm run build)`); continue; }
  const mod = await import(full);
  const actual = Object.keys(mod).sort();
  exportsChecked++;
  if (JSON.stringify(actual) !== JSON.stringify([...expected].sort()))
    errors.push(`export drift in ${distRel}: expected [${expected}], got [${actual}]`);
}

// 4. Optional cross-repo comparison against a Core checkout.
let coreCompared = 0;
const drift = [], missingInOss = [], missingInCore = [], unexpectedCoreOnly = [], unexpectedOssOnly = [];
function sourceExports(text) {
  const names = new Set();
  for (const m of text.matchAll(/export\s+(?:declare\s+)?(?:async\s+)?(?:function|const|let|var|class|type|interface|enum)\s*\*?\s*([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
  for (const m of text.matchAll(/export\s*\{([^}]+)\}/g))
    for (const part of m[1].split(',')) {
      const name = part.trim().split(/\s+as\s+/).pop()?.trim();
      if (name && /^[A-Za-z_$][\w$]*$/.test(name)) names.add(name);
    }
  return [...names].sort();
}
if (corePath) {
  const coreRoot = resolve(corePath);
  if (!existsSync(join(coreRoot, 'packages'))) { console.error(`--core path has no packages/: ${coreRoot}`); process.exit(2); }
  const coreFiles = listPackages(coreRoot);
  for (const f of coreFiles) {
    if (shared.includes(f)) continue;
    if (!coreOnlyExpected.has(f)) unexpectedCoreOnly.push(f);
  }
  for (const f of ossFiles) {
    if (shared.includes(f)) continue;
    if (!ossOnlyExpected.has(f)) unexpectedOssOnly.push(f);
  }
  for (const f of shared) {
    const inCore = join(coreRoot, f), inOss = join(root, f);
    if (!existsSync(inCore)) { missingInCore.push(f); continue; }
    if (!existsSync(inOss)) { missingInOss.push(f); continue; }
    const a = readFileSync(inCore, 'utf8'), b = readFileSync(inOss, 'utf8');
    coreCompared++;
    if (normalize(a) !== normalize(b)) {
      drift.push(f);
      const ea = sourceExports(a), eb = sourceExports(b);
      if (JSON.stringify(ea) !== JSON.stringify(eb))
        errors.push(`incompatible public exports in ${f}: core-only [${ea.filter(x => !eb.includes(x))}] oss-only [${eb.filter(x => !ea.includes(x))}]`);
    }
  }
  for (const f of drift) errors.push(`content drift vs Core: ${f}`);
  for (const f of missingInCore) errors.push(`shared file missing in Core checkout: ${f}`);
  for (const f of missingInOss) errors.push(`shared file missing in OSS: ${f}`);
  for (const f of unexpectedCoreOnly) errors.push(`unexpected Core-only file (update docs/SHARED-SOURCES.json if deliberate): ${f}`);
  for (const f of unexpectedOssOnly) errors.push(`unexpected OSS-only file (update docs/SHARED-SOURCES.json if deliberate): ${f}`);
}

const summary = {
  package: pkg.name, sharedFiles: shared.length, ossOnlyFiles: contract.ossOnlyFiles.length,
  manifestFiles: Object.keys(manifest.files ?? {}).length, exportsChecked,
  corePath: corePath ? resolve(corePath) : null, coreCompared,
  contentDrift: drift, missingInCore, missingInOss, unexpectedCoreOnly, unexpectedOssOnly, errors,
};
if (jsonMode) console.log(JSON.stringify(summary, null, 2));
else {
  console.log(`Sync check (${pkg.name}): ${shared.length} shared files, ${contract.ossOnlyFiles.length} OSS-only files`);
  console.log(`Manifest digests verified: ${summary.manifestFiles}; export surfaces verified: ${exportsChecked}`);
  if (corePath) console.log(`Core comparison (${resolve(corePath)}): ${coreCompared} shared files compared (EOF-whitespace normalized)`);
  else console.log('Core comparison: skipped (pass --core <path> with a checkout of open-language-core)');
  if (errors.length) { console.error('\nSYNC ERRORS:'); for (const e of errors) console.error(`  - ${e}`); }
  else console.log('\nSync check: PASS');
}
process.exit(errors.length ? 1 : 0);
