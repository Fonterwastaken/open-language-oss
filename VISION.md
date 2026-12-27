# Open Language Vision

Open Language is an open, local-first research and learning system for language acquisition. It is not a fixed course, a single teaching method or a claim that language learning has been solved. It is an architecture for discovering, testing and continuously improving effective methods of language acquisition, with scientific integrity as a first-class requirement.

## The long-term objective

Maximise **expected durable communicative competence gained per unit of learner time**, subject to:

- the learner's own goals and consent;
- wellbeing, accessibility and dignity;
- uncertainty about what works for this learner;
- the limits of the evidence available;
- the right to stop, change goals or use the system differently.

"Competence" means the ability to understand and be understood in meaningful communication, not accuracy on isolated exercises. "Durable" means retained and usable after a delay and outside the exact teaching task. "Per unit of learner time" means the objective is educational efficiency, not engagement, session count or streak length.

Immediate exercise performance is a weak proxy. A method that raises today's accuracy while leaving no durable competence has not succeeded.

## Descriptive structure is not acquisition

Linguistic description and learning process are different objects of study. A pack can describe units, constructions, contrasts, prerequisites and communicative situations without explaining how a human acquires, proceduralises, automatises, generalises or loses them.

The system must therefore represent:

- **acquisition states and possible transitions**, with evidence and uncertainty;
- **competing explanations** for learner behaviour, including systematic error, incorrect generalization, incomplete knowledge, retrieval failure and accidental mistakes;
- **partial observability**: knowledge is inferred from noisy behaviour, assistance, guessing and slips;
- **interlanguage**: the learner's evolving internal system, not a deficit checklist;
- **cross-linguistic transfer** from a declared repertoire, never from demographic stereotypes;
- **separate perceptual, productive, pragmatic and fluency constructs**;
- **extended meaningful input**, not only isolated micro-exercises;
- **compositional capacity and demonstrated composition** as distinct claims;
- **motivation, wellbeing and habit** without manipulative engagement mechanics;
- **causal evaluation** through registered experiments, negative results and independent replication.

No universal linear acquisition sequence is assumed. No single method is assumed optimal for all learners. The initial architecture is not assumed optimal.

## What we are trying to build

A learning system with four interlocking layers:

1. **Language representation** — versioned packs describing units, competencies, modalities, prerequisites, practice and assessment separation, authored error patterns and diagnostic probes.
2. **Learning runtime** — deterministic replay of evidence, memory and belief projections, diagnostic hypotheses, transfer state and interpretable candidate ranking.
3. **Learner experience** — sessions, guided courses, repair loops, dialogues, reading, speaking and extensive input, all bounded by explicit evidence and accessibility rules.
4. **Scientific layer** — stable problem and experiment identifiers, evidence levels, competing-explanation contracts, measurement separation, reproducible baselines, governance manifests and a dependency-aware roadmap.

The scientific layer is not decoration. It constrains what the product may claim and shapes the contracts that would be expensive to retrofit later.

## Scientific stance

We treat the following as commitments, not findings:

- **Theories are contested.** Skill acquisition, usage-based learning, dynamic systems, explicit/implicit interfaces, contrastive analysis, perceptual assimilation, HVPT, comprehensible input, self-determination theory and many other frameworks are candidates with different evidence, scope and limitations. None is presented as settled.
- **Evidence has levels.** Simulation evidence tests decision logic. Observational evidence describes associations in product data. Causal human evidence requires a comparison and independent outcomes; established claims additionally require replication. These levels are never conflated.
- **Negative results are results.** Null, inconclusive and failed findings must be recorded and published. They are not hidden to protect a roadmap.
- **Consensus is not truth.** Multiple agents or reviewers agreeing is not empirical evidence. Verification must be independent and, where relevant, human.
- **Learners are not labels.** A diagnosis is a ranked set of testable explanations, not an identity. A repertoire is not a nationality. A latency is not a person.
- **Measurement constructs stay separate.** Perception is not production. Transcription is not intelligibility. Recognition is not recall. Immediate accuracy is not delayed retention. Compositional capacity is not demonstrated composition.
- **Optimisation is gated.** Complex adaptive policies are not deployed without causal evidence, independent delayed outcomes, replication, contamination control and wellbeing review. Reproducible baselines come first.

## What this repository is not

This public snapshot is **not**:

- proof of learning efficacy;
- a calibrated pronunciation grader;
- a complete language course;
- a production deployment;
- a substitute for independent linguistic, pedagogical and ethical review;
- a claim that any included theory, metric or policy is correct;
- a system for ranking, labelling or gatekeeping learners;
- a licence to infer language background, culture or ability from identity data.

The release includes original software, synthetic fixtures and a deterministic simulation baseline. It does **not** include human participant records, private research data, production audio or full course packs.

## Success criteria

We will consider the scientific architecture successful when:

