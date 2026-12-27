# Learning-engine benchmark — benchmark-robust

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
| Generated at | 2026-12-27T20:02:16.037Z |
| Git HEAD | e360ea9d047f0a67873c44890b225cccf4140eed |
| Node | v22.22.3 (linux/x64) |
| Curriculum | synthetic-benchmark-fixture v1.0.0, size 240, seed 20261227 |
| Curriculum SHA-256 | `172e6c044c08f4a7…` |
| Horizon | 45 days |
| Seeds | 1, 2 |
| Profiles | perfect, typical, fast, struggling, inconsistent, recognitionStrong, rapidForgetting, priorKnowledge, returning, limitedTime, slowAcquisition, durableLearner, heritageLearner, misconceptionProne, highGuessing, microDose, sporadic, lowSpacingBenefit |
| Policies | evidence-baseline, open-language-existing-scheduler-faithful, exp-budgeted-repair, exp-uncertainty-aware, exp-greedy-immediate, bounded-quota, exp-goal-conversation, exp-goal-reading |
| Runs | 288 |

## Results by policy (median over profiles × seeds, [p10–p90])

| Policy (version) | Acquired own-modality /hr | Coverage | Retention @30d mean R (acquired) | Transfer gap | Review burden | Calibration ECE | Acquisition starvation |
| --- | --- | --- | --- | --- | --- | --- | --- |
| counterfactual-bounded-quota@1.0.0 | 6.072 [1.000–7.778] | 1.000 [1.000–1.000] | 0.394 [0.083–0.562] | 0.015 [0.002–0.028] | 0.941 [0.858–0.941] | 0.248 [0.228–0.311] | 0.000 [0.000–0.000] |
| evidence-baseline@1.0.0 | 8.311 [0.600–10.222] | 1.000 [1.000–1.000] | 0.449 [0.201–0.562] | 0.016 [0.002–0.032] | 0.941 [0.862–0.941] | 0.170 [0.143–0.279] | 0.000 [0.000–0.000] |
| exp-budgeted-repair@1.0.0 | 5.867 [1.200–7.844] | 1.000 [1.000–1.000] | 0.397 [0.182–0.588] | 0.016 [0.001–0.030] | 0.941 [0.858–0.941] | 0.278 [0.251–0.350] | 0.000 [0.000–0.000] |
| exp-goal-conversation@1.0.0 | 5.289 [2.978–7.067] | 1.000 [1.000–1.000] | 0.477 [0.235–0.610] | 0.043 [0.003–0.057] | 0.941 [0.858–0.941] | 0.174 [0.157–0.226] | 0.000 [0.000–0.000] |
| exp-goal-reading@1.0.0 | 5.556 [3.822–6.733] | 1.000 [1.000–1.000] | 0.524 [0.288–0.630] | 0.033 [0.007–0.054] | 0.941 [0.858–0.941] | 0.143 [0.133–0.238] | 0.000 [0.000–0.000] |
| exp-greedy-immediate@1.0.0 | 0.044 [0.000–0.089] | 0.004 [0.004–0.008] | 0.601 [0.000–0.716] | 0.005 [0.000–0.082] | 1.000 [0.999–1.000] | 0.001 [0.001–0.037] | 0.996 [0.992–0.996] |
| exp-uncertainty-aware@1.0.0 | 4.222 [2.289–5.837] | 1.000 [1.000–1.000] | 0.475 [0.232–0.625] | 0.016 [0.003–0.034] | 0.941 [0.858–0.941] | 0.150 [0.135–0.234] | 0.000 [0.000–0.000] |
| open-language-existing-scheduler-faithful@acquisition-5+faithful-session-1 | 5.644 [0.800–9.244] | 1.000 [1.000–1.000] | 0.376 [0.000–0.551] | 0.023 [0.000–0.035] | 0.941 [0.822–0.941] | 0.147 [0.128–0.155] | 0.000 [0.000–0.000] |

## Coverage vs competence funnel (median counts; % of curriculum)

Coverage means *attempted*. The funnel separates exposure from
understanding, independent recall, durable mastery (recalled AND
retained ≥0.8 at +7d), delayed retention (+30d), and cross-modality
transfer (production recall ≥0.8 at +7d). A policy at 100% coverage
has taught nothing by itself — read the whole row.

