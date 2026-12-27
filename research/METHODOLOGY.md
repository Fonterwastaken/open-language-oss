# Benchmark methodology

## Purpose and independence

This benchmark exists to detect scheduler pathologies that conventional
engineering metrics (exercise accuracy, attempts completed, content
shipped) cannot see. It is independent of the production scheduler in both
directions: changing production code cannot change benchmark truth, and
the benchmark never modifies production behavior. The production
scheduler is evaluated through a read-only adapter; reference policies
live only in `research/benchmark/`.

The known defect motivating the design: with the production curriculum, a
perfect simulated learner completed only **492 of 2,287 competencies after
5,000 attempts** (1,795 unvisited), because previously demonstrated
competencies permanently outscore eligible new ones. Any credible
benchmark must reproduce that failure mode *and* distinguish it from
others (hint dependence, prompt memorization, recognition illusions,
calibration failure). The suite below is built to do both.

## Design principles

1. **Ground-truth separation.** The simulated learner's true state
   (stability, variant familiarity, productive gap) is never exposed to
   policies. Policies receive an estimate-only view built from observed
   outcomes. Inflated-mastery pathologies are therefore measurable
   instead of definitional.
2. **Identical conditions.** Every policy faces the same curriculum
   fixture, learner profile, seeds, time budgets, and probe schedule.
   Differences in outcomes are scheduler effects, not fixture luck;
   seeds are varied and distributions reported.
3. **Delayed, held-out probes.** Success is measured on unseen prompt
   variants (transfer probes), unaided (no hints), at +1/+7/+30/+90 days
   after training ends. Same-session accuracy is recorded only as a
   diagnostic — and as a trap detector.
4. **No composite score.** Metrics are reported side by side with
   distributions (median, p10–p90 across seeds). Trade-offs (e.g.,
   coverage vs retention vs burden) stay visible by construction.
5. **Determinism.** All stochasticity flows from named seeded streams
   (learner, policy, schedule, curriculum). Identical configuration →
   identical metrics, bit-for-bit in derived values.

## Curriculum fixture

Synthetic, rights-cleared, generated (`benchmark/curriculum.mjs`):
seeded prerequisite DAG (1–3 prerequisites, lower-index only), clusters
of 8 (interference structure), modality mix (recall .45 / production .25
/ recognition .20 / pronunciation .10), choice items for recognition,
constructed otherwise, weights 0.8–1.4. Each competency has 2 trained
prompt variants and 2 held-out transfer variants; transfer variants are
never trainable. The fixture is identified by a SHA-256 over its canonical
form and recorded in every output document.

The fixture is deliberately **not** the production Mandarin curriculum.
Claims are fixture-relative. Scale 2,287 approximates the production
curriculum's size for the reproduction configuration only.

**Graph structures (P0.1/P1.2):** prerequisite topology is an
experimental variable via `--structure`: `layered` (default, above),
`chain` (near-total order), `wide` (50% foundations, shallow), and
`clustered` (dense same-cluster prerequisites, interference-heavy).
Residual starvation severity varies by an order of magnitude across
structures (RESIDUAL-STARVATION.md). Hand-built fixtures for minimal
counterexamples use `curriculumFromCompetencies`.

## Policies under test

Common contract (`benchmark/policies.mjs`): a policy exposes
`select(view, rng, ctx) -> {competencyId, variant?, mode?, hint?}` and may
expose `observe(assignment, outcome)` and `estimate(itemView, nowDay)`.
The view contains only outcome-derived estimates, prerequisite-eligibility
flags, clock/budget state, and static curriculum metadata.

