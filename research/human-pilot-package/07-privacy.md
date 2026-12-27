# Privacy-preserving data collection — requirements checklist

Status: requirements for the study team to implement and evidence
before enrollment. This file does not itself certify compliance; the
host institution's privacy review (README go-live checklist) does.

## Data classification

| Data | Class | Handling |
| --- | --- | --- |
| Contact details (email, payment details) | Identifying | Separate system from study data; access: coordinator + data manager only |
| Linkage key (participant_id ↔ contact) | Identifying | Encrypted, access-logged; held by data manager |
| Study data (assessments, telemetry) | Pseudonymized | Analysis exports carry `P-####` only |
| Published datasets | De-identified | Small-cell suppression; no free text without review |

## Requirements (each must be evidenced before go-live)

- [ ] **Purpose limitation:** data collected only for protocol-named
      analyses (feasibility, calibration, confirmatory outcomes).
- [ ] **Minimization:** no precise location, no device fingerprinting
      beyond what's needed to run the app, no contact-list access,
      analytics SDKs disabled or study-domain-only during the pilot.
- [ ] **Pseudonymization at source:** app emits study telemetry under
      participant code; direct identifiers never enter the study DB.
- [ ] **Key custody:** linkage key encrypted at rest, access logged,
      held by a named data manager who is not an assessor; key
      destruction date scheduled (end of retention).
- [ ] **Storage:** encrypted at rest + in transit; access role-based
      (coordinator / assessors-blind / analyst-masked / PI); backups
      encrypted; region per institutional policy [SPECIFY].
- [ ] **Retention:** contact + linkage data deleted at [DATE/RULE:
      e.g. 90 days after final payment/follow-up]; pseudonymized study
      data retained until [RULE] then deleted or fully anonymized;
      dates entered in the processing register before launch.
- [ ] **Participant rights workflow:** access/erasure/rectification
      requests honored within statutory timelines via DPO contact;
      erasure propagates to analytics exports (regenerate de-identified
      sets; note in deviation log if already published aggregates are
      unaffected — aggregates contain no personal data).
- [ ] **Rater blinding hygiene:** raters see codes + responses only;
      free-text fields screened for self-identifying content before
      rating; excerpts published only under optional consent (03).
- [ ] **No secondary use:** data not used for product analytics,
      marketing, or model training outside the protocol; any new use
      needs new consent/ethics amendment.
- [ ] **Incident plan:** suspected breach → contain, assess, notify
      DPO/authority per GDPR timelines (72h supervisory notification
      where required), log in study records.
- [ ] **This repository:** contains *no* participant data, ever.
      Analysis exports live only in approved study storage.
      `analysis.mjs --selftest` synthetic fixture is code-validation
      data, labeled as such, and must be regenerated/deleted after use.

## Roles & access matrix (fill in names before launch)

| Role | Contact data | Linkage key | Pseudonymized data | Arm-unblinded data |
| --- | --- | --- | --- | --- |
| Coordinator | ✔ | ✘ | ✔ (operational views) | ✘ |
| Data manager | ✔ | ✔ | ✔ | ✘ |
| Assessors/raters | ✘ | ✘ | ✔ (responses only) | ✘ |
| Analyst | ✘ | ✘ | ✔ (masked arms) | after lock only |
| PI | ✔ | ✘ | ✔ | after lock |
