# Core PR #6 — integration recommendation

Source: `Fonterwastaken/open-language-core` PR #6, "Test unaided recall and
transfer with synthetic learning fixtures" by **sogav21** (GitHub Hunters),
branch `test/retrieval-transfer-fixtures`, base `main`, OPEN at time of
review (2026-12-27). Inspected read-only via `gh pr view` / `gh pr diff`;
nothing was merged or modified in Core.

## What PR #6 does

One new file, `tests/independent-retrieval-transfer.test.mjs` (+135/-0), no
production changes. Using synthetic Spanish fixtures with fixed timestamps
it pins the learning-runtime semantics:

- Cued recognition (`mesa`/`table` choices) yields recognition/assisted
  credit only — no `demonstrated`, no transfer.
- Two distinct unaided recalls (vocabulary-card and furniture-label contexts)
  demonstrate the competency and unlock a delayed assessment candidate.
- An unseen typed assessment sentence earns
  `transfer.contexts`/`delayedContexts` **only** on an unaided first attempt;
  aided/incorrect/repeated-context attempts earn none (incorrect sets
  `transferRepair`/`failedProbes`).
- Direct `transferEvidence` unit checks: practiced vs novel contexts,
  delayed ≥ DAY, assisted excluded.

Author-reported verification: Windows, Node 24.13.0, 13/13 pass (up from 9).
We did not re-run Core's suite for PR #6; the semantics were instead
verified against the shared runtime in this repository (below).

## Compatibility with this OSS repository

- **Shared semantics**: the runtime behaviour PR #6 tests lives in
  `packages/learning-runtime/src/{knowledge,transfer}.ts`, which are byte-
  identical (modulo EOF whitespace) between Core and this repo — one of the
  26 shared files guarded by `scripts/check-sync.mjs`. The OSS CI guard
  (`sync:check --core`) would fail if these semantics drift.
- **Core-only imports**: PR #6 imports `sdk/pack.mjs` and content-factory
  paths that exist only in Core. This repository has no `sdk/` or
  content-factory equivalents, so the test file **cannot be copied
  verbatim** into OSS; it must be re-arranged against the public `dist/`
  APIs (`validatePack`, `classifyResponse`, `evaluateDetailed`, `replay`,
  `demonstrated`, `assessmentCandidates`).
- **No OSS public-API change**: PR #6 adds no exports and changes no schema;
  OSS public API compatibility is unaffected either way. It is a test-only
  change on the Core side.

## Recommendation

1. **Core**: merge PR #6 as-is (test-only, synthetic fixtures, no licence or
   provenance implications — fixture text is authored in-test). Credit
   sogav21; no follow-up code change is required in Core.
2. **OSS**: encode the same semantics as an OSS-native regression test
   against `dist/` — done in this closure:
   `tests/retrieval-transfer.test.mjs` (own Spanish fixture, original
   arrangement, attribution to PR #6's proposal in the file header and
   here). It passes against the shared runtime (3/3) and would fail if the
   demonstrated/transfer policy regressed in the public build.
3. **Sync**: no action needed. If Core later changes `knowledge.ts`/
   `transfer.ts`, the OSS sync guard fails CI until the change is ported —
   the intended contract per `docs/PUBLIC-REPOSITORIES.md`.

## Implications if ignored

Without (2), a future OSS-side edit to the copied runtime could silently
weaken the demonstrated/transfer policy (e.g. letting cued recognition
demonstrate, or crediting aided transfer) without any OSS test noticing —
policy version is `acquisition-5` and must not change silently
(`docs/COMPATIBILITY.md` in Core). With (2) in place, that regression is
caught in OSS CI independently of Core.

## Re-review against Core main `cd1777b1` (2026-12-27, monorepo migration)

PR #6 is still OPEN and MERGEABLE against current Core `main` (`cd1777b1`,
which includes merged PR #7 CI and PR #8 hardening). PR #8 changed tests,
docs and contributor infrastructure; it did not change the
`knowledge.ts`/`transfer.ts` semantics PR #6 pins, and this repo's port
(`tests/retrieval-transfer.test.mjs`) passes against the same runtime.
Disposition is now an owner/Core-maintainer choice: either merge PR #6 into
Core before archival, or close it as superseded by the canonical-repo port.
Attribution to sogav21 is preserved in both cases. No change was made to
Core or PR #6 by the migration.

