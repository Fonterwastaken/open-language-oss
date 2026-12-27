# P0.1 — Residual acquisition starvation investigation

Investigation of the coverage/competence gap that remains for typical and
slower learners after the production anti-starvation fix (`eef67dd`,
verified in the previous benchmark revision). All measurements use the
production-faithful adapter (P0.2) unless labeled simplified. Raw data:
`research/reports/reference-residual-investigation.json`, regenerable with
`node research/benchmark/investigate-residual.mjs`. Ladder/structure probes
use seed 1 (deterministic single-seed observations); the 3-seed × 18-profile
compare grid (`reference-compare.json`) corroborates the patterns.

**Bottom line:** the residual gap is real, scheduling-caused (not
time-caused) at tight budgets, and mechanistically located: for learners
who do not quickly demonstrate competencies, the introduced-but-unmastered
priority stack plus repair priority still outscores acquisition — and the
anti-starvation boost almost never activates for exactly those learners.

## Which ranking mechanisms dominate acquisition?

Production `rankCandidates` components (post-fix, per competency weight w,
before the milestone-focus multiplier which applies to all components):

| Component | Introduced-but-unmastered | Demonstrated | Brand-new |
| --- | --- | --- | --- |
| Retention | `w·max(0, .85−r)·12` (→10.2w as r→0) | `w·max(0, .85−r)·7.5` | 0 |
| Variation (fresh exercise) | `7w` | `1w` | `1w` |
| Repair (`recentFailure`) | `+8w` | `+8w` | 0 |
| Fluency | 0 | `0.5w` | 0 |
| Acquisition | 0 (10w if attempted-not-introduced) | 0 | `8w` (≤10.4w w/ unlock bonus) |

An unmastered item that recently failed and has a fresh variant available
thus stacks up to ~25w (10.2 + 7 + 8) against acquisition's 8–10.4w. The
`eef67dd` fix bounded only the *demonstrated* row (7.5w); learners who
demonstrate slowly live in the unmastered column, where nothing changed.

Pick composition measured through the faithful adapter (600 competencies,
1,300 attempts, layered fixture) confirms the mechanism dominates in
practice:

| Profile | Acquisition | Repair | Retention | Variation | Boost-active picks |
| --- | --- | --- | --- | --- | --- |
| typical | 31.9% | 26.8% | 24.0% | 17.2% | 9 / 1300 |
| struggling | 22.9% | 42.2% | 26.5% | 8.4% | 0 / 1300 |
| slowAcquisition | 35.2% | 29.5% | 25.2% | 10.2% | 4 / 1300 |
| perfect | 46.6% | 0.1% | 16.2% | 37.2% | 392 / 1300 |

Note the boost column: the anti-starvation boost requires the last two
session picks to be demonstrated-only **and** no urgent repair pending.
For struggling learners both conditions are usually false (repair is
pending 42% of picks), so the boost is inactive precisely where coverage
is needed. This is a condition-design finding, not an implementation bug.

## Learner characteristics and time budgets

Budget ladder (600 competencies, layered; gap = baseline coverage −
faithful coverage at **equal** attempt budget):

| Profile | 650 att | 1,300 | 2,600 | 5,200 |
| --- | --- | --- | --- | --- |
| typical | 0.353 vs 0.837 (gap .48) | 0.643 vs 1.000 (.36) | 1.000 (.00) | 1.000 |
| struggling | 0.238 vs 0.697 (.46) | 0.378 vs 1.000 (.62) | 0.667 (.33) | 1.000 (.00) |
| slowAcquisition | 0.232 vs 0.588 (.36) | 0.447 vs 1.000 (.55) | 0.730 (.27) | 1.000 |
| recognitionStrong | 0.272 vs 0.837 (.57) | 0.525 vs 1.000 (.48) | 0.868 (.13) | 1.000 |
| microDose | 0.293 vs 1.000 (.71) | 0.538 vs 1.000 (.46) | 0.985 (.02) | 1.000 |
| perfect | 0.553 vs 0.643 (.09) | 1.000 vs 0.885 (−.12) | 1.000 | 1.000 |

Reading: the baseline reaches full coverage at the same budget in nearly
every cell (exceptions: perfect at 650, where its pacing target slightly
undershoots). A faithful-scheduler shortfall that a same-budget baseline
does not share is classified here as **pathological scheduling**, not
insufficient time; proportional shortfall across all policies would be
time. By that criterion the residual gap is pathological until the
crossover budget (2,600 attempts ≈ 4.3/competency for typical/microDose;
5,200 ≈ 8.7/competency for struggling/slowAcquisition). For perfect
learners the fix holds at ≥1,300 attempts (2.2/competency).

