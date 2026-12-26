# Open Language Core

Open-source TypeScript foundations for local-first, adaptive language learning. The engine models language knowledge explicitly, separates guided practice from independent evidence, and chooses what to practice next using an interpretable retrieval and repair policy.

[Hosted Open Language beta](https://open-language.pages.dev/learn) · [License](LICENSE) · [Public release scope](RELEASE-SCOPE.md)

## Run the engine

Requires Node.js 22+ and npm.

```sh
npm ci
npm test
npm run demo
```

The command-line demo validates a small original Mandarin practice pack, chooses exercises, records answers in a local in-memory journal, and prints the next recommendation. No API key, account or external inference is needed.

## Packages

| Package | Responsibility |
| --- | --- |
| `language-ir` | Typed language-pack schema, validation, prerequisite and assessment-context separation |
| `learning-runtime` | Evidence replay, retrieval memory, diagnostic hypotheses, candidate ranking, transfer and session state |
| `learner-experience` | Guided course planning, adaptive repair, dialogue/reading practice, learner views and practice audio metadata |
| `speech-core` | Bounded speech practice utilities, contextual tone planning and assessment-evidence rules |
| `storage` | In-memory, IndexedDB and SQLite journal abstractions with conflict checks |

## Use it in your own project

Build with `npm run build`, then import the compiled modules under `dist/packages`. Start with [examples/mandarin-demo.json](examples/mandarin-demo.json) and [examples/demo.mjs](examples/demo.mjs). The pack is intentionally small and not a complete language course.

## Evidence and limits

This is a clean, code-first public snapshot of the Open Language engine, not the complete hosted application or consumer course. The original software and embedded practice drafts are included; production deployment config, audio and stroke datasets, full course packs, private research records and history are excluded. This release does not claim learning efficacy, calibrated pronunciation grading, independent linguistic review or production readiness.

## Contributing

Help with pack validation, deterministic tests, accessibility, learning policy and safe language content. See [CONTRIBUTING.md](CONTRIBUTING.md). Original software: Apache-2.0. Original rights-controlled teaching materials: CC BY 4.0. Third-party content requires its own compatible license and attribution.

