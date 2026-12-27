# Human study protocol — initial post-launch trial (P1.2)

Status: **protocol only**. No participants have been recruited, no data
collected, no ethics approval obtained. This document specifies the
first concrete human study so that, at launch, it can be preregistered
and run without redesigning under time pressure. It instantiates the
calibration-first strategy in HUMAN-RESEARCH-PROTOCOL.md: an
exploratory pilot to establish feasibility and calibrate the
simulation, followed by a powered confirmatory trial — explicitly
separate phases with separate claims.

## Research question

For adult beginners learning Mandarin in the app under an **equal
daily time budget**, does adding a bounded acquisition quota to the
production scheduler increase durable competence per hour of study,
compared with the production scheduler alone?

Rationale (from the independent benchmark, simulation evidence only):
the production scheduler's post-fix build completes acquisition for
fast learners but measurably starves slower learners at scale
(residual starvation, FINDINGS-FOR-PRODUCTION F1/F2); transparent
bounded-quota scheduling completed coverage for all simulated profiles
at the same budgets. Whether that mechanism helps *humans* is unknown
— that is the question. Simulations provide the hypothesis and the
candidate mechanism, **not** an expected human effect size.

## Hypotheses (preregistered before data collection)

- **H1 (primary, confirmatory phase only):** at equal prescribed study
  time (30 min/day app-enforced), the bounded-quota arm achieves a
  higher delayed (+30 day) independent-assessment composite than the
  production-scheduler arm.
- **H2 (secondary):** the bounded-quota arm shows higher acquisition
  coverage (share of curriculum items attempted ≥ once) at equal time.
- **H3 (secondary):** the bounded-quota arm shows a lower
  repeated-failure rate (telemetry: attempts within ≥4-failure streaks
  on the same item, as defined in the benchmark).
- **H0 is a publishable result.** A null or negative result will be
  reported with the same completeness (see Publication commitments).

## Design

Two-arm, parallel, individually randomized controlled trial in the
production app, stratified by baseline placement score (tertiles) and
self-reported daily-availability band. Assessor blinding: outcome
assessments are auto-scored items plus blind-rated production tasks;
raters never see arm assignments; analysts work with arm labels masked
(A/B) until the primary analysis is locked.

- **Arm A (control):** production scheduler exactly as shipped at
  trial start. The scheduler version string is recorded in the
  preregistration and frozen for the trial duration.
- **Arm B (intervention):** identical app/content/exercise pool, with
  one change behind a feature flag: a bounded acquisition quota —
  at least 3 of every 10 attempts are introductions of
  not-yet-attempted eligible items (prerequisites introduced) until
  the curriculum frontier is exhausted; remaining slots use production
  ranking unchanged. (Mechanism = benchmark counterfactual
  `bounded-quota`; implementation is the production agent's, reviewed
  against this specification.)
- **Equal time:** both arms get the same prescribed dose — 30 min/day,
  6 days/week, 6 weeks (18 h prescribed) — enforced by the app's
  session timer, which locks further study each day. Actual logged
  minutes are recorded and used in secondary per-hour analyses;
  adherence deviations are reported by arm.
- **Content:** same Mandarin beginner pack for both arms; curriculum
  version frozen and hashed in the preregistration.

## Participants and recruitment

Inclusion (all required):

- Age ≥ 18 years.
- Fluent English (self-report plus a short screening task) — the app's
  instruction language at launch.
- No prior Mandarin study: self-report of < 2 hours lifetime Mandarin
  instruction **and** below-threshold score on a Mandarin placement
  pre-test (recognition + pinyin familiarity), administered before
  randomization.
- Access to a compatible device with internet for the study duration.
  (Equity limitation acknowledged in §Limitations.)
- Informed consent, including separate optional consent for telemetry
  retention beyond the study and for recontact.

Exclusion: prior participation in any Open Language pilot; concurrent
enrollment in another Mandarin course; inability to complete the
+30-day assessment window.

Recruitment: public call in learner communities and the app's mailing
list once the app is public; screening → consent → placement →
randomization. Community-language targeting is avoided to prevent
demographic stereotyping in sampling; recruitment materials state the
time commitment and compensation plainly.

Compensation: fixed payment per completed assessment visit (baseline,
weekly short probes, +7d, +30d), prorated and **not** contingent on
study adherence or performance, to reduce differential attrition
bias. Amount set after pilot costing; stated in consent.

## Outcomes and assessments

All outcome items are written for assessment, held out from the
training pool, and disjoint by construction (item-id sets hashed and
audited per the T1 leakage-audit procedure before launch). Assessment
delivery is identical across arms; items are unaided (no hints).

- **Primary:** delayed independent-assessment composite at +30 days
  after the 6-week study period: mean of (i) production accuracy on
  held-out items (typed/spoken responses scored against rubrics) and
  (ii) recognition accuracy on held-out items, each 0–1. Production
  responses double-rated blind; inter-rater reliability (weighted κ)
  reported.
