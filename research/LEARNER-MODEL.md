# Simulated learner model — assumptions

The benchmark's simulated learners are parametric engineering tools. Their
"true knowledge" state is the ground truth against which schedulers are
measured; it is structurally inaccessible to policies (they see only
outcome-derived estimates). Every assumption is listed here so results can
be contested on modeling grounds — that is a feature, not a defect.

Simulated learners are **not** substitutes for human participants, and no
parameter below is claimed to be estimated from human data.

## True-state model

Each competency carries, per simulated learner:

- **Stability `S`** (days): timescale of forgetting for recall probability.
- **Last successful retrieval day** (unaided successes only).
- **Variant familiarity** per trained prompt variant: fast-decaying
  (half-life 3d, configurable) boost that applies *only* to that variant.
  Held-out transfer variants receive none — this is what separates prompt
  memorization from knowledge.
- **Attempt/success counters** and peak true recall observed.

### Recall probability

```
R(mode, variant, t) = 2^(-(t - lastSuccessDay) / S_mode)   [exponential decay]
S_mode = S * factor(mode)   recognition 1.0 | recall 0.8 |
                              production = productiveGap | pronunciation = productiveGap*0.9
R_trained_variant = R + (1 - R) * 0.45 * familiarity(variant, t)
R *= (1 - interference*0.4)  if a same-cluster sibling succeeded more recently
                             (within interferenceWindowDays) and this item did not
```

Never-encoded items sit at a base rate (choice items 0.25, constructed
0.03) plus a transfer boost from truly mastered prerequisites
(+0.12 each, capped +0.35, mastery = unseen-variant recall ≥ 0.8).

**Known simplification:** the forgetting-curve literature itself fits
power/logarithmic decay better than a single exponential for savings data
(Murre & Dros 2015, registry). Exponential decay is the default for
transparency; the `power` decay condition (same half-life, heavier tail)
is implemented and exercised via the `power-law-forgetting` sensitivity
condition, so headline rankings must survive a decay-family change.

### Encoding vs retrieval

- An attempt on a competency with no trace yet is an **encoding event**
  (presentation), succeeding with `encodeProb` (typical 0.90). A hint
  guarantees encoding but at reduced strength and without unaided-success
  credit. This mirrors the production distinction between guided
  introduction and practice; retrieval cannot be tested before encoding.
- Encoding strength is reduced (×0.55) when prerequisites are not truly
  mastered ("prerequisite fragility"), and boosted by mastered
  prerequisites ("transfer"). This gives prerequisite-neglecting
  policies a measurable efficiency cost without hard-blocking them.

### Learning updates (on success)

- **Unaided retrieval:** stability grows multiplicatively; growth increases
  with spacing since last success (`1 + spacingBonus * spacing * (0.55 +
  0.7*(1-R))`, spacing = min(1, Δt/S)). First unaided success sets the
  encoding trace (× learning rate × transfer × prerequisite factor).
- **Hinted success:** exposure only. Growth is damped and stability is
  **capped at 2× the encoding trace** (`hintStabilityCapMult`). Rationale:
  the production memory model treats assisted evidence as no memory update
  at all; the benchmark allows a small exposure effect so hint-dependence
  is detectable rather than impossible-by-construction. This cap is the
  single most consequential modeling choice for the hint-adversary result
  and is flagged as such in METHODOLOGY.md.
- **Guessed success** (choice items after recall failure, prob
  `guessGivenFail` = 0.30 typical): tiny stability growth (×1.12). Guesses
  inflate observed accuracy without knowledge — calibration metrics exist
  to expose the resulting overconfidence.
- **Failure:** stability ×0.85 once something was learned; no change to the
  encoding trace otherwise. Repeated failures therefore do not compound
  damage beyond slower recovery — failure *loops* are measured on the
  policy side (streaks), not by destroying the learner.

### Session/time structure

- Attempts take 20 simulated seconds (the fixture's uniform exercise
  duration) for every policy, so study-hour denominators are comparable.
- Daily budgets (`minutesPerDay`) roll over to the next day; the
  `inconsistent` profile additionally skips days randomly (25%) and has
  lapse/noise in attempt outcomes; the `returning` profile inserts a
  45-day inactivity gap after day 25.
- The perfect learner is special-cased to the historical defect
  configuration: first attempts succeed at 98%, previously acquired
  competencies are recalled at 99.5% — matching the "perfect simulated
  learner" of the original starvation measurement.

## Profiles

