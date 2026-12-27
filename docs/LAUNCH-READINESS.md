# Launch readiness matrix — open-language-oss

> **Superseded historical matrix.** Its test counts and some hosted/private
> claims predate the current integration. See
> [PRODUCTION-INTEGRATION-2026-12-27.md](PRODUCTION-INTEGRATION-2026-12-27.md)
> for the current 148-test local result, Core comparison, benchmark evidence,
> and launch decisions.

Scope: this public repository only. The private application and hosted
services are external dependencies (see the handoff section). Statuses
are PASS / FAIL / PARTIAL / BLOCKED / NOT APPLICABLE with reproducible
evidence; no percentages.

Baseline before this work: `npm ci && npm test` = **7/7 pass**,
`npm run demo` worked, Core↔OSS shared files were 26 content-identical
modulo one EOF blank line (Core `scripts/compare-public-repos.mjs`, exit 0).
After this work (incl. the 2026-12-27 closure): **36/36 tests pass**, clean-checkout
(`git archive` → `npm ci` → provenance → test → demo → sync vs Core) green,
`npm audit` clean (single pinned devDependency: typescript 5.8.3).

| Requirement | Status | Evidence (reproducible) | Limitation / remaining action |
| --- | --- | --- | --- |
| P0.1 Package identity collision resolved | PASS | Root package renamed to `open-language-oss@0.1.0` in `package.json` + `package-lock.json`; `npm ci && npm test` green after rename; `sync:check` fails if the name regresses | Core keeps `open-language-core@0.1.0` by recorded decision; both stay `private: true` |
| P0.2 Provenance registry + release gate | PASS (HEAD contents) | `provenance-registry.json` (16 records): 1 verified code, 1 verified third-party reference (prohibited assets, none shipped), 14 documented-synthetic (12 replaced embedded modules + Mandarin demo + SDK example fixture); `npm run provenance` and `npm run provenance:release` PASS; zero binary assets; zero unresolved records in HEAD | Replacements documented in `docs/PROVENANCE-REPLACEMENTS.md`. Residual exposure: original unresolved text remains in git history from `171eeef` — unreachable only via an owner-approved history rewrite (not performed). Linguistic validity remains AI-assisted review only (`docs/LINGUISTIC-QA.md`) |
| P0.3 Core↔OSS synchronization | PASS | `docs/SHARED-SOURCES.json` contract (26 shared / 38 OSS-only / 1 Core-only); `npm run sync:check -- --core <core>` PASS vs Core `main` @ `cd1777b1` and Core's own compare script exits 0; export snapshot for 26 modules enforced; CI checks out Core `main` and runs the guard (transitional until Core archival — see `docs/MONOREPO-MIGRATION.md`) | EOF blank-line byte difference tolerated by normalization (documented, no semantic rewrite); private-app adoption is a handoff, not implemented here |
| P0.4 Mandarin learner experience (public scope) | PARTIAL | Fixed unreachable `thanks-recall` (1 distinct practice exercise could never satisfy `demonstrated`); added `thanks-2`, alternative answer 谢谢你, diagnosed error pattern, held-out assessment items. `tests/mandarin-learner.test.mjs`: reachability, gating, terminating perfect-learner simulation (both demonstrated), hinted≠independent, alternative/no-false-positive answers, diagnosis+repair ranking, assessment-leakage rejection, review decay, store/session persistence, Journey flow + restore across instances, audio graceful degradation, exact Pinyin tones | No web UI ships in this repo (engine + CLI demo + `Journey` only); hosted UX/audio/full curriculum are private-repo items. Demo is still a 2-unit draft fixture, not a course |
| P0.5 Contributor experience | PASS (local) / BLOCKED (hosted) | Clean-checkout path verified (install → provenance → 36 tests → demo → sync); docs explain model, scope, pack validation, review semantics; Core local MCP lifecycle re-run from a clean Core clone: claim → submit → reviewer-a/b → `accepted`, `publication: "staged only"` | Local = synthetic/protocol only. Hosted pilot needs maintainer-issued invitation tokens and a genuinely independent second client; no real hosted contribution is claimed or fabricated |
| P0.6 Multilingual extensibility | PARTIAL | ar (RTL)/es/ja/ko/pl contract fixtures validate, gate, evaluate and demonstrate (`tests/multilingual-contract.test.mjs`); separation documented in `docs/LANGUAGES.md` | Architecturally supported ≠ learner-ready: only the Mandarin demo ships; other catalogue entries are previews. Per-language tokenizer/transliteration/pronunciation modules remain to be built per language |
| P0.7 Public release documentation | PASS | README retitled/distinguished, repository map, implemented-vs-experimental, limitations; `CONTRIBUTING.md`, `SECURITY.md`, `docs/LANGUAGES.md`, `docs/PROVENANCE.md`, `docs/PUBLIC-REPOSITORIES.md` added/expanded; internal-link test green | No efficacy/production/language-coverage claims anywhere (checked in review) |
| P1 Engineering quality | PASS | 36/36 tests (incl. replacement regressions and retrieval/transfer semantics ported from Core PR #6); clean `git archive` checkout green; `npm audit` 0 vulnerabilities; secret-pattern scan of tracked files clean (word "secrets" in policy prose only); no tracked binary/media assets; every npm script documented (README/CONTRIBUTING/docs + script headers); manifest regeneration is a verified no-op | CI on GitHub is the authority once this PR opens; local evidence above mirrors the CI steps exactly |

## Monorepo migration (2026-12-27)

Decision and evidence: [MONOREPO-MIGRATION.md](MONOREPO-MIGRATION.md). This
repo (`open-language-oss`) is now the canonical public monorepo; Core's SDK,
content factory, contributor app and contracts/security tests are integrated
at their unified paths, and the full suite is 64/64. The private production
application remains external (no access from this workspace; integration is
via `docs/PRIVATE-INTEGRATION-HANDOFF.md`). Repository rename, Core archival
and any production switch are owner decisions — prepared as a plan, not
executed. Hosted MCP two-independent-client verification remains BLOCKED
(needs maintainer credentials/infrastructure); local synthetic lifecycle is
verified in CI.

## Answers

- **Ready for external contributors?** Yes for code and demo-pack
  contributors working through GitHub PRs in this repo (clean onboarding,
  tests, provenance/sync gates). No for the hosted MCP contributor
  network: invitation-only until the maintainer issues tokens, verifies
  two independent clients against the hosted pilot, and clears
  assignments (the formerly quarantined texts have been replaced with documented-synthetic material; assignments still require the per-module evidence in `docs/PROVENANCE-REPLACEMENTS.md`).
- **Mandarin demonstration ready for external learners?** As a developer
  demonstration of the engine (CLI + `Journey` API + tests), yes. As a
  learner product, no: there is no UI or course in this repo, the pack is
  two draft units, and no audio ships. External learners should use the
  hosted beta (separate private deployment), whose state this repo does
  not certify.
- **Are public educational materials cleared for redistribution?** Code
  (Apache-2.0) and the synthetic demo pack (CC BY 4.0, documented) yes.
  The 12 embedded practice-text modules no — asserted at repo level only,
  replaced with newly authored synthetic text on 2026-12-27 and recorded
  documented-synthetic; `provenance:release` passes on HEAD contents
  (see `docs/PROVENANCE-REPLACEMENTS.md` for residual git-history exposure).
  The demo/replacement Mandarin remains draft: AI-assisted review only,
  not independent human validation (`docs/LINGUISTIC-QA.md`).
- **Are Core and OSS architecturally compatible?** Yes, verified
  mechanically today: 26/26 shared files semantically identical
  (EOF-whitespace normalized), 26/26 export surfaces snapshotted and
  matching, pack schema v1 / evidence policies unchanged, no circular
  package dependency. The CI drift guard keeps it that way.
- **What requires changes in the private repository?** Adopt the same
  export snapshot/manifest/sync discipline; clear its seven flagged
  source files per-record; confirm production parity for the deployed
  revision; publish course-simulation results and fix any
  course-completion regression there; verify first-session UX and
  analytics/privacy on the hosted app; run the hosted two-client MCP
  verification and a real cleared contribution. Exact steps are in Core
  `docs/PRIVATE-INTEGRATION-HANDOFF.md` and summarized in this repo's
  `docs/PUBLIC-REPOSITORIES.md` handoff section.
- **What genuinely blocks the public launch?** (1) Owner decision/evidence
  for the quarantined embedded text — supply per-record provenance or
  exclude/replace it before any "cleared" release export or contributor
  assignments using it; (2) private-repo verifications above (production
  parity, course simulation, hosted UX); (3) hosted MCP two-independent-
  client verification with issued tokens before opening the contributor
  network beyond invitation-only; (4) independent linguistic review
  before presenting even the demo pack as validated instruction. Items
  (2)–(4) are external to this repo and are not claimed as done.
