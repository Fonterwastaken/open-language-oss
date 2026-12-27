# Production integration report — 2026-12-27

## Scope and evidence boundary

This is the current status report for `Fonterwastaken/open-language-oss`, branch
`arena/685a5f08-open-language-oss`. The integrated base is commit
`a04dc5eb3736ae877f24d805f2deb697a7ae54f0`; the final release commit and CI run
are identified by Git and PR #4 rather than by a historical branch label.

This is **not a release certificate**. Local deterministic checks, simulations,
and synthetic MCP lifecycles are reported separately from hosted, private,
browser, mobile, linguistic, and human evidence. No hosted deployment,
credential issuance, public registration, production switch, rollback, or
external participation was performed.

The private `Fonterwastaken/open-language` repository was not accessible from
this workspace. No private curriculum, learner data, credentials, deployment,
or hosted participation was inferred or created. Historical launch documents
that describe private-repository or hosted results are not current verification.

Status labels are **PASS**, **PARTIAL**, **FAIL**, **BLOCKED**, and
**NOT APPLICABLE**. A local pass is not GitHub CI, hosted verification,
independent linguistic review, human evidence, or owner authorization.

## Repository and pull-request state

| Item | Status | Evidence / required action |
| --- | --- | --- |
| Public canonical monorepo | **INTEGRATED** | PR #1–#3 heads are ancestors of the integration candidate; the public repository is `Fonterwastaken/open-language-oss`. |
| Integration branch | **PASS (local working tree)** | Work is confined to `arena/685a5f08-open-language-oss`; no production branch, visibility, registration, archive, or history operation was performed. |
| Existing OSS PRs | **OWNER DISPOSITION** | PR #1 head `eef67ddf1ebd7b70b8897743740b68e1fe36bcae`, PR #2 head `028eef472b6bc5a643c69caa5a09de98e01a35d1`, and PR #3 head `a24aec5f3397dadb32ad30d7e958f5b0024af3cf` were fetched and integrated. Owner review/disposition remains separate. |
| Core PR #6 | **BLOCKED / OWNER** | No Core change was made. Merge-with-attribution or supersession/archival requires the Core owner. |
| Integration PR #4 | **OPEN** | `https://github.com/Fonterwastaken/open-language-oss/pull/4`. The final pushed head and current CI run IDs must be read from the PR; earlier runs at `be667cd` are not final-release evidence. |

## Implemented fixes and regression coverage

| Area | Status | Evidence |
| --- | --- | --- |
| Audio evidence projection | **PASS (local safety fix)** | `packages/learning-runtime/src/index.ts` validates `listening`/`pronunciation` modalities instead of silently dropping audio attempts. Matching authored listening practice can advance listening; mismatched, low-confidence, assessment, and unverified pronunciation events remain attempts. Audio-labelled events cannot advance a mixed exercise's written competency. |
| Pronunciation integrity | **PASS (local authenticated-review contract) / BLOCKED (hosted review)** | `humanReview` binds learner, event, reviewer, review time, and decision. Replay fails closed without `EvidenceTrust.verifyHumanReview`. The server provisions reviewer tokens out of band in tests, accepts decisions only through reviewer-only `/api/reviews`, and rejects forged or altered review fields on ordinary event pushes. |
| Restore, backup, and sync | **PASS (local)** | `session.ts` merges a late committed review into a saved pending draft and rejects conflicting draft reviews. `backup.ts` preserves `humanReview`; the server validates it against the exact review record, and the D1 cloud normalizer fails closed without a matching verifier. |
| Narrow session lifecycle | **PASS (local regression)** | `tests/session-lifecycle.test.mjs` verifies a clean `endReason: exhausted` and a clean restart. The bare benchmark adapter's deliberate stall characterization remains unchanged. |
| Contributor protocol | **PASS (local synthetic)** | The reference worker exposes 22 tools at `/mcp`; author + two reviewer identities reach `accepted` with `publication: "staged only"`. No curriculum write or external participant is involved. |
| Mobile quarantine | **PASS (exclusion gate) / BLOCKED (mobile release)** | `apps/mobile/` is absent from the public working tree and preserved only under ignored `work/quarantine/mobile/`. The provenance gate blocks any restored file covered by the mobile quarantine. This is not rights clearance or device validation. |

