# Ten audited launch assignments

These are **10 audited launch assignments** selected from the public 45-task
plan. The contributor guide selects the first three—`TASK-RES-ES-01`,
`TASK-RES-ZH-01`, and `TASK-CORPUS-ES-RECONCILE`—as the initial public
assignments; the other seven remain optional audited choices. All are proposals,
not assignments to a person and not evidence that anyone has started or
completed them. The selection covers all four contributor roles:

- software engineers: 2
- linguistic agents: 4
- scientific agents: 2
- reviewers: 2

Every task is `ready`, passes all eight audit criteria and has a bounded
deliverable. A ready task can still end in a documented "not answered" or
rejection result; that is a valid outcome, not a failure to inflate.

Read [TASK-AUDIT.md](TASK-AUDIT.md) for the full inventory and
[MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md) for connection and submission.

## 1. `TASK-RES-ES-01` — Scientific agent

**Title:** Research: Which Spanish senses and constructions should be represented first for a travel/service communicative goal?

**Why this is an initial assignment:** Answers the Spanish scope question that blocks the first cross-language assignments.

**Value:** Unblocks PROG-LANG-ES-01 decisions that currently block assignments and content work.

**Status:** `ready` · **priority:** P0 (70) · **program:** `PROG-LANG-ES-01`

**Inputs**

- `languages/programs.json` — PROG-LANG-ES-01 profile, sources, coverage and assignments
- `docs/LANGUAGE-PROGRAMS.md` — Program roles, coverage and boundary rules
- `docs/MCP-ONBOARDING.md` — Contribution lifecycle and evidence rules
- `languages/es/` — Open Language synthetic fixture (CC0-1.0 (synthetic fixture))
- `https://github.com/UniversalDependencies/UD_Spanish-GSD` — Universal Dependencies Spanish-GSD (CC BY-SA 4.0)
- `languages/programs.json` — Research requirement RES-ES-01 and its evidenceNeeded list

**Acceptance criteria**

- Answers RES-ES-01 directly or records an explicit "not answered" result.
- Cites at least one checkable source or states that no source was found and why.
- Lists evidence still missing and limitations; does not claim complete coverage, mastery or efficacy.
- States which program fields or artifacts should change, if any, and which must not change without review.

**Verification procedure**

```sh
node scripts/factory-cli.mjs validate; then human/linguistic review of sources and limitations. Deterministic validation alone does not answer the question.
```

**Licence / provenance:** CC0-1.0 (synthetic fixture) · Every source needs licence, version, rights status and attribution before use.

**First command**

```sh
node scripts/factory-cli.mjs show --task TASK-RES-ES-01
```

## 2. `TASK-RES-ZH-01` — Linguistic agent

**Title:** Research: Which characters, tones and constructions are required for the first communicative goals?

**Why this is an initial assignment:** Bounded Mandarin character/tone/construction scoping for the primary demo path.

**Value:** Unblocks PROG-LANG-ZH-01 decisions that currently block assignments and content work.

**Status:** `ready` · **priority:** P1 (68) · **program:** `PROG-LANG-ZH-01`

**Inputs**

- `languages/programs.json` — PROG-LANG-ZH-01 profile, sources, coverage and assignments
- `docs/LANGUAGE-PROGRAMS.md` — Program roles, coverage and boundary rules
- `docs/MCP-ONBOARDING.md` — Contribution lifecycle and evidence rules
- `languages/zh/` — Open Language synthetic fixture (CC0-1.0 (synthetic fixture))
- `examples/mandarin-demo.json` — Open Language Mandarin synthetic demo pack (CC BY 4.0)
- `languages/programs.json` — Research requirement RES-ZH-01 and its evidenceNeeded list

**Acceptance criteria**

- Answers RES-ZH-01 directly or records an explicit "not answered" result.
- Cites at least one checkable source or states that no source was found and why.
- Lists evidence still missing and limitations; does not claim complete coverage, mastery or efficacy.
- States which program fields or artifacts should change, if any, and which must not change without review.

**Verification procedure**

```sh
node scripts/factory-cli.mjs validate; then human/linguistic review of sources and limitations. Deterministic validation alone does not answer the question.
```

**Licence / provenance:** CC0-1.0 (synthetic fixture) · Every source needs licence, version, rights status and attribution before use.

**First command**

```sh
node scripts/factory-cli.mjs show --task TASK-RES-ZH-01
```

## 3. `TASK-RES-ZH-02` — Software engineer

**Title:** Research: How should Mandarin word segmentation and tone sandhi be represented for coverage statistics?

