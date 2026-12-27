# Release notes — Open Language source preview (2026-12-27)

This document summarizes the integrated **public source preview** candidate.
It is not a hosted deployment announcement, a complete-course release, a human
learning study, or authorization to merge into `main`.

## What is new in the integrated branch

### Learning runtime and learner experience

- Canonical runtime exports preserve session evidence replay, retrieval
  memory, diagnostic hypotheses, restore, backup, and transfer behavior.
- Learner experience keeps ordinary practice and navigation available while
  preventing unreviewed pronunciation from becoming unsupported mastery credit.
- Authenticated review attestations are server-created and bound to learner,
  event, reviewer, time, and decision. Learners cannot self-review, ordinary
  push cannot forge `reviewed-human`, and validated reviews survive replay,
  restore, backup, and cloud normalization.
- Local backup/restore, diagnostic repair, and cloud activity handling now have
  deterministic regression coverage.

### Public learner, Lab, and contributor surfaces

- The read-only Lab exposes six programs, task dependencies, corpus provenance,
  candidate gaps, and verification state; activity is empty rather than
  fabricated.
- The public task registry contains **45 tasks: 27 ready and 18 blocked**, with
  12 generated gap tasks available only through the local flagged queue. The
  hosted private 251-item queue is separate and unverified.
- Initial audited public assignments are `TASK-RES-ES-01`,
  `TASK-RES-ZH-01`, and `TASK-CORPUS-ES-RECONCILE`; see
  [GITHUB-HUNTERS-ONBOARDING.md](GITHUB-HUNTERS-ONBOARDING.md).
- The local contributor MCP uses Streamable HTTP at `/mcp` and supports 22
  tools. The workflow requires the author plus two distinct reviewer
  identities; accepted work is `staged only`.
- Local health reported version `0.2.0` and unauthenticated `/mcp` returned
  `401`. The historical hosted `0.1.0` pilot is not claimed as upgraded or
  independently verified.

### Provenance, mobile exclusion, and public boundaries

- The complete native mobile tree is excluded from the public Git artifact and
  retained only in ignored `work/quarantine/mobile/` for owner review.
- The draft generated Mandarin payload contained 417 competencies and 960
  exercises with a proposed, unreleased licence; generated Lab content also
  included unreviewed draft educational items. These are not cleared release
  materials.
- `provenance-registry.json` marks the mobile payload prohibited/quarantined and
  the checker inventories mobile generated JSON to prevent bypass.
- The public provenance tree contains 21 registry records, 46 inventoried
  educational surfaces, seven tracked binary/media assets, and zero unresolved
  verification records. Quarantine is not rights clearance.

### Synchronization and release governance

- The transitional Core sync contract records **24 shared files**, **87
  OSS-only files**, **98 manifest digests**, and **26 export surfaces**.
  Runtime `index.ts` and `session.ts` are OSS-canonical pending matching Core
  changes.
- The exact integration PR (#4) combines actual PR #1–#4 heads rather than a
  recreated branch. Preserve their production, science, attribution, task, Lab,
  and protocol changes.
- No Phase 5 architecture expansion is authorized by this handoff.

## Verification status

Current working-tree verification includes:

- `npm test` (build + regression suite): **206/206 PASS**;
- scientific release evaluation: **48/48 PASS**;
- task audit: **45 operational / 27 ready / 10 recommended**;
- provenance: **21 records / 0 unresolved / 46 educational surfaces / 7
  binary assets**, with no quarantined public files or surfaces;
- sync: **24 shared / 87 OSS-only / 98 manifest entries / 26 exports**;
- language verification: **17 pass / 12 attention / 13 not-run**;
- local contributor lifecycle: **accepted / staged only**.

The exact final candidate must still pass the complete clean-checkout and CI
gates on its own commit. The earlier `a04dc5e` clean-checkout result was
**11/11 PASS**, but it predates these changes and is not final-head evidence.
Passing provenance does not imply mobile acceptance.

## Scientific and educational limitations

- No causal human learning evidence, independent linguistic sign-off,
  calibrated pronunciation assessment, or educational-superiority claim is
  included.
- Simulation remains characterization, not human evidence. The robustness
  analysis found true-state loops worsened from `0.050` to `0.078` and outcomes
  worsened in `62/64` cells; aggressive intervention switching remains
  prohibited.
- Synthetic audio is practice material only. Unreviewed pronunciation audio
  cannot create mastery credit, but ordinary practice is not blocked.
- See [SCIENTIFIC-LIMITATIONS.md](SCIENTIFIC-LIMITATIONS.md) and
  [VERIFICATION.md](VERIFICATION.md).

## Excluded or blocked

- Native mobile and its generated curriculum are excluded/quarantined.
- Full private curriculum, private 251-item contributor inventory, raw
  corpora, participant data, credentials, and unreviewed educational media are
  not published.
- Hosted deployment, public registration, production switch, credential
  issuance, and rollback were not performed.
- Deployment references with missing target artifacts remain owner blockers;
  see [DEPLOYMENT-ROLLBACK.md](DEPLOYMENT-ROLLBACK.md).

## Release decision

- **Local public source preview:** conditional GO after the exact final commit
  passes all gates and CI.
- **Hosted learner / hosted MCP / public registration / hosted Lab:**
  **BLOCKED** pending deployment, credentials, target artifacts, independent
  clients, and browser/privacy verification.
- **Native mobile:** **EXCLUDED / NOT READY**.
- **Human efficacy / calibrated pronunciation:** **NOT CLAIMED**.

See [CAPABILITY-MATRIX.md](CAPABILITY-MATRIX.md) for the A–F matrix and
[RELEASE-SCOPE.md](../RELEASE-SCOPE.md) for the canonical public inventory.
