# Experimental teaching policies (P0.2)

Phase 3 adds five benchmark-only teaching policies targeting the
failure modes measured in Phase 2 (RESIDUAL-STARVATION.md): acquisition
starvation, review starvation, repeated-failure loops, session
deadlocks, prerequisite bottlenecks, and uneven receptive/productive
competence. Each is a deliberately simple, explainable mechanism.
The robust grid (ROBUST-EXPERIMENTS.md) is the arbiter — and its
headline is that **simplicity wins**: the transparent pacing baseline
was not beaten overall by any Phase 3 mechanism, though targeted
mechanisms win specific cells. All numbers below are simulation
medians (240 competencies, 45-day horizon, seeds 1–2 unless stated);
none is deployment evidence.

## Mechanism catalog (`research/benchmark/policies.mjs`)

| Policy | Mechanism | Targets |
| --- | --- | --- |
| exp-greedy-immediate | Always pick highest predicted immediate success (PR #3 baseline analogue) | exposes greedy pathology |
| exp-budgeted-repair | Per-10-attempt budgets: ≥3 acquisition, ≤2 repair (streak ≥2 / fresh-fail low-recall), rest due reviews; fallthrough ladder | starvation + loops + exhaustion |
| exp-uncertainty-aware | Expected-gain score + UCB-style bonus 0.5/√(1+attempts); 2/10 acquisition floor | under-observed items, dormant coverage |
| exp-goal-{conversation,reading,everyday,travel} | Goal-weighted expected gain (PR #3 goal names) + 2/10 acquisition floor | goal-conditioned learning, receptive/productive imbalance |
| exp-prereq-sensitive | Introduce only when prerequisites are *demonstrated* (≥2 unaided, ≥2 variants); no introductions while reviews due | prerequisite bottlenecks |

Existing Phase 2 counterfactuals (bounded-quota, diminishing-failure,
expected-gain) remain in the grid for continuity.

## What the robust grid showed (480 runs)

Overall medians (mastered/hr, coverage, failure-loop rate, ret@30d):

| Policy | Mast/hr | Cov | Loops | Ret@30d |
| --- | --- | --- | --- | --- |
| evidence-baseline | **4.378** | 1.0 (min 0.717*) | 0.043 | 0.449 |
| exp-goal-reading | 4.200 | 1.0 (min 0.954) | 0.199 | **0.524** |
| exp-goal-conversation | 3.067 | 1.0 (min 0.838) | 0.199 | 0.477 |
| exp-uncertainty-aware | 2.533 | 1.0 (min 1.0) | 0.119 | 0.476 |
| exp-budgeted-repair | 2.456 | 1.0 (min 0.854) | 0.121 | 0.398 |
| counterfactual-bounded-quota | 2.367 | 1.0 (min 1.0) | 0.109 | 0.394 |
| faithful (production) | 1.667 | 1.0 (min 0.108) | 0.102 | 0.376 |
| exp-greedy-immediate | 0.044 | 0.004 | 0.000† | 0.601† |

\* returning profile at 45d horizon (see ROBUST-EXPERIMENTS.md).
† degenerate: attempts almost nothing; see below.

Per-failure-mode verdicts:

1. **Acquisition starvation.** Quota mechanisms (bounded-quota,
   uncertainty-aware floor, goal floor) guarantee coverage = 1.0 on
   every profile/structure cell including chain — their one robust
   win. Evidence-baseline pacing matches them at this budget except
   returning-at-45d. Greedy-immediate collapses coverage to 1/240:
   optimizing immediate success is acquisition starvation by
   construction, now measured rather than asserted (and its ECE ≈ 0
   shows calibration metrics can be gamed by cowardice — it never
   attempts anything uncertain).
2. **Review starvation.** At feasible scale (R5a) both baseline and
   faithful maintain everything; at rapidForgetting×600 neither can
   (R5b characterization). No Phase 3 policy changed that limit —
   maintenance failure there is budget physics, not scheduling taste.
3. **Repeated-failure loops.** *Selection-side* mechanisms mostly
   failed: budgeted-repair loops 0.121 ≈ faithful 0.102 (its fallthrough
   ladder re-admits failing items via the due pool — a design flaw we
   document rather than tune away silently). Goal policies are worst
   (0.199): concentrating picks multiplies streaks. The loop fix that
   worked was *intervention-side* switching (INTERVENTION-SELECTION.md:
   loops → ~0.006), a Phase 3 architectural distinction the production
   team should note: loops are a teaching-response problem, not only a
   selection problem.
4. **Session-exhaustion deadlocks.** Reference policies can't stall
   while attempted work exists (fallthrough ladders); the faithful
   adapter stalls on chain (coverage 0.117 median, 5 stalls in 8 runs)
   where every quota policy completes. Recovery = guaranteed fallback
   pick; deadlock = exclusion without fallback (contract case C1).
5. **Prerequisite bottlenecks.** exp-prereq-sensitive behaves
   conservatively (introductions wait for demonstrated prerequisites);
   on layered grids it tracks baseline coverage with fewer loops in
   smoke runs but no overall mastered/hr advantage — mastery-sequencing
   strictness buys little once pacing already gates on introduction.
   On chain structures everyone except faithful completes; faithful's
   failure is exclusion+starvation, not prerequisite handling.
6. **Uneven receptive/productive competence.** Goal weighting is a
   disappointment on its own terms: exp-goal-conversation acquires
   *fewer* production competencies (median 83) than modality-blind
   baseline (118.5) or even goal-reading (111), because production
   weights starve the recognition prerequisites and production attempts
   fail more (productive gap × loops). It does narrow the delayed
   productive gap (0.058 vs 0.110) — at the cost of absolute production
   acquisitions and the worst loop rate. Where goal conditioning
   genuinely wins is **scarcity**: limitedTime/microDose/struggling
   mastered/hr multiplies under goal-reading (e.g. microDose 1.33 vs
   baseline 0.0; limitedTime 4.0 vs 0.133), because concentrating scarce
   attempts on high-modeFactor competencies compounds successes. Goal
   weights are a scarcity tool, not a general improvement.
7. **Long-term forgetting / returning learners.** At 45d horizon the
   returning profile (45d gap after day 25) masters ≈0 under every
   policy — a horizon artifact, not a policy result (at 120d the
   baseline completes with ret@30d 0.587, contract R7). Durable
   competence per hour rankings at generous budgets are led by
   baseline/goal-reading; at scarce budgets by goal weighting.

## Simple vs complex — the Phase 3 verdict

- The most complex Phase 3 selector (uncertainty-aware) never beats
  the pacing baseline overall; its exploration bonus is redundant once
  pacing + floors exist.
- Bounded quotas — the simplest mechanism — are the only ones with a
  *guarantee* (coverage 1.0 in every cell). Their mastered/hr cost
  (~45% below baseline median) is the price of the guarantee.
- Evidence-baseline (spacing target + coverage pacing + streak
  parking) remains the strongest overall selector tested. The
  production-relevant gaps that remain are (a) its lack of any
  guarantee under adversarial budgets/topologies, and (b) loops,
  which are better fixed intervention-side (switching) than
  selection-side.

## Recommendations carried to FINDINGS-FOR-PRODUCTION

- Keep pacing + retrievability targeting as the selector core.
- Add a *hard* acquisition floor (quota) as starvation insurance;
  price it honestly (~mastered/hr cost at generous budgets, infinite
  value at hostile ones).
- Treat repeated-failure handling as intervention switching, not
  just re-ranking (see INTERVENTION-SELECTION.md finding 1).
- Do not adopt goal weighting as a default; consider it only under
  explicit time scarcity, with loop monitoring.
- Guarantee a fallback pick under session exclusion (no silent stalls).