1. Every major mechanism has a documented problem, competing theories, evidence, limitations, testable hypotheses, measurements, failure modes and revision or rejection criteria.
2. Every learner-facing claim can be traced to a stable problem ID, evidence level and, where applicable, experiment ID.
3. Product telemetry is never reported as causal learning evidence.
4. A single successful response never establishes mastery, and assisted or recognition evidence is never counted as independent production.
5. Diagnostic recommendations state their uncertainty, cost and limitations.
6. Extended input and communicative practice are represented as first-class learning experiences.
7. Reproducible baselines exist for every adaptive policy, and complex optimisation is blocked until the deployment gate is cleared.
8. Negative and inconclusive results are easy to publish and impossible to silently delete.
9. Cross-linguistic hypotheses are generated from sourced language-pair features and declared repertoires, never from demographic proxies.
10. The architecture can add a new theory, explanation, measurement, language pair or experiment without redesigning the core data contracts.
11. Learners can understand what the system is doing, why, and how to opt out.
12. Contributors can independently reproduce the scientific checks in this repository.

These are architectural and scientific integrity criteria. They do not demonstrate learning gains. Demonstrating gains requires the human research program described in [docs/ROADMAP.md](docs/ROADMAP.md) and registered in [science/experiments.json](science/experiments.json).

## Responsibilities and where they live

| Scientific responsibility | Primary location |
| --- | --- |
| Acquisition model, states and interventions | `packages/learning-science/src/acquisition.ts`, `SCI-ACQ-*` |
| Interlanguage and misconception graph | `packages/learning-science/src/misconceptions.ts`, `SCI-INT-*` |
| Cross-linguistic transfer and repertoire | `packages/learning-science/src/transfer.ts`, `SCI-XFR-*` |
| Probabilistic learner model and active diagnosis | `packages/learning-science/src/belief.ts`, `SCI-PRB-*` |
| Automaticity, fluency and latency | `packages/learning-science/src/fluency.ts`, `SCI-FLU-001` |
| Perception, production and pronunciation evidence | `packages/learning-science/src/phonology.ts`, `SCI-PHN-*` |
| Extended comprehensible input | `packages/learning-science/src/input.ts`, `packages/learner-experience/src/extensive-input.ts`, `SCI-INP-*` |
| Compositional competence and novel tests | `packages/learning-science/src/compositional.ts`, `SCI-CMP-*` |
| Optimal teaching objective and baselines | `packages/learning-science/src/teaching.ts`, `SCI-OPT-*` |
| Motivation, habit and anti-manipulation | `packages/learning-science/src/motivation.ts`, `SCI-MOT-*` |
| Pragmatics and social competence | `packages/learning-science/src/pragmatics.ts`, `SCI-PRG-*` |
| Causal evaluation and research integrity | `packages/learning-science/src/experiments.ts`, `science/experiments.json`, `SCI-CAU-*` |
| Scientific architecture governance | `packages/learning-science/src/mechanisms.ts`, `science/mechanisms.json`, `SCI-GOV-*` |
| Agent research programs | [AGENTS.md](AGENTS.md), `SCI-AGT-*` |

The machine-readable source of truth is [science/registry.json](science/registry.json), with contracts in [science/contracts.json](science/contracts.json), mechanism documentation in [science/mechanisms.json](science/mechanisms.json) and experiments in [science/experiments.json](science/experiments.json).

## Open questions

We do not know:

- which acquisition dimensions are measurable from realistic product evidence;
- whether diagnostic explanation graphs improve human learning rather than only simulation metrics;
- how to calibrate learner beliefs without intrusive assessment;
- when extended input is more valuable than focused instruction for a given learner;
- whether reusable constructions improve durable competence per hour;
- which motivation designs support sustainable habits without manipulation;
- how to evaluate communicative success across varied contexts and communities without imposing one norm;
- how to conduct ethical, adequately powered human research inside a small open project;
- which architectural contracts will prove insufficient and need revision.

These questions are the research program. The system is designed to change its mind.

## How to participate

Read [PRINCIPLES.md](PRINCIPLES.md), [AGENTS.md](AGENTS.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/SCIENCE-GOVERNANCE.md](docs/SCIENCE-GOVERNANCE.md) and [docs/ROADMAP.md](docs/ROADMAP.md). Pick a problem ID from the registry, work inside a bounded contributor program, attach traceable evidence and verification, and publish negative results.

The goal is not to encode a fixed theory of language learning. The goal is to create an open system capable of discovering, testing and continuously improving effective methods of language acquisition.


## Phase 2 language intelligence

Phase 2 adds Language, Competency and Personal Knowledge graphs, a Language Factory for machine-readable specs and a read-only Lab. These are integration infrastructure, not a claim that language acquisition has been solved. Semantic mappings can be partial, contested or language-specific; construction productivity is not learner generalisation; corpus frequency is not difficulty. The long-term objective remains durable communicative competence per unit learner time, established with independent assessment and delayed transfer evidence.

See [docs/PHASE2-ARCHITECTURE.md](docs/PHASE2-ARCHITECTURE.md).