| Profile | Deviations from typical defaults |
| --- | --- |
| perfect | perfect recall semantics; 60 min/day |
| typical | defaults |
| fast | stability ×1.6, learning rate ×1.5, base stability 1.8d, encodeProb 0.97 |
| struggling | stability ×0.55, learning rate ×0.6, base stability 0.8d, encodeProb 0.72 |
| inconsistent | lapse prob 0.08, outcome noise σ=0.35, skip-day prob 0.25 |
| recognitionStrong | productiveGap 0.28 (vs 0.55) |
| rapidForgetting | stability ×0.35 |
| priorKnowledge | 25% of depth-≤1 competencies pre-seeded mastered |
| returning | 45-day inactivity gap after day 25 |
| limitedTime | 10 min/day (vs 30) |
| slowAcquisition | encodeProb 0.55, learning rate ×0.75, base stability 0.9d |
| durableLearner | stability ×2.2 (slow forgetting), learning rate ×0.9 |
| heritageLearner | 40% prior knowledge (depth ≤1), productiveGap 0.3, 20% misconceptions, encodeProb 0.92 |
| misconceptionProne | 40% of competencies carry a misconception (penalty 0.75) |
| highGuessing | guessGivenFail 0.65 (vs 0.3) |
| microDose | 5 min/day |
| sporadic | skip-day prob 0.6, lapse prob 0.05 |
| lowSpacingBenefit | spacingSensitivity 0.35, learning rate ×1.1 |

Defaults: baseStability 2.0d, productiveGap 0.55, spacingBonus 1.8,
interference 0.25 (1-day window), transfer +0.12/mastered prerequisite
(cap 0.35), prerequisite-fragility ×0.55, variant familiarity gain 0.4
attempt, familiarity half-life 3d. All are knobs; `--sensitivity`
perturbs stability ×0.5/×2, spacing bonus 0, guessing 0.7, productiveGap
0.3, plus alternative-dynamics conditions (power-law decay,
misconception-heavy). Profiles above the first ten are the P1.1
heterogeneity extension: explicitly hypothetical stress-test corners of
parameter space, **not** empirically established human distributions
(no demographic claims are made or implied).

### Alternative decay and misconceptions (P1.1/P1.4)

- **Decay model:** default exponential `R = 2^(−Δt/S)`. The `power`
  condition uses `R = (1 + Δt/(1.28·S))^−1.2`, calibrated to the same
  half-life (R=0.5 at Δt=S) with a heavier tail — a stylized stand-in for
  the power/log fits the forgetting literature prefers. Conclusions must
  survive this dynamics change (sensitivity condition
  `power-law-forgetting`).
- **Persistent misconceptions:** a seeded subset of competencies carries
  a competing wrong form (strength 1). Retrieval probability is
  multiplied by `(1 − penalty·strength)`; unaided successes halve the
  strength, hinted successes only ×0.85, failures leave it intact. This
  models trap items that repair-driven scheduling can loop on.
- **Spacing sensitivity:** per-profile multiplier on spacing-driven
  stability growth (`lowSpacingBenefit` = 0.35), representing variable
  responsiveness to spaced practice.

### Assistance levels and intervention effects (Phase 3)

Attempt opts may carry `assistance` a ∈ [0,1] (default derived from the
boolean hint: 0 or 1, preserving all pre-Phase-3 behavior and RNG
streams exactly) and `misconceptionDecay` (override). Semantics at
intermediate a are *invented modeling choices*, documented here so
they can be challenged:

- encoding success probability interpolates `encodeProb → 1`;
- retrieval success boost scales by a;
- stability-growth multiplier interpolates `1 → hintGrowthFactor`;
- misconception weakening on success interpolates `×0.5 → ×0.85`,
  unless `misconceptionDecay` overrides it (diagnostic/repair
  interventions claim values 0.35–0.85, varied by assumption set);
- "unaided" (estimator credit) requires a = 0 exactly.

Timed production has no latency representation: it currently behaves
as independent production at a different price (see
ASSESSMENT-INTEGRITY.md W4).

### Coverage != competence (funnel definitions)

Reports separate: *exposed* (attempted, or all prerequisites attempted)
→ *attempted* → *understood* (true recall ≥0.5 at end) → *independently
recalled* (≥0.8) → *mastered* (recalled and ≥0.8 at +7d), with retained
+30d and cross-modality transfer (production ≥0.8 at +7d) alongside.
"Coverage" always means attempted/total. See `metrics.mjs` funnel.

## What the model does NOT capture

- Motivation, affect, fatigue within a session (beyond lapse/noise),
  or adherence psychology. The benchmark scheduler comparison is about
  *selection* effects under equal exposure budgets.
- Instruction quality, explanation content, or feedback wording (feedback
  exists only as hint/guess flags).
- L1-transfer specifics, articulator/motor learning curves for
  pronunciation beyond the productive gap factor.
- Item difficulty heterogeneity beyond weight/modality/itemType and the
  binary misconception flag; no graded per-competency difficulty
  parameter exists.
- Sleep/consolidation effects (noted in Murre & Dros as a possible
  1-day jump); day-boundary rollover is the only temporal structure.
- Any claim that profile parameters resemble human subpopulations.
  They are stress-test corners of parameter space.

## Estimator (policy-visible) — for contrast

Policies see a deliberately transparent estimator: per-item attempts,
unaided successes, last-success day, streak failures, and a half-life
estimate (starts 1d, ×2 on first unaided success, spacing-scaled growth,
×0.65 on failure). Estimated recall = 2^(−Δt/halfLife). The production
adapter instead exposes the production Beta-posterior mastery estimate.
Calibration metrics compare each policy's predictions against true
outcomes; the estimator's simplicity is intentional so that calibration
differences reflect policy behavior, not estimator sophistication —
except where a policy (production, or the naive adversary) deliberately
substitutes its own.
