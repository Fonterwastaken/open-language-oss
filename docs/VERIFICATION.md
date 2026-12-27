# Verification and staged acceptance

Open Language separates three things that are often mixed together:

1. **deterministic checks** a script can decide;
2. **linguistic judgement** a qualified human must make;
3. **human evidence** from learners or participants.

A deterministic pass is not linguistic truth, pedagogical value or efficacy.
Implementation: `packages/language-intelligence/src/verification.ts`,
`scripts/factory-verify.mjs`, `languages/verification-report.json`.

## Levels

| Level | What it can establish | Who/what can establish it |
| --- | --- | --- |
| **L0 structural** | schema, IDs, references, duplicates, dependency correctness, provenance shape, licensing metadata, assessment leakage, unsupported claims, missing evidence, invalid transitions | deterministic scripts |
| **L1 linguistic** | reviewed forms, senses, constructions, pronunciation, source quality | named, qualified reviewer(s) with evidence |
| **L2 pedagogical** | objective/competency/assessment alignment; no leakage; task quality | pedagogical review, partly deterministic |
| **L3 independent assessment** | held-out performance under controlled conditions | assessment design and independent scoring |
| **L4 human learner** | causal or observational learning evidence | a registered human study |

Verification status values are explicit: `none`, `synthetic`, `candidate`,
`reviewed`, `independent`, `empirical`. `reviewed`/`independent`/`empirical` are
never inferred from a passing test.

## Current report

`node scripts/factory-verify.mjs --check` currently reports:

- 17 pass, 0 fail, 12 attention, 13 not-run;
- no deterministic failures;
- staged acceptance level **L0**;
- blockers: **no independent linguistic review**, **no human learner evidence**;
- linguistic review: absent; human evidence: absent.

This is the honest state of the OSS snapshot. Programs remain
`structural-only` or `unverified`.

## Deterministic checks

| Check | What it validates |
| --- | --- |
| `L0-PROGRAM-REGISTRY` | schema, IDs, duplicates, research/source/assignment shape, coverage evidence, limitations, provenance |
| `L0-GRAPH-*` | graph schema, IDs, references, mappings, construction slots, counterexamples, pronunciation |
| `L0-PACK-*` | pack schema, units, competencies, exercises, partitioning, cross-references, provenance |
| `L0-DEMO-*` | legacy demo pack shape (not a Program Pack) |
| `L1-PROVENANCE` | author/licence present; draft/synthetic review status surfaced |
| `L1-COVERAGE-*` | `covered` without evidence is an error |
| `L1-CORPUS` | licence, exact commit, limitations, no raw text |
| `L2-CLAIMS-*` | unsupported completion/efficacy claims; published without L4; synthetic artifacts marked published |
| `L2-TASKS` | every task has evidence and expected output; no filler |
| `L2-REVIEW-DECISIONS` | reviewer identity, independence, attribution, evidence |
| `L3-LEAKAGE` | assessment prompt/hint/explanation does not reveal its answer; assessment context is not reused by practice |
| `L3-HELD-OUT` | held-out items exist; missing per-competency coverage is attention, not a pass |

Referential and duplicate checks are reused from the existing validators rather
than reimplemented. Provenance/licensing checks reuse
`provenance-registry.json`; `npm run provenance` remains the release gate.

## Review decisions

A decision record includes:

```json
{
  "artifactId": "ARTIFACT-ES-RECONCILE-001",
  "decision": "accept | revise | reject | disagree",
  "reviewer": {"id": "reviewer-id", "role": "linguistic reviewer", "independent": true},
  "rationale": "What was checked and why.",
  "evidence": ["Checkable source or artifact hash"],
  "attribution": "How to credit the reviewer"
}
```

`validateReviewDecisions()` rejects:

- missing reviewer ID/role or anonymous reviews;
- missing independence flag;
- missing rationale, evidence or attribution;
- multiple acceptances by one reviewer;
- acceptance by a non-independent reviewer.

`disagree` is preserved, not converted into consensus. Disagreement or
uncertainty keeps the report quarantined and is escalated to a human
adjudicator when a linguistic, cultural or learner-facing claim is affected.
Attribution is retained with the decision.

“Two independent reviews” means two distinct review identities. Distinct
accounts are not proof of distinct humans or models; that is a pilot limitation,
not a guarantee.

## Staged acceptance

The worker advances a report to `review`, then `accepted` only after two
independent agreeing reviews. `accepted` means **staged report**, not published
curriculum. A report can be:

- **rejected** — with reasons and preserved attribution;
- **revised** — resubmitted for the same task revision;
- **quarantined** — uncertain/disagreement or unresolved provenance;
- **staged** — accepted internally, with no production write.

The CLI and MCP never publish or deploy.

## What automation must not do

- Upgrade L1 because L0 passed.
- Treat agent agreement as independent verification.
- Convert a synthetic fixture into empirical evidence.
- Mark a course “complete” or “effective” from coverage counts.
- Hide a failed check, a negative result or a disagreement.
- Use ASR as a pronunciation grade.
- Promote a learner on one response.

## Commands

```sh
npm run language:verify
npm run provenance
npm run provenance:release
npm run tasks:check
npm test
```

`language:verify` fails if the committed report is stale or if any deterministic
check fails. It never fails merely because L1–L4 are absent; it reports them as
not-run and keeps the staged level at L0.

## Related documents

- [LINGUISTIC-QA.md](LINGUISTIC-QA.md) — linguistic QA checklist.
- [SCIENCE-GOVERNANCE.md](SCIENCE-GOVERNANCE.md) — scientific evidence rules.
- [MCP-ONBOARDING.md](MCP-ONBOARDING.md) — validate/review/submit workflow.
- [CORPUS-INTELLIGENCE.md](CORPUS-INTELLIGENCE.md) — corpus evidence and rights.
- [LANGUAGE-PROGRAMS.md](LANGUAGE-PROGRAMS.md) — program verification fields.
