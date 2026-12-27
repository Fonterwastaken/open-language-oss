# Open Language Architecture

Status: foundational scientific contracts established. The production learning policy is unchanged. The scientific layer is an additive projection with a working end-to-end fixture.

This document maps the scientific responsibilities to packages, defines the architectural contracts that must exist now, and states what is deliberately deferred.

## 1. Design goals

The architecture must:

- separate descriptive language structure from acquisition process;
- represent partially observable knowledge, competing explanations and uncertainty;
- keep measurement constructs separate;
- support extended meaningful input and communicative practice;
- make teaching decisions inspectable and reproducible;
- gate complex optimisation behind causal evidence;
- keep every scientific claim traceable to stable identifiers and an evidence level;
- evolve without redesigning the core data contracts.

It must not:

- create a package for every scientific discipline;
- duplicate the production or benchmark agents;
- encode one contested theory as the architecture;
- present simulation or product telemetry as causal human evidence;
- infer learner identity or culture from demographic data;
- deploy adaptive optimisation without evidence.

## 2. Layers

```text
┌──────────────────────────────────────────────────────────────┐
│ Learner experience                                           │
│ sessions, curriculum, repair, dialogue, reading, speaking,   │
│ extended input, motivation and pragmatic views               │
│ packages/learner-experience, packages/speech-core            │
└──────────────────────────────┬───────────────────────────────┘
                               │ uses evidence and decisions
┌──────────────────────────────▼───────────────────────────────┐
│ Learning runtime                                             │
│ evidence replay, memory, knowledge channels, diagnostics,    │
│ transfer state, candidate ranking, assessment separation     │
│ packages/learning-runtime                                    │
└──────────────────────────────┬───────────────────────────────┘
                               │ typed pack + evidence
┌──────────────────────────────▼───────────────────────────────┐
│ Language representation                                      │
│ packs, units, competencies, modalities, exercises, stories,  │
│ prerequisites, error patterns and diagnostic probes          │
│ packages/language-ir                                         │
└──────────────────────────────┬───────────────────────────────┘
                               │ structural types
┌──────────────────────────────▼───────────────────────────────┐
│ Scientific contracts and governance                          │
│ acquisition, belief, misconceptions, transfer, fluency,      │
│ phonology, input, composition, teaching, motivation,         │
│ pragmatics, experiments, mechanisms, registry                │
│ packages/learning-science + science/ + docs/                 │
└──────────────────────────────────────────────────────────────┘

Storage (packages/storage) owns the evidence journal and history.
Science data (science/*.json) is loaded by scripts and CI, not by the runtime.
```

Dependency rules:

- `language-ir` has no dependency on the scientific layer.
- `learning-science` imports **types only** from `language-ir`; it must not import the runtime or learner experience.
- `learning-runtime` may import scientific contracts only when a contract is adopted by the production policy; this PR does not change the policy.
- `learner-experience` may import `learning-science` contracts. The extended-input adapter does so.
- `speech-core` remains independent; pronunciation evidence contracts live in `learning-science`, and speech utilities can later consume them.
- No package cycles. Registry JSON is data, not a runtime module.

## 3. Package responsibility map

| Scientific responsibility | Package / module | Existing mechanism reused | Evidence status |
| --- | --- | --- | --- |
| Acquisition model and interventions | `learning-science/src/acquisition.ts` | `SkillState`, `guidedStage`, repair policy | theory, unvalidated |
| Interlanguage and competing explanations | `learning-science/src/misconceptions.ts` | `errorPatterns`, `probeFor`, `updateHypotheses` | theory, heuristic |
| Diagnostic activity selection | `learning-science/src/misconceptions.ts`, `belief.ts` | `diagnosticValue`, repair loop | simulation only |
| Cross-linguistic transfer | `learning-science/src/transfer.ts` | language tags, units, scenarios | theory, empty catalogue |
| Probabilistic learner model | `learning-science/src/belief.ts`, `learning-runtime/src/memory.ts`, `knowledge.ts` | Beta estimate, half-life memory, channels | observational heuristics |
| Automaticity and fluency | `learning-science/src/fluency.ts` | `independentLatencyMs`, `expectedTaskSeconds` | theory, guard only |
| Perception and pronunciation | `learning-science/src/phonology.ts`, `speech-core/src/lab.ts`, `acoustics.ts`, `sandhi.ts` | tone/phoneme lab, surface tones | theory, no listener data |
| Extended comprehensible input | `learning-science/src/input.ts`, `learner-experience/src/extensive-input.ts`, `environment.ts` | stories, tokenizer, coverage | theory, heuristic |
| Compositional competence | `learning-science/src/compositional.ts` | units, constructions, prerequisites | theory, no human tests |
| Optimal teaching | `learning-science/src/teaching.ts`, `learner-experience/src/adaptive-policy.ts`, `curriculum.ts` | candidate ranking, session arbitration | theory, baselines only |
| Motivation and habit | `learning-science/src/motivation.ts`, `learner-experience/src/learner-portrait.ts`, `study-time.ts` | preferences, goals, session history | theory, no cohort data |
| Pragmatics | `learning-science/src/pragmatics.ts`, `learner-experience/src/conversation-repair.ts`, `dialogue.ts` | scenario reactions, repair follow-ups | theory, no human data |
| Causal evaluation | `learning-science/src/experiments.ts`, `storage/src/history.ts` | evidence journal, session history | governance contract |
| Scientific governance | `learning-science/src/registry.ts`, `mechanisms.ts`, `contracts.ts`, `docs/` | none | governance contract |
| Agent research programs | [AGENTS.md](../AGENTS.md), `SCI-AGT-*` | none | process contract |

