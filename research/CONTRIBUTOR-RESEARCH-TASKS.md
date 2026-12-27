# Contributor research tasks

Bounded, independently verifiable research assignments that translate the
scientific agenda into work the existing contributor pipeline can claim,
execute, and review. **Compatibility rule:** tasks run through the current
contributor infrastructure unchanged (claim → submit → two independent
reviews → staged acceptance; see `apps/contributor/` and
`docs/CONTRIBUTOR-QUICKSTART.md`). Research tasks add *evidence
requirements* to submissions; they do not change production
implementation, and no research task may modify the production scheduler,
curriculum, or benchmark code — findings are delivered as evidence
artifacts for maintainers to act on through normal development.

General rules for every task:

- **Pre-registration lite:** before claiming, the contributor restates the
  task's hypothesis/metric in the claim note. Post-hoc metric switching
  invalidates the submission.
- **Reproducibility:** every quantitative claim ships the exact command,
  config (seeds, sizes, days), and output artifact (JSON/log) needed to
  regenerate it. "Ran it and it looked fine" is not evidence.
- **Held-out integrity:** assessment/transfer items must remain disjoint
  from practice material. Any task touching items must prove disjointness,
  not assert it.
- **Reviewer independence:** reviewers re-run or independently recompute
  the headline numbers; they do not merely read the submission. Reviewer
  instructions below state exactly what to recompute.
- **Attribution:** evidence-registry updates credit contributors by name
  in the entry's verification note.

## Task templates

### T1 — Assessment-leakage audit

- **Goal:** prove (or refute) that assessment/transfer items are disjoint
  from practice items in a given pack/fixture.
- **Inputs:** pack or fixture export; benchmark variant assignments
  (`v0/v1` trained vs `t0/t1` held-out).
- **Deliverable:** machine-readable overlap report (item ids, prompt-text
  hashes, competency ids) + one-paragraph verdict.
- **Acceptance:** zero shared item ids AND zero near-duplicate prompts
  (normalized-text similarity above the stated threshold) between
  practice and assessment partitions; method script attached.
- **Reviewer instructions:** re-run the script on the same inputs; spot-
  check 5 flagged/non-flagged pairs manually; confirm thresholds were
  stated before running.

### T2 — Retrieval-diversity improvement

- **Goal:** raise the number of distinct prompt variants/contexts per
  competency lacking diversity (a prompt-memorization risk).
- **Inputs:** pack slice with variant counts per competency.
- **Deliverable:** added variants as a reviewable diff + diversity report
  (variants/competency before/after) + `validatePack` pass output.
- **Acceptance:** every touched competency reaches ≥3 distinct contexts;
  new variants differ in surface form (not paraphrase-stub identical);
  held-out assessment variants untouched (T1-style proof attached).
- **Reviewer instructions:** sample 5 new variants for genuine surface/
  context difference; verify assessment partition byte-identical.

### T3 — Competency coverage-gap detection

- **Goal:** list competencies that are eligible (prerequisites satisfied
  in the pack graph) yet unreachable by any exercise path, or covered by
  zero practice items.
- **Deliverable:** gap list with graph evidence (prereq chains) + the
  reachability method/script.
- **Acceptance:** every listed gap verified by an independent graph walk;
  false-positive check on a known-covered sample agrees 100%.
- **Reviewer instructions:** re-run the walk; verify 3 random gaps by
  hand-tracing prerequisites.

### T4 — Scheduler-failure reproduction

- **Goal:** reproduce a specified scheduler pathology (e.g., acquisition
  starvation, hint-dependence signature) under the benchmark and quantify
  it.
- **Inputs:** this benchmark (`npm run benchmark:learning` /
  `benchmark:compare` with stated flags).
- **Deliverable:** reference to the exact commands + output JSON +
  5-line interpretation naming the metric signature observed.
- **Acceptance:** numbers regenerate bit-identical metrics (modulo
  timestamps/wall-times) from the stated config; interpretation matches
  the metric definitions in METHODOLOGY.md.
- **Reviewer instructions:** re-run one configuration; confirm the
  claimed signature (e.g., coverage, burden, ECE) crosses the stated
  threshold.

### T5 — Pedagogical-hypothesis evaluation

- **Goal:** test one registry hypothesis (e.g., "blocked drilling lowers
  +7d retention vs spaced retrieval at equal attempts") on the benchmark.
- **Deliverable:** pre-stated hypothesis + configs for both arms +
  results JSON + verdict with distribution summaries (median, p10–p90),
  including null/negative outcomes.
- **Acceptance:** identical budgets/seeds/curriculum across arms; ≥3
  seeds; effect reported with uncertainty, not a single run; no metric
  cherry-picking (all headline metrics from METHODOLOGY.md reported).
- **Reviewer instructions:** verify budget equality in configs; recompute
  medians from the JSON; check the verdict follows from the distributions.

### T6 — Learner-model improvement

- **Goal:** propose a modeling change (e.g., power-law forgetting option,
  per-competency difficulty) with evidence it improves benchmark
  discrimination without breaking existing tests.
- **Deliverable:** patch against `research/benchmark/learner.mjs` on a
  branch + before/after sensitivity summary + `npm test` output.
- **Acceptance:** parameter remains OFF by default or is fully documented
  in LEARNER-MODEL.md; determinism tests still pass; at least one
  adversarial signature becomes *more* separable or a documented
  insensitivity is explained; no production files touched.
- **Reviewer instructions:** run the benchmark test files; verify the
  before/after comparison used identical configs except the model change.

### T7 — Evidence-registry review

- **Goal:** independently verify one registry entry against its primary
  source (citation, DOI, population, effect sizes, limitations).
- **Deliverable:** verification note (source pages/sections checked,
  discrepancies found) + corrected JSON entry if needed.
- **Acceptance:** every quantitative claim in the entry traced to a
  page/table/abstract; DOI resolves to the same work; population and
  comparison conditions match the source; disagreements flagged, not
  silently harmonized.
- **Reviewer instructions:** open the DOI independently; confirm the
  entry's effect sizes and population wording; sign the verification note.

## Reviewer quick-reference

For any research submission, verify in order: (1) config/seed equality
across compared arms; (2) headline numbers recomputed from attached
artifacts; (3) held-out disjointness where items are involved; (4)
verdict follows from distributions, including null results being
reported as such. A submission that fails (1) or (2) is rejected without
pedagogical debate.
