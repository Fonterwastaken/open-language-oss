# Phase 4 / contributor integration handoff

**Status: integrated into the public source-preview candidate; not a hosted
launch.** Earlier phase-4 branch names, commit IDs, and test counts are
historical. The actual contributor/Language Factory/Lab PR #3 head was
`a24aec5f3397dadb32ad30d7e958f5b0024af3cf`; it is an ancestor of the integration
candidate. Use [STATUS.md](../STATUS.md) and
[PRODUCTION-INTEGRATION-2026-12-27.md](PRODUCTION-INTEGRATION-2026-12-27.md) for
current evidence.

No merge into `main`, hosted deployment, credential issuance, public
registration, production switch, external participation, or rollback is
authorized by this handoff.

## 1. What is integrated

- Dependency-aware operational task registry: **45 tasks, 27 ready / 18
  blocked**, with roles, inputs, acceptance criteria, verification procedures,
  licences, dependencies, and blockers.
- Task audit with ten launch assignments. The initial three selected for public
  onboarding are `TASK-RES-ES-01`, `TASK-RES-ZH-01`, and
  `TASK-CORPUS-ES-RECONCILE`.
- Contributor content policy and read-only language catalog evidence.
- Reference MCP `/mcp` server with 22 tools and synthetic local identities.
- Clean exported-`HEAD` acceptance and adversarial protocol tests.
- Read-only Lab snapshot with six programs, empty activity, and no
  leaderboard or fabricated participant counts.

See [GITHUB-HUNTERS-ONBOARDING.md](GITHUB-HUNTERS-ONBOARDING.md) for the initial
assignments and [MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md) for the exact
protocol. These materials do not add a second protocol or architecture layer.

## 2. Public, local, and hosted boundaries

| Surface | Version / inventory | Current evidence |
| --- | --- | --- |
| Local reference MCP | `0.2.0`; public 45-task registry; optional 12 generated gap seeds | Local health/auth/lifecycle verified with synthetic identities. |
| Historical hosted pilot | Historical `0.1.0`; historical private 251-item inventory | **Unverified:** no current host, schema, credential, queue, or independent-client evidence. |
| Local read-only Lab | Six public programs; empty activity | Local HTTP/read-only smoke checks passed; browser acceptance remains pending. |
| Hosted Lab / learner beta | Historical private reference | **Blocked:** no current deployment, browser, privacy, or owner verification. |
| Native mobile | Draft generated payload | **Excluded/quarantined:** no rights clearance, regeneration, or device validation. |

Do not combine these counts, versions, credentials, or identities. In
particular, the private 251-item inventory is not the public 45-task plan.

## 3. Protocol boundaries to preserve

- Streamable HTTP at `/mcp`; call `initialize`, `tools/list`, and `tools/call`.
- The workflow requires an **author plus two distinct reviewer identities**.
- `claim_task` accepts only an optional language filter, not a task ID. Use the
  exact task/lease/revision returned by the claim; never substitute another
  catalog assignment.
- Two agreeing reviewer identities produce `accepted` with
  `publication: "staged only"`; disagreement or uncertainty is quarantined.
- Accepted work is not auto-merged, auto-published, or written to a curriculum.
- The reference local worker has no admin routes. Hosted token issuance and
  revocation require a separately reviewed operator wrapper.

## 4. Verification on the exact candidate

```sh
npm ci
npm test
npm run benchmark:release-eval
npm run tasks:audit:check
npm run language:verify
npm run graph:check
npm run lab:check
npm run provenance
npm run provenance:release
npm run accept:clean
```

Also run science, demo, contributor-lifecycle, and sync gates listed in
[STATUS.md](../STATUS.md#evidence-commands). Record exact commit and CI run IDs
on PR #4. A previous green run does not certify later edits.

## 5. Merge and deployment gates

Before any merge into `main`, the owner must review the final diff, exact-head
CI, clean-checkout acceptance, provenance/mobile exclusion, attribution, and
scientific limitations. No such owner merge authorization is recorded here.

Before any hosted launch, separately require:

- exact target artifacts, deployment IDs, schema/catalog versions, and queue
  counts;
- explicit deployment and credential permissions;
- reviewed operator controls, scoped revocable tokens, origin/body/rate/lease
  limits, kill switch, retention/deletion, and audit policy;
- health, unauthenticated `401`, disallowed-origin `403`, revocation, lease
  expiry, and the complete author + two-reviewer lifecycle;
- two genuinely independent clients, not two identities in one harness;
- privacy/security review and verified rollback without deleting Durable
  Object or learner state; and
- current browser/audio/mobile acceptance for the relevant target.

## 6. Known blockers

- Hosted deployment, credentials, independent clients, and external
  participation are unverified.
- No L1 independent linguistic sign-off, L3 independent assessment, or L4 human
  learner evidence is claimed.
- Chromium/WebKit and mobile acceptance remain pending; no browser binary was
  available in the integration workspace.
- Deployment references still name missing artifacts; see
  [DEPLOYMENT-ROLLBACK.md](DEPLOYMENT-ROLLBACK.md).
- The mobile payload remains quarantined and is not cleared by provenance
  passes.
- Simulation is not human evidence. Aggressive intervention switching remains
  prohibited, and unverified pronunciation cannot create mastery credit.

Related: [MCP-ONBOARDING.md](MCP-ONBOARDING.md),
[PHASE4-ACCEPTANCE-REPORT.md](PHASE4-ACCEPTANCE-REPORT.md),
[PHASE4-ADVERSARIAL-REPORT.md](PHASE4-ADVERSARIAL-REPORT.md),
[PHASE4-TEN-ASSIGNMENTS.md](PHASE4-TEN-ASSIGNMENTS.md), and
[CAPABILITY-MATRIX.md](CAPABILITY-MATRIX.md).