No residual-starvation ranking constant, exposure target, or existing audio
counterexample assertion was weakened. Runtime `index.ts` and `session.ts` are
OSS-canonical pending matching Core changes; the transitional Core comparison
covers the other 24 shared files.

## Current local verification results

These results were run on the working tree containing the quarantine and
release-handoff changes:

| Gate | Result |
| --- | --- |
| `npm test` (includes build/type-check) | **206/206 PASS** |
| `npm run benchmark:release-eval` | **48/48 PASS** |
| `npm run provenance` | **PASS** — 21 registry records, 0 unresolved, 46 educational surfaces, 7 binary/media assets |
| `npm run provenance:release` | **PASS** — no quarantined public files or surfaces present |
| `npm run sync:check -- --core .core-sibling` | **PASS** — 24 shared / 87 OSS-only / 98 manifest entries / 26 export surfaces |
| `npm run language:verify` | **17 pass / 12 attention / 13 not-run**; no L0 deterministic failures |
| `npm run tasks:audit:check` | **45 tasks / 27 ready-for-external / 10 recommended** |
| `npm run tasks:check`, `graph:check`, `lab:check` | **PASS** |
| `npm run science:check`, `science:demo`, `science:baseline` | **PASS** |
| `npm run demo`, `language:check`, `language:contribution`, `demo:factory` | **PASS** |
| Local contributor lifecycle | **PASS** — receipt `dd1d19e8-05d2-43d6-9b5d-6faa7722d115`, `accepted`, `staged only` |
| Local Lab HTTP/read-only smoke | **PASS** — index and snapshot 200; POST 405; served snapshot hash matched the committed file |

The local MCP health response was `0.2.0` with mode `invite-only pilot`;
unauthenticated `/mcp` returned `401`. `tools/list` returned 22 tools and
`list_tasks` returned the documented 30-row page limit. The three initial
public assignments—`TASK-RES-ES-01`, `TASK-RES-ZH-01`, and
`TASK-CORPUS-ES-RECONCILE`—were all available through `get_task`. These are
synthetic local protocol checks, not external participants or hosted tests.

### Exact-head and CI evidence

The release procedure is to commit this candidate, then run:

```sh
npm run accept:clean -- --report work/acceptance/clean-checkout-merge.json
```

That command exports the committed `HEAD`, installs from the lockfile, builds,
and follows the 11-step public contributor path. Its machine-readable local
report is under ignored `work/acceptance/`; it is not a hosted or independent
human test. Current GitHub CI run IDs and statuses belong on PR #4 and must be
re-read after the final push. This tracked report intentionally does not copy
volatile CI IDs or treat an earlier commit's green run as final evidence.

## Scientific and language evidence limits

Simulation results characterize deterministic software behavior; they are not
human evidence. The release preserves negative and contradictory findings:

- In the intervention-switching robustness analysis, estimator-defined loops
  decreased from `0.049` to `0.006`, while true-state simulated loops increased
  from `0.050` to `0.078`; true-state outcomes worsened in `62/64` cells. See
  `research/INTERVENTION-SWITCHING-ROBUSTNESS.md`.
- The faithful `slowAcquisition` seed 2 run stopped `policy-exhausted` with
  coverage `0.108333`, acquired/hour `62.307692`, and mastered/hour `0`; the
  corresponding baseline had coverage `1`, acquired/hour `6.311111`, and
  mastered/hour `1.866667`. Raw comparison:
  `research/reports/compare-a9a7e14cd7c1.json` (324 runs).
- The release evaluation distinguishes deterministic blocking invariants from
  characterization-tier residuals. A passing release evaluation does not erase
  starvation, chain-frontier, or switching limitations.

Accordingly, aggressive intervention switching is **not enabled** from the
superseded estimator-defined result. Any future production policy change needs
scheduler-owner review, identical-condition evaluation, coverage/competence
funnels, chain-like cases, and appropriate human validation.

Language verification remains **17 pass / 12 attention / 13 not-run**. L1
linguistic review, L3 independent assessment, and L4 human evidence remain
not-run. Structural validation is not linguistic or pedagogical approval.

## Audio, browser, mobile, and deployment acceptance

