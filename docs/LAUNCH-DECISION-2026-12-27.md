# Launch decision — 2026-12-27

**Current decision: local source-preview evaluation only; hosted, mobile, and
human-efficacy launches remain blocked or excluded.** Earlier versions of this
document contained historical live-deployment, credential, browser/audio, and
GO claims that were not re-verified in this workspace. They are superseded and
must not be used as release evidence.

The authoritative matrix is [CAPABILITY-MATRIX.md](CAPABILITY-MATRIX.md). The
canonical inventory is [RELEASE-SCOPE.md](../RELEASE-SCOPE.md), and the exact
candidate evidence is in [PRODUCTION-INTEGRATION-2026-12-27.md](PRODUCTION-INTEGRATION-2026-12-27.md).

## Decisions

| Family | Current decision | Reason |
| --- | --- | --- |
| Local public source preview | **CONDITIONAL GO** | Evaluation may proceed only after the exact final candidate commit passes the complete local gates and GitHub CI. This does not authorize merging into `main`. |
| Hosted learner web beta | **BLOCKED** | Current hosted response, deployment ID, target artifacts, browser/audio acceptance, and owner authorization are unverified. |
| Hosted MCP pilot | **BLOCKED** | Local `0.2.0` passes synthetic lifecycle probes; the historical hosted `0.1.0`, credentials, private queue, and independent clients are unverified. |
| Public registration / hosted Lab | **BLOCKED** | Registration stays closed. Hosted privacy, authentication, activity, browser, and deployment review are incomplete. The local Lab is read-only. |
| Native mobile | **EXCLUDED / NO-GO** | The draft generated payload is quarantined without rights clearance, sanctioned regeneration, or device validation. |
| Human efficacy / calibrated pronunciation | **NOT CLAIMED** | L1 independent linguistic review, L3 independent assessment, and L4 human evidence remain not run. |

## Non-negotiable boundaries

- Preserve the local/hosted `0.2.0` versus historical `0.1.0` distinction and
  the public 45-task registry versus historical private 251-item inventory.
- The contributor workflow requires an author plus two distinct reviewer
  identities and ends at `staged only`, not publication.
- No hosted deployment, credential issuance, external participation, public
  registration, production switch, or rollback is claimed or authorized.
- Simulation is not human evidence. Preserve negative and contradictory
  scheduler results; aggressive intervention switching remains prohibited.
- Unreviewed pronunciation is practice exposure, not unsupported mastery
  credit; ordinary practice and navigation remain available.

## Owner handoff

Use [DEPLOYMENT-ROLLBACK.md](DEPLOYMENT-ROLLBACK.md) for missing deployment
artifacts, permissions, verification, and rollback. Use
[LAUNCH-DEMO-WALKTHROUGH.md](LAUNCH-DEMO-WALKTHROUGH.md) for the safe local
demonstration and [VERIFIED-URLs.md](VERIFIED-URLs.md) for URL evidence status.
