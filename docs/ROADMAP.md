# Dependency-Aware Roadmap

This roadmap sequences scientific work by dependency and evidence, not by feature appeal. It deliberately separates:

- **contracts** that must exist before mechanisms proliferate;
- **simulation** that tests decision logic under assumptions;
- **observational** analysis of product data;
- **causal human** experiments;
- **replication and deployment review**.

A later milestone cannot claim the evidence of an earlier one. Simulation does not substitute for measurement; observational association does not substitute for causal experiment; one successful study does not substitute for replication.

## 1. Current state

**Foundations are established.** The repository now has:

- 35 stable scientific problems across 14 domains, with 105 competing theory records;
- 20 architectural contracts, all established with enforcing modules;
- 16 documented major mechanisms with evidence, limitations, testable hypotheses, failure modes and rejection criteria;
- 1 completed simulation with a negative/inconclusive finding (EXP-SIM-001);
- 1 planned randomized human study (EXP-HUM-001), with no results;
- deterministic scientific audit in CI;
- a working vertical-slice projection over the existing pack/evidence system;
- an extended-input planning adapter using the existing tokenizer.

**No human causal evidence exists in this repository.** No mechanism is presented as established. No learner-facing efficacy claim is made.

## 2. Dependency graph (simplified)

```text
SCI-CAU-001 Experiment registry
├── SCI-CAU-002 Designs, power, replication ──► SCI-MOT-003, SCI-OPT-003
├── SCI-CAU-003 Negative results, contamination, leakage ──► SCI-CMP-002, SCI-PRG-002
└── SCI-CAU-004 Evidence separation
    ├── SCI-GOV-001 Mechanism documentation
    │   ├── SCI-GOV-002 Theory pluralism
    │   └── SCI-AGT-001 Contributor programs
    │       ├── SCI-AGT-002 Independent verification
    │       └── SCI-XFR-002 Language-pair programs
    └── SCI-OPT-003 Deployment gate

SCI-ACQ-001 Acquisition process model
├── SCI-ACQ-002 Interventions
├── SCI-INT-001 Interlanguage
│   └── SCI-INT-002 Misconception graph
│       └── SCI-INT-003 Diagnostic activities
├── SCI-PRB-001 Belief model
│   ├── SCI-PRB-002 Uncertainty and sufficiency
│   └── SCI-PRB-003 Active diagnosis
├── SCI-FLU-001 Fluency and automaticity
├── SCI-INP-001 Extended input
│   ├── SCI-INP-002 Comprehensibility
│   └── SCI-INP-003 Input/instruction/communication balance
├── SCI-CMP-001 Compositional competence
│   ├── SCI-CMP-002 Novel-combination tests
│   └── SCI-CMP-003 Construction efficiency
├── SCI-MOT-001 Motivation
│   ├── SCI-MOT-002 Effort vs friction
│   └── SCI-MOT-003 Voluntary return
├── SCI-PHN-001 Perception and production
│   └── SCI-PHN-002 Pronunciation evidence
├── SCI-PRG-001 Pragmatics
│   └── SCI-PRG-002 Intention and mutual understanding
└── SCI-XFR-001 Repertoire and transfer

SCI-OPT-001 Teaching objective
├── SCI-OPT-002 Policies and baselines
└── SCI-OPT-003 Outcomes and deployment gate
```

The machine-readable dependencies and a deterministic topological order are in [science/registry.json](../science/registry.json); `dependencyOrder` rejects cycles. The roadmap summary below follows that order.

## 3. Milestones

### M0 — Foundations (status: established in this release)

**Problems:** SCI-CAU-001, SCI-CAU-004, SCI-GOV-001, SCI-GOV-002, SCI-AGT-001.

**Question:** Can we make claims traceable, evidence-level honest and revisable before building more science on top?

**Deliverables (done):**

- `learning-science` contracts for evidence, claims, registry, contracts, mechanisms and experiments;
- stable `SCI-*`, `CONTRACT-*`, `MECH-*` and `EXP-*` identifiers;
- machine-readable registry, contract, mechanism and experiment manifests;
- deterministic `science:check` audit in CI;
- governance, agent and principle documents;
- synthetic fixtures with no human data;
- explicit distinction between simulation, observational and causal human evidence.

**Exit criteria:**

- every registry problem has competing theories, limitations, measurements, failure modes, revision criteria and a contributor program;
- every established contract has an enforcing module;
- every completed simulation points to a reproducible result file;
- no causal claim without a randomized registered study;
- no empty package for a scientific discipline.

**Status:** met for the foundational scope. M0 is not a claim that the science is complete.

**Gate to M1:** contracts and registry changes pass independent review; no critical undefined contract is discovered in a design review of the vertical slice.

---

### M1 — Diagnostic integrity (status: contracts and simulation complete; human validation pending)

**Problems:** SCI-ACQ-001, SCI-INT-001, SCI-INT-002, SCI-INT-003, SCI-PRB-001, SCI-PRB-002, SCI-PRB-003, SCI-CAU-003, SCI-AGT-002.