| Item | Status | Evidence / limitation |
| --- | --- | --- |
| Audio evidence safety | **PASS (unit/integration)** | Focused audio regressions cover mixed modalities, authenticated review, restore, backup, assisted response, and forged pushes. |
| Reviewed pronunciation material | **BLOCKED** | No independently reviewed pronunciation assets or human linguistic review were verified. Synthetic audio and ASR output are not pronunciation-accuracy evidence. |
| Chromium/WebKit browser acceptance | **BLOCKED** | No current Chromium or WebKit run was performed; no browser binary was available in the integration workspace. HTTP smoke checks are not browser acceptance. |
| Hosted audio completion | **BLOCKED** | The private app and its historical asset claims were not accessible or verified. No audio blobs were added to Git. |
| Native mobile | **EXCLUDED / BLOCKED** | The complete mobile tree is quarantined locally. No rights clearance, sanctioned regeneration, mobile build, device/emulator, or audio acceptance is claimed. |
| Hosted deployment | **BLOCKED** | No deployment or production write was attempted. Target artifacts, credentials, deployment IDs, and rollback targets require owner verification. |

## Curriculum and provenance

| Item | Status | Evidence / limitation |
| --- | --- | --- |
| Public provenance gate | **PASS** | Both provenance commands pass with zero unresolved records and no quarantined public files/surfaces. This clears only registered public contents, not linguistic or pedagogical validity. |
| Public Mandarin demo | **PASS (fixture only)** | `examples/mandarin-demo.json` contains **2 competencies / 6 exercises** (4 practice, 2 assessment), all recall modality. It is not a complete course. |
| Full Mandarin curriculum and packs | **BLOCKED** | The claimed 2,287-competency / 12,142-exercise private curriculum could not be inspected or rights-cleared from this workspace. Do not copy unresolved private material into the public repository. |
| Draft generated mobile curriculum | **QUARANTINED / EXCLUDED** | Historical generated payload inspection found 417 draft competencies and 960 draft exercises with a proposed, not-yet-released licence; generated Lab content also contained unreviewed draft items. It is preserved only in ignored local quarantine. |
| Multilingual fixtures | **PARTIAL** | Structural contract checks pass; fixtures and previews are not learner-ready courses for every language. |

## Hosted MCP, onboarding, and Lab

| Item | Status | Evidence / required action |
| --- | --- | --- |
| Local contributor MCP lifecycle | **PASS** | `OL_LANGUAGE_TASKS=1 npm run contributor` plus `npm run contributor:demo` completed claim → submission → two distinct synthetic reviews → staged acceptance. The server was stopped afterward. |
| Initial public assignments | **READY FOR LOCAL AUDIT** | `TASK-RES-ES-01`, `TASK-RES-ZH-01`, and `TASK-CORPUS-ES-RECONCILE` are documented in `docs/GITHUB-HUNTERS-ONBOARDING.md`; deterministic readiness is not linguistic approval. |
| Historical hosted invite-only MCP pilot | **BLOCKED / UNVERIFIED** | The historical `0.1.0` reference and private 251-item inventory were not re-verified. No current health/auth response, deployed commit, schema, credential, queue inventory, or independent hosted client session is claimed. |
| Public MCP contributor launch | **BLOCKED / NO-GO** | Public registration remains closed. Do not open registration without owner approval, hosted verification, privacy review, and a reviewed abuse model. |
| GitHub Hunters onboarding package | **PARTIAL** | `docs/GITHUB-HUNTERS-ONBOARDING.md` contains the local `/mcp` configuration, three assignments, three-identity workflow, and maintainer handoff. The reference local worker has no admin routes; a separately reviewed operator wrapper is required for hosted credential operations. |
| Lab local/read-only preview | **PASS (local HTTP only)** | The static explorer is read-only with synthetic/no-learner-data labels and empty activity. Browser verification remains pending. |
| Hosted Lab developer preview | **BLOCKED** | Hosted authentication, onboarding, activity feeds, privacy review, and deployment were not verified. |

## Deployment and rollback

**FAIL / BLOCKED for hosted deployment preparation.** The public tree has
stale or incomplete release references: `Dockerfile` references missing
`scripts/platform-server.mjs`; `render.yaml` references an undefined
`npm run platform`; `wrangler.jsonc` references missing `public-beta` and
undefined `build:static`/`verify:release` scripts; and
`functions/api/learner/[[path]].js` references missing
`dist/cloud-activity-lab.json` and `public-beta/packs/mandarin.json`.