| Policy | Exposed | Attempted (coverage) | Understood R≥0.5 | Recalled R≥0.8 | Mastered (+7d) | Retained +30d | Transferred prod +7d | Mastered/hr |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| counterfactual-bounded-quota@1.0.0 | 240.000 (100%) | 240.000 (100%) | 147.500 (61%) | 129.000 (54%) | 48.500 (20%) | 0.000 (0%) | 10.500 (4%) | 2.367 [0.000–5.363] |
| evidence-baseline@1.0.0 | 240.000 (100%) | 240.000 (100%) | 209.000 (87%) | 175.000 (73%) | 83.000 (35%) | 0.000 (0%) | 31.500 (13%) | 4.378 [0.022–6.222] |
| exp-budgeted-repair@1.0.0 | 240.000 (100%) | 240.000 (100%) | 143.000 (60%) | 123.000 (51%) | 47.000 (20%) | 0.000 (0%) | 15.500 (6%) | 2.456 [0.000–5.326] |
| exp-goal-conversation@1.0.0 | 240.000 (100%) | 240.000 (100%) | 119.500 (50%) | 112.500 (47%) | 69.000 (29%) | 0.000 (0%) | 29.500 (12%) | 3.067 [0.089–5.748] |
| exp-goal-reading@1.0.0 | 240.000 (100%) | 240.000 (100%) | 119.000 (50%) | 117.500 (49%) | 84.000 (35%) | 0.000 (0%) | 9.500 (4%) | 4.200 [0.289–5.526] |
| exp-greedy-immediate@1.0.0 | 20.000 (8%) | 1.000 (0%) | 1.000 (0%) | 1.000 (0%) | 1.000 (0%) | 0.000 (0%) | 0.000 (0%) | 0.044 [0.000–0.089] |
| exp-uncertainty-aware@1.0.0 | 240.000 (100%) | 240.000 (100%) | 93.500 (39%) | 89.000 (37%) | 55.000 (23%) | 0.000 (0%) | 18.500 (8%) | 2.533 [0.111–5.393] |
| open-language-existing-scheduler-faithful@acquisition-5+faithful-session-1 | 240.000 (100%) | 240.000 (100%) | 197.000 (82%) | 121.500 (51%) | 35.500 (15%) | 0.000 (0%) | 16.000 (7%) | 1.667 [0.000–5.304] |

### Worst-case outcomes (across profiles × seeds)

| Policy | Min coverage | p10 mastered/hr | Max review burden | Max failure-loop rate |
| --- | --- | --- | --- | --- |
| counterfactual-bounded-quota@1.0.0 | 1.000 | 0.000 | 0.970 | 0.142 |
| evidence-baseline@1.0.0 | 0.717 | 0.022 | 0.970 | 0.101 |
| exp-budgeted-repair@1.0.0 | 0.854 | 0.000 | 0.970 | 0.144 |
| exp-goal-conversation@1.0.0 | 0.838 | 0.089 | 0.970 | 0.300 |
| exp-goal-reading@1.0.0 | 0.954 | 0.289 | 0.970 | 0.272 |
| exp-greedy-immediate@1.0.0 | 0.004 | 0.000 | 1.000 | 0.001 |
| exp-uncertainty-aware@1.0.0 | 1.000 | 0.111 | 0.970 | 0.210 |
| open-language-existing-scheduler-faithful@acquisition-5+faithful-session-1 | 0.108 | 0.000 | 0.970 | 0.153 |

## Pareto frontier (no single winner)

Objectives (policy medians over profiles × seeds): mastered/hr ↑,
durable retained+30d/hr ↑, coverage ↑, failure-loop rate ↓, review
burden ↓. A policy is on the frontier if no other policy is at
least as good on every objective and better on one. Frontier
membership is NOT a recommendation — read the trade-offs in the
tables above (objectives are correlated; medians hide worst cases,
see worst-case table).

Frontier: evidence-baseline@1.0.0, exp-greedy-immediate@1.0.0

| Dominated policy | Dominated by |
| --- | --- |
| open-language-existing-scheduler-faithful@acquisition-5+faithful-session-1 | evidence-baseline@1.0.0 |
| exp-budgeted-repair@1.0.0 | evidence-baseline@1.0.0, exp-uncertainty-aware@1.0.0 |
| exp-uncertainty-aware@1.0.0 | evidence-baseline@1.0.0 |
| counterfactual-bounded-quota@1.0.0 | evidence-baseline@1.0.0 |
| exp-goal-conversation@1.0.0 | evidence-baseline@1.0.0 |
| exp-goal-reading@1.0.0 | evidence-baseline@1.0.0 |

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
| counterfactual-bounded-quota | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| evidence-baseline | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| exp-budgeted-repair | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| exp-goal-conversation | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| exp-goal-reading | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| exp-greedy-immediate | 0.004 [0.004–0.004] | 1.000 | 0.996 [0.996–0.996] | 1.000 [1.000–1.000] |
| exp-uncertainty-aware | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |
| open-language-existing-scheduler-faithful | 1.000 [1.000–1.000] | 240.000 | 0.000 [0.000–0.000] | 0.970 [0.970–0.970] |

