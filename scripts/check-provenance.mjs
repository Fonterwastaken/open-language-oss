#!/usr/bin/env node
// Provenance completeness and redistribution gate for public educational
// materials. See docs/PROVENANCE.md for the policy this enforces.
//
// Usage:
//   node scripts/check-provenance.mjs [--json] [--release] [--write-report <path>]
//   npm run provenance            # audit: registry must be complete & consistent
//   npm run provenance:release    # release gate: fails while any quarantined
//                                 # (unresolved/prohibited) material is present
//
// Default (audit) mode exits 0 only if every applicable educational surface
// is covered by a registry record, every record is well-formed, no record
// claims redistribution with a placeholder/unverified licence, and every
// unresolved record is explicitly quarantined. Unresolved material is
// reported, not hidden. --release additionally fails if any record covering
// repository material is not redistribution-allowed.
import {existsSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join, relative, resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const jsonMode = args.includes('--json');
const releaseMode = args.includes('--release');
const writeReportAt = (() => {
  const i = args.indexOf('--write-report');
  return i >= 0 ? args[i + 1] : null;
})();
if (writeReportAt !== null && !args[args.indexOf('--write-report') + 1]) {
  console.error('Usage: node scripts/check-provenance.mjs [--json] [--release] [--write-report <path>]');
  process.exit(2);
}

const REQUIRED = ['id', 'sourceId', 'sourceUrl', 'authorOrRightsHolder', 'license',
  'attributionRequirements', 'redistributionStatus', 'modificationStatus',
  'evidenceReference', 'verificationStatus', 'appliesTo', 'quarantine', 'notes'];
const VERIFICATION = ['verified-project-authored', 'verified-third-party', 'documented-synthetic', 'unresolved', 'prohibited'];
const STATUS = ['allowed', 'unresolved', 'prohibited'];
const PLACEHOLDER = /(replace|pending|proposed|unverified|unreleased|to be determined|tbd)/i;
const HANZI_THRESHOLD = 50; // Hanzi chars in a .ts file => embedded educational text surface
const BINARY_EXT = /\.(png|jpe?g|gif|svg|webp|mp3|wav|ogg|m4a|woff2?|ttf|otf|bin|sqlite|db|zip|tar|gz)$/i;

const errors = [];
const registryPath = join(root, 'provenance-registry.json');
if (!existsSync(registryPath)) { console.error('provenance-registry.json not found'); process.exit(2); }
const registry = JSON.parse(readFileSync(registryPath, 'utf8'));
if (registry.schemaVersion !== 1 || !Array.isArray(registry.records) || !registry.records.length)
  errors.push('registry must have schemaVersion 1 and a non-empty records array');

const records = registry.records ?? [];
const seenIds = new Set(), seenSources = new Set();
for (const r of records) {
  for (const f of REQUIRED) if (!(f in r)) errors.push(`record ${r.id ?? '(no id)'} missing field ${f}`);
  if (seenIds.has(r.id)) errors.push(`duplicate record id ${r.id}`); seenIds.add(r.id);
  if (seenSources.has(r.sourceId)) errors.push(`duplicate sourceId ${r.sourceId}`); seenSources.add(r.sourceId);
  if (!VERIFICATION.includes(r.verificationStatus)) errors.push(`${r.id}: invalid verificationStatus ${r.verificationStatus}`);
  if (!STATUS.includes(r.redistributionStatus)) errors.push(`${r.id}: invalid redistributionStatus ${r.redistributionStatus}`);
  if (!STATUS.includes(r.modificationStatus)) errors.push(`${r.id}: invalid modificationStatus ${r.modificationStatus}`);
  if (!Array.isArray(r.appliesTo)) errors.push(`${r.id}: appliesTo must be an array`);
  if (typeof r.quarantine !== 'boolean') errors.push(`${r.id}: quarantine must be boolean`);
  if (r.redistributionStatus === 'allowed') {
    if (PLACEHOLDER.test(r.license ?? '')) errors.push(`${r.id}: placeholder/unverified licence cannot claim redistributionStatus=allowed`);
    if (r.verificationStatus === 'unresolved' || r.verificationStatus === 'prohibited')
      errors.push(`${r.id}: ${r.verificationStatus} material cannot claim redistributionStatus=allowed`);
    if (r.quarantine) errors.push(`${r.id}: quarantined material cannot claim redistributionStatus=allowed`);
    if (!r.authorOrRightsHolder?.trim()) errors.push(`${r.id}: redistribution-allowed record needs authorOrRightsHolder`);
  }
  if ((r.verificationStatus === 'unresolved' || r.redistributionStatus === 'unresolved' || r.redistributionStatus === 'prohibited') && !r.quarantine)
    errors.push(`${r.id}: unresolved/prohibited material must be quarantined (excluded from cleared exports and contributor assignments)`);
}

// --- Coverage inventory -------------------------------------------------
function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir, {withFileTypes: true})) {
    // Quarantine, local acceptance output and the read-only Core comparison are
    // not part of the public release artifact. Never inventory or count them.
    if (['node_modules', 'dist', '.git', 'work', '.core-sibling'].includes(e.name)) continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(full)); else if (e.isFile()) out.push(full);
  }
  return out;
}
const matchesPattern = (file, pattern) =>
  pattern.endsWith('/**/*.ts') ? file.startsWith(pattern.slice(0, -7) + '/') && file.endsWith('.ts')
  : pattern.endsWith('/**') ? file.startsWith(pattern.slice(0, -3) + '/')
  : file === pattern;
