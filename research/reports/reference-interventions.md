# Learning-engine benchmark — benchmark-interventions

> Independent evaluation of scheduling policies against seeded simulated
> learners on a synthetic, rights-cleared curriculum fixture. Simulated
> learners are engineering tools with a known ground truth; they are not
> human participants, and no human-outcome claim is made from this report.
> There is deliberately no single composite score: acquisition, retention,
> transfer, burden and calibration trade off, and the trade-offs are the
> result. See research/METHODOLOGY.md and the limitations section therein.

## Run configuration

| Field | Value |
| --- | --- |
| Generated at | 2026-12-27T19:54:42.255Z |
| Git HEAD | e360ea9d047f0a67873c44890b225cccf4140eed |
| Node | v22.22.3 (linux/x64) |
| Curriculum | synthetic-benchmark-fixture v1.0.0, size 240, seed 20261227 |
| Curriculum SHA-256 | `172e6c044c08f4a7…` |
| Horizon | 45 days |
| Seeds | 1, 2, 3 |
| Profiles | typical, struggling, misconceptionProne, recognitionStrong, slowAcquisition |
| Policies | evidence-baseline, exp-interv-fixed-input, exp-interv-fixed-retrieval, exp-interv-switch-on-fail, exp-interv-repeat-same, exp-interv-adaptive |
| Runs | 90 |

## Results by policy (median over profiles × seeds, [p10–p90])

| Policy (version) | Acquired own-modality /hr | Coverage | Retention @30d mean R (acquired) | Transfer gap | Review burden | Calibration ECE | Acquisition starvation |
| --- | --- | --- | --- | --- | --- | --- | --- |
| evidence-baseline@1.0.0 | 8.133 [3.547–8.916] | 1.000 [1.000–1.000] | 0.449 [0.288–0.465] | 0.017 [0.012–0.030] | 0.941 [0.941–0.941] | 0.166 [0.161–0.192] | 0.000 [0.000–0.000] |
| exp-interv-adaptive@1.0.0 | 5.297 [1.674–7.967] | 1.000 [1.000–1.000] | 0.524 [0.385–0.589] | 0.019 [0.012–0.031] | 0.924 [0.921–0.929] | 0.286 [0.200–0.344] | 0.000 [0.000–0.000] |
| exp-interv-fixed-input@1.0.0 | 7.718 [3.562–8.626] | 1.000 [1.000–1.000] | 0.458 [0.333–0.468] | 0.019 [0.014–0.034] | 0.937 [0.935–0.937] | 0.174 [0.152–0.197] | 0.000 [0.000–0.000] |
| exp-interv-fixed-retrieval@1.0.0 | 8.133 [3.547–8.916] | 1.000 [1.000–1.000] | 0.449 [0.288–0.465] | 0.017 [0.012–0.030] | 0.941 [0.941–0.941] | 0.166 [0.161–0.192] | 0.000 [0.000–0.000] |
| exp-interv-repeat-same@1.0.0 | 7.092 [4.081–8.393] | 1.000 [1.000–1.000] | 0.471 [0.327–0.505] | 0.018 [0.013–0.028] | 0.940 [0.939–0.940] | 0.167 [0.159–0.189] | 0.000 [0.000–0.000] |
| exp-interv-switch-on-fail@1.0.0 | 6.349 [2.030–7.143] | 1.000 [1.000–1.000] | 0.498 [0.313–0.522] | 0.011 [0.009–0.026] | 0.918 [0.912–0.919] | 0.286 [0.263–0.363] | 0.000 [0.000–0.000] |

## Coverage vs competence funnel (median counts; % of curriculum)

Coverage means *attempted*. The funnel separates exposure from
understanding, independent recall, durable mastery (recalled AND
retained ≥0.8 at +7d), delayed retention (+30d), and cross-modality
transfer (production recall ≥0.8 at +7d). A policy at 100% coverage
has taught nothing by itself — read the whole row.

