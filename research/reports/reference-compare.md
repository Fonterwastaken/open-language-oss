# Learning-engine benchmark — benchmark-compare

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
| Generated at | 2026-12-27T19:39:40.521Z |
| Git HEAD | 82ec36f273693d5502723433617e4edd5e5df183 |
| Node | v22.22.3 (linux/x64) |
| Curriculum | synthetic-benchmark-fixture v1.0.0, size 240, seed 20261227 |
| Curriculum SHA-256 | `172e6c044c08f4a7…` |
| Horizon | 45 days |
| Seeds | 1, 2, 3 |
| Profiles | perfect, typical, fast, struggling, inconsistent, recognitionStrong, rapidForgetting, priorKnowledge, returning, limitedTime, slowAcquisition, durableLearner, heritageLearner, misconceptionProne, highGuessing, microDose, sporadic, lowSpacingBenefit |
| Policies | sequential, random-eligible, fixed-allocation, leitner, evidence-baseline, open-language-existing-scheduler-faithful |
| Runs | 324 |

## Results by policy (median over profiles × seeds, [p10–p90])

| Policy (version) | Acquired own-modality /hr | Coverage | Retention @30d mean R (acquired) | Transfer gap | Review burden | Calibration ECE | Acquisition starvation |
| --- | --- | --- | --- | --- | --- | --- | --- |
| evidence-baseline@1.0.0 | 8.200 [0.467–10.151] | 1.000 [1.000–1.000] | 0.450 [0.197–0.598] | 0.017 [0.001–0.031] | 0.941 [0.846–0.941] | 0.170 [0.145–0.294] | 0.000 [0.000–0.000] |
| fixed-allocation@1.0.0 | 3.769 [0.453–10.080] | 1.000 [0.854–1.000] | 0.366 [0.066–0.649] | 0.018 [0.001–0.051] | 0.941 [0.875–0.941] | 0.380 [0.282–0.430] | 0.000 [0.000–0.146] |
| leitner@1.0.0 | 2.244 [0.102–7.520] | 1.000 [1.000–1.000] | 0.207 [0.009–0.634] | 0.020 [0.001–0.044] | 0.941 [0.844–0.941] | 0.359 [0.304–0.416] | 0.000 [0.000–0.000] |
| open-language-existing-scheduler-faithful@acquisition-5+faithful-session-1 | 5.467 [0.667–8.733] | 1.000 [1.000–1.000] | 0.376 [0.001–0.585] | 0.023 [0.000–0.035] | 0.941 [0.822–0.941] | 0.146 [0.128–0.154] | 0.000 [0.000–0.000] |
| random-eligible@1.0.0 | 4.178 [1.893–5.330] | 0.756 [0.491–0.840] | 0.496 [0.244–0.586] | 0.063 [0.004–0.101] | 0.954 [0.932–0.959] | 0.164 [0.141–0.200] | 0.244 [0.160–0.509] |
| sequential@1.0.0 | 4.170 [0.440–10.222] | 1.000 [1.000–1.000] | 0.376 [0.092–0.641] | 0.018 [0.001–0.053] | 0.941 [0.845–0.941] | 0.388 [0.303–0.439] | 0.000 [0.000–0.000] |

## Coverage vs competence funnel (median counts; % of curriculum)

Coverage means *attempted*. The funnel separates exposure from
understanding, independent recall, durable mastery (recalled AND
retained ≥0.8 at +7d), delayed retention (+30d), and cross-modality
transfer (production recall ≥0.8 at +7d). A policy at 100% coverage
has taught nothing by itself — read the whole row.

