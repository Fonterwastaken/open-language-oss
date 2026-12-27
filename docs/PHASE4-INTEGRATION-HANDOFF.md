# Phase 4 integration handoff

Status: **review-ready branch; not merged, deployed or registered.**
This document is for the production integration agent and the independent
scientific-benchmark owner. It records exact refs, file boundaries, deployment
requirements and blockers. It does not authorize any of them.

## 1. Branch and commits

| Item | Value |
| --- | --- |
| Repository | `Fonterwastaken/open-language-oss` |
| PR | [#3](https://github.com/Fonterwastaken/open-language-oss/pull/3) |
| Branch | `arena/92a4a908-open-language-oss` |
| Phase-3 base | `c1a6fc7` (last green commit before phase 4) |
| Phase-4 implementation | `3393215` |
| Phase-4 evidence | `95998b8` (acceptance/adversarial docs) |
| Final docs/evidence head | `062ae3c` |
| Merge state at handoff | `CLEAN`; push/PR checks green at `062ae3c` (later docs-only commits re-run the same suite) |
| Deployment | **none** |
| Public registration | **disabled** |

The branch is intentionally one linear PR. Do not rebase it onto another agent's
feature branch without checking the file boundaries in section 3. Do not create
a parallel contributor protocol or task plan.

## 2. What phase 4 changes

Phase 4 is usability and readiness; it adds no architectural layer.

| Area | Change | Compatibility |
| --- | --- | --- |
| Task contract | `languages/tasks.json` tasks gain `role`, `inputs`, `acceptanceCriteria`, `verificationProcedure`, `license`, `valueStatement`; summary gains `byRole` | Additive fields; existing consumers that read id/status/priority still work |
| Task audit | `scripts/audit-tasks.mjs`, `languages/task-audit.json`, 10 recommended assignments | New read-only artifact; no task promoted |
| Contributor policy | `apps/contributor/policy.mjs` rejects unsupported claims, licence violations and executable markup | Worker bundle must include this file; protocol unchanged |
| MCP catalog | `get_evidence` returns inputs, acceptance, verification, licence and role; seeded context carries the same | Additive response fields; no new tool |
| Clean acceptance | `scripts/accept-clean-checkout.mjs` exports HEAD, installs, runs 11 steps and an in-memory lifecycle | Test/evidence only; no production path |
| Adversarial tests | `tests/contributor-phase4.test.mjs`; 34 total contributor tests | No schema change |
| Lab | snapshot gains `recommendedTasks`, task roles/inputs; mobile/table/copy improvements | Additive schema fields; still read-only, no auth, no activity |
| Docs | `MCP-LAUNCH-PACKAGE`, `TASK-AUDIT`, `PHASE4-TEN-ASSIGNMENTS`, `PHASE4-ADVERSARIAL-REPORT`, this handoff | Documentation only |

## 3. File boundaries (do not collide)

Phase 4 touches:

```
apps/contributor/{policy.mjs,worker.mjs,catalog.mjs,index? no}
apps/lab-explorer/{index.html,snapshot.json}
languages/{tasks.json,task-audit.json}
scripts/{audit-tasks.mjs,accept-clean-checkout.mjs,factory-cli.mjs,export-lab.mjs,stage-contributor-reports.mjs}
tests/contributor-phase4.test.mjs
docs/{MCP-LAUNCH-PACKAGE,TASK-AUDIT,PHASE4-TEN-ASSIGNMENTS,PHASE4-ADVERSARIAL-REPORT,PHASE4-INTEGRATION-HANDOFF,GITHUB-HUNTERS-ONBOARDING}.md
AGENTS.md, STATUS.md, ROADMAP.md, README.md, package.json, .github/workflows/ci.yml
```

It does **not** touch:

- the learner web app, production scheduler, production runtime or deployment
  configuration for `open-language.pages.dev`;
- `science/`, `packages/learning-science/` or the independent scientific
  benchmark's fixtures/results;
- `deploy/contributor/` (legacy hosted worker) — the hosted `0.1.0` deployment
  remains a separate operator-owned artifact until explicitly upgraded;
- credentials, admin tokens, secrets or production data.

`apps/contributor/worker.mjs` is the local reference worker. Hosting it is a
new deployment decision, not a file copy. The production integration agent must
decide whether to promote this worker to the hosted pilot and must keep its
queue/version labels honest.

## 4. Dependencies and runtime

No new npm dependency. Requires the existing Node 22+ / TypeScript build and
`node:sqlite` for the local worker tests. The worker runs as a Cloudflare-style
`fetch` handler with a D1/SQLite-compatible adapter.

Local runtime:

```sh
npm ci
npm run build
OL_LANGUAGE_TASKS=1 npm run contributor   # 0.0.0.0:8788
```

Hosted requirements (operator-owned, not performed):

1. Isolated contributor Worker + Durable Object/SQLite binding, separate from
   the learner app and curriculum storage.
2. `apps/contributor/schema.sql` migration applied; `contributors` table holds
   token hashes, not tokens.
3. Secret admin token and per-contributor creation/revocation process; public
   registration stays closed.
4. Catalog binding built from this repository's task/evidence data, or an
   explicitly labelled private queue with its own counts. Do **not** expose the
   private 251-task queue as the public 45-task plan.
5. TLS, exact origin allowlist, 24 KiB body limit, 30 requests/minute/identity,
   kill switch and audit logging.
6. Health check and an end-to-end two-identity staged lifecycle against the
   deployed host before updating any version claim.

## 5. Verification evidence expected before merge/deploy

Run from a clean checkout of the PR head:

```sh
npm ci
npm run build
npm test                       # includes 128 tests at phase 4
npm run tasks:audit:check
npm run language:verify
npm run graph:check
npm run lab:check
npm run demo:factory
npm run provenance
node scripts/accept-clean-checkout.mjs --report work/acceptance/clean-checkout.json
node --test tests/contributor*.test.mjs
```

The PR body and `STATUS.md` must record exact CI run IDs for the final head
commit. A local pass is not CI evidence, and CI is not a hosted launch.

## 6. Merge and deployment gates

Do not merge or deploy until the owner explicitly authorizes it. Before merge:

- [ ] Final head commit has green push and PR CI runs recorded.
- [ ] `git diff c1a6fc7...HEAD` contains no learner-runtime, scheduler,
  scientific-benchmark or production-deployment changes.
- [ ] `languages/task-audit.json` matches `npm run tasks:audit:check`.
- [ ] Clean-checkout acceptance passes and its report is attached.
- [ ] Contributor suite passes (34 tests).
- [ ] Hosted version/queue claims remain `0.1.0`/private until the deployment
  owner verifies the new host; do not rewrite the Hunters guide prematurely.

Before hosted launch (separate authorization):

- [ ] Production integration agent deploys worker `0.2.0` + schema to an
  isolated pilot and verifies `/health`, 401, 403, rate limit and revocation.
- [ ] Two real external contributor identities complete a staged review; this
  cannot be satisfied by local simulated identities.
- [ ] Privacy/security review covers token handling, logs, retention and
  deletion.
- [ ] Public-registration decision is explicit; default remains closed.
- [ ] Launch decision records L1/L4 limitations and no efficacy claim.

## 7. Known blockers / honest gaps

- Hosted endpoint is documented as `0.1.0`; it is not this branch's `0.2.0` and
  was not reachable from the phase-4 sandbox. Deployment is unverified.
- No external contributors, external reviewers or human learner evidence.
- No independent linguistic (L1) sign-off; no L4 human evidence.
- Content policy is pattern-based; it cannot prove a claim true or detect every
  malicious payload. Independent review and monitoring remain necessary.
- The Lab remains a static local preview, not a hosted public service.
- CI must be re-run for the final commit; a previous green run does not certify
  later edits.

## 8. Coordination request

To the production integration agent: keep the `apps/contributor` protocol and
`languages/tasks.json` contract stable, deploy only from the recorded commit,
and report back the deployed worker version, schema version, queue counts and
verification commands. To the scientific-benchmark owner: phase 4 does not
modify `science/` or benchmark fixtures; if the benchmark consumes task IDs,
the new fields are additive and the 45 IDs/statuses are unchanged (27 ready,
18 blocked).

Related: [MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md),
[PHASE4-ACCEPTANCE-REPORT.md](PHASE4-ACCEPTANCE-REPORT.md),
[PHASE4-ADVERSARIAL-REPORT.md](PHASE4-ADVERSARIAL-REPORT.md),
[STATUS.md](../STATUS.md).
