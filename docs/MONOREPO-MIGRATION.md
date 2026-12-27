# Monorepo migration: consolidation into `open-language-oss`

Date: 2026-12-27. Status: **historical migration snapshot; current release
status is in [PRODUCTION-INTEGRATION-2026-12-27.md](PRODUCTION-INTEGRATION-2026-12-27.md).**
Repository archival, rename and any production switch remain owner decisions
(nothing destructive was done).

> The counts and verification results below predate the later scientific,
> Language Factory, authenticated-review, and mobile-quarantine integrations.
> In particular, 64/64 tests, 26 shared files, 13 surfaces, and zero binary
> assets are **not current results**. Use the current report and
> [CAPABILITY-MATRIX.md](CAPABILITY-MATRIX.md) for release decisions.

## 1. Decision

`Fonterwastaken/open-language-oss` is the canonical public monorepo.
Reasons, from the audit at the revisions below:

- It is the only public repo containing the learner product:
  `packages/learner-experience` (38 files) exists here and **nowhere in
  Core**. Core has no learner-experience package at all.
- Its curriculum-bearing sources are provenance-clean at HEAD (12 modules
  replaced with documented-synthetic content plus parity restoration; see
  [CONTENT-PARITY.md](CONTENT-PARITY.md)). Core's copies of the embedded
  modules carry no per-record provenance and must not become canonical.
- Core's unique components (pack SDK, content factory, contributor MCP
  app, contract/security tests) are **additive infrastructure** with no
  dependency on OSS-only curriculum, and they integrate as workspace
  packages without touching learner behavior.
- Continuity: this repo carries the learner demo, parity work and the
  release provenance gate already in CI.

Alternatives considered: canonical = Core (rejected: would require moving
the learner product into the repo whose embedded-content copies are the
unprovenanced ones, and renaming would still be needed); canonical = a new
repo (rejected: breaks history, links and contributor continuity for no
gain).

## 2. Audit baseline (revisions examined)

