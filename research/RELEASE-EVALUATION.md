# Final release evaluation (Phases 4, P0.1–P0.3)

Independent, reproducible evaluation of the production release
candidate for the learning engine, plus the handoff contract that keeps
future scheduler changes from silently regressing known properties.
This track does not modify production code; the production scheduler is
evaluated read-only through the faithful adapter.

## The single release-evaluation command

```bash
npm run benchmark:release-eval
```

Runs the complete acceptance bench (build + contract R1–R14 +
counterexamples C1–C3 + faithful-adapter/session suite + starvation
guard + adversarial + assessment-integrity + Phase 3 framework tests;
~2 minutes, seed-pinned, deterministic). The full repository gate
remains `npm test` (136+ tests) in CI.

Tiers (see PRODUCTION-REGRESSION-CONTRACT.md): **BLOCKING** =
deterministic software invariants — a failure blocks merge.
**CHARACTERIZATION** = pinned measurements of known defects/limits —
a failure means behavior changed and the findings docs must be updated
in the same change, with new numbers attached. Simulation results are
never human-outcome evidence.

## Property coverage matrix (P0.2)

| Required property | Cases | Tier |
| --- | --- | --- |
| Acquisition starvation | R1, R2, C2, robust grid | blocking + characterization |
| Review starvation | R5a, R5b | blocking (feasible scale) / characterization (limit) |
| Repeated failure loops | C3, R14, switching-robustness report | characterization |
| Session deadlocks | C1, R3 | blocking (cap/stall invariants) |
| Empty eligible frontiers | R12 | blocking |
| Prerequisite bottlenecks | C2 (chain), R11, prereq-sensitive runs | characterization |
| Persistent misconceptions | misconceptionProne cells (robust, interventions, switching dyn blocks), R10 | characterization |
| Assistance-dependent performance | A1, A4 fixtures | blocking (fixture must fire) |
| Assessment leakage | simulator variant guard, assessment-only intervention rejection, view-isolation test | blocking |
| Artificial mastery inflation | A6 (coverage theater), A8 (naive estimator), A9 (calibration gaming), funnel | blocking (fixtures must fire) |
| Session resumption | faithful suite: snapshot/restore round-trip + loud rejection, day-rollover reset (case C4) | blocking |
| Heterogeneous learner profiles | R10 (all 18), R11, robust grid | blocking |
| Goal-conditioned learning | R13 (acquisition floor), robust-grid goal arms | blocking (floor) |

## Production candidate evaluation (P0.3)

**Candidate inspected:** PR #3 head
`c1a6fc702cab1509bb197b567dd2bdd8c1f39bcc` (fetched read-only this
session; Phase 3 had inspected `8498add`). PR #1 (`eef67dd`) is still
open; no merged integration branch exists yet.

**Scheduler identity:** `packages/learning-runtime` at the candidate
head is **byte-identical** to PR #1's tip (empty diff; verified this
session). `POLICY_VERSION='acquisition-5'` — the anti-starvation fix
is the candidate scheduler. New PR #3 commits touch only
language-intelligence/factory surfaces. Therefore the exact-candidate
comparison below uses the faithful adapter at identical conditions;
no benchmark definition was altered to favor it.

### Identical-condition comparison (240 competencies, 45d, medians over 18 profiles × 2 seeds; robust grid)

| Scheduler | Mastered/hr | Coverage (min) | Loop rate | Ret@30d |
| --- | --- | --- | --- | --- |
| **Candidate: production acquisition-5 (faithful adapter)** | 1.667 | 1.000 (0.108) | 0.102 | 0.376 |
| Pacing baseline (evidence-baseline) | 4.378 | 1.000 (0.717*) | 0.043 | 0.449 |
| Bounded-quota counterfactual | 2.367 | 1.000 (1.000) | 0.109 | 0.394 |
| exp-budgeted-repair | 2.456 | 1.000 (0.854) | 0.121 | 0.398 |
| exp-uncertainty-aware | 2.533 | 1.000 (1.000) | 0.119 | 0.476 |
| exp-goal-reading | 4.200 | 1.000 (0.954) | 0.199 | 0.524 |

\* returning profile at 45d horizon (profile-window artifact; at 120d
the baseline completes, contract R7).

### Historical panel (full scale, perfect learner, 2,287 × 5,000)

| Scheduler | Coverage |
| --- | --- |
| Original production scheduler (pre-fix build, Phase 1 measurement) | 0.548 |
| **Candidate acquisition-5 (R1, this branch)** | **1.000** (stalls 0) |

Reading: the candidate fixes the catastrophic starvation defect and is
safe (no stalls at scale, session invariants hold). It remains behind
transparent pacing/quota mechanisms on efficiency for slower learners
at tight budgets (F1/F2/F8) and collapses on chain topologies under
session exclusion (C1/C2) — all pre-existing, documented,
characterization-tier items, none worsened by the candidate relative
to the previous fix (it *is* the previous fix).

### Missing dependency / when a new candidate appears

No scheduler beyond `acquisition-5` exists on any inspected branch as
of this evaluation. When the production integration agent publishes
new scheduler changes, evaluate the exact commit without touching
benchmark code:

```bash
# 1. Check out the candidate commit in the monorepo and rebuild dist
#    (the faithful adapter imports the built scheduler read-only):
npm run build
# 2. Acceptance bench (blocking invariants + characterization deltas):
npm run benchmark:release-eval
# 3. Identical-condition comparison grid (candidate vs baselines):
node research/benchmark/cli.mjs robust
# 4. Full-scale starvation check:
npm run benchmark:learning -- --profile perfect --size 2287 --maxAttempts 5000
```

Compare against: original scheduler (historical panel above; pre-fix
build is at the PR #1 base for rerun in a throwaway worktree if exact
re-measurement is required), previous anti-starvation fix (= current
candidate), pacing baseline, and bounded-quota/budgeted-repair
counterfactuals — all present in the robust grid's policy set. Report
acquisition, recall, retention, transfer, loops (both estimator and
true-state), stalls, burden, mastered/hr and worst cases; update
F-items whose bands moved.

## Integration status (P0.1)

- PR #1 OPEN (base `main`), PR #2 OPEN (base PR #1), PR #3 OPEN
  (base `main`, head `c1a6fc7`). No merges yet; nothing to retarget.
- Benchmark scripts/registries/tests/artifacts verified compatible
  with the candidate monorepo state: `research/` untouched by new
  PR #3 commits; `package.json` additions are additive on both sides;
  all benchmark tests pass against the candidate-identical runtime.
- Historical findings and negative results preserved in place
  (Phase 3 loop claim now carries a dated Phase 4 correction in
  INTERVENTION-SWITCHING-ROBUSTNESS.md and FINDINGS F9 addendum —
  superseded claims are amended, never silently rewritten).

## Handoff checklist for the integration/production agent

1. Run `npm run benchmark:release-eval` on the exact release commit;
   attach output to the release PR.
2. Any BLOCKING failure: fix before release. Any CHARACTERIZATION
   failure: update the F-item + contract band in the same PR.
3. Keep the drift guard until Core receives `eef67dd` — do not bypass
   (it is the only red step in CI on this PR, inherited from PR #1).
4. When PR #1/PR #3 merge, retarget PR #2 to `main`; expected textual
   conflicts: `package.json` scripts only (keep both sides).
5. Optional but recommended: register the robust/intervention grids as
   `ExperimentRecord`s (templates in research/EXPERIMENT-RECORDS.json)
   at evidence level `simulation`, `causalClaim: false`.
