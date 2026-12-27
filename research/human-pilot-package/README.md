# Human pilot execution package (P0.6, Phase 4)

Operational package for initiating the exploratory pilot specified in
`research/HUMAN-STUDY-PROTOCOL.md` after launch. **Status: NOT
INITIATED.** No participants recruited, no data collected, no ethics
approval obtained. This package is the paperwork + tooling that makes
the pilot startable in days once approvals land; it fabricates no data
and recruits nobody.

## Contents

| File | Purpose |
| --- | --- |
| `01-recruitment.md` | Announcement texts (short/long), channels, screening funnel |
| `02-eligibility-screening.md` | Inclusion/exclusion checklist + placement pre-test specification |
| `03-consent.md` | Consent form template (institution placeholders) |
| `04-assessments.md` | Baseline, held-out item-writing rules, scoring/blinding, delayed waves, transfer tasks |
| `05-equal-time-and-followup.md` | Dose enforcement, adherence, reminders, visit windows, attrition ops |
| `06-data-dictionary.md` | Export schemas (participants / assessments / telemetry) |
| `07-privacy.md` | Privacy & data-protection requirements checklist |
| `08-analysis.md` + `analysis.mjs` | Preregistered analysis pipeline (runnable; self-test uses labeled synthetic fixture data for code validation only) |
| `09-reporting-template.md` | Pilot report skeleton (feasibility-first, no efficacy claims) |
| `10-negative-results.md` | Negative-result publication procedure |

## Go-live checklist (all boxes required before first enrollment)

- [ ] Host-institution ethics approval obtained (protocol + consent +
      recruitment materials as approved documents).
- [ ] Privacy review completed (07-privacy.md); data-processing
      register entry created; retention/deletion dates scheduled.
- [ ] Pilot preregistered (hypotheses = feasibility criteria +
      calibration aims; primary *confirmatory* hypothesis reserved for
      Phase 2 — see HUMAN-STUDY-PROTOCOL.md).
- [ ] App build frozen: scheduler version string recorded; Arm B quota
      flag implemented and manipulation-checked in staging.
- [ ] Held-out assessment item set written, hashed, and passed the
      disjointness audit (04-assessments.md §audit) signed by someone
      other than the item author.
- [ ] Analysis script self-test passes on the synthetic fixture
      (`node analysis.mjs --selftest`) and is code-reviewed.
- [ ] Compensation amounts/disbursement route confirmed in writing.
- [ ] Recruitment texts approved as part of ethics submission.

## Roles (minimum viable team)

Principal investigator (protocol owner), study coordinator
(recruitment/screening/follow-up), blinded assessor(s) (item scoring;
production double-rating), data manager (pseudonymization keys —
must not be an assessor), analyst (masked-arm until primary lock).

## Hard rules inherited from the protocol

- Pilot reports feasibility/calibration only — no efficacy claims.
- Assessment items never enter the training pool (leakage = stop +
  audit, 04-assessments.md).
- Negative/null results are published (10-negative-results.md).
- Participant data never appears in this repository; exports live in
  the study's approved storage only (07-privacy.md).
