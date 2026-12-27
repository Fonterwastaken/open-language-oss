# Science Governance

This document defines how Open Language documents, reviews and revises scientific mechanisms. It is enforced by the machine-readable manifests in `science/` and by `npm run science:check`.

## 1. Purpose

Governance exists to prevent three failure modes:

1. **Scientism.** Presenting a heuristic, simulation or product metric as established science.
2. **Ossification.** Encoding one contested theory, method or architecture so deeply that evidence cannot revise it.
3. **Opaque harm.** Shipping learner-facing diagnoses, labels, incentives or optimisations without traceability, limitations or consent.

Governance is not a promise that the mechanisms work. It is a promise that claims are inspectable, falsifiable and revisable.

## 2. The mechanism documentation template

Every major scientific mechanism must document the following nine fields. The machine-readable schema is in `packages/learning-science/src/mechanisms.ts`; the data are in [science/mechanisms.json](../science/mechanisms.json).

| Field | Question it answers | Minimum content |
| --- | --- | --- |
| **Problem** | What learner or scientific problem does this mechanism address? | A concrete problem, not a feature description. |
| **Theories and competing explanations** | Which theories or explanations could account for the problem? | At least two, with status and evidence level. Never marked settled. |
| **Existing evidence** | What evidence exists, at what level, from which sources? | Evidence level, summary, sources (or explicit unsourced limitation), limitations. |
| **Evidence limitations** | What can this evidence not show? | Construct, sampling, design and generalisability limits. |
| **Architectural implications** | What must the architecture do because of this uncertainty? | Contracts, separation, uncertainty, overrides. |
| **Testable hypotheses** | What observation would change our mind? | At least one measurable hypothesis with a measurement. |
| **Required measurements** | What must be measured to test the hypotheses? | Construct, instrument, evidence level; at least one delayed or independent measurement. |
| **Potential failure modes** | How could the mechanism harm learners or mislead research? | Specific, observable failure modes. |
| **Revision or rejection criteria** | What evidence would revise, suspend or reject the mechanism? | Explicit criteria, not "review later". |

A mechanism that cannot state a rejection criterion is not ready to govern learner-facing behaviour.

## 3. Evidence ladder and claim caps

| Evidence level | What it can support | What it cannot support |
| --- | --- | --- |
| `none` | A design question or governance rule | Any empirical claim |
| `theory` | A hypothesis, a design constraint, a competing explanation | Effectiveness, calibration or generalisation |
| `simulation` | Behaviour of a decision rule under stated assumptions | Human learning, diagnostic accuracy or safety |
| `observational` | Associations in product data, hypothesis generation | Causal effects, durable learning, superiority |
| `causal-human` | A causal estimate under the design, sample and assumptions | Universal effectiveness, freedom from bias, indefinite durability |

Claim strength is capped by evidence:

- theory and simulation → **hypothesis** at most;
- observational → **provisional** at most, and no causal language;
- causal-human → **supported**, or **established** only with preregistration, independent replication and retained limitations.

`validateClaim` in `packages/learning-science/src/claims.ts` enforces the caps. `validateExperimentRecord` separately enforces that causal claims have a randomized design, preregistration, independent delayed primary outcomes, negative-result reporting and no contamination or leakage.

**A simulation never clears a causal gate.** A product association never becomes a causal effect by being repeated.

## 4. Mechanism index

