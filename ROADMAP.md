# Roadmap R0–R8

Stable phase IDs are kept across updates. The scientific M0–M5 roadmap remains
in [docs/ROADMAP.md](docs/ROADMAP.md); it is a research track, not a launch
prerequisite. This roadmap separates launch blockers from long-term research.

Legend: **done** (implemented/tested), **partial**, **planned**, **blocked**,
**owned elsewhere** (do not duplicate).

## R0 — Production readiness

| ID | Task | Status | Dependency / boundary |
| --- | --- | --- | --- |
| R0.1 | Preserve existing learner app/scheduler/deployment | owned elsewhere | Antigravity owns production readiness; do not modify active scheduler |
| R0.2 | Provenance, licence and sync gates | done | `npm run provenance`, `sync:check`; unresolved material quarantined |
| R0.3 | Security and privacy review | partial | existing `SECURITY.md`; no new public surface deployed |
| R0.4 | Launch decision | owned elsewhere | [docs/LAUNCH-DECISION-2026-12-27.md](docs/LAUNCH-DECISION-2026-12-27.md) |

**Launch blockers are not the science roadmap.** A missing human study may block
an efficacy claim without blocking a code-first snapshot.

## R1 — Scientific foundations

| ID | Task | Status | Evidence |
| --- | --- | --- | --- |
| R1.1 | Problem/contract/mechanism registries | done | `science/*.json`, `npm run science:check` |
| R1.2 | Conservative acquisition/belief models | done | `packages/learning-science`, 22 phase-1 tests |
| R1.3 | Negative simulation and planned human study | done | `EXP-SIM-001`, `EXP-HUM-001`; no causal human evidence |
| R1.4 | Human efficacy study | planned | requires ethics, recruitment, preregistration |

## R2 — Language Intelligence

| ID | Task | Status | Acceptance |
| --- | --- | --- | --- |
| R2.1 | Language Graph schema/validator | done | `validateLanguageGraph`; Spanish/Mandarin fixtures |
| R2.2 | Construction schema + realization | done | slots, counterexamples, productivity; linguistic-only claim |
| R2.3 | Semantic model without English pivot | done | shared/language-specific concepts; many-to-many mappings |
| R2.4 | Resource adoption evaluation | partial | [docs/SEMANTIC-RESOURCES.md](docs/SEMANTIC-RESOURCES.md); no external data imported |
| R2.5 | Linguistic review of fixtures | planned/blocked | independent reviewer and source evidence required |
| R2.6 | Grounding (images/actions/audio/stories) | planned | no UI or asset pipeline yet |

## R3 — Acquisition and learner intelligence

| ID | Task | Status | Acceptance |
| --- | --- | --- | --- |
| R3.1 | Four learner models | done | `LearnerModels` validator; no learning-style field |
| R3.2 | Goal changes preserve evidence | done | `applyGoalChange`; tests preserve Knowledge Model |
| R3.3 | Diagnostic bypass of mastered content | done | strict evidence threshold; tests |
| R3.4 | Personal routes over shared competencies | partial | deterministic `planRoute` demo; no production integration |
| R3.5 | Calibrated learner model | planned | needs real data and held-out validation |
| R3.6 | Receptive-productive asymmetry | partial | modelled as separate competencies; no learner study |

## R4 — Teaching Intelligence and orchestration

| ID | Task | Status | Acceptance |
| --- | --- | --- | --- |
| R4.1 | Reference intervention planner | partial | reasons/logging/context; does not modify production scheduler |
| R4.2 | Starvation/failure-loop metrics | planned | policy requirements documented; no production proof |
| R4.3 | Experimental policy comparison | planned | preregistration, assignment, independent outcomes |
| R4.4 | Production adapter | blocked | needs scheduler owner review and regression/rollback tests |

## R5 — Learning Experience 2.0

| ID | Task | Status | Acceptance |
| --- | --- | --- | --- |
| R5.1 | Journey contract | done | [docs/LEARNING-EXPERIENCE-V2.md](docs/LEARNING-EXPERIENCE-V2.md) |
| R5.2 | Six testable journeys | partial | designs and measures, no screens/studies |
| R5.3 | Adaptive conversation | planned | contract only; no dialogue engine |
| R5.4 | Immersion bridge | planned | consent/privacy contract only; no recorder |
| R5.5 | Accessibility and graceful failure | partial | existing baseline; journey-level tests absent |

## R6 — Lab and MCP

| ID | Task | Status | Acceptance |
| --- | --- | --- | --- |
| R6.1 | Lab data contract | done | `LabSnapshot`, `buildLabSnapshot` |
| R6.2 | Read-only static Lab demo | done | `apps/lab-explorer/`; synthetic snapshot |
| R6.3 | Read-only MCP language tools | partial | tools added; hosted catalog injection not deployed |
| R6.4 | Hosted Lab/auth/onboarding | blocked | needs authorization, privacy review, deployment |
| R6.5 | Real activity feed | blocked | no real contributor activity may be invented |

## R7 — Language Factory

| ID | Task | Status | Acceptance |
| --- | --- | --- | --- |
| R7.1 | Machine-readable specs, six adapters | done | `languages/*/spec.json`; `language:check` |
| R7.2 | Graph/competency/objective scaffolding | partial | validator + `init`; no automated linguistic generation |
| R7.3 | Pack lifecycle/readiness CLI | done | `language-factory.mjs`; `readiness` shows L4 blocked |
| R7.4 | Spanish vertical slice | done | synthetic pack + held-out items + tasks |
| R7.5 | Real corpus/audio assets | blocked | rights, provenance and review required |
| R7.6 | Production Factory service | planned | no deployment in this branch |