const coveredBy = file => records.filter(r => (r.appliesTo ?? []).some(p => matchesPattern(file, p)));
// A verified-code reference record may prohibit future external assets without
// quarantining the code file itself. Only unresolved/prohibited content records
// make every covered file a release blocker.
const quarantinesFile = r => r.quarantine && (r.verificationStatus === 'unresolved' || r.verificationStatus === 'prohibited');
const educational = []; // surfaces that need a *content* record (not just the code record)
for (const full of walk(join(root, 'packages')).filter(f => f.endsWith('.ts'))) {
  const rel = relative(root, full);
  const hanzi = (readFileSync(full, 'utf8').match(/[\u4e00-\u9fff]/gu) ?? []).length;
  if (hanzi >= HANZI_THRESHOLD) educational.push({file: rel, kind: 'embedded-text', hanzi});
}
for (const full of walk(join(root, 'examples')).filter(f => f.endsWith('.json'))) {
  educational.push({file: relative(root, full), kind: 'example-pack'});
}
for (const dir of ['languages','corpora','science/fixtures','apps/mobile/generated']) {
  // Mobile generated educational payloads are inventoried too: they must not
  // bypass the registry merely because the app is outside the engine packages.
  if (!existsSync(join(root, dir))) continue;
  for (const full of walk(join(root, dir)).filter(f => f.endsWith('.json'))) educational.push({file: relative(root, full), kind: 'synthetic-fixture'});
}
for (const f of ['languages/lab-snapshot.json','apps/lab-explorer/snapshot.json']) if (existsSync(join(root,f))) educational.push({file: f, kind: 'lab-snapshot'});
const quarantinedSurfaces = [];
for (const s of educational) {
  const covering = coveredBy(s.file).filter(r => r.id !== 'prov-code-apache');
  if (!covering.length) errors.push(`no provenance record covers educational material ${s.file}`);
  for (const r of covering) if (quarantinesFile(r)) quarantinedSurfaces.push({file: s.file, recordId: r.id});
}
const publicFiles = walk(root).map(f => relative(root, f));
// A quarantine applies to every covered file, including source and other
// non-educational assets. Educational JSON alone is not the release boundary.
const quarantinedFiles = [];
for (const file of publicFiles) {
  for (const r of coveredBy(file).filter(r => quarantinesFile(r) && r.id !== 'prov-code-apache'))
    quarantinedFiles.push({file, recordId: r.id});
}
// Any public binary/media asset needs an explicit redistribution-allowed record.
const binaries = publicFiles.filter(f => BINARY_EXT.test(f) && !f.startsWith('scripts/'));
for (const b of binaries) {
  const covering = coveredBy(b);
  if (!covering.some(r => r.redistributionStatus === 'allowed'))
    errors.push(`binary/media asset ${b} has no redistribution-allowed provenance record`);
}
// Cross-check the demo pack's own provenance against its registry record.
const demo = JSON.parse(readFileSync(join(root, 'examples/mandarin-demo.json'), 'utf8'));
const demoRecord = records.find(r => r.id === 'prov-mandarin-demo-synthetic');
if (!demoRecord) errors.push('missing prov-mandarin-demo-synthetic record');
else {
  if (demo.provenance?.license !== 'CC BY 4.0' || demoRecord.license !== 'CC BY 4.0')
    errors.push('mandarin-demo pack provenance licence and registry record disagree');
  if (!demo.provenance?.author?.trim()) errors.push('mandarin-demo pack provenance.author is empty');
}

