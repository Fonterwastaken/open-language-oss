# Language Factory V1

The Language Factory turns a machine-readable language specification into a
program of graphs, competencies, objectives, content, assessment, corpus
evidence and contributor tasks. V1 is a **fixture-backed reference
implementation**; it does not generate a course or validate linguistic truth.

## Artifacts and lifecycle

```
spec.json ─┐
graph.json ├─> competency graph ─> objectives ─> pack + held-out assessment
spec.json ─┘          │                 │                    │
                      └──────> gaps <────┴────────> contributor tasks
                                                      │
                                              validation + independent review
                                                      │
                                                  staged acceptance
```

| Artifact | Contract | Validator |
| --- | --- | --- |
| Language spec | `LanguageSpec` | `validateLanguageSpec` |
| Language graph | `LanguageGraph` | `validateLanguageGraph` |
| Construction | `Construction` | `validateConstruction` |
| Competency graph | `CompetencyGraph` | `validateCompetencyGraph` |
| Objectives | `LearningObjective[]` | `validateLearningObjectives` |
| Corpus | `CorpusDataset` | `validateCorpus` |
| Pack | `Pack` | `validatePack` + content-factory `audit` |
| Program | `LanguageProgram` | `validateLanguageProgram` |
| Program registry | `ProgramRegistryEntry[]` | `validateProgramRegistry` |
| Contributor task | `ContributorTask` | `validateTask`, `validateTaskGraph` |

A spec is not a course. A pack is not a validated assessment. A program is not
ready merely because its files parse.

## Language specifications

A spec declares:

- target language, teaching locale and variants;
- one or more writing systems, including script, direction (`ltr`, `rtl`,
  `ttb`), orthography, transliteration, normalization and input methods;
- tokenization mode (`whitespace`, `character`, `word-segmenter`, `morpheme`,
  `custom`) with segmentation notes and known limitations;
- phonological segments, tones, prosody, connected speech and perceptual
  contrasts;
- morphology typology and categories;
- syntax categories, information structure and descriptive order notes;
- register dimensions and dialect notes;
- audio requirements, competency categories, assessment requirements and
  validation hooks;
- provenance and limitations.

`tokenizeWithSpec` demonstrates declared strategies. Character tokenization is
not called morphological analysis; `Intl.Segmenter` is an approximation and its
limitations are returned with the tokens. No whitespace, Latin script or fixed
word order is assumed.

## Fixtures shipped

| Fixture | Purpose | Not claimed |
| --- | --- | --- |
| `languages/es/*` | full synthetic vertical slice: graph, competencies, objectives, pack, program | Spanish course, real frequency, learner efficacy |
| `languages/zh/graph.json` | characters, tones, MWE, question particle | Mandarin course or full grammar |
| `languages/zh/spec.json` | non-whitespace segmentation, tone/prosody fields | complete phonological analysis |
| `languages/ja/spec.json` | mixed scripts, mora/pitch accent, no whitespace | Japanese course |
| `languages/ar/spec.json` | RTL, root/pattern morphology, optional short vowels | Arabic course or dialect choice |
| `languages/ko/spec.json` | Hangul blocks, speech levels | Korean course |
| `languages/pl/spec.json` | case/aspect, diacritics | Polish course |
| `corpora/es-synthetic.json` | corpus metadata and normalized counts | real corpus or difficulty |
| `corpora/zh-synthetic.json` | non-whitespace corpus fixture | real frequency or coverage |

## CLI

```sh
node scripts/language-factory.mjs demo
node scripts/language-factory.mjs all
node scripts/language-factory.mjs validate [program.json]
node scripts/language-factory.mjs spec languages/ar/spec.json
node scripts/language-factory.mjs graph languages/zh/graph.json
node scripts/language-factory.mjs pack languages/es/pack.json
node scripts/language-factory.mjs coverage
node scripts/language-factory.mjs missing
node scripts/language-factory.mjs tasks --write languages/task-contracts.json
node scripts/language-factory.mjs readiness
node scripts/language-factory.mjs lab --write languages/lab-snapshot.json
node scripts/language-factory.mjs init --id SPEC-XX-01 --language xx-XX --out languages/xx
```

`init` refuses to overwrite an existing directory and produces an intentionally
invalid scaffold full of TODOs. `all` validates every spec/graph/competency/
objective/pack/corpus plus the Spanish program. `readiness` prints per-level
checks and blockers.

## Readiness levels

| Level | Checks in V1 | Honest result |
| --- | --- | --- |
| L0 structural | IDs, references, cycles, placeholders, leakage, per-million arithmetic | can pass |
| L1 linguistic | spec/graph/corpus provenance and limitations | partial; no independent review |
| L2 pedagogical | competency/objective alignment, pack practice coverage | partial; design hypotheses |
| L3 independent assessment | held-out items exist, audit has no leakage | partial; no predictive validity |
| L4 human learner | requires empirical study | **blocked** |

The Spanish demo is `BLOCKED` overall because L4 evidence does not exist. That
is intentional and displayed by `npm run language:demo`.

## Contributor task generation

`programGaps` combines graph and competency gaps. `generateTasksFromGaps` emits
a bounded chain per gap, with stable IDs based on the program and sorted gaps.
There is no task without a gap, no task without acceptance criteria, and no
automatic production write. See
[CONTRIBUTOR-LANGUAGE-TASKS.md](CONTRIBUTOR-LANGUAGE-TASKS.md).

## What is not implemented

Machine translation, automatic sense alignment, full morphological analyzers,
dictionary/corpus import, audio generation, assessment calibration, headless
course generation, deployment, and real human review. The factory is a
contract-and-fixture system for building those pieces without hiding their
assumptions.