## Head-to-head: existing production scheduler (faithful session adapter) vs evidence baseline

| Learner profile | Existing acquired/hr | Baseline acquired/hr | Existing coverage | Baseline coverage | Existing ECE | Baseline ECE |
| --- | --- | --- | --- | --- | --- | --- |
| durableLearner | 9.244 [9.209–9.280] | 10.400 [10.293–10.507] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.155 [0.155–0.155] | 0.143 [0.141–0.145] |
| fast | 10.667 [10.667–10.667] | 10.667 [10.667–10.667] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.149 [0.144–0.154] | 0.144 [0.142–0.146] |
| heritageLearner | 6.089 [5.769–6.409] | 8.467 [8.307–8.627] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.152 [0.151–0.153] | 0.172 [0.169–0.175] |
| highGuessing | 7.044 [6.564–7.524] | 10.000 [10.000–10.000] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.146 [0.145–0.147] | 0.163 [0.158–0.169] |
| inconsistent | 6.495 [6.359–6.632] | 9.041 [9.008–9.073] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.150 [0.150–0.151] | 0.202 [0.196–0.207] |
| limitedTime | 3.533 [3.480–3.587] | 1.067 [0.960–1.173] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.145 [0.137–0.152] | 0.317 [0.317–0.318] |
| lowSpacingBenefit | 1.689 [1.618–1.760] | 3.556 [3.307–3.804] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.135 [0.134–0.136] | 0.188 [0.186–0.191] |
| microDose | 0.000 [0.000–0.000] | 0.133 [0.027–0.240] | 0.658 [0.642–0.675] | 1.000 [1.000–1.000] | 0.158 [0.154–0.163] | 0.455 [0.443–0.466] |
| misconceptionProne | 5.644 [5.609–5.680] | 8.578 [8.542–8.613] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.145 [0.143–0.147] | 0.167 [0.166–0.168] |
| perfect | 5.363 [5.363–5.363] | 5.363 [5.363–5.363] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.082 [0.081–0.082] | 0.098 [0.098–0.099] |
| priorKnowledge | 6.622 [5.947–7.298] | 9.778 [9.458–10.098] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.151 [0.150–0.153] | 0.163 [0.158–0.169] |
| rapidForgetting | 4.333 [4.316–4.351] | 6.067 [5.978–6.156] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.149 [0.147–0.151] | 0.199 [0.191–0.208] |
| recognitionStrong | 5.467 [5.467–5.467] | 8.222 [8.116–8.329] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.148 [0.147–0.150] | 0.163 [0.163–0.163] |
| returning | 0.000 [0.000–0.000] | 0.000 [0.000–0.000] | 1.000 [1.000–1.000] | 0.719 [0.717–0.720] | 0.146 [0.145–0.146] | 0.179 [0.176–0.183] |
| slowAcquisition | 32.754 [9.111–56.397] | 6.289 [6.271–6.307] | 0.554 [0.198–0.911] | 1.000 [1.000–1.000] | 0.105 [0.088–0.123] | 0.166 [0.162–0.169] |
| sporadic | 6.648 [6.367–6.930] | 9.796 [9.693–9.900] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.139 [0.136–0.142] | 0.229 [0.220–0.238] |
| struggling | 2.489 [2.347–2.631] | 3.511 [3.440–3.582] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.130 [0.129–0.131] | 0.191 [0.188–0.194] |
| typical | 5.978 [5.782–6.173] | 9.444 [9.178–9.711] | 1.000 [1.000–1.000] | 1.000 [1.000–1.000] | 0.150 [0.148–0.152] | 0.157 [0.152–0.161] |

## Retention by horizon (acquired competencies, mean true recall prob.)

