# Learning Experience 2.0, conversation and the immersion bridge

Status: **design contracts and testable hypotheses**, with the existing learner
experience reused. Phase 2 does not ship a new learner UI, conversation engine or
recording feature. Do not read this document as a claim that these experiences
are implemented.

## One coherent journey

The loop is:

```
communicative goal
  → exposure (comprehensible, grounded input)
  → guided discovery (notice form/meaning/function)
  → retrieval (without a model)
  → use (in a meaningful task)
  → repair (after a diagnosed difficulty)
  → re-entry (same goal, changed conditions)
  → transfer (new context/participant/item)
  → delayed retention
```

It is a **repertoire**, not a mandatory linear sequence. A learner may enter at
repair, review, transfer or a conversation. The experience should provide one
obvious next action, minimal navigation, fast transitions, meaningful progress,
natural conversation, productive challenge, accessibility, graceful failure and
sustainable motivation.

### What “meaningful progress” means

Show evidence, not points:

- what the learner did independently;
- what was assisted;
- which contexts were new;
- what is due for delayed review;
- what remains uncertain or unassessed.

Do not infer mastery from completion, streaks, time-on-task or a single success.
Do not use opaque composite scores. Do not use manipulative engagement mechanics.

## Testable journeys

| Journey | Starting state | Required experience | Primary measure | Current status |
| --- | --- | --- | --- | --- |
| Beginner | no evidence, general goal | grounded exposure → guided discovery → independent recall | delayed recall + transfer | design only |
| Returner | uneven, stale evidence | diagnostic bypass for demonstrated items; quick retrieval; no re-teaching | time to independent performance + retention | design only |
| Heritage literacy | oral ability, weak orthography | route reading/writing separately; respect oral evidence | independent literacy assessment | design only |
| Pronunciation | audio available, tone/contrast goal | perceptual contrast → production attempt → selective feedback | human/acoustic evidence, not ASR grade | design + existing speech utilities |
| Receptive-productive asymmetry | recognition strong, production weak | production/transfer tasks, no false “mastered” | independent production + delayed use | design only |
| Goal-specific | travel/exam/professional | same competency space, different relevance and assessment | goal-appropriate independent task | design + demo route |

A journey fails if it cannot be tested without leaking assessment items, if it
requires a fixed learning style, or if it claims efficacy from completion.

## Conversation contract

The target is between a scripted exercise and an unrestricted chatbot.

A conversation turn should make explicit:

- **objective** — the communicative intention, not a target string;
- **learner-aware vocabulary** — known/unknown forms and allowable support;
- **branching** — several valid responses, clarification, repair and exit;
- **scaffolding fade** — models/hints reduce as evidence improves;
- **error diagnosis** — distinguish misunderstanding, form error, register
  mismatch, avoidance and random typing;
- **selective feedback** — respond to the communicative issue that matters, not
  every token;
- **modality** — voice and text with consent and graceful fallback;
- **transfer** — new participant, setting or item;
- **success** — communicated intention, mutual understanding and appropriateness,
  judged with a rubric or human evidence, not string equality.

Extended stories and recurring characters are allowed when they serve a goal and
do not turn every interaction into an atomic exercise. A conversation can be
abandoned without punishment; repair must be available later.

**Not implemented:** dialogue policy, speech recognition, generative partner,
safety classifier or conversation assessment. Existing `learner-experience`
dialogue modules remain the working baseline.

## Immersion bridge contract

Before immersion:

- prepare the specific situations the learner expects;
- rehearse repair phrases and clarification;
- set a voluntary, minimal data-sharing choice.

During/after:

- offer targeted simulations, not a generic “practice everything”;
- support voluntary personal texts (what was hard, what worked) with consent;
- map difficulties to Language/Competency/Knowledge models, not to a global
  “level”;
- schedule repair and a later transfer assessment;
- never require recording other people or uploading private conversations;
- keep personal texts local or delete them on request;
- do not infer sensitive traits or identities from language use.

No immersion recorder, uploader or analytics pipeline is implemented here.

## Accessibility and graceful failure

- Keyboard, screen-reader, captions/transcripts and reduced-motion paths are
  requirements, not enhancements.
- Audio failure falls back to text; assessment never silently substitutes an
  unreviewed device voice.
- A network failure preserves the current task and retry path.
- A wrong answer yields a next step, not a dead end.
- Time pressure is optional; speed is never optimised at the expense of
  communicative competence.
- The learner can inspect and correct their goal/context; the system must not
  silently infer a fixed profile.

## Motivation

Sustainable motivation means competence, autonomy and meaningful use. It does
not mean streak pressure, loss aversion, loot boxes, public leaderboards or
token rewards for volume. Contributor work is recognized by attribution and
independent verification, not by volume.
