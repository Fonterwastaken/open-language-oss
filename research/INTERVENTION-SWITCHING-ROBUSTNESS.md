# Intervention-switching robustness (P0.4, Phase 4)

Phase 3 reported that switching intervention after repeated failure
cuts failure loops ~5–10× at ≈equal mastered/hr. Phase 4 stress-tests
that claim across 448 runs, more seeds, threshold/cost variants,
alternative misconception dynamics, and — decisively — a **true-state
loop metric** (metrics-v2: a failure streak resets only on *unaided*
success; assisted successes do not reset it, unlike the estimator
streak used in Phase 3). The headline does not survive intact. This
note supersedes the loop part of Phase 3 finding F9; the Phase 3
document is left as the historical record with an addendum pointer.

Artifact: `research/reports/reference-switching-robustness.json`.
Reproduce: `node research/benchmark/investigate-switching.mjs`.
Simulation only; nothing here is human-efficacy evidence.

## Design

Selector fixed (evidence-baseline); arms: fixed-retrieval (no
intervention framework), repeat-same (fixed intervention per item,
never switches), switch ladders. Core: 3 arms × 4 profiles × structures
{layered, chain} × seeds 1–8 (192 runs). Thresholds: std (guided≥1,
repair≥2, explicit≥4), sensitive (≥1/≥1/≥3), persistent (≥2/≥3/≥6).
Costs: ladder durations ×0.5 ("cheap") and ×2 ("expensive") via
assumption overrides. Dynamics: misconception-heavy variants +
diagnosis-strong/none assumption sets on misconceptionProne/
heritageLearner. 240 competencies, 45d horizon throughout.

## Results

**Estimator loops collapse; true loops rise.** Core medians:

| Arm | Mastered/hr | Loops (estimator) | Loops (true-state) | Ret@30d |
| --- | --- | --- | --- | --- |
| fixed-retrieval | 3.289 | 0.049 | **0.050** | 0.426 |
| repeat-same | 3.150 | 0.045 | 0.048 | 0.440 |
| switch-std | 3.173 | **0.006** | 0.078 | 0.476 |

Per-cell (64 cells: switch vs fixed): mastered/hr 30 wins / 34 losses
(a coin flip); **true loops: switch better in 2 cells, worse in 62**.
The Phase 3 loop reduction was mostly definitional: assisted successes
reset the estimator streak while the learner keeps failing unaided
tests — the episode looks broken to the estimator and isn't. (One
pinned cell, contract R14, does show a modest true improvement,
0.086 vs 0.105; it is the exception, and R14 now documents exactly
that asymmetry.)

**Where switching still helps:** ret@30d is consistently a bit higher
under switching (0.476 vs 0.426 core median; higher in every phase-4
condition block), and on misconceptionProne/heritageLearner mastered/hr
is +1–8% in most cells. **Where it hurts:** slowAcquisition mastered/hr
1.18 vs 1.91 fixed-retrieval (repeat-same best at 2.32) — expensive
assisted rungs tax the learners least able to afford attempts;
struggling true loops 0.114 vs 0.082 fixed.

**Thresholds:** sensitive ≈ std on mastered/hr (4.18 vs 4.30 medians,
layered block) with slightly lower true loops; persistent waits longer,
estimator loops rise (0.022) but true loops are the lowest of the three
switch variants (0.073) — still worse than fixed (0.048 in core).
No threshold rescues the true-loop claim.

**Costs dominate everything:** doubling ladder durations collapses
switch mastered/hr to 0.176 (from ~4.3) — the day budget is spent on
100s guided-discovery attempts. Halving durations is ≈neutral vs std.
Any production version of switching lives or dies on rung cost, not on
the ladder logic.

**Assumptions/dynamics:** diagnosis-strong/none and misconception
dynamics variants move mastered/hr by ≤5% with mixed signs (consistent
with Phase 3's undecidability verdict); true-loop ordering (switch
worse) is unchanged in every block.

## Bounded production recommendation

**Recommendation: do not adopt intervention switching as a
failure-loop fix.** The Phase 3 loop evidence was an artifact of the
estimator-based metric. Switching is mastered/hr-neutral (within
noise) under standard thresholds and base costs, mildly positive for
retention and for misconception-heavy learners, negative for slow
acquirers, and catastrophic if rungs are expensive.

If the production team still wants to experiment (e.g. for the
retention/misconception signal), the only version this benchmark
supports testing is:

- a **single cheap rung** (≤25s scaffolded attempt after 2 consecutive
  unaided failures), no multi-rung ladder;
- telemetry-defined success criterion: **true-state** failure streaks
  (reset only on unaided success) must improve vs control in an A/B —
  estimator-streak metrics are explicitly not acceptable evidence;
- pre-registered abort: mastered/hr or true-loop regression in any
  learner segment resembling slowAcquisition.

**Reject conditions (any one suffices):** rung cost > ~1.5× a plain
retrieval attempt; evaluation by estimator-defined loop metrics;
general rollout without segment-wise (slow-learner) monitoring;
claims of human efficacy from this simulation.

## What would change this verdict

- A switching rule that reduces *true* loops in this harness across
  seeds/profiles (the metric to beat is now explicit);
- Human pilot data (HUMAN-STUDY-PROTOCOL) showing assisted-rung
  benefits the simulator cannot represent (affect, noticing) — the
  protocol's secondary telemetry outcomes are designed to detect
  exactly this;
- A cheaper scaffold whose assisted successes convert to unaided
  successes at higher rate under alternative learner dynamics (B2/B4
  assignments).
