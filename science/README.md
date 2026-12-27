# Scientific Data

This directory is the machine-readable scientific record of Open Language. It is data, not runtime configuration. The production learning policy does not read these files.

The record exists so that problems, competing theories, contracts, mechanisms, experiments, results and negative findings remain traceable, reviewable and reproducible.

## Contents

| File | What it contains | Count |
| --- | --- | --- |
| `registry.json` | Stable scientific problems, domains, competing theories, dependencies, package mapping, contracts, evidence status, measurements, failure modes, revision criteria, milestone, contributor program | 35 problems, 14 domains, 105 theory records, 105 research questions |
| `contracts.json` | Architectural contracts that must exist before mechanisms proliferate, with guarantees, consumers, status, establishing module and failure modes | 20 contracts, 20 established |
| `mechanisms.json` | Major mechanisms with the nine governance fields, testable hypotheses, required measurements and rejection criteria | 16 mechanisms |
| `experiments.json` | Registered experiments, including simulations and planned human studies | 2 records (1 completed simulation, 1 planned human study) |
| `results/EXP-SIM-001.json` | Committed reproducible result for the diagnostic-selection simulation | 1 result file |
| `fixtures/repertoire.json` | Synthetic multilingual repertoire used by transfer contracts | 1 fixture |
| `fixtures/transfer-features.json` | Language-pair feature fixture with positive, negative and conceptual examples | 3 features |
| `fixtures/language-pair-program.json` | Bounded language-pair research programs with roles, evidence and verification | 2 programs |
| `schema/*.json` | Draft 2020-12 JSON Schema documentation for the registries, result file and fixtures | 8 schemas |

`science/schema/` contains draft 2020-12 JSON Schema documents for the manifests and fixtures. The TypeScript validators in `packages/learning-science/src/` remain the executable source of truth.

## Evidence levels

| Level | Meaning | Permitted claim strength |
| --- | --- | --- |
| `none` | No evidence yet | None |
| `theory` | Theoretical reasoning or sourced hypothesis | Hypothesis |
| `simulation` | Deterministic or stochastic simulation under stated assumptions | Hypothesis; simulation-only |
| `observational` | Analysis of product or observational data | Provisional; never causal |
| `causal-human` | Randomized human study with independent, delayed outcomes | Supported, or established with preregistration and independent replication |

A simulation result is never evidence about human learning. Product telemetry is never a causal experiment. A single human study is never a universal method.

## Identifiers

- `SCI-<DOMAIN>-<NNN>` — scientific problem. Stable. Never reused.
- `TH-<DOMAIN>-<NN>` — competing theory or explanation. Never marked settled.
- `RQ-<DOMAIN>-<NN>` — research question belonging to a problem.
- `CONTRACT-NN` — architectural contract.
- `MECH-<DOMAIN>-<NN>` — documented mechanism.
- `H-<n>` — testable hypothesis inside a mechanism.
- `EXP-SIM-<NNN>` / `EXP-HUM-<NNN>` — experiment record. Simulation and human studies are named separately.
- `M-<NAME>` — required measurement or outcome construct.
- `LPP-<SRC>-<TGT>-<NN>` — bounded language-pair research program.

IDs are immutable. Add a new record instead of changing the meaning of an old one.

## Data dictionary

### `registry.json`

