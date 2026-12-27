#!/usr/bin/env node
// Reproducible, licence-aware corpus derivation.
//
// Raw corpora never enter this repository. This script reads a local checkout of
// a rights-cleared source, verifies the declared licence and version, computes
// aggregate statistics, and writes (or checks) a committed derivation file.
//
// Usage:
//   git clone --depth 1 https://github.com/UniversalDependencies/UD_Spanish-GSD /tmp/ud-es
//   node scripts/corpus-derive.mjs --source /tmp/ud-es --write corpora/derived/ud-es-gsd.json
//   node scripts/corpus-derive.mjs --source /tmp/ud-es --check
//
// The derivation contains counts and hashes only: no sentences, no token
// sequences, no per-sentence annotation. CC BY-SA 4.0 requires attribution and
// share-alike for the derived statistics; see corpora/README.md.
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const argValue = name => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const sourceDir = argValue('--source');
const writeAt = argValue('--write');
const check = args.includes('--check');
if (!sourceDir || (!writeAt && !check)) {
  console.error('Usage: node scripts/corpus-derive.mjs --source <UD_Spanish-GSD checkout> (--write <path> | --check)');
  process.exit(2);
}

const SOURCE = {
  repository: 'https://github.com/UniversalDependencies/UD_Spanish-GSD',
  shortName: 'UD Spanish-GSD',
  license: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  expectedVersion: 'v2.18',
  attribution: 'Universal Dependencies Spanish-GSD (AnCora-derived), CC BY-SA 4.0. Derived aggregate statistics by Open Language contributors; share-alike applies to this derivation.',
  files: ['es_gsd-ud-train.conllu', 'es_gsd-ud-dev.conllu', 'es_gsd-ud-test.conllu'],
};
const LICENSE_MARKER = 'Attribution-ShareAlike 4.0 International';
const sha256 = data => createHash('sha256').update(data).digest('hex');

if (!existsSync(join(sourceDir, 'LICENSE.txt'))) {
  console.error(`No LICENSE.txt in ${sourceDir}; refusing to derive statistics without a readable licence.`);
  process.exit(2);
}
const licenseText = readFileSync(join(sourceDir, 'LICENSE.txt'), 'utf8');
if (!licenseText.includes(LICENSE_MARKER)) {
  console.error(`LICENSE.txt does not contain "${LICENSE_MARKER}"; refusing to assume CC BY-SA 4.0.`);
  process.exit(2);
}
const readme = existsSync(join(sourceDir, 'README.md')) ? readFileSync(join(sourceDir, 'README.md'), 'utf8') : '';
const versionMatch = readme.match(/^\* \d{4}-\d{2}-\d{2} v(\d+\.\d+(?:\.\d+)?)/m);
const version = versionMatch ? `v${versionMatch[1]}` : 'unknown';
if (version !== SOURCE.expectedVersion) {
  console.error(`Expected ${SOURCE.expectedVersion}, found ${version}. Update the declaration deliberately, not implicitly.`);
  process.exit(2);
}

const commit = (() => {
  try {
    const head = readFileSync(join(sourceDir, '.git', 'HEAD'), 'utf8').trim();
    if (!head.startsWith('ref: ')) return head;
    const ref = head.slice(5);
    const packed = existsSync(join(sourceDir, '.git', 'packed-refs')) ? readFileSync(join(sourceDir, '.git', 'packed-refs'), 'utf8') : '';
    const packedLine = packed.split('\n').find(line => line.endsWith(` ${ref}`));
    if (packedLine) return packedLine.split(' ')[0];
    return readFileSync(join(sourceDir, '.git', ref), 'utf8').trim();
  } catch {
    return 'unknown';
  }
})();
if (!/^[0-9a-f]{40}$/.test(commit)) {
  console.error('Could not read an exact 40-character git commit; reproducibility requires one.');
  process.exit(2);
}

const upos = new Map();
const lemmaCounts = new Map();
const lengths = [];
const inputs = [];
let totalSentences = 0;
let totalTokens = 0;

for (const file of SOURCE.files) {
  const path = join(sourceDir, file);
  if (!existsSync(path)) {
    console.error(`Missing expected file ${file}; the source layout changed.`);
    process.exit(2);
  }
  const buffer = readFileSync(path);
  const text = buffer.toString('utf8');
  let sentences = 0;
  let tokens = 0;
  for (const block of text.split(/\n\s*\n/)) {
    const rows = block.split('\n').filter(line => line && !line.startsWith('#'));
    if (!rows.length) continue;
    sentences += 1;
    let sentenceTokens = 0;
    for (const row of rows) {
      const cols = row.split('\t');
      if (cols.length < 8) continue;
      const [id, form, lemma, tag] = cols;
      if (!/^\d+$/.test(id)) continue;
      if (tag === 'PUNCT' || tag === 'SYM') continue;
      if (!tag || tag === '_') continue;
      sentenceTokens += 1;
      tokens += 1;
      upos.set(tag, (upos.get(tag) ?? 0) + 1);
      const key = lemma && lemma !== '_' ? lemma : form;
      if (key && key !== '_') lemmaCounts.set(key, (lemmaCounts.get(key) ?? 0) + 1);
    }
    lengths.push(sentenceTokens);
  }
  inputs.push({file, sha256: sha256(buffer), bytes: buffer.byteLength, sentences, tokens});
  totalSentences += sentences;
  totalTokens += tokens;
}

