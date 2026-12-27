# Learning orchestrator boundary (reference, not production)

The mission asks for an orchestrator that chooses the next competence and
intervention from goals, uncertainty, prerequisites, retention risk, errors,
effort, time and context; prevents acquisition/review starvation and failure
loops; logs intervention context; and supports experimental comparison.

**This phase does not modify the production scheduler.** The active scheduler
in `packages/learning-runtime` remains untouched, preserving Antigravity's and
the evaluator's work. Phase 2 provides compatible contracts and a reference
planner for later integration.

## Interface

```ts
planRoute(
  models: LearnerModels,
  competencies: CompetencyNode[],
  objectives: LearningObjective[],
  graph: LanguageGraph,
  options?: { maxSteps?: number; now?: string }
): PlannedRoute
```

`PlannedRoute` contains:

- `steps`: competency, intervention, reason, expected minutes, assistance and
  evidence still needed;
- `deferred`: competency and why it was not selected;
- `warnings`: hypothesis and mastery boundaries;
- `totalMinutes`.

Inputs are explicit; there are no hidden model calls, random choices or
unlogged state mutations. The same inputs and `now` produce the same route.

## Anti-starvation and failure-loop rules

These are **policy requirements**, not proven properties of the demo:

1. No competency may be deferred forever solely because a high-priority goal
   exists. A future scheduler must expose deferral age and schedule review.
2. A failure loop is more than two consecutive unsuccessful interventions on the
   same competency without a changed assistance level, representation or task.
3. A review starvation check compares due reviews with review interventions
   actually scheduled over a horizon.
4. Acquisition starvation is visible when new competencies never enter a route
   because review consumes the budget.
5. Every intervention log entry records: learner-scoped ID, competency,
   intervention, assistance, context (time/audio/speaking/accessibility),
   evidence before/after, outcome, wall-clock time and whether the task was
   practice or assessment.
6. A missing context value is recorded as unknown, not guessed.

The reference planner exposes `deferred` and reasons but does not itself prove
that a production scheduler is starvation-free.

## Intervention log shape

```json
{
  "competencyId": "ES-COMP-REQUEST-RECALL",
  "intervention": "retrieval",
  "assistance": "light",
  "context": {"minutes": 15, "audio": false, "canSpeak": false},
  "evidenceBefore": {"mean": 0.3, "uncertainty": 0.8},
  "evidenceAfter": {"mean": 0.45, "uncertainty": 0.6},
  "outcome": "partial",
  "kind": "practice",
  "at": "2026-12-27T00:00:00Z"
}
```

No private learner data belongs in a public log or Lab snapshot. Production
logging needs consent, retention and access policies.

## Experimental comparison

To compare policies without corrupting learner history:

- pre-register the hypothesis, primary outcome, population and stopping rule;
- randomize at a defensible unit (learner or session) and log assignment;
- use independent assessment, delayed retention and transfer as outcomes;
- report negative and inconclusive results;
- do not use engagement speed as a substitute for communicative competence;
- do not compare a policy against an unlogged or changing baseline.

`deploymentGate` in the scientific layer blocks complex optimisation without
evidence. This reference planner is **experimental** and must not be enabled as
the production scheduler by this branch.

## Integration checklist for a future change

1. Preserve existing scheduler IDs, persisted state and learner functionality.
2. Add an adapter, not a fork; keep the production scheduler as the default.
3. Add deterministic regression tests and a rollback path.
4. Log context/assistance/time/evidence and a policy version.
5. Obtain independent review and, where learner outcomes are claimed, human
   evidence.
6. Do not enable production writes without authorization.
