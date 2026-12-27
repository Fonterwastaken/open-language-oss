# Integration handoff for the private application repository

> **Current integration addendum (2026-12-27):** some counts and status
> statements below predate the canonical monorepo integration. The current
> evidence and launch decisions are in
> [PRODUCTION-INTEGRATION-2026-12-27.md](PRODUCTION-INTEGRATION-2026-12-27.md).
> In particular, the public provenance gate tracks seven binary/media assets,
> the root package is already `open-language-oss`, and the public Mandarin
> fixture is 2 competencies / 6 exercises—not a complete course.

Audience: whoever owns `Fonterwastaken/open-language` (private) and the
`open-language-oss` snapshot. This workspace cannot access the private repo;
this document is the complete list of what the public side now guarantees and
what the private side must do to stay synchronized. Nothing here authorizes
copying private assets into the public repos.

## What the public side now guarantees

1. **Shared-source identity.** The 24 content-compared shared files are
   checked against Core; `packages/learning-runtime/src/index.ts` and
   `packages/learning-runtime/src/session.ts` are OSS-canonical pending the
   recorded Core synchronization decisions. Guard:
   `npm run sync:check -- --core <other-repo-path>` must exit `0`.
   See [PUBLIC-REPOSITORIES.md](PUBLIC-REPOSITORIES.md) for the per-package
   canonical-copy decision.
2. **API contract.** Export surfaces of all public modules are snapshotted in
   `tests/contracts.test.mjs`; pack schema v1, evidence policy versions
   (`acquisition-5` current, older readable, unknown rejected) and the MCP
   lifecycle vocabulary are specified in [COMPATIBILITY.md](COMPATIBILITY.md).
3. **Contributor engine.** `apps/contributor/worker.mjs` (hosted pilot engine) now
   has adversarial security tests (`tests/contributor-security.test.mjs`) and
   a complete local three-identity demo (`npm run contributor`,
   `npm run contributor:demo`, [CONTRIBUTOR-QUICKSTART.md](CONTRIBUTOR-QUICKSTART.md)).
4. **Licensing posture.** Apache-2.0 code / rights-scoped CC BY 4.0 content,
   seven tracked binary/media assets covered by the provenance registry,
   metadata-only third-party audio gate; gaps listed in
   [LICENSING-AUDIT.md](LICENSING-AUDIT.md).

## Required actions on the private / OSS side

### P0 — before any public contributor-network launch

1. **Run the hosted two-client verification** (could not be run from the
   restricted sandbox used for this work — egress to the pilot host is
   blocked there). Exact commands, with three issued pilot tokens
   (author + two reviewers), from an environment that can reach the pilot:

   ```sh
   curl -s https://open-language.pages.dev/deployment.json   # expect v0.21.0 / 2f559315…
   curl -s https://open-language-contributor-pilot.konradspyrka.workers.dev/health
   curl -s https://open-language-contributor-pilot.konradspyrka.workers.dev/progress
   export OL_CONTRIBUTOR_MCP_URL=https://open-language-contributor-pilot.konradspyrka.workers.dev/mcp
   OL_CONTRIBUTOR_TOKEN=$AUTHOR_TOKEN   npm run contributor:tool -- claim_task
   OL_CONTRIBUTOR_TOKEN=$REVIEWER_A_TOKEN npm run contributor:tool -- claim_review
   OL_CONTRIBUTOR_TOKEN=$REVIEWER_B_TOKEN npm run contributor:tool -- claim_review
   # then submit_result / submit_review / get_receipt per identity; record
   # task_id, revision, submission_id and every status transition.
   ```

   Use a genuinely independent second client (not a second copy of the same
   SDK harness) for at least the review steps, e.g. Claude Code or Codex MCP
   support, and record exact client + version. Until that output exists,
   hosted interoperability is **unverified**, regardless of local tests.

2. **Resolve the seven flagged source files** (private side only):
   per-file registry — original source, rights holder, licence,
   redistribution/modification rights, attribution. Exclude or replace
   anything uncleared; quarantine dependent assignments. (Neither public
   repo contains these files or any binary assets.)
3. **Course-completion regression**: the public fixtures here (the
   2-competency/6-exercise Mandarin demo and 3-competency/9-exercise Spanish
   demo) cannot reproduce the claimed 2,287-competency simulation. The private
   harness remains source of truth; publish its per-profile results
   (perfect/typical/slow/inconsistent/misconception/returning) and separate
   "all competencies reachable" (correctness) from "sessions to complete"
   (efficiency). Do not just raise session limits. Public invariants the
   harness may rely on: `validatePack` rejects cycles, uncovered
   competencies and assessment leakage; replay is deterministic/idempotent.
4. **Production parity**: confirm deployed revision `2f559315…` (v0.21.0)
   against current private main and the release candidate; deploy only via
   the authorized path with rollback verified. Public docs must not claim
   the RC is live until `deployment.json` says so.

### P1 — synchronization hygiene

5. **OSS repo**: the root package rename to `open-language-oss` and README
   distinction are already integrated. Keep `source-manifest.json` regenerated
   after intentional source changes; do not rewrite shared-file EOF whitespace
   merely to make a comparison pass.
6. **OSS-only modules** (the current sync reports 87 OSS-only files, including
   the `learner-experience` extensions such as `domain-dialogues.ts` and
   `domain-reading.ts`): add a per-record provenance registry before any of
   them power contributor tasks or further redistribution. Promotion into `open-language-core` additionally requires
   regression tests per [PUBLIC-REPOSITORIES.md](PUBLIC-REPOSITORIES.md).
7. **Snapshot flow going forward**: shared-file changes land in both public
   repos same cycle → regenerate `AUDIT.md` here and `source-manifest.json`
   there → run `scripts/compare-public-repos.mjs` → CI green on both.

### Private-only verifications still outstanding (not blockers for the public code)

- First-session UX on production (guest lesson, audio, mobile/desktop,
  offline/reload) — requires the deployed app, not this snapshot.
- Analytics funnel instrumentation and privacy review (no analytics code
  exists in the public repos).
- Human linguistic review and any learner-outcome study (Gate C); public
  copy already avoids efficacy claims — keep it that way until data exists.

## Definition of synchronized

The three repos are synchronized when: (a) the compare script exits `0`
between the two public repos and reports only expected app-only differences
against the private checkout, (b) both public CIs are green on the same
shared content, (c) the hosted verification in step 1 has recorded output,
and (d) `deployment.json` matches the private main revision intended for
launch. Until then, launch communications should describe the contributor
network as an invitation-only pilot with a locally reproducible lifecycle —
which is exactly what the current public copy says.