The machine-readable registry records the same mapping in `packageMapping`, with stable problem IDs and dependencies.

## 4. New package: `learning-science`

The package is intentionally cohesive. It does not contain one module per discipline, and it contains no empty placeholders.

| Module | Contract |
| --- | --- |
| `claims.ts` | Evidence levels, claim strength, causal-language guard, single-response mastery guard |
| `acquisition.ts` | Acquisition dimensions, evidence requirements, interventions, contested transition proposals |
| `belief.ts` | Beta beliefs, BKT baseline, assistance weighting, sufficiency statuses, calibration, expected information gain |
| `misconceptions.ts` | Misconception graph, competing explanations, explanation inference, discriminating activity selection |
| `transfer.ts` | Repertoire validation, transfer features, testable hypotheses, language-pair programs |
| `fluency.ts` | Fluency levels, latency evidence, speed guard, immediate/delayed separation |
| `phonology.ts` | Construct separation, pronunciation evidence, HVPT block validation, prosody |
| `input.ts` | Extended input, comprehensibility prediction, ranking, balance, narrative continuity |
| `compositional.ts` | Compositional competence, novel-combination tests, leakage checks, construction-efficiency study |
| `pragmatics.ts` | Communicative episodes, intention and mutual understanding, context-relative rubrics, repair |
| `motivation.ts` | Motivation signals, anti-manipulation evaluation, effort versus friction, voluntary return |
| `teaching.ts` | Objective, candidate scoring, seeded baselines, deployment gate, outcome separation |
| `experiments.ts` | Experiment registry, participant criteria, outcomes, contamination controls, claim permissions |
| `registry.ts` | Scientific problem registry, dependencies, contract usage, topological order, audit |
| `mechanisms.ts` | Mechanism governance manifest and coverage checks |
| `contracts.ts` | Architectural contract manifest and enforcement metadata |
| `vertical-slice.ts` | Adapter from pack + observations to a conservative scientific report |
| `simulation.ts` | Deterministic diagnostic-selection simulation baseline |

## 5. Science data layout

```text
science/
  registry.json          35 stable SCI-* problems, 14 domains, 105 theories
  contracts.json         20 architectural contracts, 20 established
  mechanisms.json        16 documented major mechanisms
  experiments.json       1 completed simulation, 1 planned human study
  results/
    EXP-SIM-001.json     reproducible simulation result and negative finding
  fixtures/
    repertoire.json      synthetic multilingual repertoire, no demographics
    transfer-features.json  sourced-to-be language-pair feature fixture
    language-pair-program.json  bounded contributor programs
  schema/                8 draft 2020-12 JSON Schema documents
  README.md              data dictionary and commands
```

The JSON files are the machine-readable source of truth for scientific governance. They are validated by TypeScript modules and by `npm run science:check`.

## 6. Vertical-slice data flow

```text
science/fixtures/mandarin-diagnostics-demo.json
        │ validatePack (schema v1, unchanged)
        ▼
Pack ──► EvidenceProjection (learning-runtime) ──► Evidence
        │                                         │
        │                                         ▼
        │                                SliceObservation
        │                                         │
        ▼                                         ▼
stories ──► planStoryInput (learner-experience)   analyzeLearnerSlice (learning-science)
        │                                         │
        ▼                                         ├─ acquisition profiles (no ladder)
comprehensibility prediction                     ├─ Beta beliefs with sufficiency
        │                                         ├─ per-competency misconception graph
        │                                         ├─ information-gain recommendation
        │                                         ├─ observational claims with limitations
        │                                         └─ integrity flags (no causal / ASR / demographic claims)
        ▼
learner choice and limitations
```

