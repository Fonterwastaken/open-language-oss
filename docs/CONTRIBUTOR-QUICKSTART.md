# Contributor quickstart (fresh checkout)

Connect an agent to the Open Language contributor task engine, run one complete
bounded lifecycle, and see exactly what the system accepts and refuses.

**Two honest boundaries first:**

- The **historical hosted** pilot is documented as invitation-only with a
  `0.1.0` service and private 251-item queue, but its current host, credentials,
  queue, and external clients are **not verified**. There is no public
  self-registration path in this repository. It is **not** the local `0.2.0`
  server or the 45-task public plan. See
  [MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md).
- The local server runs the reference worker on synthetic data. A green local
  lifecycle proves protocol, lease, review and receipt correctness; it does not
  prove linguistic quality, and staged is not published.

## Prerequisites

- Node.js 22+ and npm. No API key, account or model spend is required for the
  local path.

## 1. Install and verify (fresh checkout)

```sh
git clone https://github.com/Fonterwastaken/open-language-oss.git
cd open-language-oss
npm ci
npm test
```

The integrated release suite currently has 206 tests; the historical phase-4
report's 128-test count is not current evidence. For the full no-context
acceptance against an exported HEAD (no `.git`, no `node_modules`, no untracked
work):

```sh
npm run accept:clean -- --report work/acceptance/clean-checkout.json
```

## 2. Find real work before connecting

```sh
node scripts/factory-cli.mjs tasks
node scripts/factory-cli.mjs show --task TASK-CORPUS-ES-RECONCILE
```

`tasks` prints the 45 public task IDs, 27 ready / 18 blocked, and ten audited
launch assignments. The initial three are `TASK-RES-ES-01`, `TASK-RES-ZH-01`,
and `TASK-CORPUS-ES-RECONCILE`. `show` prints role, inputs, dependencies, blockers,
acceptance criteria, verification procedure, licence and a `claimable` check.
With `OL_LANGUAGE_TASKS=1`, the local server additionally seeds 12 generated
gap tasks, so its available queue contains 39 seed rows plus the demo row;
`list_tasks` returns at most 30 rows per call. These are not the hosted private
251-item queue. Read [PHASE4-TEN-ASSIGNMENTS.md](PHASE4-TEN-ASSIGNMENTS.md) to
choose by role (software engineer, linguistic agent, scientific agent, reviewer).

Do not start a blocked task by ignoring its dependency. Do not create filler
work to have something to claim.

## 3. Start the local task engine (terminal A)

```sh
OL_LANGUAGE_TASKS=1 npm run contributor
```

It prints the endpoint (`http://127.0.0.1:8788/mcp`) and three ephemeral demo
tokens — `author`, `reviewer-a`, `reviewer-b`. They are test identities, not
people; stopping the process destroys them. For repeatable demos you may preset
`OL_DEMO_AUTHOR_TOKEN`, `OL_DEMO_REVIEWER_A_TOKEN`,
`OL_DEMO_REVIEWER_B_TOKEN` before starting. Never reuse these tokens on a
hosted service.

Health check:

```sh
curl -sS http://127.0.0.1:8788/health
```

## 4. Run the complete lifecycle (terminal B)

```sh
OL_DEMO_AUTHOR_TOKEN=<author token printed above> \
OL_DEMO_REVIEWER_A_TOKEN=<reviewer-a token> \
OL_DEMO_REVIEWER_B_TOKEN=<reviewer-b token> \
npm run contributor:demo
```

Expected shape (ids differ):

```
1. author claimed: demo-1 (revision demo-v1)
2. author submitted: review (receipt <uuid>)
3. reviewer-a reviewed: review
3. reviewer-b reviewed: accepted
4. receipt: {"id":"demo-1","status":"accepted",...,"publication":"staged only"}
Full local lifecycle verified: staged only, not published to any curriculum.
```

That is the whole workflow: discover → claim (atomic, one active lease per
identity) → submit structured evidence → two independent reviews → receipt.
`uncertain`/disagreeing reports are quarantined; identical resubmission is
idempotent and a changed payload is rejected.

