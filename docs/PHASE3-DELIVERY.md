# Phase 3 delivery report

Branch: `arena/92a4a908-open-language-oss` · PR: #3 · date: 2026-12-27.

> **Historical phase-3 snapshot.** Hosted registration, queue, and credential
> details below are legacy references, not current verification. Use
> [PRODUCTION-INTEGRATION-2026-12-27.md](PRODUCTION-INTEGRATION-2026-12-27.md)
> and [CAPABILITY-MATRIX.md](CAPABILITY-MATRIX.md) for current decisions.

This report maps the phase-3 deliverables to code, commands and honest
boundaries. It is not a release certificate. No deployment, public registration,
credential issuance or production curriculum write was performed.

## 1. Preserved architecture and autonomous agent entry

- Existing language, competency, corpus, pack, learner-model, provenance,
  contributor-security and Lab contracts are retained. No production scheduler
  or learner UI was changed.
- `AGENTS.md` now starts with an **Autonomous start** section: install/build/test
  commands, three work paths (repository, contributor task, proposal), stable ID
  spaces, hard stops and a stop-on-blocker rule.
- The phase-3 operating loop is documented in `AGENTS.md` and
  `ROADMAP.md` (F3 track). A new agent does not need a founder megaprompt.

Evidence: `AGENTS.md`, `ROADMAP.md`, `STATUS.md`.

## 2. Six real program profiles

`languages/programs.json` contains:

| Program | Language | Role | Primary learner-facing |
| --- | --- | --- | --- |
| `PROG-LANG-ZH-01` | zh-CN | demo-scope learner path | yes |
| `PROG-LANG-ES-01` | es-ES | first cross-language validation | no |
| `PROG-LANG-JA-01` | ja-JP | mixed script / pitch accent / speech levels | no |
| `PROG-LANG-AR-01` | ar | RTL / root-pattern / teaching variety | no |
| `PROG-LANG-KO-01` | ko-KR | Hangul / agglutination / speech levels | no |
| `PROG-LANG-PL-01` | pl-PL | case/aspect / diacritics | no |

Each has research requirements, a spec reference, sources with licence/rights,
nine-area coverage, audio requirements, L0–L4 verification, dependencies, next
assignments and limitations. Coverage is deliberately partial/blocked; no
program claims complete coverage. They are **not six superficial courses**.
See [LANGUAGE-PROGRAMS.md](LANGUAGE-PROGRAMS.md).

Evidence: `validateProgramRegistry` passes; `npm run tasks:check`;
`node scripts/factory-cli.mjs inspect`.

## 3. Rights-cleared corpus intelligence

- Source: UD Spanish-GSD, v2.18, commit
  `1b694f5c6bbeed3b130c6eeae75d70836a360832`, 2026-11-10, **CC BY-SA 4.0**
  (`LICENSE.txt` verified before derivation).
- Derived: 16,013 sentences, 382,595 non-punctuation tokens, 36,291 distinct
  lemmas, UPOS/sentence-length/top-lemma aggregates and a graph-form coverage
  probe.
- Raw `.conllu` is not committed. The derivation records exact file SHA-256
  hashes, version, licence, attribution, share-alike, quality, biases,
  permitted processing and claims it does not support.
- Provenance record `prov-ud-es-gsd-derived`; synthetic record excludes
  `corpora/derived/**`. `npm run provenance` and `provenance:release` pass.

Reproduce:

```sh
git clone --depth 1 https://github.com/UniversalDependencies/UD_Spanish-GSD /tmp/ud-es
node scripts/corpus-derive.mjs --source /tmp/ud-es --check
node scripts/factory-cli.mjs analyze --source /tmp/ud-es --check
```

See [CORPUS-INTELLIGENCE.md](CORPUS-INTELLIGENCE.md).

## 4. Reproducible graph expansion

`expansion.ts` implements:

- deterministic candidate extraction over concepts/senses/units/constructions/
  mappings (concept, frame, sense, polysemy, construction, slot constraint,
  collocation, morphology, phonology, register, language-specific concept,
  partial equivalence, provenance, link);
- batch validation (IDs, duplicates, references, patch evidence, limitations);
- review validation (decisions, evidence, reviewer identity, batch/graph match);
- integration of accepted structural patches only, with idempotence and a
  preserved synthetic/draft provenance and explicit limitation.

Bounded demos:

- Spanish: `EXP-ES-010` links `ES-LEX-CAFE` to `ES-CXN-POLITE-REQUEST` via the
  authored slot example `un café`.
- Mandarin: `EXP-ZH-008` links `ZH-LEX-XIEXIE` to `ZH-CXN-THANKS` via the
  template literal `谢谢`.

Both are **structural form-occurrence links**, not linguistic verification.
`npm run graph:check` → PASS, `linguisticReview: "absent"`. See
[GRAPH-EXPANSION.md](GRAPH-EXPANSION.md).

