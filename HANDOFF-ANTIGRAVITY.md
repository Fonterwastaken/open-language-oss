# Handoff: Open Language monorepo (for Antigravity, local run)

Last updated: 2026-12-27. Tree state at writing: branch
`arena/76cac9e8-open-language-oss`, HEAD `9e54b71` (+ this handoff commit),
PR #1 OPEN / MERGEABLE / CI `test` PASS.

## 0. Paste-ready starter prompt (give this to the agent first)

> You are continuing work on the Open Language monorepo. Read this file
> (`HANDOFF-ANTIGRAVITY.md`) and `docs/MONOREPO-MIGRATION.md` first, then
> verify the tree state with the commands in §4 before changing anything.
> Hard rules: do NOT merge PR #1, archive/rename/delete any repository,
> rewrite git history, change repository visibility, or switch any
> production deployment without explicit owner approval. Do NOT claim
> hosted MCP verification or independent human linguistic validation —
> neither exists. Never commit credentials (env-var names only). Work in
> small, focused, reversible commits on the current branch and run the
> full test suite after every change.

## 1. What this project is

Open Language is a language-learning engine: TypeScript packages for a
language IR (pack format/validation), an adaptive learning runtime
(scheduler, assessment, transfer/repair), a learner-experience package
(Mandarin content: dialogues, reading, forms, speaking needs, immersive
lines), speech/storage interfaces, a pack SDK + content factory, and a
contributor MCP app where external contributors claim/submit/review
content tasks through a staged, human-reviewed pipeline.

Three GitHub repos existed: private `Fonterwastaken/open-language` (hosted
production app), public `open-language-core` (pack contract, SDK,
contributor engine), public `open-language-oss` (learner implementation).
**Decision (2026-12-27): `open-language-oss` — this repo — is the single
canonical public monorepo.** Core's unique components were integrated here
as workspaces at Core revision `cd1777b1ea2e`. Core archival/rename and any
production switch are prepared as plans but **not executed** (owner-gated).

## 2. Current state

