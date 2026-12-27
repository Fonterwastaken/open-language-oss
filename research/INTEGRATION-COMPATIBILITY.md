# Integration compatibility report — benchmark (PR #2) × Language Intelligence (PR #3)

Scope: how the independent benchmark (this PR, stacked on PR #1) meets the
architecture branch's scientific/linguistic contracts (PR #3,
`arena/92a4a908-open-language-oss` → main, head inspected read-only at
`8498add`). Goal: no duplicate scientific abstractions, clean integration
into the canonical monorepo, drift validation intact.

## Tree relationship (verified, not assumed)

- PR #3's base for shared territory is **identical** to PR #1's tip
  (`eef67dd`): `packages/learning-runtime`, `packages/language-ir`, and
  `research/` trees are byte-identical between the two heads (verified by
  diff/hash). PR #3 diverged only by *adding* its own surface
  (`packages/learning-science`, `packages/language-intelligence`,
  `packages/content-factory`, apps, docs, languages/).
- The anti-starvation `rankCandidates` line is **byte-identical** in PR #1
  (`eef67dd`) and PR #3 — same fix, no divergence to reconcile.
- PR #2 (benchmark) adds only `research/benchmark/*`, new `research/*.md`
  (no name collisions with PR #3's `research/*` additions), new
  `tests/benchmark*.test.mjs` (PR #3 adds `tests/language-intelligence*`,
  `tests/learning-science*`, updates `tests/sync.test.mjs`), and
  `benchmark:*` scripts in `package.json`.
- Expected integration friction: `package.json` (both add scripts —
  trivial, additive regions), root `README.md`/`ci.yml` (PR #3 only; PR #2
  does not touch them). No `packages/**` files are added by PR #2, so the
  sync contract and drift guard are unaffected by the benchmark — and the
  guard is **not** bypassed anywhere in this PR.

## Contract map

### Competency representation — fixture ↔ `CompetencyNode`

PR #3 `packages/language-intelligence/src/competency.ts`:
`CompetencyNode {id, modality, prerequisites, linguisticNodeIds,
evidenceRequirements, ...}` with modalities `recognition | comprehension |
recall | production | listening | reading | speaking | writing |
pragmatics | composition | transfer | retention`.

Benchmark fixture competencies are a deliberate minimal projection
(`id, prereqs, modality ∈ {recall, production, recognition,
pronunciation}, weight, cluster`). Crosswalk:

| Benchmark | PR #3 modality | Notes |
| --- | --- | --- |
| recognition | recognition | choice items both sides |
| recall | recall / comprehension | benchmark cross-mode probes separate the two (P1.1) |
| production | production / speaking / writing | benchmark collapses productive modes |
| pronunciation | speaking | adapter maps to production `Pack` modality (documented finding) |
| *(delayed probes)* | retention | **semantic difference:** retention is a *measured outcome* in the benchmark, a trainable-looking modality in the graph. Benchmark treats it as outcome-only — flagged so integrators don't schedule "retention exercises" expecting the construct to exist |
| *(transfer probes)* | transfer / composition | same caution: measured outcomes in benchmark |

No duplication: the benchmark does not define a rival CompetencyGraph; its
fixture is a generator for evaluation instances. When both PRs land, a
future adapter can generate fixtures *from* a real `CompetencyGraph`
(prereqs + modalities) — the fixture fields already align (`prerequisites`
→ `prereqs`, `evidenceRequirements` → probe definitions).

### Language Graph — no overlap, by design

PR #3 `LanguageGraph` (concepts/units/senses/constructions, ADR 0001) is
linguistic structure. The benchmark fixture has no linguistic nodes;
`cluster` is an interference proxy, not a language graph. ADR 0001's
separation (Language ≠ Competency ≠ Learner graphs; "coverage counts as
mastery: explicitly prohibited") is exactly the benchmark's P0.3 funnel
discipline. **Aligned; nothing to merge.**

### Learner models / Personal Knowledge Graph

PR #3 `LearnerModels {GoalModel, KnowledgeModel, LearningModel,
ContextModel}` (`personalization.ts`) vs benchmark: true learner state
(ground truth, never policy-visible) ≈ KnowledgeModel's *evidence* side;
shared estimator ≈ its posterior side. The benchmark keeps them
structurally separate for measurement integrity; any future coupling must
preserve that separation (a PKG-backed estimator is fine — a PKG-backed
*oracle* would invalidate calibration metrics). Goal models
(`everyday | conversation | reading | travel` in `TeachingObjective`)
map to benchmark goal-weights: conversation→production-weighted,
reading→recognition/recall-weighted, everyday→balanced (see P0.2 policies).

### Evidence registries — crosswalk, no fork

- Benchmark `EVIDENCE-REGISTRY.json`: DOI-level literature records
  (population, effect sizes, limitations, hypotheses) for scheduling
  design. PR #3 `TheoryRecord` + `claims.ts` (`EvidenceLevel`:
  none/theory/simulation/observational/causal-human; `Claim` strength
  caps) is the claim-governance layer.
- These are complementary layers (evidence *records* vs claim
  *governance*), not duplicates. Benchmark entries now carry an
  `evidenceLevel` mapped conservatively to PR #3's enum (meta-analyses of
  experiments → `causal-human`; frameworks/reviews → `theory`;
  descriptive replications → `observational`; the benchmark's own
  findings → `simulation`). Future registration of benchmark *findings*
  as `Claim`s/`ExperimentRecord`s (design `simulation`,
  `contaminationControls.assessmentLeakage: true` — see leakage guard)
  belongs to the integrator/architecture track; this PR does not edit
  PR #3's package.

### Experiments registry ↔ benchmark runs

PR #3 `ExperimentRecord` (preregistration, contamination controls,
`permittedClaims()`) vs benchmark artifacts: a compare run maps cleanly
(design=`simulation`, `results.resultFile`=`reference-*.json`,
interventionVersions=policy versions, outcomes=funnel stages). The
benchmark already emits machine-readable records with config/seeds/
hashes; registering reference runs in their registry is a post-merge
coordination step (suggested first entries: starvation reproduction,
residual ladder, counterfactual grid — all `simulation` level,
`causalClaim: false`).

### Teaching contracts ↔ benchmark policies

PR #3 `teaching.ts`: `TeachingCandidate.expectedDurableGain/minutes` scored
as a durable lower bound with uncertainty penalty; `BaselinePolicy` ∈
{random, round-robin, greedy-immediate, greedy-durable-lcb};
`deploymentGate` refuses adaptation without causal evidence.

Benchmark equivalents: `random-eligible`≈random; `sequential`≈round-robin
(insertion-ordered, not identical); `expected-gain`≈greedy-durable-lcb
with failure-damping instead of an explicit uncertainty term;
greedy-immediate had **no** benchmark analogue (added in phase 3 as
`exp-greedy-immediate` so the production-relevant baseline is measured,
not assumed). The benchmark measures *realized* durable gain in
simulation where PR #3 scores *expected* gain analytically — same
objective, complementary layers. `deploymentGate` ↔ phase-3 regression
contract tiers (P0.5): both refuse to promote simulation winners without
human evidence; tier names are aligned in the contract doc.

### Interventions ↔ `ActivityFormat`

PR #3 `ActivityFormat` (misconceptions.ts): recognition, cued-recall,
free-production, timed-production, contrast-discrimination,
metalinguistic-reflection. Phase-3 benchmark interventions
(`research/benchmark/interventions.mjs`) adopt compatible ids and add
benchmark-native ones (comprehensible-input, explicit-explanation,
guided-discovery, independent-production, error-diagnosis,
targeted-repair, conversation, transfer-assessment, delayed-retrieval).
Mapping and gaps (timed-production/automaticity is only partially
representable without latency modeling) are documented in
`interventions.mjs` and ASSESSMENT-INTEGRITY notes. No rival taxonomy is
introduced: where meanings coincide, ids coincide.

### Simulation (PR #3) vs benchmark simulator

`learning-science/simulation.ts` simulates *diagnostic activity selection*
under misconception uncertainty (information gain). The benchmark
simulates *learning dynamics under scheduling policies*. Different
questions, same disclaimer discipline ("simulation is never evidence
about human learning" — verbatim-compatible). No code sharing attempted;
cross-referencing suffices.

### `science-data` package

Listed in PR #3's known packages but has no directory in PR #3's tree
(planned). If the benchmark later migrates `research/benchmark/` →
`packages/science-data/`, the adapter contract (dist imports) and tests
move mechanically; until the architecture track establishes that home,
the benchmark stays in `research/` (zero collision with PR #3's tree).

## Integration sequencing notes for the integrator

1. Merge order PR #1 / PR #3 is flexible (shared base identical in
   `packages/`, `research/` shared files); PR #2 then merges on top of
   PR #1 (retarget to main once PR #1 lands).
2. Only expected textual conflict: `package.json` scripts block
   (additive: `benchmark:*` from PR #2, `science:*`/`language:*`/`lab:*`
   from PR #3). Keep both.
3. The identical `rankCandidates` line in PR #1 and PR #3 merges cleanly;
   the drift guard will still fail until Core receives the fix — that is
   the production track's sync decision, unchanged by any of these PRs.
4. Suggested STATUS/ROADMAP lines for the integrator (this PR deliberately
   does not edit root `ROADMAP.md`/`STATUS.md`, owned by PR #3, to avoid
   duplicate/conflicting status sources):
   - STATUS: "Independent benchmark (PR #2): reproduced acquisition
     starvation, verified fix `eef67dd`, characterized residual slow-
     learner starvation (F1–F8), production-faithful adapter + regression
     contract in place; simulation evidence only."
   - ROADMAP (causal-evaluation domain): "Benchmark v3: intervention-
     selection evaluation + production regression contract; human
     calibration pending pilot (HUMAN-RESEARCH-PROTOCOL)."

## Compatibility verdict

No duplicate scientific abstractions introduced by the benchmark:
evidence records (DOI level) vs claim governance (PR #3), fixture
generator vs CompetencyGraph (projection, not rival), funnel metrics vs
ADR-0001's coverage≠mastery rule (same discipline), simulator vs
diagnostic-selection simulation (distinct questions). Names/levels are
crosswalked above and, where cheap, aligned in code (evidenceLevel field,
intervention ids, goal names, policy analogues).
