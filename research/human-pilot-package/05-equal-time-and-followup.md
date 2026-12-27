# Equal-time enforcement and follow-up procedures

## Equal-time learning conditions (both arms, app-enforced)

- Prescribed dose: 30 min/day, 6 days/week, 6 weeks (target 18 h).
  The app's session timer locks study at 30 logged minutes per
  calendar day (local participant timezone) and does not allow
  banking minutes to other days. Assessment time never counts toward
  the dose.
- Same content pack, same exercise pool, same UI; the *only*
  difference between arms is item selection order (Arm B: bounded
  acquisition quota ≥3 introductions per 10 attempts while eligible
  unattempted items remain — production implementation reviewed
  against HUMAN-STUDY-PROTOCOL.md spec).
- Manipulation check (weekly, blinded aggregates): Arm B introduction
  share vs Arm A; deviation >10% from spec triggers a study-team
  review (not unblinding).
- Adherence = logged study minutes ÷ prescribed minutes to date.
  Missed days are never "made up" beyond the daily cap; the 6-week
  calendar is fixed (no extensions) so dose windows stay comparable.

## Follow-up cadence

| Touchpoint | When | Mode | Owner |
| --- | --- | --- | --- |
| Screening result | ≤3 business days | email | coordinator |
| Randomization + first-session invite | same day as consent | in-app | system |
| Weekly probe reminder | probe day −1 and day 0 | email/push | system |
| Adherence nudge | 2 consecutive missed days | email (scripted, arm-neutral text) | coordinator |
| Wave reminders | −2d, 0d, +2d within window | email/push | system |
| +30d close-out thank-you + debrief offer | after primary lock | email | PI |

Reminder texts must be arm-neutral (no mention of schedule version).
Every contact logged (`contacts_log` in study storage, not exported
with analysis data).

## Attrition handling (operational)

- **Withdrawal:** one-click in-app + email route; coordinator confirms
  within 2 business days; reason asked once, optionally, recorded
  verbatim category (schedule burden / technical / lost interest /
  other / prefer not to say).
- **Loss to follow-up:** after window close + 2 reminders, mark
  wave-missing; continue inviting to later waves (a missed +1d does
  not cancel +30d) unless withdrawn.
- **Technical failures:** study devices/browser issues → coordinator
  troubleshooting within 1 business day; documented in deviation log;
  affected days flagged in telemetry (`technical_issue` day flag).
- Attrition reported per arm in the pilot report (09) with the
  go/no-go differential check (≤10 points) from the protocol.

## Safety monitoring (pilot)

Weekly blinded review by PI of: free-text burden comments, adherence
collapse patterns, technical-issue rate. Stopping rule: credible
signal of serious distress attributable to participation → pause
enrollment, ethics notification within 5 business days, resume only
with amendment. (Expected risks are minimal — inconvenience/frustration
— but the rule is preregistered, not improvised.)
