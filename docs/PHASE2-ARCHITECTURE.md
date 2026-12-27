# Phase 2 architecture — Language Intelligence, acquisition and the Lab

Status: **working contracts and synthetic vertical slices**, not a production
release. The scientific phase is complete as a research foundation; this phase
integrates it rather than rebuilding it. See [STATUS.md](../STATUS.md) for the
deliverable-by-deliverable status.

## 1. The project operating system

Stable identifiers and explicit status are part of the data, not prose:

| Object | ID shape | Machine-readable record | Status vocabulary |
| --- | --- | --- | --- |
| Scientific problem | `SP-...` | `science/registry.json` | theory / simulation / observational / causal-human |
| Scientific contract | `SC-...` | `science/contracts.json` | established, contested, retired |
| Language program | `PROG-LANG-...` | `languages/programs.json`, `languages/*/program.json` | proposed, in-progress, review, ready, published, paused |
| Contributor task | `TASK-...-NNN` | generated, `languages/task-contracts.json` | proposed, approved, available, leased, review, accepted, rejected, blocked |
| Language graph | `GRAPH-...` | `languages/*/graph.json` | validated or invalid, never “true” by validation |
| Competency graph | `COMP-...` | `languages/*/competencies.json` | design hypothesis |
| Lab snapshot | `schemaVersion: 1` | `languages/lab-snapshot.json` | read-only, synthetic/real marker |

Every task contract carries objective, dependencies, capabilities, inputs,
expected output, acceptance criteria, evidence requirements, provenance
requirements, verification procedure, risk level, status, assignment/lease,
reviewer requirements, attribution, roadmap milestone, context and
limitations. See `packages/language-intelligence/src/tasks.ts`.

Distinguish:

- **implemented and tested** — code and deterministic tests exist;
- **deployed** — running in a hosted environment (not claimed here);
- **independently verified** — a reviewer outside the author checked it;
- **experimental** — a reference demo exists without production integration;
- **planned** — described, not implemented;
- **blocked** — requires missing rights, audio, evidence or authorization.

## 2. Four models, four jobs

The phase-1 scientific package models acquisition evidence. Phase 2 adds the
other three graphs without collapsing them:

| Model | Question | Primary module |
| --- | --- | --- |
| **Language Graph** | What linguistic objects and relations exist? | `graph.ts`, `construction.ts` |
| **Competency Graph** | What can a person observe or demonstrate? | `competency.ts` |
| **Acquisition Model** | How do we represent uncertain evidence, errors and retention? | `packages/learning-science` (reused) |
| **Personal Knowledge Graph** | What has this learner demonstrated, where and when? | `personalization.ts` |

A concept is not a competency. A construction is not a lesson. A corpus count is
not a difficulty. An assessment item is not a mastery claim.

### Language Graph

A graph has `concepts`, `units`, `senses`, `constructions` and `mappings`.
Concepts are `shared` or `language-specific`; language-specific concepts carry a
language tag. Senses link a unit to one or more concepts, with a polysemy index,
register, contexts, evidence level and limitations. Units can be words,
morphemes, characters, multiword expressions or phrases. Constructions carry
form template, slots with prose constraints, examples, counterexamples,
register, contexts, frequency band, productivity, confusables, pronunciation
requirements, competency IDs, provenance and limitations. Mappings are
many-to-many and may be `realizes`, `expresses`, `evokes`,
`partially-equivalent`, `contrasts-with` or `requires`, with `hypothesis`,
`documented` or `contested` confidence.

Validation is structural: unique IDs, resolvable references, placeholders that
match slots, required provenance, source/limitation fields and no pretence that
a high frequency band is evidence. It does not make the analysis true.

### Competency Graph

A competency is an observable capability with a modality (`recall`,
`production`, `listening`, `pragmatics`, `transfer`, `retention`, etc.),
prerequisites, linguistic node mappings, evidence requirements and limitations.
The graph validates acyclicity and references to the Language Graph. A
competency without an objective carrying an independent assessment becomes a
gap; a construction without a competency mapping becomes a gap.

### Acquisition Model

The phase-1 modules are not forked. They continue to own evidence levels,
beliefs, misconceptions, transfer, fluency, phonology, input, composition,
pragmatics, motivation, teaching and governance. Phase 2 consumes those
contracts conceptually; it does not introduce a second mastery rule.

### Personal Knowledge Graph

`LearnerModels` consists of:

