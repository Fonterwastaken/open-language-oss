# Public release scope — 2026-12-27

This is the canonical scope for the integrated source-preview candidate in
`Fonterwastaken/open-language-oss`. It is not a hosted deployment certificate,
a complete course, an efficacy study, or approval to merge into `main`.

## Included in the public source preview

- The engine packages `language-ir`, `learning-runtime`, `learner-experience`,
  `speech-core`, and `storage`, including evidence replay, retrieval memory,
  diagnostic hypotheses, session restore, transfer, and local persistence.
- The scientific contract package and registries: problems, contracts,
  mechanisms, experiments, synthetic fixtures, deterministic simulations,
  counterexamples, and historical negative results. **No causal human
  evidence is claimed.**
- `language-intelligence`: language/competency graphs, language specifications,
  construction realization, corpus provenance and coverage, learner models,
  Language Factory readiness, contributor task contracts, and Lab contracts.
- Synthetic/rights-cleared fixtures under `examples/`, `languages/`,
  `corpora/`, and `science/fixtures/`, including the small Mandarin demo and
  Spanish vertical-slice fixture. They are not complete courses.
- The public web application, server APIs, contributor MCP reference app,
  deployment/reference configuration, migrations, and their deterministic
  regression coverage. Their presence does **not** mean a hosted deployment is
  verified or authorized.
- The read-only Lab static preview and exported snapshot under
  `apps/lab-explorer/`, with real public program/task metadata and empty
  activity rather than fabricated participation.
- Reproducible scripts and documentation for demos, scientific checks,
  language verification, graph expansion, task audit, clean-checkout acceptance,
  provenance, sync, and the contributor lifecycle.

The sync contract currently records **24 shared files**, **87 OSS-only files**,
**98 manifest digests**, and **26 export surfaces**. The runtime `index.ts` and
`session.ts` are OSS-canonical pending matching Core changes; the other 24
shared files are compared during the transitional Core drift guard.

## Quarantined and excluded

- **Native mobile:** the complete `apps/mobile/` tree is excluded from the
  public Git artifact and preserved only under ignored
  `work/quarantine/mobile/` for owner review. Its generated Mandarin payload
  contained 417 draft competencies and 960 draft exercises with a proposed,
  not-yet-released licence; the generated Lab payload also contained unreviewed
  draft educational items. No sanctioned regeneration or mobile validation is
  available. See [docs/MOBILE-EXCLUSION.md](docs/MOBILE-EXCLUSION.md).
- Full private language packs, imported candidate datasets, private research
  and assessment banks, participant records, private study exports, screenshots,
  learner data, credentials, and Git history.
- Raw corpus data, external recordings, generated audio archives, and
  stroke/font datasets without per-asset rights and review evidence.
- The legacy hosted private 251-item contributor inventory (216 Mandarin + 35
  preview units). It is not exported into this repository and is not the public
  45-task registry.
- Hosted services, public registration, production scheduler changes, and any
  production switch. No deployment was performed in this integration.

`provenance-registry.json` contains a prohibited/quarantined mobile record, and
the provenance checker inventories mobile generated JSON so it cannot bypass
the gate. The cleared public tree has 21 registry records, 46 inventoried
educational surfaces, seven tracked binary/media assets, and zero unresolved
records. A quarantine marker is not rights clearance.

## Evidence categories — keep them distinct

- **Reviewed educational material:** requires an identified reviewer, source,
  rights decision, and review evidence. Structural validation alone is not
  linguistic review.
- **Synthetic preview audio:** may support practice and playback demonstrations;
  it is not a human pronunciation assessment.
- **Unreviewed pronunciation audio:** may be retained only as an attempt or
  practice exposure. It cannot create unsupported mastery credit.
- **Authenticated human assessment:** requires server-created, bound
  reviewer attestations; learners cannot self-review, and forged ordinary-push
  review fields are rejected. Validated reviews must survive replay, restore,
  backup, and cloud normalization.
- **Automated exposure/practice evidence:** records attempts, assistance,
  exposure, and navigation. It is not independent recall, durable learning, or
  educational efficacy.

Ordinary practice and navigation may continue without human review. Unverified
pronunciation must not be promoted to mastery, but it must not block a learner
from continuing practice.

## Status distinctions

- **Implemented and tested:** code and deterministic tests exist in this tree.
- **Structural-only:** schemas and fixtures validate; this is not linguistic,
  pedagogical, assessment, or learner validation.
- **Staged:** contributor work is staged for human review, not published into a
  curriculum.
- **Experimental/partial:** reference interfaces exist but production behavior
  is not established.
- **Quarantined:** material is excluded from the cleared export and cannot be
  redistributed without owner review.
- **Blocked:** a required input, authorization, rights decision, deployment,
  browser/mobile validation, or human evidence is missing.
- **Not applicable:** the release makes no claim for that item.

## Scientific and release limits

Simulation results characterize deterministic software behavior; they are not
human evidence. The release preserves negative and contradictory findings,
including the intervention-switching robustness results in
`research/INTERVENTION-SWITCHING-ROBUSTNESS.md`. Aggressive switching is not
enabled from the superseded estimator-defined result. No learning-efficacy,
calibrated pronunciation, independent linguistic, or educational-superiority
claim is made.

See [docs/CAPABILITY-MATRIX.md](docs/CAPABILITY-MATRIX.md) for the A–F release
decision, [docs/SCIENTIFIC-LIMITATIONS.md](docs/SCIENTIFIC-LIMITATIONS.md) for
the evidence boundary, and [docs/DEPLOYMENT-ROLLBACK.md](docs/DEPLOYMENT-ROLLBACK.md)
for owner actions and rollback instructions.
