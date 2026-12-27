# Benchmark validity audit (P1.4)

Audit of the benchmark itself: where could it mislead, favor a preferred
architecture, or certify a wrong conclusion? Each entry names the threat,
the mitigation in place, and what remains open. The benchmark's job is to
be able to falsify Open Language's own scheduling choices; this audit is
the checklist that keeps it honest. Companion: `METHODOLOGY.md`
(limitations), `LEARNER-MODEL.md` (assumptions).

## Circular assumptions

| Assumption | Favors | Mitigation | Residual risk |
| --- | --- | --- | --- |
| `spacingBonus=1.8` (spacing-grown stability) | Spacing policies (baseline) | `no-spacing-bonus` sensitivity (all policies collapse to 0 acquired — disclosed threshold artifact); `lowSpacingBenefit` profile | Ranking under spacing=0 is uninformative at the 0.8 threshold; mean-R retention metrics partially cover this |
| Exponential forgetting | Half-life estimators (shared estimator) | `power-law-forgetting` alternative dynamics in sensitivity; half-life-calibrated so only tail shape differs | Power law used is stylized (β=1.2), not fitted; other forms (log) untested |
| `_prereqFactor=0.55` weak encoding without mastered prereqs | Prerequisite-gated policies | `prereq-blind` adversary quantifies the cost; factor is a documented modeling choice | Magnitude (0.55) is invented; a gentler factor would shrink prereq-blind's penalty |
| `encodeProb` stage | Introduction-first policies | `slowAcquisition` profile stresses it | Real first-exposure learning is not binary-encoded in one attempt |
| Mastery threshold 0.8 | Policies optimizing end-state recall | Continuous mean-R metrics always alongside; funnel stages at 0.5/0.8 | Threshold-sensitive rankings possible near parameter extremes |

## Policy-specific advantages embedded in the harness

- **Horizon visibility:** policies receive `ctx.horizonDays`; the
  evidence baseline uses it for coverage pacing. The production scheduler
  has no horizon input. This advantages the baseline in compare grids.
  Mitigation: the horizon-free counterfactual (`bounded-quota`) still
  trails the baseline on mastered/hr (0.667 vs 1.867 subset grid), so
  the baseline's lead is not *only* horizon knowledge — but the exact
  sizes are not horizon-adjusted. Recorded here so nobody quotes the
  baseline gap as a pure algorithm gap.
- **Fixture structure:** 2 exercises/competency, uniform 20s durations,
  milestone chunks of 40 in the adapter pack. Exclusion effects (F6) and
  expected-seconds scoring are respectively exaggerated and neutralized
  vs production. Findings F4/F6 carry this caveat.
- **Adapter modality mapping:** fixture pronunciation → production
  production (documented skipped-modality finding). Scheduling-dynamics
  conclusions are unaffected; modality-routing conclusions are out of
  scope by construction.

## Observability and leakage

- Policies see only the estimator view (`buildView`); true state is
  structurally separate (view-isolation test).
- Held-out variants (`t0/t1`) cannot be picked: `runSimulation` throws on
  any non-trained variant (leakage guard + test). The adapter pack
  contains trained variants only.
- Fixture generation is hash-pinned; trained/held-out partition is
  disjoint by construction.
- **Open:** no oracle-policy bound (a cheating policy reading true state)
  exists to quantify the value of leaked information. Adding one as a
  *test-only diagnostic* is future work; until then the cost of imperfect
  observability is inferred, not measured.

## Reward hacking / metric gaming

- Adversarial suite covers the known traps (hint dependence, blocked
  drilling, endless review, prereq blindness, naive-confidence
  calibration) with signature assertions vs the honest baseline.
- The P0.3 funnel blocks the most likely gaming vector: maximizing
  coverage/exposure while producing no durable competence is visible in
  the same table (e.g., 100% coverage → 28% mastered).
- **Open:** policies could game the *estimator* (e.g., exploit its
  half-life update quirks). Calibration metrics (ECE/Brier on unhinted
  attempts) are the tripwire; no estimator-gaming adversary exists yet.

## Single-model dependence

- Alternative dynamics: power-law decay (sensitivity condition — ordering
  faithful < baseline survives), misconception-heavy condition (ordering
  survives, absolutes drop), 18 heterogeneous profiles, 4 graph
  structures. Conclusions that flip under any of these must be hedged;
  the report template states this.
- **Open:** all variants share the same state skeleton (one stability per
  competency). Multi-trace / ACT-R-style or item-response learners are
  not represented. A second, structurally different learner is the
  highest-value validity investment after human calibration data.

## Falsifiability track record

This benchmark has already contradicted its own side three times:
1. Its first evidence-baseline implementation deadlocked the frontier
   (benchmark bug, found by measurement, fixed benchmark-side).
