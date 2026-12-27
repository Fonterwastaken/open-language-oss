# Human research protocol — validating scheduling with real learners

> **Status: NOT CONDUCTED.** This is a protocol prepared in advance of any
> human data collection. No pilot or confirmatory study described here has
> been run, and no human outcome is claimed anywhere in this repository.
> The protocol exists so that future claims about the learning engine can
> be tested against pre-registered, human evidence rather than simulation.

## Position

Simulation (this benchmark) ranks schedulers under known ground truth.
Only real learners can validate whether those rankings — and the learner
model itself — correspond to human language acquisition. This protocol
defines the smallest credible pilot and the confirmatory follow-up.

## Research questions

- RQ1 (pilot): Is a randomized in-app scheduler comparison feasible —
  recruitment, adherence to prescribed study time, retention to delayed
  testing, and data quality?
- RQ2 (confirmatory): Does the candidate scheduler produce greater
  **unaided productive recall on held-out items at +30 days** than the
  current production scheduler, under **equal study-time budgets**?
- RQ3 (secondary): Effects on receptive knowledge, transfer to unseen
  prompts/contexts, retention slope (+1/+7/+30/+90d), and (subsample)
  spontaneous pronunciation.

## Design (both studies)

- **Design:** two-arm parallel randomized controlled trial, 1:1 allocation,
  stratified by baseline score tercile, allocation concealed server-side.
  Arms differ **only** in the scheduling policy; curriculum content,
  exercise pool, feedback, and UI are identical.
- **Arms:** (A) current production scheduler at trial start (frozen build,
  version recorded); (B) candidate scheduler (benchmark-evaluated before
  human use; version recorded). No other mid-trial changes.
- **Equal time budgets:** prescribed doses (pilot: 20 min/day; confirmatory:
  25 min/day) enforced by the app's session timer for both arms;
  actual engaged minutes logged as the adherence/exposure variable.
  This operationalizes the platform objective: competence per hour, not
  per attempt count.
- **Population:** adults (18+) beginning Mandarin with no prior study of
  Mandarin (self-report + baseline placement floor), recruited from
  university pools and community notices. Exclusions: prior tonal-language
  study >3 months, uncorrected hearing impairment (affects pronunciation
  subsample only — stratify rather than exclude where feasible).
- **Baseline assessment (pre-randomization):** placement test over the
  trial curriculum's entry competencies (must be near floor; used for
  stratification/covariate), prior-language questionnaire, working-memory
  span (secondary covariate), demographics minimal-set.
- **Intervention:** 8 weeks of app use at prescribed dose; curriculum =
  a fixed, rights-cleared beginner Mandarin course segment (the same
  content for both arms; held-out assessment items are *not* part of
  practice pools — assessment leakage is a design exclusion, audited
  before launch with the contributor task T1 procedure).
- **Outcomes:** assessments at end-of-treatment and +1/+7/+30/+90d after
  the final treatment day, automated where possible:
  - **Primary (predefined):** unaided **productive recall** score at +30d
    on held-out items (unseen prompt variants; constructed responses
    scored against a fixed answer key with normalization rules frozen
    before data collection).
  - **Secondary:** receptive recognition score (+30d); transfer tasks
    (novel sentence contexts combining trained units); retention slope
    across +1/+7/+30/+90; genuine-unaided accuracy during treatment
    (process measure, not an outcome claim).
  - **Exploratory subsample:** spontaneous-speech pronunciation ratings
    (timed picture description), scored by ≥2 blinded trained raters;
    report inter-rater reliability (ICC); raters blinded to arm and timepoint.
- **Blinding:** participants are told two study modes are compared (not
  which is hypothesized better); outcome scoring is automated/blinded;
  analysts work from a blinded dataset until the primary analysis is locked.

## Pilot (feasibility) study

- **n = 60** (30/arm). Explicitly **not powered for efficacy**; purposes:
  recruitment/adherence/attrition rates, dose tolerance, assessment
  logistics for delayed tests, variance estimation for confirmatory
  power, and qualitative friction (brief exit survey).
- **Success criteria (predefined):** recruitment ≥ target within window;
  ≥70% of prescribed minutes completed by ≥70% of participants;
  ≥80% retention to +30d assessment; differential attrition between arms
  ≤10 percentage points; assessment completion ≥95% of attended sessions.
- Pilot results are reported as feasibility evidence only; effect
  estimates from the pilot are used for sample-size planning, not as
  efficacy claims.

## Confirmatory study