| Mechanism | Owner | Problems | Evidence level | Primary limitation | Revision trigger |
| --- | --- | --- | --- | --- | --- |
| MECH-ACQ-01 Evidence projection and retrieval scheduling | learning-runtime | SCI-ACQ-001, PRB-001, PRB-002, FLU-001 | theory | Uncalibrated memory and belief heuristics | Delayed-outcome calibration fails |
| MECH-ACQ-02 Intervention catalogue and assistance accounting | learner-experience | SCI-ACQ-002, INT-003 | theory | No intervention comparison | Assisted success predicts independence |
| MECH-INT-01 Diagnostic hypothesis updating | learning-runtime | SCI-INT-001..003 | theory | Uncalibrated support counters | Expert adjudication disagrees |
| MECH-PRB-01 Belief distributions and evidence sufficiency | learning-science | SCI-PRB-001, PRB-002 | theory | No human mastery labels | Calibration worse than baseline |
| MECH-PRB-02 Expected-information-gain diagnostic selection | learning-science | SCI-PRB-003, INT-003 | simulation | Circular simulation | No benefit over random probing |
| MECH-XFR-01 Repertoire-based transfer hypotheses | learning-science | SCI-XFR-001, XFR-002 | theory | Empty feature catalogue | Predicted direction not observed |
| MECH-FLU-01 Fluency and latency guardrails | learning-science | SCI-FLU-001 | theory | Latency confounds | Accuracy or accessibility declines |
| MECH-PHN-01 Pronunciation evidence separation | speech-core | SCI-PHN-001, PHN-002 | theory | No listener data | ASR predicts intelligibility for a narrow use |
| MECH-INP-01 Comprehensibility planning for extended input | learner-experience | SCI-INP-001..003 | theory | Coverage is not comprehension | Prediction does not correlate with comprehension |
| MECH-CMP-01 Novel-combination composition tests | learning-science | SCI-CMP-001..003 | theory | No human test battery | Capacity does not predict composition |
| MECH-OPT-01 Teaching objective, baselines and deployment gate | learning-science | SCI-OPT-001..003, CMP-003 | theory | Utility weights illustrative | Policy fails randomized comparison |
| MECH-MOT-01 Motivation, effort and anti-manipulation | learner-experience | SCI-MOT-001..003 | theory | No validated cohort data | Manipulative mechanics or harm signals |
| MECH-PRG-01 Communicative success and context-relative appropriateness | learner-experience | SCI-PRG-001, PRG-002 | theory | No human interaction data | Intention ratings do not predict confirmation |
| MECH-CAU-01 Experiment registry and evidence integrity | science-data | SCI-CAU-001..004 | theory | Contributor honesty and review capacity | Audit finds missing traceability |
| MECH-GOV-01 Mechanism governance and theory pluralism | docs | SCI-GOV-001, GOV-002 | theory | Documentation drift | Code-documentation mismatch or settled language |
| MECH-AGT-01 Bounded contributor programs and independent verification | docs | SCI-AGT-001, AGT-002 | theory | Shared agent biases | Unsupported claims pass verification |

A mechanism is **documented** only when all nine template fields are present and validated. It is **draft** when content exists but is incomplete. It is **deprecated** when it is no longer active; its history remains in the manifest.

## 5. Adding or revising a mechanism

1. **Select or add a problem.** Existing `SCI-*` IDs are preferred. A new problem requires dependencies, competing theories, evidence status, measurements, failure modes, revision criteria and a roadmap milestone.
2. **Write the nine fields before code.** The hypothesis and rejection criteria must predate the result.
3. **Identify affected contracts.** Use [science/contracts.json](../science/contracts.json); do not silently weaken an established contract.
4. **Add a fixture and a test.** Deterministic, no network, no human data. Put reusable fixtures in `science/fixtures/`.
5. **Run the audit.** `npm run build && npm run science:check`.
6. **Record evidence and limitations.** Simulation stays simulation. Empty sources require an explicit "not yet sourced" limitation.
7. **Obtain independent review.** The author cannot be the sole verifier. Causal, cultural, accessibility or sensitive claims require human review.
8. **Update the registry.** Add negative results, revised status, dependencies and contract usage.
9. **Deprecate explicitly.** Do not delete a mechanism's history or an old experiment.

## 6. Changing the registry or a contract

Registry and contract changes are scientific changes, not bookkeeping.

- **IDs are immutable.** A new claim gets a new ID; an old ID is never repurposed.
- **Dependencies must remain acyclic.** `dependencyOrder` and the validator reject cycles.
- **Theories remain plural.** Empirical problems require at least two competing theories or explanations.
- **Settled is forbidden.** `settled: true` is rejected by validation for contested theory records.
- **Evidence status changes require a reason.** Update `evidenceStatus.summary`, limitations and `lastReviewed`.
- **Contract changes require a migration note.** State which mechanisms, experiments and learner-facing behaviours are affected.
- **Deleting a negative result is prohibited.** Supersede it with a linked record instead.
- **Cross-references are checked.** Problems reference contracts and experiments; mechanisms reference problems.

## 7. Human research ethics

Before any human data collection:

- register the experiment with hypotheses, design, participant criteria, consent, privacy, sample size, power analysis, intervention versions, primary outcomes, contamination controls and limitations;
- obtain ethics or governance review appropriate to the setting;
- ensure informed consent and the right to withdraw;
- minimise and pseudonymise data;
- define storage, access and deletion;
- pre-specify primary outcomes and analyses;
- plan for attrition and missingness;
- register a replication or independent analysis plan;
- decide in advance how negative and harmful results will be reported.

A planned study is not evidence. A record with `status: planned` and `results: null` must never be cited as a finding.

## 8. Negative results and corrections

Negative results are a required output, not an embarrassment.

- Record null, inconclusive and contradictory findings in `science/experiments.json` and `science/results/`.
- Retain the original hypothesis and the deviation from plan.
- If an experiment is stopped, record why and what was observed.
- If a result is invalidated by leakage or contamination, mark it invalid and explain.
- If a mechanism is rejected, mark it deprecated, keep the record and update dependent problems.
- Do not rewrite a primary outcome after seeing results. Add a deviation instead.

