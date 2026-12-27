# Launch readiness matrix — open-language-oss

Scope: this public repository only. The private application and hosted
services are external dependencies (see the handoff section). Statuses
are PASS / FAIL / PARTIAL / BLOCKED / NOT APPLICABLE with reproducible
evidence; no percentages.

Baseline before this work: `npm ci && npm test` = **7/7 pass**,
`npm run demo` worked, Core↔OSS shared files were 26 content-identical
modulo one EOF blank line (Core `scripts/compare-public-repos.mjs`, exit 0).
After this work: **29/29 tests pass**, clean-checkout
(`git archive` → `npm ci` → provenance → test → demo → sync vs Core) green,
`npm audit` clean (single pinned devDependency: typescript 5.8.3).

| Requirement | Status | Evidence (reproducible) | Limitation / remaining action |
| --- | --- | --- | --- |
| P0.1 Package identity collision resolved | PASS | Root package renamed to `open-language-oss@0.1.0` in `package.json` + `package-lock.json`; `npm ci && npm test` green after rename; `sync:check` fails if the name regresses | Core keeps `open-language-core@0.1.0` by recorded decision; both stay `private: true` |
| P0.2 Provenance registry + release gate | PARTIAL | `provenance-registry.json` (15 records, all required fields); `npm run provenance` PASS in CI; `npm run provenance:release` FAILS naming all 12 unresolved embedded-text records (gate working); demo pack = documented-synthetic/CC BY 4.0; zero binary assets | Embedded practice text is repo-asserted only → unresolved + quarantined (`docs/PROVENANCE-UNRESOLVED.md`). Owner must supply per-record evidence (or remove/replace that material) before any cleared export/contributor assignment |
| P0.3 Core↔OSS synchronization | PASS | `docs/SHARED-SOURCES.json` contract (26 shared / 38 OSS-only / 1 Core-only); `npm run sync:check -- --core <core>` PASS vs Core `main` @ `cd1777b1` and Core's own compare script exits 0; export snapshot for 26 modules enforced; CI checks out Core `main` and runs the guard | EOF blank-line byte difference tolerated by normalization (documented, no semantic rewrite); private-app adoption is a handoff, not implemented here |
| P0.4 Mandarin learner experience (public scope) | PARTIAL | Fixed unreachable `thanks-recall` (1 distinct practice exercise could never satisfy `demonstrated`); added `thanks-2`, alternative answer 谢谢你, diagnosed error pattern, held-out assessment items. `tests/mandarin-learner.test.mjs`: reachability, gating, terminating perfect-learner simulation (both demonstrated), hinted≠independent, alternative/no-false-positive answers, diagnosis+repair ranking, assessment-leakage rejection, review decay, store/session persistence, Journey flow + restore across instances, audio graceful degradation, exact Pinyin tones | No web UI ships in this repo (engine + CLI demo + `Journey` only); hosted UX/audio/full curriculum are private-repo items. Demo is still a 2-unit draft fixture, not a course |
| P0.5 Contributor experience | PASS (local) / BLOCKED (hosted) | Clean-checkout path verified (install → provenance → 29 tests → demo → sync); docs explain model, scope, pack validation, review semantics; Core local MCP lifecycle re-run from a clean Core clone: claim → submit → reviewer-a/b → `accepted`, `publication: "staged only"` | Local = synthetic/protocol only. Hosted pilot needs maintainer-issued invitation tokens and a genuinely independent second client; no real hosted contribution is claimed or fabricated |
| P0.6 Multilingual extensibility | PARTIAL | ar (RTL)/es/ja/ko/pl contract fixtures validate, gate, evaluate and demonstrate (`tests/multilingual-contract.test.mjs`); separation documented in `docs/LANGUAGES.md` | Architecturally supported ≠ learner-ready: only the Mandarin demo ships; other catalogue entries are previews. Per-language tokenizer/transliteration/pronunciation modules remain to be built per language |
| P0.7 Public release documentation | PASS | README retitled/distinguished, repository map, implemented-vs-experimental, limitations; `CONTRIBUTING.md`, `SECURITY.md`, `docs/LANGUAGES.md`, `docs/PROVENANCE.md`, `docs/PUBLIC-REPOSITORIES.md` added/expanded; internal-link test green | No efficacy/production/language-coverage claims anywhere (checked in review) |
| P1 Engineering quality | PASS | 29/29 tests; clean `git archive` checkout green; `npm audit` 0 vulnerabilities; secret-pattern scan of tracked files clean (word "secrets" in policy prose only); no tracked binary/media assets; every npm script documented (README/CONTRIBUTING/docs + script headers); manifest regeneration is a verified no-op | CI on GitHub is the authority once this PR opens; local evidence above mirrors the CI steps exactly |

## Answers

- **Ready for external contributors?** Yes for code and demo-pack
  contributors working through GitHub PRs in this repo (clean onboarding,
  tests, provenance/sync gates). No for the hosted MCP contributor
  network: invitation-only until the maintainer issues tokens, verifies
  two independent clients against the hosted pilot, and clears
  assignments (quarantined embedded text cannot be assigned).
- **Mandarin demonstration ready for external learners?** As a developer
  demonstration of the engine (CLI + `Journey` API + tests), yes. As a
  learner product, no: there is no UI or course in this repo, the pack is
  two draft units, and no audio ships. External learners should use the
  hosted beta (separate private deployment), whose state this repo does
  not certify.
- **Are public educational materials cleared for redistribution?** Code
  (Apache-2.0) and the synthetic demo pack (CC BY 4.0, documented) yes.
  The 12 embedded practice-text modules no — asserted at repo level only,
  recorded unresolved/quarantined, blocked by `provenance:release`.
  Clearing them needs maintainer-held per-record evidence; this PR does
  not fabricate it.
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
