# Open Language Core

Open-source TypeScript foundations for local-first, adaptive language learning. The engine models language knowledge explicitly, separates guided practice from independent evidence, and chooses what to practice next using an interpretable retrieval and repair policy.

This release also adds a scientific layer: stable problem and contract registries, documented mechanisms, experiment records, conservative learner-belief and misconception models, and a reproducible simulation baseline. It does not claim learning efficacy.

[Hosted Open Language beta](https://open-language.pages.dev/learn) · [License](LICENSE) · [Public release scope](RELEASE-SCOPE.md) · [Vision](VISION.md) · [Principles](PRINCIPLES.md)

## Run the engine

Requires Node.js 22+ and npm.

```sh
npm ci
npm test
npm run demo
```

The command-line demo validates a small original Mandarin practice pack, chooses exercises, records answers in a local in-memory journal, and prints the next recommendation. No API key, account or external inference is needed.

## Run the scientific checks

```sh
npm run science:demo       # conservative learner-slice report and integrity flags
npm run science:baseline   # reproduce EXP-SIM-001, fail on drift
npm run science:check      # validate registries, contracts, mechanisms, experiments, docs and fixtures
```

The scientific demo uses [examples/mandarin-diagnostics-demo.json](examples/mandarin-diagnostics-demo.json), a synthetic 10-exercise diagnostic pack. It prints per-competency beliefs, acquisition dimensions, competing error explanations, the selected diagnostic activity, extended-input comprehensibility and the integrity flags. The simulation is explicitly labelled as simulation and records an inconclusive/negative result for learner-facing diagnosis.

## Packages

| Package | Responsibility |
| --- | --- |
| `language-ir` | Typed language-pack schema, validation, prerequisite and assessment-context separation |
| `learning-runtime` | Evidence replay, retrieval memory, diagnostic hypotheses, candidate ranking, transfer and session state |
| `learner-experience` | Guided course planning, adaptive repair, dialogue/reading practice, learner views, practice audio metadata and extended-input planning |
| `learning-science` | Scientific contracts: acquisition, beliefs, misconceptions, transfer, fluency, phonology, input, composition, pragmatics, motivation, teaching, experiments and governance |
| `speech-core` | Bounded speech practice utilities, contextual tone planning and assessment-evidence rules |
| `storage` | In-memory, IndexedDB and SQLite journal abstractions with conflict checks |

## Scientific architecture

- [VISION.md](VISION.md) — objective, scientific stance, success criteria and open questions.
- [PRINCIPLES.md](PRINCIPLES.md) — normative commitments for learners, evidence and governance.
- [AGENTS.md](AGENTS.md) — bounded agent research programs and verification requirements.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — package map, data flow and the 20 architectural contracts.
- [docs/SCIENCE-GOVERNANCE.md](docs/SCIENCE-GOVERNANCE.md) — the nine-field mechanism template and review process.
- [docs/ROADMAP.md](docs/ROADMAP.md) — dependency-aware milestones M0–M5.
- [science/README.md](science/README.md) — data dictionary, evidence levels and reproduction commands.

The machine-readable record lives in [science/registry.json](science/registry.json), [science/contracts.json](science/contracts.json), [science/mechanisms.json](science/mechanisms.json), [science/experiments.json](science/experiments.json) and [science/results](science/results). It currently records 35 scientific problems, 20 established contracts, 16 documented mechanisms, one completed simulation with a negative finding and one planned randomized human study with no results.

## Use it in your own project

Build with `npm run build`, then import the compiled modules under `dist/packages`. Start with [examples/mandarin-demo.json](examples/mandarin-demo.json) and [examples/demo.mjs](examples/demo.mjs). The pack is intentionally small and not a complete language course.

## Evidence and limits

This is a clean, code-first public snapshot of the Open Language engine, not the complete hosted application or consumer course. The original software and embedded practice drafts are included; production deployment config, audio and stroke datasets, full course packs, private research records and history are excluded.

The scientific layer contains no causal human evidence. Its registries record competing theories, limitations and revision criteria rather than settled findings. The only completed experiment is a simulation whose own result is inconclusive. The planned human study has no results. This release does not claim learning efficacy, calibrated pronunciation grading, independent linguistic review or production readiness.

## Contributing

Help with pack validation, deterministic tests, accessibility, learning policy and safe language content. See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md). Original software: Apache-2.0. Original rights-controlled teaching materials: CC BY 4.0. Third-party content requires its own compatible license and attribution.