The 3-seed compare grid (240 competencies, 45 days) shows the same shape
softer: generous budgets close the *coverage* gap for most profiles
(microDose seed-1 faithful coverage 0.637 vs baseline 1.000 is the
exception), but a *mastered/hr* gap remains (medians: baseline 4.11 vs
faithful 1.80) — review timing for slow learners buys less durable
retention per hour even when everything is eventually attempted.

## Repeated-failure loops: yes, self-reinforcing

Failure-loop rate (share of attempts inside failure streaks ≥4):
faithful 0.04–0.13 across ladder cells vs baseline 0.000–0.038. The
mechanism is direct: `recentFailure` adds +8w repair priority; a failed
repair attempt re-arms it. Minimal counterexample:
`tests/benchmark-counterexamples.test.mjs` ("repair priority sustains
repeated-failure loops", 600/layered/struggling: faithful 0.128 vs
baseline 0.002 at equal budget).

## Difficult competencies blocking unrelated acquisition

Two distinct phenomena, both measured:

1. **Eligible-but-unreached (pathological):** in the wide structure,
   145 (typical) to 208 (struggling) competencies were eligible —
   prerequisites attempted, scheduler free to pick them — yet never
   attempted in 1,300 attempts, while repair/retention consumed the
   budget. Unrelated branches starve behind the unmastered stack.
2. **Legitimate gating amplified (chain):** in a chain, everything()
   legitimately waits on one link; but that link's repair/retention
   priority also monopolizes attempts, and session exclusion can deadlock
   the run entirely (below). Chain coverage for struggling learners:
   0.040 vs baseline 1.000 at equal budget.

## Session exclusion deadlock (faithful-only failure mode)

With a 12-competency chain and a struggling learner, the faithful adapter
stalls after 24 picks: the single eligible competency's two exercises are
both in the session `seen` list, ranking returns empty, and bare
`chooseNext` has no rescue path. Simplified adapter (no exclusion) and
baseline complete 300 attempts on the identical fixture. Test:
`tests/benchmark-counterexamples.test.mjs` #1. In the full app, overlay
policies and session-end handling may rescue this case; at the
`chooseNext` layer it is a hard stall. Relatedly, faithful coverage is
*below* simplified coverage for slow profiles at tight budgets (typical
0.643 vs 0.920 at 1,300 attempts) — with only 2 exercises per competency
in this fixture, exclusion exhausts candidates far more often than it
would in a production pack with many variants. Treat the magnitude as a
fixture-bound warning, the mechanism as real.

## Acquisition / repair / review / transfer balance

- Acquisition share for slow profiles: 23–35% of picks (table above).
- Repair is the single largest consumer for struggling learners (42%).
- "Transfer" picks do not exist at this layer: production ranking
  excludes assessment-partition exercises, and the adapter pack contains
  trained variants only; the variation component buys fresh *trained*
  variants. Cross-context competence is measured only by held-out probes
  (funnel `transferredProd7Count`), never scheduled for directly.
- Counterfactual evidence (subset grid, 3 seeds): bounded acquisition
  quotas alone did not fix mastered/hr (0.667 vs baseline 1.867);
  failure-diminishing + diagnostic prereq repair eliminated failure
  loops (0.000) but worst-case coverage collapsed on one profile
  (min 0.125); expected-gain/goal-conditioned led mastered/hr (2.756)
  with the worst loop rate (0.152). No candidate dominates — see
  `reference-compare.md`. These are simulated trade-off bounds, not
  deployment recommendations.

## Prerequisite graph structures amplify the problem

Structure sweep (600 competencies, 1,300 attempts, struggling learner):
chain coverage 0.040 (gap 0.960), layered 0.378 (0.622), clustered 0.405
(0.595), wide 0.452 (0.548) — baseline 1.000 in all four. Topology changes
severity by an order of magnitude; chain-like real curricula (sequential
grammar sequences) are the worst case. Fixture structures are synthetic
archetypes, not measurements of the production Mandarin graph.

## Limitations of this investigation

- Fixture has 2 exercises/competency and uniform 20s durations; exclusion
  and expected-seconds effects are exaggerated/absent respectively.
- Ladder/structure probes are single-seed (seed 1); directions are
  corroborated by the 3-seed compare grid but exact crossover budgets
  carry seed uncertainty.
- Simulated learners are parametric assumptions (LEARNER-MODEL.md), not
  human data. Mechanisms are located in ranking arithmetic, which is
  learner-independent; magnitudes are learner-model-dependent.
- The app-level overlay policies (planGuidedCourse et al.) are not
  exercised by the faithful adapter (see METHODOLOGY.md); findings about
  bare `chooseNext` may be partially mitigated in the full app — that
  mitigation is itself unmeasured and should be benchmarked before being
  relied on.

Actionable findings for the production track are distilled in
`research/FINDINGS-FOR-PRODUCTION.md`.
