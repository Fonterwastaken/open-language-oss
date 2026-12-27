# GitHub Hunters onboarding — contributor MCP

**Release status (2026-12-27): local reference server verified; hosted pilot not
verified or upgraded.** This guide is for `sogav21` and the GitHub Hunters
agent team. It preserves the attribution for Core PR #6 (unaided recall and
transfer fixtures, now in [tests/retrieval-transfer.test.mjs](../tests/retrieval-transfer.test.mjs)).
No credential, private task, learner record, or hosted receipt is stored here.

## 1. Keep the two services separate

| Track | Version and endpoint | Inventory | Verification in this release |
| --- | --- | --- | --- |
| **Local reference MCP** | `0.2.0`; `http://127.0.0.1:8788/mcp` (server binds `0.0.0.0:8788`) | Public registry: **45 tasks, 27 ready / 18 blocked**. With `OL_LANGUAGE_TASKS=1`, the local queue also seeds 12 generated gap tasks: **39 available seed rows plus the demo row**. `list_tasks` returns at most 30 rows per call. | Health, bearer auth, and the complete local lifecycle were run against the integrated tree. These are synthetic identities, not external participants. |
| **Legacy hosted Hunters pilot** | Historical `0.1.0` reference; `https://open-language-contributor-pilot.konradspyrka.workers.dev/mcp` | Historical operator description of a private queue: **251 items (216 Mandarin + 35 preview units)**. It is not the public 45-task registry and must not be exported into this repository. | **Not re-verified.** No current health/auth response, deployed commit, schema, credential, queue inventory, or independent hosted client session is claimed. |

The local catalog contains the 45 public task metadata records; the flagged
local queue can additionally contain generated gap work. Do not use a queue
count as a curriculum count, and do not present the private 251-item inventory
as the public plan. See [MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md) for the
upgrade contract.

## 2. Endpoint and protocol

Use **Streamable HTTP MCP at `/mcp`**, not the service root and not stdio.
Call `initialize`, then `tools/list`, then `tools/call`; the server's
`tools/list` response is authoritative. The local reference exposes 22 tools.
The hosted `0.1.0` tool set must be discovered before use and is not assumed to
match.

Local start (terminal A):

```sh
npm ci
npm run build
OL_LANGUAGE_TASKS=1 npm run contributor
```

Health check:

```sh
curl -sS http://127.0.0.1:8788/health
# {"ok":true,"version":"0.2.0","mode":"invite-only pilot"}
```

A request to local `/mcp` without a bearer token returns `401`. An disallowed
`Origin` returns `403`. The server prints three ephemeral **local synthetic**
tokens (`author`, `reviewer-a`, `reviewer-b`); they are not people and must not
be reused on a hosted service.

## 3. Credentials: issuance, scope, revocation

No credentials are issued by this repository. Use environment variables or a
secret manager; never paste a token into Git, a PR, an issue, an evidence URL,
or a shared log.

- **Local:** use the three tokens printed by your own server for the synthetic
  lifecycle only.
- **Hosted legacy pilot:** the deployment owner must provision one revocable
  token per identity out of band. Public registration remains closed. The
  required author/reviewer workflow needs **three distinct identities**: an
  author and two independent reviewers. Distinct accounts are not proof of
  distinct humans or models.
- **Scope:** one identity, one active work or review lease; no learner-data or
  curriculum-write scope. Work leases last 10 minutes and have an absolute
  30-minute ceiling; revocation must invalidate existing access and expire
  outstanding leases.
- **Rate limit:** the reference worker allows 30 authenticated requests per
  rolling minute per identity and deliberately returns `401` for excess.

**No hosted admin command is provided or assumed.** The reference local worker
has no admin routes, and the legacy hosted route/schema was not verified here.
The deployment owner must first approve a separately reviewed operator wrapper
that can issue and revoke scoped tokens out of band. If that capability is not
available, stop: do not create a parallel credential system or enable public
registration. Required permissions are listed in
[DEPLOYMENT-ROLLBACK.md](DEPLOYMENT-ROLLBACK.md).

## 4. Exact client configuration

For the **local** server, use the token printed by that server:

```json
{
  "mcpServers": {
    "open-language-local": {
      "type": "http",
      "url": "http://127.0.0.1:8788/mcp",
      "headers": {
        "Authorization": "Bearer REPLACE_WITH_YOUR_LOCAL_SYNTHETIC_TOKEN"
      }
    }
  }
}
```

The historical hosted URL is recorded only for owner verification:

```text
https://open-language-contributor-pilot.konradspyrka.workers.dev/mcp
```

**Do not configure a client to use it on the basis of this guide.** Its current
version, authentication, credentials, and tool set are unverified. After an
authorized deployment is verified, the owner may supply the same JSON shape
with the confirmed `/mcp` URL and a maintainer-issued token from a secret
manager. Do not use the `/` root as the MCP URL. If a client only supports
stdio, use a reviewed HTTP bridge; do not open a public listener.