`EXP-SIM-001` is an example of an honest inconclusive result: information-gain selection beat random probing by a small margin in simulation, but absolute diagnostic accuracy remained near chance and the simulation is circular. It is registered as a negative/inconclusive finding, not as a success.

## 9. Theory pluralism

No theory is the architecture. The registry currently records 105 competing theory records across 35 problems. Examples:

- skill acquisition, usage-based and dynamic systems accounts of acquisition;
- strong, weak and non-interface positions on explicit and implicit knowledge;
- contrastive analysis, markedness and dynamic multilingualism for transfer;
- BKT, IRT and memory-strength models for learner knowledge;
- construction grammar, rule-based composition and emergent composition;
- self-determination, goal orientation and habit formation for motivation;
- speech act, interactional and sociocultural accounts of pragmatics.

These are candidates with different scope and evidence. The architecture must be able to represent a disagreement and test it, not resolve it by decree.

## 10. Automated consensus and independent verification

- Agreement among agents is not evidence.
- An agent may not verify its own claim.
- Verification must be reproducible: exact commands, fixed seeds, deterministic tests and result files.
- Adversarial review is preferred to consensus review.
- Unresolved disagreement is retained and marked contested.
- Human review is required for causal claims, learner-facing diagnoses, cultural or accessibility-sensitive content and any use of human data.

## 11. Review cadence

| Trigger | Review |
| --- | --- |
| New mechanism or contract | Before merge; independent verifier and governance reviewer |
| New experiment | Before data collection; research integrity and ethics review |
| Completed experiment | Before any claim update; independent analysis review |
| Learner-facing diagnosis or policy change | Before deployment; human review and evidence-level check |
| Contradictory evidence | Immediately; mechanism owner plus independent reviewer |
| Annual or release review | Registry, mechanism coverage, negative results and deferred contracts |

The registry's `reviewedAt`, mechanism manifest's `reviewedAt` and contract manifest's `reviewedAt` record the last review date. Code and documentation drift is a governance failure.

## 12. Audit

Run:

```sh
npm run build
npm run science:check
npm test
```

The scientific audit checks:

- registry schema, stable IDs, dependencies, cycles, competing theories and contract references;
- contract modules exist and every established contract is enforced;
- mechanism coverage, nine-field completeness and durable measurements;
- experiment records, participant privacy fields, causal-claim gates, result files and negative-result fields;
- reproducible simulation output against the committed result;
- fixture validation and vertical-slice integrity flags;
- required documentation exists.

Any failure blocks the contribution.

## 13. Governance failure modes

| Failure | Detection | Response |
| --- | --- | --- |
| A theory is marked settled | Validator rejects `settled: true` | Remove the claim; restore competing theories |
| Simulation is cited as human evidence | Evidence-level audit and report flags | Correct the claim; record the correction |
| Primary outcome changes silently | Experiment deviation field and review | Add a deviation; invalidate if necessary |
| A mechanism has no rejection criterion | Manifest validation | Add criteria or deprecate |
| An established contract has no module | `science:check` | Implement or downgrade to planned |
| Negative result disappears | Registry/experiment review | Restore the record; investigate |
| Documentation drifts from code | Code-doc review and CI | Update documentation or code |
| A learner-facing label outruns evidence | Human review and claim caps | Remove or soften the label |
| A demographic proxy enters transfer | Repertoire validation | Reject the field and the hypothesis |
| ASR is used as a pronunciation grade | Construct separation and prohibited claims | Remove the score; collect listener evidence |

## 14. Relationship to the roadmap

Governance does not block all research until every theory is settled. It blocks claims that outrun evidence and deployments that outrun causal verification.

- **M0 Foundations** establishes identifiers, evidence levels, contracts and audit.
- **M1 Diagnostic integrity** establishes competing explanations, beliefs and active diagnosis, with simulation only.
- **M2 Measurement** establishes separate constructs for fluency, phonology, input and motivation.
- **M3 Research programs** establishes language-pair, input-combination, composition and policy research.
- **M4 Causal evidence** permits human randomized studies and construction-efficiency claims.
- **M5 Replication** is reserved for independent replication and deployment review.

See [ROADMAP.md](ROADMAP.md) for entry and exit criteria.

## 15. Open governance questions

- How can a small open project obtain independent human review consistently?
- Which claims are important enough to justify the cost of a randomized study?
- How should community and participant voices shape pragmatic and motivation research?
- What is the right retention period for sensitive repertoire data?
- How should agent-generated literature reviews be audited without duplicating a production research agent?
- When should a deferred contract be promoted to code?

These questions are themselves part of the registry and must not be answered by assumption.
