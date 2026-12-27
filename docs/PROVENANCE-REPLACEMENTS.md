# Provenance replacements — 2026-12-27 release closure

This document records how the twelve embedded-text modules whose repo-asserted
authorship could not be verified were resolved for the public OSS release:
each was **replaced with newly authored synthetic teaching text** (not
relabelled), preserving pedagogical objectives, competency/dialogue/passage
identifiers and interfaces where that was feasible. Records are now
`documented-synthetic` / CC BY 4.0 in `provenance-registry.json`.

## Investigation summary (evidence as of 2026-12-27)

All twelve modules were traced individually through git history and both
repositories:

- **Origin**: every module first appears in the single initial commit
  `171eeef24d2fb5ac6a49aa1c1182537bcdc284a9` (“Initial release”, Konrad
  Spyrka, 2026-12-26) in `Fonterwastaken/open-language-oss`; the Core mirror
  (`Fonterwastaken/open-language-core` at `cd1777b1…`) has **no history** for
  these paths (they never existed there as separate files).
- **No generation scripts, source manifests, or per-record attribution**
  exist in either repository's history (checked `git log --all -- <path>`,
  full-tree greps for generator names, and the Core licensing audit).
- **In-file comments** are generic (“Original demo story in repository
  snapshot … does not include external textbook, audio, subtitle, video, or
  dataset assets. Do not claim expert linguistic or teaching validation.”)
  — an assertion, not evidence. They cannot establish that Konrad Spyrka
  authored the text, nor any licence terms per record.
- Registry records were therefore correctly `unresolved` + quarantined:
  `npm run provenance:release` failed and the modules' content could not
  legally ship in a cleared export.

Classification decision (per the closure instructions): where provenance
cannot be established, replace with independently authored documented
synthetic examples **without copying the restricted material**. IDs and
pedagogical structure were preserved from the snapshot (already in the repo
and now superseded); wording was authored anew. Content that could not be
replaced faithfully (volume) was reduced instead (see below) rather than
padded or copied.

## What was replaced, and how (creation process)

Date: 2026-12-27. Author: AI coding agent acting for the repository owner,
working from the file structures/ID inventories of snapshot `171eeef`
(extracted mechanically; original wording was **not** consulted for the new
texts beyond IDs, goals and graph shape, to avoid paraphrase-copying).
Each module was rewritten from scratch in small batches, built with
`npm run build`, and validated. Regression coverage:
`tests/replacements.test.mjs` (mission paths complete end-to-end through
`DialogueRun`, IDs preserved, reading questions well-formed) plus the full
suite.

| Module | Replacement approach | Notes |
| --- | --- | --- |
| `conversation-repair.ts` | New repair phrases and responses; matcher logic kept | 3 intents × 3 forms |
| `meaning-contrasts.ts` | 8 contrasts re-authored, same ids/skills/forms | Notes/examples new |
| `character-families.ts` | 22 families, same labels/kinds; notes new; members minimally adjusted (e.g. added 码 to 马-family) | Pack-filtered at lookup |
| `speaking.ts` | 8 topics × model/recall/transfer = 24 task ids preserved; cues/references/pinyin new | `as const` restored |
| `dialogue.ts` | cafe/meet/plans rebuilt; greetings/shop/school/travel newly written; imports/types/tail matcher logic preserved; spreads extended/domain/r47/foundations | 62 dialogues validate |
| `extended-dialogues.ts` | 4 dialogues, all turn/reply/mission ids and `expected` maps preserved; goals paraphrased |  |
| `r47-dialogues.ts` | 4 dialogues + `r47Missions` preserved |  |
| `r47-foundations.ts` | 8 dialogue pairs, routes, `foundationMissions`, 20-entry `objectiveDialogues` preserved; wording new |  |
| `reading-practice.ts` | 6 source + 6 graded passages re-authored, ids preserved; `materialize`/`extraReading` tail preserved | 12 passages |
| `immersive-reading.ts` | 8 stories, same ids, 4 lines each with pinyin/translations, 2 questions each | 8 stories |
| `domain-dialogues.ts` | 39 scenarios, all scenario/branch ids and `domainMissions` `expected` maps preserved via the same builder pattern (`s.id+'-detail'`/`'-confirm'`); wording new | 39 scenarios × 2 branches |
| `domain-reading.ts` | 64 passages (8 per topic × 8 topics), ids `domain-<topic>-01..08`; questions new | Originally reduced to 16 in `f1deb77`, then restored to the full 64-passage set in the 2026-12-27 content-parity check — see [CONTENT-PARITY.md](CONTENT-PARITY.md) |

Additionally, the demo pack (`examples/mandarin-demo.json`, already
documented-synthetic) received polite-alternative answers (您好 / 谢谢您）
following the linguistic review in `docs/LINGUISTIC-QA.md`.

Verification performed before marking any record cleared:

1. `npm run build` clean (TypeScript strict).
2. `npm test` green, including new `tests/replacements.test.mjs`:
   all 62 dialogues validate; **every** domain/extended/r47/foundation
   mission path completes through `DialogueRun` with the first authored
   form; preserved-ID assertions for scenarios/passages/dialogues/
   objectives; reading set = 84 passages with well-formed questions (after the parity restoration to 64 domain passages).
3. `readFile`-level residue scan: no TODO/placeholder text in new modules.
4. Linguistic review checklist (`docs/LINGUISTIC-QA.md`; AI-assisted
   review, **not** independent human validation).

## Residual exposure (what replacement does NOT erase)

- **Git history**: commit `171eeef…` and its descendants still contain the
  original unresolved text. Replacement changes HEAD contents only. Anyone
  with repo access can still read the snapshot. If the maintainer requires
  the original text to be unreachable, that is a deliberate, owner-approved
  history rewrite (sequencing filters are available) with force-push
  consequences to coordinate — it was **not** performed here, and the
  release gate judges the release artifact (HEAD contents), as defined in
  `scripts/check-provenance.mjs`.
- **External mirrors**: forks/clones of the snapshot may exist outside this
  repository's control.
- **Rights-holder risk**: if the original text was in fact third-party
  material, replacement does not retroactively authorise past distribution;
  it only prevents further distribution from HEAD and makes the public
  artifact clean. The maintainer should confirm who authored the snapshot
  texts; if they were their own, the original text can be reintroduced as
  verified material with a proper per-record registry entry.

## Registry outcome

All 12 `prov-embedded-*` records: `verificationStatus:
documented-synthetic`, `redistributionStatus: allowed`, licence CC BY 4.0,
quarantine false, evidence pointing here. The release gate
(`npm run provenance:release`) now passes on the repository contents:
0 unresolved records, 0 quarantined surfaces present, 0 binary assets.
`docs/PROVENANCE-UNRESOLVED.md` (regenerated) confirms no unresolved
records remain. The gate still fails if unresolved material or an
unrecorded binary asset is reintroduced (tested logic: unresolved-record
and quarantined-surface checks in `scripts/check-provenance.mjs`).
