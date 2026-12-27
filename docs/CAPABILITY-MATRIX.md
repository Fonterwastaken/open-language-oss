# A–F capability and release matrix — 2026-12-27

**Candidate:** integrated `a04dc5e` plus the final release documentation and
quarantine changes; the exact final commit and CI run must be recorded before
any release decision. Local tests are candidate evidence, not hosted proof.

**Rule:** a release family is **GO** only when every applicable gate passes on
the same immutable commit. Any P0/P1 integrity issue, unreviewed external
content, unresolved security issue, or untested target artifact is a blocker.

| ID | Capability family | Evidence available | Decision | Required before status changes |
| --- | --- | --- | --- | --- |
| A | Learner web beta | Local learner/server regressions and TypeScript build; historical hosted beta is not re-verified | **BLOCKED** | Build the actual target and complete Chromium/WebKit, onboarding, error-recovery, audio, and cleanup acceptance; deploy only with explicit owner authorization. |
| B | Hosted MCP pilot | Local `0.2.0` lifecycle passed; historical hosted `0.1.0` and independent clients are unverified | **BLOCKED** | Review/permission-gate the missing operator wrapper, deploy exact artifacts, verify auth/rate limits/revocation/leases/evidence with two independent clients, then compare against local `0.2.0`. |
| C | Public Lab / registration | Local read-only HTTP snapshot passed; no browser acceptance and no registration deployment | **BLOCKED for hosted/public launch; local static preview available** | Browser acceptance and explicit registration/privacy review; retain empty activity and no fabricated participant counts. |
| D | Native mobile | Draft generated payload exists only in ignored quarantine; no rights clearance, regeneration, or device validation | **EXCLUDED / NOT READY** | Rights review, sanctioned regeneration from cleared sources, provenance rerun, device/build/audio/accessibility acceptance, and owner approval. |
| E | Public source-preview evaluation | Post-quarantine working-tree build, **206/206** tests and non-server gates passed; clean-checkout acceptance and CI must be rerun on the exact final commit | **CONDITIONAL GO for local source evaluation only** | Exact final-commit clean acceptance and CI; keep hosted, mobile, and efficacy claims blocked. No `main` merge without review. |
| F | Scientific / language evidence | Deterministic release-evaluation and negative simulations; L1/L3/L4 evidence not run | **NOT A HUMAN-EFFICACY RELEASE** | Independent linguistic review, independent assessment, and an authorized human study before any learning/calibrated-pronunciation claim. |

## Gate definitions

- **P0 integrity/security:** private data or credentials exposed; forged review
  attestation accepted; invalid evidence URL accepted; self-review accepted;
  destructive backup/restore behavior; or unquarantined prohibited material.
  Any one is **NO-GO**.
- **P1 release blocker:** required artifact missing; exact candidate tests or
  CI fail; hosted target not built/tested; independent workflow unverified;
  unresolved rights issue in material being released. Any one is **NO-GO** for
  that release family.
- **P2 evidence limitation:** simulations or structural fixtures are mistaken
  for human evidence. These are disclosure and scope constraints, not a reason
  to fabricate or hide negative results.

## Family-specific decision summary

- **A – Learner web:** blocked despite local code tests. The hosted learner
  beta is unverified and target assets/browser checks are incomplete.
- **B – Hosted MCP:** blocked despite the local lifecycle. The hosted endpoint,
  credentials, private inventory, and independent clients are unverified.
- **C – Public Lab/registration:** local static read-only preview is usable for
  evaluation; hosted publication and public registration are blocked.
- **D – Mobile:** excluded and quarantined. Provenance inventorying is not
  mobile clearance.
- **E – Source preview:** conditional GO only for reproducible local evaluation
  after the exact final commit passes all gates. This is not a hosted release.
- **F – Scientific evidence:** no human-efficacy claim. Preserve negative and
  contradictory findings and the prohibition on aggressive switching.

See [PUBLIC-ONBOARDING.md](PUBLIC-ONBOARDING.md),
[DEPLOYMENT-ROLLBACK.md](DEPLOYMENT-ROLLBACK.md),
[SCIENTIFIC-LIMITATIONS.md](SCIENTIFIC-LIMITATIONS.md), and
[VERIFIED-URLs.md](VERIFIED-URLs.md) for the supporting scope.
