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
| Generated at | 2026-12-27T18:34:10.550Z |
| Git HEAD | edb9d265501bbf880bdd593f355aa08dbfac5020 |
| Node | v22.22.3 (linux/x64) |
| Curriculum | synthetic-benchmark-fixture v1.0.0, size 240, seed 20261227 |
| Curriculum SHA-256 | `172e6c044c08f4a7…` |
| Horizon | 45 days |
| Seeds | 1, 2, 3 |
| Profiles | perfect, typical, fast, struggling, inconsistent, recognitionStrong, rapidForgetting, priorKnowledge, returning, limitedTime |
| Policies | sequential, random-eligible, fixed-allocation, leitner, evidence-baseline, open-language-existing-scheduler |
| Runs | 180 |

## Results by policy (median over profiles × seeds, [p10–p90])

| Policy (version) | Acquired own-modality /hr | Coverage | Retention @30d mean R (acquired) | Transfer gap | Review burden | Calibration ECE | Acquisition starvation |
| --- | --- | --- | --- | --- | --- | --- | --- |
| evidence-baseline@1.0.0 | 6.852 [0.840–10.227] | 1.000 [0.972–1.000] | 0.450 [0.248–0.689] | 0.016 [0.000–0.034] | 0.941 [0.913–0.944] | 0.172 [0.137–0.221] | 0.000 [0.000–0.028] |
| fixed-allocation@1.0.0 | 3.769 [0.520–8.907] | 1.000 [0.979–1.000] | 0.358 [0.087–0.745] | 0.016 [0.000–0.045] | 0.941 [0.891–0.944] | 0.377 [0.215–0.418] | 0.000 [0.000–0.021] |
| leitner@1.0.0 | 2.244 [0.080–5.893] | 1.000 [1.000–1.000] | 0.192 [0.010–0.746] | 0.020 [0.000–0.044] | 0.941 [0.886–0.944] | 0.353 [0.257–0.394] | 0.000 [0.000–0.000] |
| open-language-existing-scheduler@acquisition-5 | 7.600 [2.320–10.467] | 1.000 [0.977–1.000] | 0.438 [0.194–0.715] | 0.011 [0.000–0.026] | 0.941 [0.891–0.944] | 0.153 [0.127–0.165] | 0.000 [0.000–0.023] |
| random-eligible@1.0.0 | 4.267 [1.680–5.462] | 0.762 [0.556–0.886] | 0.499 [0.273–0.662] | 0.059 [0.000–0.093] | 0.954 [0.936–0.961] | 0.164 [0.136–0.192] | 0.237 [0.114–0.444] |
| sequential@1.0.0 | 4.055 [0.480–9.427] | 1.000 [1.000–1.000] | 0.377 [0.128–0.747] | 0.016 [0.000–0.049] | 0.941 [0.886–0.944] | 0.379 [0.253–0.430] | 0.000 [0.000–0.000] |

## Acquisition-starvation focus (perfect learner)

The known production defect: under a perfect learner the existing
scheduler completed only 492 of 2,287 competencies after 5,000 attempts
on the production curriculum, because decayed introduced items
permanently outscore new ones. Same failure mode, synthetic fixture:

| Policy | Coverage (median) | Acquired own (median) | Starvation (median) | Review burden (median) |
| --- | --- | --- | --- | --- |
| evidence-baseline | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| fixed-allocation | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| leitner | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| open-language-existing-scheduler | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| random-eligible | 0.983 [0.957–0.997] | 235.000 | 0.017 [0.003–0.043] | 0.971 [0.970–0.971] |
| sequential | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |

## Head-to-head: existing production scheduler vs evidence baseline