| Policy | @1d | @7d | @30d | @90d |
| --- | --- | --- | --- | --- |
| counterfactual-bounded-quota@1.0.0 | 0.902 [0.421–0.938] | 0.743 [0.283–0.830] | 0.394 [0.083–0.562] | 0.105 [0.006–0.242] |
| evidence-baseline@1.0.0 | 0.908 [0.843–0.941] | 0.772 [0.617–0.838] | 0.449 [0.201–0.562] | 0.135 [0.018–0.230] |
| exp-budgeted-repair@1.0.0 | 0.904 [0.837–0.941] | 0.747 [0.574–0.845] | 0.397 [0.182–0.588] | 0.107 [0.015–0.265] |
| exp-goal-conversation@1.0.0 | 0.927 [0.866–0.955] | 0.793 [0.653–0.866] | 0.477 [0.235–0.610] | 0.144 [0.025–0.270] |
| exp-goal-reading@1.0.0 | 0.944 [0.871–0.961] | 0.819 [0.687–0.877] | 0.524 [0.288–0.630] | 0.184 [0.040–0.290] |
| exp-greedy-immediate@1.0.0 | 0.968 [0.000–0.979] | 0.877 [0.000–0.917] | 0.601 [0.000–0.716] | 0.224 [0.000–0.374] |
| exp-uncertainty-aware@1.0.0 | 0.939 [0.872–0.956] | 0.811 [0.660–0.873] | 0.475 [0.232–0.625] | 0.138 [0.023–0.280] |
| open-language-existing-scheduler-faithful@acquisition-5+faithful-session-1 | 0.888 [0.158–0.939] | 0.720 [0.001–0.832] | 0.376 [0.000–0.551] | 0.096 [0.000–0.222] |

## Robustness across graph structures

Policy subset × curriculum structures × stress profiles (medians
over profiles × seeds). `Stalls` sums faithful-adapter session
exhaustions (meta.policyStats.stalls) over runs — read with
coverage: a stall-heavy row with low min-coverage is a deadlock
risk, not a rounding error. Monte Carlo variation across seeds
is shown; uncertainty about the learner model itself is NOT in
these intervals (see research/ROBUST-EXPERIMENTS.md).

| Structure | Policy | Coverage (median) | Min coverage | Mastered/hr (median) | Stalls (sum) |
| --- | --- | --- | --- | --- | --- |
| chain | counterfactual-bounded-quota | 1.000 | 1.000 | 1.356 [0.000–3.120] | 0 |
| chain | evidence-baseline | 1.000 | 0.713 | 2.511 [0.000–4.991] | 0 |
| chain | exp-budgeted-repair | 1.000 | 1.000 | 1.444 [0.000–3.213] | 0 |
| chain | exp-greedy-immediate | 0.004 | 0.004 | 0.022 [0.000–0.044] | 0 |
| chain | exp-uncertainty-aware | 1.000 | 1.000 | 1.622 [0.000–3.889] | 0 |
| chain | open-language-existing-scheduler-faithful | 0.117 | 0.021 | 0.000 [0.000–3.044] | 5 |
| clustered | counterfactual-bounded-quota | 1.000 | 1.000 | 1.422 [0.000–3.053] | 0 |
| clustered | evidence-baseline | 1.000 | 0.713 | 2.467 [0.000–5.520] | 0 |
| clustered | exp-budgeted-repair | 1.000 | 1.000 | 1.333 [0.000–3.520] | 0 |
| clustered | exp-greedy-immediate | 0.004 | 0.004 | 0.022 [0.000–0.044] | 0 |
| clustered | exp-uncertainty-aware | 1.000 | 1.000 | 1.556 [0.000–3.449] | 0 |
| clustered | open-language-existing-scheduler-faithful | 1.000 | 1.000 | 1.089 [0.000–2.978] | 0 |
| layered | counterfactual-bounded-quota | 1.000 | 1.000 | 1.289 [0.000–2.933] | 0 |
| layered | evidence-baseline | 1.000 | 0.717 | 2.289 [0.000–5.098] | 0 |
| layered | exp-budgeted-repair | 1.000 | 1.000 | 1.311 [0.000–2.840] | 0 |
| layered | exp-greedy-immediate | 0.004 | 0.004 | 0.044 [0.000–0.044] | 0 |
| layered | exp-uncertainty-aware | 1.000 | 1.000 | 1.733 [0.000–3.702] | 0 |
| layered | open-language-existing-scheduler-faithful | 1.000 | 1.000 | 1.067 [0.000–2.236] | 0 |
| wide | counterfactual-bounded-quota | 1.000 | 1.000 | 1.156 [0.000–2.662] | 0 |
| wide | evidence-baseline | 1.000 | 0.713 | 2.422 [0.000–4.782] | 0 |
| wide | exp-budgeted-repair | 1.000 | 1.000 | 1.311 [0.000–2.782] | 0 |
| wide | exp-greedy-immediate | 0.004 | 0.004 | 0.022 [0.000–0.044] | 0 |
| wide | exp-uncertainty-aware | 1.000 | 1.000 | 1.444 [0.000–3.071] | 0 |
| wide | open-language-existing-scheduler-faithful | 1.000 | 1.000 | 0.911 [0.000–2.262] | 0 |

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
