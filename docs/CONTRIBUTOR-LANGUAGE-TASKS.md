# Contributor language tasks and MCP integration

The existing contributor app is the only protocol. Phase 2 extends its
read-only surface and generates task contracts from recorded language gaps. It
does **not** create a second server, a second workflow or a public registration
path.

## Task contract

A `ContributorTask` has:

- stable ID (`TASK-PROGRAM-NNN`), program ID, language and kind;
- objective, dependencies, capabilities and inputs;
- expected output and acceptance criteria;
- evidence and provenance requirements;
- verification procedure and risk level;
- status and optional assignment/lease;
- reviewer requirements (two, independent);
- attribution, roadmap milestone, context and limitations;
- provenance.

Validation rejects missing fields, duplicate IDs, unknown dependencies, cycles,
invalid transitions, accepted tasks without independent review, and tasks
without limitations. `transitionTask` enforces:

```
proposed → approved | rejected | blocked
approved → available | blocked
available → leased | blocked
leased → review | available | blocked
review → accepted | rejected | blocked
blocked → approved | rejected
accepted/rejected → terminal
```

Acceptance requires at least two reviewers and `independent: true`. The worker
additionally enforces distinct reviewer identities, leases, no self-review,
immutability of submissions/reviews and staged-only acceptance.

## Gap-driven generation

`generateTasksFromGaps` sorts gaps and emits a bounded chain. Examples:

| Gap | Chain |
| --- | --- |
| construction/competency unmapped | linguistic verification → competency mapping → assessment authoring → independent review |
| unrealized concept / sense mapping | semantic mapping → graph modeling → independent review |
| missing pronunciation | pronunciation review → independent review |
| unverified external ID | identifier verification → independent review |
| coverage/evidence gap | reproducible corpus analysis → independent review |

Task IDs are stable for the same program and sorted gaps. There is no task if
there is no gap, no automatic production write and no hidden answer key in the
context. Context is public fixture metadata with `untrusted` and
`not_a_release` markers.

The generated registry is `languages/task-contracts.json`
(`npm run language:tasks -- --write languages/task-contracts.json`).

## Existing and new MCP tools

The existing eleven tools remain:

`get_mission`, `get_progress`, `list_tasks`, `claim_task`, `get_context`,
`heartbeat`, `submit_result`, `release_task`, `claim_review`, `submit_review`,
`get_receipt`.

Read-only language tools added to the same server:

| Tool | Returns | Writes? |
| --- | --- | --- |
| `get_project_context` | mission, protocol note, catalog availability, programs summary, gaps count, verification levels | no |
| `list_programs` | program ID/title/language/status/quality/gaps/competencies/objectives/assessments | no |
| `list_gaps` | gap ID/kind/severity/description/nodes/capability | no |
| `get_task` | public task metadata; no lease, submission or private context | no |
| `get_program_progress` | aggregate status counts filtered by program ID | no |
| `propose_task` | proposal with `created: false`, `requires_maintainer_approval: true` | no |
| `get_lab_snapshot` | read-only Lab snapshot supplied by the host, if configured | no |

The host supplies `LANGUAGE_CATALOG`; the hosted worker does not read repository
files. If no catalog is configured, tools return `available: false` rather than
inventing programs or gaps. `propose_task` requires a real catalog gap and a
matching program language.

## End-to-end demo

`npm run language:contribution` runs the existing worker in-process against a
synthetic generated task:

```
gap → task → list_tasks → get_task → claim_task → get_context →
submit_result → two independent claim_review/submit_review cycles →
accepted (staged only) → get_receipt / get_program_progress
```

It prints a JSON trace with `synthetic: true`, the gap and program IDs, review
statuses, final status and boundaries. It does not claim external agent
participation, real linguistic review or a curriculum change. The demo uses
`https://example.org/open-language/synthetic-fixture` as the public evidence
URL, which is a fixture URL, not a fabricated citation to a real source.

The local server (`npm run contributor`) loads the same catalog when built. Set
`OL_LANGUAGE_TASKS=1` to seed generated tasks as available work for manual
inspection. Any future hosted contribution requires separate owner
authorization and verification; none is enabled or verified here.

