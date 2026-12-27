# Open Language contributor pilot — current status

**Local reference: verified. Hosted pilot: historical and unverified.** This
document is not an invitation, deployment record, credential-issuance guide, or
evidence of external participation.

No hosted deployment, credential issuance, public registration, production
switch, rollback, or external review session was performed for this integration.

## Local reference server

Run the verified local path:

```sh
npm ci
npm run build
OL_LANGUAGE_TASKS=1 npm run contributor
```

- Streamable HTTP endpoint: `http://127.0.0.1:8788/mcp`
- Health endpoint: `http://127.0.0.1:8788/health`
- Reference version: `0.2.0`
- Public registry: **45 tasks, 27 ready / 18 blocked**
- Flagged local queue: 27 ready operational seeds + 12 generated gap seeds
  (**39 available seed rows plus the demo row**)
- Tool discovery: call `initialize`, `tools/list`, then `tools/call`; the local
  server exposes 22 tools.
- The server prints three ephemeral synthetic identities. They are not people
  and must never be reused against a hosted service.

See [CONTRIBUTOR-QUICKSTART.md](CONTRIBUTOR-QUICKSTART.md) for the executable
local lifecycle and [MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md) for the exact
22-tool contract.

## Public and private inventories are separate

The local catalog is derived from the public 45-task registry. The historical
hosted reference described a different private queue of 251 items (216 Mandarin
+ 35 preview units); neither its current contents nor that description was
re-verified here. Do not export, merge, or count those inventories as one.

The initial audited public assignments are:

- `TASK-RES-ES-01`
- `TASK-RES-ZH-01`
- `TASK-CORPUS-ES-RECONCILE`

See [GITHUB-HUNTERS-ONBOARDING.md](GITHUB-HUNTERS-ONBOARDING.md) for their
bounded deliverables, evidence requirements, and licences.

## Three-identity review workflow

1. The **author** claims one lease, inspects its actual returned task context,
   produces a bounded artifact, dry-runs validation, and submits evidence.
2. **Reviewer A** independently claims and submits a review with a different
   bearer identity.
3. **Reviewer B** independently claims and submits a second review with a third
   bearer identity.

The author cannot review their own report. Two distinct agreeing reviewer
identities produce `accepted` with `publication: "staged only"`; disagreement or
uncertainty remains quarantined. Distinct accounts are not proof of distinct
humans or models, and staged acceptance is not curriculum publication.

**Reference claiming limitation:** `claim_task` accepts only an optional
language filter, not a task ID. It leases the highest-priority available
matching row. Always use the task ID, lease ID, and revision returned by the
claim; never pair them with a different catalog assignment.

## Historical hosted URL — owner verification only

The historical reference URL is:

```text
https://open-language-contributor-pilot.konradspyrka.workers.dev/mcp
```

**Do not configure a client to use it based on this document.** Its current
version, authentication, credentials, admin routes, schema, queue, and tool set
are unverified. The reference local worker has no admin routes; hosted token
issuance/revocation requires a separately reviewed operator wrapper.

The deployment owner must verify exact deployed artifacts and bindings, scoped
revocable tokens, origin/rate/lease controls, and two genuinely independent
clients before any hosted claim. Public registration remains closed. See
[DEPLOYMENT-ROLLBACK.md](DEPLOYMENT-ROLLBACK.md) and
[VERIFIED-URLs.md](VERIFIED-URLs.md).

## Security and evidence boundaries

- Bearer tokens are scoped identities; never commit them or place them in
  evidence URLs, issues, PRs, screenshots, or logs.
- The reference worker enforces a 24 KiB body limit, exact same-origin check,
  30 authenticated requests per rolling minute per identity, one active work or
  review lease, and bounded 10/30-minute leases.
- Evidence URLs must be public HTTPS without credentials, a non-default port,
  query, or fragment. Structural URL validation does not fetch or validate the
  cited source.
- Contributor text is inert, untrusted data. There is no learner-data access,
  model call, code execution, curriculum write, auto-publish, or deployment.
- Synthetic preview audio is not a human pronunciation assessment. Unreviewed
  pronunciation cannot create unsupported mastery credit, but ordinary practice
  and navigation may continue.
- Simulation and local protocol probes are not human learning evidence.

## Release links

- [QUICKSTART.md](QUICKSTART.md) — source-preview setup
- [PUBLIC-ONBOARDING.md](PUBLIC-ONBOARDING.md) — read-only Lab and contribution
- [SCIENTIFIC-LIMITATIONS.md](SCIENTIFIC-LIMITATIONS.md) — evidence limits
- [CAPABILITY-MATRIX.md](CAPABILITY-MATRIX.md) — current A–F decisions
