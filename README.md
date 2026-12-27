# Open Language — canonical monorepo

Local-first, competence-driven language-learning engine. It models what a
learner can **demonstrate independently** — recall, repair after errors,
retention over time and transfer to new contexts — instead of rewarding
exercise completion, and chooses the next activity from that evidence.

This repository (`open-language-oss`) is the canonical public monorepo since
the 2026-12-27 consolidation (see
[docs/MONOREPO-MIGRATION.md](docs/MONOREPO-MIGRATION.md)): learning engine,
learner experience, pack SDK, content factory, contributor MCP app,
Mandarin demo pack and regression tests in one tree. It is **not** the
private hosted application and not a complete language course; the
production curriculum remains in the private repository (see
[docs/PRIVATE-INTEGRATION-HANDOFF.md](docs/PRIVATE-INTEGRATION-HANDOFF.md)).

[Hosted Open Language beta](https://open-language.pages.dev/learn) ·
[Contributor app](apps/contributor/) · [Contributor quickstart](docs/CONTRIBUTOR-QUICKSTART.md) ·
[GitHub Hunters MCP onboarding](docs/GITHUB-HUNTERS-ONBOARDING.md) ·
[Hosted contributor pilot](docs/CONTRIBUTOR-PILOT.md) ·
[Launch decision (2026-12-27)](docs/LAUNCH-DECISION-2026-12-27.md) ·
[Curriculum provenance audit](docs/CURRICULUM-PROVENANCE-AUDIT.md) ·
[Licensing](LICENSE) · [Content licence](CONTENT-LICENSE.md) ·
[Provenance](docs/PROVENANCE.md) · [Release scope](RELEASE-SCOPE.md)

## How this differs from exercise-based apps

- **Competence over completion.** Guided exposure and hinted answers are
  recorded separately from independent recall; `demonstrated` requires at
  least two unassisted correct answers on at least two distinct exercises.
- **Diagnosis and repair.** Wrong answers can match authored error
  patterns, update hypotheses about the underlying gap, and route the
  learner to repair practice before new material.
- **Transfer checks.** Held-out assessment items use contexts that never
  appear in practice (`validatePack` rejects context leakage), so progress
  claims rest on unseen items, not rehearsed ones.
- **Interpretable scheduling.** Retrieval memory, prerequisites and due
  reviews drive the next recommendation; every rule is deterministic and
  replayable from the evidence journal (no model calls at runtime).
- **Local-first storage.** Evidence lives in in-memory, IndexedDB or
  SQLite journal abstractions with idempotent, conflict-checked merges.

Finite authored answer banks are used deliberately: unmatched contextual
replies abstain (`confidence: 0`) rather than being marked wrong. This is
not semantic or speaking assessment.

## Repository map

| Repository | Visibility | Role |
| --- | --- | --- |
| **`open-language-oss` (this repo)** | public | **Canonical monorepo**: engine packages, learner experience, pack SDK, content factory, contributor app, Mandarin demo pack, provenance gates |
| [`open-language-core`](https://github.com/Fonterwastaken/open-language-core) | public (transition) | Former home of the SDK/contributor engine; integrated here at `cd1777b1` (2026-12-27). Archival/redirect pending owner approval — see migration doc |
| `open-language` | private | Hosted application, full curriculum/audio, deployment |

The former Core↔OSS synchronization surface (26 shared files) now exists
once, here. A transitional drift guard still verifies those files against
Core `main` until archival. See
[docs/PUBLIC-REPOSITORIES.md](docs/PUBLIC-REPOSITORIES.md) and
[docs/MONOREPO-MIGRATION.md](docs/MONOREPO-MIGRATION.md).

Monorepo layout: `packages/` — language-ir, learning-runtime,
learner-experience, speech-core, storage, sdk, content-factory; `apps/` —
contributor (local synthetic MCP server + runner). Entry points:
`npm run demo` (Mandarin learner demo), `npm run demo:learn` (SDK scaffold
walkthrough), `npm run pack` (pack CLI), `npm run contributor` +
`npm run contributor:demo` (contributor lifecycle).

## Run the demo

Requires Node.js 22+ and npm. No API key, account or network service needed.

```sh
npm ci
npm test          # build + all regression, provenance, sync and contract tests
npm run demo      # validate the Mandarin demo pack and replay a short session
npm run demo:learn       # SDK scaffold walkthrough (interactive)
npm run pack -- scaffold packages/sdk/example.json /tmp/pack.json  # pack CLI
npm run contributor      # local synthetic contributor MCP server (127.0.0.1:8788)
npm run contributor:demo # contributor lifecycle against the local server
```

The demo validates a tiny synthetic Mandarin pack (你好 / 谢谢), walks the
prerequisite chain with the adaptive scheduler, stores answers in an
in-memory journal and prints the next-day recommendation. Inspect the
pack at [examples/mandarin-demo.json](examples/mandarin-demo.json); it is
a demonstration fixture (including held-out assessment items), not a
course. Validate any pack with `validatePack` from
`dist/packages/language-ir/src/index.js` (see `npm run build` output and
the tests for the full invariant list).

## Packages

| Package | Responsibility |
| --- | --- |
| `language-ir` | Typed language-pack schema and validation: unique ids, acyclic prerequisites, assessment-context separation, curriculum coverage |
| `learning-runtime` | Evidence replay, retrieval memory, diagnostic hypotheses, candidate ranking, transfer, session state |
| `learner-experience` | Session/Journey flow, guided course planning, repair loops, dialogue/reading practice, audio metadata gates |
| `speech-core` | Mandarin tone/sandhi helpers, pitch analysis utilities, speech-lab evidence rules (not calibrated pronunciation grading) |
| `storage` | In-memory, IndexedDB and SQLite journal abstractions with conflict checks |

## What is implemented vs experimental

Implemented and tested here: pack validation, prerequisite gating,
independent-vs-assisted evidence accounting, diagnosis/repair ranking,
review scheduling, transfer/assessment separation, local persistence,
session restore, graceful audio degradation (no audio ships; practice
falls back to a device voice, assessment never uses previews), and
ar/es/ja/ko/pl **contract fixtures** proving the schema/runtime are
language-generic. See [docs/LANGUAGES.md](docs/LANGUAGES.md).

Experimental or absent: any complete course (the demo pack has two
units); learner-ready Arabic/Spanish/Japanese/Korean/Polish content
(catalogue entries are previews only); calibrated pronunciation scoring;
fitted memory parameters (priors, not learner-data fits); and the large
embedded practice-text modules, whose original per-record provenance
could not be established and which were therefore replaced with newly
authored synthetic text (2026-12-27) and recorded as
documented-synthetic — see [docs/PROVENANCE-REPLACEMENTS.md](docs/PROVENANCE-REPLACEMENTS.md)
and [docs/PROVENANCE.md](docs/PROVENANCE.md). The original text remains
in git history; see that document for the residual exposure. No
learning-effectiveness claims are made; effectiveness is a hypothesis
under test ([docs/SCIENCE-AGENDA.md](docs/SCIENCE-AGENDA.md)).

## Contributing

Start with [CONTRIBUTING.md](CONTRIBUTING.md). For AI-agent contributions,
use the contributor app in this repo (`apps/contributor/`):
[contributor quickstart](docs/CONTRIBUTOR-QUICKSTART.md)
runs the full local lifecycle (claim → submit → two reviews → staged
receipt) on synthetic data. A local demo passing proves protocol
correctness only; hosted contributions are invitation-only, are staged
after two distinct reviewer identities, and **staged ≠ published** to any
curriculum. Never fabricate contributors, reviews or source evidence.

## Licensing

Original software: Apache-2.0 ([LICENSE](LICENSE)). The synthetic demo
pack: CC BY 4.0 ([CONTENT-LICENSE.md](CONTENT-LICENSE.md)). Embedded
practice text in HEAD is documented-synthetic CC BY 4.0 in
[`provenance-registry.json`](provenance-registry.json) (replacements of
2026-12-27; see [docs/PROVENANCE-REPLACEMENTS.md](docs/PROVENANCE-REPLACEMENTS.md)).
Unresolved material, if reintroduced, is quarantined and blocked by the
release gate. Third-party assets require their own records.
Report security issues per [SECURITY.md](SECURITY.md).

## Known limitations

Demo coverage is not production coverage. The hosted application, full
curriculum and audio live in the private repository and are out of scope
for this snapshot; see [RELEASE-SCOPE.md](RELEASE-SCOPE.md) for exactly
what is included and excluded. Launch status per requirement is tracked
in [docs/LAUNCH-READINESS.md](docs/LAUNCH-READINESS.md).