- **Goal Model** — goals, domains, target proficiency, time horizon and modality
  priorities; goals map onto one shared competency space.
- **Knowledge Model** — per-competency belief mean/uncertainty, independent and
  delayed successes, evidence dates, contexts and misconceptions.
- **Learning Model** — intervention history, assistance, outcomes, retention
  risk and effort notes. It does **not** contain a learning-style label.
- **Context Model** — minutes, audio/speaking availability, screen, accessibility,
  environment and voluntary interests.

`applyGoalChange` preserves the Knowledge Model. `diagnosisBypass` requires
strong evidence (belief ≥ 0.8, two independent successes, two contexts and one
delayed success), so a new goal does not force re-teaching everything and a
single success does not bypass diagnosis.

## 3. Semantics without a mandatory English pivot

No English string is required as an intermediary. Concepts can be shared across
languages or language-specific. A sense can map to several concepts; a concept
can be expressed by several senses and constructions. Mappings carry
`partially-equivalent` and `contested` states rather than assuming exact
translation.

Direct grounding is supported by the model, not yet as a complete learner
feature: a concept can be linked to images, actions, situations, audio or
stories through external IDs and graph mappings. Translation is optional
pedagogical support; it is not the semantic backbone.

Resource evaluation is in [SEMANTIC-RESOURCES.md](SEMANTIC-RESOURCES.md):
Universal Dependencies, FrameNet, WordNet, Concepticon, Wikidata and
OntoLex-Lemon are assessed for role, limits and adoption checks. No external
identifier is treated as verified unless its status says so. Licences and
versions must be verified at adoption; this repository does not ship the
external resources.

**Not implemented:** automatic cross-lingual sense alignment, image/audio
grounding UI, ontology import pipelines, or a claim that any resource is a
universal semantic standard.

## 4. Construction intelligence

`Construction` is a first-class object with:

- form template and slots with constraints and examples;
- meaning and communicative function;
- examples and explicit counterexamples;
- register, contexts, frequency band and productivity;
- confusables, pronunciation requirements and competency mappings;
- provenance and limitations.

`realizeConstruction` fills placeholders and reports missing fills and
unverified slot constraints. It demonstrates **linguistic** template
productivity. It never claims that a learner generalises. The separate
`summarizeConstructionProductivity` reports authored properties and notes that
frequency without a corpus source is a hypothesis.

Mandarin fixtures cover characters, tone marks, a greeting construction and a
sentence-final question particle. Spanish fixtures cover greeting + name,
polite request and a fixed thanks response. Counterexamples include pragmatic
mismatches, and the limitation says so; they are not all ungrammatical strings.

Construction pedagogy remains a testable hypothesis: a construction can be
mapped to a competency, but no fixture claims that teaching constructions is
superior to another approach.

## 5. Corpus analytics and evidence

`CorpusDataset` records corpus ID, version, kind, language, modality, licence,
rights status, sample size and unit, sampling method, normalization, collection
date, limitations, biases and provenance. Every statistic records purpose,
node kind, node ID, count, per-million normalization, optional register/domain/
dialect and notes. Validation recomputes per-million and rejects inconsistency.

`corpusCoverage` compares observed nodes with the Language Graph and emits a
coverage note containing corpus/version/n. `corpusLimitations` surfaces the
method and biases. `evidenceStatus` distinguishes publishable, internal-only
and blocked when rights are pending. Frequency is explicitly not difficulty;
no frequency-to-difficulty transform exists.

The shipped Spanish and Mandarin corpora are **synthetic illustrative counts**
with a circular sampling bias noted in the metadata. There are no real corpus
statistics here. Gap analysis is structural (unrealized concepts, unmapped
constructions, competencies without assessments, corpus nodes absent from the
graph), not a claim of population coverage.

## 6. Learning objectives and routes

Learning objectives link goal domains, concepts, constructions, competencies and
assessment IDs. They validate against both graphs. A route is planned over the
one shared competency space:

`planRoute` filters by context constraints and prerequisites, scores goal
relevance, uncertainty, retention risk, freshness and misconceptions, then
chooses a bounded number of steps with an intervention (`input`,
`guided-discovery`, `retrieval`, `use`, `repair`, `transfer`, `conversation`,
`review`), expected minutes, assistance level and evidence still needed.

Warnings say a route is a hypothesis and one success is not mastery. There is no
hardcoded course per profile (travel, heritage, academic, professional, social,
exam, general are goal domains, not separate curricula) and no fixed
learning-style classification. The validator rejects a `learningStyle` key.