| Policy | Exposed | Attempted (coverage) | Understood R≥0.5 | Recalled R≥0.8 | Mastered (+7d) | Retained +30d | Transferred prod +7d | Mastered/hr |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| evidence-baseline@1.0.0 | 240.000 (100%) | 240.000 (100%) | 206.000 (86%) | 175.000 (73%) | 83.000 (35%) | 0.000 (0%) | 31.500 (13%) | 4.111 [0.000–6.164] |
| fixed-allocation@1.0.0 | 240.000 (100%) | 240.000 (100%) | 174.500 (73%) | 78.000 (33%) | 20.000 (8%) | 0.000 (0%) | 10.000 (4%) | 0.889 [0.000–6.929] |
| leitner@1.0.0 | 240.000 (100%) | 240.000 (100%) | 116.000 (48%) | 47.500 (20%) | 2.000 (1%) | 0.000 (0%) | 0.000 (0%) | 0.089 [0.000–5.354] |
| open-language-existing-scheduler-faithful@acquisition-5+faithful-session-1 | 240.000 (100%) | 240.000 (100%) | 197.000 (82%) | 117.000 (49%) | 37.500 (16%) | 0.000 (0%) | 16.000 (7%) | 1.800 [0.000–5.328] |
| random-eligible@1.0.0 | 185.500 (77%) | 181.500 (76%) | 110.000 (46%) | 79.000 (33%) | 54.000 (23%) | 0.000 (0%) | 20.000 (8%) | 2.556 [0.040–4.686] |
| sequential@1.0.0 | 240.000 (100%) | 240.000 (100%) | 181.500 (76%) | 84.000 (35%) | 24.000 (10%) | 0.000 (0%) | 12.000 (5%) | 1.144 [0.000–5.747] |

### Worst-case outcomes (across profiles × seeds)

| Policy | Min coverage | p10 mastered/hr | Max review burden | Max failure-loop rate |
| --- | --- | --- | --- | --- |
| evidence-baseline@1.0.0 | 0.713 | 0.000 | 0.970 | 0.104 |
| fixed-allocation@1.0.0 | 0.463 | 0.000 | 0.970 | 0.193 |
| leitner@1.0.0 | 1.000 | 0.000 | 0.970 | 0.219 |
| open-language-existing-scheduler-faithful@acquisition-5+faithful-session-1 | 0.108 | 0.000 | 0.970 | 0.160 |
| random-eligible@1.0.0 | 0.287 | 0.040 | 0.972 | 0.259 |
| sequential@1.0.0 | 0.521 | 0.000 | 0.970 | 0.206 |

## Acquisition-starvation focus (perfect learner)

Historical defect (pre-fix build): under a perfect learner the
existing scheduler completed only 492 of 2,287 competencies after
5,000 attempts on the production curriculum, because decayed
introduced items permanently outscored new ones. Post-fix rows
below measure the current build on the synthetic fixture; the
below-baseline residual for slower learners is analyzed in
research/RESIDUAL-STARVATION.md:

| Policy | Coverage (median) | Acquired own (median) | Starvation (median) | Review burden (median) |
| --- | --- | --- | --- | --- |
| evidence-baseline | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| fixed-allocation | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| leitner | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| open-language-existing-scheduler-faithful | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| random-eligible | 0.983 [0.957–0.997] | 235.000 | 0.017 [0.003–0.043] | 0.971 [0.970–0.971] |
| sequential | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |

## Head-to-head: existing production scheduler (faithful session adapter) vs evidence baseline

