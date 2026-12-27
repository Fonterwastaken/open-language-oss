# ADR 0002 — Reuse the existing contributor MCP protocol and lifecycle

Status: accepted (2026-12-27)

## Context

The repository already has a contributor app with MCP tools, leases, two-review
staging, rate limits, quarantine, evidence-URL rules and tests. Phase 2 needs
gap-driven language tasks and read-only program/gap discovery. Creating a
second server or task lifecycle would fragment credentials, review rules and
audit trails.

## Decision

Extend `apps/contributor/worker.mjs` with read-only tools:
`get_project_context`, `list_programs`, `list_gaps`, `get_task`,
`get_program_progress`, `propose_task`, `get_lab_snapshot`. Keep the existing
eleven tools, task table, lease rules, review rules and staged-only acceptance.
Generate task seeds and context from `packages/language-intelligence`; the host
may inject a read-only `LANGUAGE_CATALOG`. Do not create a second protocol, a
public registration route or an automatic curriculum writer.

`propose_task` returns `created: false` and requires maintainer approval. No
unreviewed task or production write is created from the read-only surface.

## Consequences

- One contributor identity, rate limit and audit trail.
- Hosted and local surfaces share code; local runs remain synthetic.
- Generated tasks still depend on a maintainer approving them before they enter
  the queue.
- The hosted catalog binding is not deployed in this branch; absent catalog is
  reported as unavailable rather than invented.

## Rejected alternatives

- A separate “language contributor” server: duplicate credentials and reviews.
- Direct task creation from a gap: bypasses maintainer approval and review.
- Public proposal endpoint: expands the attack surface and violates the
  invitation-only boundary.
