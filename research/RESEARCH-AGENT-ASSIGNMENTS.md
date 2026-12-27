# Research-agent assignments (P0.7, Phase 4)

Three assignments designed for external autonomous research agents:
bounded scope, accessible evidence (everything needed is in this
repository), machine-checkable acceptance criteria, and independent
verification by a maintainer re-running the exact commands. They
complement contributor assignments B1–B6
(`research/CONTRIBUTOR-ASSIGNMENTS-PHASE3.md`), whose schema and
rules (pre-registration lite, reproducibility, held-out integrity,
reviewer independence) apply unchanged. Registry coordination: the
architecture branch's operational task system
(`packages/language-intelligence/src/assignments.ts`,
`OperationalTask` kinds incl. `research`, `assessment-design`,
`engineering-validation`; `languages/task-contracts.json`) is the
registration home — maintainers map accepted agent deliverables to
tasks there; agents deliver artifacts, they do not edit production
packages.

General acceptance harness for all three: the deliverable is a JSON
artifact + a ≤2-page Markdown note in `research/reports/` (agent
proposes, maintainer merges). Every numeric claim must be
regenerable by the stated command on the stated commit range.

## AGT-1 — Independent contract re-verification (release gate drill)

- **Goal:** independently re-run the release-evaluation bench on a
  *different* machine/environment and verify bit-level reproducibility
  of the deterministic cases.
- **Command:**
  `npm run benchmark:release-eval` (after `npm ci && npm run build`),
  plus `node --test tests/benchmark-regression-contract.test.mjs`.
- **Deliverable:** `release-reverification.json` with fields:
  `nodeVersion, platform, gitHead, perCase: [{case, pass, durationMs}]`
  for R1–R14/C1–C3, plus any environment divergences found.
- **Acceptance:** all BLOCKING cases pass; CHARACTERIZATION cases
  match documented bands; any mismatch includes a minimal repro
  (command + diff snippet). Zero tolerance for silently skipped tests
  (test count must be reported and ≥ the count on the base commit).
- **Verification:** maintainer re-runs one BLOCKING + one
  CHARACTERIZATION case from the artifact's claims.
- **Value:** catches environment-dependent nondeterminism (the class
  of bug CI-on-one-machine cannot see) before public release.

## AGT-2 — Switching-robustness extension cells

- **Goal:** extend the Phase 4 switching grid to the cells it
  deliberately left open: heritageLearner across core conditions,
  chain structure for threshold variants, and seeds 9–16 replication
  of the core contrast. Question: does the Phase 4 verdict
  (switching ≈ neutral on mastered/hr, worse on true loops) hold?
- **Command:** adapt `research/benchmark/investigate-switching.mjs`
  grids (same policies/params; new profile/structure/seed axes only —
  no definition changes; `benchmarkAssumptionsVersion` must remain
  `learner-v3+metrics-v2` or the change must be justified in the note).
- **Deliverable:** `switching-extension.json` (same slim-run schema as
  `reference-switching-robustness.json`) + verdict note with per-cell
  win/loss counts vs fixed-retrieval on mastered/hr and true loops.
- **Acceptance:** ≥120 new runs; seed-level math independently
  recomputable from the artifact; verdict stated as counts + medians,
  no composite score; any claim of "switching vindicated" must clear
  BOTH metrics (mastered/hr non-negative AND true loops improved in
  a majority of cells) — the Phase 4 rejection bar.
- **Verification:** maintainer recomputes win/loss counts from the
  artifact; spot-reruns 3 cells.
- **Value:** directly tests the load-bearing Phase 4 correction
  before anyone acts on the bounded switching recommendation.

## AGT-3 — Alternative-dynamics ordering check (B2 in agent form)

- **Goal:** implement one alternative learner-dynamics variant
  (e.g. two-trace memory or activation-with-context-noise) behind new
  opt-in learner params, and check which Phase 3/4 policy orderings
  survive it (the model-representation uncertainty axis).
- **Command:** policy subset {evidence-baseline, faithful adapter,
  bounded-quota, exp-interv-switch-on-fail} × profiles {typical,
  struggling, recognitionStrong} × seeds {1,2,3}, new dynamics ON vs
  OFF at identical seeds/budgets.
- **Deliverable:** `alt-dynamics.json` + note listing, per headline
  claim (from ROBUST-EXPERIMENTS.md register), SURVIVES / FLIPS /
  UNDECIDABLE under the new dynamics, with the numbers.
- **Acceptance:** dynamics-OFF runs reproduce current metrics exactly
  (regression assertion in artifact); dynamics documented with
  assumptions + one falsifiable implication; view isolation intact
  (true state never policy-visible — existing test must pass);
  no default-behavior change to `learner.mjs` merged without
  maintainer review (agent proposes a patch, doesn't merge it).
- **Verification:** maintainer reruns regression assertion + one
  dynamics-ON cell; reviews the assumptions section for unfalsifiable
  tuning.
- **Value:** converts the benchmark's biggest epistemic caveat
  (single learner-model family) into a measured sensitivity before
  launch claims harden.

## Coordination & boundaries (all agent assignments)

- Agents never modify production packages, the scheduler, or merge
  anything; deliverables are artifacts + notes for maintainer review.
- Agents never access participant data (none exists in-repo) and
  never present simulation results as human outcomes.
- Conflicts with published benchmark findings are welcome results,
  submitted with the same evidence standard as confirmations.
- Time limits: AGT-1 ≈ 1 hour; AGT-2 ≈ half day; AGT-3 ≈ 1–2 days.
