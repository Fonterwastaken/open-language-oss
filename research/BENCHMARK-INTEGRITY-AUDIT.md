# Benchmark integrity audit (P0.5, Phase 4)

Final pre-launch audit of the evaluator itself: can the benchmark be
gamed, where does it mislead, and what changed in Phase 4 to measure
rather than assert the magnitudes. Historical definitions are
preserved; every change is additive and versioned
(`BENCHMARK_ASSUMPTIONS_VERSION` in run meta; currently
`learner-v3+metrics-v2`).

Artifact: `research/reports/reference-integrity-probe.json`.
Reproduce: `node research/benchmark/investigate-integrity.mjs`.

## Assistance handling

- Partial assistance (0<a<1) interpolates success boost, growth, and
  misconception weakening by invented smooth rules (LEARNER-MODEL.md).
  **Status: characterized, not validated.** No human data constrains
  these shapes; intervention rankings involving mid-assistance rungs
  inherit the arbitrariness. Mitigation: assumption-set bracketing for
  the decay claim; dose-response shapes remain an open modeling debt
  (contributor B2).
- Estimator blindness to assisted learning (W1, Phase 3) stands: the
  shared estimator credits introduction only on unaided success.
  Phase 4 verified the fixtures guarding it (A4 hint-everything, R14)
  still fire. **Decision: keep estimator v1 semantics** — changing
  them would void comparability with all Phase 1–3 artifacts; the
  blindness is now a documented, fixture-guarded property rather than
  a silent one.
- **True-state loop metric added (metrics-v2)** after Phase 4 showed
  the estimator loop counter is gameable by assisted successes
  (switching: estimator loops −97%, true loops +55% median). Both
  metrics are reported side by side from now on; Phase 3's F9 loop
  claim is superseded in INTERVENTION-SWITCHING-ROBUSTNESS.md.

## Calibration gaming

Measured: greedy-immediate achieves ECE 0.0009 (240-comp probe) /
0.0018 (120-comp fixture) vs honest baseline 0.187/0.199 at coverage
0.004–0.008, with equal calibration N — it is right because it never
risks anything. **ECE/Brier must never be reported without coverage
and N.** Fixture A9 now pins this. The naive-estimator adversarial
test (ECE inflated by lucky guesses) covers the opposite gaming
direction.

## Horizon-visibility advantage

The evidence baseline paces introductions against `ctx.horizonDays` —
information a production scheduler approximating an open-ended horizon
does not have. Phase 4 probe (true horizon 45d): claimed horizons
22/45/90/180 give mastered/hr 4.93/4.13/4.36/4.36 and coverage
1.0/1.0/0.94/0.94. Knowing the true horizon is *not* optimal (a
shorter assumed horizon paces faster and wins here), but the channel
is real: ±2× mis-specification moves results by ~20%. **Status:
quantified.** Baseline comparisons must carry the caveat that its
pacing uses oracle horizon information; the faithful adapter (no
horizon input) is the production-relevant comparator. No definition
changed (historical comparability), caveat now numeric.

## Policy access to assessment information

Structurally enforced and tested: policies receive only the
estimator-built view (view-isolation test); held-out variant picks
throw; assessment-only interventions throw (phase3 tests); assessment
items in production packs are filtered by the production scheduler
itself (`partition!=='assessment'`, verified in PR #3 runtime).
Remaining surface: run-level aggregates a policy could infer across
picks (counts, rates) — all derived from its own outcomes, i.e.
legitimate feedback, not assessment leakage.

## Reward hacking

Fixture-guarded: coverage theater (A6), hint dependence (A1/A4),
prompt memorization (A2), guessing (A3), easier-mode illusion (A7),
cost hiding (A5), calibration cowardice (A9), naive mastery (A8),
endless review (existing suite). Phase 4 addition: the loop-metric
definitional exploit (assisted resets) is now measurable via
metrics-v2 and pinned by R14. Known unguarded channel: a policy that
optimizes the *probe schedule* itself (e.g. front-loading difficulty
to inflate crossings) — crossings/time-to-communication are
diagnostics, not acceptance metrics, by design.

## Intervention cost accounting

`totals.studyMinutes` is exact (sum of assigned durations), so
per-hour denominators are honest. The daily-budget *gate* uses the
nominal 20s attempt length, so long interventions can overshoot the
daily budget: measured +1.7% over nominal with conversation-heavy
assignments (15.26h vs 15.00h over 30 days), bounded by ≲100s/day.
**Status: characterized, deliberately not "fixed"** — changing the
gate alters every historical run's day boundaries. Production
comparisons using long interventions inherit ≤2% optimistic bias in
attempts/day; flagged wherever such arms appear.

## Circular assumptions (residual list)

1. Assistance interpolation shapes (above).
2. Estimator streak resets on assisted success → loop metric
   definitional component (now dual-reported).
3. Mode-agnostic stability growth (W3): cross-mode practice transfers
   at full strength; productive-gap magnitudes are unreliable in an
   unknown direction.
4. Spacing-growth functional form shared in spirit between learner
   and estimator (both reward spacing): pacing policies that space
   are partly graded by a rubric written in their own image. The
   power-law/no-spacing sensitivity conditions bound, but do not
   eliminate, this circularity.
5. Misconception weakening factors (×0.5/×0.85) set the trap-escape
   economics that repair policies are then measured against.

## Synthetic learner-model limitations (standing)

No affect/motivation/fatigue; no latency/automaticity; no forgetting
of familiarity beyond half-life decay; no L1-transfer structure; talk
of "profiles" is parametric variation, not populations. Phase 4 adds
no new learner features (per scope: no further architecture expansion);
B2 (alternative dynamics) is the sanctioned path.

## Versioning & comparability policy (adopted)

- `BENCHMARK_ASSUMPTIONS_VERSION` (run meta) bumps on any semantics
  change to learner dynamics or metrics: `learner-v3` (Phase 3
  assistance), `metrics-v2` (Phase 4 true loops).
- Additive metrics/fields only within a version; removals/renames
  require a version bump + artifact regeneration note.
- Historical artifacts are never regenerated silently; superseded
  claims get dated addenda (F9 pattern), preserving the record.
