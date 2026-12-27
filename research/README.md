# Open Language — scientific learning-engine benchmark

> **Science determines what needs improving. Autonomous agents accelerate
> improvement. Real learners validate whether the improvements work.**

This directory is an **independent, reproducible evaluation framework** for
Open Language's adaptive learning engine. It exists to answer one question
honestly: *which scheduling policy produces the most durable, transferable
language competence per hour of study — and which merely looks busy?*

Ground rules:

- The benchmark is **evaluation-only**. It does not modify the production
  runtime, curriculum, or deployment configuration. The production
  scheduler is exercised read-only through an adapter
  (`benchmark/existing-scheduler.mjs`), and a replacement scheduler can be
  evaluated the same way without changing the benchmark.
- Simulated learners are **engineering tools with known ground truth**, not
  substitutes for human participants. No human-outcome claim is made from
  any number in this directory.
- There is **no single composite score**. Acquisition, retention, transfer,
  review burden, and calibration trade off against each other; the
  trade-offs are the result.
- Primary objective throughout: **measurable language competence gained per
  hour of learning** — not exercises completed, streaks, content generated,
  or pull requests merged.

## Quickstart

Requires Node.js 22+ (same as the main repo). From the repo root:

```sh
npm ci

# Reproduce the known acquisition-starvation defect at production scale:
# existing scheduler, perfect learner, 2,287 competencies, 5,000 attempts
npm run benchmark:learning

# Same configuration, evidence-informed reference baseline
npm run benchmark:learning -- --policy evidence-baseline

# Full comparison: 6 policies x 10 learner profiles x seeds
npm run benchmark:compare

# With learner-model sensitivity perturbations
npm run benchmark:compare -- --sensitivity

# Render a Markdown report from the latest compare run
npm run benchmark:report
```

Useful flags: `--policy <id|all>`, `--profile <id|all>`, `--seeds 1,2,3`,
`--size <n>` (curriculum competencies), `--days <n>`, `--max-attempts <n>`,
`--curriculum-seed <n>`, `--from <path>` (report input).

Outputs are written to `research/reports/` as content-addressed JSON
(filename embeds a hash of the resolved configuration) recording config,
seeds, curriculum SHA-256, scheduler versions, learner-parameter digest,
git HEAD, and environment. Generated outputs are git-ignored; committed
*reference* artifacts (`reference-*.json/.md`) are the exception. They
were regenerated after the production anti-starvation fix (integration
commit `eef67dd`) so they describe the current scheduler; the pre-fix
artifacts remain in git history (commits `edb9d26`/`57e2af1`).

Regression tests (determinism, adversarial detection, anti-starvation
guard) run with the normal suite: `npm test`.

## Headline findings (reference runs, 2026-12-27)

1. **Acquisition starvation: reproduced pre-fix, verified fixed.**
   Perfect learner, synthetic 2,287-competency fixture, 5,000 attempts:
   the pre-fix production scheduler attempted only 1,254 competencies
   (coverage 0.548; review burden 0.749) vs the evidence baseline's
   2,287 (coverage 1.000; burden 0.543) — the same failure mode as the
   prior production-curriculum measurement (492 of 2,287 completed);
   magnitudes are fixture-dependent and not directly comparable. After
   the production anti-starvation fix (integration commit `eef67dd`:
   demonstrated-item retention bounded below acquisition), the same
   reference configuration measures coverage **1.000** and burden
   **0.543** for the existing scheduler — identical aggregates to the
   baseline (different pick sequences; see METHODOLOGY.md). One
   residual remains documented rather than hidden: for a typical
   learner at a tight budget (600 competencies, 8 days, 1,300 attempts)
   the existing scheduler still covers only 0.52 vs the baseline's 1.00,
   because introduced-but-unmastered items (retention up to 12×weight)
   still outscore new acquisition for slower learners.
   Reference: `reports/reference-learning-*.json`.

2. **At generous scale the existing scheduler is strong.** In the
   compare suite (240 competencies, 45 days, 10 profiles × 3 seeds),
   median acquired/hour is 6.9 for the evidence baseline and 5.9 for
   the existing scheduler (sequential 4.1) — same order, baseline
   modestly ahead on this metric post-fix. Starvation bites under
   scale/time pressure, not universally — see
   `reports/reference-compare.md`.

3. **Naive success metrics are traps, and the benchmark catches them.**
   Hint-assisted reviews and blocked same-variant drilling produce
   near-perfect practice accuracy while true acquisitions collapse
   (adversarial tests in `tests/benchmark-adversarial.test.mjs`).

4. **Adapter finding (reported, not fixed here):** the production
   `EvidenceProjection` deliberately skips `listening`/`pronunciation`
   competencies when applying evidence. If a production pack contains
   pronunciation-only exercises, the current scheduler can select them
   indefinitely without any state advancing. The benchmark fixture maps
   pronunciation to production modality so evaluation measures scheduling
   dynamics; the underlying behavior is flagged for the production track.

## Documents

- [EVIDENCE-REGISTRY.md](EVIDENCE-REGISTRY.md) — structured registry of the
  scientific evidence (citations, DOIs, populations, effect sizes,
  limitations, scheduler implications, testable hypotheses). Source of
  truth: `EVIDENCE-REGISTRY.json` (regenerate the Markdown with
  `node research/benchmark/render-evidence.mjs`).
- [METHODOLOGY.md](METHODOLOGY.md) — benchmark design, adapter contract,
  metric definitions, adversarial suite, sensitivity design, findings,
  and limitations.
- [LEARNER-MODEL.md](LEARNER-MODEL.md) — every simulated-learner assumption,
  in one place.
- [HUMAN-RESEARCH-PROTOCOL.md](HUMAN-RESEARCH-PROTOCOL.md) — practical
  protocol for validating with real learners after launch. **This study
  has not been conducted.**
- [CONTRIBUTOR-RESEARCH-TASKS.md](CONTRIBUTOR-RESEARCH-TASKS.md) — bounded,
  independently verifiable research assignments for the contributor
  pipeline.

## Explicit non-claims

- No result here is a human learning result. Simulated learners implement
  documented parametric assumptions (LEARNER-MODEL.md), not validated
  cognitive models.
- The synthetic fixture is not the production Mandarin curriculum;
  fixture-relative coverages must not be quoted as course completion.
- The evidence baseline is a benchmark reference policy, not a proposed
  production scheduler.
- No hosted-MCP verification and no human linguistic validation are
  claimed anywhere in this directory.