| Policy | Kind | Behavior |
| --- | --- | --- |
| sequential | reference | First eligible new item; else lowest estimated recall |
| random-eligible | reference | Uniform over eligible-new ∪ attempted |
| fixed-allocation | reference | Alternating new/review (50/50) |
| leitner | reference | 3 boxes, day thresholds [0,1,3], promote on unaided correct |
| evidence-baseline | reference | Coverage pacing (complete by 75% of horizon) + reviews at estimated recall <0.85, most-overdue first, "establishing" items prioritized, failure-streak deprioritization after 3 |
| open-language-existing-scheduler-faithful | production (adapter) | Real production ranking driven read-only from `dist/` **with session semantics**: seen-list exclusion, 60-pick/day session boundaries, snapshot/restore, loud stalls (no fallback) |
| open-language-existing-scheduler | production (adapter, experimental) | Simplified adapter: `chooseNext` with empty exclusion, fallback pick on null. Kept as an explicitly labeled experimental condition measuring the value of session mechanics |
| counterfactual-bounded-quota | counterfactual (P1.3) | Hard acquisition quota per attempt block; reviews fill the rest |
| counterfactual-diminishing-failure | counterfactual (P1.3) | Priority decays with failure streak; at streak ≥3 the item is parked and its weakest unintroduced prerequisite is served (diagnostic step) |
| counterfactual-expected-gain | counterfactual (P1.3) | Goal-weighted expected recall gain per attempt (production/pronunciation boosted), unlock-aware, failure-damped |

Counterfactuals run only under `--counterfactual` (subset grid) and are
benchmark-only instruments for bounding how much headroom scheduling
choice has. Simulated superiority is not deployment evidence.

All reference policies are benchmark instruments, not production
candidates. The evidence baseline in particular encodes *design
commitments* (anti-starvation pacing, delayed-retrieval priority) so the
production scheduler has a meaningful contrast — its own pacing flaw
(deadlock on attempted-but-never-successful prerequisites) was found by
this benchmark during development and fixed in the baseline; the lesson
is recorded in `policies.mjs`.

### Evaluating a new production scheduler (e.g. Antigravity's fix)

1. Build the branch containing the candidate scheduler (`npm run build`
   produces the `dist/` the adapter imports).
2. Point the adapter at it: `existing-scheduler.mjs` imports
   `POLICY_VERSION`, `chooseNext`, `EvidenceProjection`, `masteryEstimate`
   from `dist/packages/learning-runtime/src/index.js`. A scheduler that
   keeps the `Evidence`/`chooseNext` contract needs **no benchmark
   changes** — only the new build. If the contract changes, adapt
   `existing-scheduler.mjs` (benchmark-side) and record the mapping.
3. Run `npm run benchmark:learning` (reproduction config) and
   `npm run benchmark:compare`; compare against the committed reference
   artifacts. The anti-starvation regression guard
   (`tests/benchmark-starvation.test.mjs`) originally reproduced the
   defect (pre-fix coverage 0.748 at its configuration); the production
   fix (`eef67dd`) raised it to 1.000, and the test now asserts the
   fixed behavior so a recurrence fails CI.

Adapter fidelity notes: the fixture pack maps synthetic `pronunciation`
to production `production` modality (see finding below), uses uniform
20s exercises, 2 variants/competency, milestone chunks of 40.

**Faithful adapter (P0.2, default):** mirrors the app session loop at the
`chooseNext` layer — `exclude` = all exercise ids picked this session
(as in `examples/demo.mjs`), session boundary at 60 picks (production
`restore()` cap) or day rollover, `validSequence`-validated
snapshot/restore, and **no fallback**: an empty ranking increments
`stats.stalls` and returns null (visible in artifacts), never an invented
pick. The simplification is measured as its own condition: faithful <
simplified coverage for slow learners at tight budgets in this fixture
(2-exercise competencies make exclusion far more binding than in
production packs). App-level overlay policies (`planGuidedCourse`
interventions in learner-experience) are **not** exercised — they need
lessons/goals the fixture does not model; see "Future interfaces" below.

## Metrics

All headline metrics derive from **true** learner state at probe times.
"Acquired" = true unaided recall probability ≥ 0.80 on an **unseen**
variant in the competency's own modality at end of training (productive
variant reported separately).