| Policy | Exposed | Attempted (coverage) | Understood R≥0.5 | Recalled R≥0.8 | Mastered (+7d) | Retained +30d | Transferred prod +7d | Mastered/hr |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| evidence-baseline@1.0.0 | 240.000 (100%) | 240.000 (100%) | 212.000 (88%) | 183.000 (76%) | 92.000 (38%) | 0.000 (0%) | 31.000 (13%) | 4.089 [0.409–4.818] |
| exp-interv-adaptive@1.0.0 | 240.000 (100%) | 240.000 (100%) | 132.000 (55%) | 119.000 (50%) | 89.000 (37%) | 0.000 (0%) | 36.000 (15%) | 3.961 [0.748–5.764] |
| exp-interv-fixed-input@1.0.0 | 240.000 (100%) | 240.000 (100%) | 205.000 (85%) | 174.000 (73%) | 95.000 (40%) | 0.000 (0%) | 30.000 (13%) | 4.218 [0.453–4.615] |
| exp-interv-fixed-retrieval@1.0.0 | 240.000 (100%) | 240.000 (100%) | 212.000 (88%) | 183.000 (76%) | 92.000 (38%) | 0.000 (0%) | 31.000 (13%) | 4.089 [0.409–4.818] |
| exp-interv-repeat-same@1.0.0 | 240.000 (100%) | 240.000 (100%) | 210.000 (88%) | 159.000 (66%) | 90.000 (38%) | 0.000 (0%) | 33.000 (14%) | 4.021 [0.697–4.751] |
| exp-interv-switch-on-fail@1.0.0 | 240.000 (100%) | 240.000 (100%) | 150.000 (63%) | 143.000 (60%) | 96.000 (40%) | 0.000 (0%) | 29.000 (12%) | 4.256 [0.399–5.090] |

### Worst-case outcomes (across profiles × seeds)

| Policy | Min coverage | p10 mastered/hr | Max review burden | Max failure-loop rate |
| --- | --- | --- | --- | --- |
| evidence-baseline@1.0.0 | 1.000 | 0.409 | 0.941 | 0.090 |
| exp-interv-adaptive@1.0.0 | 1.000 | 0.748 | 0.930 | 0.008 |
| exp-interv-fixed-input@1.0.0 | 1.000 | 0.453 | 0.937 | 0.059 |
| exp-interv-fixed-retrieval@1.0.0 | 1.000 | 0.409 | 0.941 | 0.090 |
| exp-interv-repeat-same@1.0.0 | 1.000 | 0.697 | 0.941 | 0.085 |
| exp-interv-switch-on-fail@1.0.0 | 1.000 | 0.399 | 0.920 | 0.015 |

## Pareto frontier (no single winner)

Objectives (policy medians over profiles × seeds): mastered/hr ↑,
durable retained+30d/hr ↑, coverage ↑, failure-loop rate ↓, review
burden ↓. A policy is on the frontier if no other policy is at
least as good on every objective and better on one. Frontier
membership is NOT a recommendation — read the trade-offs in the
tables above (objectives are correlated; medians hide worst cases,
see worst-case table).

Frontier: exp-interv-switch-on-fail@1.0.0, exp-interv-adaptive@1.0.0

| Dominated policy | Dominated by |
| --- | --- |
| evidence-baseline@1.0.0 | exp-interv-fixed-input@1.0.0, exp-interv-switch-on-fail@1.0.0 |
| exp-interv-fixed-input@1.0.0 | exp-interv-switch-on-fail@1.0.0 |
| exp-interv-fixed-retrieval@1.0.0 | exp-interv-fixed-input@1.0.0, exp-interv-switch-on-fail@1.0.0 |
| exp-interv-repeat-same@1.0.0 | exp-interv-fixed-input@1.0.0, exp-interv-switch-on-fail@1.0.0 |

## Retention by horizon (acquired competencies, mean true recall prob.)

| Policy | @1d | @7d | @30d | @90d |
| --- | --- | --- | --- | --- |
| evidence-baseline@1.0.0 | 0.911 [0.881–0.915] | 0.775 [0.676–0.787] | 0.449 [0.288–0.465] | 0.137 [0.046–0.142] |
| exp-interv-adaptive@1.0.0 | 0.924 [0.902–0.940] | 0.817 [0.735–0.847] | 0.524 [0.385–0.589] | 0.188 [0.104–0.260] |
| exp-interv-fixed-input@1.0.0 | 0.912 [0.890–0.916] | 0.780 [0.711–0.788] | 0.458 [0.333–0.468] | 0.140 [0.060–0.147] |
| exp-interv-fixed-retrieval@1.0.0 | 0.911 [0.881–0.915] | 0.775 [0.676–0.787] | 0.449 [0.288–0.465] | 0.137 [0.046–0.142] |
| exp-interv-repeat-same@1.0.0 | 0.914 [0.887–0.921] | 0.785 [0.702–0.797] | 0.471 [0.327–0.505] | 0.154 [0.066–0.206] |
| exp-interv-switch-on-fail@1.0.0 | 0.923 [0.885–0.931] | 0.808 [0.690–0.821] | 0.498 [0.313–0.522] | 0.167 [0.058–0.187] |

## Intervention selection under assumption sets

Main runs use the registry-default assumptions; bracket sets vary
the diagnostic/repair misconception-effect claim (see
research/INTERVENTION-SELECTION.md). A conclusion about switching
interventions is only as good as the sets it survives. Simulated
learners have no latency model: timed/automaticity interventions
are represented by cost/assistance only.

### Assumptions: base (registry defaults)