## 5. Operational task generation

`languages/tasks.json`: 45 tasks (27 ready, 18 blocked). Every task has
evidence, expected output, capabilities, dependencies, blockers and a seven
factor priority score with a rationale. Research tasks are ready when open;
assignments depending on unanswered research are blocked. No task exists
without evidence/output. Scores are heuristics, not measured value.

Evidence: `npm run tasks:plan`, `npm run tasks:check`,
`validateTaskPlan` in tests.

## 6. MCP-first onboarding

The existing contributor MCP server gained read-only program, dependency and
evidence tools plus a no-write `validate_submission` dry run. It already had
context, discovery, claim, submit, review, receipt and progress tools.

A hosted deployment may expose the same contracts; this branch does not deploy
it. Exact tool table, client config, JSON-RPC examples, workflow, review rules
and stop conditions are in [MCP-ONBOARDING.md](MCP-ONBOARDING.md). The minimal
prompt is also in the Lab snapshot.

`propose_task` still returns `created:false` and requires maintainer approval.
No credentials are issued and registration is not opened.

## 7. Stronger verification

`verification.ts` separates:

- **deterministic** — schema, IDs, duplicates, references, dependencies,
  provenance shape, licensing metadata, assessment leakage, unsupported claims,
  missing evidence, invalid transitions, review-decision integrity;
- **linguistic judgement** — L1 review, explicitly `not-run`;
- **human evidence** — L4, explicitly `not-run`.

`languages/verification-report.json`: 17 pass, 0 fail, 12 attention, 13 not-run;
staged acceptance **L0**, blocked by absent linguistic review and human
evidence. `npm run language:verify` checks staleness and deterministic failures.
Review decisions support accept/revise/reject/disagree, require attribution and
independence, and preserve disagreement. See [VERIFICATION.md](VERIFICATION.md).

## 8. Genuine-gap contribution demo

`npm run demo:factory` starts from a real detected mismatch: the committed UD
derivation cannot match `gracias` and `por favor` to its lemma table. It builds
`ARTIFACT-ES-RECONCILE-001` (SHA-256), calls `validate_submission` (0 writes),
claims `TASK-CORPUS-ES-RECONCILE`, submits, obtains two local synthetic
reviews, stages the report and records attribution.

Committed summary: `languages/demos/contribution-demo.json`.
`externalContributors: 0`; author/reviewers are labelled `local-synthetic-*`.
The artifact lives under gitignored `work/`. No external contributor is
fabricated. Accepted means staged report only.

## 9. Read-only Lab developer preview

`apps/lab-explorer/` now renders snapshot schema v2 from the real registry:

- six programs with nine-area coverage, L0–L4, readiness, task counts;
- top operational tasks with bands, dependencies and blockers;
- unreviewed expansion candidates;
- corpus licences and the derived-statistics claim boundary;
- every verification check with kind/status;
- human documentation links and an agent MCP entry point/onboarding prompt;
- explicit zero activity, no leaderboard.

`npm run lab:check` verifies the snapshot. Serve the directory over HTTP for
local viewing; no deployment is included. See
[OPEN-LANGUAGE-LAB.md](OPEN-LANGUAGE-LAB.md).

## 10. Factory CLI

`scripts/factory-cli.mjs` supports:

```
init, inspect, validate, analyze, gaps, tasks, provenance,
prepare, submit (local dry run), readiness, lab
```

Integration tests exercise inspect/validate/gaps/tasks/readiness/prepare/submit
and scaffold init in a temporary `work/` directory. `submit` reports
`submitted:false`, `productionWrite:false`; it never sends a report. See
[FACTORY-CLI.md](FACTORY-CLI.md).

## 11. Permanent operating documentation

Updated: `AGENTS.md`, `ROADMAP.md` (F3), `STATUS.md`, `README.md`,
`docs/LANGUAGE-FACTORY.md`, `docs/OPEN-LANGUAGE-LAB.md`,
`docs/CONTRIBUTOR-LANGUAGE-TASKS.md`. Added: `docs/MCP-ONBOARDING.md`,
`docs/LANGUAGE-PROGRAMS.md`, `docs/CORPUS-INTELLIGENCE.md`,
`docs/GRAPH-EXPANSION.md`, `docs/VERIFICATION.md`, `docs/FACTORY-CLI.md`, this
report.

## 12. Automated tests and CI

Local: `npm test` → **122/122 pass** (110 existing + 12 phase-3 tests).
Other gates:

```text
language:check       PASS (14/14)
language:verify      PASS (17 pass, 0 fail, 12 attention, 13 not-run; L0)
tasks:check          PASS (45 tasks, 27 ready, 18 blocked)
graph:check          PASS (linguisticReview absent)
lab:check            PASS
provenance           PASS (20 records, 0 unresolved)
provenance:release   PASS
sync:check           PASS (25 shared, 86 OSS-only, 98 manifest files)
```

