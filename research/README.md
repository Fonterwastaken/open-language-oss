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
  scheduler is exercised read-only through adapters
  (`benchmark/existing-scheduler-faithful.mjs` default;
  `benchmark/existing-scheduler.mjs` is the simplified experimental
  condition), and a replacement scheduler can be evaluated the same way
  without changing the benchmark.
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

# Full comparison: 6 policies x 18 learner profiles x 3 seeds
# (default production entry = faithful session adapter)
npm run benchmark:compare

# With learner-model sensitivity perturbations (incl. power-law decay
# and misconception-heavy alternative dynamics)
npm run benchmark:compare -- --sensitivity

# Counterfactual candidate mechanisms vs baselines (P1.3 subset grid)
npm run benchmark:compare -- --counterfactual

# Prerequisite-graph structure sweep (chain/wide/clustered/layered)
npm run benchmark:compare -- --structure chain

# Render a Markdown report from the latest compare run
npm run benchmark:report

# P0.1 residual-starvation investigation probe (writes
# research/reports/reference-residual-investigation.json)
node research/benchmark/investigate-residual.mjs

# Phase 3: robust grids (all profiles x structures), intervention
# experiment, and the production regression contract suite
npm run benchmark:robust
npm run benchmark:interventions
node --test tests/benchmark-regression-contract.test.mjs

