# Production integration report — 2026-12-27

## Scope and evidence boundary

This is a status report for `Fonterwastaken/open-language-oss`, branch
`arena/685a5f08-open-language-oss`, based on integration commit `7952703`.
It is not a release certificate. Local deterministic checks, simulations,
and synthetic MCP lifecycles are reported separately from hosted, private,
browser, linguistic, and human evidence.

The private `Fonterwastaken/open-language` repository was not accessible from
this workspace. No private curriculum, learner data, credentials, deployment,
or hosted participation was inferred or created. Historical launch documents
that describe private-repository or hosted results are not accepted as current
verification without the owner supplying reproducible evidence.

Status labels are **PASS**, **PARTIAL**, **FAIL**, **BLOCKED**, and
**NOT APPLICABLE**.

## Repository and pull-request state

| Item | Status | Evidence / required action |
| --- | --- | --- |
| Public canonical monorepo | **PARTIAL** | The integration branch contains the foundation, benchmark, and language-intelligence work through `7952703`; the public repository is `Fonterwastaken/open-language-oss`. Existing PRs #1, #2, and #3 remain open, so their public merge/owner disposition is still required. |
| Integration branch | **PASS (local)** | Work is confined to `arena/685a5f08-open-language-oss`; no production branch, visibility, registration, archive, or history operation was performed. |
| Existing OSS PRs | **BLOCKED** | #1 and #2 have historical failed checks; #3 has a historical passing check. These are not checks for the new integration commit. Review and merge only after the new PR is green. |
| Core PR #6 | **BLOCKED** | Owner/Core-maintainer disposition is still required: merge with attribution or close as superseded by the OSS-native retrieval/transfer tests. No Core change was made. |
| Integration PR | **OPEN / CI PASS** | PR #4, `https://github.com/Fonterwastaken/open-language-oss/pull/4`, from this integration branch. Pull-request run `52165027561` and push run `52165023811` both passed; mergeable, but still requires owner review. |

## Implemented fixes and regression coverage

| Area | Status | Evidence |
| --- | --- | --- |
| Audio evidence projection | **PASS (safety fix)** | `packages/learning-runtime/src/index.ts` now validates `listening`/`pronunciation` modalities instead of silently dropping every audio attempt. Matching authored listening practice choices can advance listening. Mismatched, low-confidence, assessment, and pronunciation events remain unverified attempts; they do not create mastery or a confirmed failure. Audio-labelled events cannot advance a mixed exercise's written competency. |
| Pronunciation integrity | **PASS (guard) / BLOCKED (review path)** | A client-supplied review label cannot manufacture pronunciation mastery. Trusted pronunciation review must remain in the separately validated lab workflow; that trusted lab-to-scheduler path is not integrated. |
| Sync boundary | **PASS (local)** | The OSS server API accepts the runtime's `responseForm` field. `tests/audio-evidence.test.mjs` verifies replay, backup, mixed-modality isolation, self-attestation resistance, and an in-memory sync API push. |
| Narrow session lifecycle | **PASS (Journey)** | `tests/session-lifecycle.test.mjs` verifies that the production Journey finishes an exhausted narrow session with `endReason: exhausted`, does not invent a fallback, and can start a clean session. The bare benchmark adapter's deliberate stall characterization remains unchanged. |
| Documentation | **PASS** | `research/METHODOLOGY.md`, `research/README.md`, and the benchmark adapter comments now distinguish the historical audio skip from the current safety guard and from audio launch acceptance. |

No residual-starvation ranking constant, exposure target, drift guard, or
existing counterexample assertion was changed to obtain a green result.

## Scheduler regression and independent benchmark evidence

### Current deterministic checks

- `npm test`: **148/148 PASS** (local, final runtime).
- `npm run sync:check -- --core .core-sibling`: **PASS**; 25 shared files
  compared against a read-only Core checkout, with EOF-whitespace
  normalization only.
- `npm run provenance` and `npm run provenance:release`: **PASS**; 19 records,
  36 educational surfaces, 7 tracked binary/media assets, 0 unresolved and 0
  prohibited records.
- `npm run science:check`, `npm run language:check`,
  `npm run language:contribution`, `npm run lab:demo`, and `npm run demo`:
  **PASS** locally. The contributor lifecycle reached staged acceptance with
  two distinct synthetic reviewer identities; it did not publish curriculum.

