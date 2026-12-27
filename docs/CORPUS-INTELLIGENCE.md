# Rights-cleared corpus intelligence

Open Language publishes **aggregate, reproducible statistics** from
rights-cleared sources. Raw corpora stay outside Git. No frequency is invented,
and no synthetic fixture is presented as empirical evidence.

Implementation: `scripts/corpus-derive.mjs` and
`corpora/derived/ud-es-gsd.json`. Policy gate: `provenance-registry.json`
record `prov-ud-es-gsd-derived` plus `npm run provenance`.

## Corpus register

| ID | Source | Version / commit | Modality | Licence | Redistribution | Derived statistics | Kept in Git |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `CORPUS-UD-ES-GSD-STATS` | [UD Spanish-GSD](https://github.com/UniversalDependencies/UD_Spanish-GSD) | `v2.18`, commit `1b694f5c6bbeed3b130c6eeae75d70836a360832`, 2026-11-10 | written | **CC BY-SA 4.0** | allowed with attribution + share-alike | allowed with attribution + share-alike | only the aggregate derivation |
| `es-synthetic` | project-authored synthetic fixture | `0.1.0` | written | CC0-1.0 | allowed | allowed | synthetic counts |
| `zh-synthetic` | project-authored synthetic fixture | `0.1.0` | written | CC0-1.0 | allowed | allowed | synthetic counts |

The synthetic corpora are labelled `kind: "synthetic"` and `rightsStatus:
"synthetic"`. They are internal fixtures for validation, never empirical
evidence about a language.

## UD Spanish-GSD facts

- Repository: `https://github.com/UniversalDependencies/UD_Spanish-GSD`
- Licence file: `LICENSE.txt` contains the **Attribution-ShareAlike 4.0
  International** text. The derivation script refuses to run if it is missing.
- Version: **v2.18**, changelog dated **2026-05-15** in the source README.
- Commit used: **`1b694f5c6bbeed3b130c6eeae75d70836a360832`**.
- Files: `es_gsd-ud-train.conllu` (14,186 sentences), `es_gsd-ud-dev.conllu`
  (1,400), `es_gsd-ud-test.conllu` (427); 16,013 sentences.
- Annotation: AnCora-derived UD v2 with automatic morphology components noted
  in the source README. Genres are written newspaper/encyclopedic; there is no
  spoken or learner subcorpus.
- Derived totals (non-punctuation tokens, excluding `PUNCT`/`SYM`):
  382,595 tokens, mean 23.893 tokens/sentence, median 21, 36,291 distinct
  lemmas.
- Graph cross-check: `café` (13 lemma counts) and `hola` (5) match graph unit
  forms; `gracias` and `por favor` do not match the lemma table as written.
  These are **method artefacts**, not evidence that the forms are absent:
  `gracias` has source lemma `gracia`, and `por favor` is tokenized as `por` +
  `favor`.

## Reproduce the analysis

```sh
git clone --depth 1 https://github.com/UniversalDependencies/UD_Spanish-GSD /tmp/ud-es
node scripts/corpus-derive.mjs --source /tmp/ud-es --write corpora/derived/ud-es-gsd.json
node scripts/corpus-derive.mjs --source /tmp/ud-es --check
```

Or through the CLI:

```sh
node scripts/factory-cli.mjs analyze --source /tmp/ud-es --check
```

The script verifies:

1. `LICENSE.txt` exists and contains `Attribution-ShareAlike 4.0 International`;
2. the README version matches the declared `v2.18`;
3. an exact 40-character commit is readable;
4. the three expected `.conllu` files exist.

It then computes per-file SHA-256 and byte size, sentence/token counts, sentence
length buckets, UPOS counts, top 30 lemmas, distinct lemma count and a
case-folded graph-form coverage probe. It writes the same JSON bytes on the same
commit, so `--check` is a real reproducibility check.

## Derivation contents and claim boundary

`corpora/derived/ud-es-gsd.json` contains:

- `source`: repository, commit, version, licence, licence URL, attribution,
  redistribution and derived-statistics permissions, share-alike note;
- `analysis.inputs`: file, SHA-256, bytes, sentence/token counts;
- `analysis.totals`: aggregate counts, mean/median, length buckets;
- `analysis.upos` and `analysis.topLemmas`: count lists, not per-token data;
- `analysis.graphCrossCheck`: matched/missing graph forms and a caveat;
- `claims.supported` and `claims.notClaimed`;
- `limitations`: genre, annotation, lemma-vs-form, multiword and evidence limits;
- `provenance`.

It never contains sentences, token sequences, per-sentence annotation, speaker
data or raw corpus text. `tests/factory-phase3.test.mjs` asserts the absence of
raw `text` fields and sentence arrays.

**Not claimed:** frequency-ranked teaching order, difficulty, lexical frequency
of Spanish, spoken coverage, semantic/constructional completeness, learner
performance or efficacy. A corpus count is evidence about a corpus.

## Rights and attribution rules

CC BY-SA 4.0 is a **share-alike** licence. For this derivation:

- attribute “Universal Dependencies Spanish-GSD contributors (AnCora-derived)”
  and “Open Language contributors”;
- link to <https://creativecommons.org/licenses/by-sa/4.0/>;
- indicate modifications (aggregation, token filtering, graph cross-check);
- distribute adaptations of the derivation under CC BY-SA 4.0;
- keep the source repository and exact commit visible;
- do not imply endorsement by UD or the source authors.

The registry record `prov-ud-es-gsd-derived` carries these terms. The generic
synthetic record deliberately no longer covers `corpora/derived/**`.

## Adding a corpus

A new corpus is accepted only when all of these are recorded in
`languages/programs.json` and `provenance-registry.json`:

1. exact source and stable version/commit;
2. licence text/URL and redistribution status;
3. attribution string and modification requirements;
4. derived-statistics permission and share-alike implications;
5. sampling method, unit of analysis, normalization and denominator;
6. quality review, coverage, biases and known annotation errors;
7. permitted processing (what may be computed, stored and published);
8. a reproducible derivation script and committed aggregate output;
9. no raw text, personal data or learner data in Git.

If any item is missing, the corpus remains `pending`/`blocked` and its statistics
must not be published. Large corpora are fetched or cloned into a gitignored
path at build/test time; they are never committed.

## Commands

```sh
npm run provenance
npm run provenance:release
node scripts/corpus-derive.mjs --source /tmp/ud-es --check
node scripts/factory-cli.mjs analyze --source /tmp/ud-es --check
npm test
```

`npm test` includes the committed derivation checks and, when a source checkout
exists at `/tmp/ud-es` or `OL_UD_ES_DIR`, re-runs the analysis as a
reproducibility test.

## Related documents

- [SEMANTIC-RESOURCES.md](SEMANTIC-RESOURCES.md) — lexical/grammar resource
  licences and adoption status.
- [PROVENANCE.md](PROVENANCE.md) — provenance gate.
- [LANGUAGE-PROGRAMS.md](LANGUAGE-PROGRAMS.md) — program registry.
- [VERIFICATION.md](VERIFICATION.md) — how corpus evidence fits L0–L4.