- **Primary comparison:** Arm B vs Arm A on the primary outcome via ANCOVA
  (outcome ~ arm + baseline score + stratification factors), intention-to-
  treat, two-sided α=0.05.
- **Sample size justification:** powered for a conservative standardized
  effect **d = 0.35** on the primary outcome (deliberately below
  laboratory meta-analytic effects of retrieval/spacing, which are
  inflated by alignment and publication bias — see evidence registry):
  n per arm = 2·(z_{0.975}+z_{0.80})² / d² ≈ 2·(1.96+0.84)²/0.1225 ≈ 128.
  Inflating for 20% attrition by +30d: **≈160/arm, 320 total**. If the
  pilot yields a smaller variance or the minimum important difference is
  redefined, re-estimate before launch and record the change in the
  pre-registration (no silent re-powering after seeing outcomes).
- **Multiplicity:** primary outcome tested first at α=0.05; secondary
  outcomes Holm-adjusted within families (retention, transfer,
  receptive). Exploratory pronunciation is reported with confidence
  intervals, no confirmatory claim.
- **Analysis plan (pre-registered before recruitment):**
  - Estimand: ITT effect of assignment under equal prescribed time.
  - Primary model as above; report adjusted mean difference with 95% CI
    and standardized effect; also absolute (percentage-point) difference.
  - Missing data: multiple imputation under MAR as primary sensitivity;
    pattern-mixture/tipping-point sensitivity if dropout is differential.
  - Per-protocol (≥70% dose) analysis as sensitivity only.
  - Retention slope: mixed-effects model over +1/+7/+30/+90 with arm×time.
  - Moderation (exploratory): baseline tercile, prior-language experience.
  - No interim efficacy looks; one blinded data-quality review allowed.
- **Attrition handling:** retention contacts are arm-identical and
  scripted; delayed assessments are incentivized independent of app use;
  reasons for dropout collected; differential attrition >10pp triggers
  the tipping-point sensitivity as primary interpretation guardrail.

## Ethics, consent, privacy

- **Ethics approval required before recruitment** from an institutional
  research ethics committee (or equivalent IRB); the protocol, consent
  text, and data plan are submitted as-is. No recruitment under this
  protocol without documented approval — none is claimed here.
- **Informed consent:** plain-language information sheet covering purpose,
  randomization, time commitment, delayed tests, audio recording for the
  pronunciation subsample (separate opt-in), withdrawal rights (data
  deletion on request before anonymized analysis lock), and compensation.
- **Legal basis / privacy (EU):** GDPR-compliant processing — pseudonymized
  participant IDs with the linkage key held separately, data minimization
  (no special-category data), EU-based processing/storage, defined
  retention period, participant rights (access/erasure/rectification),
  DPO contact in the information sheet. Voice recordings are personal
  data and are stored/transcribed under the same regime; de-identified
  transcripts only are shared openly, raw audio never.
- **Risk:** minimal (educational software). Main burdens: time, possible
  frustration with difficult retrieval; mitigations: difficulty floors in
  both schedulers, exit survey, right to stop without penalty.
- **Fairness:** waitlist offer — the control arm receives any superior
  candidate scheduler's beginner course after the trial, free.

## Reporting and openness

- Pre-register design, outcomes, and analysis (e.g., OSF) before first
  enrollment; timestamped amendments only.
- **Negative and null results will be published/reported** with the same
  completeness as positive ones; the primary outcome is reported
  regardless of direction.
- Open materials: anonymized analysis dataset (de-identified, no raw
  audio), analysis code, scoring keys, and the exact app/scheduler builds
  (version hashes) deposited with the report.
- Any public claim ("scheduler X improves retention") must cite the
  confirmatory result's effect size and CI — simulation results must
  never be phrased as human findings.

## Timeline sketch (indicative, not a commitment)

Pilot: ethics + build freeze (4–6 wks) → recruit/run 8 wks + 90d follow-up
(~5 mo) → feasibility report. Confirmatory: re-power from pilot variance
→ recruit ~320 → 8 wks treatment + 90d follow-up (~7 mo) → locked
analysis. Durations depend on ethics review and recruitment rates
measured in the pilot; no date is promised here.

## What this protocol deliberately does not do

- It does not run inside the benchmark; human data never feeds back into
  simulated-learner parameters without a separately reviewed modeling
  study (that would be a different protocol).
- It does not measure long-term (6–12 month) retention or real-world
  communicative competence; +90d is the horizon.
- It does not generalize beyond beginner Mandarin adults at the studied
  dose; other populations/languages need their own evidence.
