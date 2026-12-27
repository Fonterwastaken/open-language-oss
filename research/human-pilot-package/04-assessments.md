# Assessments specification

## Principles (non-negotiable)

1. **Held-out by construction.** Assessment items are disjoint from
   the training pool: no shared item IDs, no shared prompt texts, no
   trained-variant reuse. (Benchmark analogue: trained vs held-out
   variants; the simulator's leakage guard. Human version: audit
   below.)
2. **Unaided.** No hints, no feedback during tests, fixed time limits.
3. **Blind scoring.** Auto-scored items by key; production responses
   double-rated by raters blind to arm and wave; disagreements >1
   rubric point adjudicated by a third blind rater. Report weighted κ.
4. **Identical across arms.** Same items (counterbalanced forms),
   same windows, same instructions.

## Item banks (written before enrollment; frozen + hashed)

- **Placement bank** (02-screening): recognition/pinyin/tone.
- **Weekly probe bank:** short recognition+recall sets sampling the
  whole beginner curriculum breadth (not just taught-so-far items).
- **Outcome bank (primary):** at +1d, +7d, +30d — parallel forms A/B/C
  counterbalanced across participants/waves (form recorded per
  participant-wave). Each form: 40 recognition MCQ, 24 cued recall
  (character→pinyin/meaning or reverse), 16 production (typed pinyin +
  character selection; spoken subset for the double-rated sample),
  10 transfer items (below). Target difficulty: neither floor nor
  ceiling at +30d for beginners (pilot calibrates; forms keep anchor
  items across waves for equating).
- **Transfer tasks** (at +30d, part of outcome bank): novel-sentence
  comprehension (unseen combinations of trained components in new
  sentences), constrained sentence production from component cards
  (blind-rated 0–3 rubric: meaning conveyed / word order / tone-or-
  character accuracy).

## Item-writing rules

- Writers must not copy exercise prompts from the training pack;
  novel surface forms required (different sentences/contexts).
- Every item tagged: skill (recognition/recall/production/transfer),
  curriculum component IDs (for coverage analysis), form, wave.
- Production rubric published to raters before wave 1; sample answers
  anchor each score point.

## Disjointness audit (gate before first enrollment)

1. Export training-pool item IDs + normalized prompt-text hashes.
2. Export assessment-bank IDs + hashes.
3. Automated check: zero ID overlap; near-duplicate detection
   (normalized Levenshtein similarity ≥ 0.85 flagged) — thresholds
   fixed pre-hoc, reported numerically.
4. Auditor ≠ item author; sign-off filed with study records.
5. Any overlap found later (e.g. pack content change) → stop, remove/
   replace items, re-audit, log deviation.

## Waves and windows

Baseline (pre-randomization) → weekly probes (weeks 1–6, ±2 days) →
post (+1d, window +0/+2) → +7d (±2) → +30d primary (±4, hard close
+38). Reminders per 05. Completed-out-of-window assessments are
flagged, kept for sensitivity analyses, excluded from primary if
outside the preregistered window (deviation logged).

## Scoring summary handed to analysis

Per participant-wave: `score_recognition`, `score_recall`,
`score_production`, `score_transfer` (each 0–1 or rubric-scaled),
form ID, rater IDs (production subset), completion timestamp.
Primary composite (+30d) = mean(production, recognition) per protocol.