**Question:** Can the system represent competing explanations, refuse premature mastery and choose informative diagnostic activities without turning a learner into a label?

**Deliverables:**

- acquisition dimensions with evidence requirements, not a mandatory sequence;
- per-competency Misconception Graph over authored `errorPatterns` and `probeFor`;
- explanation inference with insufficient-evidence and ranked-uncertain statuses;
- Beta belief with assistance, recognition and low-confidence down-weighting;
- expected-information-gain selection with cost and limitations;
- reproducible diagnostic simulation (EXP-SIM-001);
- negative/inconclusive result published;
- planned randomized study (EXP-HUM-001);
- independent expert adjudication protocol for explanation classification.

**Exit criteria:**

- expert adjudication shows the explanation graph is at least as accurate as a simple error-count baseline on a preregistered case set;
- a human study is registered with delayed independent outcomes, power analysis, consent and privacy;
- no learner-facing diagnosis is shipped without uncertainty and limitations;
- no mastery status from one response, recognition alone or assisted success;
- diagnostic selection does not increase abandonment or accessibility harm in a pilot.

**Current evidence:** simulation only. The simulation is circular because the selector and data-generating process share the same heuristic priors.

**Known risk:** the information-gain advantage may disappear under human adjudication. The roadmap must allow the mechanism to be rejected.

---

### M2 — Measurement (status: contracts established; construct validation pending)

**Problems:** SCI-ACQ-002, SCI-FLU-001, SCI-INP-001, SCI-INP-002, SCI-MOT-001, SCI-MOT-002, SCI-PHN-001, SCI-PHN-002, SCI-PRG-001, SCI-XFR-001.

**Question:** Do our measurements measure what we claim, separately?

**Deliverables:**

- task batteries separating declarative, controlled, independent, automatic, fluent and transferable performance;
- latency evidence that is context-normalised, accessibility-aware and never speed-only;
- perception and production tasks with human listeners and speaker variability;
- pronunciation evidence reports that separate transcription, intelligibility, phonetic accuracy and naturalness;
- extended-input comprehensibility predictions validated against independent comprehension measures;
- motivation and friction measures with consent and minimal surveillance;
- pragmatic episodes scored by intention and mutual understanding, with participant interpretation;
- repertoire collection with data minimisation and demographic-field rejection.

**Exit criteria:**

- each construct has at least one independent measurement with reported reliability;
- ASR is not used as a pronunciation-quality measure;
- recognition is not counted as independent production;
- immediate performance is not reported as delayed retention;
- accessibility review is complete for timing and input-method demands;
- at least one preregistered validation study is completed and published with limitations.

**Gate to M3:** no mechanism advances on a construct that failed validation. Failed constructs are revised or retired, not relabelled.

---

### M3 — Research programs (status: planned)

**Problems:** SCI-CAU-002, SCI-CMP-001, SCI-CMP-002, SCI-INP-003, SCI-MOT-003, SCI-OPT-001, SCI-OPT-002, SCI-PRG-002, SCI-XFR-002.

**Question:** Which combinations, language pairs and decision policies are worth testing in humans?

**Deliverables:**

- bounded language-pair programs with sourced features and verification leads;
- independent novel-combination tests with leakage audits;
- input/instruction/retrieval/communication balance experiments;
- voluntary-return and sustained-progress cohort studies;
- teaching objective with learner and ethics review of weights;
- reproducible baseline comparison for every decision policy;
- pragmatic intention and mutual-understanding study;
- registered randomized studies with delayed independent outcomes.

**Exit criteria:**

- at least two language-pair programs have verified artifacts and no demographic inference;
- every adaptive policy has a seed, baseline, decision log and audit trail;
- a preregistered randomized study beats its baseline on a delayed independent outcome, or the mechanism is revised;
- negative results are published;
- accessibility and wellbeing are not worse in the intervention arm.

**Gate to M4:** causal studies must have adequate power, independent assessment, contamination controls and a registered analysis plan. A simulation or observational result cannot open this gate.

---

### M4 — Causal evidence (status: planned)

**Problems:** SCI-CMP-003, SCI-OPT-003.

**Question:** Does teaching reusable constructions improve durable competence per hour? Does any adaptive policy improve durable outcomes without harm?

**Deliverables:**

- randomized comparisons of construction-focused and item-based teaching, with delayed independent assessment and learner time as denominator;
- randomized comparison of a simple baseline against an adaptive policy, with preregistration, independent analysis and negative-result reporting;
- deployment-gate review with wellbeing, accessibility, contamination and leakage evidence;
- independent replication plan.

**Exit criteria:**

- at least one causal-human result survives an independent replication;
- no subgroup harm or accessibility regression;
- effect size is educationally meaningful, not only statistically significant;
- limitations and conflicts are retained;
- deployment is gated and reversible.

**Gate to M5:** replication and governance review, not product enthusiasm.

---

### M5 — Replication and deployment review (status: future gate)