- Branch `arena/76cac9e8-open-language-oss` → PR #1
  ("Final OSS launch readiness: package identity, provenance gate, Core
  sync guard, Mandarin demo fix"), OPEN, MERGEABLE, CI `test` PASS
  (push run `52145948777`, PR run `52145954078`). Not merged.
- PR #1 contains, in order:
  - `bccbb1e` — parity restoration after provenance replacements (12
    quarantined embedded modules rewritten as documented-synthetic;
    coverage restored to pre-quarantine levels; see
    `docs/CONTENT-PARITY.md`).
  - `100bd60` — Core SDK, content factory, contributor app, contract/
    security tests integrated as 8 npm workspaces.
  - `1fabeaa` — unified sync contract, provenance registry, license, CI.
  - `26cd01d` — documentation unification + `docs/MONOREPO-MIGRATION.md`.
  - `9e54b71` — CI fix (export server-printed demo tokens).
- Full suite: **64/64 tests pass**. Provenance audit + release gate PASS.
  Transitional Core drift guard PASS (26 files vs Core `main`).
- The private repo is **inaccessible** from agent sandboxes
  (`gh` returns "Resource not accessible by integration"). Nothing from it
  was audited or imported. Integration awaits owner-supplied access/export
  (see `docs/PRIVATE-INTEGRATION-HANDOFF.md`).

## 3. Get the code locally

Requires Node.js 22+ and npm. No API key/account/network service needed
for build/test/demo (the contributor demo is a local synthetic server).

```sh
git clone https://github.com/Fonterwastaken/open-language-oss.git
cd open-language-oss
git checkout arena/76cac9e8-open-language-oss   # or: gh pr checkout 1
npm ci
```

## 4. Verify first (expected results before you change anything)

```sh
npm run build            # tsc, must succeed (npm test also builds)
npm test                 # expect 64/64 PASS
npm run provenance       # PASS: 13 educational surfaces, 0 binary assets
npm run provenance:release  # PASS (all material cleared)
npm run demo             # Mandarin demo validates + replays a session
npm run pack -- scaffold packages/sdk/example.json /tmp/pack.json  # emits a pack
```

Transitional drift guard (needs a Core checkout):

```sh
git clone https://github.com/Fonterwastaken/open-language-core.git /tmp/ol-core
npm run sync:check -- --core /tmp/ol-core   # PASS, 26 files compared
```

Contributor lifecycle (local synthetic; server prints ephemeral tokens):

```sh
npm run contributor            # terminal 1: server on 127.0.0.1:8788, prints tokens
# terminal 2: copy the three printed tokens into env vars, then:
OL_DEMO_AUTHOR_TOKEN=... OL_DEMO_REVIEWER_A_TOKEN=... OL_DEMO_REVIEWER_B_TOKEN=... \
  npm run contributor:demo     # expect: claim → submit → 2 reviews → accepted,
                               # "staged only, not published to any curriculum"
```

Without the token env vars the demo fails with "Set a valid author demo
token (32-160 chars)" — that is expected behavior, not a bug.

## 5. Repo map

- `packages/language-ir/` — pack format, validation (`validatePack`).
- `packages/learning-runtime/` — scheduler, assessment, knowledge/transfer.
- `packages/learner-experience/` — Mandarin curriculum content + demo
  logic (the OSS-only heart of the project; 38 files).
- `packages/speech-core/`, `packages/storage/` — speech/audio + storage
  interfaces.
- `packages/sdk/` — pack CLI (`pack.mjs`: scaffold/validate) + example pack.
- `packages/content-factory/` — programmatic pack generation.
- `apps/contributor/` — local MCP server (`local.mjs`, port 8788),
  `modern-mcp.mjs`, `runner.mjs`, `worker.mjs`, `schema.sql`.
- `examples/` — `demo.mjs` (Mandarin), `mandarin-demo.json` (tiny synthetic
  fixture: 你好 / 谢谢 — **not** a course), `learn.mjs` (SDK walkthrough),
  `contributor-lifecycle.mjs`.
- `tests/*.test.mjs` — 64 tests: Mandarin demo/learner, replacements,
  provenance gate, docs-links, sync guard, contracts, contributor
  (unit/http/security), sdk-core, retrieval-transfer (port of sogav21's
  Core PR #6 — attribution preserved, do not absorb silently).
- `scripts/` — `check-provenance.mjs`, `check-sync.mjs`,
  `update-manifest.mjs` (`npm run manifest`), `mandarin-qa-checklist.mjs`.
- `docs/` — start with `MONOREPO-MIGRATION.md` (decision, audit, plans),
  then `CONTENT-PARITY.md`, `PROVENANCE-REPLACEMENTS.md`,
  `LAUNCH-READINESS.md`, `PUBLIC-REPOSITORIES.md`, `SHARED-SOURCES.json`
  (sync contract), `CORE-AUDIT-SNAPSHOT.md`, `LICENSING-AUDIT.md`,
  `PRIVATE-INTEGRATION-HANDOFF.md`, `CORE-PR6-INTEGRATION.md`.
- Root: `README.md`, `CONTRIBUTING.md`, `CONTENT-LICENSE.md` (unified
  Apache-2.0 code / CC BY 4.0 content grant), `NOTICE`, `SECURITY.md`,
  `provenance-registry.json` (16 records), `source-manifest.json`.

Build output goes to `dist/`; per-package `package.json` files point
`main`/`types` at `../../dist/...`. Existing sources import via `dist/`
paths — keep that convention.

## 6. Hard constraints and non-claims (owner directives — do not violate)

1. **No destructive repo/platform actions without explicit owner approval:**
   no merging PR #1, no archiving/deleting/renaming any repo, no visibility
   changes, no git-history rewrite, no production deployment switch.
2. **Git history was deliberately NOT rewritten.** The 12 replaced modules'
   original unresolved texts remain in history from initial commit
   `171eeef`. Replacements are documented-synthetic
   (`docs/PROVENANCE-REPLACEMENTS.md`, registry). Rewriting needs an owner
   decision.
3. **Never fabricate evidence:** no claiming hosted MCP two-independent-
   client verification (only the local synthetic lifecycle is verified),
   no independent human linguistic validation (AI-assisted review only,
   see `docs/LINGUISTIC-QA.md`), no efficacy/coverage claims beyond the
   measured parity metrics.
4. **Demo ≠ curriculum.** The Mandarin demo pack and the current OSS
   content are not the private production curriculum. The private repo
   could not be accessed; never pretend it was audited.
5. **Licensing/provenance:** Apache-2.0 for eligible code, CC BY 4.0 for
   eligible content where rights are held. Do not classify material as
   original merely because it is in a repo. The external rights registry
   is **BLOCKED** (Core `LICENSING-AUDIT.md`): unresolved material must not
   be redistributed/promoted. Scaffolded packs carry `license: PENDING`,
   `publicationReady: false` — keep it that way until cleared.
6. **No secrets in the repo.** Env-var *names* only (`OL_CONTRIBUTOR_MCP_URL`,
   `OL_CONTRIBUTOR_TOKEN`, `OL_DEMO_AUTHOR_TOKEN`, `OL_DEMO_REVIEWER_A_TOKEN`,
   `OL_DEMO_REVIEWER_B_TOKEN`, `PORT`). The local server's printed demo
   tokens are ephemeral and must never be committed.
7. **Preserve attribution:** sogav21 (Core PR #6), Konrad Spyrka and
   Fonterwastaken (commit history), Core integration source + exact SHA
   (`cd1777b1ea2e81a7db6680ebcbcf90803c850248`) in `docs/SHARED-SOURCES.json`
   `integratedFromCore` and `NOTICE`.
8. **Never weaken tests/gates** to make work pass. If a contract must
   change (e.g. adding `packages/` files), update it deliberately and say
   so in the commit/PR. Small focused commits; preserve working
   functionality; baseline before modifying.

## 7. Remaining work queue (owner-gated, in suggested order)

1. **Owner:** review and merge PR #1. (Then confirm CI green on `main`.)
2. **Owner / Core maintainer:** Core PR #6 disposition — still OPEN and
   MERGEABLE against Core `main` `cd1777b1`. Merge it into Core before
   archival, or close as superseded by `tests/retrieval-transfer.test.mjs`
   here. Either way sogav21 attribution stays. Do not modify that PR from
   this repo's work.
3. **Owner supplies:** private-repo access or a rights-audited export with
   per-record provenance evidence; production deployment topology
   (hostnames/env names only, never values) if hosted verification is
   wanted; a decision on the `171eeef` history exposure (rewrite vs accept).
4. **After archival approval:** rename this repo to `open-language` only if
   the private repo is retired/renamed first (name collision; GitHub
   redirects old URLs on rename); archive `open-language-core` with a
   pointer README (archive, never delete — preserves contributor credit);
   remove the transitional drift guard (`sync:check` vs Core, the
   `.core-sibling` CI checkout) and retire `SHARED-SOURCES.json`'s
   shared/oss-only distinction; update external links.
5. **Production switch (only with §7.3 inputs):** deploy from a tagged
   commit, verify on the hosted instance incl. two-independent-client MCP
   check with real credentials, then switch; rollback = redeploy previous
   tag. The private deployment stays untouched until parity is proven.

## 8. Known gotchas

- `npm test` runs the build first (`npm run build && node --test
  tests/*.test.mjs`); running `node --test` directly on a clean tree
  fails on missing `dist/` imports. Not a bug.
- Contributor demo requires the server-printed tokens (§4). CI extracts
  them from the server log with `sed` in `.github/workflows/ci.yml` —
  keep the log format and the CI step in sync if either changes.
- `tests/docs-links.test.mjs` checks relative links in `README.md`,
  `CONTRIBUTING.md`, `CONTENT-LICENSE.md`, `RELEASE-SCOPE.md`,
  `SECURITY.md`, and `docs/*.md`. New relative links there must resolve.
- Provenance gate: educational surfaces are `packages/**/*.ts` with ≥50
  Hanzi chars plus `examples/*.json`; each needs a non-code registry
  record in `provenance-registry.json`. Quarantined/unresolved records
  fail the release gate.
- Sync contract: any new file under `packages/` must be added
  deliberately to `docs/SHARED-SOURCES.json` (`ossOnlyFiles`, currently
  48) and `tests/sync.test.mjs` updated to match, or the sync test fails.
  After changing `packages/**/*.ts`, run `npm run manifest`.
- `tsconfig.json`: the OSS pretty-printed version with
  `declaration: true` is canonical (Core's minified no-declaration
  variant was retired).
- `gh repo view --json visibility` is invalid — use `isPrivate`.
  BSD-style `diff --stat` is unsupported in some sandboxes — use
  `git diff --stat`.
- `gh pr edit` currently fails with a Projects-(classic) GraphQL
  deprecation error; update PR bodies via REST:
  `gh api repos/Fonterwastaken/open-language-oss/pulls/1 -X PATCH -F body=@file.md`.
- Edit one file at a time and verify with `git diff` (parallel same-file
  edits can silently lose changes). Avoid CJK text inside shell heredocs
  (can corrupt) — write files with editor tools instead.
- CJK-heavy content is the norm; keep UTF-8 intact when scripting edits.

## 9. Key facts worth trusting (measured, 2026-12-27)

- Parity vs pre-quarantine original: domain reading 64 passages, reply
  forms 1026 (orig 1024), speaking needs 108, immersive 8×5 lines,
  62/62 dialogues valid, 2/2 demo competencies reachable, all 33 tracked
  grammar features present. Details: `docs/CONTENT-PARITY.md`.
- Provenance: 16 registry records; 13 educational surfaces; 0 binary
  assets; release gate PASS. Residual exposure is git history only (§6.2).
- Migration added no curriculum change; learner behavior is byte-identical
  to the parity state except for integration wiring.
- Secret scan over integrated files: matches are env-var names and code
  identifiers only; no credential assignments.

## 10. Where to ask / decide

Owner decisions pending are listed in §7. Everything else should be
derivable from this repo: `docs/MONOREPO-MIGRATION.md` (decision + audit +
plans), `docs/LAUNCH-READINESS.md` (matrix), `docs/PUBLIC-REPOSITORIES.md`
(repo roles), `docs/SHARED-SOURCES.json` (sync contract). If something
here contradicts the tree, trust the tree + tests and flag the mismatch.
