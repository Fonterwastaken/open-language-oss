# Open Language Lab — public research contract

The Lab is a read-only developer preview for inspecting the research program.
It is separate from the learner app and must never expose learner records,
private contributor identities, leases or unreviewed production data.

## Data contract

The phase-3 exporter (`scripts/export-lab.mjs`) writes a `schemaVersion: 2`
snapshot:

```json
{
  "schemaVersion": 2,
  "dataVersion": "2026-12-27.factory.1",
  "readOnly": true,
  "synthetic": true,
  "noLearnerData": true,
  "generatedFrom": ["languages/programs.json", "..."],
  "entryPoints": {
    "human": [{"label": "...", "href": "../../docs/..."}],
    "agent": {"protocol": "MCP", "localEndpoint": "http://127.0.0.1:8788/mcp", "tools": [], "onboardingPrompt": "..."}
  },
  "summary": {"programs": 6, "tasks": 45, "readyTasks": 27, "blockedTasks": 18, "recommendedTasks": 10},
  "recommendedTasks": [],
  "programs": [],
  "gaps": [],
  "tasks": {"total": 0, "byStatus": {}, "byKind": {}, "top": []},
  "corpora": [],
  "verification": {"level": "L0", "summary": {}, "checks": []},
  "activity": [],
  "limitations": []
}
```

- `programs` come from `programReadiness` and the registry: status, quality
  status, role, nine-area coverage with recorded statuses, L0–L4 verification,
  readiness blockers, task counts, next assignments, source count and
  limitations.
- `gaps` are **unreviewed expansion candidates** plus corpus/blocked-task
  findings. They are not claims that a language is deficient.
- `tasks.top` shows priority band, score, role, dependencies and blockers.
  Scores are heuristics, not measured value. There is no ranking of people.
- `recommendedTasks` is the audited ten-assignment launch set with role, inputs,
  acceptance criteria, verification procedure and licence. It is a proposal, not
  an assignment to a person and not evidence that work started.
- `corpora` include synthetic counts and the rights-cleared UD Spanish-GSD
  derivation with licence, commit, sample size and claim boundary.
- `verification` exposes every check with its level and evidence kind
  (`deterministic`, `linguistic-judgment`, `human-evidence`) and the honest
  blockers.
- `activity` is always an explicit list in this snapshot. Empty is shown as
  empty, never as a fabricated count or trend.
- `entryPoints` gives humans useful documentation links and gives agents the
  existing MCP endpoint, start command, tool list and minimal onboarding prompt.

## Static preview

[`apps/lab-explorer/index.html`](../apps/lab-explorer/index.html) reads
[`apps/lab-explorer/snapshot.json`](../apps/lab-explorer/snapshot.json). It shows:

- a read-only/synthetic/no-learner-data boundary notice;
- human and agent entry points, including the MCP onboarding prompt;
- six program cards with coverage and readiness;
- ten audited launch assignments with roles, inputs and copyable inspect commands;
- operational task counts and the highest-priority tasks with roles;
- candidate gaps sorted by severity;
- corpus/evidence provenance and licences;
- the full verification check table with statuses;
- an explicit empty activity state;
- limitations.

It is static and unauthenticated for local inspection. Serve the directory over
HTTP; opening `index.html` from `file://` may block the snapshot fetch. The
layout is responsive down to phone width; wide tables scroll inside their own
container and the onboarding prompt/inspect commands have copy buttons. Do not
deploy it without authorization.

Generate and verify:

```sh
npm run lab:export
npm run lab:check
npm run lab:serve     # read-only local preview, http://127.0.0.1:4173
```

or through the Factory CLI:

```sh
node scripts/factory-cli.mjs lab --check
```

The committed snapshot is repository data. There is no live database, real-time
update, account, registration, submission feed or contributor leaderboard in
this branch.

## Machine-readable MCP access

The existing contributor MCP server exposes the same snapshot through
`get_lab_snapshot` when the host supplies `LANGUAGE_CATALOG`. It also exposes
`get_program`, `get_task_dependencies`, `get_evidence` and the dry-run
`validate_submission` tool. If no catalog is supplied, tools return
`available: false`; they never synthesize a snapshot.

## Human and agent navigation

The preview is useful without an account:

- **Human:** read the factory contract, program registry, corpus rights and
  verification limits, then inspect tasks and gaps.
- **Agent:** start the MCP server locally with `OL_LANGUAGE_TASKS=1`, use the
  onboarding prompt, and follow dependency/evidence/validation steps. The
  browser preview never calls the MCP endpoint from the client.

## What the Lab must not do

- expose private learner data, contributor tokens or lease/submission internals;
- present synthetic activity as real;
- rank programs by an opaque composite score or rank contributors at all;
- turn coverage into mastery or frequency into difficulty;
- allow writes, claims or reviews from the public read-only view;
- claim deployment, independent verification or efficacy without records.

## Related documents

- [MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md) — launch configs and walkthrough.
- [MCP-ONBOARDING.md](MCP-ONBOARDING.md) — agent entry point.
- [PHASE4-TEN-ASSIGNMENTS.md](PHASE4-TEN-ASSIGNMENTS.md) — the ten assignments shown.
- [LANGUAGE-PROGRAMS.md](LANGUAGE-PROGRAMS.md) — program data shown in the Lab.
- [VERIFICATION.md](VERIFICATION.md) — verification data shown in the Lab.
- [CORPUS-INTELLIGENCE.md](CORPUS-INTELLIGENCE.md) — corpus data shown in the Lab.
