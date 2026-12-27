# Findings for the production track (from the independent benchmark)

Distilled, actionable results for whoever owns the production scheduler.
Each finding: mechanism (with production code location), benchmark
evidence (reproducible), suggested direction. **No code is proposed or
patched here** — the benchmark track does not modify production. Suggested
directions are hypotheses the benchmark can then evaluate; simulated
superiority alone is never sufficient grounds for deployment (human
validation per `research/HUMAN-RESEARCH-PROTOCOL.md`).

Evidence base: `research/reports/reference-residual-investigation.json`
(probe: `node research/benchmark/investigate-residual.mjs`),
`research/reports/reference-compare.json` (324-run grid + sensitivity +
counterfactual), counterexamples in
`tests/benchmark-counterexamples.test.mjs`.

---

## F1 (P0) — Unmastered-introduced stack still outscores acquisition

- **Mechanism:** `rankCandidates` (`packages/learning-runtime/src/index.ts`):
  introduced-but-unmastered retention `12w·max(0,.85−r)` (→10.2w) + fresh
  variation `7w` + recent-failure repair `8w` stack to ~25w vs acquisition
  `8w` (brand-new) / `10w` (attempted-not-introduced). The `eef67dd` fix
  bounded only the demonstrated row (7.5w).
- **Evidence:** slow profiles get 23–35% acquisition picks; coverage gaps
  vs same-budget baseline of 0.36–0.71 at 1,300 attempts/600 comps;
  crossover needs 4–9 attempts/competency (RESIDUAL-STARVATION.md).
- **Direction to evaluate:** bound the *total* priority of the
  introduced-unmastered stack relative to acquisition (the same idea as
  the demonstrated bound, applied to the unmastered column), or add an
  explicit acquisition-deficit term. Benchmark counterfactual
  `bounded-quota` shows a hard quota alone is **not** sufficient
  (mastered/hr 0.667 vs baseline 1.867 on subset grid) — quota plus
  retention bounding is the combination to test.

## F2 (P0) — Repair priority has no diminishing returns → failure loops

- **Mechanism:** `recentFailure` adds a flat `+8w` repair component;
  failing the repair re-arms it. No decay with consecutive failures.
- **Evidence:** failure-streak≥4 attempt share 0.128 (faithful) vs 0.002
  (baseline) for struggling learners at equal budget; repair = 42% of all
  picks. Counterexample test asserts this.
- **Direction to evaluate:** decay repair priority with consecutive
  failures and/or park the item and serve its weakest prerequisite
  (diagnostic step). Benchmark-only `diminishing-failure` prototype:
  loops → 0.000, but worst-case coverage fell (min 0.125 on one profile)
  — parking needs a coverage safeguard.

## F3 (P1) — Anti-starvation boost condition rarely true for slow learners

- **Mechanism:** boost requires (a) last two session picks
  demonstrated-only and (b) no urgent repair anywhere. Slow learners
  usually have repair pending and few demonstrated items, so both fail.
- **Evidence:** boost-active picks per 1,300: typical 9, struggling 0,
  slowAcquisition 4, perfect 392.
- **Direction to evaluate:** trigger the boost on an acquisition-deficit
  signal (e.g., introduced-fraction behind elapsed-budget fraction, or
  consecutive non-acquisition picks) rather than demonstrated-only
  history. Any condition change should keep the current demonstrated-pair
  trigger as one disjunct — it demonstrably works for fast learners
  (regression test `tests/benchmark-faithful.test.mjs`).

## F4 (P0) — Session exclusion can deadlock a narrow frontier

- **Mechanism:** `chooseNext`/`rankCandidates` ban all `seen` exercises;
  with one eligible competency (2 exercises in fixture; narrow-but-real
  frontiers exist in production packs) the ranking empties and the
  session deadlocks. App overlays may rescue this in practice — unverified.
- **Evidence:** minimal chain counterexample stalls at pick 24/300
  (faithful) while simplified/baseline complete; 600-chain struggling run
  stalls outright (coverage 0.040).
- **Direction to evaluate:** guarantee a non-empty candidate set at the
  ranking layer (e.g., when the banned-filtered ranking is empty, relax
  exclusion to least-recently-seen), or an explicit session-end rule in
  the caller contract. Also benchmark the app overlay path
  (`planGuidedCourse`) on this fixture class before assuming rescue.

## F5 (P1) — Topology sensitivity: chains are the worst case

- **Evidence:** equal-budget coverage gaps (struggling): chain 0.960,
  layered 0.622, clustered 0.595, wide 0.548. Any scheduling change
  should be evaluated on chain-like subgraphs explicitly, not only on
  the production pack's average topology.
- **Direction:** add chain-frontier cases to the production scheduler's
  own test suite (benchmark provides the seed/configs).

## F6 (P1) — Session exclusion costs coverage in sparse-exercise packs

- **Evidence:** faithful < simplified coverage for every slow profile at
  1,300 attempts (e.g., typical 0.643 vs 0.920). Fixture has 2
  exercises/competency vs many in production, so magnitude is surely
  exaggerated — measure on the real pack before acting.
- **Direction:** if the effect persists at production exercise density,
  consider exclusion windows (ban only last N picks rather than the whole
  session) — note the boost already only reads the last two.

## F7 (P2, informational) — Transfer is never scheduled directly

- Assessment-partition exercises are excluded from ranking (by design),
  and variation only buys fresh trained variants. Cross-context practice
  currently happens only via assessment candidates outside `chooseNext`.
  Benchmark funnel `transferredProd7Count` quantifies the result
  (median 14% of curriculum for the evidence baseline at 240/45d; 7% for
  the production scheduler) — a policy decision, flagged for visibility,
  not a defect claim.

## F8 (P1) — Mastered/hr gap persists even when coverage closes

- **Evidence:** 3-seed × 18-profile grid medians: baseline mastered/hr
  4.111 vs faithful 1.800, at equal median coverage 1.000. Slow-learner
  review timing buys less durable retention per hour.
- **Direction:** this is the metric to watch when evaluating F1/F2
  changes — coverage-only acceptance tests will miss it. The benchmark
  funnel (exposed → attempted → understood → recalled → mastered) is the
  recommended reporting floor for scheduler changes.

---

## What not to conclude from this benchmark

- Simulated learners are not humans; magnitudes (not mechanisms) are
  model-dependent. No finding here, alone, justifies a production change.
- The evidence baseline is a benchmark reference with horizon knowledge
  the production scheduler does not have (see VALIDITY-AUDIT.md); it is a
  measuring stick, not a target design.
- Fixture ≠ production Mandarin curriculum (2 exercises/competency,
  uniform durations, synthetic DAG). Validate F4/F6 magnitudes on the
  real pack.
- Overlay policies in `planGuidedCourse` are unmeasured by this adapter;
  findings scope to the `chooseNext`/session layer.
