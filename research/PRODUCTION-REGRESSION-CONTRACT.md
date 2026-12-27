# Production regression contract (P0.5)

A reproducible acceptance suite for future production scheduler
changes, built from this benchmark's measured counterexamples. It is
deliberately two-tiered:

- **BLOCKING** — deterministic software/behavioral invariants
  (completion under generous budgets, session invariants, no-stall
  guarantees, recovery after absence). A failure blocks merge. These
  assert *that the machinery works*, never *that humans learn better*.
- **CHARACTERIZATION** — pinned measurements of known defects or
  limits. Failure = spec-change alarm: production behavior changed
  (in either direction) and the benchmark findings docs must be
  updated in the same change. Characterization failures require human
  review of the new numbers, not automatic rejection.

Simulation outcomes never block on effectiveness grounds alone; that
requires human evidence (HUMAN-STUDY-PROTOCOL.md), consistent with the
architecture branch's deployment gate.

## How to run (exact commands)

```bash
# Single release-evaluation command (full acceptance bench, ~2 min):
npm run benchmark:release-eval

# Full contract suite only (~1 minute; R1 full-scale case dominates):
node --test tests/benchmark-regression-contract.test.mjs

# Single case by name pattern, e.g.:
node --test --test-name-pattern="R1" tests/benchmark-regression-contract.test.mjs

# Related suites that form the wider acceptance net:
node --test tests/benchmark-starvation.test.mjs          # pre/post-fix starvation guard
node --test tests/benchmark-counterexamples.test.mjs     # deadlock, chain, failure-loop mechanisms
node --test tests/benchmark-faithful.test.mjs            # adapter fidelity
node --test tests/benchmark-adversarial.test.mjs         # naive-metric traps
node --test tests/benchmark-assessment-integrity.test.mjs# leakage/inflation fixtures
node --test tests/benchmark-phase3.test.mjs              # intervention framework guards

# Manual reproduction of R1 at full scale (writes a content-addressed report):
npm run benchmark:learning -- --profile perfect --size 2287 --maxAttempts 5000
```

All cases are seed-pinned (curriculum seed 20261227, run seed 1) and
deterministic; no network or wall-clock dependence. The benchmark
never modifies production code; the faithful adapter imports the
built production scheduler read-only, so run `npm run build` first if
`packages/learning-runtime/dist` is stale.

## Case catalog

| Case | Tier | Config | Invariant / measured value |
| --- | --- | --- | --- |
| R1 | BLOCKING | faithful, perfect, 2,287 comps, 5,000 attempts | coverage = 1.000, stalls = 0, eligible-starved = 0 (pre-fix build: ~0.55) |
| R2 | CHARACTERIZATION | typical, 600 layered, 1,300 attempts | faithful coverage in [0.50, 0.80] (measured 0.643); baseline ≥ 0.99 |
| R3 | BLOCKING | faithful, perfect, 240, 45d | stalls = 0, rejectedEvents = 0, picks ≤ 60 × sessions |
| R5a | BLOCKING | typical, 240, 90d, both schedulers | coverage 1, review-starved = 0, ret@30d ≥ 0.6 |
| R5b | CHARACTERIZATION | rapidForgetting, 600, 2,600 attempts, both | review-starved rate > 0.5 for both (measured ~0.60–0.61); baseline coverage = 1 |
| R7 | BLOCKING | returning, 240, 120d (45d gap) | gap applied, coverage 1, ret@30d ≥ 0.4 (measured 0.587), mastered ≥ 150 (measured 193) |
| R10 | BLOCKING | all 18 profiles, 240, 90d, baseline | coverage ≥ 0.99 for every profile (measured 1.000 ×18) |
| R11 | BLOCKING | struggling + slowAcquisition, 600, 1,300 attempts, baseline | coverage ≥ 0.99 (measured 1.000) |
| R12 | BLOCKING | narrow chain-12 fixture (struggling, baseline) + null policy | baseline completes 300 attempts (no empty-frontier stall); null policy stops cleanly at 0 attempts |
| R13 | BLOCKING | goal-conversation, typical, 240, 45d | coverage ≥ 0.99 (acquisition floor holds; measured 1.000) |
| R14 | CHARACTERIZATION | struggling, 120, switching vs fixed (seed 1) | estimator loops collapse (0.003 vs 0.104) but true-state loops only modestly improve (0.086 vs 0.105) — pins the definitional gap; grid-wide true effect is negative (INTERVENTION-SWITCHING-ROBUSTNESS.md) |
| C1 (existing file) | BLOCKING | chain-12 custom fixture, struggling, faithful | session exclusion deadlocks loudly (stall at ≤40 attempts, stats.stalls=1); simplified adapter completes |
| C2 (existing file) | CHARACTERIZATION | chain vs wide, 600, struggling, 1,300 | chain faithful ≤ 0.25 (measured 0.040), wide − chain ≥ 0.2, baseline chain ≥ 0.95 |
| C3 (existing file) | CHARACTERIZATION | layered 600, struggling, 1,300 | faithful failure-loop rate ≥ 0.08 (measured 0.128) vs baseline ≤ 0.02 |

Interpretation notes for the production agent:

- R1 is the guard that the `eef67dd` anti-starvation fix stays fixed.
  If a future scheduler change reintroduces unbounded retention
  dominance, R1 fails first.
- R2/R5b/C2/C3 failures most likely mean *improvement* (the residual
  defect getting fixed). Treat them as "update FINDINGS-FOR-PRODUCTION
  F-items and this table", not as automatic rejection — but the update
  must ship with the change, with new measurements attached.
- R5b bounds what scheduling alone can promise: at 600 competencies
  for a rapid-forgetting learner, no tested policy maintains the set
  within budget. Any production claim beyond that needs human data.
- Short/long sessions are covered by R3 (60-pick session cap, zero
  rejected restore events at scale) and limiter profiles in R10
  (microDose 5 min/day, limitedTime 10 min/day both complete).
- Persistent misconceptions are covered in the intervention grid
  (misconceptionProne profile) and fixture A3/A6; the contract does
  not block on misconception outcomes because the repair-effect size
  is an open modeling assumption (see INTERVENTION-SELECTION.md).
