# ADR 0001 — Keep Language, Competency and Knowledge graphs separate

Status: accepted (2026-12-27)

## Context

A language graph, a competency model and a learner model answer different
questions. Combining them makes it easy to treat a lexical item as a learning
objective, a content count as mastery, or a corpus frequency as difficulty.
Phase 1 already separates scientific evidence from pack content.

## Decision

Use three explicit graph/evidence objects:

- `LanguageGraph`: concepts, units, senses, constructions and mappings;
- `CompetencyGraph`: observable capabilities, prerequisites and evidence
  requirements;
- `LearnerModels` (Knowledge Model): per-learner evidence, uncertainty and
  contexts.

The Acquisition Model remains in `packages/learning-science` and is reused, not
forked. Cross-links use IDs (`linguisticNodeIds`, `competencyIds`,
`CompetencyMapping`) rather than embedding one object in another.

## Consequences

- More references and validators, but each object can be reviewed by the right
  discipline.
- A construction can exist without a competency; that is a recorded gap, not an
  error to hide.
- A competency can exist without a construction mapping; likewise a gap.
- A learner can have evidence for a competency that no current content teaches;
  the planner must expose that mismatch.

## Rejected alternatives

- One “knowledge graph” containing everything: conflates linguistic truth,
  pedagogy and learner evidence.
- English synset IDs as the primary key: imposes a pivot and hides
  language-specific concepts.
- Coverage counts as mastery: unsupported and explicitly prohibited.