The adapter consumes the **existing** pack fields `errorPatterns` and `probeFor`. No pack schema change is required. The fixture is original synthetic content and validates under the existing `language-ir` validator.

Run:

```sh
npm run build
npm run demo:science
npm run science:check
npm run science:baseline
```

`demo:science` prints beliefs, acquisition dimensions, per-competency explanation rankings, the selected informative activity, story comprehensibility and the integrity flags. `science:check` validates all registries and reproduces the simulation result.

## 7. Architectural contracts that must exist now

These contracts are defined in [science/contracts.json](../science/contracts.json) and enforced by code. They are established now because retrofitting them would require rewriting evidence, claims, experiments or learner-facing explanations.

| ID | Contract | Enforcing module | Why now |
| --- | --- | --- | --- |
| CONTRACT-01 | Stable scientific identifiers and versioning | `registry.ts` | Evidence and negative results must remain traceable across revisions. |
| CONTRACT-02 | Evidence level and claim strength | `claims.ts` | Prevents simulation and telemetry from becoming causal claims. |
| CONTRACT-03 | Observation envelope and partial observability | `belief.ts` | Assistance, confidence and context must be recorded before instrumentation grows. |
| CONTRACT-04 | Measurement construct separation | `phonology.ts` | Prevents ASR, recognition and fluency from collapsing into one score. |
| CONTRACT-05 | Acquisition dimensions without a universal sequence | `acquisition.ts` | Prevents hard-coding one contested pedagogy. |
| CONTRACT-06 | Misconception graph and competing explanations | `misconceptions.ts` | Prevents single-error diagnosis and biased evidence collection. |
| CONTRACT-07 | Repertoire and transfer hypotheses without demographic inference | `transfer.ts` | Prevents identity-based stereotyping and confounded transfer research. |
| CONTRACT-08 | Belief state, assistance and evidence sufficiency | `belief.ts` | Prevents one success from unlocking mastery. |
| CONTRACT-09 | Diagnostic activity contract with predicted observations and cost | `misconceptions.ts` | Enables information-driven rather than engagement-driven diagnosis. |
| CONTRACT-10 | Comprehensibility and coverage prediction | `input.ts` | Prevents coverage from being reported as comprehension. |
| CONTRACT-11 | Novel-combination test independence | `compositional.ts` | Prevents memorised exemplars from being called generalisation. |
| CONTRACT-12 | Teaching objective, baselines and deployment gate | `teaching.ts` | Prevents premature adaptive optimisation. |
| CONTRACT-13 | Experiment registry and preregistration linkage | `experiments.ts` | Prevents unfalsifiable or retrospectively defined research. |
| CONTRACT-14 | Mechanism governance manifest | `mechanisms.ts` | Prevents mechanisms from ossifying or hiding limitations. |
| CONTRACT-15 | Motivation and anti-manipulation constraints | `motivation.ts` | Prevents retention pressure from being called educational success. |
| CONTRACT-16 | Participant privacy and human-data boundary | `experiments.ts` | Prevents research without consent or privacy planning. |
| CONTRACT-17 | Pragmatic success and context-relative appropriateness | `pragmatics.ts` | Prevents grammar matching and cultural stereotypes from defining communication. |
| CONTRACT-18 | Simulation, observational and causal separation in reporting | `claims.ts` | Prevents evidence-level inflation in reports and demos. |
| CONTRACT-19 | Extended-input planning adapter | `learner-experience/src/extensive-input.ts` | Connects the scientific input contract to the working vertical slice. |
| CONTRACT-20 | Delayed and independent outcome separation | `fluency.ts` | Prevents immediate gains from being reported as durable learning. |

Contract guarantees and failure modes are stored per contract in the manifest. `science:check` verifies that every established contract has an existing enforcing module and that every problem references at least one contract.

### Deferred, not forgotten

The following are intentionally **not** established as code contracts yet:

- a production experimentation service and assignment engine;
- a human participant data platform;
- a calibrated psychometric item bank;
- a complete language-pair feature catalogue;
- an ASR-based pronunciation grader;
- a complex adaptive optimiser;
- separate packages for individual scientific disciplines.

These are deferred because they depend on evidence, ethics review or data that do not yet exist. Creating empty packages or speculative services would add maintenance cost without scientific value. The contracts above are the extension points that keep those future implementations compatible.

## 8. What must not change without an experiment

