# Contributor assignments — Phase 3 evaluation gaps (P1.3)

Bounded research assignments translating Phase 3 benchmark gaps into
claimable contributor work. **These assignments reuse the existing
contributor research-task schema unchanged** (Goal / Inputs /
Deliverable / Acceptance / Reviewer instructions, plus the general
rules — pre-registration lite, reproducibility, held-out integrity,
reviewer independence, attribution — in
`research/CONTRIBUTOR-RESEARCH-TASKS.md`, tasks T1–T7). They run
through the same pipeline (claim → submit → two independent reviews →
staged acceptance). No assignment modifies production code, the
production scheduler, curricula, or benchmark code; deliverables are
evidence artifacts for maintainers, who register results in the
scientific registries (architecture branch: `ExperimentRecord` /
`TheoryRecord`) through their normal process. Coordination with the
architecture agent is via those registries — there is intentionally no
second contributor protocol here.

Suggested timeboxes are planning aids, not requirements.

## B1 — Reproduce a residual-starvation counterexample on a new cell

- **Goal:** independently reproduce (or refute) the residual
  slow-learner starvation mechanism on a configuration this benchmark
  has not published — e.g. clustered structure × slowAcquisition at a
  new budget, or typical × chain at 2,600 attempts — using only the
  documented commands.
- **Inputs:** `research/benchmark/cli.mjs` with `--structure`,
  `--profile`, `--maxAttempts`; reference configs in
  `research/RESIDUAL-STARVATION.md`.
- **Deliverable:** run artifact (JSON) + one-page note: config, exact
  command, coverage/burden/loop numbers for faithful adapter vs
  evidence-baseline, verdict (mechanism reproduced / not reproduced /
  reversed) with numbers.
- **Acceptance:** the exact command regenerates the artifact byte-for-
  byte in metrics (seed-pinned); the note states the pre-registered
  expectation *before* results; baseline coverage and faithful
  coverage are both reported (no cherry-picked side).
- **Reviewer instructions:** re-run the command; verify meta
  (curriculumHash, policy versions, seeds) matches the note; confirm
  the expectation paragraph predates the result table (claim note).
- **Timebox:** ~2 hours.

## B2 — Alternative acquisition model (second dynamics family)

- **Goal:** implement a *new* simulated-learner dynamics variant
  (e.g. activation-based recall with context noise, or a two-trace
  model) as an opt-in experimental condition, and test whether the
  benchmark's headline policy orderings survive it — extending the
  existing exponential/power-law sensitivity axis.
- **Inputs:** `research/benchmark/learner.mjs` parameter surface
  (new params must default to current behavior); LEARNER-MODEL.md
  documentation duties.
- **Deliverable:** branch-ready patch *proposal* (not merged by the
  contributor) or standalone fork script + comparative runs (≥3
  profiles × 2 seeds) + note: which conclusions survive, which flip.
- **Acceptance:** default-parameter runs reproduce current metrics
  exactly (regression check attached); new dynamics documented with
  assumptions and at least one falsifiable implication; orderings
  reported per metric (no composite winner).
- **Reviewer instructions:** re-run default-params check; re-run one
  new-dynamics cell; inspect that true learner state remains
  policy-invisible (view isolation test still passes).
- **Timebox:** 1–2 days.

## B3 — Assessment-leakage audit of the intervention framework

- **Goal:** audit every path by which assessment material could leak
  into training under Phase 3 interventions: variant selection,
  mode overrides, assistance levels, memo/telemetry surfaces, and the
  rendered reports. Extends T1 from packs to the simulator itself.
- **Inputs:** `simulations` leakage guard (`simulate.mjs`),
  `interventions.mjs` registry (incl. `transfer-assessment`
  trainable=false), variant assignments (`v0/v1` vs `t0/t1`).
- **Deliverable:** audit report listing each surface examined, the
  guard found (or gap), and a runnable probe for each claim (policy
  that attempts the leak; expected: loud rejection).
- **Acceptance:** every registry intervention is probed; any gap is
  demonstrated with a failing probe (not asserted); zero unexplained
  paths from held-out variants to training outcomes.
- **Reviewer instructions:** re-run two probes of your choice;
  attempt one leak of your own design against the guards.
- **Timebox:** ~half day.

## B4 — Intervention evaluation: is the diagnosis claim decidable?

- **Goal:** the Phase 3 grid found targeted-repair/diagnosis effects
  undecidable at n=3 seeds (direction flips by seed). Design and run a
  misconception-focused experiment (misconceptionProne-only profile,
  seeded misconception subsets, ≥20 seeds, assumption sets
  base/strong/none) that either detects the effect or bounds it.