| Learner profile | Existing acquired/hr | Baseline acquired/hr | Existing coverage | Baseline coverage | Existing ECE | Baseline ECE |
| --- | --- | --- | --- | --- | --- | --- |
| durableLearner | 9.200 [7.778–9.271] | 10.267 [10.124–10.480] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.155 [0.153–0.155] | 0.145 [0.142–0.145] |
| fast | 10.667 [10.667–10.667] | 10.667 [10.667–10.667] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.151 [0.145–0.154] | 0.144 [0.142–0.146] |
| heritageLearner | 5.689 [5.298–6.329] | 8.356 [8.284–8.604] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.151 [0.145–0.153] | 0.168 [0.159–0.174] |
| highGuessing | 6.444 [6.267–7.404] | 10.000 [9.218–10.000] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.147 [0.145–0.149] | 0.166 [0.159–0.169] |
| inconsistent | 6.324 [5.349–6.598] | 9.000 [7.821–9.065] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.149 [0.141–0.151] | 0.199 [0.196–0.207] |
| limitedTime | 3.467 [3.040–3.573] | 1.200 [0.987–1.840] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.135 [0.134–0.150] | 0.318 [0.317–0.320] |
| lowSpacingBenefit | 1.778 [1.636–1.813] | 3.467 [3.289–3.787] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.137 [0.135–0.139] | 0.187 [0.186–0.190] |
| microDose | 0.000 [0.000–0.213] | 0.000 [0.000–0.213] | 0.637 [0.614–0.671] | 1.000 [1.000–1.000] | 0.153 [0.143–0.162] | 0.458 [0.444–0.467] |
| misconceptionProne | 5.600 [5.493–5.671] | 8.533 [8.427–8.604] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.147 [0.144–0.151] | 0.166 [0.165–0.167] |
| perfect | 5.363 [5.363–5.363] | 5.363 [5.363–5.363] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.081 [0.081–0.082] | 0.098 [0.098–0.099] |
| priorKnowledge | 6.489 [5.920–7.271] | 9.378 [8.916–10.018] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.153 [0.150–0.154] | 0.160 [0.157–0.168] |
| rapidForgetting | 4.356 [4.320–4.604] | 5.956 [5.849–6.133] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.149 [0.147–0.151] | 0.189 [0.188–0.206] |
| recognitionStrong | 5.467 [5.147–5.467] | 8.133 [8.098–8.311] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.147 [0.143–0.149] | 0.163 [0.162–0.163] |
| returning | 0.000 [0.000–0.000] | 0.000 [0.000–0.000] | 1.000 [1.000–1.000] | 0.717 [0.713–0.720] | 0.147 [0.146–0.150] | 0.183 [0.176–0.194] |
| slowAcquisition | 4.133 [3.387–50.673] | 6.311 [6.276–6.347] | 1.000 [0.287–1.000] | 1.000 [1.000–1.000] | 0.127 [0.092–0.138] | 0.170 [0.163–0.171] |
| sporadic | 6.296 [5.750–6.859] | 9.667 [8.849–9.874] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.143 [0.137–0.144] | 0.231 [0.220–0.238] |
| struggling | 2.311 [1.991–2.596] | 3.511 [3.440–3.582] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.129 [0.124–0.131] | 0.195 [0.189–0.195] |
| typical | 5.733 [5.662–6.124] | 9.111 [8.578–9.644] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.148 [0.145–0.152] | 0.162 [0.153–0.167] |

## Retention by horizon (acquired competencies, mean true recall prob.)

| Policy | @1d | @7d | @30d | @90d |
| --- | --- | --- | --- | --- |
| evidence-baseline@1.0.0 | 0.911 [0.832–0.948] | 0.775 [0.601–0.856] | 0.450 [0.197–0.598] | 0.135 [0.017–0.260] |
| fixed-allocation@1.0.0 | 0.881 [0.789–0.957] | 0.712 [0.442–0.881] | 0.366 [0.066–0.649] | 0.091 [0.001–0.312] |
| leitner@1.0.0 | 0.848 [0.720–0.953] | 0.602 [0.279–0.873] | 0.207 [0.009–0.634] | 0.026 [0.000–0.301] |
| open-language-existing-scheduler-faithful@acquisition-5+faithful-session-1 | 0.891 [0.427–0.944] | 0.722 [0.067–0.849] | 0.376 [0.001–0.585] | 0.096 [0.000–0.252] |
| random-eligible@1.0.0 | 0.928 [0.876–0.943] | 0.802 [0.658–0.846] | 0.496 [0.244–0.586] | 0.160 [0.026–0.251] |
| sequential@1.0.0 | 0.890 [0.799–0.956] | 0.723 [0.467–0.878] | 0.376 [0.092–0.641] | 0.096 [0.004–0.305] |

## Sensitivity to learner-model assumptions

Median acquired/hr under perturbed learner parameters (subset of
profiles/seeds). If the ordering between policies flips under a
perturbation, conclusions from the base model must be hedged.