const unresolved = records.filter(r => r.verificationStatus === 'unresolved');
const prohibited = records.filter(r => r.redistributionStatus === 'prohibited');
const summary = {
  records: records.length,
  byVerification: Object.fromEntries(VERIFICATION.map(v => [v, records.filter(r => r.verificationStatus === v).length])),
  educationalSurfaces: educational.length,
  binaryAssets: binaries.length,
  unresolvedRecordIds: unresolved.map(r => r.id),
  prohibitedRecordIds: prohibited.map(r => r.id),
  quarantinedSurfaces: [...new Set(quarantinedSurfaces.map(s => s.file))],
  quarantinedFiles: [...new Set(quarantinedFiles.map(s => s.file))],
  errors,
};

if (writeReportAt) {
  const lines = [
    '# Provenance status — unresolved records',
    '',
    'Generated by `node scripts/check-provenance.mjs --write-report docs/PROVENANCE-UNRESOLVED.md`.',
    'Do not edit by hand; update `provenance-registry.json` and regenerate.',
    '',
  ];
  if (unresolved.length) {
    lines.push(
      'The records below assert project authorship only at repository level',
      '(`NOTICE` / `RELEASE-SCOPE.md`) with no per-record source registry in this',
      'snapshot. They are **quarantined**: excluded from legally cleared release',
      'exports and from public contributor assignments until each item is cleared.',
      '',
      '| Record | Applies to | Asserted licence | Needed from the maintainer |',
      '| --- | --- | --- | --- |',
      ...unresolved.map(r => `| \`${r.id}\` | ${r.appliesTo.join(', ')} | ${r.license} | Per-record registry: original source, rights holder, licence text/URL, redistribution + modification rights, attribution string, evidence reference. Then set verificationStatus/redistributionStatus in provenance-registry.json and regenerate this report. |`),
      '',
    );
  } else {
    lines.push(
      '**No unresolved records.** Every educational surface in this repository is',
      'covered by a verified or documented-synthetic record, and',
      '`npm run provenance:release` passes on the repository contents.',
      'See `docs/PROVENANCE-REPLACEMENTS.md` for the 2026-12-27 replacement of',
      'the previously unresolved embedded-text modules and the residual',
      'git-history exposure that replacement does not erase.',
      '',
    );
  }
  lines.push(
    'Prohibited / reference-only records (prohibited content files are blocked from cleared exports; reference-only asset records do not clear assets):',
    '',
    ...prohibited.map(r => `- \`${r.id}\` — ${r.appliesTo.join(', ')}: ${r.notes}`),
    '',
    'Cleared for redistribution as documented: `prov-mandarin-demo-synthetic`',
    '(CC BY 4.0, synthetic demo pack; draft, not linguistically validated) and',
    '`prov-code-apache` (Apache-2.0 code patterns).',
    '',
  );
  writeFileSync(resolve(root, writeReportAt), lines.join('\n'));
}

if (releaseMode) {
  // The gate judges the release artifact's actual contents: unresolved
  // records and quarantined educational surfaces block it, as does any
  // binary/media asset without a redistribution-allowed record (checked
  // above). A prohibited *reference-patterns* record (audio.ts) blocks
  // nothing while zero assets are present, because it clears no asset.
  for (const r of records.filter(r => r.verificationStatus === 'unresolved'))
    errors.push(`release gate: record ${r.id} is unresolved and blocks a legally cleared export`);
  for (const s of quarantinedSurfaces)
    errors.push(`release gate: quarantined surface ${s.file} (${s.recordId}) is present in the release artifact`);
  for (const s of quarantinedFiles)
    if (!quarantinedSurfaces.some(surface => surface.file === s.file))
      errors.push(`release gate: quarantined file ${s.file} (${s.recordId}) is present in the release artifact`);
}

if (jsonMode) {
  console.log(JSON.stringify({...summary, releaseMode}, null, 2));
} else {
  console.log(`Provenance registry: ${summary.records} record(s)`);
  for (const [k, v] of Object.entries(summary.byVerification)) console.log(`  ${k}: ${v}`);
  console.log(`Educational surfaces covered: ${summary.educationalSurfaces}; binary/media assets tracked: ${summary.binaryAssets}`);
  if (summary.unresolvedRecordIds.length) console.log(`Unresolved (quarantined): ${summary.unresolvedRecordIds.join(', ')}`);
  if (errors.length) { console.error('\nPROVENANCE ERRORS:'); for (const e of errors) console.error(`  - ${e}`); }
  else console.log(releaseMode ? '\nRelease gate: PASS (all material cleared)' : `\nProvenance audit: PASS (registry complete${summary.unresolvedRecordIds.length ? '; unresolved material explicitly quarantined' : '; no unresolved material'})`);
}
process.exit(errors.length ? 1 : 0);