lengths.sort((a, b) => a - b);
const median = lengths.length ? lengths[Math.floor(lengths.length / 2)] : 0;
const buckets = {'1-5': 0, '6-10': 0, '11-20': 0, '21-40': 0, '41+': 0};
for (const n of lengths) {
  if (n <= 5) buckets['1-5'] += 1;
  else if (n <= 10) buckets['6-10'] += 1;
  else if (n <= 20) buckets['11-20'] += 1;
  else if (n <= 40) buckets['21-40'] += 1;
  else buckets['41+'] += 1;
}
const byCount = (map, limit) => [...map.entries()]
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  .slice(0, limit)
  .map(([value, count]) => ({value, count}));

const graphPath = join(root, 'languages/es/graph.json');
const graph = JSON.parse(readFileSync(graphPath, 'utf8'));
const graphForms = new Map(graph.units.map(unit => [unit.form.toLocaleLowerCase('es'), unit.id]));
const matched = [];
const missing = [];
for (const [form, id] of graphForms) {
  const count = lemmaCounts.get(form) ?? 0;
  if (count > 0) matched.push({form, unitId: id, lemmaCount: count});
  else missing.push({form, unitId: id});
}
matched.sort((a, b) => a.form.localeCompare(b.form));
missing.sort((a, b) => a.form.localeCompare(b.form));

const derivation = {
  schemaVersion: 1,
  id: 'CORPUS-UD-ES-GSD-STATS',
  title: 'Aggregate statistics derived from UD Spanish-GSD v2.18',
  kind: 'derived-statistics',
  source: {
    repository: SOURCE.repository,
    shortName: SOURCE.shortName,
    commit,
    version,
    retrieval: 'Shallow clone at build time; raw .conllu files are not committed and live under a gitignored path.',
    license: SOURCE.license,
    licenseUrl: SOURCE.licenseUrl,
    licenseEvidence: 'LICENSE.txt in the source repository contains the Attribution-ShareAlike 4.0 International text; verified by scripts/corpus-derive.mjs before deriving.',
    attribution: SOURCE.attribution,
    redistribution: 'allowed',
    derivedStatistics: 'allowed',
    shareAlike: 'This derivation is distributed under CC BY-SA 4.0; adaptations must carry the same licence.',
  },
  analysis: {
    tool: 'scripts/corpus-derive.mjs',
    command: 'node scripts/corpus-derive.mjs --source <UD_Spanish-GSD checkout> --write corpora/derived/ud-es-gsd.json',
    definition: 'Token counts exclude PUNCT and SYM and multiword-token ranges. Lemma counts use the LEMMA column, falling back to FORM when LEMMA is unavailable. Sentence length counts non-punctuation tokens.',
    inputs,
    totals: {sentences: totalSentences, tokens: totalTokens, meanTokensPerSentence: Number((totalTokens / totalSentences).toFixed(3)), medianTokensPerSentence: median, sentenceLengthBuckets: buckets},
    upos: byCount(upos, 30),
    topLemmas: byCount(lemmaCounts, 30),
    distinctLemmas: lemmaCounts.size,
    graphCrossCheck: {
      graph: 'languages/es/graph.json',
      method: 'Case-folded exact match between graph unit forms and source lemmas. This is a coverage probe, not a semantic alignment.',
      graphUnits: graphForms.size,
      matched,
      missing,
      caveat: 'A zero count for a multiword or inflected graph form does not mean the concept is absent; the UD lemma column is not a lexicon.',
    },
  },
  claims: {
    empirical: ['The counts and distributions above were computed from the cited commit and are reproducible with the stated command.'],
    notClaimed: ['Frequency-ranked teaching order', 'Learner difficulty', 'Spoken-language coverage', 'Semantic or constructional completeness', 'Any efficacy result'],
  },
  limitations: [
    'Written newspaper/encyclopedic genres only; no spontaneous speech, dialogue or learner language.',
    'AnCora-derived annotation with automatic morphology components; annotation errors and tagger conventions affect counts.',
    'Lemma counts are corpus counts, not lexical frequencies of the language.',
    'Exact-form matching under-reports inflected and multiword Spanish units.',
    'This derivation is evidence about a corpus, not evidence that a program teaches well.',
  ],
  provenance: {
    author: 'Open Language contributors; source annotation by Universal Dependencies Spanish-GSD contributors',
    license: 'CC BY-SA 4.0',
    sourceUrl: SOURCE.repository,
    reviewStatus: 'derived-unreviewed',
    limitations: ['Derived statistics have not been independently audited; the derivation script and hashes make re-computation possible.'],
  },
};
const serialized = `${JSON.stringify(derivation, null, 2)}\n`;

if (writeAt) {
  const out = resolve(root, writeAt);
  mkdirSync(dirname(out), {recursive: true});
  writeFileSync(out, serialized);
  console.log(`Wrote ${out}`);
  console.log(`${totalSentences} sentences, ${totalTokens} non-punctuation tokens, ${lemmaCounts.size} distinct lemmas, commit ${commit}`);
} else {
  const target = join(root, 'corpora/derived/ud-es-gsd.json');
  const existing = existsSync(target) ? readFileSync(target, 'utf8') : '';
  if (existing !== serialized) {
    console.error('Derivation is stale or the source checkout differs from the committed derivation.');
    process.exit(1);
  }
  console.log(`Derivation matches ${target} for commit ${commit}.`);
}