## R8 — Continuous experimentation

| ID | Task | Status | Acceptance |
| --- | --- | --- | --- |
| R8.1 | Metrics definition | done | competence per time, delayed retention, transfer; no opaque composite |
| R8.2 | Experiment registry | partial | scientific experiments exist; learner-platform experiments not automated |
| R8.3 | Independent verification pipeline | partial | L0/L3 automation; L1/L2/L4 human processes not operational |
| R8.4 | Publish negative results | done | scientific negative simulation and limitations are public |
| R8.5 | Continuous evaluation of routes/content | planned | requires consent, instrumentation and preregistration |


## F3 — Autonomous language factory (phase 3)

This track is the current delivery phase. It reuses R2/R6/R7 contracts and does
not duplicate production readiness (R0), the active scheduler (R4) or the
scientific evidence track (R1).

| ID | Task | Status | Acceptance / boundary |
| --- | --- | --- | --- |
| F3-P0.1 | Agent operating procedure without a founder prompt | done | `AGENTS.md` autonomous start, stable IDs, stop conditions |
| F3-P0.2 | Six operational program profiles | done | `languages/programs.json`; six programs, nine-area coverage, sources, dependencies, assignments; **not courses** |
| F3-P0.3 | Rights-cleared corpus intelligence | done | UD Spanish-GSD v2.18 CC BY-SA 4.0; aggregate-only derivation with hashes; raw corpus outside Git |
| F3-P0.4 | Reproducible graph expansion | done | `extract`/`validate`/`integrate`; bounded Spanish+Mandarin structural links; linguistic review absent |
| F3-P0.5 | Dependency-aware task generation | done | `languages/tasks.json`; 45 tasks, seven explained factors, no filler |
| F3-P0.6 | MCP-first onboarding | done | new `get_program`, `get_task_dependencies`, `get_evidence`, `validate_submission`; proposals never create |
| F3-P0.7 | Stronger L0–L4 verification | done | deterministic vs linguistic vs human checks; rejection/disagreement/attribution rules; no false L1/L4 |
| F3-P0.8 | Genuine-gap contribution demo | done | corpus mismatch → artifact → dry-run → claim → submit → two local synthetic reviews → staged; external contributors zero |
| F3-P1.1 | Read-only Lab developer preview | done | six programs, tasks, evidence, verification, human+agent entry points; activity empty |
| F3-P1.2 | Factory CLI | done | `init`, `inspect`, `validate`, `analyze`, `gaps`, `tasks`, `provenance`, `prepare`, `submit` (dry run), `readiness`, `lab`; integration tests |
| F3-P1.3 | Permanent operating documentation | done | `AGENTS.md`, `ROADMAP.md`, `STATUS.md`, contributor/MCP/verification docs |
| F3-P2.0 | Hosted deployment/auth/Lab | blocked | requires owner authorization, privacy review and deployment |
| F3-P2.1 | Independent linguistic review | blocked | requires named qualified reviewers and source evidence |
| F3-P2.2 | Human learner evidence | blocked | requires ethics, consent, recruitment, preregistration |

Definition of done for F3: code exists, deterministic tests pass, limitations
are documented, and no artifact is promoted beyond the evidence it actually has.

## F4 — External contributor readiness (phase 4)

Usability and evidence only; no new architectural layer. F4 reuses F3/R6/R7.

| ID | Task | Status | Acceptance / boundary |
| --- | --- | --- | --- |
| F4-P0.1 | Fresh-contributor acceptance from an exported HEAD | done (local) | `scripts/accept-clean-checkout.mjs`; 11 documented steps, isolated local identities; not external participation |
| F4-P0.2 | 45-task quality audit and ten launch assignments | done | `languages/task-audit.json`, [docs/TASK-AUDIT.md](docs/TASK-AUDIT.md), [docs/PHASE4-TEN-ASSIGNMENTS.md](docs/PHASE4-TEN-ASSIGNMENTS.md); no blocked task promoted |
| F4-P0.3 | Adversarial contribution stress test | done | 34 contributor tests; unsupported claims, licensing, markup, injection, publication attempts, attribution |
| F4-P0.4 | MCP launch package | done (local) | [docs/MCP-LAUNCH-PACKAGE.md](docs/MCP-LAUNCH-PACKAGE.md); hosted vs local separated; deployment handoff |
| F4-P0.5 | Lab usability | done | ten assignments, roles, mobile tables, copyable instructions, no fabricated activity |
| F4-P0.6 | Integration handoff and CI evidence | partial | [docs/PHASE4-INTEGRATION-HANDOFF.md](docs/PHASE4-INTEGRATION-HANDOFF.md); CI/PR evidence recorded after push |
| F4-P1.0 | Hosted deployment, public registration, external sessions | blocked | requires owner authorization, production integration verification, real external identities and privacy review |
| F4-P1.1 | Independent linguistic/L4 evidence | blocked | unchanged from F3; no claim of truth or efficacy |

## Dependency spine

```
R1 science ──> R2 language graph ──> R3 learner models ──> R4 orchestration
                    │                         │                    │
                    └────> R7 Factory <───────┘                    │
                               │                                  │
                               └────> R6 Lab/MCP <────────────────┘
                                             │
                                             └──> R8 experiments

R0 launch readiness is a separate track; it must not wait for R8.
```

## Definition of done for this phase

A deliverable is done only when the code exists, deterministic tests pass, and
the limitations are documented. “Planned”, “experimental”, “staged” and
“structurally valid” are never reported as “deployed”, “independently verified”
or “effective”.