CI (GitHub Actions) adds `language:verify`, `tasks:check`, `graph:check`,
`lab:check` and `demo:factory` to the existing test/demo/science/language/
provenance/contributor/sync steps. **CI evidence:** push run `52163528993` and
PR run `52163534821` both completed with SUCCESS; every step above is green,
including the transitional Core drift guard. Local results are not substituted
for a CI pass.

New tests: `tests/factory-phase3.test.mjs` (registry, corpus, expansion, tasks,
verification, leakage, MCP tools, demo, Lab, CLI).

## 13. Hosted deployment requirements (exact, not performed)

### Lab static preview

- Static HTTPS host for `apps/lab-explorer/{index.html,snapshot.json}`.
- Same-origin `fetch('./snapshot.json')`; if split across origins, add an
  explicit CORS allowlist for the Lab origin only.
- Security headers: `X-Content-Type-Options: nosniff`, a restrictive
  `Content-Security-Policy` (`default-src 'self'`; inline style/script currently
  needed unless extracted), `Referrer-Policy`, frame policy as appropriate.
- No auth, no writes, no cookies, no learner data. Cache the snapshot for a
  short TTL and version it by `dataVersion`.
- Route only the static directory; never serve repository internals, `work/`,
  `.git`, raw corpora or tokens.
- Owner authorization, privacy review and a hosting account are required.

### Contributor MCP

- Existing Cloudflare Worker + Durable Object SQLite configuration
  (`deploy/contributor/wrangler.jsonc`), Node 22 for local checks.
- Bindings: `CONTRIBUTOR_DB` (Durable Object/SQLite), `CONTRIBUTOR_MODERN_MCP`,
  and `LANGUAGE_CATALOG` (read-only catalog JSON injection). Secret:
  `CONTRIBUTOR_ADMIN_HASH` = SHA-256 of a strong admin token; optional
  contributor bearer tokens hashed at rest.
- Routes: `POST /mcp` (Streamable HTTP JSON-RPC, protocol versions
  `2025-03-26`, `2025-06-18`, `2025-11-25`), `GET /health`, `GET /progress`;
  admin routes behind the admin bearer and rate limits.
- TLS only; `Origin` check; request body cap 24 KB; no GET stream; no OAuth.
- Registration remains closed; credentials are owner-issued/revoked; no public
  registration, no learner DB binding, no model keys.
- Logs must not contain tokens, authorization headers, private learner data or
  raw IPs; registration limiter stores short-lived keyed IP digests only.
- Capacity/abuse controls, backup/rollback (pause, worker rollback, data
  persistence), and a privacy/retention policy are required before enabling
  public access.
- Exact catalog data: `languages/{programs,tasks,verification-report}.json`,
  `corpora/derived/ud-es-gsd.json`, `languages/expansions/*`.
- The hosted worker cannot read this repository's filesystem; the catalog must
  be built and injected by the host.

### CI

- GitHub Actions `ubuntu-latest`, Node 22, `npm ci`, tests and gates listed in
  §12; optional Core sibling checkout for the transitional sync guard.
- The corpus reproducibility test re-runs only when a checkout is available at
  `/tmp/ud-es` or `OL_UD_ES_DIR`; CI does not clone an external corpus by
  default, so no network-dependent test is hidden in the suite.

Nothing above is deployed by this branch.

## 14. Remaining scientific and linguistic limitations

- **No L1 independent linguistic review** of any program or graph.
- **No L4 human learner evidence**; no efficacy, mastery or course-completion
  claim is possible.
- **No reviewed audio** or listening/pronunciation assessment; ASR is never a
  pronunciation grade.
- The corpus is written newspaper/encyclopedic Spanish; no speech, dialogue or
  learner corpus. Lemma counts are not lexical frequency or difficulty.
- Both integrated graph links are deterministic form-occurrence checks, not
  semantic verification. All six Spanish mappings remain hypotheses.
- Coverage statuses are structural/planning facts, not teaching sequences.
- Task priorities are heuristic, not measured learner value.
- Review identities are not proof of distinct humans/models; reviewer
  qualification and calibration are absent.
- The Lab is local/static; hosted auth, real activity, onboarding at scale and
  public registration are not implemented.
- Production scheduler, curriculum publication and deployment remain outside
  this branch and require the relevant owners.

## Commands to reproduce the delivery

```sh
npm ci
npm run build
npm test
npm run science:check
npm run language:check
npm run language:verify
npm run language:contribution
npm run demo:factory
npm run tasks:check
npm run graph:check
npm run lab:check
npm run provenance
npm run provenance:release
npm run sync:check
node scripts/factory-cli.mjs validate
node scripts/factory-cli.mjs readiness
```