| Metric | Definition | Detects |
| --- | --- | --- |
| Acquired / hour | acquiredOwn (and Prod) count ÷ simulated study hours | The primary objective |
| Retention @1/7/30/90d | Mean true recall prob. (and frac ≥0.8/≥0.5) over acquired set, probed at horizon without further training | Durable learning vs cramming |
| Unaided recall | All probes are unaided; genuine-unaided accuracy tracked separately from hinted/guessed successes | Hint dependence, guessing inflation |
| Transfer gap | Trained-variant recall minus unseen-variant recall (end; and delayed +7d) | Prompt memorization, assessment leakage |
| Productive gap | Recognition-mode minus production-mode true recall (delayed +7d reported) | Recognition mistaken for production |
| Acquisition starvation | Fraction of competencies never attempted; eligible-starved subset (prerequisites attempted, item never reached) | The known defect |
| Coverage funnel (P0.3) | exposed → attempted (coverage) → understood (R≥0.5) → independently recalled (R≥0.8) → mastered (recalled ∧ R≥0.8 @+7d); + retained@30d, cross-modality transfer@+7d, mastered/hr, durable/hr | Exposure masquerading as competence; 100% coverage with poor retention |
| Review starvation | Ever-mastered items decayed <0.3 with no attempt in final 25% of attempts | Neglect after acquisition |
| Time to mastery | Study hours/fonts days until true recall first ≥0.8 (median, p90) | Efficiency of sequencing |
| Coverage | Attempted-ever fraction | Frontier progress |
| Review burden | Review attempts ÷ total attempts | Endless-review pathology; cost per acquisition |
| Failure loops | Attempts inside ≥4-failure streaks ÷ total; max streak; items with ≥5 streak | Corrective-feedback failure |
| Calibration | Brier score + ECE(10 bins) of predicted vs actual on unaided attempts; end-state estimator bias | Overconfidence, lucky-guess mastery |
| Per-profile breakdowns | All metrics per learner profile | One-size-fits-all illusions |
| Sensitivity | Rankings under perturbed learner parameters (forgetting ×0.5/×2, spacing 0, guessing 0.7, productiveGap 0.3) | Model-assumption fragility |

Distributions across seeds: median with p10–p90 (and n). Single-run
values are never presented as findings.

## Adversarial suite

Rigged policies/conditions that look successful naively, each asserting a
specific separating signature (`tests/benchmark-adversarial.test.mjs`,
identical budgets, honest baseline as control):

- **Hint-dependent reviews** — near-perfect unhinted accuracy on
  introductions, true acquisitions collapse (assisted practice builds
  almost no stability). Signature: accuracy ↑, acquired ↓↓.
- **Blocked massed drilling** (10× same variant back-to-back) —
  accuracy ≈0.99, acquisitions and +7d retention collapse.
- **Endless review** — coverage ≤0.2, burden >0.95.
- **Prerequisite blindness** — fewer acquisitions/hour than sequencing
  at equal budget (fragile encoding without foundations).
- **Naive last-outcome estimator** — ECE/Brier far worse than the shared
  estimator (lucky guesses read as mastery).
- **Recognition-strong learner** — productive gap (delayed) widens;
  productive acquisitions fall while recognition metrics look fine.

## Findings (reference runs, 2026-12-27; pre-fix at `edb9d26`, post-fix regenerated on the merged integration tree)

**Reproduction (2,287 competencies, 5,000 attempts, perfect learner):**
existing scheduler coverage **0.548** (1,254 attempted/acquired, review
burden 0.749, 165 eligible-but-unreached) vs evidence baseline coverage
**1.000** (2,287/2,287, burden 0.543). Same failure mode as the prior
production measurement (492/2,287 demonstrated). Magnitudes differ
because the fixture differs (synthetic DAG, 2 exercises/competency,
uniform durations, demonstrated-proxy attempted-based coverage here vs
demonstrated-count there) — the benchmark claims qualitative
reproduction of the mechanism, not the exact production numbers.

Mechanism, for the production track: in `rankCandidates`, a decayed
introduced skill scores retention up to 12.75×weight (× focus multiplier
up to ~2.1) vs acquisition 8–10×weight, so once the introduced backlog
decays, new competencies can lose permanently. The adapter also logs zero
fallbacks/rejected events at this scale — the loop is the scheduler's
own scoring, not adapter error.

**Fix verification (post-fix reference runs):** production commit
`eef67dd` bounds demonstrated-item retention (7.5×weight + 0.5×weight
fluency, below brand-new acquisition at 8×weight + 1×weight) and adds a
deterministic anti-starvation boost. Re-running the identical reference
configuration against the fixed build measures existing-scheduler
coverage **1.000** (2,287/2,287 acquired, review burden 0.543, zero
eligible-starved) — the defect is gone at this scale in this harness.
Caveat: this adapter passes no session exclusion list, so the fix's
`exclude`-driven boost path is not exercised; the measured recovery
comes from the retention bound alone, which is the conservative half of
the fix.

