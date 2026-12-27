# Robust comparative experiments (P0.4)

Phase 2 compared policies at one scale/budget. Phase 3 asks which
conclusions survive variation across profiles, graph structures,
budgets, seeds, and learner dynamics — and refuses single-composite
winners: policies are compared on a Pareto frontier with worst cases
shown, and two kinds of uncertainty are kept separate throughout.

## Grid

Artifact: `research/reports/reference-robust.json` (+ `.md` render).
Reproduce: `npm run benchmark:robust`. 480 runs total:

- **Profile grid (288 runs):** 8 policies × all 18 learner profiles ×
  seeds {1,2}; layered structure, 240 competencies, 45-day horizon.
  Policies: evidence-baseline, production-faithful adapter,
  exp-budgeted-repair, exp-uncertainty-aware, exp-greedy-immediate,
  counterfactual-bounded-quota, exp-goal-conversation, exp-goal-reading.
- **Structure grid (192 runs):** 6 policies (subset) × structures
  {layered, chain, wide, clustered} × stress profiles {typical,
  struggling, misconceptionProne, returning} × seeds {1,2}.
- Prior-knowledge variation is inside the profile set
  (`priorKnowledge`, `heritageLearner`); alternative dynamics
  (power-law decay, misconception-heavy) remain in the Phase 2
  sensitivity conditions, whose headline (faithful < baseline)
  survived every perturbation.

Metrics per run: durable competence/hr (retained@30d), mastered/hr,
acquisition coverage, independent recall, delayed retention
(+1/+7/+30/+90d), transfer gaps, review burden, failure-loop rate,
time-to-communication proxy (first 100 / 10% crossings), calibration
(ECE/Brier), plus worst-case (min coverage, p10 mastered/hr, max loop
rate) across cells.

## Pareto result (no winner — by construction)

Objectives: mastered/hr ↑, durable/hr ↑, coverage ↑, loops ↓, burden ↓
(policy medians). Frontier = **{evidence-baseline, exp-greedy-immediate}**.
Greedy-immediate is a *degenerate* frontier member: loops ≈ 0 only
because it attempts 1 of 240 competencies repeatedly at ~100% predicted
success. Its presence on the frontier is the lesson: frontier
membership without worst-case/coverage columns is meaningless, which
is why the report always renders them together. Every other policy is
dominated on medians — mostly by evidence-baseline — yet dominates on
specific cells (next section). Median-Pareto ≠ cell-Pareto.

## What survives variation (and what doesn't)

**Survives everywhere:**

- Faithful production adapter ≪ evidence-baseline on mastered/hr and
  ret@30d for slower profiles at tight budgets (Phase 2 ladder), and
  collapses on chain structures (coverage 0.117 median, stalls) while
  quota policies complete. The adaptation gap is structural, not a
  seed artifact.
- Quota/floor mechanisms guarantee coverage 1.0 in every cell tested
  (480/480 runs across both grids for bounded-quota).
- Greedy-immediate starves acquisition under every profile/structure
  (coverage ≤ 0.01). Immediate-performance optimization is not a
  viable selector, full stop.
- Failure loops are highest for goal-concentrated selection and for
  the faithful adapter's repair priority; lowest under
  intervention-switching (separate artifact).

**Regime-dependent (flips):**

- Baseline vs quota policies: baseline wins mastered/hr at generous
  budgets (240 comps/45d); quotas win *coverage* at hostile budgets
  (600 comps/1,300 attempts, Phase 2) — the ordering by efficiency
  reverses by regime, which is precisely why no composite is reported.
- Goal conditioning: harmful-to-neutral at comfortable budgets,
  strongly positive under scarcity (microDose/limitedTime/struggling).
- Returning learner: mastered/hr = 0 for all policies at 45d horizon
  (gap eats the window) vs full completion at 120d (contract R7).
  Horizon choice can manufacture a null result — always check the
  profile's active days before comparing.

**Worst cases (the cells that matter):**

- Min coverage: faithful 0.108 (profile grid), 0.021 (chain);
  baseline 0.712 (returning@45d artifact only); others ≥ 0.838.
- p10 mastered/hr: baseline 0.022, goal-reading 0.289 (best lower
  tail), faithful/budgeted/bounded-quota 0.0.
- Max loop rate: goal-conversation 0.300 — worst-case loops live in
  goal concentration, not in the production scheduler (0.153).

## Two uncertainties, kept separate

1. **Monte Carlo (statistical) uncertainty** — seed-to-seed variation
   *within* the stated learner model. Shown as [p10–p90] ranges and
   worst cases above. With 2 seeds per profile cell in this grid,
   cell medians are coarse; profile-level aggregation (36 runs/policy)
   is the reliable resolution. The intervention grid's per-seed tables
   show how misleading 15-run medians can be when cells hop (see
   INTERVENTION-SELECTION.md finding 3).
2. **Model-representation uncertainty** — the learner model may be
   wrong in kind (decay form, mode-factor transfer, no affect, no
   latency, invented assistance interpolation). No interval in any
   artifact covers this. Sensitivity conditions (power-law decay,
   misconception-heavy, ±2× forgetting, no-spacing) probe it by
   *changing the model*, and conclusions are only promoted when they
   survive those changes (Phase 2: the faithful<baseline gap did;
   Phase 3 mechanism rankings mostly did not need to — they were
   already within noise of each other).

Reporting rule adopted: a claim is stated at the strongest level that
survives *both* uncertainties; anything less is labeled
cell-specific or assumption-bound in the text.

## Sensitive conclusions register

| Claim | Survives seeds? | Survives dynamics change? | Status |
| --- | --- | --- | --- |
| Greedy-immediate starves acquisition | yes | yes | robust |
| Quotas guarantee coverage | yes | yes (all grids) | robust |
| Faithful < baseline (tight budgets) | yes | yes (Phase 2 sensitivity) | robust |
| Baseline best overall mastered/hr | yes (medians) | untested vs new dynamics | provisional — B2 assignment |
| Goal weighting helps | only under scarcity | untested | regime-bound |
| Diagnosis/repair effect size | no (seed flips) | n/a (assumption) | undecidable (B4) |
| Adaptive intervention superiority | no (profile flips) | assumption-sensitive | rejected as stated |
