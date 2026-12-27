# Analysis specification (pilot; confirmatory inherits with power)

## Primary estimand (confirmatory definition; pilot = descriptive)

Adjusted between-arm difference in the +30-day delayed composite
(mean of production and recognition held-out scores), ITT population,
ANCOVA adjusting for baseline placement score and randomization
strata (tertile, availability band). Estimator: OLS via
`analysis.mjs` (dependency-free; normal-equations solve). Report:
adjusted difference, SE, 95% CI, residual SD, n per arm, plus
unadjusted difference. **Pilot phase reports the same quantities as
estimates with intervals — explicitly not efficacy evidence.**

## Feasibility outcomes (pilot primary purpose)

- Recruitment funnel counts at every stage (01/02) with rates.
- Adherence: mean logged minutes ÷ prescribed (30×42), by arm.
- Attrition overall and by arm; differential vs the ≤10-point
  go/no-go bound; reasons taxonomy counts.
- Assessment completion per wave; in-window rates.
- Outcome variance (residual SD from the ANCOVA fit) → confirmatory
  sample-size recomputation (protocol formula; amendment before
  Phase 2 enrollment if the target changes).
- Production double-rating weighted κ.
- Manipulation check: Arm B introduction share vs spec (≥0.3 of
  attempts while eligible unattempted items remain).

## Missing data

Primary: complete-case (consistent with protocol) with flow counts
making exclusions transparent. Sensitivity (confirmatory): multiple
imputation under MAR; tipping-point check if differential attrition
>10 points. Pilot: report missingness patterns; no imputation claims.

## Masking discipline

Analyst receives `arm` ∈ {A,B} masked until the primary script has
run end-to-end on masked data and outputs are locked (hash + timestamp
in study log). Unmasking is a logged event, not a file rename.

## Reproducibility

- `node analysis.mjs --selftest` must pass before any real run
  (validates OLS recovery on a labeled synthetic fixture).
- Real run: `node analysis.mjs --data <export-dir> --out result.json`;
  record script hash (sha256) + input file hashes in the study log.
- No participant-level data enters this repository at any point.

## Exploratory (labeled as such in all outputs)

- Heterogeneity by baseline tertile (interaction term; the benchmark
  predicts quota benefit concentrates in slower acquirers — tested,
  not assumed).
- Telemetry-derived benchmark calibration (learner-model parameter
  fit) per HUMAN-RESEARCH-PROTOCOL.md — separate deliverable,
  blinded-arm fit preferred.
