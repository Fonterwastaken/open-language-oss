# Content parity check — 2026-12-27

Scope: educational regression introduced by the provenance replacements in
`f1deb77`. Method: the pre-replacement tree (`d35fcca`, parent of `f1deb77`)
and HEAD were both built and compared **structurally** — counts,
distributions, identifier sets, graph reachability, and coverage metrics
computed from the built `dist/` output. No original wording is reproduced
here. Linguistic review remains AI-assisted only (see
[LINGUISTIC-QA.md](LINGUISTIC-QA.md)); no independent human validation is
claimed. Git history was not rewritten (owner decision).

## Before → after inventory

| Area | Original (`d35fcca`) | After replacements + this parity fix |
| --- | --- | --- |
| Demo competencies | 2 units / 2 competencies, 2/2 prerequisite-reachable | identical (2/2 reachable) |
| Demo exercises | 6 (4 practice + 2 assessment) | identical counts/partitions; accepted answer forms 9 → 15 (polite alternatives added earlier) |
| Dialogue scenarios | 62 dialogues, 335 turns, 408 replies | identical |
| Dialogue missions | domain 78, extended 8, r47 8, foundations 16; `objectiveDialogues` 20 | identical counts and `expected` maps; every mission path completes end-to-end in tests; 0 unreachable turns, all ends reachable (both trees) |
| Accepted reply forms (total) | 1024 | **1026** (domain 615=615, extended 112=112, r47 60=60, foundations 80=80, core 157→159) |
| Reading passages (`extraReading`) | 84 (6 source + 6 graded + 8 immersive + 64 domain) | **84 restored** (was 36 after `f1deb77`) |
| Domain reading | 64 passages (8 topics × 8), 3 lines + 2 questions (3 choices) each | **64 restored**: all IDs `domain-<topic>-01..08`, same 3-line/2-question format; Hanzi chars 3009 vs 3112 (−3%), unique chars 610 vs 543, unique bigrams 1989 vs 1907 |
| Domain difficulty (mean Hanzi chars/passage by suffix) | 01: 47.3, 02: 45.1, 03: 44.5, 04: 49.8, 05: 50.5, 06: 47.9, 07: 49.6, 08: 54.4 | 01: 50.9, 02: 47.5, 03: 42.6, 04: 44.5, 05: 47.8, 06: 46.0, 07: 46.0, 08: 50.4 — same band; suffix‑08 longer than suffix‑03 (asserted in tests); grammar complexity tiers (因为/所以， 虽然…但是， 先…然后， 一边…一边， 越来越， 不但…而且） rise by tier |
| Immersive stories | 8 stories × 5 lines, 2 questions | 8 × 5 lines restored (was 4); Hanzi chars 667 vs 381 (replacement lines are longer — coverage up, length up) |
| Source passages (`drinks/identity/activities/price/plans/reasons-extra`) | lines 4/2/2/3/4/3 | identical line counts restored (drinks/plans/reasons had lost one line each); graded passages unchanged |
| Speaking | 8 topics × 3 stages = 24 tasks; `needs` total 108 | identical tasks; `needs` total **108 restored** (was 76) |
| Meaning contrasts | 8; skills/forms/examples distributions (2:4, 3:4 / 2:6, 3:2 / 2:7, 3:1) | identical distributions |
| Conversation repair | 3 intents × 3 phrases | identical |
| Character families | 22 families, 84 members | 22 families, 258 members (expanded; lookup is pack-filtered, so no objective change) |
| Vocabulary coverage (dialogues) | unique Hanzi 558, bigrams 2478 | 710 / 3536 (broader synthetic lexicon) |
| Vocabulary coverage (reading: domain+immersive) | unique Hanzi 552, bigrams 2054 | 647 / 2305 |
| Grammar feature presence (33 tracked features: 把/被/了/着/过/会/能/可以/想/要/因为/所以/如果/虽然/但是/而且/然后/一边/越来越/已经/正在/比较/最/不但/还是/或者/先/再/得/很/也/都/就/还） | all present (>0) in dialogue and reading sets | **all present in both sets** (如果/然后 in dialogues and 已经/正在/比较 in reading were restored by line edits) |

## Reductions found and repaired in this check

1. **Domain reading 64 → 16** (deliberate in `f1deb77`): restored with 48
   newly authored synthetic passages (`-03..-08` per topic), preserving IDs,
   topic sequence, 3-line/2-question format and rising difficulty.
2. **Dialogue reply variants 870 vs 1024**: restored per-reply accepted-form
   counts to at least the original for every reply (domain +69, extended
   +37, r47 +20, foundations +6 closing replies that had a single form,
   core +24). Every reply now has ≥2 accepted forms.
3. **Speaking `needs` 76 vs 108**: added 32 topic-relevant need items across
   13 tasks; total back to exactly 108.
4. **Immersive lines 4 vs 5**: added a short closing line to each story.
5. **Source passages**: drinks/plans/reasons gained back their missing line.
6. **Grammar presence**: 如果/然后 (dialogues) and 已经/正在/比较 (reading)
   had dropped to zero occurrences in the replacement sets; restored.

## Objective preservation (not just identifiers)

- Demo: same competencies, prerequisites, exercise types/partitions and
  assessment independence; only answer alternatives were added.
- Dialogues: same scenario/branch IDs, turn graphs, reply routing and
  mission `expected` maps; partner prompts keep the same speech acts
  (describe a symptom, ask for a medicine; book/change tickets; apologise
  and reschedule…), so each mission still trains and checks its intended
  objective. Tests drive every mission path to completion.
- Reading: same passage IDs/topics; questions still target stated details
  (who/when/where/why) with one correct and two wrong-meaning options.
- Speaking: same topic/stage tasks and cues' functions; `needs` again list
  the forms a learner must produce.
- Contrasts/repair/families: same IDs, labels, kinds and counts.

## Known residual differences (stated, not hidden)

- Frequencies differ even where presence matches: in dialogues, 想/可以
  occur less often per 1k Hanzi than in the original (5.0/7.6 vs 18.3/17.0),
  while 了/能/就 occur more. The request/want objective is still covered
  (想/要/请/能/可以 forms throughout), but the replacement style leans on
  请/能 constructions.
- Immersive replacement lines are longer than the originals (667 vs 381
  Hanzi chars across 8 stories): more text per story, not less.
- Domain suffix‑03 mean length (42.6) sits slightly below the original
  suffix band minimum (44.5); the overall band and tier ordering hold.
- Character-family membership expanded (258 vs 84 members) with newly
  authored members under the same labels/kinds.
- All new Mandarin (48 passages, 156 reply variants, added lines) received
  the same AI-assisted review as `docs/LINGUISTIC-QA.md`; it is **not**
  independent human validation, and content remains `reviewStatus: draft`.

## Verification evidence

- `npm test`: **37/37 pass**, including `tests/replacements.test.mjs`
  parity assertions (64 domain passages grouped 01–08 per topic,
  3 lines/2 questions/3 choices, tier‑08 longer than tier‑03, immersive
  5 lines, speaking needs total 108, every reply ≥2 forms) and all 62
  dialogue mission paths completing.
- `node scripts/mandarin-qa-checklist.mjs`: exit 0 (0 issues).
- `npm run provenance` PASS; `npm run provenance:release` **PASS**
  (0 unresolved records; restored passages are covered by the existing
  documented-synthetic record for `domain-reading.ts`).
- `node scripts/check-sync.mjs --core <core>`: PASS vs Core `cd1777b1`
  (26 shared files unchanged — none of the restored modules are shared).
- Clean-checkout verification recorded in PR #1.
