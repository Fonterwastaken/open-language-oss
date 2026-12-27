# Intervention selection (P0.3)

Scheduling decides *what* to teach; this framework adds *how* — the
teaching intervention attached to each attempt — and measures whether
choosing how adaptively beats repeating similar exercises. All
intervention effects are **explicit, configurable assumptions** in a
simulated learner; none is evidence that the named teaching move works
that way in humans. Simulated superiority here ranks *mechanisms worth
testing*, nothing more.

## Registry

`research/benchmark/interventions.mjs` — each intervention bundles a
time cost, an assistance level (0 = unaided test … 1 = fully assisted;
partial values interpolate success boost, durability growth, and
misconception weakening in `learner.mjs`), an optional practice-mode
override, and an optional targeted misconception-decay claim:

| Intervention | Sec | Assist | Mode | Misconception decay | Aligns with (PR #3 ActivityFormat) |
| --- | --- | --- | --- | --- | --- |
| comprehensible-input | 40 | 1.0 | recognition | — | (native) |
| explicit-explanation | 60 | 1.0 | own | — | metalinguistic-reflection |
| contrastive-examples | 45 | 0.3 | own | 0.70 | contrast-discrimination |
| guided-discovery | 50 | 0.5 | own | 0.80 | (native) |
| recognition-practice | 15 | 0 | recognition | — | recognition |
| cued-recall | 20 | 0 | own | — | cued-recall |
| guided-production | 30 | 0.5 | production | — | (native) |
| independent-production | 25 | 0 | production | — | free-production |
| timed-production | 20 | 0 | production | — | timed-production (partial: no latency model) |
| error-diagnosis | 35 | 0.5 | own | 0.35 | metalinguistic-reflection |
| targeted-repair | 30 | 0.25 | own | 0.45 | (native) |
| conversation | 120 | 0 | production | — | (native) |
| delayed-retrieval | 20 | 0 | own | — | cued-recall (timing variant) |
| transfer-assessment | 30 | 0 | own | — | **assessment-only, rejected for training** |

Defaults encode trade-offs (cheap-but-weak vs expensive-but-strong vs
targeted-but-narrow); no intervention is presumed universally superior.
`transfer-assessment` exists to be refused: assigning it for training
throws, mirroring PR #3's contamination controls and the benchmark's
variant leakage guard.

## Experiment design

Identical base selector (evidence-baseline) for every arm; only the
intervention-choice rule varies — the cleanest isolation of the
switching question:

- `exp-interv-fixed-retrieval` — always cued-recall (≡ evidence-baseline).
- `exp-interv-fixed-input` — input-first exposure alternating with
  unaided tests for not-yet-introduced items, then unaided recall.
- `exp-interv-repeat-same` — fixed intervention per competency
  (recognition / recall / production by curriculum order), never switches.
- `exp-interv-switch-on-fail` — ladder by failure streak:
  0 → cued-recall, 1 → guided-discovery, 2–3 → targeted-repair,
  ≥4 → explicit-explanation.
- `exp-interv-adaptive` — full rule set: input for new items,
  discovery/test alternation while establishing, repair/diagnosis at
  low recall, delayed retrieval when strong, periodic cross-mode
  production for receptive items.

Grid: 5 profiles (typical, struggling, misconceptionProne,
recognitionStrong, slowAcquisition) × 3 seeds × 3 assumption sets.
Assumption sets vary only the diagnosis/repair misconception-decay
claim: `base` (registry), `diagnosis-strong` (error-diagnosis 0.15,
targeted-repair 0.20), `diagnosis-none` (both 0.85 = no targeted
effect beyond assistance). Artifact:
`research/reports/reference-interventions.json` (+ rendered `.md` via
`npm run benchmark:report -- --from …`). Reproduce:
`npm run benchmark:interventions`.

## Results (medians over seeds; mastered/hr, failure-loop rate, ret@30d)

| Profile | Baseline | Fixed-input | Switch-on-fail | Repeat-same | Adaptive |
| --- | --- | --- | --- | --- | --- |
| typical | 4.978 / .042 / .455 | 4.614 / .028 / .459 | **5.230 / .008 / .520** | 4.820 / .037 / .471 | 5.664 / .007 / .524 |
| struggling | 0.356 / .082 / .279 | 0.400 / .057 / .326 | 0.310 / **.006** / .304 | **0.536** / .077 / .323 | 0.535 / .006 / **.378** |
| misconceptionProne | 4.489 / .050 / .458 | 4.350 / .030 / .463 | **4.839 / .009 / .520** | 4.556 / .046 / .471 | 3.961 / .004 / **.583** |
| recognitionStrong | 4.267 / .064 / .461 | 4.218 / .041 / .463 | 4.256 / .006 / .498 | 4.249 / .049 / .505 | 4.188 / .005 / **.589** |
| slowAcquisition | 1.867 / .043 / .394 | 1.731 / .036 / .393 | 2.265 / .005 / .426 | 2.365 / .043 / .389 | **2.581 / .002 / .493** |

## Findings

1. **Switching after failure robustly breaks failure loops.** In every
   profile and every assumption set, switch-on-fail and adaptive cut
   failure-loop rate ~5–10× vs fixed retrieval (e.g. struggling
   0.082 → 0.006), while repeat-same (same intervention mix, no
   switching) matches baseline loops. The loop reduction is caused by
   *changing* intervention after failure (assistance escalation makes
   success attainable and resets the streak), not by the mix alone.
2. **Loop reduction is not the same as efficiency.** Switch-on-fail's
   mastered/hr is +5% to +21% on typical/misconceptionProne/
   slowAcquisition but −13% on struggling, where the expensive
   guided-discovery rung (50s, ~39% of switch-arm minutes on typical)
   eats the budget. Adaptive caps that rung (0.5% of minutes) and pays
   for it with rule complexity — and loses on misconceptionProne
   mastered/hr despite the best ret@30d there. **No arm dominates.**
3. **The diagnosis assumption is currently undecidable.** Assumption
   sets change outcomes only on misconceptionProne (only profile with
   seeded misconceptions), and there the direction flips by seed
   (adaptive seed 2: base 4.85 > strong 2.85 > none 2.54; seed 1:
   none highest). At n=3 seeds the benchmark can neither reward nor
   punish the targeted-repair claim. Switch-on-fail's loop benefit,
   by contrast, is identical across assumption sets — it does not
   depend on the diagnosis claim at all.
4. **Input-first teaching is safe but not free.** Fixed-input matches
   baseline mastered/hr within ±12% with moderately fewer loops —
   solo exposure (40s, weakest trace) neither starves learning (with
   unaided tests interleaved) nor beats retrieval practice.

## Instrumentation lessons (benchmark weaknesses, found by this work)

- **Assisted success is estimator-invisible.** The shared estimator
  credits "introduced" only on unaided success, so pure input/discovery
  ladders deadlock pacing selectors and repair-only branches loop
  below their exit threshold. Both choosers were fixed to alternate
  unaided tests; see ASSESSMENT-INTEGRITY W1. Any production estimator
  design should be checked against fixture A4.
- **Cost must be measured, not asserted.** Switch-on-fail looked free
  per attempt and expensive per hour; conversation looks rich per
  attempt and ruinous per hour (fixture A5). All intervention claims
  in this benchmark are per-hour.

## Limits

- Intervention *effects* (assistance interpolation, decay claims) are
  modeling choices, not measurements; the experiment ranks mechanisms
  under stated assumptions and shows which conclusions are
  assumption-fragile (finding 3).
- No latency/automaticity model: timed-production and fluency claims
  are out of scope (W4). No affect/motivation state: conversation's
  plausible integrative value is represented only as cost + production
  mode, which biases against it — flagged, not hidden.
- One selector underneath: intervention × scheduler interactions
  (e.g. switching under the production scheduler) are untested;
  contributor assignment B4/B5 propose follow-ups.
