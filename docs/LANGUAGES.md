# Multilingual extensibility: what is supported vs learner-ready

## Learner-ready in this repository

| Language | Status | Evidence |
| --- | --- | --- |
| Mandarin (`zh-CN`) | **Demonstration only** — synthetic 2-unit pack (你好 / 谢谢) with practice + held-out assessment items; not a course | `examples/mandarin-demo.json`, `tests/mandarin-learner.test.mjs` |

No other language ships learner-facing content here. The catalogue in
`packages/learner-experience/src/catalog.ts` lists `preview-ar`,
`preview-ja`, `preview-es`, `preview-ko`, `preview-pl` entries; those are
catalogue previews, not courses, and must not be advertised as supported
languages.

## Architecturally supported (contract-proven, not learner-ready)

`tests/multilingual-contract.test.mjs` builds minimal packs for Arabic
(RTL, `Arab` script), Spanish, Japanese, Korean and Polish and proves, for
each: `validatePack` acceptance, prerequisite gating, authored-answer
evaluation (including Latin case folding for es/pl), and demonstrated
progression through a two-competency claim. These fixtures are **contract
tests, not courses** — each is two greeting/thank-you units generated
in-test.

## Where the architecture separates languages

| Concern | Language-independent | Language-specific (extension points) |
| --- | --- | --- |
| Pack schema | `language-ir`: units, competencies, exercises, `targetLanguage`, `direction` (`ltr`/`rtl`), `script`, pack-level normalization flags | — |
| Learning logic | `learning-runtime` replay, memory, diagnosis, ranking, transfer, session restore | `pinyin.ts` (Mandarin Pinyin equivalence) gates on authored Pinyin |
| Answer normalization | NFKC, whitespace collapse, pack-driven case folding (`teachingLocale`) and punctuation folding in `normalize` | Hanzi-spacing equivalence in `responseKey` applies to `cmn`/`zh` packs and scenario items |
| Script/tokenization | Pack `script` is a free-form label; tokenization is injected via learner-experience environment helpers | `environment.ts` tokenize/coverage and `character-families.ts`/`handwriting.ts` assume Hanzi |
| Pronunciation | Evidence separation (audio modality never grants written mastery) | `speech-core/sandhi.ts` (Mandarin tone sandhi), `acoustics.ts` pitch helpers, lab tone items |
| Speech evaluation | Lab event/evidence rules, speaker separation for assessment | Tone-contrast logic is Mandarin-specific; no calibrated pronunciation scoring for any language |
| Curriculum content | Competency graph, milestones, lessons, stories schema | All shipped content is Mandarin; embedded modules assume Hanzi/Pinyin |

Several learner-experience modules gate behaviour on
`/^(cmn|zh)(-|$)/` (e.g. reading practice, course listening, Pinyin
channels). A new learner-ready language therefore needs: a pack, a
tokenizer/script module, a transliteration/response-channel module, and
(audio permitting) pronunciation evidence — the IR, runtime, storage and
session contracts already carry over unchanged, as the fixtures prove.
Building five incomplete courses to inflate a language count is
explicitly out of scope.

## Phase 2 language-intelligence fixtures

The language-intelligence phase adds machine-readable specifications and
graphs without claiming learner-ready content:

| Language | Spec | Graph | Competencies/objectives | Pack |
| --- | --- | --- | --- | --- |
| Spanish (es-ES) | `languages/es/spec.json` | `languages/es/graph.json` | yes | `languages/es/pack.json` (synthetic vertical slice) |
| Mandarin (zh-CN) | `languages/zh/spec.json` | `languages/zh/graph.json` | no | no (contract fixture only) |
| Japanese (ja-JP) | `languages/ja/spec.json` | no | no | no |
| Arabic (ar) | `languages/ar/spec.json` | no | no | no |
| Korean (ko-KR) | `languages/ko/spec.json` | no | no | no |
| Polish (pl-PL) | `languages/pl/spec.json` | no | no | no |

Only the Mandarin demo pack is learner-facing in this snapshot. The Spanish pack
is a synthetic demonstration fixture, not a course. Validate everything with
`npm run language:check`.