M5 has no problem IDs yet because it is a review gate, not a research question. It is entered only after M4.

**Requirements:**

- independent replication of the primary result;
- analysis by someone who did not design the intervention;
- publication of null, negative and contradictory findings;
- re-gating for any intervention version, population or objective change;
- a monitoring plan for harm, accessibility and attrition;
- a rollback plan with predefined thresholds;
- a new governance review before any universal or comparative claim.

## 4. Cross-cutting workstreams

These run alongside milestones and are not optional.

### Instrumentation and privacy

- collect the minimum context needed for evidence;
- separate research consent from product operation;
- pseudonymise and set retention limits;
- never infer identity from behaviour or locale;
- document every new field in the observation contract.

### Linguistic and content review

- source and review language-pair features;
- verify original content rights and provenance;
- avoid confabulated narrative continuity;
- review diagnostic items for ambiguity and cultural bias;
- distinguish draft from expert-reviewed content.

### Accessibility

- review timing, audio, motor, vision and cognitive demands;
- ensure untimed alternatives;
- do not treat accessibility barriers as desirable difficulty;
- stratify measurement by accessibility needs;
- make optional mechanics disableable.

### Scientific integrity

- run `science:check` in CI;
- keep negative results;
- retain limitations;
- verify independently;
- update the registry when evidence changes.

## 5. Sequencing rules

1. **Contract before mechanism.** Do not add a learner-facing mechanism without the relevant contract.
2. **Problem before package.** Do not create a package unless it has a concrete contract, fixture and test.
3. **Baseline before optimisation.** Every policy has a seeded random or deterministic baseline.
4. **Simulation before human study.** Use simulation to debug decision logic, not to prove learning.
5. **Measurement before causal claim.** A construct must be validated before it becomes a primary outcome.
6. **Registration before data.** No human data collection without a registered record, consent and privacy plan.
7. **Delayed before deployment.** Immediate performance cannot clear the deployment gate.
8. **Replication before universal claim.** One study supports a scoped estimate, not a universal method.
9. **Negative result before narrative.** Publish the finding, including null or harmful outcomes.
10. **Accessibility before challenge.** Remove barriers and friction before increasing difficulty.

## 6. Do not build now

The following are deliberately excluded from the current mission:

- a package per scientific discipline;
- a production experimentation or assignment service;
- a human participant data platform;
- a calibrated psychometric item bank;
- a complete language-pair feature catalogue;
- an ASR-based pronunciation grade;
- a complex contextual-bandit optimiser in production;
- a learner-facing diagnosis without human validation;
- a universal "optimal method" claim;
- engagement mechanics that use loss, scarcity or variable rewards;
- benchmark-tuned assessment content.

These are deferred because they depend on evidence, ethics or data that do not exist. Building them now would create expensive rework and false legitimacy.

## 7. Progress metrics

Science progress is not measured by session time or feature count. Track:

- number of problems with competing theories, limitations and revision criteria;
- number of established contracts with enforcing modules and tests;
- number of mechanisms with a durable measurement;
- number of registered experiments, completed experiments and published negative results;
- number of independent replications;
- number of constructs with validated reliability;
- number of learner-facing claims with correct evidence level;
- number of accessibility and wellbeing reviews completed;
- number of open disagreements retained rather than suppressed.

Do **not** report these process metrics as learning efficacy. Learning efficacy requires causal human evidence.

## 8. Risk register

| Risk | Mitigation |
| --- | --- |
| Simulation validates its own assumptions | Human adjudication; circularity limitation; negative-result publication |
| Product telemetry is mistaken for causal evidence | Evidence levels, report integrity flags, experiment registry |
| Diagnostic labels harm learners | Per-competency explanation, uncertainty, no labels, human review |
| Language-pair work becomes stereotyping | Repertoire contract, demographic rejection, sourced features |
| ASR is used as a pronunciation grade | Construct separation, prohibited claims, listener evidence |
| Latency targets harm accessibility | Speed guard, untimed alternatives, stratified review |
| Motivation mechanics become manipulation | Anti-manipulation evaluator, voluntary-return metrics |
| Small samples are overinterpreted | Power analysis, replication, limitations |
| Documentation drifts from code | CI audit, contract modules, review cadence |
| Registry becomes paperwork | Machine-readable validation; every field has a consumer |
| A complex policy is deployed too early | Deployment gate, baselines, human review |
| Negative results disappear | Required fields, retained history, audit |

## 9. Roadmap change control

The roadmap changes when evidence changes.

1. Propose a change with the affected problem IDs, contracts and experiments.
2. State whether the change is driven by new evidence, a design constraint, an ethical concern or a correction.
3. Do not move a problem to a later milestone to avoid a negative result.
4. Do not move a problem earlier by treating simulation or observation as causal evidence.
5. Record the change in the registry and governance review.
6. Re-run `science:check`.

The goal is not to finish a fixed plan. The goal is to build an open system capable of discovering, testing and continuously improving effective methods of language acquisition.