The following are scientific claims or learner-facing behaviours. They require an experiment record, an evidence-level check and human review before a production change:

- any rule that promotes a learner to mastery or unlocks content based on one response;
- any learner-facing diagnosis or misconception label;
- any claim that a pronunciation score measures intelligibility or naturalness;
- any adaptive policy that changes what a learner sees;
- any claim that extended input improves learning;
- any construction-efficiency claim;
- any transfer hypothesis applied to a learner;
- any motivation mechanic intended to increase return;
- any model or threshold presented as calibrated.

## 9. Testing and CI

`npm test` builds TypeScript and runs deterministic Node tests. `tests/learning-science.test.mjs` covers:

- registry, contract, mechanism and experiment validation;
- rejection of settled theories, demographic fields, causal simulation claims, leakage and single-response mastery;
- belief, BKT, calibration and sufficiency;
- acquisition dimension evidence requirements;
- misconception inference and information-gain selection;
- transfer hypothesis generation;
- fluency, phonology, input, composition, pragmatics, motivation and teaching contracts;
- the vertical-slice report.

`npm run science:check` additionally:

- validates every JSON registry;
- checks contract modules exist;
- checks mechanism coverage and durable measurements;
- checks that completed simulation result files exist and reproduce within tolerance;
- checks the registered primary outcome matches the reproducible result;
- validates fixtures and the vertical-slice integrity flags;
- checks required documentation exists.

## 10. Privacy and security boundaries

- The public repository contains no human participant records, private study exports or production audio.
- Repertoire fixtures are synthetic and validated against demographic-field rejection.
- Experiment records require consent and privacy fields for human participants.
- Simulations declare `humanParticipants: false`.
- Learner-facing reports include integrity flags and limitations.
- No credentials or secrets are stored in the repository.

## 11. Evolution rules

1. Add a problem ID before adding a mechanism.
2. Add or revise a contract only with a rationale, guarantees, consumers and failure mode.
3. Never reuse an ID for a different claim.
4. Version schema changes; do not silently reinterpret old fields.
5. Keep simulation and human evidence in separate files and records.
6. Deprecate mechanisms explicitly; do not delete their history.
7. Re-run `science:check` after every registry or contract change.
8. When evidence contradicts a mechanism, update its status and revision record before changing code.

## 12. Open architecture questions

- Should the production runtime consume `learning-science` beliefs directly, or keep the adapter separate until calibration data exist?
- How should instrumentation collect context and accessibility data without surveillance?
- Which acquisition dimensions can be measured reliably from product interactions?
- Should the pack schema gain explicit construction-coverage metadata, or should coverage remain derived?
- How should independent human verification be organised for a small open project?
- What is the right boundary between learner-facing explanations and research-grade diagnostics?
- When should a deferred contract be promoted, and what evidence is required?

These questions are tracked in the registry and roadmap. The architecture is expected to change in response to evidence.

## Phase 2: language-intelligence package

`packages/language-intelligence` is independent of the production scheduler and
does not import `learner-experience` or `learning-runtime`. It imports evidence
types from `learning-science` and pack types/validation from `language-ir`:

```
language-ir ─┐
learning-science ─┼─> language-intelligence ─> language-factory CLI
                  │        │                    └─> Lab snapshot
                  │        ├─> graph / construction / spec
                  │        ├─> competency / objectives / corpus
                  │        ├─> four learner models / route reference
                  │        └─> task contracts ─> existing contributor app
                  └─> existing learner experience / scheduler (unchanged)
```

| Responsibility | Module | Evidence status |
| --- | --- | --- |
| Language Graph and gaps | `graph.ts` | structural validation, synthetic fixtures |
| Constructions and realization | `construction.ts` | linguistic form only; no learner generalisation |
| Language specs/tokenization | `language-spec.ts` | structural; no full analyzer |
| Competency Graph/objectives | `competency.ts` | design hypotheses |
| Corpus metadata/coverage | `corpus.ts` | synthetic counts only |
| Four learner models/route | `personalization.ts` | reference planner, experimental |
| Language Factory/readiness | `factory.ts` | L0–L3 partial, L4 blocked |
| Gap-driven task contracts | `tasks.ts` | proposals, no external completion |
| Public Lab snapshot | `lab.ts` | read-only, synthetic marker |

The existing `learning-runtime` scheduler remains the production scheduler. A
future integration must add an adapter with regression and rollback tests, not
replace it from this package. See [PHASE2-ARCHITECTURE.md](PHASE2-ARCHITECTURE.md)
and [LEARNING-ORCHESTRATOR.md](LEARNING-ORCHESTRATOR.md).
