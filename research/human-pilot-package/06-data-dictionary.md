# Data dictionary (pilot export schemas)

Exports are UTF-8 CSV, header row, no quoted fields (field values must
not contain commas/quotes/newlines — enforce at export). One row per
entity-wave as specified. Participant identifiers are pseudonymous
codes (`P-####`); the linkage key to contact details never leaves
study storage (07-privacy.md) and is never exported.

## `participants.csv` (one row per enrolled participant)

| Field | Type | Description |
| --- | --- | --- |
| participant_id | string `P-\d{4}` | Pseudonymous code |
| arm | `A`/`B` (masked until lock) | Randomized arm label |
| stratum_tertile | `T1`/`T2`/`T3` | Baseline-score tertile at randomization |
| availability_band | `weekday`/`weekend` | Self-reported scheduling band |
| baseline_score | float 0–1 | Placement pre-test score |
| enrolled_at | ISO date | Consent date |
| withdrew_at | ISO date or empty | Withdrawal date |
| withdrawal_reason | category or empty | Per 05 taxonomy |
| screening_source | category | Recruitment channel |

## `assessments.csv` (one row per participant-wave)

| Field | Type | Description |
| --- | --- | --- |
| participant_id | string | Link |
| wave | `baseline`/`w1`…`w6`/`post1`/`post7`/`post30` | Assessment wave |
| form_id | string | Parallel form used |
| score_recognition | float 0–1 or empty | MCQ accuracy |
| score_recall | float 0–1 or empty | Cued-recall accuracy |
| score_production | float 0–1 or empty | Auto + rubric composite |
| score_transfer | float 0–1 or empty | Transfer-task composite (+30d mainly) |
| raterκ_flag | bool | Production double-rated? |
| completed_at | ISO datetime | Submission time |
| in_window | bool | Within preregistered window (05) |

## `telemetry_daily.csv` (one row per participant-day, study period)

| Field | Type | Description |
| --- | --- | --- |
| participant_id | string | Link |
| day_index | int 1–42 | Study day (calendar) |
| minutes | float | Logged study minutes that day (≤30 by design) |
| attempts | int | Total attempts |
| introductions | int | First-attempt items (manipulation check) |
| correct_unaided | int | Unaided correct count |
| technical_issue | bool | Day affected by technical failure |

## Derived variables (computed by analysis.mjs, never hand-edited)

- `composite30` = mean(`score_production`, `score_recognition`) at `post30`.
- `adherence` = Σminutes ÷ (30 × days elapsed in study period).
- `coverage_items` = distinct items attempted ÷ pack size (from
  item-level telemetry export if retained; otherwise omitted — see
  08-analysis.md assumptions).

## Missing-data codes

Empty field = not collected/missed wave. `in_window=false` rows are
retained for sensitivity analyses. No imputation at export stage —
imputation lives in the analysis script (08) under preregistered rules.