## Security and boundaries

- Scoped credentials, hashed bearer tokens, rate limits and revocation.
- Leases with expiry and a hard ceiling; five attempts → quarantine.
- Public HTTPS evidence URLs only; no credentials, ports, query, fragment,
  localhost or IP literals.
- No private learner data, production DB, model keys or file-system access in
  the hosted worker.
- Task context and reports are untrusted data, never instructions.
- Two distinct identities must agree; self-review is impossible.
- Duplicate/stale reviews are rejected; submissions are immutable.
- No public registration, deployment or unreviewed production write.
- Accepted means **staged report**, not published curriculum.

## Current limitations

- Generated tasks are proposals; no external completion is claimed by the local
  demos.
- The Spanish demo's synthetic reports do not validate its linguistics.
- Reviewer identity is operational, not proof of distinct humans/models.
- There is no automated merge into a curriculum.
- Hosted catalog injection is not deployed or verified in this branch.

---

## Phase 3: operational task plan

`languages/tasks.json` is generated from the program registry, committed graph
expansion batches and the rights-cleared corpus derivation. It is not a
dashboard backlog: every task must have evidence, output, capabilities,
dependencies and blockers.

Regenerate/check:

```sh
npm run tasks:plan    # write languages/tasks.json
npm run tasks:check   # verify it is current
node scripts/factory-cli.mjs tasks
```

Task IDs are stable:

| Prefix | Source |
| --- | --- |
| `TASK-RES-<LANG>-<NN>` | research requirement |
| `TASK-ASSIGN-<LANG>-<NN>` | program next assignment |
| `TASK-CORPUS-<LANG>-RECONCILE` | graph/corpus mismatch |
| `TASK-EXP-<LANG>-<KIND>` | graph-expansion candidate group |

Each task carries:

- `status`: `ready`, `blocked` or `complete`;
- `dependencies` and `blockedBy` (a ready task cannot list a blocker);
- `role` (`software-engineer`, `linguistic-agent`, `scientific-agent` or
  `reviewer`), bounded `inputs`, `acceptanceCriteria`, `verificationProcedure`,
  `license` and `valueStatement`;
- `evidenceNeeded`, `expectedOutput`, `capabilities`, `provenanceRequirement`;
- `priority`: score 0–100, band `P0`/`P1`/`P2`, seven 0–5 factors and a
  one-line rationale. The factors are learner value, scientific importance,
  dependency centrality, available evidence quality, readiness, verification
  feasibility and effort (inverted).

Research tasks are ready when the question is open/in-progress. Assignments that
depend on an unanswered `RES-*` task are blocked. The Spanish corpus
reconciliation task is ready because its derivation and commit are public.
No task is assigned to a person by the plan.

Phase 4 audits all 45 tasks against eight criteria and selects ten launch
assignments across the four roles. Blocked work is not promoted:

```sh
npm run tasks:audit:check
node scripts/factory-cli.mjs show --task TASK-CORPUS-ES-RECONCILE
```

See [TASK-AUDIT.md](TASK-AUDIT.md) and
[PHASE4-TEN-ASSIGNMENTS.md](PHASE4-TEN-ASSIGNMENTS.md).

## Phase 3 contribution demo

`npm run demo:factory` starts from a **genuine** detected gap: the committed UD
Spanish-GSD derivation cannot match the graph forms `gracias` and `por favor` to
its lemma table. It builds a reconciliation artifact, hashes it, runs the MCP
`validate_submission` dry run (no write), claims `TASK-CORPUS-ES-RECONCILE`,
submits, obtains two **local synthetic** reviews, stages the report and records
attribution.

The output is labelled `synthetic: true`, `localOnly: true`,
`externalContributors: 0`. The artifact is written under gitignored `work/`; the
committed summary is `languages/demos/contribution-demo.json`. No external
person, learner or production write is fabricated or implied.

## Onboarding

Use [MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md) and
[MCP-ONBOARDING.md](MCP-ONBOARDING.md) for exact tools, client setup, examples,
troubleshooting and stop conditions. Use [VERIFICATION.md](VERIFICATION.md) for
what a review can and cannot establish.