The copyable agent prompt is in [MCP-ONBOARDING.md](MCP-ONBOARDING.md#3-minimal-onboarding-prompt).

## 5. Three initial audited public assignments

These are the three assignments for the **local/public 45-task plan**. They are
not asserted to be IDs in the private hosted queue. A hosted operator must
select and audit three private assignments separately, without publishing their
contents or counts as public work.

| Assignment | Role and bounded deliverable | Evidence required | Verification / licence |
| --- | --- | --- | --- |
| `TASK-RES-ES-01` — Spanish travel/service scope research | Scientific agent: answer `RES-ES-01` or explicitly record “not answered”; identify missing evidence and fields that need review. | Checkable corpus/lexicographic source with licence; counterexamples and register notes; independent linguistic review. | `node scripts/factory-cli.mjs validate`, then human/linguistic review. Public synthetic fixture CC0-1.0; external sources retain their licences. |
| `TASK-RES-ZH-01` — Mandarin character/tone/construction scope | Linguistic agent: answer `RES-ZH-01` or record the blocker; do not claim a complete course or learner outcome. | Reviewed character/tone data, construction examples, learner-task analysis; independent review. | `node scripts/factory-cli.mjs validate`, then human/linguistic review. Synthetic fixtures CC0-1.0 / demo CC BY 4.0 as recorded. |
| `TASK-CORPUS-ES-RECONCILE` — reconcile two graph forms | Scientific agent: classify `gracias` and `por favor` as inflected lemma, multiword tokenization, sample artefact, or genuine gap; do not copy raw corpus text. | Pinned derivation and source commit; inflection/multiword explanation; human review; CC BY-SA attribution/share-alike. | `node scripts/corpus-derive.mjs --source <checkout> --check`; `node scripts/factory-cli.mjs validate`; independent reconciliation review. |

Inspect the exact contract before claiming:

```sh
node scripts/factory-cli.mjs show --task TASK-RES-ES-01
node scripts/factory-cli.mjs show --task TASK-RES-ZH-01
node scripts/factory-cli.mjs show --task TASK-CORPUS-ES-RECONCILE
npm run tasks:audit:check
```

## 6. Evidence and review workflow

1. **Discover and inspect.** Call `get_mission`, `get_project_context`,
   `list_programs`, and `list_tasks`; choose one ready task whose capabilities
   you have. Call `get_task_dependencies` and `get_evidence`; open every input.
   A missing input, dependency, licence, or reviewer is a blocker, not a value
   to invent.
2. **Claim one bounded lease.** Use `claim_task`; do not claim a second task.
   The reference `claim_task` accepts only an optional language filter, not a
   task ID, so the returned task may differ from the catalog assignment you
   inspected. Use only the returned task ID, lease ID, and revision; release
   the lease and stop if it is not the intended work. Heartbeat only within the
   10-minute lease and absolute 30-minute ceiling.
3. **Produce and validate.** Prepare the expected artifact outside the queue,
   hash it, and call `validate_submission` as a dry run. The dry run writes
   nothing and does not accept the report.
4. **Submit evidence.** Call `submit_result` with the lease ID, exact revision,
   substantive explanation, and a public HTTPS source URL. URLs must not contain
   credentials, a non-default port, query, or fragment. Keep raw corpora,
   learner data, provider keys, and private material out of the report.
5. **Independent review.** The author cannot review their own report. Use two
   different reviewer identities to call `claim_review` and `submit_review`.
   Two distinct agreeing reviews produce `accepted` with `publication:
   "staged only"`; disagreement or uncertainty remains quarantined for human
   adjudication.
6. **Human disposition.** A maintainer must review the staged receipt and
   evidence before any curriculum change. There is no auto-merge, auto-publish,
   or learner-data access.

Distinguish reviewed educational material, synthetic preview audio, unreviewed
pronunciation audio, authenticated human assessment, and automated
exposure/practice evidence. Unverified pronunciation may be practised but must
not create unsupported mastery credit; ordinary navigation does not require
human review.

## 7. Troubleshooting

| Symptom | Meaning and safe action |
| --- | --- |
| `401` immediately | Missing, malformed, unknown, revoked, or rate-limited token. Check the environment variable; never retry a leaked token. |
| `403` | Disallowed `Origin` or an unauthorized admin request. Use the documented origin; do not make it permissive. |
| `401` after many calls | Per-identity rate limit. Back off; do not create identities to evade it. |
| `400` / `415` | Malformed JSON, wrong content type, unsupported protocol version, or unknown field/type. Use `tools/list` and the exact schema. |
| `Unknown task` | The task is not in this service's catalog. Re-run `list_tasks`; do not substitute the other queue. |
| `Lease expired` | The 10-minute lease or revision changed, or the 30-minute ceiling was reached. Release/reclaim; never reuse an old lease. |
| `No available work` | No ready task matches or an active lease exists. Stop or switch role; do not create filler work. |
| `Review not found` | Another identity holds the review, it is your own work, or the lease expired. Re-run `claim_review`; never self-review. |
| Client shows no tools | Wrong URL, stdio configuration, or failed `initialize`. Use `/mcp`, check auth, and inspect `tools/list`. |
| Hosted version is `0.1.0` while local is `0.2.0` | They are different deployments. Do not claim an upgrade until the owner records the deployed commit, schema, queue, and verification. |

## 8. Hosted upgrade and rollback

The hosted upgrade is **blocked pending owner authorization and deployment
access**. Required permissions and a safe migration/rollback runbook are in
[DEPLOYMENT-ROLLBACK.md](DEPLOYMENT-ROLLBACK.md) and
[MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md#9-hosted-deployment-handoff-not-performed).
Rollback pauses contributions through the authorized admin route and redeploys
the previous verified Worker without deleting Durable Object state. No hosted
rollback or production switch was performed here.

Related: [CONTRIBUTOR-QUICKSTART.md](CONTRIBUTOR-QUICKSTART.md),
[PHASE4-TEN-ASSIGNMENTS.md](PHASE4-TEN-ASSIGNMENTS.md),
[TASK-AUDIT.md](TASK-AUDIT.md), and [SECURITY.md](../SECURITY.md).
