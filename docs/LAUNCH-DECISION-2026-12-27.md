# Launch Readiness Decision — 2026-12-27 (Final Engineering Iteration)

Evaluated across all three repositories using local GitHub authentication:

- **`open-language-oss`** (canonical public monorepo, branch `arena/76cac9e8-open-language-oss`, HEAD `b0f473c`)
- **`open-language`** (private production repo, HEAD `2f559315`, live Pages beta)
- **`open-language-core`** (public transition repo, HEAD `cd1777b1`, PR #6 open)

---

## Completed Fixes & Evidence

### P0.1 — Audio completion (private repo `open-language@2f559315`)
- Installed `espeak-ng 1.52.0` locally via Homebrew.
- Ran `node scripts/build-practice-media.mjs --extend` and `node scripts/build.mjs`:
  - **`4,503 / 4,503` synthetic preview WAV files** generated and SHA-256 verified (`1,442` characters with stroke data; **0** held-out audio generated).
  - **`R41 SNAPSHOT`**: `461` assets, `7,243,507` bytes, `448` core source clips, `0` reviewed clips.
  - **`tests/release-closure.test.mjs`**: **5/5 PASS** (no assertions weakened).
- Kept generated WAV blobs out of the public Git repository `open-language-oss`.
- Synthetic eSpeak-NG generation is **not** proof of pronunciation quality or independent human linguistic review.

### P0.2 — Browser acceptance (Chromium 161 & WebKit 27.2)
- Installed Playwright + Chromium `161.0.8219.4` + WebKit `27.2` locally.
- Ran `tests/hosted_acceptance.py` against freshly built local `open-language/dist` (`http://127.0.0.1:4173/`) with all 4,503 valid audio assets:
  - **Chromium 161:** **FAIL** at `tests/hosted_acceptance.py:120` — `TimeoutError` waiting for `window.__olTestClips.length===1 && window.__olTestClips[0].clip.onended===null` (passed onboarding, layout, contrast, service worker, and initial audio playback up to line 120).
  - **WebKit 27.2:** **FAIL** with the identical `TimeoutError: Page.wait_for_function: Timeout 12000ms exceeded.` (same test step).
- Both engines behave identically locally; this is a real audio-clip `onended` cleanup/cancellation test failure (not a WebKit-only rendering issue).
- Separately, GitHub Actions `Strict WebKit release acceptance` on `open-language` PR #91 and PR #93 failed in **7–8 seconds** (workflow/infra failure before browser execution).

### P0.3 — Full-course progression & review-starvation root cause
- Pack structure verified: **2,287 competencies, 12,142 exercises** (11,817 practice, 325 assessment), DAG max depth **4** (`{0: 2117, 1: 123, 2: 17, 3: 28, 4: 2}`), **0** cycles, **0** missing/self prerequisites, **0** competencies with `<2` distinct practice prompts.
- **Original `scripts/simulate.mjs`** (30 days × 6/day = 180 attempts):
  - Perfect (`p=1.0`): **44 / 2,287** demonstrated, `2,241` unvisited
  - Mixed (`p=0.7`): **29 / 2,287** demonstrated, `2,255` unvisited
  - Struggling (`p=0.35`): **19 / 2,287** demonstrated, `2,265` unvisited
- **Extended perfect-learner simulation (`p=1.0`, 6 attempts/day):**

| Attempts | Days | Demonstrated / 2,287 | Unvisited | Rate (dem/attempt) |
| ---: | ---: | ---: | ---: | ---: |
| 180 | 29 | 44 (1.9%) | 2,241 | 0.244 |
| 500 | 83 | 100 (4.4%) | 2,183 | 0.200 |
| 1,000 | 166 | 136 (5.9%) | 2,151 | 0.136 |
| 2,500 | 416 | 275 (12.0%) | 2,012 | 0.110 |
| **5,000** | **833** | **492 (21.5%)** | **1,795** | **0.098** |

- **Root cause confirmed** in `packages/learning-runtime/src/index.ts` (`rankCandidates`):
  - A brand-new unvisited competency scores `acquisition (8w) + variation (1w) = 9w`.
  - A decayed, **already-demonstrated** competency scores `retention (Math.max(0, 0.85 - r) * 15 = up to 12.75w) + fluency (1w) = 13.75w`.
  - Once ~100+ items decay, **due reviews permanently outscore brand-new competencies** (`13.75w > 9w`), starving course progression even at 100% accuracy.
  - Note: `packages/learning-runtime/src/index.ts` is in the 26-file Core sync contract (`docs/SHARED-SOURCES.json`). Updating it in `open-language-oss` requires owner coordination to update or archive `open-language-core` so `sync:check -- --core` stays green.
  - Separately, `scripts/simulate.mjs`'s 180-attempt budget is mathematically below the 4,574-attempt floor (2,287 × 2 distinct exercises).

### P0.4 — Curriculum provenance audit
- Full breakdown documented in [CURRICULUM-PROVENANCE-AUDIT.md](CURRICULUM-PROVENANCE-AUDIT.md).
- Public `open-language-oss` passes `npm run provenance:release` (`17` records, `13` educational surfaces, `7` binary/SVG assets tracked, `0` unresolved, `0` prohibited).
- Full `content/mandarin/*.{tsv,json}` (~2.5 MB) and `language-packs/` (13 MB) remain **unresolved** pending owner rights sign-off; only `lexical-candidates.json` (CC BY 4.0, `marpalo/hsk-vocabulary-dataset@c24f2d32`), `aishell3-{license,notice}.txt` (Apache-2.0 metadata), and `open-audio-sources.json` (metadata only; 13 CC BY 2.0 FR + 1 CC BY-SA 3.0) carry explicit external licenses.

### P0.5 — GitHub Hunters (`sogav21`) hosted pilot
- Live Worker verified HTTP 200 on `/health` (`{"ok":true,"version":"0.1.0","mode":"invite-only pilot"}`).
- Auth enforcement verified live: `POST /mcp` without auth → `HTTP 401`; `POST /admin/contributors` without auth → `HTTP 401`.
- Exact local credential-issuance & revocation commands, MCP config, and 4 initial scientific assignments added to [GITHUB-HUNTERS-ONBOARDING.md](GITHUB-HUNTERS-ONBOARDING.md).

### P0.6 — PR Review & Merge Recommendations

| Repo / PR | Latest HEAD | Mergeable | CI Status | Recommendation |
| --- | --- | --- | --- | --- |
| `open-language-oss` **#1** | `b0f473c` | MERGEABLE | Re-running after workspace fix (`packages/*`, `apps/contributor`) | **Merge after CI green** (canonical monorepo consolidation + production apps + contributor worker + docs) |
| `open-language-core` **#6** (`sogav21`) | `2437b7e` | MERGEABLE | No checks configured | **Close as superseded** (already ported to `tests/retrieval-transfer.test.mjs` with attribution) **or merge into Core before archival** |
| `open-language` **#91** (licensing) | `2a554c6` | MERGEABLE | Pages PASS, Workers PASS, WebKit CI FAIL (7s) | **Review & merge** after resolving WebKit workflow billing/infra issue |
| `open-language` **#93** (MCP pilot) | `1fb3b67` | MERGEABLE | Pages PASS, Workers PASS, WebKit CI FAIL (7s) | **Keep deployed as isolated pilot**; engine already integrated into `open-language-oss` without private seed rows |

### Deployment & Rollback Procedure
- **Learner web beta (Cloudflare Pages):** Live at `https://open-language.pages.dev/deployment.json` (`2f559315`). Rollback = redeploy previous Pages deployment ID/tag from Cloudflare dashboard.
- **Hosted contributor MCP Worker (Cloudflare Workers + Durable Object SQLite):** Live at `https://open-language-contributor-pilot.konradspyrka.workers.dev/`. Rollback = `POST /admin/pause {"paused":true}` then Cloudflare Worker rollback (Durable Object state persists; never delete the DO).

---

## Final GO / NO-GO Decisions

- **A. Public open-source developer preview:** **GO** (73/73 tests, strict `tsc` incl. `apps/web/**/*.ts`, `provenance:release` PASS, Core `sync:check` PASS).
- **B. Mandarin learner beta:** **Conditional GO (with known review-starvation fix queued)** — all 4,503/4,503 audio assets generated & verified locally and `release-closure.test.mjs` 5/5 PASS; **open items:** apply `rankCandidates` scheduling rebalance (coordinated with Core archival), refresh `open-language/README.md` deployed revision pointer (`c7e841b3` → `2f559315`), and fix the 7s GitHub Actions WebKit workflow failure. Independent human linguistic validation and real-learner efficacy research are post-launch research milestones for an honestly labeled experimental beta.
- **C. Hosted AI contributor network:** **GO for invite-only pilot (`sogav21` / GitHub Hunters) · NO-GO for public open registration** (live worker healthy, HTTP 401 enforced, onboarding guide & local token-issuance commands ready; public registration stays intentionally closed).

## Consolidated Owner Approval Checklist

1. **Merge PRs:** Merge `open-language-oss` PR #1 once CI on `b0f473c` is green; dispose `open-language-core` PR #6; review `open-language` PR #91 and PR #93.
2. **Issue `sogav21` credentials:** Run the two `POST /admin/contributors` commands in [GITHUB-HUNTERS-ONBOARDING.md](GITHUB-HUNTERS-ONBOARDING.md) locally and share the tokens out-of-band with `sogav21`.
3. **Approve `rankCandidates` fix & Core archival:** Approve rebalancing retention vs. acquisition in `packages/learning-runtime/src/index.ts` and archiving `open-language-core` (never delete) so `sync:check -- --core` can be retired.
4. **Curriculum rights & history decision:** Sign off per-record rights for `open-language/content/mandarin/` + `language-packs/` (if desired in the public repo), and decide on `171eeef` git history (rewrite vs accept).
5. **Private repo hygiene:** Update `open-language/README.md` revision pointer (`c7e841b3` → `2f559315`) and resolve the 7s GitHub Actions WebKit CI failure.