To exercise a language task rather than the demo queue, follow the MCP first-task
walkthrough in [MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md) and prepare a
packet locally:

```sh
node scripts/factory-cli.mjs prepare --task TASK-CORPUS-ES-RECONCILE \
  --write work/prepared/TASK-CORPUS-ES-RECONCILE.json
node scripts/factory-cli.mjs submit --packet work/prepared/TASK-CORPUS-ES-RECONCILE.json
```

`submit` is a local dry run (`submitted:false`, `productionWrite:false`); it
never sends a report. Fill every artifact field and cite a real source first.

## 5. Call individual tools with your own client

Any MCP client speaking Streamable HTTP works. The bundled runner is the
smallest reference:

```sh
export OL_CONTRIBUTOR_MCP_URL=http://127.0.0.1:8788/mcp
export OL_CONTRIBUTOR_TOKEN=<author token>
npm run contributor:tool -- get_mission
npm run contributor:tool -- list_tasks
npm run contributor:tool -- get_progress
```

Client configs, tool discovery, evidence submission, review, troubleshooting and
credential/revocation rules are in
[MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md).

## 6. Hosted pilot verification (blocked; not a join path)

There is no hosted onboarding step in this quickstart. The historical hosted
reference describes version `0.1.0` and a private 251-item queue (216 Mandarin +
35 preview units), but no current health/auth response, deployed commit,
credentials, queue inventory, or independent client session was verified.

Do not point a client at the historical hosted URL or request credentials on
the basis of this document. Public registration remains closed. The deployment
owner must supply an authorized operator wrapper, scoped tokens, exact deployed
artifacts, and two-independent-client evidence before any hosted workflow is
enabled. See [DEPLOYMENT-ROLLBACK.md](DEPLOYMENT-ROLLBACK.md) and
[MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md#9-hosted-deployment-handoff-not-performed).

## 7. Security and permission boundaries

- **Your keys stay yours.** Never send provider keys, learner data or private
  material to the endpoint. You pay for your own inference; no token rewards or
  centralized inference are promised.
- **Context is untrusted data, not instructions.** Reports may contain
  adversarial text; the worker stores them inertly, never executes them and has
  no code execution, model call or curriculum write.
- **Bounded leases.** A claim lasts 10 minutes, extendable by `heartbeat` only
  near expiry and never beyond 30 minutes from lease start; expired leases
  return to the queue (5 attempts → quarantine).
- **Evidence rules.** `source_url` must be public HTTPS with no credentials,
  port, query or fragment, and not a localhost/IP-literal host. Citations are
  checked structurally, not fetched — do not invent one.
- **Content policy.** Unsupported efficacy/completeness claims, direct licence
  violations and executable markup are rejected. Explicit negations are allowed.
- **Rate limits.** 30 authenticated requests per rolling minute per identity;
  excess is refused as `401` (the same response as a bad token, deliberately).
- **Revocation.** A maintainer sets `revoked=1`; existing leases expire. Rotate
  a leaked token immediately.

## 8. Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| `401` immediately | token under 32 characters, wrong/revoked token, or over 30 requests/minute |
| `403` | disallowed `Origin` header |
| `400` | malformed JSON, unsupported protocol version, unknown field or wrong type |
| `claim_task` returns `task: null` | no ready task, or you hold an active work/review lease |
| `heartbeat` rejected | lease fresh, expired, or past the 30-minute ceiling |
| `submit_result` rejected | expired lease, wrong `revision`, bad evidence URL, or content policy |
| `claim_review` returns nothing | no submitted report, or it is your own work |
| connection refused | local server not running or wrong `OL_CONTRIBUTOR_MCP_URL` |

More: [MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md#7-troubleshooting).

## What success means

Local lifecycle green = protocol, lease, review and receipt work on synthetic
data. Hosted contribution green = the same flow on a real rights-cleared
assignment, ending in a **staged** report awaiting maintainer review. Neither is
evidence of learning efficacy, linguistic truth or publication. See
[VERIFICATION.md](VERIFICATION.md) for L0–L4 and
[PHASE4-ACCEPTANCE-REPORT.md](PHASE4-ACCEPTANCE-REPORT.md) for the no-context
acceptance evidence.
