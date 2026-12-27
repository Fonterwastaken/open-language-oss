# Negative-result publication procedure

Committed in the protocol (HUMAN-STUDY-PROTOCOL.md) and consent
materials: results are published within 12 months of Phase 2
completion **regardless of direction**. Procedure:

## Triggers (any of these counts as a reportable result)

- Confirmatory primary CI includes 0 or favors control arm.
- Pilot go/no-go criteria fail (infeasible as designed).
- Benchmark-predicted mechanism (bounded quota) shows no telemetry
  signature in humans (manipulation works, outcome doesn't move).
- Calibration refit contradicts simulation orderings.

## Steps

1. **Within 30 days of primary lock:** write the results summary from
   the locked analysis outputs (no re-analysis to "find" significance;
   exploratory cuts labeled exploratory, multiplicity noted).
2. **Within 90 days:** submit as (in order of preference) registered
   report track, journal article, or preprint + journal submission.
   Null-result venues are acceptable; file-drawer is not.
3. **Same release:** de-identified dataset (small-cell suppressed),
   analysis code + hashes, item-bank manifest + disjointness audit,
   deviation log, and the benchmark-simulation counterpart artifacts
   (so readers can see prediction vs outcome side by side).
4. **Benchmark-side update:** file findings addendum in
   `research/FINDINGS-FOR-PRODUCTION.md` (dated, preserving the
   simulation-era claim) and update contract characterization bands
   if human evidence supersedes simulation expectations. Simulation
   artifacts themselves are never edited retroactively.
5. **Participant communication:** debrief email to participants with
   plain-language summary + publication link, regardless of outcome.

## Anti-spin rules

- Abstract states direction and interval honestly (no "trend toward").
- Feasibility success cannot be substituted for an efficacy null.
- Subgroup/exploratory signals labeled hypothesis-generating only.
- If the quota arm is *worse*, that is the headline result, reported
  with the same prominence a positive result would receive.
