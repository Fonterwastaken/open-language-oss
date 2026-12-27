# Pilot report template (skeleton — fill with real results post-pilot)

> The pilot report makes **feasibility and calibration claims only**.
> Arm differences are reported as estimates with confidence intervals,
> labeled exploratory. Any efficacy language here is a reporting bug.

## 1. Summary
- Design in one paragraph; registration link/ID; ethics approval ID.
- Feasibility verdict vs go/no-go criteria (§6) — met/not met per item.

## 2. Participants (CONSORT-style flow)
| Stage | n |
|---|---|
| Screening started / eligible / consented / randomized | |
| Received allocated dose (≥1 study day) per arm | |
| Completed post1 / post7 / post30 per arm | |
| Included in primary descriptive set per arm | |
Baseline table by arm (age band, baseline score, tertile, band,
device type) — masked labels until lock note.

## 3. Feasibility outcomes
- Recruitment rate + funnel conversion per stage; screen-out reasons.
- Adherence (mean logged ÷ prescribed minutes) per arm ± SD.
- Attrition per arm + reasons; differential vs 10-point bound.
- Assessment completion + in-window rates per wave.
- Technical-issue days rate; protocol deviations list.

## 4. Exploratory outcome estimates (no efficacy claims)
- +30d composite: unadjusted + adjusted differences with 95% CIs
  (analysis.mjs output attached verbatim + script/input hashes).
- Residual SD → confirmatory sample-size recomputation.
- Production double-rating weighted κ.
- Manipulation check: Arm B introduction share vs spec, per week.

## 5. Calibration note (separate deliverable reference)
- Learner-model parameters refit on pilot telemetry (blinded fit):
  parameter table vs simulation priors; which benchmark orderings
  survive recalibration. (Full calibration report filed separately.)

## 6. Go / no-go for confirmatory phase
| Criterion | Threshold | Observed | Met? |
|---|---|---|---|
| Mean adherence (each arm) | ≥70% | | |
| Attrition differential | ≤10 pp | | |
| Primary completion | ≥80% of randomized | | |
| Leakage audit | clean at launch + no incidents | | |
| Ethics for Phase 2 | approved | | |

## 7. Deviations, incidents, amendments
Chronological log (linkage-key accesses, technical failures,
window breaches, any unblinding events).

## 8. Data & code availability
De-identified dataset DOI/location (post-review), analysis script
hash, preregistration + amendments list.
