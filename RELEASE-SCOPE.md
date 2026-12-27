# Public release scope

Code-first snapshot, prepared 2026-12-27 (language-intelligence phase-2
addendum 2026-12-27). The original five packages and 64 TypeScript source
modules originate from the maintainer's Open Language development baseline.
The scientific phase added `learning-science` (19 modules) plus an
extended-input adapter in `learner-experience`. The language-intelligence phase
adds `language-intelligence` (graph, construction, spec, corpus, competency,
personalization, task, factory and Lab contracts) plus fixtures, CLI and a
read-only Lab demo. See `source-manifest.json` for exact per-file SHA-256
digests; it distinguishes the original baseline from additive modules.

## Included

- Original code in `language-ir`, `learning-runtime`, `learner-experience`,
  `speech-core` and `storage`.
- The scientific contract package and registries: 35 problems, 20 contracts,
  16 mechanisms, 2 experiment records, 1 committed simulation result and
  synthetic fixtures. **No causal human evidence.**
- `language-intelligence`: Language/Competency graph validation, language
  specifications, construction realization, corpus provenance and coverage,
  four learner models and route planning, Language Factory readiness, bounded
  contributor task generation, and read-only Lab contracts.
- Synthetic fixtures: Mandarin and Spanish graphs; Spanish competency graph,
  objectives and demo pack; language specs for Mandarin, Spanish, Japanese,
  Arabic, Korean and Polish; synthetic Spanish/Mandarin corpus counts.
- The Spanish vertical-slice demo pack `languages/es/pack.json` (three recall
  competencies, held-out assessment items, one story) and the 10-exercise
  diagnostic fixture `science/fixtures/mandarin-diagnostics-demo.json`.
- Machine-readable program and task registries under `languages/`.
- Read-only Lab snapshot and static demo under `apps/lab-explorer/`.
- Contributor MCP app with the existing 11 tools plus read-only language
  catalog tools; local synthetic lifecycle and gap-driven in-process demo.
- Reproducible scripts: `demo`, `science:demo`, `science:baseline`,
  `science:check`, `language:check`, `language:demo`, `language:tasks`,
  `language:contribution`, `lab:demo`, `lab:snapshot`, `contributor` and
  `contributor:demo`.
- Scientific and architectural governance documents under `docs/` and at the
  repository root.
- Deterministic tests, including scientific integrity, language contracts and
  contributor lifecycle checks.

## Excluded

- Full language packs and imported candidate datasets.
- Real corpus data, external recordings, generated audio archives and
  stroke/font datasets.
- Internal content studio, server and deployment configuration.
- Private research and assessment banks, participant records, private study
  exports, screenshots and Git history.
- Any human participant data, production telemetry or identifiable learner
  record.
- Production scheduler changes, deployed services and public contributor
  registration.

The code includes generic mechanisms for study evidence and optional audio
metadata; no actual learner record or third-party audio file is provided.
Preserve existing source-specific rights if separately providing external
content.

## Status distinctions

- **Implemented and tested** means code and deterministic tests exist here.
- **Structural-only** means schemas and fixtures validate; it is not a
  linguistic, pedagogical or assessment validation.
- **Staged** contributor work is not published into a learner curriculum.
- **Experimental** interfaces have reference demos but no production
  integration.
- **Blocked** items lack a required input (audio, human evidence, independent
  review, rights or deployment authorization).
- **Not applicable** means the release does not make that claim.

## Evidence status

This release contains no causal human evidence. The only completed experiment,
`EXP-SIM-001`, is a deterministic simulation with an inconclusive/negative
finding for learner-facing diagnosis. The planned randomized study,
`EXP-HUM-001`, has no results. Simulation and product observations are not
evidence of learning efficacy. Corpus statistics are synthetic or
rights-cleared and are never converted into difficulty claims. Accepted
contributor reports are staged only.

This is not a consumer release acceptance certificate, an efficacy study, a
calibrated pronunciation assessment, an independent linguistic review, a
complete course, or a claim that any teaching method is universally optimal.