| Policy | Mastered/hr | Coverage | Retained+30 meanR (acq) | Failure-loop rate | Switches after failure (median) |
| --- | --- | --- | --- | --- | --- |
| evidence-baseline | 4.089 [0.409–4.818] | 1.000 [1.000–1.000] | 0.449 [0.288–0.465] | 0.050 [0.041–0.079] | 0.000 |
| exp-interv-adaptive | 3.961 [0.748–5.764] | 1.000 [1.000–1.000] | 0.524 [0.385–0.589] | 0.005 [0.002–0.007] | 839.000 |
| exp-interv-fixed-input | 4.218 [0.453–4.615] | 1.000 [1.000–1.000] | 0.458 [0.333–0.468] | 0.036 [0.028–0.057] | 17.000 |
| exp-interv-fixed-retrieval | 4.089 [0.409–4.818] | 1.000 [1.000–1.000] | 0.449 [0.288–0.465] | 0.050 [0.041–0.079] | 0.000 |
| exp-interv-repeat-same | 4.021 [0.697–4.751] | 1.000 [1.000–1.000] | 0.471 [0.327–0.505] | 0.046 [0.038–0.072] | 0.000 |
| exp-interv-switch-on-fail | 4.256 [0.399–5.090] | 1.000 [1.000–1.000] | 0.498 [0.313–0.522] | 0.007 [0.004–0.010] | 884.000 |

### Assumptions: diagnosis-strong

| Policy | Mastered/hr | Coverage | Retained+30 meanR (acq) | Failure-loop rate | Switches after failure (median) |
| --- | --- | --- | --- | --- | --- |
| evidence-baseline | 4.089 [0.409–4.818] | 1.000 [1.000–1.000] | 0.449 [0.288–0.465] | 0.050 [0.041–0.079] | 0.000 |
| exp-interv-adaptive | 3.515 [0.748–5.764] | 1.000 [1.000–1.000] | 0.524 [0.385–0.588] | 0.005 [0.002–0.007] | 839.000 |
| exp-interv-fixed-input | 4.218 [0.453–4.615] | 1.000 [1.000–1.000] | 0.458 [0.333–0.468] | 0.036 [0.028–0.057] | 17.000 |
| exp-interv-fixed-retrieval | 4.089 [0.409–4.818] | 1.000 [1.000–1.000] | 0.449 [0.288–0.465] | 0.050 [0.041–0.079] | 0.000 |
| exp-interv-repeat-same | 4.021 [0.697–4.751] | 1.000 [1.000–1.000] | 0.471 [0.327–0.505] | 0.046 [0.038–0.072] | 0.000 |
| exp-interv-switch-on-fail | 4.220 [0.399–5.090] | 1.000 [1.000–1.000] | 0.498 [0.313–0.522] | 0.007 [0.004–0.010] | 876.000 |

### Assumptions: diagnosis-none

| Policy | Mastered/hr | Coverage | Retained+30 meanR (acq) | Failure-loop rate | Switches after failure (median) |
| --- | --- | --- | --- | --- | --- |
| evidence-baseline | 4.089 [0.409–4.818] | 1.000 [1.000–1.000] | 0.449 [0.288–0.465] | 0.050 [0.041–0.079] | 0.000 |
| exp-interv-adaptive | 3.075 [0.748–5.764] | 1.000 [1.000–1.000] | 0.524 [0.385–0.589] | 0.005 [0.002–0.007] | 839.000 |
| exp-interv-fixed-input | 4.218 [0.453–4.615] | 1.000 [1.000–1.000] | 0.458 [0.333–0.468] | 0.036 [0.028–0.057] | 17.000 |
| exp-interv-fixed-retrieval | 4.089 [0.409–4.818] | 1.000 [1.000–1.000] | 0.449 [0.288–0.465] | 0.050 [0.041–0.079] | 0.000 |
| exp-interv-repeat-same | 4.021 [0.697–4.751] | 1.000 [1.000–1.000] | 0.471 [0.327–0.505] | 0.046 [0.038–0.072] | 0.000 |
| exp-interv-switch-on-fail | 4.255 [0.399–5.090] | 1.000 [1.000–1.000] | 0.498 [0.313–0.521] | 0.007 [0.004–0.010] | 876.000 |

## Caveats

- Synthetic fixture curriculum, not the production Mandarin course;
  coverage/competency counts are fixture-relative.
- Learner models are parametric simulators with documented assumptions
  (research/LEARNER-MODEL.md), not validated against human data.
- Exponential forgetting is a simplification (see evidence registry);
  sensitivity runs probe ranking stability under parameter changes.
- The existing-scheduler rows evaluate the production scheduler as-is
  on this branch, through the read-only adapter; they are not a
  proposed scheduler, and no production code was changed by this benchmark.