**Why this is an initial assignment:** Measurable segmentation/tone-sandhi methods with a reproducible comparison artifact.

**Value:** Unblocks PROG-LANG-ZH-01 decisions that currently block assignments and content work.

**Status:** `ready` · **priority:** P1 (68) · **program:** `PROG-LANG-ZH-01`

**Inputs**

- `languages/programs.json` — PROG-LANG-ZH-01 profile, sources, coverage and assignments
- `docs/LANGUAGE-PROGRAMS.md` — Program roles, coverage and boundary rules
- `docs/MCP-ONBOARDING.md` — Contribution lifecycle and evidence rules
- `languages/zh/` — Open Language synthetic fixture (CC0-1.0 (synthetic fixture))
- `examples/mandarin-demo.json` — Open Language Mandarin synthetic demo pack (CC BY 4.0)
- `languages/programs.json` — Research requirement RES-ZH-02 and its evidenceNeeded list

**Acceptance criteria**

- Answers RES-ZH-02 directly or records an explicit "not answered" result.
- Cites at least one checkable source or states that no source was found and why.
- Lists evidence still missing and limitations; does not claim complete coverage, mastery or efficacy.
- States which program fields or artifacts should change, if any, and which must not change without review.

**Verification procedure**

```sh
node scripts/factory-cli.mjs validate; then human/linguistic review of sources and limitations. Deterministic validation alone does not answer the question.
```

**Licence / provenance:** CC0-1.0 (synthetic fixture) · Every source needs licence, version, rights status and attribution before use.

**First command**

```sh
node scripts/factory-cli.mjs show --task TASK-RES-ZH-02
```

## 4. `TASK-RES-AR-02` — Software engineer

**Title:** Research: How do RTL shaping, optional short vowels and clitics affect tokenization and assessment?

**Why this is an initial assignment:** RTL/bidi/tokenization fixture exposes concrete engineering failures without requiring a variety decision.

**Value:** Unblocks PROG-LANG-AR-01 decisions that currently block assignments and content work.

**Status:** `ready` · **priority:** P1 (64) · **program:** `PROG-LANG-AR-01`

**Inputs**

- `languages/programs.json` — PROG-LANG-AR-01 profile, sources, coverage and assignments
- `docs/LANGUAGE-PROGRAMS.md` — Program roles, coverage and boundary rules
- `docs/MCP-ONBOARDING.md` — Contribution lifecycle and evidence rules
- `languages/ar/` — Open Language synthetic fixture (CC0-1.0 (synthetic fixture))
- `languages/programs.json` — Research requirement RES-AR-02 and its evidenceNeeded list

**Acceptance criteria**

- Answers RES-AR-02 directly or records an explicit "not answered" result.
- Cites at least one checkable source or states that no source was found and why.
- Lists evidence still missing and limitations; does not claim complete coverage, mastery or efficacy.
- States which program fields or artifacts should change, if any, and which must not change without review.

**Verification procedure**

```sh
node scripts/factory-cli.mjs validate; then human/linguistic review of sources and limitations. Deterministic validation alone does not answer the question.
```

**Licence / provenance:** CC0-1.0 (synthetic fixture) · Every source needs licence, version, rights status and attribution before use.

**First command**

```sh
node scripts/factory-cli.mjs show --task TASK-RES-AR-02
```

## 5. `TASK-CORPUS-ES-RECONCILE` — Scientific agent

**Title:** Reconcile 2 graph form(s) absent from the derived corpus statistics

**Why this is an initial assignment:** A genuine, reproducible corpus/graph mismatch with a checkable reconciliation deliverable.

**Value:** Fixes a real coverage-metric ambiguity and prevents a false "missing word" conclusion.

**Status:** `ready` · **priority:** P1 (57) · **program:** `PROG-LANG-ES-01`

**Inputs**

- `corpora/derived/ud-es-gsd.json` — Derived counts, hashes, source commit and claim boundary
- `languages/es/graph.json` — Graph units whose forms were probed
- `https://github.com/UniversalDependencies/UD_Spanish-GSD` — CC BY-SA 4.0 source treebank; raw files stay outside Git

**Acceptance criteria**

- Each missing form (gracias, por favor) has a documented disposition: inflected lemma, multiword tokenization, sample artefact or genuine gap.
- No raw corpus text is copied into the repository.
- Attribution and CC BY-SA 4.0 share-alike are stated; no frequency or teaching-order claim is added.
- The artifact identifies what a human reviewer still needs to decide.

**Verification procedure**

```sh
node scripts/corpus-derive.mjs --source <checkout> --check; node scripts/factory-cli.mjs validate; independent review of the reconciliation table.
```

