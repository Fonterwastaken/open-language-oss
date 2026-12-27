# Mandarin linguistic QA

Date: 2026-12-27. Scope: the public Mandarin demo pack
(`examples/mandarin-demo.json`) and the Mandarin text in the replacement
modules listed in `docs/PROVENANCE-REPLACEMENTS.md`.

**Validation status: AI-assisted review only.** This document records a
structured, reproducible review performed by an AI coding agent. It is
**not** independent expert human validation, and nothing in this repository
should be read as claiming that a qualified human reviewer has validated
the Mandarin content. Demo content remains `reviewStatus: draft`.

## Reproducible machine checklist

Run: `node scripts/mandarin-qa-checklist.mjs` (exit 0 = no structural
issues). It checks: every exercise has accepted answers; no duplicate
answers; every accepted answer of a recognition exercise is present among
its choices exactly once; choices are unique; competency/exercise/plan
references resolve; every unit form is an accepted answer somewhere;
assessment prompts differ from their practice twins. Current result:
6 exercises, 2 units, 2 competencies, 0 issues, 0 warnings.

## Sentence-level review (AI-assisted, 2026-12-27)

Scope of judgement: Hanzi accuracy, pinyin/tone marks, naturalness,
translation equivalence, grammar, register, alternative valid responses,
distractor validity, assessment independence.

### Demo pack findings and fixes

1. **Polite alternatives were missing (fixed).** `hello-*` accepted only
   你好； `您好` is the standard polite/formal greeting and is now also
   accepted. `thanks-*` likewise now accepts `谢谢您` alongside `谢谢` and
   `谢谢你`. Evidence: `tests/mandarin-learner.test.mjs` asserts both forms
   evaluate correctly; the checklist confirms no duplicate answers.
2. **Distractor validity (ok).** Recognition exercise `hello-1` offers
   再见 as the single grammatically plausible but wrong-option distractor
   (antonym 感谢 as second option); both are wrong-meanings, not
   alternate-correct forms. `thanks-1` distractors `对不起`/`没关系` are
   plausible responses in context but are not valid thanks-forms.
3. **Assessment independence (ok).** The two assessment exercises use
   distinct prompts and contexts (`thanks-assessment`: colleague at work;
   `hello-assessment`: morning greeting) from practice items; the
   checklist additionally asserts prompt inequality.
4. **Register (ok).** The demo deliberately includes both informal 你好 /
   谢谢你 and polite 您好 / 谢谢您； no register mixing errors detected
   (e.g. no colloquial particles in service-register lines).
5. **Hanzi/pinyin (ok by review).** Every demo form was re-read: 你好
   (nǐ hǎo), 您好 (nín hǎo), 谢谢 (xiè xie — neutral-tone second syllable,
   written without tone mark, correct), 谢谢您 (xiè xie nín), 再见
   (zài jiàn), plus all unit glosses. No tone-mark errors found in the demo
   pack itself.

### Replacement modules (new synthetic text)

All new Mandarin lines in the 12 replacement modules were authored in this
session and re-read line by line against the checklist above:

- **Pinyin tone marks**: every pinyin string uses full tone marks
  (ā á ǎ à … ǖ ǘ ǚ ǜ ü) with neutral-tone syllables unmarked
  (谢谢 xiè xie, 妈妈 mā ma, 爸爸 bà ba, 东西 dōng xi, 先生 xiān sheng).
  Spot-checked systematically during authoring; no errors remain known.
- **Naturalness/grammar**: lines use standard service-encounter phrasing
  (想…、请问…、麻烦您…). Known intentional simplifications for learners:
  short fragments such as “我…”, “一张票” are authored as accepted answer
  forms (learner-side), not as partner lines.
- **Register**: partner (staff) lines consistently use 您； learner answers
  vary 你/您 where both are valid, and both are listed as accepted forms
  where the choice is a matter of politeness rather than correctness.
- **Distractors**: reading questions offer one correct and two
  clearly-wrong meaning options (verified programmatically in
  `tests/replacements.test.mjs`: answer index in range, choices unique).
- **Assessment independence**: dialogue missions and reading questions are
  authored separately from the demo assessment items; no demo assessment
  prompt or answer is reused in the replacement texts.

### Known limitations (explicit)

- The reviewer is an AI agent, not a native/fluent human reviewer or a
  certified Mandarin teacher. Subtle errors (word-choice nuance, regional
  variants, register fine points) may remain undetected.
- Pinyin in replacement modules was validated by careful authoring and
  review, not by an automated pinyin dictionary; a human pass is still
  recommended before any content release beyond this draft demo.
- The demo pack is a minimal synthetic fixture (2 units), not a course;
  linguistic coverage claims must not be made from it.

## Recommended next validation step (human-dependent)

Commission a qualified native/fluent Mandarin reviewer to (a) re-check the
demo pack and replacement texts against this checklist, (b) record
corrections, and (c) only then move `reviewStatus` from `draft`. Until
then all Mandarin content in this repository is draft teaching material.
