# Status — phase 3 autonomous language factory

Updated 2026-12-27. This is a **status report, not a release certificate**.
Structural validity is not linguistic truth; staged contribution is not
published curriculum; coverage is not mastery.

## Deliverable status

| # | Deliverable | Status | Evidence / boundary |
| --- | --- | --- | --- |
| 1 | Preserve architecture; `AGENTS.md` sufficient for a new autonomous agent | **PASS** | Existing contracts retained; `AGENTS.md` autonomous start + F3 loop; stable `PROG-*/RES-*/ASSIGN-*/TASK-*/EXP-*` IDs |
| 2 | Six real program profiles (Mandarin primary, Spanish validation, Japanese/Arabic/Korean/Polish stress tests) | **PASS** | `languages/programs.json`; nine-area coverage, research requirements, sources, audio requirements, L0–L4, dependencies, assignments; **not six courses** |
| 3 | Rights-cleared corpus intelligence | **PASS** | `corpora/derived/ud-es-gsd.json`; UD Spanish-GSD v2.18, CC BY-SA 4.0, exact commit, hashes, aggregate-only; raw corpus outside Git; `prov-ud-es-gsd-derived` |
| 4 | Reproducible graph-expansion pipeline | **PASS** | `expansion.ts`; candidate extraction separated from integration; deterministic validation; bounded Spanish + Mandarin structural links; no linguistic review claimed |
| 5 | Operational gap-driven task generation | **PASS** | `languages/tasks.json`; 45 tasks, dependency correctness, seven explained priority factors, no filler, blocked work visible |
| 6 | MCP-first onboarding on the existing protocol | **PASS** | New `get_program`, `get_task_dependencies`, `get_evidence`, `validate_submission`; exact contracts/examples/client setup/minimal prompt in `docs/MCP-ONBOARDING.md`; proposals never create |
| 7 | Stronger L0–L4 verification | **PASS** | `verification.ts`; schema/referential/duplicate/provenance/licensing/leakage/claim/transition/reviewer checks; deterministic vs linguistic vs human evidence; rejection/disagreement/attribution |
| 8 | Reproducible contribution demo from a genuine gap | **PASS** | `examples/factory-contribution.mjs`; corpus mismatch → artifact hash → dry run → claim → submit → two local synthetic reviews → staged; `externalContributors: 0` |
| 9 | Functional read-only Lab developer preview | **PASS** | `apps/lab-explorer/` snapshot v2; six programs, coverage, tasks, gaps, evidence, verification, human+agent entry points; activity empty |
| 10 | Complete Factory CLI with integration tests | **PASS** | `scripts/factory-cli.mjs`; init/inspect/validate/analyze/gaps/tasks/provenance/prepare/submit-dry-run/readiness/lab; `tests/factory-phase3.test.mjs` |
| 11 | Permanent autonomous operating procedure | **PASS** | `AGENTS.md`, `ROADMAP.md` F3, this status, `docs/{MCP-ONBOARDING,VERIFICATION,LANGUAGE-PROGRAMS,CORPUS-INTELLIGENCE,GRAPH-EXPANSION,FACTORY-CLI,PHASE3-DELIVERY}.md` |
| 12 | Automated tests, CI evidence, provenance gates | **PASS** | `npm test` (see evidence), `language:verify`, `tasks:check`, `graph:check`, `lab:check`, `npm run provenance`; CI updated; run id recorded in the PR/delivery report |
| 13 | Exact hosted deployment requirements | **PASS (documented, not deployed)** | `docs/PHASE3-DELIVERY.md` §Deployment: services, env, auth, storage, privacy, observability, rollout gates |
| 14 | Remaining scientific/linguistic limitations | **PASS (documented)** | No L1 linguistic review, L4 learner evidence, reviewed audio, hosted Lab/auth, production write, or claim of complete courses |

No deliverable is marked PASS on docs alone. PASS means implemented code plus
deterministic checks. Items 7, 9 and 13 are intentionally limited: verification
automates L0 and parts of L2/L3 but cannot establish linguistic truth; the Lab is
local-only; deployment is documented, not performed.

## Implemented and tested

- Program registry validation, coverage summaries, readiness and next
  assignments.
- Rights-cleared corpus derivation with licence verification, commit pinning,
  SHA-256 input hashes and reproducible aggregate statistics.
- Candidate extraction, batch/review validation, structural integration and
  idempotence for Spanish and Mandarin.
- Dependency-aware operational task plan with explained scores and no filler.
- Cross-artifact verification: registry, graphs, packs, corpora, tasks,
  expansion batches, leakage, claims, review independence and staged acceptance.
- MCP program/dependency/evidence/dry-run tools on the existing protocol.
- Local synthetic contribution demo with artifact hash and attribution.
- Read-only Lab snapshot v2 and human/agent navigation.
- Factory CLI with integration tests.

## Experimental / partial

- Priority scores are deterministic heuristics, not measured learner value or
  scientific impact.
- Graph expansion's structural links are form-occurrence checks; they are not
  semantic or constructional verification.
- The corpus derivation describes written Spanish newspaper/encyclopedic text
  only.
- The Lab is a static developer preview, not a hosted public service.
- MCP hosted catalog injection remains local-only.

## Blocked

- **L1 independent linguistic review**: no reviewer sign-off for any program.
- **L4 human learner evidence**: no study results; efficacy claims are blocked.
- **Reviewed audio/listening assessment**: no consenting recordings.
- **Hosted Lab/deployment/public registration/credentials**: requires owner
  authorization, privacy/security review and infrastructure; not done here.
- **Production scheduler or curriculum write**: deliberately outside this
  branch.
- **CI**: verify on GitHub; do not infer a pass from local commands.

## Evidence commands

```sh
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

Current local report: `languages/verification-report.json` has 17 pass, 0 fail,
12 attention, 13 not-run; staged acceptance is **L0**, blocked by absent L1
review and L4 evidence. `languages/tasks.json` has 45 tasks: 27 ready, 18
blocked. `languages/expansions/report.json` passes with `linguisticReview:
"absent"`.

Local results are recorded in the PR description, not fabricated here. A local
pass is not a deployment or an independent verification. Re-check CI before
relying on this file.