| Learner profile | Existing acquired/hr | Baseline acquired/hr | Existing coverage | Baseline coverage | Existing ECE | Baseline ECE |
| --- | --- | --- | --- | --- | --- | --- |
| fast | 10.667 [10.667–10.667] | 10.667 [10.667–10.667] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.140 [0.134–0.140] | 0.144 [0.142–0.146] |
| inconsistent | 7.889 [6.588–7.978] | 9.000 [7.821–9.065] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.139 [0.136–0.141] | 0.199 [0.196–0.207] |
| limitedTime | 7.600 [6.960–7.600] | 1.200 [0.987–1.840] | 0.738 [0.738–0.764] | 1.000 [1.000–1.000] | 0.157 [0.157–0.160] | 0.318 [0.317–0.320] |
| perfect | 5.363 [5.363–5.363] | 5.363 [5.363–5.363] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.074 [0.074–0.075] | 0.098 [0.098–0.099] |
| priorKnowledge | 9.956 [9.742–10.347] | 9.378 [8.916–10.018] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.159 [0.157–0.161] | 0.160 [0.157–0.168] |
| rapidForgetting | 4.889 [4.818–4.996] | 5.956 [5.849–6.133] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.146 [0.139–0.148] | 0.189 [0.188–0.206] |
| recognitionStrong | 8.933 [8.009–9.716] | 8.133 [8.098–8.311] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.162 [0.160–0.164] | 0.163 [0.162–0.163] |
| returning | 0.000 [0.000–0.000] | 0.000 [0.000–0.000] | 1.000 [1.000–1.000] | 0.717 [0.713–0.720] | 0.171 [0.166–0.174] | 0.183 [0.176–0.194] |
| struggling | 2.711 [2.604–2.853] | 3.511 [3.440–3.582] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.136 [0.134–0.136] | 0.195 [0.189–0.195] |
| typical | 10.000 [9.929–10.178] | 9.111 [8.578–9.644] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.163 [0.162–0.166] | 0.162 [0.153–0.167] |

## Retention by horizon (acquired competencies, mean true recall prob.)

| Policy | @1d | @7d | @30d | @90d |
| --- | --- | --- | --- | --- |
| evidence-baseline@1.0.0 | 0.911 [0.747–0.964] | 0.776 [0.538–0.897] | 0.450 [0.248–0.689] | 0.133 [0.037–0.382] |
| fixed-allocation@1.0.0 | 0.879 [0.728–0.972] | 0.706 [0.444–0.919] | 0.358 [0.087–0.745] | 0.088 [0.003–0.448] |
| leitner@1.0.0 | 0.848 [0.647–0.971] | 0.591 [0.250–0.919] | 0.192 [0.010–0.746] | 0.024 [0.000–0.450] |
| open-language-existing-scheduler@acquisition-5 | 0.907 [0.774–0.965] | 0.762 [0.555–0.905] | 0.438 [0.194–0.715] | 0.127 [0.024–0.409] |
| random-eligible@1.0.0 | 0.928 [0.804–0.955] | 0.808 [0.630–0.879] | 0.499 [0.273–0.662] | 0.163 [0.041–0.358] |
| sequential@1.0.0 | 0.886 [0.744–0.972] | 0.724 [0.492–0.920] | 0.377 [0.128–0.747] | 0.096 [0.010–0.452] |

## Sensitivity to learner-model assumptions

Median acquired/hr under perturbed learner parameters (subset of
profiles/seeds). If the ordering between policies flips under a
perturbation, conclusions from the base model must be hedged.

| Perturbation | Policy | Acquired/hr (median) | Coverage (median) |
| --- | --- | --- | --- |
| forgetting-half | evidence-baseline | 5.067 [3.244–7.107] | 1.000 [1.000–1.000] |
| forgetting-half | open-language-existing-scheduler | 4.467 [2.324–6.982] | 1.000 [1.000–1.000] |
| forgetting-half | sequential | 1.778 [0.769–3.129] | 1.000 [1.000–1.000] |
| forgetting-double | evidence-baseline | 8.333 [5.596–10.667] | 1.000 [1.000–1.000] |
| forgetting-double | open-language-existing-scheduler | 8.178 [5.622–10.578] | 1.000 [1.000–1.000] |
| forgetting-double | sequential | 6.200 [1.609–10.667] | 1.000 [1.000–1.000] |
| no-spacing-bonus | evidence-baseline | 0.000 [0.000–0.000] | 1.000 [1.000–1.000] |
| no-spacing-bonus | open-language-existing-scheduler | 0.000 [0.000–0.000] | 0.502 [0.494–0.612] |
| no-spacing-bonus | sequential | 0.000 [0.000–0.000] | 1.000 [1.000–1.000] |
| high-guessing | evidence-baseline | 7.000 [3.920–10.049] | 1.000 [1.000–1.000] |
| high-guessing | open-language-existing-scheduler | 6.044 [2.631–9.644] | 1.000 [1.000–1.000] |
| high-guessing | sequential | 4.444 [0.671–8.124] | 1.000 [1.000–1.000] |
| wide-productive-gap | evidence-baseline | 5.756 [3.191–8.631] | 1.000 [1.000–1.000] |
| wide-productive-gap | open-language-existing-scheduler | 6.067 [2.484–9.493] | 1.000 [1.000–1.000] |
| wide-productive-gap | sequential | 2.622 [0.471–5.769] | 1.000 [1.000–1.000] |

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
