# ADR 0003 — Synthetic/rights-cleared corpus fixtures first; frequency is not difficulty

Status: accepted (2026-12-27)

## Context

The mission requires reproducible corpus analytics, but the repository does not
contain a rights-cleared corpus with a defensible sample, normalization and
provenance. Importing an arbitrary web corpus would create licensing and
privacy risk. Reporting invented “real” frequencies would violate the evidence
rules.

## Decision

Ship only explicitly synthetic corpus fixtures with metadata covering corpus ID,
version, sample size/unit, sampling method, normalization, licence, rights,
limitations and biases. Compute per-million values from counts and reject
arithmetic inconsistency. Mark synthetic evidence `internal-only`; block
publication when rights are pending. Never convert frequency into difficulty.
No external identifier or corpus count is called verified without evidence.

## Consequences

- The code and contracts can be reviewed and tested now.
- No claim of population coverage or real-world frequency is possible.
- The fixtures have a disclosed circular bias (they were authored around the
  same constructions).
- Real corpus adoption requires a separate rights, sampling and review process.

## Rejected alternatives

- Scrape a corpus without rights: unacceptable.
- Use plausible-looking real numbers without provenance: fabricated evidence.
- Treat frequency rank as curriculum order: unsupported and contradicts the
  competence/evidence model.
