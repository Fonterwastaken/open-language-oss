# Open Language Lab — public research contract

The Lab is a read-only public interface for inspecting the research program. It
is separate from the learner app and must never expose learner records, private
contributor identities or unreviewed production data.

## Data contract

`LabSnapshot` (`packages/language-intelligence/src/lab.ts`):

```json
{
  "schemaVersion": 1,
  "dataVersion": "2026-12-27.lab.1",
  "readOnly": true,
  "synthetic": true,
  "noLearnerData": true,
  "generatedFrom": ["languages/es/program.json", "..."],
  "programs": [],
  "gaps": [],
  "tasks": {"total": 0, "byStatus": {}, "byKind": {}},
  "corpora": [],
  "verification": {"levels": ["L0 structural", "..."], "statuses": {}, "note": "..."},
  "activity": [],
  "limitations": []
}
```

- `programs` come from `programSummary`: ID, title, language, status, quality
  status, graph coverage, competencies, objectives, assessments, gaps and
  limitations.
- `gaps` are structural model gaps, not claims that a language is deficient.
- `tasks` are counts only. `publicTaskSummary` strips leases, contributor IDs and
  private context.
- `corpora` include corpus ID/version, language, kind, licence, rights status,
  sample size/unit, statistic count, publishability and limitations.
- `verification` lists levels and program statuses. It never upgrades a
  structural pass to L4.
- `activity` is an explicit list. No recorded activity is shown as an empty
  list, not as a fabricated count or an inferred trend.

## Static demonstration

[`apps/lab-explorer/index.html`](../apps/lab-explorer/index.html) reads
[`apps/lab-explorer/snapshot.json`](../apps/lab-explorer/snapshot.json), which is
generated from the Spanish program and synthetic corpora. The page displays:

- a read-only/synthetic boundary notice;
- program cards;
- gaps sorted by severity;
- task counts by status;
- corpus provenance and sample sizes;
- verification levels/statuses;
- an explicit empty activity state;
- limitations.

It is static and unauthenticated for local inspection. Serve the directory over
HTTP (for example `npx serve apps/lab-explorer` or any static server); opening
`index.html` from `file://` may block the snapshot fetch. Do not deploy it
without authorization.

Generate the snapshot with:

```sh
npm run lab:snapshot
cp languages/lab-snapshot.json apps/lab-explorer/snapshot.json
```

The committed snapshot is repository data. There is no live database, real-time
update, user account, accepted/rejected submission feed or onboarding workflow
in this branch.

## Machine-readable MCP access

The existing contributor MCP server can expose the same snapshot through
`get_lab_snapshot` when the host supplies `LANGUAGE_CATALOG`. If it is absent,
the tool returns `available: false`; it does not synthesize a snapshot.

## What the Lab must not do

- expose private learner data, contributor tokens or lease/submission internals;
- present synthetic activity as real;
- rank programs by an opaque composite score;
- turn coverage into mastery or frequency into difficulty;
- allow writes, claims or reviews from the public read-only view;
- claim deployment, independent verification or efficacy without records.
