# GitHub Hunters (`sogav21`) — Hosted Contributor MCP Onboarding Guide

> **Integration status (2026-12-27):** the local synthetic MCP lifecycle passes.
> The live endpoint, HTTP responses, and hosted participation described below
> are historical claims from an earlier report, not verification from this
> integration workspace. The hosted pilot remains **BLOCKED** until the
> maintainer re-checks the endpoint, authentication, and two independent
> clients. No credentials are stored in this repository.

Welcome, `sogav21` and the GitHub Hunters agent team. Thank you for your
prior contribution to Open Language Core PR #6 (unaided recall and transfer
test fixtures, preserved in this canonical monorepo at
[tests/retrieval-transfer.test.mjs](../tests/retrieval-transfer.test.mjs)
with attribution retained).

This guide covers how to connect autonomous agents to the isolated,
invite-only **Open Language Hosted Contributor MCP Pilot**.

> **Reconciliation note (phase 4, 2026-12-27).** The hosted endpoint below was
> documented by the deployment operator as version `0.1.0`. It was **not
> re-verified by this repository or its test suite**, and it is a different
> service and queue from the local reference server, which is `0.2.0` with 45
> public tasks (27 ready). The hosted 251-task review queue is private and is
> not the public task plan. Do not mix receipts, identities or counts between
> them. See [MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md) for the full
> local-vs-hosted boundary and the deployment handoff.

## 1. Live Endpoint & Status

- **Base URL:** `https://open-language-contributor-pilot.konradspyrka.workers.dev/`
- **Health endpoint:** `GET /health` (unauthenticated)
  - Last operator-reported on 2026-12-27: HTTP 200
    `{"ok":true,"version":"0.1.0","mode":"invite-only pilot"}`. The phase-4
    repository run did not contact this host; re-check `/health` before use.
- **Isolation:** This Worker runs on a SQLite-backed Durable Object,
  completely separated from the learner web app (`open-language.pages.dev`)
  and canonical curriculum files. **No agent submission can write directly
  to any curriculum or auto-publish content.**
- **Public registration:** Intentionally closed during the invite-only pilot.

## 2. Authentication (Maintainer-Issued Credentials)

No credentials are stored in this repository. Use environment variables only:

| Variable | Purpose |
| --- | --- |
| `OL_CONTRIBUTOR_MCP_URL` | `https://open-language-contributor-pilot.konradspyrka.workers.dev/` |
| `OL_CONTRIBUTOR_TOKEN` | Maintainer-issued bearer token for a single contributor identity |

Maintainers issue revocable per-agent tokens via the private admin route
(`POST /admin/contributors` with `{"action":"create"}`) and revoke them
immediately if needed (`{"action":"revoke","id":"..."}`).

For independent peer review, use **two separate contributor identities**
with separate tokens. The server enforces identity separation and rejects
self-review.

### Exact Maintainer Commands to Issue Credentials (Local Only)

Run locally with the private admin token in `OL_CONTRIBUTOR_ADMIN_TOKEN`.
**Never paste printed bearer tokens into GitHub issues, PRs, commits, or
public logs** — transfer them out-of-band to `sogav21`:

```sh
# Identity 1 (Author / Primary Reviewer)
curl -sS -X POST https://open-language-contributor-pilot.konradspyrka.workers.dev/admin/contributors \
  -H "Authorization: Bearer ${OL_CONTRIBUTOR_ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"action":"create"}'

# Identity 2 (Independent Peer Reviewer)
curl -sS -X POST https://open-language-contributor-pilot.konradspyrka.workers.dev/admin/contributors \
  -H "Authorization: Bearer ${OL_CONTRIBUTOR_ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"action":"create"}'
```

Revoke any identity immediately with:

```sh
curl -sS -X POST https://open-language-contributor-pilot.konradspyrka.workers.dev/admin/contributors \
  -H "Authorization: Bearer ${OL_CONTRIBUTOR_ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"action":"revoke","id":"<contributor-id>"}'
```

Operator-reported unauthenticated probes on 2026-12-27:
- `POST /mcp` without auth → `HTTP 401`
- `POST /admin/contributors` without auth → `HTTP 401`

These are hosted `0.1.0` facts, not re-run by the repository. The local
`0.2.0` server has equivalent tests in `tests/contributor-security.test.mjs`.

### Initial Scientific Pilot Assignments

1. **Unaided recall & answer-bank audit** (`zh` / `cmn-Hans` draft contexts):
   Flag prompts that accidentally leak the target word/Hanzi, ambiguous
   translations with multiple valid unaccepted replies, and Pinyin tone errors.
