# Phase 4 — fresh-contributor acceptance report

> **Historical phase-4 snapshot.** The commit, test count, CI run IDs, and
> hosted statements below predate the integrated candidate. Current evidence
> and release decisions are in
> [PRODUCTION-INTEGRATION-2026-12-27.md](PRODUCTION-INTEGRATION-2026-12-27.md).
> The 11/11 result applies only to source `3393215`, not the final candidate.

Status: **PASS (local, exported HEAD `3393215`)** · 11/11 steps · 9 seconds
Source: `git archive HEAD` of `3393215` (phase-4 implementation commit); re-run by CI `clean-acceptance` on the final branch head
Node `v22.22.3` · no `.git`, no `node_modules`, no untracked files.
Report artifact: `work/acceptance/clean-checkout.json` (gitignored).

```sh
npm run accept:clean -- --report work/acceptance/clean-checkout.json
```

The script installs with `npm ci`, builds, and follows only the public docs.
It does not contact the hosted pilot, deploy, publish or register anyone. The
three local protocol identities are simulated probes, not external people.

## The 11 steps a new contributor must complete

| # | Step | Evidence from the run | Public source |
| ---: | --- | --- | --- |
| 1 | Understand purpose and boundaries | README states the project purpose and not-a-course boundary; docs present | `README.md` |
| 2 | Install and run | `npm ci` + `npm run build` passed in the exported tree | README quick start |
| 3 | Discover programs and assignments | 6 programs discovered without private context | `factory-cli inspect`, `tasks` |
| 4 | Understand dependencies and blockers | `TASK-ASSIGN-AR-02` names `TASK-RES-AR-02` and is not claimable | `factory-cli show` |
| 5 | Select a ready task | `TASK-CORPUS-ES-RECONCILE` is ready; scientific-agent; 4 acceptance criteria | `PHASE4-TEN-ASSIGNMENTS.md` |
| 6 | Access inputs and evidence | 3 inputs listed (1 external), 0 missing local paths | `show`, `get_evidence` |
| 7 | Produce a valid artifact shape | Packet populated from the prepared template; probe content labelled | `factory-cli prepare` |
| 8 | Validate locally before submitting | Dry run `valid:true`, `submitted:false`, `productionWrite:false` | `factory-cli submit` |
| 9 | Submit through the protocol | Unknown credential `401`; submission `review` with a receipt | MCP launch package |
| 10 | Understand the review outcome | Two independent reviews → `accepted`; receipt `publication:"staged only"` | MCP walkthrough |
| 11 | Continue without losing context | Next task (`TASK-RES-ES-01`) discoverable; global blockers still visible | `tasks`, `readiness` |

## Onboarding friction removed in phase 4

| Previous friction | Change | Why it was unnecessary or wrong |
| --- | --- | --- |
| Clone URL pointed at `open-language-core` | Quickstart points at `open-language-oss` | A new contributor cloned the wrong repository |
| "26 tests" | Corrected to the phase-4 suite (128) | Stale count made the documented baseline false |
| Task fields had to be guessed from code | `factory-cli show --task` prints role, inputs, dependencies, acceptance, verification, licence and `claimable` | No undocumented knowledge is needed to decide whether to start |
| Hosted token appeared to be a prerequisite | Local path is complete first; the historical hosted path is separate and unverified | Nothing local depends on a maintainer-issued credential |
| "Go read the code to find work" | Lab lists the ten audited assignments with roles and copyable inspect commands | Discovery is public and role-based |
| A long founder prompt was the only entry | Lab and launch package provide a copyable scoped prompt | The same rules are in versioned docs |
| Local-vs-hosted version/queue confusion | Separate tables and explicit note in the Hunters guide | `0.1.0` private 251 tasks ≠ local `0.2.0` 45 tasks |

Some steps remain necessarily manual: installing Node 22, reading a source,
making a linguistic or scientific judgement, filling the artifact, and waiting
for independent review. Removing those would remove the contribution.

## What this does and does not prove

**Proves:** a documented local path works from a clean export; task discovery,
dependency display, evidence listing, packet preparation, local validation, the
MCP lifecycle and the staged receipt are reachable without prior context.

**Does not prove:** an independent human understood or liked the experience; the
local probes are external participants; the hosted service matches this branch;
linguistic truth; L4 learning evidence; production readiness.

Residual friction, reported rather than hidden:

- A contributor still needs Node 22+ and a terminal; there is no GUI submit path.
- The historical hosted endpoint is documented as `0.1.0` and was not
  reachable/eligible for verification in that phase.
- No external contributor session is verified by this integration; every
  identity in this report is simulated.
- No independent linguistic review or human learner evidence is claimed.
- The content policy is pattern-based; it cannot prove a claim true.

## Reproduce / CI

The same command runs in the `clean-acceptance` CI job. It exports the checkout
HEAD, performs its own `npm ci`, and uploads the JSON report. At evidence commit
`95998b8`, push run `52164973575` and PR run `52164977444` passed; at CI evidence
head `16991b7`, push run `52165796163` and PR run `52165800775` passed, both
with the `clean-acceptance` job successful. Subsequent commits re-run the same
job. No deployment or merge is implied.

Related: [MCP-LAUNCH-PACKAGE.md](MCP-LAUNCH-PACKAGE.md),
[PHASE4-TEN-ASSIGNMENTS.md](PHASE4-TEN-ASSIGNMENTS.md),
[PHASE4-ADVERSARIAL-REPORT.md](PHASE4-ADVERSARIAL-REPORT.md).