**Residual gap (documented, not asserted):** for a *typical* learner at
a tight budget (600 competencies, 8 days, 1,300 attempts) the fixed
scheduler still covers only 0.52 vs the baseline's 1.00 (burden 0.565
vs 0.167). Introduced-but-unmastered items retain up to 12×weight —
above acquisition — and most items a typical learner touches stay
unmastered, so the slower-learner starvation mechanism persists in
milder form. Both halves are reported; neither is smoothed over.

**Compare suite (240 competencies, 45 days, 10 profiles × 3 seeds):** at
this generous budget the existing scheduler tracks the evidence baseline
on median acquisitions/hour across profiles (post-fix: 5.9 vs 6.9;
sequential 4.1; pre-fix medians were 7.6 vs 7.5 by an upper-median
convention — see reports), and on the typical profile seed 1 they are
level (9.9 vs 9.8/hr). Starvation is scale/budget-dependent: it emerges
when the backlog of decaying introduced items outruns the attempt
budget. Sensitivity runs preserve most orderings under
forgetting/guessing/productive-gap perturbations; removing
spacing-driven stability growth collapses threshold-based acquisition
counts for *all* policies (a threshold artifact of the 0.8 criterion —
mean-recall retention metrics remain informative and are reported
alongside).

**Adapter finding (audio evidence; production integration status
2026-12-27):** the original production `applyEvidence` skipped
`listening`/`pronunciation` competencies entirely (no attempt recorded),
which could re-select pronunciation-only exercises indefinitely. The OSS
integration now records audio attempts, keeps mismatched/unverified audio
out of mastery and confirmed-failure state, and advances listening only
from matching authored practice choices. Pronunciation remains
exposure-only unless the caller supplies an `EvidenceTrust.verifyHumanReview`
callback backed by authenticated reviewer records. The server supports
out-of-band reviewer tokens and a reviewer-only `/api/reviews` endpoint;
attestations bind learner, event, reviewer, review time, and decision, and
ordinary event pushes cannot forge the backing record. Session restore
merges a late committed review and rejects conflicting draft reviews, while
backup preserves the attestation. These are local contract and safety fixes,
not hosted audio launch acceptance or linguistic validation. The benchmark
continues to map fixture pronunciation to production modality deliberately
to isolate scheduling dynamics from modality routing; that mapping is not
evidence of pronunciation validity.

**Residual starvation (P0.1, post-fix):** the demonstrated-item fix holds
for perfect/fast learners, but slow profiles still starve at tight
budgets: at equal budgets the faithful scheduler covers 0.38–0.64 where
the baseline covers 1.00 (600 competencies, 1,300 attempts: struggling
0.378, typical 0.643), closing only at 4–9 attempts/competency. Mechanisms
(introduced-unmastered retention stack, repair loops, rarely-active boost,
exclusion deadlock on narrow frontiers) and structure sensitivity are
analyzed in `research/RESIDUAL-STARVATION.md`; distilled production
findings F1–F8 are in `research/FINDINGS-FOR-PRODUCTION.md`. On the
18-profile × 3-seed grid (240/45d), median mastered/hr is 4.11 (baseline)
vs 1.80 (faithful) at equal median coverage — the residual is a
durability gap, not only a coverage gap. Counterfactuals
(`--counterfactual` grid) bound the headroom: expected-gain leads
mastered/hr (2.756) with the worst failure loops (0.152);
diminishing-failure zeroes loops (0.000) with fragile worst-case
coverage (min 0.125); bounded-quota alone underperforms. No winner is
declared; trade-offs are the result. Sensitivity ordering
faithful < baseline survives all perturbations including power-law
forgetting and misconception-heavy dynamics.

## Uncertainty: Monte Carlo vs model uncertainty

Two different uncertainties attach to every benchmark number, and reports
must not conflate them:

- **Monte Carlo uncertainty** — variation across seeds/profiles given the
  learner model. Reported as distributions (median, p10–p90, min) over
  ≥3 seeds × 18 profiles. More seeds shrink this; it says nothing about
  humans.