**Not implemented:** production route integration, real learner models,
causal evaluation of planning policies, or a claim that this optimizer improves
outcomes.

## 7. Learning orchestrator boundary

The mission requires an orchestrator that chooses competence and intervention,
avoids acquisition/review starvation and failure loops, logs context/assistance/
time/evidence and supports experiments — **without modifying the production
scheduler**.

Phase 2 therefore provides reference contracts and demos only:

- the existing `learning-runtime` scheduler remains untouched;
- `planRoute` is a separate decision helper with explicit inputs and reasons;
- `RouteStep.reason` records the evidence used;
- `deferred` explains why a competency is not selected;
- `warnings` carry anti-mastery and hypothesis limits;
- an intervention log can be built from `LearningModel.interventionHistory`.

Starvation and failure-loop prevention are policy requirements, not proven
properties of the demo. A future adapter must compare against the production
scheduler, preserve its stable IDs and add regression tests before use.

## 8. Learning Experience 2.0

The target journey is one coherent loop, not a mandatory sequence:

communicative goal → exposure → guided discovery → retrieval → use → repair →
re-entry → transfer → delayed retention.

The experience should present one obvious next action, minimal navigation, fast
transitions, meaningful progress, natural conversation, productive challenge,
accessibility, graceful failure and sustainable motivation. Existing
`learner-experience` modules cover session flow, repair, dialogue/reading and
extended input; phase 2 adds the models needed for goal/personalisation and a
demo route.

Testable journeys are specified as hypotheses rather than built screens:
beginner, returner, heritage literacy, pronunciation, receptive-productive
asymmetry and goal-specific routes. No claim is made that the current UI
implements them. See [LEARNING-EXPERIENCE-V2.md](LEARNING-EXPERIENCE-V2.md).

## 9. Adaptive conversation and the immersion bridge

The conversation target is between a scripted exercise and an unrestricted
chatbot: learner-aware vocabulary, an objective, branching, multiple valid
responses, clarification, scaffolding fade, error diagnosis, selective feedback,
voice and text, and transfer. Success is whether the learner communicated the
intention, achieved mutual understanding and was appropriate — not string
match.

The immersion bridge adds pre-immersion preparation, targeted simulations,
post-immersion reflection, voluntary personal texts, mapping difficulties to the
models, repair and transfer assessment. Consent and privacy are prerequisites;
recording other people is never required.