| Perturbation | Policy | Acquired/hr (median) | Coverage (median) |
| --- | --- | --- | --- |
| forgetting-half | evidence-baseline | 5.067 [3.244–7.107] | 1.000 [1.000–1.000] |
| forgetting-half | open-language-existing-scheduler-faithful | 3.267 [1.902–4.724] | 1.000 [1.000–1.000] |
| forgetting-half | sequential | 1.778 [0.769–3.129] | 1.000 [1.000–1.000] |
| forgetting-double | evidence-baseline | 8.333 [5.596–10.667] | 1.000 [1.000–1.000] |
| forgetting-double | open-language-existing-scheduler-faithful | 6.600 [3.293–9.720] | 1.000 [1.000–1.000] |
| forgetting-double | sequential | 6.200 [1.609–10.667] | 1.000 [1.000–1.000] |
| no-spacing-bonus | evidence-baseline | 0.000 [0.000–0.000] | 1.000 [1.000–1.000] |
| no-spacing-bonus | open-language-existing-scheduler-faithful | 0.000 [0.000–0.000] | 1.000 [1.000–1.000] |
| no-spacing-bonus | sequential | 0.000 [0.000–0.000] | 1.000 [1.000–1.000] |
| high-guessing | evidence-baseline | 7.000 [3.920–10.049] | 1.000 [1.000–1.000] |
| high-guessing | open-language-existing-scheduler-faithful | 4.889 [1.800–7.480] | 1.000 [1.000–1.000] |
| high-guessing | sequential | 4.444 [0.671–8.124] | 1.000 [1.000–1.000] |
| wide-productive-gap | evidence-baseline | 5.756 [3.191–8.631] | 1.000 [1.000–1.000] |
| wide-productive-gap | open-language-existing-scheduler-faithful | 3.644 [2.067–5.533] | 1.000 [1.000–1.000] |
| wide-productive-gap | sequential | 2.622 [0.471–5.769] | 1.000 [1.000–1.000] |
| power-law-forgetting | evidence-baseline | 5.333 [3.169–7.996] | 1.000 [1.000–1.000] |
| power-law-forgetting | open-language-existing-scheduler-faithful | 3.533 [1.693–5.560] | 1.000 [1.000–1.000] |
| power-law-forgetting | sequential | 4.822 [0.529–9.053] | 1.000 [1.000–1.000] |
| misconception-heavy | evidence-baseline | 6.311 [3.631–8.960] | 1.000 [1.000–1.000] |
| misconception-heavy | open-language-existing-scheduler-faithful | 3.867 [1.929–5.618] | 1.000 [1.000–1.000] |
| misconception-heavy | sequential | 2.978 [0.600–5.573] | 1.000 [1.000–1.000] |

## Counterfactual policies vs baselines (subset grid)

Benchmark-only candidate mechanisms against transparent baselines,
on the profiles where residual starvation bites. Simulated
superiority here is NOT evidence for production deployment; it
bounds how much headroom scheduling choice has and which
mechanism buys it. Read trade-offs across columns.

| Policy | Mastered/hr | Coverage | Retained+30 meanR (acq) | Failure-loop rate | Review burden | ECE |
| --- | --- | --- | --- | --- | --- | --- |
| counterfactual-bounded-quota@1.0.0 | 0.667 [0.000–2.889] | 1.000 [1.000–1.000] | 0.315 [0.003–0.420] | 0.119 [0.000–0.135] | 0.941 [0.644–0.941] | 0.252 [0.242–0.456] |
| counterfactual-diminishing-failure@1.0.0 | 1.156 [0.133–2.400] | 1.000 [0.229–1.000] | 0.422 [0.258–0.535] | 0.000 [0.000–0.000] | 0.941 [0.644–0.986] | 0.129 [0.084–0.403] |
| counterfactual-expected-gain@1.0.0 | 2.756 [0.400–5.733] | 1.000 [0.588–1.000] | 0.431 [0.298–0.521] | 0.152 [0.030–0.226] | 0.941 [0.824–0.942] | 0.161 [0.147–0.252] |
| evidence-baseline@1.0.0 | 1.867 [0.000–4.578] | 1.000 [1.000–1.000] | 0.402 [0.276–0.461] | 0.045 [0.000–0.090] | 0.941 [0.644–0.941] | 0.187 [0.162–0.440] |
| open-language-existing-scheduler-faithful@acquisition-5+faithful-session-1 | 0.711 [0.000–2.089] | 1.000 [0.637–1.000] | 0.308 [0.000–0.392] | 0.111 [0.096–0.136] | 0.941 [0.773–0.941] | 0.144 [0.127–0.153] |
| sequential@1.0.0 | 0.489 [0.000–1.822] | 1.000 [0.629–1.000] | 0.348 [0.169–0.404] | 0.167 [0.155–0.183] | 0.941 [0.815–0.941] | 0.395 [0.355–0.434] |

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
