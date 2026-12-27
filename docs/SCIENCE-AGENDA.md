# Scientific agenda

Status: agenda and measurement design only. **No learning-efficacy claims are
made by this document**, and no result below should be cited as evidence that
Open Language improves learning. There is, as of this snapshot, no learner
outcome data in either public repo.

## What the system currently is (implementation facts)

- A competence-graph curriculum model: units → competencies (by modality)
  with prerequisites; `validatePack` enforces acyclicity and coverage.
- Evidence-based learner state: independent retrieval counts toward
  `demonstrated` (≥2 unassisted correct on ≥2 distinct exercises);
  guided/probe/spelling-supplied attempts never grant mastery; confidence
  < 0.7 records unverified exposure only.
- Scheduling: spaced-retrieval memory model (transparent half-life baseline,
  explicitly *not* FSRS), diagnostic hypotheses from authored error
  patterns, repair-before-progress loops, and transfer checks on held-out
  assessment contexts that never appear in practice.
- Outcome vocabulary already exists in code (`retentionWindows`,
  `delayedWrittenRecall`, `durableProduction`) but is uncalibrated against
  human data.

## Hypotheses to test (project-specific, not established findings)

1. Competence-per-hour is a better optimization target than content volume
   or streaks; the scheduler's repair/diagnosis weighting should increase it.
2. Separating guided practice from independent evidence prevents inflated
   mastery estimates relative to a single mixed score.
3. Delayed, novel-context assessment (assessment partition) predicts
   retention/transfer better than practice accuracy.
4. For Mandarin specifically: separating Hanzi vs Pinyin response channels
   and treating tone-sandhi surface forms explicitly reduces misdiagnosis
   compared with a single written channel.
5. Agent-contributed, dually-reviewed materials can match maintainer-authored
   materials on held-out assessment quality — *if* provenance and review
   gates hold. This is untested.

Established literatures the project builds on (retrieval practice, spacing,
corrective feedback, transfer-appropriate processing) are real research
areas, but **specific citations must be verified against primary sources
before they are quoted in public copy**. No citations are asserted here
deliberately.

## Measurement architecture (design targets)

Primary metric: **independently assessed competence gained per hour of
learning**, measured on held-out assessment items, not practice completion.

Supporting measures: retention at 7 and 30 days on novel contexts; hint and
translation dependence; error recurrence after repair; time-to-demonstrated
per competency; transfer to unfamiliar scenarios (course-variant/immersive
cues already exist as item types).

Privacy constraints: consent-based, minimal collection, no learner free-text
or audio leaving the device by default, aggregate reporting with small-cell
suppression. Participant records are excluded from both public repos by
design (`RELEASE-SCOPE.md` in OSS; README here).

## Pilot study protocol (to be run with recruited humans)

1. Recruit consenting adult beginners of Mandarin (target n set by a power
   analysis once a primary outcome is fixed; do not simulate participants).
2. Baseline: independent placement assessment on held-out items (no practice
   exposure to those contexts).
3. Intervention: normal use of the beta for a fixed period (e.g. 4 weeks),
   logging only the evidence events the runtime already models.
4. Post-assessment: held-out items in recognition, recall, production and
   listening; delayed re-test at +7 and +30 days.
5. Comparison: at minimum a waitlist/business-as-usual control; ideally an
   active control (same content, non-adaptive ordering) to isolate the
   scheduler's contribution.
6. Independent linguistic review of materials and scoring, especially
   alternative-answer handling and any speaking assessment (speech-to-text
   accuracy is not pronunciation accuracy and is not scored as such).
7. Pre-register hypotheses, primary outcome and analysis; publish limitations
   and null results.

## Known limitations today

- Finite authored answer banks: valid unlisted answers can be missed
  (contextual items abstain rather than misjudge, at the cost of coverage).
- Memory/scheduling parameters are priors, not fitted to learner data.
- No calibrated pronunciation/tone scoring; audio evidence is classified
  separately from written mastery.
- Simulation results (including any session-count simulations on the private
  side) demonstrate scheduler mechanics, not human learning.

## Gate C reminder

Claims of superior effectiveness require: actual learner data, independent
assessments, appropriate methodology, linguistic review, transparent
limitations, reproducible evidence. Until then, public copy says — correctly
— that effectiveness is a hypothesis under test. See
[LAUNCH-READINESS.md](LAUNCH-READINESS.md).
