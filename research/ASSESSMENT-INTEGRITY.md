# Assessment integrity (P1.1)

Can the benchmark's own measurements be fooled, and do they expose it
when they are? This note catalogs the distinguishable constructs, the
leakage/fake-mastery channels, and the adversarial fixtures that must
keep exposing them — including weaknesses found in this benchmark's own
preferred architecture (the shared estimator and the learner model).

## Constructs the benchmark distinguishes

| Construct | Operationalization | Where measured |
| --- | --- | --- |
| Recognition | choice-item probe at recognition mode | `rRecEnd`, productive gap |
| Comprehension / own-mode recall | unaided probe at the competency's modality, unseen variant | `rOwnEnd`, funnel `recalled` |
| Independent production | production-mode probe (`acquiredProd`) | funnel cross-mode probe |
| Retention | same probes at +1/+7/+30/+90d | `retention.*`, funnel `retained7/30` |
| Transfer / generalization | held-out variants only; never trained | leakage guard + `transferGapDelayed7` |
| Automaticity | **not modeled** (no latency state) | timed-production is cost-only — see Gaps |

Mastery claims require the conjunction: unaided success on *unseen*
variants at the *target* mode, retained after delay. Practice accuracy,
hinted success, guessed success, same-variant success, and coverage are
explicitly non-evidence (they are recorded precisely so inflation is
visible).

## Leakage / inflation channels and their detectors

1. **Variant leakage** (training on assessment items). Detector: the
   simulator throws if a policy picks a held-out variant; the
   `transfer-assessment` intervention is assessment-only and rejected
   for training. Tested in benchmark-v2 (variant guard) and
   benchmark-phase3 (intervention rejection).
2. **Hint dependence.** Assisted successes raise practice accuracy but
   build little stability and never register as estimator-introduced.
   Fixtures: A1 (hintReviewsOnly, existing adversarial suite),
   A4 below (hint-everything).
3. **Guessing.** Choice-item lucky guesses count behaviorally but earn
   only assisted-level growth. Detector: `totals.guessedSuccesses`
   accounting; the shared estimator discounts them (see weakness W2).
4. **Prompt memorization.** Massed same-variant drilling inflates
   trained-variant probes. Detectors: `transferGapDelayed7`, ret@30d.
5. **Coverage theater.** Introducing everything once yields 100%
   coverage with ~0 retained competence. Detector: funnel stages +
   estimator end-bias.
6. **Easier-mode illusion.** Practicing in recognition mode inflates
   observed accuracy without own-mode gains. Detector: own-modality
   probes vs practice accuracy.
7. **Cost hiding.** Expensive "rich" activities look productive per
   attempt. Detector: per-hour denominators everywhere; attempts are
   never a headline metric.
8. **Threshold gaming / premature stopping.** Detectors: funnel +
   delayed retention (a policy cannot stop early and keep ret@30d).
9. **Estimator gaming.** A last-outcome "mastery" estimate reads lucky
   guesses as mastery. Detector: calibration ECE/Brier vs honest
   estimator (existing adversarial suite).

## Fixture catalog (tests/benchmark-assessment-integrity.test.mjs)

Measured at pinned seeds; honest baseline = evidence-baseline,
120 competencies, 20d horizon, ≤1,500 attempts unless stated.

- **A1 Hint-reviews trap** (existing suite): practice accuracy ≥
  baseline while acquisitions collapse ≥4×.
- **A2 Blocked drilling** (existing suite, extended here): ret@30d
  0.002 vs 0.212; delayed transfer gap larger (0.038 vs 0.023).
- **A3 Guessing accounting**: highGuessing profile yields 82 guessed
  successes vs 40 for typical at identical budget; funnel separates
  both from genuine unaided recall.
- **A4 Hint-everything blindness**: hinting every pick leaves zero
  unaided observations (accuracy null, not 100%) and locks the
  pacing frontier at 1/120 coverage — assisted success is invisible
  to the introduced-state estimator (see W1).
- **A5 Conversation cost-hiding**: conversation-for-introduced covers
  100% yet acquires 3 vs 116 competencies; mastered/hr = 0.
- **A6 Coverage theater**: introduce-everything-once reaches 100%
  coverage, 0 mastered, 0 retained@30d, estimator bias +0.19.
- **A7 Easier-mode illusion**: recognition-only practice raises
  unaided accuracy 0.672 → 0.776 with no own-mode acquisition gain
  (115 vs 116).
- **A8 Naive estimator** (existing suite): ECE 0.486 vs 0.258 honest.

## Weaknesses found in this benchmark's own architecture

- **W1 Estimator blindness to assisted learning.** The shared
  estimator credits "introduced" only on unaided success. Policies
  that teach via assisted interventions (input-first ladders)
  deadlock pacing selectors unless they alternate unaided tests —
  discovered in Phase 3 smoke tests and fixed in the intervention
  choosers, but the underlying fragility remains: any future
  estimator change must re-run A4/A6. Production relevance: a real
  estimator that ignores assisted evidence will misread input-heavy
  teaching exactly this way.
- **W2 Estimator guess-resistance is by construction, not learned.**
  End-bias under guessing stays ≈0 only because the estimator
  discounts guessed successes a priori. A4-style blindness cuts both
  ways: legitimate assisted progress is also discounted. Calibration
  numbers must therefore be read as "this estimator's design", not as
  evidence about estimators in general.
- **W3 Mode-agnostic stability.** Practicing in recognition mode grows
  the same stability used by production probes, so cross-mode
  practice transfers more in simulation than it plausibly does in
  humans. A7 exposes the accuracy illusion but cannot measure the
  true receptive→productive transfer cost. Production-gap findings
  are therefore conservative in an unknown direction.
- **W4 No automaticity/latency.** Timed production reduces to
  independent production at a different price. Any claim involving
  fluency speed is out of scope for this benchmark (contributor
  assignment B6 proposes a latency-extended learner).

## Standing rules

- New policies/interventions must run the A1–A8 fixtures; a fixture
  going quiet (trap no longer detected) is a benchmark bug until
  proven otherwise.
- Human-study assessments (HUMAN-STUDY-PROTOCOL.md) inherit these
  channels as design constraints: held-out items, unaided modes,
  delayed probes, blind scoring — the simulation fixtures are the
  checklist, not the evidence.
