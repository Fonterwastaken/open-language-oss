# Task quality audit — 45 operational assignments

Audit: `TASK-AUDIT-001` · task plan `TASKPLAN-001` · date 2026-12-27 · deterministic audit: `node scripts/audit-tasks.mjs --check`

## Result

| Measure | Count |
| --- | ---: |
| Tasks audited | 45 |
| Ready and passing all eight criteria | 27 |
| Ready for external contributor | 27 |
| Blocked (left blocked; fails dependency criterion by design) | 18 |
| Recommended initial assignments | 10 |
| Software engineer / linguistic / scientific / reviewer | 5 / 10 / 14 / 16 |

The 27 ready tasks pass all eight checks. The 18
blocked tasks are **not** quality-pass: their dependency/blocker criterion is
false because the dependency is genuinely unanswered. They remain blocked and
are not launch assignments. No blocked task was promoted to inflate a count.

The audit is a metadata and repository-file check, not a judgement that a
linguistic claim is true. A ready task can still end in a documented
"not answered" or rejection result.

## Criteria applied

Every task was checked for:

1. **Real problem** — a matching research requirement, program assignment,
   recorded corpus mismatch or expansion candidate batch exists.
2. **Inputs available** — every local input path exists; external URLs are
   HTTPS and are not silently substituted.
3. **Dependencies satisfied** — all dependencies are complete and `blockedBy`
   is empty. A blocked task deliberately fails this criterion.
4. **Bounded deliverable** — an expected output and at least two substantive
   acceptance criteria.
5. **Inspectable criteria** — criteria begin with an observable object, not
   "improve" or "TODO".
6. **Explicit licensing** — a licence and provenance requirement are stated.
7. **Executable verification** — a real command or test procedure is named and
   the referenced script exists.
8. **Meaningful value** — a concrete program or repository decision is
   unblocked; no dashboard/leaderboard filler.

Legend for the check column: problem, inputs, dependencies satisfied, bounded,
inspectable, licence, verification, value. A `✗` in the dependency column on a
blocked row is the expected honest result, not a hidden failure.

## Full inventory

| Task | Role | Priority | Status | Checks | Problem evidence |
| --- | --- | --- | --- | --- | --- |
| `TASK-RES-ES-01` | Scientific | P0 | ready | ✓✓✓✓✓✓✓✓ | research requirement RES-ES-01 |
| `TASK-RES-ZH-01` | Linguistic | P1 | ready | ✓✓✓✓✓✓✓✓ | research requirement RES-ZH-01 |
| `TASK-RES-ZH-02` | Software | P1 | ready | ✓✓✓✓✓✓✓✓ | research requirement RES-ZH-02 |
| `TASK-RES-AR-02` | Software | P1 | ready | ✓✓✓✓✓✓✓✓ | research requirement RES-AR-02 |
| `TASK-RES-JA-01` | Linguistic | P1 | ready | ✓✓✓✓✓✓✓✓ | research requirement RES-JA-01 |
| `TASK-RES-KO-01` | Linguistic | P1 | ready | ✓✓✓✓✓✓✓✓ | research requirement RES-KO-01 |
| `TASK-RES-PL-01` | Linguistic | P1 | ready | ✓✓✓✓✓✓✓✓ | research requirement RES-PL-01 |
| `TASK-RES-JA-02` | Scientific | P1 | ready | ✓✓✓✓✓✓✓✓ | research requirement RES-JA-02 |
| `TASK-RES-KO-02` | Scientific | P1 | ready | ✓✓✓✓✓✓✓✓ | research requirement RES-KO-02 |
| `TASK-RES-PL-02` | Software | P1 | ready | ✓✓✓✓✓✓✓✓ | research requirement RES-PL-02 |
| `TASK-CORPUS-ES-RECONCILE` | Scientific | P1 | ready | ✓✓✓✓✓✓✓✓ | 2 recorded graph/lemma mismatches |
| `TASK-ASSIGN-ZH-01` | Scientific | P1 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-ZH-01 |
| `TASK-EXP-ES-COLLOCATION` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 3 collocation candidate(s) in EXPBATCH-ES-001 |
| `TASK-EXP-ES-CONCEPT` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 5 concept candidate(s) in EXPBATCH-ES-001 |
| `TASK-EXP-ES-LANGUAGE-SPECIFIC-CONCEPT` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 1 language-specific-concept candidate(s) in EXPBATCH-ES-001 |
| `TASK-EXP-ES-PARTIAL-EQUIVALENCE` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 1 partial-equivalence candidate(s) in EXPBATCH-ES-001 |
| `TASK-EXP-ES-PROVENANCE` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 5 provenance candidate(s) in EXPBATCH-ES-001 |
| `TASK-EXP-ES-REGISTER` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 1 register candidate(s) in EXPBATCH-ES-001 |
| `TASK-EXP-ES-SENSE` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 1 sense candidate(s) in EXPBATCH-ES-001 |
| `TASK-EXP-ES-SLOT-CONSTRAINT` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 2 slot-constraint candidate(s) in EXPBATCH-ES-001 |
| `TASK-EXP-ZH-COLLOCATION` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 3 collocation candidate(s) in EXPBATCH-ZH-001 |
| `TASK-EXP-ZH-CONCEPT` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 3 concept candidate(s) in EXPBATCH-ZH-001 |
| `TASK-EXP-ZH-LANGUAGE-SPECIFIC-CONCEPT` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 1 language-specific-concept candidate(s) in EXPBATCH-ZH-001 |
| `TASK-EXP-ZH-MORPHOLOGY` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 2 morphology candidate(s) in EXPBATCH-ZH-001 |
| `TASK-EXP-ZH-POLYSEMY` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 1 polysemy candidate(s) in EXPBATCH-ZH-001 |
| `TASK-EXP-ZH-PROVENANCE` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 5 provenance candidate(s) in EXPBATCH-ZH-001 |
| `TASK-EXP-ZH-REGISTER` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 2 register candidate(s) in EXPBATCH-ZH-001 |
| `TASK-EXP-ZH-SLOT-CONSTRAINT` | Reviewer | P1 | ready | ✓✓✓✓✓✓✓✓ | 2 slot-constraint candidate(s) in EXPBATCH-ZH-001 |
| `TASK-ASSIGN-ES-01` | Linguistic | P1 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-ES-01 |
| `TASK-ASSIGN-ZH-02` | Scientific | P2 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-ZH-02 |
| `TASK-ASSIGN-AR-01` | Scientific | P2 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-AR-01 |
| `TASK-ASSIGN-JA-01` | Linguistic | P2 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-JA-01 |
| `TASK-ASSIGN-KO-01` | Linguistic | P2 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-KO-01 |
| `TASK-ASSIGN-PL-01` | Linguistic | P2 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-PL-01 |
| `TASK-ASSIGN-ZH-03` | Linguistic | P2 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-ZH-03 |
| `TASK-ASSIGN-AR-02` | Software | P2 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-AR-02 |
| `TASK-ASSIGN-ES-02` | Scientific | P2 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-ES-02 |
| `TASK-ASSIGN-PL-02` | Software | P2 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-PL-02 |
| `TASK-ASSIGN-ES-03` | Scientific | P2 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-ES-03 |
| `TASK-RES-AR-01` | Scientific | P2 | blocked | ✓✓✗✓✓✓✓✓ | research requirement RES-AR-01 |
| `TASK-RES-ES-02` | Scientific | P2 | blocked | ✓✓✗✓✓✓✓✓ | research requirement RES-ES-02 |
| `TASK-RES-ZH-03` | Scientific | P2 | blocked | ✓✓✗✓✓✓✓✓ | research requirement RES-ZH-03 |
| `TASK-ASSIGN-KO-02` | Scientific | P2 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-KO-02 |
| `TASK-ASSIGN-JA-02` | Linguistic | P2 | blocked | ✓✓✗✓✓✓✓✓ | program assignment ASSIGN-JA-02 |
| `TASK-RES-ES-03` | Scientific | P2 | blocked | ✓✓✗✓✓✓✓✓ | research requirement RES-ES-03 |

