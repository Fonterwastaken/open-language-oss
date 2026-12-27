# Status — phase 2 language intelligence

Updated 2026-12-27. This is a **status report, not a release certificate**.
Structural validity is not linguistic truth; staged contribution is not
published curriculum; coverage is not mastery.

The current production integration evidence and five launch decisions are in
[docs/PRODUCTION-INTEGRATION-2026-12-27.md](docs/PRODUCTION-INTEGRATION-2026-12-27.md).
That report supersedes historical hosted/private readiness claims.

## Deliverable status

| # | Deliverable | Status | Evidence / boundary |
| --- | --- | --- | --- |
| 1 | Project OS: README, vision, principles, roadmap, status, contributing, ADRs, machine-readable registries | **PASS** | root docs; `languages/programs.json`, `languages/task-contracts.json`, `science/*.json`; `docs/adr/` |
| 2 | Four graph models: Language, Competency, Acquisition, Personal Knowledge | **PASS** | `packages/language-intelligence/src/{graph,competency,personalization}.ts`; phase-1 acquisition reused |
| 3 | Semantic architecture without an English pivot; shared/language-specific concepts; many-to-many mappings; resource evaluation | **PARTIAL** | graph model + validation + `docs/SEMANTIC-RESOURCES.md`; no external resource import, alignment pipeline or grounding UI |
| 4 | Construction intelligence: form/meaning/function, slots, constraints, counterexamples, register, frequency, productivity, confusables, competency mapping | **PASS** | `construction.ts`; Mandarin/Spanish fixtures; `realizeConstruction`; no learner-generalisation claim |
| 5 | Corpus analytics with provenance, normalization, limitations, coverage and gap analysis | **PARTIAL** | `corpus.ts`; synthetic Spanish/Mandarin counts; **no real corpus data** |
| 6 | Competency mappings and learning objectives | **PASS** | `competency.ts`; Spanish graph/objectives; gap detection |
| 7 | Four learner models and personal routes over one competency space | **PARTIAL** | `personalization.ts` validator/planner and synthetic demo; **not production-integrated** |
| 8 | Learning orchestrator interfaces, starvation/failure-loop logging, experimental comparison | **PARTIAL** | `docs/LEARNING-ORCHESTRATOR.md`; reference `planRoute`; production scheduler deliberately untouched |
| 9 | Learning Experience 2.0 contract and six testable journeys | **PARTIAL** | `docs/LEARNING-EXPERIENCE-V2.md`; no new learner UI or studies |
| 10 | Adaptive conversation contract | **PARTIAL** | contract in `docs/LEARNING-EXPERIENCE-V2.md`; no dialogue engine, ASR or generative partner |
| 11 | Immersion bridge contract | **PARTIAL** | pre/post/consent/privacy contract; no recorder or uploader |
| 12 | Language Factory V1: specs, validation, CLI, readiness, task generation | **PASS** | `language-spec.ts`, `factory.ts`, `scripts/language-factory.mjs`; `language:check` and `language:demo` |
| 13 | Adapters: Mandarin, Spanish, Japanese, Arabic (RTL), Korean, Polish | **PASS** | six specs; Mandarin/Spanish graphs; non-whitespace/RTL/morphology fixtures; **fixtures, not courses** |
| 14 | Original rights-cleared Spanish demo + Mandarin fixtures | **PASS** | `languages/es/pack.json` (synthetic, CC BY 4.0); `languages/zh/*`; **not a course** |
| 15 | Contributor task contracts, validation and gap-driven generation | **PASS** | `tasks.ts`; 12 generated Spanish tasks; `languages/task-contracts.json` |
| 16 | MCP-first integration with the existing contributor engine | **PARTIAL** | 7 read-only language tools + proposal tool added to existing worker; local in-process demo; **hosted catalog not deployed** |
| 17 | Reproducible end-to-end gap→task→claim→submit→review→stage demo | **PASS** | `npm run language:contribution`; synthetic reports; staged-only |
| 18 | Verification architecture L0–L4 | **PARTIAL** | L0 structural and L3 leakage/scoring checks automated; L1/L2/L4 human processes not operational |
| 19 | Open Language Lab contracts + minimal read-only demo | **PARTIAL** | `lab.ts`, static `apps/lab-explorer/`; no hosted Lab/auth/onboarding |
| 20 | Roadmap R0–R8, stable IDs, launch vs research separation, metrics | **PASS** | `ROADMAP.md`, `docs/ROADMAP.md`, `docs/PHASE2-ARCHITECTURE.md` |
| 21 | Tests, CI and provenance gates | **PASS** | deterministic tests; `language:check`; CI includes `science:check`, `language:check`, provenance and sync |
| 22 | Separate PR, CI evidence and handoff | **PASS** | PR #3; CI run `52159835221` passed all steps, including the cross-repo guard after the documented anti-starvation divergence |

No deliverable is marked PASS on the basis of docs alone: a PASS requires
implemented code plus deterministic checks. Items 3–11, 16, 18, 19 and 22 are
intentionally partial because the phase does not ship external data, a
production learner UI, a hosted Lab, human evidence or deployment.

## Implemented and tested

- Language Graph, construction and language-spec validation.
- Corpus metadata/statistics arithmetic and coverage.
- Competency graph/objective validation and gap detection.
- Four learner models, goal-change evidence preservation, diagnostic bypass and
  a deterministic reference route.
- Spanish synthetic vertical slice: spec → graph → competency → objective →
  pack → held-out assessment → corpus → gap → generated tasks.
- Contributor task graph, stable IDs, state transitions and seed conversion.
- Read-only MCP language tools and proposal without writing.
- In-process contributor lifecycle to staged acceptance.
- Lab snapshot/public-task redaction and static read-only view.
- Scientific phase-1 checks remain green.
- Modality-safe audio evidence and the local authenticated reviewer-attestation
  contract, including restore/backup/server regressions (synthetic server only;
  no reviewed audio assets or hosted review workflow).

## Experimental

- `planRoute` and the intervention list. They are not the production scheduler.
- Language Factory readiness and task generation. They are reference contracts,
  not a production service.
- Lab MCP catalog injection. Local only until a host binding is configured.
- Construction pedagogy and all learning-experience journeys. These are
  hypotheses, not established methods.

## Planned

- Independent linguistic review of every fixture.
- Real rights-cleared corpora and audio.
- Adaptive conversation engine and immersion bridge implementation.
- Production orchestrator adapter (with scheduler-owner review).
- Hosted Lab/auth/onboarding and real activity feed.
- Human learner studies for durable communicative competence, delayed retention
  and transfer.

## Blocked

- **L4 human learner evidence**: no study results; efficacy claims are blocked.
- **L1 independent linguistic review**: no reviewer sign-off.
- **Real corpus statistics**: no rights-cleared corpus and no sampling review.
- **Audio/listening assessment**: no reviewed audio assets.
- **Production scheduler adapter**: must not modify the active scheduler here.
- **Hosted Lab/deployment/public registration**: requires authorization and
  privacy review.
- **PR CI**: verify on GitHub; do not infer a pass from local commands.

## Evidence commands

```sh
npm test
npm run science:check
npm run science:baseline
npm run language:check
npm run language:demo
npm run language:contribution
npm run lab:demo
npm run sync:check
npm run provenance
npm run provenance:release
```

Local results are recorded in the PR description, not fabricated here. A local
pass is not a deployment or an independent verification. CI run `52159835221`
(PR #3) is the current automated evidence; re-check it before relying on this
file.
