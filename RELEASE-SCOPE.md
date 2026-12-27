# Public release scope

Code-first snapshot, prepared 2026-12-27. The original five packages and 64 TypeScript source modules originate from the maintainer's Open Language development baseline. This release adds a sixth package, `learning-science`, with 19 modules, plus one extended-input adapter in `learner-experience`: 20 additive source modules in total. The repository deliberately has a fresh history. Original source files are copied without substantive changes except for the `learner-experience` barrel export needed to expose the adapter. The public build, example packs, scientific registries, tests and docs are separate release files. See `source-manifest.json` for exact per-file SHA-256 digests.

## Included

- Original code in `language-ir`, `learning-runtime`, `learner-experience`, `speech-core` and `storage`.
- The new `learning-science` contract package and a scientific registry covering acquisition, interlanguage, transfer, probabilistic learner modelling, automaticity, phonology, extended input, composition, teaching, motivation, pragmatics, causal evaluation, governance and agent research programs.
- Machine-readable scientific data in `science/`: 35 problems, 20 contracts, 16 mechanisms, 2 experiment records, 1 committed simulation result and synthetic fixtures.
- Synthetic example packs: `examples/mandarin-demo.json` and the 10-exercise diagnostic fixture `examples/mandarin-diagnostics-demo.json`.
- Reproducible scripts: `npm run demo`, `npm run science:demo`, `npm run science:baseline`, `npm run science:check`.
- Scientific governance documents at the repository root and under `docs/`.
- Deterministic tests, including scientific integrity checks.

## Excluded

- Full language packs and imported candidate datasets.
- External recordings, generated audio archives and stroke/font datasets.
- Internal content studio, server and deployment configuration.
- Private research and assessment banks, participant records, private study exports, screenshots and Git history.
- Any human participant data, production telemetry or identifiable learner record.

The code includes generic mechanisms for handling study evidence and optional audio metadata; no actual learner record or third-party audio file is provided. Preserve existing source-specific rights if separately providing external content.

## Evidence status

This release contains no causal human evidence. The only completed experiment, `EXP-SIM-001`, is a deterministic simulation with an inconclusive/negative finding for learner-facing diagnosis. The planned randomized study, `EXP-HUM-001`, has no results. Simulation and product observations are not evidence of learning efficacy.

This is not a consumer release acceptance certificate, an efficacy study, a calibrated pronunciation assessment or a claim that any teaching method is universally optimal.