- **Inputs:** `npm run benchmark:interventions` machinery;
  `ASSUMPTION_SETS`; intervention policies exp-interv-switch-on-fail /
  exp-interv-adaptive vs exp-interv-fixed-retrieval.
- **Deliverable:** results artifact + note with per-seed table,
  pre-registered primary contrast (e.g. switch-on-fail vs fixed-
  retrieval mastered/hr on misconception items), and an explicit
  "decidable / still undecidable at this scale" verdict.
- **Acceptance:** ≥20 seeds per cell; seed-level data published (not
  only medians); assumption labels exact; negative result acceptable
  if the design was powered for the stated contrast.
- **Reviewer instructions:** recompute the primary contrast from the
  seed table; verify seed count and assumption digests in run meta.
- **Timebox:** 1 day (runs are minutes; analysis is the work).

## B5 — Evidence verification pass (registry strengthening)

- **Goal:** re-verify entries in `research/EVIDENCE-REGISTRY.json`
  marked partial or lacking extracted effect sizes: confirm DOI/URL,
  extract the headline effect with its comparison condition named, or
  record "not extractable" with the reason.
- **Inputs:** registry `verification` fields; publisher/PubMed
  records (public sources only).
- **Deliverable:** registry patch proposal (per-entry diffs) +
  verification notes crediting the contributor by name.
- **Acceptance:** every claim traces to a resolvable DOI/URL; effect
  sizes quote the comparison condition; entries that cannot be
  verified are flagged for removal rather than silently kept.
- **Reviewer instructions:** spot-check 3 DOIs independently; confirm
  no effect size appears without its comparison condition.
- **Timebox:** ~half day per 2 entries.

## B6 — Independent transfer assessment design for a real pack

- **Goal:** design a held-out transfer assessment set for one real
  pack (novel-variant items + compositional/transfer tasks), with a
  disjointness proof vs the training pool and a blind-scoring rubric
  — the assessment side the human protocol (HUMAN-STUDY-PROTOCOL.md)
  requires.
- **Inputs:** a pack export; T1 audit method; benchmark variant
  discipline (`trainedVariants` vs `transferVariants`).
- **Deliverable:** item manifest (ids + prompt-text hashes, training/
  assessment partition proof), task specifications, scoring rubric
  with 3 worked examples, rater instructions.
- **Acceptance:** zero shared item ids and zero near-duplicate prompts
  across partitions (method + thresholds stated pre-hoc); rubric
  yields κ ≥ 0.7 on a 20-item double-scored pilot by the contributor
  + one reviewer; items are genuinely novel combinations, not
  paraphrase stubs.
- **Reviewer instructions:** re-run the disjointness check; blind-
  score 5 items with the rubric and compare with the author's scores.
- **Timebox:** 1–2 days.

## Coordination notes

- Maintainers register accepted results as `ExperimentRecord`s
  (design `simulation`, evidence level `simulation`) or registry
  updates; contributors do not edit `packages/learning-science`.
- B2/B4 findings that contradict published benchmark conclusions are
  welcome and expected to be submitted as-is; the pre-registration-lite
  rule protects contributors from post-hoc metric switching by anyone.
- All numeric claims in submissions must name seeds, sizes, and the
  exact command — "ran it and it looked fine" is not evidence
  (inherited general rule).

## Coordination with the architecture branch registry (Phase 4 update)

PR #3 has since added an operational task system
(`packages/language-intelligence/src/assignments.ts`:
`OperationalTask` / `TaskPlan` / `generateOperationalTasks`, kinds
including `research`, `assessment-design`, `engineering-validation`;
task records in `languages/task-contracts.json` with
id/programId/kind/objective/dependencies/capabilities/inputs).
Benchmark assignments B1–B6 map onto it without a second protocol:

| Assignment | OperationalTask kind (suggested) | Registration artifact on acceptance |
| --- | --- | --- |
| B1 counterexample reproduction | research | ExperimentRecord (simulation) via EXP-BENCH-* pattern |
| B2 alternative dynamics | research | TheoryRecord-adjacent note + artifact |
| B3 leakage audit | assessment-design / engineering-validation | audit report + probes |
| B4 intervention evaluation | research | ExperimentRecord (simulation) |
| B5 evidence verification | research | EVIDENCE-REGISTRY.json update |
| B6 transfer assessment design | assessment-design | item manifest + audit (04-assessments pattern) |

Maintainers create the OperationalTask records; contributors claim
against B1–B6 text as written here (scope/acceptance unchanged). Agent
variants AGT-1–AGT-3 live in `research/RESEARCH-AGENT-ASSIGNMENTS.md`.
