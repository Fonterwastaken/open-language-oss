# Eligibility screening (draft — requires ethics approval before use)

## Screening form (all answers recorded; screen-outs receive the
## thank-you + reason-category message, no data retained beyond counts
## unless the consent for screening-data retention was granted)

1. Are you 18 or older? (Yes required)
2. Which language are you most fluent in? English fluency self-check:
   "Could you read a newspaper article in English comfortably?"
   (Fluent required)
3. Have you ever studied Mandarin (including school, apps, tutors,
   heritage learning at home)? Hours estimate:
   - None / < 2 hours lifetime → proceed to placement pre-test.
   - ≥ 2 hours → ineligible for the pilot (confirmatory trial may
     revisit thresholds via amendment; changing them mid-pilot is not
     permitted).
4. Device + internet for 10 weeks? (Yes required) Device type recorded
   (phone/tablet/desktop) for equity reporting.
5. Can you commit to 30 min/day, 6 days/week for 6 weeks, plus
   assessments at +1d/+7d/+30d? (Yes required)
6. Currently enrolled in another Mandarin course? (No required)
7. Previously participated in an Open Language pilot? (No required)

## Placement pre-test (administered before randomization)

Purpose: verify "no prior Mandarin" objectively + provide the
baseline covariate and stratification variable. Item-writing rules:

- 24 items: 12 recognition (character/word → meaning choice),
  6 pinyin-reading familiarity, 6 tone-discrimination (audio).
  Items drawn from characters/words **not** in the beginner pack's
  first-6-weeks content (screen disjointly — see 04-assessments).
- **Threshold:** score < 25% overall (chance ≈ 25% on 4-choice;
  adjusted: < 30% on recognition subset) → eligible. Above → prior
  knowledge suspected → ineligible (offer waitlist for future studies).
  Threshold fixed in preregistration; do not tune after seeing data.
- Score recorded as `baseline_score` (0–1) for ANCOVA/stratification
  (tertiles of the eligible distribution, computed at randomization
  time from screening-wave statistics frozen before enrollment opens).

## Randomization

- 1:1, computer-generated, stratified by baseline tertile ×
  self-reported availability band (weekday/weekend preference).
- Allocation concealed: the app assigns arm at first launch after
  consent; coordinators and assessors never see assignments;
  statistician receives masked labels (A/B) until primary lock.
- Seed + code version recorded in the study registry entry.

## Screen-out handling

- Thank-you message with reason category; optional waitlist consent
  (separate checkbox) for future studies.
- Screening counts feed the funnel in the pilot report (09).
- Screen-out data: counts + reason only, unless screening-data
  retention was consented (03-consent.md).