```jsonc
{
  "schemaVersion": 1,
  "reviewedAt": "2026-12-27",
  "problems": [
    {
      "id": "SCI-ACQ-001",
      "domain": "acquisition",
      "title": "...",
      "responsibility": "...",
      "problem": "...",
      "requiresCompetingTheories": true,
      "researchQuestions": [{ "id": "RQ-...", "question": "...", "status": "open" }],
      "theories": [{
        "id": "TH-...",
        "name": "...",
        "summary": "...",
        "status": "plausible | contested | partially-disconfirmed",
        "evidenceLevel": "theory | simulation | observational | causal-human",
        "sources": [],
        "settled": false
      }],
      "dependencies": [{ "on": "SCI-...", "relation": "requires | informs | tests | constrains" }],
      "packageMapping": ["learning-science", "learning-runtime"],
      "existingMechanisms": ["..."],
      "contractsNow": ["CONTRACT-..."],
      "evidenceStatus": { "level": "...", "summary": "...", "limitations": [], "lastReviewed": "..." },
      "measurements": [],
      "failureModes": [],
      "revisionCriteria": [],
      "roadmapMilestone": "M0-FOUNDATIONS | M1-DIAGNOSTIC-INTEGRITY | M2-MEASUREMENT | M3-RESEARCH-PROGRAMS | M4-CAUSAL-EVIDENCE",
      "contributorProgram": {
        "roles": [],
        "deliverables": [],
        "verification": [],
        "nonGoals": []
      }
    }
  ]
}
```

Invariants: IDs unique; dependencies resolve and are acyclic; every problem references at least one established contract; empirical problems have at least two competing theories; no theory is marked settled; demographic fields are rejected.

### `contracts.json`

```jsonc
{
  "schemaVersion": 1,
  "reviewedAt": "2026-12-27",
  "contracts": [
    {
      "id": "CONTRACT-01",
      "title": "...",
      "status": "established | planned | deferred",
      "ownerPackage": "learning-science",
      "module": "packages/learning-science/src/registry.ts",
      "rationale": "...",
      "guarantees": ["..."],
      "consumers": ["science/registry.json"],
      "evidenceRelevance": "theory | simulation | observational | causal-human",
      "failureIfDeferred": "..."
    }
  ]
}
```

`evidenceRelevance` describes the evidence level the contract must preserve, not a file path. Every `established` contract must point to an existing `module`. Every problem must reference at least one contract (`contractsNow`).

### `mechanisms.json`

```jsonc
{
  "schemaVersion": 1,
  "reviewedAt": "2026-12-27",
  "mechanisms": [
    {
      "id": "MECH-...",
      "title": "...",
      "ownerPackage": "learning-runtime",
      "problemIds": ["SCI-..."],
      "status": "documented | draft | deprecated",
      "problem": "...",
      "theories": [{ "name": "...", "status": "...", "evidenceLevel": "..." }],
      "existingEvidence": {
        "level": "...",
        "summary": "...",
        "sources": [],
        "limitations": []
      },
      "architecturalImplications": [],
      "testableHypotheses": [{ "id": "H-1", "hypothesis": "...", "measurement": "...", "evidenceLevel": "..." }],
      "requiredMeasurements": [{ "id": "M-...", "construct": "...", "instrument": "...", "evidenceLevel": "..." }],
      "failureModes": [],
      "revisionCriteria": [],
      "rejectionCriteria": []
    }
  ]
}
```

Every mechanism must document the governance fields: problem, competing explanations, existing evidence, evidence limitations, architectural implications, testable hypotheses, required measurements, failure modes, and revision/rejection criteria. At least one required measurement must be delayed or independent.

### `experiments.json`

```jsonc
{
  "schemaVersion": 1,
  "reviewedAt": "2026-12-27",
  "experiments": [
    {
      "id": "EXP-SIM-001",
      "title": "...",
      "status": "planned | registered | running | completed | stopped",
      "design": "...",
      "evidenceLevel": "theory | simulation | observational | causal-human",
      "problemIds": [],
      "hypotheses": [],
      "methodology": "...",
      "preregistration": { "registered": false, "registry": null, "id": null, "registeredAt": null },
      "participantCriteria": {
        "humanParticipants": false,
        "inclusion": [],
        "exclusion": [],
        "consent": "...",
        "privacy": "...",
        "plannedSampleSize": null,
        "powerAnalysis": null
      },
      "interventionVersions": [],
      "outcomes": [{ "id": "M-...", "construct": "...", "measurement": "...", "delayDays": 0, "independent": true, "primary": true }],
      "results": {
        "completedAt": "...",
        "analyzedSampleSize": 5000,
        "summary": "...",
        "primaryOutcomeResults": {},
        "negativeResultsReported": true,
        "resultFile": "science/results/EXP-SIM-001.json",
        "deviationsFromPlan": ["..."]
      },
      "attrition": { "observed": null, "handling": "..." },
      "confounding": [],
      "contaminationControls": {
        "benchmarkExposure": false,
        "assessmentLeakage": false,
        "independentAssessment": false,
        "controlsDescription": "..."
      },
      "causalClaim": false,
      "limitations": [],
      "replicationOf": null,
      "review": { "verifiedBy": ["..."], "verifiedAt": "...", "conflictsOfInterest": ["..."] }
    }
  ]
}
```