Contracts and testable designs are in
[LEARNING-EXPERIENCE-V2.md](LEARNING-EXPERIENCE-V2.md#conversation-and-immersion).
No conversation engine or recorder is implemented in this phase.

## 10. Language Factory

A `LanguageSpec` declares variants, writing systems and direction, orthography,
transliteration, tokenization, phonology, prosody, morphology, syntax,
register, dialects, input methods, audio and assessment requirements,
competency categories, validation hooks and limitations. Tokenization modes
include whitespace, character, word segmenter, morpheme and custom. Spec-pack
compatibility checks language, script and direction. `tokenizeWithSpec`
exposes its limitations and never treats character fallback as morphological
analysis.

The CLI (`scripts/language-factory.mjs`) supports:

```sh
node scripts/language-factory.mjs init --id SPEC-XX-01 --language xx-XX --out languages/xx
node scripts/language-factory.mjs spec languages/es/spec.json
node scripts/language-factory.mjs graph languages/es/graph.json
node scripts/language-factory.mjs pack languages/es/pack.json
node scripts/language-factory.mjs validate
node scripts/language-factory.mjs all
node scripts/language-factory.mjs coverage
node scripts/language-factory.mjs missing
node scripts/language-factory.mjs tasks --write languages/task-contracts.json
node scripts/language-factory.mjs readiness
node scripts/language-factory.mjs lab --write languages/lab-snapshot.json
node scripts/language-factory.mjs demo
```

Readiness checks are L0 structural, L1 linguistic/corpus, L2 pedagogical,
L3 independent assessment and L4 human learner. Structural and pack checks can
pass while L4 is blocked; that is the expected state.

Adapters exercised by fixtures: Mandarin (no whitespace, characters, tones),
Spanish (fusional, accents), Japanese (mixed scripts, no whitespace), Arabic
(RTL, root/pattern, optional short vowels), Korean (Hangul blocks, speech
levels) and Polish (case/aspect, diacritics). These are **validation fixtures,
not courses**. See [LANGUAGE-FACTORY.md](LANGUAGE-FACTORY.md).

## 11. Contributor network and MCP

A contributor program is `PROG-...`; tasks are derived only from recorded gaps.
`generateTasksFromGaps` creates bounded dependency chains (for example
linguistic verification → competency mapping → assessment design → independent
review), validates acyclicity/duplicates and emits contexts with explicit
`untrusted` and `not_a_release` markers.

The lifecycle is the existing one:

discover → inspect → claim (lease) → implement → validate → evidence → two
independent reviews → staged acceptance → authorized integration (not
automatic).

Read-only MCP tools added to the existing server: `get_project_context`,
`list_programs`, `list_gaps`, `get_task`, `get_program_progress`,
`propose_task`, `get_lab_snapshot`. Existing tools and the existing protocol
remain authoritative. `propose_task` never writes a task; it returns
`created: false` and requires maintainer approval. No second protocol, no
public registration, no credentials, no production writes.

See [CONTRIBUTOR-LANGUAGE-TASKS.md](CONTRIBUTOR-LANGUAGE-TASKS.md). The
in-process demo `npm run language:contribution` uses synthetic reports; it is
not evidence of external agent participation.

## 12. Verification architecture

| Level | What it can establish | What it cannot |
| --- | --- | --- |
| **L0 structural** | schemas, references, cycles, leakage, per-million arithmetic | linguistic truth |
| **L1 linguistic** | reviewed forms, senses, constructions, pronunciation, sources | learner acquisition |
| **L2 pedagogical** | objective/competency/assessment alignment; no leakage | teaching effectiveness |
| **L3 independent assessment** | held-out performance under controlled conditions | durable mastery without delay/transfer |
| **L4 human learner evidence** | causal or observational learning evidence with design and limitations | a universal method |

Automation is used where it is reliable (L0 and parts of L3 leakage/scoring);
AI agreement is never empirical truth. `readinessReport` labels checks and
blockers; it never promotes a structural pass to L4. See
[docs/SCIENCE-GOVERNANCE.md](SCIENCE-GOVERNANCE.md) and
[docs/ARCHITECTURE.md](ARCHITECTURE.md).

## 13. Open Language Lab

The Lab is a public, read-only research interface separate from the learner app.
Its contract covers programs, graph exploration, corpus statistics, coverage,
assignments/dependencies, activity, verification status, accepted/rejected
results, onboarding and readiness. `buildLabSnapshot` accepts only records that
exist; `activity` defaults to an empty list, and the static demo says why.

The snapshot has `readOnly: true`, `noLearnerData: true`, `synthetic` and a data
version. `publicTaskSummary` removes leases, contributor identities and private
context. The static demo in `apps/lab-explorer/` is a read-only view of the
repository snapshot, not a hosted service. See
[OPEN-LANGUAGE-LAB.md](OPEN-LANGUAGE-LAB.md).

**Not implemented:** Lab authentication, hosted API, real-time updates,
public registration, contributor activity feeds or learner data.

## 14. Metrics and roadmap

Primary metrics are durable communicative competence per unit of learner time,
measured with independent assessments, delayed retention, transfer and
controlled time budgets. Coverage is not mastery. No opaque composite is used.
Contributor reward is independently verified work, not volume.

Roadmap R0–R8 (production readiness; scientific foundations; Language
Intelligence; Acquisition/Learner Intelligence; Teaching Intelligence/
orchestration; Learning Experience; Lab/MCP; Language Factory; continuous
experimentation) is in [ROADMAP.md](../ROADMAP.md). Launch blockers are kept
separate from long-term research; the scientific roadmap is not a launch
prerequisite.

## 15. Engineering rules and known absences

- Inspect before abstracting; reuse `language-ir`, `learning-science`,
  `content-factory`, `sdk`, `learner-experience` and the contributor engine.
- No secrets, private learner data, public registration or deployment in this
  phase.
- No unreviewed production writes; no fabricated evidence or statistics.
- No speculative refactor of the production scheduler, evaluator or deployment.
- Preserve existing learner functionality and stable identifiers where
  practical.
- Tests are deterministic and fixtures are synthetic or rights-cleared.

Absent or blocked: real corpus data; human learner evidence; independent
linguistic review; audio assets; a conversation engine; a production
orchestrator/Lab; public contributor activity; deployed services; and complete
courses. The fixtures prove contracts, not efficacy.