### Independent simulation evidence

`npm run benchmark:learning` completed with curriculum size 2287, seed
20261227, perfect profile, seed 1, 30-day horizon, and 5000-attempt cap:
coverage **1.0**, acquired/hour **82.332**. The generated artifact is
`research/reports/learning-d9d8eb80f619.json` (ignored generated output, not
a claim about the private curriculum).

`npm run benchmark:compare` completed **324 runs** across six policies,
18 profiles, and three seeds. The generated artifact is
`research/reports/compare-a9a7e14cd7c1.json`; regenerate with the command
above. Key current results:

| Policy | Median coverage | Median acquired/hour | Median mastered/hour | Stalls / exhausted runs |
| --- | ---: | ---: | ---: | ---: |
| Independent evidence baseline | 1.000 | 8.200 | 4.111 | 0 / 0 |
| Production-faithful scheduler | 1.000 | 5.467 | 1.800 | 1 / 1 |

The faithful scheduler had one `policy-exhausted` run:
`slowAcquisition`, seed 2, coverage **0.108333**, acquired/hour
**62.307692**, mastered/hour **0**. The corresponding baseline run had
coverage **1.0**, acquired/hour **6.311111**, and mastered/hour
**1.866667**. Faithful micro-dose coverage was **0.6375 / 0.679167 /
0.608333** across seeds 1–3, versus baseline coverage **1.0** in all three.
These are simulation results, not human efficacy evidence.

**Scheduler durability: FAIL / unresolved.** The residual starvation,
failure-loop, and narrow-frontier findings in `research/RESIDUAL-STARVATION.md`
and `research/FINDINGS-FOR-PRODUCTION.md` remain relevant. Arena 1 owns the
experimental policy evaluation; no simulated winner was deployed. Production
scheduler changes require scheduler-owner review, the coverage/competence
funnel, chain-like cases, and appropriate human validation. The new Journey
session-end test does not prove durable learning.

## Audio and browser acceptance

| Item | Status | Evidence / limitation |
| --- | --- | --- |
| Audio evidence safety | **PASS (unit/integration)** | Six audio regression tests pass, including mixed-modality and sync-boundary cases. |
| Reviewed pronunciation material | **BLOCKED** | No independently reviewed pronunciation assets or trusted lab-to-scheduler review path were verified. Synthetic audio and ASR output are not pronunciation-accuracy evidence. |
| Chromium/WebKit browser acceptance | **BLOCKED** | No current Chromium or WebKit run was performed in this workspace. Historical audio queue, stale-callback, and lesson-geometry claims require a fresh run against the actual hosted DOM and assets. |
| Hosted audio completion | **BLOCKED** | The private app and its 4,503-asset claim were not accessible or verified here. No audio blobs were added to Git. |

## Curriculum and provenance

| Item | Status | Evidence / limitation |
| --- | --- | --- |
| Public provenance gate | **PASS** | Both provenance commands pass with zero unresolved/prohibited records. This clears only the registered public contents, not linguistic or pedagogical validity. |
| Public Mandarin demo | **PASS (fixture only)** | `examples/mandarin-demo.json` contains **2 competencies / 6 exercises** (4 practice, 2 assessment), all recall modality. It is not a complete course. |
| Full Mandarin curriculum and packs | **BLOCKED** | The claimed 2,287-competency / 12,142-exercise private curriculum could not be inspected or rights-cleared from this workspace. Do not copy unresolved private material into the public repository. |
| Multilingual fixtures | **PARTIAL** | Structural contract checks pass; fixtures and previews are not learner-ready courses for every language. |

## Hosted MCP, onboarding, and Lab