- **Model uncertainty** — whether the simulated learner resembles real
  acquisition at all. Addressed by sensitivity conditions, alternative
  dynamics (power-law decay, misconceptions), graph-structure sweeps,
  and adversarial policies — and only ultimately by human data
  (`HUMAN-RESEARCH-PROTOCOL.md`, incl. the calibration section). A
  ranking that flips under a sensitivity condition must be hedged; a
  ranking that survives still carries model uncertainty in full.

## Future interfaces (P1.5, design intent only)

The benchmark contract is deliberately minimal — `select(view)` over an
estimator view, `observe(assignment, outcome)` feedback, curriculum
metadata (prereqs, clusters, modalities, weights, unlock counts) — so
broader architecture components can plug in as *evaluation subjects*
without framework changes. Extension points, designed but **not**
implemented:

- **Language/Competency Graph:** fixture `structure` parameter +
  `curriculumFromCompetencies` already allow arbitrary topologies;
  semantic/construction edges would arrive as new graph generators
  satisfying the same invariants (acyclic-by-index, hash-pinned).
- **Personal Knowledge Graph / probabilistic learner models:** policies
  already consume only estimates; a richer posterior estimator is a
  drop-in `estimate()` replacement (production adapter demonstrates the
  pattern). Interlanguage/misconception state exists in the learner as
  the misconception mechanic; policy-side diagnosis hooks would consume
  `observe()` outcomes only.
- **Goal-conditioned routes:** counterfactual `expected-gain` shows the
  shape (goalWeights over modalities); a goal object on `ctx` is the
  natural extension when production goals are modeled in fixtures.
- **Perceptual learning / automaticity / compositional competence:**
  would appear as new modalities/probe types in the fixture and new
  funnel stages in metrics — additive, no contract break.
- **Independent human experiments:** the calibration protocol defines the
  seam (simulated parameters ← human measurements); human data never
  enters the simulation loop directly.

## Phase 3 extensions (2026-12-27)

- **Interventions (`interventions.mjs`, P0.3):** picks may carry a
  teaching intervention (cost / assistance 0–1 / mode override /
  misconception-decay claim) resolved from a registry merged with
  per-run assumption overrides. Assessment-only interventions are
  rejected for training (integrity guard). The intervention experiment
  (`benchmark:interventions`) holds the selector fixed and varies only
  the intervention-choice rule × assumption sets; conclusions must
  state which assumptions they survive.
- **Robust grids (P0.4, `benchmark:robust`):** policy subset × all 18
  profiles, and × 4 graph structures × stress profiles, with worst-case
  (min/p10/max) reporting and a Pareto frontier over five objectives.
  There is deliberately no composite winner; degenerate frontier
  members (greedy-immediate) are called out when they appear.
- **Regression contract (P0.5):** deterministic BLOCKING invariants
  (completion, session caps, recovery) are separated from
  CHARACTERIZATION bands for known defects; see
  PRODUCTION-REGRESSION-CONTRACT.md. Simulation effectiveness never
  blocks alone.
- **Assessment integrity (P1.1):** adversarial fixtures A1–A8 must keep
  exposing naive-metric traps; failures of a fixture to fire are
  benchmark bugs (see ASSESSMENT-INTEGRITY.md).
- **Uncertainty discipline:** Monte Carlo intervals cover seed
  variation only; model-representation uncertainty is probed by
  changing dynamics (sensitivity conditions), never by widening
  intervals. Claims are promoted only when they survive both.

## Assumptions changelog (versioned)

`BENCHMARK_ASSUMPTIONS_VERSION` (run meta) tracks learner/metric
semantics that affect outputs:

- **learner-v1/v2 (Phases 1–2):** exponential/power decay options,
  misconceptions, spacing sensitivity, graph structures, funnel.
- **learner-v3 (Phase 3):** assistance interpolation (0–1) and
  misconceptionDecay override for interventions; byte-identical
  behavior at assistance ∈ {0,1}.
- **metrics-v2 (Phase 4):** true-state failure-loop metric added
  (streak resets only on unaided success); reported alongside the
  estimator-based counter. Additive only — historical artifacts remain
  comparable, and Phase 3's loop claim is corrected by addendum rather
  than recomputation.

Release evaluation entry point: `npm run benchmark:release-eval`
(see research/RELEASE-EVALUATION.md).