Invariants: simulation records have no human participants; causal-human claims require randomization, preregistration, an independent delayed primary outcome, negative-result reporting and contamination/leakage controls; completed records point to an existing result file; planned records have `results: null`.

### `fixtures/repertoire.json`

Synthetic repertoire with declared languages, domains of use, proficiency, exposure and contexts. Demographic fields such as nationality, ethnicity, race, religion, accent, name and location are rejected. A repertoire is evidence about language experience, not identity.

### `fixtures/transfer-features.json`

Language-pair features with source and target language, feature type, direction, evidence level, sources and testable hypothesis. The fixture includes one negative phonological candidate (EN→ZH tone), one positive structural candidate (EN→ZH SVO) and one conceptual candidate (ES→ZH classifiers). These are hypotheses, not learner diagnoses.

### `fixtures/language-pair-program.json`

Bounded research programs with a source and target language, referenced feature IDs, research questions, contributor roles, required evidence, verification requirements and a proposed/active/paused status. A program is an assignment to investigate a testable hypothesis; it is not a claim about a group of people.

## Reproducing the evidence

```sh
npm ci
npm run build
npm run science:demo
npm run science:baseline
npm run science:check
npm test
```

- `science:demo` renders a conservative scientific report for the diagnostic fixture: beliefs, acquisition dimensions, per-competency explanation ranking, selected activity, story comprehensibility and integrity flags.
- `science:baseline` runs the EXP-SIM-001 simulation with the committed seed and sample size and reports whether the committed result matches. It exits non-zero on drift. Use `--write` only to intentionally update the committed result.
- `science:check` validates every manifest, contract module, mechanism coverage, experiment/result consistency, reproducible simulation output, fixtures, vertical-slice integrity flags and required documentation.

## Committed simulation result

`EXP-SIM-001` asks whether expected-information-gain diagnostic selection beats random probing under a stated simulation model.

Committed parameters: seed `20261227`, 5000 simulated learners, 5 probes.

| Policy | Mean information gain | Posterior entropy |
| --- | --- | --- |
| Information gain | 0.5082 | 1.609 |
| Random | 0.4726 | 1.668 |
| Absolute chance | 0.2000 | — |

The difference is small, absolute accuracy is far from usable, and the simulation shares assumptions with the selector. The registered finding is therefore **inconclusive/negative for learner-facing diagnosis**. It is not evidence that the policy improves learning in humans.

## Adding data

1. Choose an existing problem ID, contract ID and milestone.
2. Add the hypothesis and predicted observation before running the experiment.
3. Use synthetic or rights-cleared data only. No human records, credentials or personal information.
4. Put deterministic fixtures in `fixtures/` and results in `results/`.
5. Update `registry.json` if the evidence status or limitations change.
6. Run `npm run science:check`.
7. Obtain independent review; simulation and diagnostic claims need adversarial review, and causal claims need human review.
8. Record negative results. Do not delete them.

See [AGENTS.md](../AGENTS.md) for the contribution envelope and [docs/SCIENCE-GOVERNANCE.md](../docs/SCIENCE-GOVERNANCE.md) for the mechanism template and review process.

## What this directory does not contain

- human participant records;
- production telemetry;
- private study data;
- audio or content without provenance;
- settled scientific theory;
- a claim that any teaching method is universally optimal.

Absence of evidence is recorded as absence of evidence, not as a negative result unless a study tested it.
