# Four learner models and personalized routes

Status: reference contracts, validator and synthetic demo. No production
learner model, profile database or adaptive scheduler integration is claimed.

## Why four models

A goal is not knowledge. Knowledge is not a learning history. A learning
history is not the current context. Collapsing them creates hardcoded courses
and false mastery claims.

```ts
interface LearnerModels {
  goal: GoalModel;
  knowledge: KnowledgeModel;
  learning: LearningModel;
  context: ContextModel;
}
```

### Goal Model

```json
{
  "goals": [{
    "id": "GOAL-TRAVEL",
    "label": "Handle a short café visit",
    "domain": "travel",
    "competencyIds": ["ES-COMP-GREET-RECALL"],
    "conceptIds": ["CONCEPT-GREETING"],
    "constructionIds": ["ES-CXN-GREET-NAME"],
    "priority": 3
  }],
  "targetProficiency": "foundation",
  "timeHorizonWeeks": 4,
  "modalityPriorities": ["reading", "writing"],
  "notes": ["Learner-authored goal, not an inferred identity."]
}
```

Domains such as travel, heritage literacy, academic reading, professional,
social, exam and general are **filters over the shared competency space**, not
separate hardcoded courses. A goal change calls `applyGoalChange`, which
preserves the Knowledge Model; previously demonstrated evidence is not erased.

### Knowledge Model

Each competency has a distributional mean and uncertainty, independent and
delayed successes, evidence date, contexts and misconceptions:

```json
{
  "competencyId": "ES-COMP-REQUEST-RECALL",
  "mean": 0.3,
  "uncertainty": 0.8,
  "independentSuccesses": 0,
  "delayedSuccesses": 0,
  "contexts": [],
  "misconceptions": ["request formula may be confused with thanks"]
}
```

The model must not infer mastery from one success. `diagnosisBypass` requires
mean ≥ 0.8, at least two independent successes, at least two contexts and at
least one delayed success. A single success never bypasses diagnostics.

### Learning Model

Records interventions, assistance, outcome and retention risk. It may record
effort notes. It does **not** classify a learner into a fixed visual/auditory/
kinaesthetic “learning style”; the validator rejects `learningStyle` and
`learningStyles`.

### Context Model

Minutes available, audio availability, ability/consent to speak, screen size,
accessibility needs, environment and voluntary interests. Context filters the
route; it does not label the person. “No audio today” is different from “this
learner is an auditory learner”.

## Route planning

`planRoute(models, competencies, objectives, graph, options)`:

1. Validate the four models.
2. Reject candidates whose prerequisites lack independent evidence.
3. Defer speaking when speech is unavailable; defer listening when audio is
   unavailable.
4. Score goal relevance, uncertainty, retention risk, freshness and
   misconception presence.
5. Pick a bounded number of steps within the time budget.
6. Select an intervention from evidence state:
   - little/no evidence → input or guided discovery;
   - evidence without delayed success → retrieval;
   - misconception → repair;
   - strong productive evidence → use or conversation;
   - retention risk → review.
7. Record a reason, expected minutes, assistance and missing evidence for each
   step.

The output is a **hypothesis for useful practice**, not a mastery diagnosis.
`deferred` explains why a competency was not selected, which makes starvation
visible. `warnings` say one success is not mastery.

## Testable journeys

| Journey | Inputs | Expected property | Evidence needed |
| --- | --- | --- | --- |
| Beginner | no evidence, travel goal | starts with grounded input/guided discovery, not a placement exam | delayed recall and transfer |
| Returner | uneven evidence, time gap | reviews and retrieves without re-teaching mastered items | diagnostic accuracy |
| Heritage literacy | oral evidence, weak reading | routes reading/orthography separately from speech | independent reading assessment |
| Pronunciation | audio available, perceptual contrast goal | does not use ASR as a pronunciation grade | human-rated or acoustic evidence with limits |
| Receptive-productive asymmetry | strong recognition, weak production | schedules production and transfer without pretending recognition is production | independent production task |
| Goal-specific | exam vs travel | same competency space, different relevance/assessment | goal-appropriate assessment |

These are designs, not completed learner studies.

## Current demo

`npm run language:demo` builds a synthetic learner with a travel goal and
partial evidence, then prints three route steps. It is deterministic and not a
real learner. `npm run language:check` validates the learner-model contract in
tests.

## Not implemented

Production learner profiles, cross-device synchronization of these models,
calibrated forgetting curves, causal evaluation of route policies, open learner
model UI, or a claim that any route improves durable communicative competence.