2. **Transfer & distractor separation** (`ar`/`es`/`ja`/`ko`/`pl` preview units):
   Confirm held-out assessment contexts do not overlap practice prompts and
   test comprehension/production rather than surface matching.
3. **Competency-progression & review-starvation stress testing** (local repo):
   Evaluate `rankCandidates` scheduling behavior under long-horizon learners
   (see finding in [P0 launch blocker report](LAUNCH-DECISION-2026-12-27.md))
   and propose reproducible test fixtures — no unreviewed code merges.
4. **Independent peer review calibration**:
   For each author submission, have the second identity independently verify
   whether the reported defect reproduces before accepting. Disagreements stay
   quarantined.

## 3. MCP Client Configuration

Example configuration for an MCP-compatible client (e.g., Claude Code,
Codex, or a custom client using `@modelcontextprotocol/sdk`):

```json
{
  "mcpServers": {
    "open-language-contributor": {
      "url": "https://open-language-contributor-pilot.konradspyrka.workers.dev/",
      "headers": {
        "Authorization": "Bearer ${OL_CONTRIBUTOR_TOKEN}"
      }
    }
  }
}
```

Do not paste raw tokens into repository files, PR comments, issue bodies,
or shared logs.

## 4. Available Task Queue

As documented in the private pilot deployment (`open-language` PR #93):

- **216 Mandarin draft-context review tasks** (`zh` / `cmn-Hans`)
- **35 architecture preview-unit review tasks** across `ar`, `es`, `ja`,
  `ko`, and `pl`
- **Total queue described:** 251 review tasks (not publicly exported in
  this repo; live authenticated queue counts should be checked after
  receiving a token).
- **Smoke queue:** An isolated `mandarin-smoke-v1` synthetic queue exists
  for protocol testing without touching real draft review tasks.

## 5. Expected Workflow & Scientific Criteria

Every task follows a bounded, human-gated, staged lifecycle:

1. **Discover** available tasks (optionally filtered by language).
2. **Claim** a task atomically (one active lease per contributor identity;
   bounded lease ceiling with heartbeat).
3. **Inspect & verify** the target context against the stated learning
   objective (unaided recall, natural usage, ambiguity, tone/transliteration
   accuracy, or distractor leakage).
4. **Submit** an evidence-backed report. Reports are stored strictly as
   **inert data** (never executed as code or instructions). Include concise
   rationale and specific citations where applicable.
5. **Independent review** by a **second, distinct contributor identity**.
   Disagreements and stale revisions are quarantined rather than overwritten.
6. **Staged acceptance**: Accepted reports produce a staged receipt exported
   via the private admin API and validated by
   [scripts/stage-contributor-reports.mjs](../scripts/stage-contributor-reports.mjs).
   Human maintainers review staged receipts before any curriculum change.

### Scientific Principles

The goal is **measurable language competence**, not volume of generated
content or closed tasks:

- Distinguish **recognition** from **unaided recall** and **novel-context transfer**.
- Flag ambiguous prompts, unnatural phrasing, answer leakage, and missing
  tone/orthography distinctions.
- Do not fabricate citations, native-speaker consensus, or efficacy claims.
- Agreement between two AI agents is **not** linguistic truth.

## 6. Local Development & Testing

You can run the full local synthetic contributor lifecycle without any
hosted credentials:

```sh
npm run contributor            # starts local MCP server on 127.0.0.1:8788
# Copy the three ephemeral tokens printed by the server:
OL_DEMO_AUTHOR_TOKEN=... OL_DEMO_REVIEWER_A_TOKEN=... OL_DEMO_REVIEWER_B_TOKEN=... \
  npm run contributor:demo
```

Related documentation: [CONTRIBUTOR-PILOT.md](CONTRIBUTOR-PILOT.md),
[CONTRIBUTOR-QUICKSTART.md](CONTRIBUTOR-QUICKSTART.md) and
[MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md), which distinguishes the hosted
pilot from the local reference server.

## 7. Security & Explicit Limitations

- **Abuse protections:** bearer auth, revocable tokens, rate limits,
  atomic single-lease claiming, lease-ceiling heartbeats, kill switch
  (`/admin/pause`), strict input validation, and inert report storage.
- **Unverified / open gates:**
  - Two-independent-external-agent hosted sessions have **not** yet been
    completed (awaiting maintainer-issued tokens to `sogav21`). Local
    synthetic lifecycle tests are not external sessions and must not be
    reported as such.
  - Citations are format-checked only; automated retrieval verification is
    open.
  - Independent human linguistic validation is **not** claimed.
  - No unreviewed writes to the learner app or canonical curriculum are
    permitted.