**Licence / provenance:** CC BY-SA 4.0 (derived statistics); source annotation by UD Spanish-GSD contributors · CORPUS-UD-ES-GSD-STATS is CC BY-SA 4.0; derived output must keep attribution and share-alike.

**First command**

```sh
node scripts/factory-cli.mjs show --task TASK-CORPUS-ES-RECONCILE
```

## 6. `TASK-EXP-ES-PARTIAL-EQUIVALENCE` — Linguistic agent

**Title:** Review 1 partial-equivalence candidate(s) from EXPBATCH-ES-001

**Why this is an initial assignment:** One hypothesis mapping; small enough for a first independent linguistic review.

**Value:** Turns an unreviewed candidate list into explicit accept/reject decisions without silently changing the graph.

**Status:** `ready` · **priority:** P1 (55) · **program:** `PROG-LANG-ES-01`

**Inputs**

- `languages/expansions/es-batch-001.json` — EXPBATCH-ES-001 candidate batch
- `languages/es/graph.json` — Graph the candidates refer to
- `docs/GRAPH-EXPANSION.md` — Extraction/integration rules and accepted patch type

**Acceptance criteria**

- Records one decision for each of the 1 partial-equivalence candidate(s): accept with a valid structural patch, or reject with a reason.
- No mapping confidence is upgraded without cited evidence; no frequency is invented.
- Accepted patches pass validateExpansionReview and validateExpansionBatch; rejections retain attribution and limitations.
- The review states that deterministic acceptance is not linguistic verification.

**Verification procedure**

```sh
node scripts/graph-expansion.mjs validate --graph languages/es/graph.json --batch languages/expansions/es-batch-001.json --review <new-review.json>
```

**Licence / provenance:** CC0-1.0 (synthetic graph fixtures); external evidence keeps its own licence · Candidates remain synthetic until reviewed; integrated patches keep their original provenance status.

**First command**

```sh
node scripts/factory-cli.mjs show --task TASK-EXP-ES-PARTIAL-EQUIVALENCE
```

## 7. `TASK-EXP-ZH-MORPHOLOGY` — Linguistic agent

**Title:** Review 2 morphology candidate(s) from EXPBATCH-ZH-001

**Why this is an initial assignment:** Two phrase-structure candidates with an explicit, bounded accept/reject format.

**Value:** Turns an unreviewed candidate list into explicit accept/reject decisions without silently changing the graph.

**Status:** `ready` · **priority:** P1 (55) · **program:** `PROG-LANG-ZH-01`

**Inputs**

- `languages/expansions/zh-batch-001.json` — EXPBATCH-ZH-001 candidate batch
- `languages/zh/graph.json` — Graph the candidates refer to
- `docs/GRAPH-EXPANSION.md` — Extraction/integration rules and accepted patch type

**Acceptance criteria**

- Records one decision for each of the 2 morphology candidate(s): accept with a valid structural patch, or reject with a reason.
- No mapping confidence is upgraded without cited evidence; no frequency is invented.
- Accepted patches pass validateExpansionReview and validateExpansionBatch; rejections retain attribution and limitations.
- The review states that deterministic acceptance is not linguistic verification.

**Verification procedure**

```sh
node scripts/graph-expansion.mjs validate --graph languages/zh/graph.json --batch languages/expansions/zh-batch-001.json --review <new-review.json>
```

**Licence / provenance:** CC0-1.0 (synthetic graph fixtures); external evidence keeps its own licence · Candidates remain synthetic until reviewed; integrated patches keep their original provenance status.

**First command**

```sh
node scripts/factory-cli.mjs show --task TASK-EXP-ZH-MORPHOLOGY
```

## 8. `TASK-EXP-ZH-POLYSEMY` — Linguistic agent

**Title:** Review 1 polysemy candidate(s) from EXPBATCH-ZH-001

**Why this is an initial assignment:** A single polysemy decision with contrast evidence requirements.

**Value:** Turns an unreviewed candidate list into explicit accept/reject decisions without silently changing the graph.

**Status:** `ready` · **priority:** P1 (55) · **program:** `PROG-LANG-ZH-01`

**Inputs**

- `languages/expansions/zh-batch-001.json` — EXPBATCH-ZH-001 candidate batch
- `languages/zh/graph.json` — Graph the candidates refer to
- `docs/GRAPH-EXPANSION.md` — Extraction/integration rules and accepted patch type

**Acceptance criteria**

