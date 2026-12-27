# Scientific limitations and evidence boundary

This release contains deterministic software checks, simulations, synthetic
fixtures, and local protocol probes. It does **not** contain causal human
learning evidence, independent linguistic sign-off, calibrated pronunciation
assessment, or proof of educational superiority.

## Evidence levels

| Level | What is present | What it can support | What it cannot support |
| --- | --- | --- | --- |
| L0 deterministic | Type checks, schemas, unit/integration tests, reproducible validators | Software invariants and structural consistency | Linguistic truth, course quality, learner efficacy |
| Simulation | Seed-pinned scheduler/benchmark runs and counterexamples | Characterization of the exact simulated policy and known failure modes | Actual human outcomes or causal claims |
| Observational | No current production telemetry accepted as release evidence | Hypothesis generation if separately authorized | Causal effectiveness |
| L1 linguistic | Structural fixtures and documented draft material; independent review not run | Questions for a qualified reviewer | Independent linguistic validation |
| L2 pedagogical | Design rationale and synthetic demonstrations | Design review input | Proven teaching method or learning gain |
| L3 independent assessment | Held-out fixture contracts and assessment-isolation tests | Structural leakage checks | Independent human assessment of learners |
| L4 human evidence | Planned protocols only; no completed human study in this repository | Future research planning | Efficacy, mastery, or superiority claims |

The current local language verification reports deterministic passes with
attention and not-run items; attention is not a hidden pass. See
`languages/verification-report.json` and [VERIFICATION.md](VERIFICATION.md).

## Preserved negative and contradictory results

The following are **historical simulation findings**, not current human
evidence and not a reason to deploy an aggressive policy:

- In the intervention-switching robustness analysis, estimator-defined loops
  decreased from `0.049` to `0.006`, while true-state simulated loops increased
  from `0.050` to `0.078`. True-state outcomes worsened in `62/64` cells, with
  no consistent mastered-per-hour advantage and substantial degradation from
  expensive switching. See
  `research/INTERVENTION-SWITCHING-ROBUSTNESS.md`.
- The faithful `slowAcquisition` seed 2 run stopped `policy-exhausted` with
  coverage `0.108333`, acquired/hour `62.307692`, and mastered/hour `0`; the
  corresponding baseline had coverage `1`, acquired/hour `6.311111`, and
  mastered/hour `1.866667`. These results remain in
  `research/reports/compare-a9a7e14cd7c1.json` and the findings documents.
- The release evaluation distinguishes deterministic blocking invariants from
  characterization-tier residuals. A passing `benchmark:release-eval` does not
  erase the residual starvation, chain-frontier, or switching limitations.

Accordingly, aggressive intervention switching is **not enabled** from the
superseded estimator-defined result. Any future production policy change needs
scheduler-owner review, identical-condition evaluation, coverage/competence
funnels, chain-like cases, and appropriate human validation.

## Audio and assessment integrity

- Synthetic preview audio can demonstrate practice/playback only.
- Unreviewed pronunciation audio remains an attempt or practice exposure; it
  cannot create unsupported mastery credit, but learners can continue ordinary
  practice and navigation.
- Authenticated human review requires server-created attestations bound to the
  learner, event, reviewer, time, and decision. Learners cannot self-review;
  forged ordinary-push review fields are rejected; validated reviews survive
  replay, restore, backup, and cloud normalization.
- Automated exposure/practice records are not independent recall, delayed
  retention, transfer, or human assessment.

## Provenance and privacy limits

The provenance gates clear only the registered public contents. They do not
clear the inaccessible private curriculum, private task inventory, audio, or
learner data. The draft mobile payload is quarantined and excluded; see
[MOBILE-EXCLUSION.md](MOBILE-EXCLUSION.md). No private material, credentials,
or external participation is published or inferred.

## Reproduction

```sh
npm test
npm run benchmark:release-eval
npm run science:check
npm run language:verify
npm run provenance:release
```

Simulation artifacts and their assumptions must be read together. Do not quote
a single coverage or mastered-per-hour number as evidence of learning efficacy.