| Item | Status | Evidence / required action |
| --- | --- | --- |
| Local contributor MCP lifecycle | **PASS** | `npm run contributor:demo` completed claim → submission → two independent synthetic reviews → staged acceptance. No production curriculum write occurred. |
| Hosted invite-only MCP pilot | **BLOCKED** | No current hosted health/auth response or two-independent-client verification was performed. Maintainer-issued credentials and an independent second client are required. |
| Public MCP contributor launch | **BLOCKED / NO-GO** | Public registration remains closed. Do not open registration without owner approval, hosted verification, privacy review, and a reviewed abuse model. |
| GitHub Hunters onboarding package | **PARTIAL** | `docs/GITHUB-HUNTERS-ONBOARDING.md` contains the local configuration and maintainer handoff. Its historical live-endpoint claims must be re-verified; no credentials are stored here. |
| Lab local/read-only preview | **PASS (local)** | `npm run lab:demo` passes and the static explorer is read-only with synthetic/no-learner-data labels. |
| Hosted Lab developer preview | **BLOCKED** | Hosted authentication, onboarding, activity feeds, privacy review, and deployment were not verified. |

## Deployment and rollback

**FAIL / BLOCKED for hosted deployment preparation.** The public tree has
stale or incomplete release references: `Dockerfile` references missing
`scripts/platform-server.mjs`; `wrangler.jsonc` references missing
`public-beta` and undefined `build:static`/`verify:release` scripts;
`functions/api/learner/[[path]].js` references missing
`dist/cloud-activity-lab.json` and `public-beta/packs/mandarin.json`.
No deployment or production write was attempted.

The owner/release engineer must either supply approved public artifacts and
scripts through a reviewed change or retire the stale configuration through
an owner-approved change. Before any deployment, verify the exact Pages /
Workers / Durable Object deployment IDs and database bindings. Rollback is a
redeploy of the previously verified deployment; for the contributor Worker,
pause through the authorized admin route and roll back the Worker without
deleting Durable Object state. No rollback was executed.

## Owner approvals and executable handoffs

1. **OSS/Core maintainers:** review and dispose OSS PRs #1–#3 and Core PR #6;
   review this integration PR and its CI. Do not merge unreviewed external
   code.
2. **Arena 1 / scheduler owner:** evaluate F1–F4 with the independent
   coverage/competence funnel and chain/frontier cases. Approve any production
   policy separately; simulations alone are not deployment evidence.
3. **Private-repository owner:** provide authorized access and per-record
   rights decisions for the full curriculum and audio. Verify counts and
   provenance before public export; do not expose learner data.
4. **MCP maintainer:** issue revocable tokens out-of-band, re-check hosted
   health and unauthenticated 401 responses, and verify two genuinely
   independent clients. Never place tokens in Git, issues, or PRs.
5. **Release engineer:** repair or explicitly retire the stale deployment
   references, run Docker/Workers/static checks, and record verified rollback
   deployment IDs before launch.
6. **Browser/audio owner:** run current Chromium and WebKit acceptance against
   the hosted app, including playback queues, speed changes, stalled clips,
   stale callbacks, fallback, and the actual lesson DOM. Supply reviewed audio
   and linguistic review evidence separately.
7. **Lab/privacy owner:** approve hosted auth, onboarding, activity retention,
   and deployment before a public Lab preview.

## Five separate launch decisions

| Decision | Decision | Reason |
| --- | --- | --- |
| Public open-source developer launch | **PARTIAL — source preview only** | Local tests, provenance, sync, demos, and synthetic contributor lifecycle pass. Hosted preview/deployment is not ready, and residual scheduler findings must remain prominent. This is not a production learner launch. |
| Invite-only hosted MCP pilot | **BLOCKED** | Local synthetic lifecycle passes; hosted health/auth and independent-client evidence plus maintainer credentials are missing. |
| Public MCP contributor launch | **NO-GO / BLOCKED** | Public registration is intentionally closed and hosted/privacy/abuse review is incomplete. |
| Mandarin learner beta | **NO-GO / BLOCKED** | Full curriculum rights, reviewed audio, current browser acceptance, trusted pronunciation path, and durable scheduler behavior are not established. No efficacy claim is made. |
| Public Lab developer preview | **PARTIAL — local read-only only / hosted BLOCKED** | The synthetic read-only Lab demo passes; hosted auth, onboarding, activity, privacy, and deployment are not verified. |

## Reproduction commands

```sh
npm test
npm run sync:check -- --core .core-sibling
npm run provenance
npm run provenance:release
npm run science:check
npm run language:check
npm run language:contribution
npm run lab:demo
npm run demo
npm run benchmark:learning
npm run benchmark:compare
```

A local pass is not GitHub CI, hosted verification, independent linguistic
review, human evidence, or owner authorization.