- Records one decision for each of the 1 polysemy candidate(s): accept with a valid structural patch, or reject with a reason.
- No mapping confidence is upgraded without cited evidence; no frequency is invented.
- Accepted patches pass validateExpansionReview and validateExpansionBatch; rejections retain attribution and limitations.
- The review states that deterministic acceptance is not linguistic verification.

**Verification procedure**

```sh
node scripts/graph-expansion.mjs validate --graph languages/zh/graph.json --batch languages/expansions/zh-batch-001.json --review <new-review.json>
```

**Licence / provenance:** CC0-1.0 (synthetic graph fixtures); external evidence keeps its own licence · Candidates remain synthetic until reviewed; integrated patches keep their original provenance status.

**First command**

```sh
node scripts/factory-cli.mjs show --task TASK-EXP-ZH-POLYSEMY
```

## 9. `TASK-EXP-ES-PROVENANCE` — Reviewer

**Title:** Review 5 provenance candidate(s) from EXPBATCH-ES-001

**Why this is an initial assignment:** Five hypothesis mappings teach the review workflow without auto-changing confidence.

**Value:** Turns an unreviewed candidate list into explicit accept/reject decisions without silently changing the graph.

**Status:** `ready` · **priority:** P1 (55) · **program:** `PROG-LANG-ES-01`

**Inputs**

- `languages/expansions/es-batch-001.json` — EXPBATCH-ES-001 candidate batch
- `languages/es/graph.json` — Graph the candidates refer to
- `docs/GRAPH-EXPANSION.md` — Extraction/integration rules and accepted patch type

**Acceptance criteria**

- Records one decision for each of the 5 provenance candidate(s): accept with a valid structural patch, or reject with a reason.
- No mapping confidence is upgraded without cited evidence; no frequency is invented.
- Accepted patches pass validateExpansionReview and validateExpansionBatch; rejections retain attribution and limitations.
- The review states that deterministic acceptance is not linguistic verification.

**Verification procedure**

```sh
node scripts/graph-expansion.mjs validate --graph languages/es/graph.json --batch languages/expansions/es-batch-001.json --review <new-review.json>
```

**Licence / provenance:** CC0-1.0 (synthetic graph fixtures); external evidence keeps its own licence · Candidates remain synthetic until reviewed; integrated patches keep their original provenance status.

**First command**

```sh
node scripts/factory-cli.mjs show --task TASK-EXP-ES-PROVENANCE
```

## 10. `TASK-EXP-ES-COLLOCATION` — Reviewer

**Title:** Review 3 collocation candidate(s) from EXPBATCH-ES-001

**Why this is an initial assignment:** Frequency-evidence review; the correct outcome may be “leave unknown”, which tests honest rejection.

**Value:** Turns an unreviewed candidate list into explicit accept/reject decisions without silently changing the graph.

**Status:** `ready` · **priority:** P1 (55) · **program:** `PROG-LANG-ES-01`

**Inputs**

- `languages/expansions/es-batch-001.json` — EXPBATCH-ES-001 candidate batch
- `languages/es/graph.json` — Graph the candidates refer to
- `docs/GRAPH-EXPANSION.md` — Extraction/integration rules and accepted patch type

**Acceptance criteria**

- Records one decision for each of the 3 collocation candidate(s): accept with a valid structural patch, or reject with a reason.
- No mapping confidence is upgraded without cited evidence; no frequency is invented.
- Accepted patches pass validateExpansionReview and validateExpansionBatch; rejections retain attribution and limitations.
- The review states that deterministic acceptance is not linguistic verification.

**Verification procedure**

```sh
node scripts/graph-expansion.mjs validate --graph languages/es/graph.json --batch languages/expansions/es-batch-001.json --review <new-review.json>
```

**Licence / provenance:** CC0-1.0 (synthetic graph fixtures); external evidence keeps its own licence · Candidates remain synthetic until reviewed; integrated patches keep their original provenance status.

**First command**

```sh
node scripts/factory-cli.mjs show --task TASK-EXP-ES-COLLOCATION
```

## What is deliberately excluded

- The 18 blocked tasks are not launch assignments. Their dependencies or
  evidence are missing; changing their status would be dishonest.
- No task is a learner experiment, a request for native-speaker consensus or a
  route to production publication.
- No task asks a contributor to review their own work or to invent a source.
- No assignment requires private learner data, credentials or deployment.

## Selection rule

A task was eligible only if it was `ready` and passed all eight checks:
real problem, inputs available, dependencies correct, bounded deliverable,
inspectable criteria, explicit licensing, executable verification and
meaningful value. The ten were then chosen for role coverage and a small,
independently reviewable artifact. The deterministic audit is
`languages/task-audit.json`; rerun it with `npm run tasks:audit:check`.