- **Secondary:** +7d composite; transfer tasks at +30d (novel-sentence
  comprehension of unseen combinations; constrained sentence
  production from trained components, blind-rated); acquisition
  coverage and failure-loop telemetry; logged minutes (adherence);
  per-hour efficiency (primary composite ÷ logged hours).
- **Manipulation check:** telemetry confirms Arm B actually delivered
  ≥ the quota share of introductions; reported by arm.

Assessment schedule: baseline placement (pre-randomization), weekly
10-minute probes (identical across arms; low-stakes, count as
assessment not training dose), post-study (+1d), +7d, +30d primary.

## Sample size — pilot vs confirmatory (kept strictly separate)

**Exploratory pilot (Phase 1).** Target 60 completers (30/arm).
Purpose: feasibility only — recruitment rate, screening yield,
adherence distribution, attrition by arm, assessment completion,
outcome variance, rater reliability — and calibration data for the
learner model (blinded fit; see HUMAN-RESEARCH-PROTOCOL.md). The pilot
is **not powered for efficacy**; no efficacy claim will be made from
it, and arm differences will be reported as estimates with confidence
intervals.

**Confirmatory trial (Phase 2).** Sized on the pilot's variance, with
this pre-committed worked assumption as the planning default: smallest
effect worth detecting d = 0.35 (a deployment-relevant difference,
chosen on practical grounds — simulations do not supply human effect
sizes), α = 0.05 two-sided, power 0.80:

  n per arm = 2 × (1.96 + 0.84)² / 0.35² ≈ 128 completers/arm.

With 25% anticipated attrition: recruit ≈ 171/arm (342 total). If the
pilot's observed attrition or variance differs materially, the
confirmatory target is recomputed and amended in the registration
*before* confirmatory data collection, with the amendment public.

Go/no-go from pilot to confirmatory (all required): ≥70% mean
adherence in both arms; absolute attrition difference ≤10 points;
primary assessment completion ≥80% of randomized; no unresolved
assessment-leakage audit findings; ethics approval for Phase 2.

## Analysis plan (confirmatory; preregistered)

- **Primary:** intention-to-treat — all randomized participants
  analyzed as randomized. ANCOVA: +30d composite ~ arm + baseline
  placement + stratification factors. Report adjusted mean difference
  with 95% CI and standardized effect. Masked-arm analysis until the
  primary result is locked.
- **Missing data:** primary sensitivity analyses — complete-case and
  multiple imputation under MAR; attrition reported per arm with
  reasons (CONSORT-style flow). Differential attrition >10 points
  triggers a pre-specified tipping-point sensitivity check.
- **Secondary:** same ANCOVA frame; per-hour efficiency uses logged
  minutes; telemetry outcomes analyzed descriptively with CIs.
  Multiplicity: single primary; secondaries reported with unadjusted
  CIs and labeled supportive/exploratory.
- **Exploratory (labeled as such):** heterogeneity by baseline
  tertile (the simulation predicts the quota mechanism matters most
  for slower acquirers — tested as an interaction, not a subgroup
  claim); calibration of the benchmark learner model against pilot
  telemetry.

## Consent, privacy, ethics

- Ethics approval from the host institution's review board **before**
  any recruitment; protocol amendments re-approved and versioned.
- Informed consent covers: study procedures, randomization, time
  commitment, assessment schedule, compensation, telemetry collected,
  data retention period, withdrawal rights (without penalty; data
  deletion on request where legally possible), and optional recontact.
- GDPR-aligned handling (participants may be EU-based): pseudonymized
  participant IDs with the linkage key stored separately; data
  minimization (no precise location, no contact data beyond need);
  encrypted storage; retention limited to the analysis period stated
  in consent; right of access/erasure honored via the study contact.
- No vulnerable populations; no deception; debriefing at +30d
  including arm assignment after primary lock.
- Safety: frustration/failure-loop telemetry monitored weekly;
  stopping rule in the pilot if either arm shows severe distress
  signals in free-text feedback (reviewed blind by the study lead).

## Publication commitments

- Preregistration (hypotheses, arms, outcomes, analysis) timestamped
  before pilot data collection unblinding; confirmatory amendment
  public before Phase 2.
- Results published (journal, registered report, or preprint with
  peer-review submission) **within 12 months of Phase 2 completion
  regardless of direction**, including null/negative results.
- De-identified data, analysis code, and assessment-item manifests
  (hashed IDs + disjointness audit) shared under the project's open
  license, subject to consent scope.

## Limitations

- Simulation-derived hypothesis: the quota mechanism's human effect
  may be null or reversed (e.g., if slower initiation harms motivation
  in ways the learner model does not represent — no affect state).
- Six weeks is short relative to language learning timescales;
  +30d retention is the longest delay funded here.
- Device/internet requirement and online self-selection limit
  generalizability; fluent-English/Mandarin-beginner scope limits
  transport to other L1/L2 pairs.
- Equal-time enforcement measures efficacy under prescribed dose, not
  effectiveness under free use.
- Assessment items are benchmark-style probes; communicative ability
  in open conversation is approximated by transfer tasks, not measured
  directly.
