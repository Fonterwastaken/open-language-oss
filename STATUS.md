# Status — integrated release candidate

Updated 2026-12-27. This is a **status report, not a release certificate**.
Structural validity is not linguistic truth; staged contribution is not
published curriculum; coverage is not mastery; simulation is not human
evidence.

The candidate integrates the production foundation (PR #1), the independent
scientific evaluation (PR #2), Language Factory/MCP/Lab (PR #3), and the
authenticated audio-evidence correction (PR #4). The current integration
report and release decision matrix are in
[docs/PRODUCTION-INTEGRATION-2026-12-27.md](docs/PRODUCTION-INTEGRATION-2026-12-27.md).
Historical hosted/private readiness claims are not current verification.

## Deliverable status

| Area | Status | Evidence / boundary |
| --- | --- | --- |
| Production foundation and canonical monorepo | **INTEGRATED** | PR #1 is an ancestor of this candidate. Shared-source ownership and the transitional Core comparison are recorded in `docs/SHARED-SOURCES.json`. |
| Independent scientific evaluation | **INTEGRATED** | PR #2 head `028eef4` adds release evaluation, true-state robustness probes, integrity audits, historical negative results, and the human-pilot package. See `research/RELEASE-EVALUATION.md` and `research/INTERVENTION-SWITCHING-ROBUSTNESS.md`. |
| Language Factory, MCP and Lab | **INTEGRATED** | PR #3 head `a24aec5` adds the program/task registries, Factory CLI, contributor policy, clean-checkout acceptance, and read-only Lab. See `docs/PHASE4-INTEGRATION-HANDOFF.md` and `docs/MCP-LAUNCH-PACKAGE.md`. |
| Audio evidence | **INTEGRATED / LOCAL PASS** | Modality-safe attempts and fail-closed authenticated pronunciation review are covered by `tests/audio-evidence.test.mjs`. Hosted reviewer accounts, reviewed audio assets, and browser acceptance remain separate blockers. |
| Provenance and licensing | **LOCAL PASS** | `npm run provenance` and `npm run provenance:release` pass for registered public contents: 21 records, 0 unresolved, 46 educational surfaces, 7 binary assets. They are not linguistic or rights clearance for inaccessible private material. |
| Current local regression candidate | **PASS (working tree)** | `npm test` passed **206/206**, release evaluation **48/48**, and the non-server gates passed. Exact-HEAD clean acceptance and GitHub CI must be rerun on the final commit. |
| Hosted services and native mobile | **BLOCKED / MOBILE EXCLUDED** | No hosted deployment, credential issuance, public registration, production switch, or validated native-mobile release is authorized or verified. The draft mobile payload is quarantined under ignored `work/quarantine/`; see `docs/MOBILE-EXCLUSION.md`. |

## Implemented and tested

- Language graph, construction, program, corpus, task, and verification contracts.
- Scientific benchmarks, counterexamples, historical negative results, and
  versioned assumptions; no aggressive intervention switching is enabled from
  the superseded estimator result.
- Contributor protocol, scoped identities, leases, independent review, staged
  acceptance, adversarial tests, and external attribution.
- Language Factory CLI, operational task audit, clean-checkout acceptance,
  and read-only Lab preview with no fabricated activity.
- Modality-safe audio evidence and the local authenticated reviewer-attestation
  contract, including restore, backup, server, and cloud regressions.

## Experimental / partial

- Priority scores and graph-expansion links are deterministic heuristics, not
  measured learner value, semantic verification, or scientific impact.
- The Lab is a static developer preview, not a hosted public service.
- MCP hosted catalog injection remains local-only until authorized deployment
  and independent-client verification.
- Simulation results characterize the exact integrated scheduler; they do not
  establish educational superiority or durable human learning.

## Blocked

- **Critical security/licensing/data integrity:** unresolved private material,
  unauthorized credentials, unreviewed redistribution, or learner-data exposure
  blocks the affected release.
- **Usability and deployment:** current Chromium/WebKit and mobile acceptance,
  hosted authentication/rollback, and deployment metadata require verification.
- **Scientific and linguistic evidence:** no L1 independent linguistic sign-off
  or L4 human learner evidence is claimed.
- **Hosted MCP/Lab:** deployment access, scoped credentials, independent scoped
  clients, privacy review, and owner authorization are required.

## Evidence commands

```sh
npm test
npm run benchmark:release-eval
npm run accept:clean
npm run tasks:audit:check
npm run science:check
npm run language:check
npm run language:verify
npm run tasks:check
npm run graph:check
npm run lab:check
npm run provenance
npm run provenance:release
npm run sync:check
```

Historical phase reports remain available at
`docs/PHASE4-ACCEPTANCE-REPORT.md`, `docs/PHASE4-ADVERSARIAL-REPORT.md`,
`docs/PHASE4-TEN-ASSIGNMENTS.md`, and `research/RELEASE-EVALUATION.md`.
Their branch-specific counts are not substitutes for the integrated candidate's
current test results.