# Phase 4: single release-evaluation command (acceptance bench) and
# integrity/switching probes
npm run benchmark:release-eval
node research/benchmark/investigate-switching.mjs
node research/benchmark/investigate-integrity.mjs
```

Useful flags: `--policy <id|all>` (incl. `existing-faithful` default and
`existing` = simplified experimental adapter), `--profile <id|all>`,
`--seeds 1,2,3`, `--size <n>` (curriculum competencies), `--days <n>`,
`--max-attempts <n>`, `--curriculum-seed <n>`, `--structure <name>`,
`--from <path>` (report input).

Outputs are written to `research/reports/` as content-addressed JSON
(filename embeds a hash of the resolved configuration) recording config,
seeds, curriculum SHA-256, scheduler versions, learner-parameter digest,
git HEAD, and environment. Generated outputs are git-ignored; committed
*reference* artifacts (`reference-*.json/.md`) are the exception. They
were regenerated after the production anti-starvation fix (integration
commit `eef67dd`) so they describe the current scheduler; the pre-fix
artifacts remain in git history (commits `edb9d26`/`57e2af1`).

Regression tests (determinism, adversarial detection, anti-starvation
guard, faithful-adapter session/boost tests, minimal counterexamples)
run with the normal suite: `npm test`.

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

2. **Residual starvation is scheduling-caused and durability-shaped
   (P0.1).** At equal budgets the faithful production scheduler trails
   the evidence baseline by 0.36–0.71 coverage for slow profiles until
   4–9 attempts/competency; even at generous budgets its median
   mastered/hour is 1.80 vs the baseline's 4.11 (18 profiles × 3 seeds)
   at equal median coverage. Mechanisms: unmastered-introduced priority
   stack (retention+variation+repair ≈25w vs acquisition 8–10w),
   repair-driven failure loops (0.128 vs 0.002 of attempts), an
   anti-starvation boost that almost never activates for slow learners
   (0–9 of 1,300 picks), and session-exclusion deadlock on narrow
   frontiers. Full analysis: [RESIDUAL-STARVATION.md](RESIDUAL-STARVATION.md);
   distilled production findings F1–F8:
   [FINDINGS-FOR-PRODUCTION.md](FINDINGS-FOR-PRODUCTION.md).

3. **Coverage is not competence (P0.3 funnel).** Reports now separate
   exposed → attempted → understood → independently recalled → mastered
   (+retained@30d, transferred). Typical pattern at full coverage:
   100% attempted, ~62% recalled, ~28% mastered, 0% retained@30d at the
   0.8 threshold. Any single-number reading of these reports is a misuse.

4. **Counterfactuals bound the headroom, declare no winner (P1.3).**
   Expected-gain/goal-conditioned leads mastered/hr on the subset grid
   (2.756) with the worst failure loops (0.152); diminishing-failure +
   diagnostic prerequisite repair zeroes loops (0.000) with fragile
   worst-case coverage; bounded quotas alone underperform. Simulated
   superiority is not deployment evidence.

5. **At generous scale the existing scheduler is strong.** In the
   compare suite (240 competencies, 45 days, 18 profiles × 3 seeds),
   median acquired/hour is 8.2 for the evidence baseline and 5.5 for
   the faithful production scheduler (sequential 4.2) — see
   `reports/reference-compare.md`.

6. **Naive success metrics are traps, and the benchmark catches them.**
   Hint-assisted reviews and blocked same-variant drilling produce
   near-perfect practice accuracy while true acquisitions collapse
   (adversarial tests in `tests/benchmark-adversarial.test.mjs`).

7. **Audio evidence safety (production integration, not launch
   acceptance):** the original `EvidenceProjection` skipped
   `listening`/`pronunciation` competencies. The OSS projection now
   records attempts without treating unverified/mismatched audio as
   mastery or confirmed failure; matching authored listening choices can
   advance listening. Pronunciation remains exposure-only unless a trusted
   verifier validates an authenticated reviewer attestation; the local server
   test covers reviewer provisioning, event binding, restore, backup, and
   forged-push rejection. This is not hosted audio acceptance or linguistic
   validation. The benchmark fixture still maps pronunciation to production
   modality to isolate scheduling dynamics. See `tests/audio-evidence.test.mjs`
   and `METHODOLOGY.md`.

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
- [RESIDUAL-STARVATION.md](RESIDUAL-STARVATION.md) — P0.1 investigation:
  mechanisms, budget ladder, structure sweep, failure loops, deadlock
  counterexample, pathology-vs-time criterion.
- [FINDINGS-FOR-PRODUCTION.md](FINDINGS-FOR-PRODUCTION.md) — distilled
  actionable findings F1–F12 for the production scheduler track.
- [VALIDITY-AUDIT.md](VALIDITY-AUDIT.md) — P1.4 audit of the benchmark
  itself: circular assumptions, embedded advantages, leakage, gaming,
  falsifiability record, open items.
- [INTEGRATION-COMPATIBILITY.md](INTEGRATION-COMPATIBILITY.md) — Phase 3
  integration report: benchmark ↔ Language Intelligence contracts
  (PR #3), crosswalks, sequencing notes. No duplicate abstractions.
- [TEACHING-POLICIES.md](TEACHING-POLICIES.md) — Phase 3 experimental
  teaching policies per failure mode, with the robust-grid verdicts.
- [INTERVENTION-SELECTION.md](INTERVENTION-SELECTION.md) — intervention
  registry, switching experiment, assumption sensitivity.
- [ROBUST-EXPERIMENTS.md](ROBUST-EXPERIMENTS.md) — 480-run robust grids,
  Pareto/worst-case reading, sensitive-conclusions register.
- [PRODUCTION-REGRESSION-CONTRACT.md](PRODUCTION-REGRESSION-CONTRACT.md)
  — acceptance cases R1–R11/C1–C3 with blocking vs characterization
  tiers and exact commands.
- [ASSESSMENT-INTEGRITY.md](ASSESSMENT-INTEGRITY.md) — leakage/inflation
  channels, adversarial fixtures A1–A8, benchmark self-weaknesses W1–W4.
- [HUMAN-STUDY-PROTOCOL.md](HUMAN-STUDY-PROTOCOL.md) — concrete
  post-launch trial protocol (pilot → confirmatory). Not yet run.
- [CONTRIBUTOR-ASSIGNMENTS-PHASE3.md](CONTRIBUTOR-ASSIGNMENTS-PHASE3.md)
  — bounded Phase 3 assignments B1–B6 in the existing task schema.
- [RELEASE-EVALUATION.md](RELEASE-EVALUATION.md) — Phase 4 final
  release evaluation: candidate comparison, property matrix, handoff.
- [INTERVENTION-SWITCHING-ROBUSTNESS.md](INTERVENTION-SWITCHING-ROBUSTNESS.md)
  — 448-run switching audit; Phase 3 loop claim corrected (true-state).
- [BENCHMARK-INTEGRITY-AUDIT.md](BENCHMARK-INTEGRITY-AUDIT.md) — Phase 4
  integrity audit (assistance, calibration gaming, horizon oracle,
  cost accounting, versioning policy).
- [RESEARCH-AGENT-ASSIGNMENTS.md](RESEARCH-AGENT-ASSIGNMENTS.md) —
  agent-ready assignments AGT-1–AGT-3 with machine-checkable criteria.
- [human-pilot-package/](human-pilot-package/README.md) — operational
  pilot package (recruitment, consent, assessments, data dictionary,
  privacy, runnable analysis, reporting). Not initiated.
- [EXPERIMENT-RECORDS.json](EXPERIMENT-RECORDS.json) — registration-ready
  experiment records (simulation level) for the Phase 3/4 grids.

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