| Repo | Visibility | Revision | Files |
| --- | --- | --- | --- |
| `open-language-oss` (this repo) | public | `bccbb1e` + migration working tree | 103 at baseline |
| `open-language-core` | public | `main` = `cd1777b1ea2e` (incl. merged PR #7 CI, PR #8 hardening) | 61 |
| `open-language` | private | **inaccessible from this workspace** (`Resource not accessible by integration`) | unknown — see §9 |

Path comparison OSS↔Core: 40 common paths; 27 identical modulo trailing
newline; 13 same-path-different: `.github/workflows/ci.yml`, `.gitignore`,
`CONTENT-LICENSE.md`, `CONTRIBUTING.md`, `NOTICE`, `README.md`,
`SECURITY.md`, `docs/LAUNCH-READINESS.md`, `docs/PUBLIC-REPOSITORIES.md`,
`package-lock.json`, `package.json`, `tests/core.test.mjs`, `tsconfig.json`.

Key divergences resolved during integration:

- `tsconfig.json`: OSS pretty-printed with `declaration: true`; Core
  minified without declaration. OSS version kept (public typings for
  packages); Core's is recorded in git history.
- `tests/core.test.mjs`: bodies are disjoint — OSS's tests the Mandarin
  demo; Core's tests the SDK scaffold. Both kept: OSS original stays at
  `tests/core.test.mjs`; Core's moved to `tests/sdk-core.test.mjs`.
- Root `package.json`: merged — npm workspaces (`packages/*`, `apps/*`),
  MCP client/server 2.6.0 runtime deps, MCP SDK 1.32.3 devDep, and the
  `demo:learn`, `pack`, `contributor*` scripts added to OSS's scripts.

## 3. What was integrated (Core `cd1777b1` → this repo)

| Core path | Unified path | Notes |
| --- | --- | --- |
| `sdk/pack.mjs`, `sdk/example.json` | `packages/sdk/` | one depth fix: `../dist` → `../../dist` |
| `content-factory/index.mjs` | `packages/content-factory/` | imports via `dist/` unchanged |
| `contributor/{local,modern-mcp,runner,worker}.mjs`, `contributor/schema.sql` | `apps/contributor/` | demo paths in docs updated |
| `examples/learn.mjs`, `examples/contributor-lifecycle.mjs` | same | import depth fixed |
| `tests/{contracts,contributor,contributor-http,contributor-security}.test.mjs` | same names | `publishablePack` import depth fixed |
| `tests/core.test.mjs` (Core body) | `tests/sdk-core.test.mjs` | renamed to avoid collision |
| `docs/COMPATIBILITY.md`, `CONTRIBUTOR-QUICKSTART.md`, `LICENSING-AUDIT.md`, `PRIVATE-INTEGRATION-HANDOFF.md`, `SCIENCE-AGENDA.md` | same under `docs/` | — |
| `AUDIT.md` | `docs/CORE-AUDIT-SNAPSHOT.md` | preserved verbatim + migration header; its checksum-manifest CI retired with it |
| npm deps (`@modelcontextprotocol/*`) | root `package.json` + lockfile | 108 packages added by `npm ci` |

Per-package `package.json` files were created for all eight workspaces
(`language-ir`, `learning-runtime`, `learner-experience`, `speech-core`,
`storage`, `sdk`, `content-factory`, `contributor-app`) with `main`/`types`
pointing at `../../dist/...`, matching the existing build output layout.
This gives explicit package boundaries (`@open-language/...`) without
changing any import inside existing sources.

`.gitignore` is the union of both repos' ignore lists.
`CONTENT-LICENSE.md` was unified (Core's grant wording, this repo's
attribution URL, OSS's draft-material/BY-NC-prohibited sentence retained).
`NOTICE` gained a short integration note. Neither public repo carries an
SPDX `license` field (`licenseInfo: none`); the license texts govern.

Deliberately **not** carried over: Core's two-repo `ci.yml` (replaced by one
monorepo CI, §7), Core's checksum-manifest CI referenced from its `AUDIT.md`
(now stale for a single tree), and Core's root README/CONTRIBUTING/SECURITY
duplicates (this repo's updated versions are canonical).

## 4. Synchronization contract now

[docs/SHARED-SOURCES.json](SHARED-SOURCES.json) was updated deliberately
(not weakened): `ossOnlyFiles` 38 → 48 (the 38 `learner-experience` files
plus 10 integration/workspace files), `canonicalSource` → this repo,
`canonicalByPackage` extended (`sdk`, `content-factory`,
`contributor-app`), a transitional `propagationProcedure`, and an
`integratedFromCore` manifest (21 path pairs at Core revision
`cd1777b1ea2e81a7db6680ebcbcf90803c850248`). The transitional drift guard
(`npm run sync:check -- --core <core-checkout>`) still verifies the 26
formerly-shared files against Core `main`; it is retired when Core is
archived. The provenance registry gained record `prov-sdk-example-fixture`
(documented-synthetic, 16 records total) and `prov-code-apache` now applies
to `packages/sdk/**`, `packages/content-factory/**`, `apps/**`.

## 5. Educational coverage: unchanged by integration

The migration added **no curriculum change**. Pre-migration parity state
(committed `bccbb1e`, [CONTENT-PARITY.md](CONTENT-PARITY.md)) is carried
intact: domain reading 64 passages, reply forms 1026 (orig 1024), speaking
needs 108, immersive 8×5 lines, 62/62 dialogues valid, 2/2 demo
competencies reachable, all 33 grammar features present. The Mandarin demo
pack remains a tiny synthetic fixture (你好 / 谢谢), **not** the production
curriculum. No competency/reachability/progression/recall/transfer/repair/
speaking/review/persistence/assessment-independence regression was
introduced: the full test suite (including contract, contributor and
security suites) passes 64/64 after integration (§8).

## 6. Provenance and security posture

- Provenance audit + release gate PASS: 13 educational surfaces (≥50 Hanzi
  chars), 0 binary assets, 0 unresolved records at HEAD. The 12 replaced
  embedded modules remain documented-synthetic replacements; their
  unresolved originals remain in git history from `171eeef` (history was
  **not** rewritten — owner decision).
- Secret scan over all integrated files: matches are environment-variable
  **names** (`OL_CONTRIBUTOR_MCP_URL`, `OL_CONTRIBUTOR_TOKEN`,
  `OL_DEMO_*_TOKEN`, `PORT`) and code identifiers; **no credential
  assignments found**. The local demo server prints ephemeral synthetic
  demo tokens at startup by design; they are not committed anywhere.
- External rights registry remains BLOCKED (Core `LICENSING-AUDIT.md`
  conclusion, preserved in [docs/CORE-AUDIT-SNAPSHOT.md](CORE-AUDIT-SNAPSHOT.md)):
  unresolved material must not be redistributed or promoted until
  per-record evidence exists. Scaffolded packs carry `license: PENDING`,
  `publicationReady: false`.
- No private-repo code, data or history was accessed or copied; the private
  repo is inaccessible via gh from this workspace (§9).

## 7. CI (unified)

`.github/workflows/ci.yml` now runs, on push/PR to `main` and this branch:
TypeScript build → provenance audit → release gate → full test suite →
Mandarin demo → contributor lifecycle against the local synthetic server
(tokens from server output) → transitional Core drift guard (checks out
Core `main` into `.core-sibling`; remove this step when Core is archived).
Single-repo checks (install/build/test/demo/provenance) are permanent.

## 8. Verification evidence (this tree, 2026-12-27)

| Check | Result |
| --- | --- |
| `npm ci --ignore-scripts` (108 pkgs; 13 MCP refs in lock; 8 workspace symlinks) | PASS |
| `npm run build` | PASS |
| `npm test` | **64/64 PASS** |
| `npm run provenance` / `provenance:release` | PASS (13 surfaces, 0 binary) |
| `npm run sync:check -- --core <core@cd1777b1>` | PASS (26 files compared) |
| `npm run pack -- scaffold packages/sdk/example.json /tmp/example-pack.json` | PASS (1318-byte pack emitted) |
| Contributor lifecycle (`npm run contributor` + server-printed tokens + `npm run contributor:demo`) | PASS — claim → submit → 2 reviews → accepted, "staged only, not published" |
| Mandarin demo (`npm run demo`, replay via suite) | PASS |

Clean-checkout verification of the committed migration is recorded in the
commit/PR trail for this branch. **Hosted MCP two-independent-client
verification is NOT claimed**: no maintainer credentials/infrastructure are
available in this workspace; only the local synthetic lifecycle is verified.

## 9. Private repository handoff (blockers, exact)

`Fonterwastaken/open-language` returned *Resource not accessible by
integration* for every gh query. Nothing from it was audited or imported.
To finish phases 3–5 with the real production curriculum, the owner needs
to supply (per [PRIVATE-INTEGRATION-HANDOFF.md](PRIVATE-INTEGRATION-HANDOFF.md),
unchanged in substance):

1. Read access (or an exported, rights-audited snapshot) of the private
   curriculum with per-record provenance evidence.
2. Production deployment topology (hosting, env names, MCP endpoint) if a
   hosted deployment is to be verified — never committed here.
3. A decision on the original unresolved texts in OSS git history
   (rewrite vs. accept exposure) and on rights for any private material
   proposed for redistribution.

Until then the monorepo ships the provenance-clean curriculum state only.
No claim is made that the demo pack or the current OSS content equals the
private production curriculum.

## 10. Core PR #6 (sogav21) disposition

PR #6 (`test/retrieval-transfer-fixtures`, test-only, +135 lines) is still
OPEN and MERGEABLE against Core `main` `cd1777b1` (which includes PR #7 CI
and PR #8 hardening). PR #8 did not change the `knowledge.ts`/`transfer.ts`
semantics PR #6 pins, and the port at `tests/retrieval-transfer.test.mjs`
passes here against the same runtime. Owner/Core-maintainer choice:
**merge PR #6 into Core before archival**, or close it as superseded by the
canonical-repo port. Attribution to sogav21 is preserved either way; the
migration did not modify Core or PR #6. Details:
[CORE-PR6-INTEGRATION.md](CORE-PR6-INTEGRATION.md).

## 11. Deployment and rollback plan (no production switch made)

- Production (private repo) is untouched; this migration changes only the
  public canonical tree. There is no deployment coupling to roll back.
- Rollback of the public integration = revert the migration commits on this
  branch (they are additive: new workspaces/files + merged root config);
  the 26 shared files were never edited in substance.
- If/when the owner switches any hosted surface to this monorepo: deploy
  from a tagged commit, keep the private deployment running until parity
  (tests + gates green on the hosted instance, two-independent-client MCP
  check with real credentials), then switch traffic; rollback = redeploy
  previous tag. None of this is authorized or executed by this document.

## 12. Contributor migration plan

- One public entry point now: this repo. Onboarding =
  [CONTRIBUTING.md](../CONTRIBUTING.md) →
  [CONTRIBUTOR-QUICKSTART.md](CONTRIBUTOR-QUICKSTART.md) →
  `npm run contributor` + `npm run contributor:demo` (local synthetic).
- Attribution preserved: NOTICE integration note, this document's mapping
  table, `integratedFromCore` manifest with exact Core revision, and
  `docs/CORE-AUDIT-SNAPSHOT.md`. GitHub contributor credit for Core history
  requires the owner to keep Core reachable (archive, not delete) — see §13.
- After archival: add a redirect banner to Core's README (owner action) so
  existing links and contributors land here.

## 13. Repository archival / redirection plan (owner approval required)

Not executed. Recommended sequence when the owner approves:

1. Merge the migration branch; confirm CI green on `main`.
2. Decide Core PR #6 (§10) and merge or close it.
3. Rename this repo to `open-language` *only if* the owner also retires or
   renames the private repo (name collision); otherwise keep
   `open-language-oss` (GitHub redirects old URLs automatically on rename).
4. Archive `open-language-core` with a README pointer to this repo
   (archival preserves history and contributor credit; deletion does not).
5. Remove the transitional sync guard from CI and `SHARED-SOURCES.json`'s
   shared/oss-only distinction; delete `.core-sibling` checkout step.
6. Update external links (docs, MCP registration, package metadata).

## 14. Launch-readiness delta

See [LAUNCH-READINESS.md](LAUNCH-READINESS.md). Migration blockers removed:
single canonical tree, unified contracts/security tests, unified CI.
Remaining blockers are unchanged and explicit: external rights registry
(BLOCKED), hosted MCP two-client verification (needs credentials),
independent human linguistic validation (**not claimed** — AI-assisted
review only), and private-curriculum integration (§9).

## 15. Explicit non-claims

- No hosted MCP verification with two independent clients (local synthetic
  lifecycle only).
- No independent human linguistic validation.
- No claim that demo/replacement content equals the private production
  curriculum, and no efficacy/coverage claims beyond the measured parity
  metrics in [CONTENT-PARITY.md](CONTENT-PARITY.md).
- No repository archival, rename, visibility change, history rewrite or
  production switch was performed.