2. Post-fix, faithful execution scored *below* the simplified adapter
   for slow learners — an uncomfortable result for the "faithful is
   better" prior, reported as-is.
3. The expected-gain counterfactual beat the evidence baseline on
   mastered/hr in the subset grid — the benchmark's own reference lost,
   and the table says so.

## Monte Carlo vs model uncertainty

- **Monte Carlo uncertainty** (seed variation) is reported as
  distributions (median [p10–p90], min, p10) over ≥3 seeds and 18
  profiles. It answers: "given this learner model, how stable is the
  ranking?" Reference artifacts use fixed seeds for reproducibility;
  users can widen `--seeds`.
- **Model uncertainty** (is the simulated learner anything like a human?)
  is *not* reducible by more seeds. It is addressed by sensitivity
  conditions, alternative dynamics, and — ultimately — the human
  calibration protocol (`HUMAN-RESEARCH-PROTOCOL.md` § Human calibration
  of the simulation). Any sentence quoting a benchmark number without
  its model-uncertainty caveat is a misuse of this framework.

## Phase 3 threats (added 2026-12-27)

- **Assistance interpolation is invented.** Partial-assistance effects
  (success boost, growth, misconception weakening) are smooth modeling
  choices with no empirical measurement behind them. Intervention
  rankings that depend on intermediate assistance values (guided
  discovery/production, targeted repair) inherit this arbitrariness;
  assumption-set bracketing covers the misconception-decay claim only,
  not the interpolation shapes.
- **Loop metric is partly definitional under switching.** The
  failure-loop counter resets on *assisted* estimator successes, so
  intervention switching reduces the metric partly by construction.
  Mitigation: mastered/hr and ret@30d cross-checks (switching does not
  regress them) and fixture A4 (hint-everything) bounding the gaming
  extreme. A true-state loop definition is an open audit item.
- **Estimator blindness (W1) cuts both ways.** The same introduced-
  state definition that exposes hint dependence also deadlocks
  input-heavy teaching and discounts legitimate assisted progress.
  Estimator-comparative results (calibration, end-bias) are properties
  of this estimator's design choices, not of estimators in general.
- **Degenerate Pareto membership.** Greedy-immediate reaches the
  frontier via zero loops at ~zero coverage. Any future automated
  "winner" extraction from frontier tables would be a metric-gaming
  incident; worst-case columns are load-bearing.
- **Horizon artifacts.** The returning profile reads as mastered/hr=0
  for every policy at 45d (gap consumes the window) and completes at
  120d. Cross-horizon comparisons without active-day accounting are
  invalid; the grids now state horizons per profile class.
- **Assumption undecidability masquerading as sensitivity.** The
  diagnosis-strong/none brackets move outcomes only where
  misconceptions are seeded, with seed-flipping signs. Reporting
  medians across assumption sets without per-seed tables would invent
  a sensitivity (or robustness) the data does not contain; per-seed
  tables are included in INTERVENTION-SELECTION.md.

## Phase 4 addendum (2026-12-27)

- **Definitional loop exploit confirmed and measured.** The Phase 3
  audit flagged that assisted successes reset the estimator streak;
  Phase 4's true-state metric (metrics-v2) showed switching's loop
  benefit was mostly that artifact (see
  INTERVENTION-SWITCHING-ROBUSTNESS.md). Estimator-defined loop rates
  must not be used as acceptance evidence alone; R14 pins the
  divergence.
- **Horizon-oracle advantage quantified** (integrity probe): ±2×
  horizon mis-specification moves baseline mastered/hr by ~20% and can
  *improve* it (shorter assumed horizon paces faster). The baseline
  remains a measuring stick with a priced caveat, not a target.
- **Calibration gaming pinned** (fixture A9): ECE ≈ 0.001 at coverage
  0.004. Any future dashboard showing ECE without coverage/N repeats
  a known trap.
- **Versioning adopted:** BENCHMARK_ASSUMPTIONS_VERSION in every run
  meta (`learner-v3+metrics-v2`); additive-only metric changes within
  a version; superseded claims amended with dated addenda (F9), never
  silently rewritten. Full audit: `research/BENCHMARK-INTEGRITY-AUDIT.md`.

## What would change our conclusions

- Human delayed-retention data contradicting the spacing-growth shape.
- A production-pack measurement reversing F6 (exclusion cost) — expected,
  given exercise density; treated as fixture artifact until measured.
- An oracle-bound experiment showing estimator improvements dominate
  scheduling improvements (would redirect P1.3 effort).
- A second learner-model skeleton flipping faithful-vs-baseline ordering
  under power-law + misconception conditions jointly (currently survives
  each separately).
