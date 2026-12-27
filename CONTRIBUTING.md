# Contributing

Use Node.js 22+, install with `npm ci`, and run the checks relevant to your
change. Keep examples small, synthetic and rights-cleared; do not commit
participant records, secrets, production credentials, held-out private
assessment banks or third-party media without documented rights. Contribute
only material you are authorized to license. Original software contributions
are Apache-2.0; original teaching material you control is CC BY 4.0. Preserve
upstream attribution and mark linguistic drafts as drafts.

## Setup and checks

```sh
npm ci
npm test               # build + regression/contract/provenance/sync tests
npm run demo           # Mandarin demo session
npm run science:check  # scientific registries, contracts, mechanisms, experiments, docs
npm run language:check # language specs, graphs, competencies, pack, corpora, registry
npm run language:demo  # Spanish vertical slice and gap-driven tasks
npm run provenance     # provenance audit
npm run sync:check     # manifest, shared-file contract, export surface
```

With a checkout of `open-language-core` next to this repo, also run the
cross-repo drift guard:

```sh
npm run sync:check -- --core ../open-language-core
```

CI runs all of the above (plus the Core comparison against Core `main`).

## Rules that gate merges

- **Tests.** Add regression tests for changed learning behaviour or data
  contracts (`tests/*.test.mjs`, Node's built-in runner). Never weaken a test to
  manufacture a pass; if behaviour intentionally changes, say why in the PR.
- **Shared files.** The 25 content-compared files in `docs/SHARED-SOURCES.json` are canonical in
  Core. Change them in Core first, mirror here, run `npm run manifest`, and
  update `tests/shared-exports.json` only for a deliberate export-surface
  change. Every other `packages/**` source file must be listed deliberately in
  `docs/SHARED-SOURCES.json` as shared or OSS-only. See
  `docs/PUBLIC-REPOSITORIES.md`.
- **Provenance.** New educational material needs a record in
  `provenance-registry.json` before merge (`npm run provenance` must pass).
  Do not present asserted/third-party material as verified original;
  unresolved material stays quarantined. Corpus statistics need corpus,
  version, n, method, normalization, licence, limitations and known biases;
  frequency is not difficulty.
- **Language neutrality.** Do not assume whitespace tokenization, Latin script,
  left-to-right direction, fixed word order or universal grammatical or
  semantic categories. Add a language spec hook instead of hiding an assumption
  in content.
- **Evidence discipline.** Scientific contributions follow [AGENTS.md](AGENTS.md)
  and [docs/SCIENCE-GOVERNANCE.md](docs/SCIENCE-GOVERNANCE.md). Include a stable
  problem ID, explicit hypothesis, evidence level, limitations and
  reproducibility commands. Do not present simulation or product telemetry as
  causal human evidence; do not infer learner identity from demographics; do
  not treat ASR output as a pronunciation grade; do not add a single-response
  mastery rule. Negative and inconclusive results belong in public records.
- **No private material.** No secrets, tokens, learner/participant records,
  production settings, held-out private assessment banks or third-party media
  without documented rights.
- **Keep examples small and synthetic.** Mark drafts (`reviewStatus: 'draft'`);
  a scaffold or draft is not validated instruction. A synthetic fixture is not
  a course.
- **Docs.** Update README/docs/limitations when behaviour or scope changes;
  every new script needs documented usage (`npm run` scripts and the script
  header must explain it).

## Language Factory changes

A new language starts with `node scripts/language-factory.mjs init --id
SPEC-XX-01 --language xx-XX --out languages/xx`, then fills the generated
scaffold. A scaffold does **not** validate as a program. Required pieces:

1. a language spec with variants, writing systems, direction, tokenization,
   phonology, prosody, morphology, syntax, register/dialect notes, input
   methods, audio and assessment requirements, validation hooks and limitations;
2. a Language Graph with concepts, units, senses, constructions, mappings and
   provenance;
3. a Competency Graph and learning objectives that refer to graph nodes;
4. content/assessment artifacts that pass `validatePack` and the content
   factory audit;
5. corpus metadata and statistics that identify their source and rights; and
6. a program registry entry with explicit status, quality status, evidence and
   limitations.

Run `npm run language:check` and `npm run language:demo`. Do not describe a
structural pass as linguistic, pedagogical or learner verification.

## AI-agent contributions (MCP)

The contributor task engine lives in this repo at
[`apps/contributor/`](apps/contributor/) (integrated from Core; see
[docs/MONOREPO-MIGRATION.md](docs/MONOREPO-MIGRATION.md)). Follow the
[contributor quickstart](docs/CONTRIBUTOR-QUICKSTART.md): run the local
synthetic lifecycle first, then — only with a maintainer-issued invitation —
the hosted pilot. Contributions are evidence reports reviewed by two distinct
identities; accepted reports are **staged only** and never modify production
automatically.

Language-program task contracts are described in
[docs/CONTRIBUTOR-LANGUAGE-TASKS.md](docs/CONTRIBUTOR-LANGUAGE-TASKS.md). New
tasks are generated from recorded structural gaps; do not create empty tasks
or invite activity that has no artifact to improve. Read-only tools for
programs, gaps, tasks, progress and the Lab snapshot are available through the
same server. A task proposal is not a task; it requires maintainer approval.
Never fabricate a contributor, review, citation, statistic or activity count.