## Ten recommended launch assignments

| # | Task | Role | Why it is a good first assignment |
| ---: | --- | --- | --- |
| 1 | `TASK-RES-ES-01` | Scientific | Answers the Spanish scope question that blocks the first cross-language assignments. |
| 2 | `TASK-RES-ZH-01` | Linguistic | Bounded Mandarin character/tone/construction scoping for the primary demo path. |
| 3 | `TASK-RES-ZH-02` | Software | Measurable segmentation/tone-sandhi methods with a reproducible comparison artifact. |
| 4 | `TASK-RES-AR-02` | Software | RTL/bidi/tokenization fixture exposes concrete engineering failures without requiring a variety decision. |
| 5 | `TASK-CORPUS-ES-RECONCILE` | Scientific | A genuine, reproducible corpus/graph mismatch with a checkable reconciliation deliverable. |
| 6 | `TASK-EXP-ES-PARTIAL-EQUIVALENCE` | Linguistic | One hypothesis mapping; small enough for a first independent linguistic review. |
| 7 | `TASK-EXP-ZH-MORPHOLOGY` | Linguistic | Two phrase-structure candidates with an explicit, bounded accept/reject format. |
| 8 | `TASK-EXP-ZH-POLYSEMY` | Linguistic | A single polysemy decision with contrast evidence requirements. |
| 9 | `TASK-EXP-ES-PROVENANCE` | Reviewer | Five hypothesis mappings teach the review workflow without auto-changing confidence. |
| 10 | `TASK-EXP-ES-COLLOCATION` | Reviewer | Frequency-evidence review; the correct outcome may be “leave unknown”, which tests honest rejection. |

Full briefs, inputs, acceptance criteria and verification commands:
[PHASE4-TEN-ASSIGNMENTS.md](PHASE4-TEN-ASSIGNMENTS.md).

## Limitations

- The audit is deterministic against task metadata and repository files; it cannot judge whether a linguistic claim is true.
- A blocked task fails the dependencies-satisfied criterion by design; it is not a failure to be fixed by changing its status.
- Recommended means suitable for a first external contributor, not guaranteed to be completed successfully.
- No task was promoted to ready in order to increase counts.

## Reproduce

```sh
npm run tasks:audit          # write languages/task-audit.json
npm run tasks:audit:check    # fail if stale or fewer than 10 ready-for-external tasks
```