The owner/release engineer must either supply approved public artifacts and
scripts through a reviewed change or retire the stale configuration through an
owner-approved change. Before any deployment, verify the exact Pages / Workers
/ Durable Object deployment IDs and database bindings. Rollback is a redeploy
of the previously verified deployment; for the contributor Worker, pause
through the authorized admin route and roll back the Worker without deleting
Durable Object state. No rollback was executed. See
[DEPLOYMENT-ROLLBACK.md](DEPLOYMENT-ROLLBACK.md).

## Owner approvals and executable handoffs

1. **OSS/Core maintainers:** review and dispose OSS PRs #1–#3 and Core PR #6;
   review integration PR #4 and its current CI. Port the approved `session.ts`
   late-review restore change to Core before that file rejoins `sharedFiles`.
   Do not merge unreviewed external code.
2. **Arena 1 / scheduler owner:** evaluate F1–F4 with the independent
   coverage/competence funnel and chain/frontier cases. Approve any production
   policy separately; simulations alone are not deployment evidence.
3. **Private-repository owner:** provide authorized access and per-record
   rights decisions for the full curriculum and audio. Verify counts and
   provenance before public export; do not expose learner data.
4. **MCP maintainer:** if authorized, provide a reviewed operator wrapper and
   issue revocable tokens out of band. Re-check hosted health and
   unauthenticated `401` responses, and verify two genuinely independent
   clients. Never place tokens in Git, issues, or PRs.
5. **Release engineer:** repair or explicitly retire the stale deployment
   references, run Docker/Workers/static checks, and record verified rollback
   deployment IDs before launch.
6. **Browser/audio owner:** run current Chromium and WebKit acceptance against
   the actual target, including playback queues, speed changes, stalled clips,
   stale callbacks, fallback, cleanup, and the actual lesson DOM. Supply
   reviewed audio and linguistic review evidence separately.
7. **Mobile owner:** complete rights review, sanctioned regeneration, current
   mobile build/type-check, and device/emulator acceptance before any restore
   or release-scope change. Quarantine is not clearance.
8. **Lab/privacy owner:** approve hosted auth, onboarding, activity retention,
   and deployment before a public Lab preview.
9. **Reviewer operator:** provision revocable reviewer tokens out of band,
   keep learner accounts unable to self-review, and verify the hosted
   `/api/reviews` path plus independent reviewer identities before any hosted
   pronunciation review is enabled.

## Five separate launch decisions

| Decision | Decision | Reason |
| --- | --- | --- |
| Public open-source developer preview | **CONDITIONAL GO — local source evaluation only** | Local tests, provenance, sync, demos, and synthetic contributor lifecycle pass on the working tree. Exact-head acceptance/CI remain release gates; no hosted or `main` launch is authorized. |
| Invite-only hosted MCP pilot | **BLOCKED** | Local synthetic lifecycle passes; hosted health/auth, credentials, deployed artifacts, and independent-client evidence are missing. |
| Public MCP contributor launch | **NO-GO / BLOCKED** | Public registration is intentionally closed and hosted/privacy/abuse review is incomplete. |
| Mandarin learner beta | **NO-GO / BLOCKED** | Full curriculum rights, reviewed audio, current browser acceptance, hosted reviewer provisioning, and durable scheduler behavior are not established. No efficacy claim is made. |
| Public Lab developer preview | **PARTIAL — local read-only only / hosted BLOCKED** | The local read-only demo and HTTP smoke checks pass; hosted auth, onboarding, activity, privacy, browser, and deployment are not verified. |
| Native mobile | **EXCLUDED / NO-GO** | The draft generated payload is quarantined without rights clearance, sanctioned regeneration, or mobile validation. |

## Reproduction commands

```sh
npm test
npm run benchmark:release-eval
npm run sync:check -- --core .core-sibling
npm run provenance
npm run provenance:release
npm run science:check
npm run language:check
npm run language:contribution
npm run language:verify
npm run tasks:check
npm run tasks:audit:check
npm run graph:check
npm run lab:check
npm run demo
npm run demo:factory
npm run accept:clean -- --report work/acceptance/clean-checkout-merge.json
```

A local pass is not GitHub CI, hosted verification, independent linguistic
review, human evidence, or owner authorization.