## Reproducibility

- Entrypoints: `npm run benchmark:learning | compare | report`.
- Every output JSON embeds: resolved config, curriculum SHA-256 and seed,
  per-run seeds, policy versions, learner-parameter digest, git HEAD,
  Node/platform, generation timestamp.
- Reference artifacts were first generated at commit `edb9d26`
  (pre-fix scheduler), regenerated post-fix on the merged integration
  tree (production at `eef67dd`), and regenerated again for benchmark v2
  (faithful adapter default, 18 profiles, funnel metrics, structures,
  counterfactual grid; `reference-residual-investigation.json` from
  `investigate-residual.mjs`). Layered-fixture hashes are unchanged
  across revisions, so configs remain comparable; regenerating the same
  commands at the same commit reproduces identical metrics
  (timestamps/wall-times differ). `research/reports/reference-*` are the
  committed instances; other outputs are git-ignored.
- Unit/regression tests run in the normal suite (`npm test`): determinism
  (same seed → identical metrics), DAG/contract/view-isolation checks,
  adversarial signatures, anti-starvation guard, faithful-adapter
  session/boost/resume tests, minimal starvation counterexamples,
  funnel/leakage-guard checks.

## Limitations

1. **Simulated learners are not humans.** Every quantitative claim is
   conditional on LEARNER-MODEL.md assumptions. The model captures
   scheduling-relevant dynamics (spacing, retrieval, forgetting,
   interference, transfer, productive gap) in stylized form; it does not
   capture motivation, instruction quality, L1 effects, or motor-skill
   learning curves. Rankings that flip under sensitivity perturbations
   must not be stated as conclusions (the report flags flips).
2. **Synthetic fixture.** No production-curriculum structure (real
   prerequisite semantics, exercise-type diversity, durations, milestone
   focus effects beyond chunking) and no claim of full-course coverage.
   The 492/2,287 production figure is *not* reproduced numerically; the
   mechanism is.
3. **Exponential forgetting** is a simplification against the
   forgetting-curve literature's preferred power/log fits (registry
   Murre & Dros 2015). Sensitivity multipliers mitigate but do not
   eliminate this.
4. **Hint modeling is load-bearing.** The hintStabilityCapMult=2 cap
   drives the hint-adversary separation; production treats assisted
   evidence as zero memory update, so if anything the benchmark is
   generous to hint-heavy policies. The assumption is documented and
   parameterizable.
5. **No session semantics in the adapter drive.** Production sessions
   exclude recently-seen exercises; the benchmark calls `chooseNext`
   per attempt. Session constraints would change short-run behavior;
   they do not change the long-run scoring imbalance that causes
   starvation, but exact coverage numbers are drive-dependent.
6. **Threshold sensitivity.** "Acquired" uses a fixed 0.8 true-recall
   criterion; acquisition counts compress near parameter extremes
   (see no-spacing sensitivity). Mean-recall metrics are always reported
   alongside.
7. **Estimator simplicity.** Reference policies share one transparent
   estimator; calibration comparisons therefore measure policy-induced
   prediction quality, not estimator sophistication. Production
   calibration uses its own Beta-posterior estimate.
8. **Single curriculum seed in reference artifacts.** Distributions are
   over learner/policy seeds at a fixed fixture seed; fixture-seed
   variation is supported (`--curriculum-seed`) but not in the reference
   set.
9. **No human validation.** Nothing here validates that simulated
   rankings transfer to real learners. That is the job of
   HUMAN-RESEARCH-PROTOCOL.md, which has not been conducted.
10. **Horizon visibility advantage.** Policies receive `ctx.horizonDays`;
    the evidence baseline's pacing uses it, the production scheduler has
    no such input. Baseline-vs-production gaps are therefore not pure
    algorithm gaps (see VALIDITY-AUDIT.md).
11. **Sparse-exercise fixture exaggerates exclusion effects.** Two
    exercises per competency make session exclusion far more binding
    than in production packs; faithful-vs-simplified magnitudes (not
    directions) must be re-measured at production exercise density.
12. **Single learner-state skeleton.** All dynamics variants share one
    stability-per-competency state; structurally different learner
    models (multi-trace, IRT-style) are unrepresented. See the validity
    audit's open items.
