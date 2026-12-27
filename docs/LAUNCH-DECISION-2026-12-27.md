# Launch Readiness Decision — 2026-12-27

Evaluated across all three repositories using local GitHub authentication:

- **`open-language-oss`** (canonical public monorepo, branch `arena/76cac9e8-open-language-oss`)
- **`open-language`** (private production repo, HEAD `2f559315`, live Pages beta)
- **`open-language-core`** (public transition repo, HEAD `cd1777b1`, PR #6 open)

---

## A. Public Open-Source Developer Preview — **GO**

- **Evidence:**
  - Canonical monorepo builds cleanly under strict TypeScript (`npm run build`, including `apps/web/**/*.ts`).
  - Full test suite: **73/73 PASS** (`0 fail`, `0 skipped`).
  - Provenance release gate: **PASS** (`17` records, `13` educational surfaces, `7` binary/SVG assets tracked, `0` unresolved, `0` prohibited).
  - Transitional Core sync guard against live `open-language-core` clone: **PASS** (26 shared files, 50 OSS-only files, 64 manifest digests, 26 export surfaces).
  - Production web/mobile/server/landing/pilot/content-studio apps, `packages/platform`, `packages/content-factory/audio.mjs`, deployment configs, `research/`, and the isolated contributor MCP worker (`deploy/contributor/`, PR #93) are integrated without duplicating packages.
  - All 12 OSS documented-synthetic replacements in `packages/learner-experience/src/` are preserved; no secrets, private participant data, private live draft queue rows, or 101 MB generated WAV blobs were committed.
- **Remaining non-blocking owner actions:** Review and merge OSS PR #1; decide Core PR #6 disposition (merge or close as superseded — attribution preserved in `tests/retrieval-transfer.test.mjs`).

## B. Mandarin Learner Beta — **NO-GO (Conditional GO once audio manifest & WebKit CI pass)**

- **Evidence (verified on live `open-language` `2f559315`):**
  - Live deployment verified HTTP 200: `https://open-language.pages.dev/deployment.json` → `{"mode":"static","version":"0.21.0","revision":"2f559315e06b68553530ce12cebb4028d41a825e"}`.
  - Complete Mandarin pack structure verified: **2,287 competencies, 12,142 exercises** (11,817 practice, 325 assessment), **0** competencies with `<2` distinct practice prompts, **0** self/missing prerequisites.
  - Focused private-repo tests: 21/22 passed immediately (`productive-course-gate`, `core-coverage`, `adaptive-policy`, `r97-release-evidence`).
  - Live `simulate.mjs` ran cleanly (180 attempts / 30 days: perfect 44/2287 demonstrated, mixed 29/2287, struggling 19/2287).
- **Exact blockers:**
  1. `content/mandarin/practice-media/manifest.json` in `open-language` is stale: **1,487 assets present vs 4,503 allowed** (3,016 missing synthesized WAVs; `espeak-ng` is not installed locally), which stops `scripts/build-practice-media.mjs` and causes `tests/release-closure.test.mjs` to fail on missing `dist/open-audio-manifest.json`.
  2. WebKit CI status in `docs/r97-acceptance.json` is **FAIL/BLOCKED** (run `50128429366`); Playwright is not installed locally so browser regressions could not be re-run in this session.
  3. **Discrepancy:** `open-language/README.md` still cites revision `c7e841b357904bd51766f1218b685ff9d8ca3c41` while live `deployment.json` serves `2f559315e06b68553530ce12cebb4028d41a825e`.
  4. Independent human linguistic validation and real-learner efficacy data remain **not claimed / NOT RUN** (`realParticipants: 0`, `reviewedItems: 0`).
  5. Full `content/mandarin/` source curriculum (~2 MB) and `language-packs/` (13 MB) remain in the private repo pending per-record rights clearance for public redistribution.

## C. Hosted AI Contributor Network — **GO for invite-only pilot (`sogav21` / GitHub Hunters) · NO-GO for public open registration**

- **Evidence:**
  - Live Worker verified HTTP 200: `https://open-language-contributor-pilot.konradspyrka.workers.dev/health` → `{"ok":true,"version":"0.1.0","mode":"invite-only pilot"}`.
  - Worker implementation (`deploy/contributor/`, `migrations/contributor/0001_queue.sql`, staging bridge, smoke script) integrated from `open-language` PR #93 without committing the private 251-row draft seed.
  - All 9 new contributor pilot + staging unit tests pass in `open-language-oss` (73/73 total).
  - Dedicated onboarding guide ready: [GITHUB-HUNTERS-ONBOARDING.md](GITHUB-HUNTERS-ONBOARDING.md).
- **Exact blockers before broad/public launch:**
  1. **Two-independent-external-agent hosted verification** is not yet completed (requires maintainer-issued tokens via private `/admin/contributors` API).
  2. Citations are format-checked only; automated retrieval verification and human-in-the-loop promotion remain open.
  3. Public registration remains **intentionally closed** during the invite-only pilot.

---

## Single Grouped Owner Approval Checklist

1. **Merge / review PRs:** Review and merge `open-language-oss` PR #1; decide `open-language-core` PR #6 (merge before archival or close as superseded); review `open-language` PR #91 and PR #93.
2. **Issue invite-only MCP tokens for `sogav21` (GitHub Hunters):** Create two distinct contributor identities via the private `POST /admin/contributors` endpoint and share them out-of-band (never in GitHub/PRs) alongside [GITHUB-HUNTERS-ONBOARDING.md](GITHUB-HUNTERS-ONBOARDING.md).
3. **Regenerate practice audio & verify WebKit CI:** Run the `prepare-practice-audio.yml` workflow on `open-language` to regenerate the 3,016 missing WAV entries and re-run WebKit acceptance CI.
4. **Rights clearance for public full curriculum:** Decide whether `content/mandarin/` (~2 MB) and `language-packs/` (13 MB) are cleared for public redistribution in `open-language-oss`, and decide on the `171eeef` git history exposure (rewrite vs accept).
5. **Post-approval repository housekeeping (not executed):** Archive `open-language-core` (never delete), update `open-language/README.md` deployed revision pointer, and consider renaming repos only after private repo retirement.
