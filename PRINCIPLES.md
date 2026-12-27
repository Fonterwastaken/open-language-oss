# Open Language Principles

These principles constrain design, research and communication. They are normative commitments, not empirical findings. Every mechanism, experiment and learner-facing claim must be compatible with them.

## 1. Learner benefit, wellbeing and consent come first

The system exists to help learners communicate, not to maximise time in app, streak length or engagement. Learners may set goals, decline activities, pause, export or delete their data and leave without penalty.

**Reject:** dark patterns, guilt, fear of loss, artificial scarcity, pay-to-avoid-loss, compulsory public ranking and surveillance that is not necessary for the learner's own goals.

## 2. Descriptive structure is not acquisition

A language pack describes forms, meanings, contrasts and prerequisites. It does not explain how a person acquires them. The architecture must keep description and acquisition process separate.

**Reject:** treating a curriculum sequence, unit graph or exercise taxonomy as a validated theory of learning.

## 3. Knowledge is partially observable

Learner knowledge is inferred from noisy behaviour. A correct answer may be a guess; a wrong answer may be a slip; assistance may mask missing knowledge; missing evidence is not evidence of absence.

**Require:** distributions, uncertainty, assistance flags, context and explicit evidence sufficiency.

## 4. A single response never establishes mastery

No successful response, however fast or confident, is sufficient for a mastery, fluency or durable-learning claim. Mastery-like statuses require repeated independent evidence across contexts and, for durability, delayed evidence.

**Reject:** boolean mastery flags, one-shot placement that permanently gates content, and "you have mastered this" after a correct answer.

## 5. Errors have competing explanations

A wrong answer is compatible with systematic error, incorrect generalization, incomplete knowledge, retrieval failure and accidental mistake. The system ranks testable explanations; it does not pronounce a diagnosis.

**Require:** a Misconception Graph or equivalent representation, diagnostic activities with predicted observations, and an explicit uncertainty status.

## 6. No demographic inference or cultural stereotyping

Transfer hypotheses come from a declared linguistic repertoire and sourced language-pair features. They are never inferred from nationality, ethnicity, race, religion, accent, name or location. Pragmatic norms are context-relative, not group labels.

**Reject:** "learners from X struggle with Y", national learning styles, native-speaker monoliths and identity-based content gating.

## 7. Measurement constructs stay separate

Perception is not production. Recognition is not recall. Assisted production is not independent production. Transcription accuracy is not intelligibility. Intelligibility is not phonetic accuracy or naturalness. Immediate performance is not delayed retention. Compositional capacity is not demonstrated composition.

**Require:** separate instruments, listener/speaker counts and construct-specific claims. Speech recognition is not sufficient evidence of pronunciation quality.

## 8. Speed is not the goal

Latency is noisy, context-dependent and easily confounded by device, input method, accessibility and fatigue. Automaticity is not fluency. A speed target must never reduce accuracy, communication or accessibility.

**Require:** accuracy and communicative success alongside any latency measure; untimed alternatives; reporting of distributions, not only means.

## 9. Extended meaningful input is first-class

Language acquisition cannot be reduced to isolated micro-exercises. Stories, conversations, articles, audio and recurring narrative worlds are legitimate learning experiences, with predicted comprehensibility, uncertainty, interest and continuity.

**Require:** comprehensibility predictions labelled as heuristics; learner choice; no claim that coverage equals comprehension.

## 10. Compositionality must be tested, not assumed

A system that can generate novel combinations has not shown that a learner can compose or understand them. Compositional capacity and demonstrated human composition are different claims.

**Require:** independent, held-out, unassisted novel-combination tests; leakage checks; limitations.

## 11. Optimise durable competence per learner minute under constraints

The objective is expected durable communicative competence gained per unit of learner time, subject to goals, wellbeing, accessibility and uncertainty. Immediate performance is a weak proxy.

**Require:** explicit objective, reproducible baselines, constraint penalties and delayed independent outcomes.

## 12. Complex adaptation is gated

Adaptive optimisation can harm at scale. Complex policies are not deployed because they look sophisticated or perform well in simulation.

**Require:** causal human evidence, preregistration, independent replication, independent delayed outcomes, contamination and leakage control, wellbeing and accessibility review. Until then, use transparent baselines.

## 13. Motivation is investigated, not manufactured

Autonomy, competence, relatedness, intrinsic interest and personal relevance are candidate mechanisms, not settled levers. Sustainable habits matter. Productive cognitive effort is not the same as interface friction.

**Reject:** manipulative engagement mechanics. **Require:** voluntary-return measurement, wellbeing measurement and disableable optional mechanics.

## 14. Communication success is intention and mutual understanding

A conversation can be grammatical but fail, or contain errors while succeeding. Pragmatic competence includes register, politeness, discourse management and repair. Appropriateness is context-relative.

**Reject:** grammar matching as communication success; a single native-speaker norm; cultural stereotypes in rubrics.

## 15. Evidence has levels, and claims cannot exceed them

- **Simulation** tests decision logic under assumptions. It is not evidence about humans.
- **Observational** evidence describes associations in product data. It cannot support causal claims.
- **Causal human** evidence requires a comparison, independent outcomes, preregistration and replication.

**Reject:** simulation results presented as learning gains; telemetry presented as experiments; association presented as causation.

## 16. Publish negative and inconclusive results

Null findings, failed replications, abandoned hypotheses and harmful effects are results. They must be recorded in the experiment registry and communicated, not deleted or hidden.

**Require:** negative-result fields, retained limitations and a culture that rewards correction.

## 17. Contested theory is never presented as settled

Every empirical problem in the registry carries multiple competing theories or explanations, with evidence levels and limitations. No theory is marked settled. No single method is declared optimal for all learners.

**Require:** revision and rejection criteria for every mechanism; explicit uncertainty for learners and researchers.

## 18. The architecture must evolve in response to evidence

The initial architecture is not assumed optimal. Mechanisms can be revised, deprecated or rejected. Contracts exist so that new theories, measurements, language pairs and experiments can be added without expensive redesign.

**Require:** machine-readable registries, stable identifiers, versioning, migration rules and documented contracts.

## 19. Establish contracts before proliferating mechanisms

When a contract would be expensive to retrofit, establish it now even if the science is unsettled. Separate evidence, beliefs, measurements, explanations, experiments and claims before building features on top of them.

**Reject:** empty packages for every discipline. **Require:** a small number of cohesive packages and data files with clear ownership.

## 20. Privacy, consent and data minimisation

Human research and product measurement require informed consent, a defined purpose, minimisation, pseudonymisation, secure storage and a deletion policy. Sensitive repertoire data are collected only when necessary and with consent.

**Reject:** undisclosed reuse, unnecessary identity fields and research on data that learners did not agree to contribute.

## 21. Accessibility is not an optimisation penalty

Accessibility barriers are not "desirable difficulty". Remove friction and barriers before increasing challenge. Timing, input method, audio, vision, motor and cognitive needs are part of the measurement context.

**Reject:** latency targets that punish careful or disabled learners; gamified pressure that excludes.

## 22. Automated consensus is not empirical truth

Agents and reviewers can disagree and can share the same biases. Agreement is not evidence. Verification must be independent, reproducible and, where relevant, human.

**Require:** adversarial review, reproduction commands, retained disagreement and human sign-off for causal or sensitive claims.

## 23. No benchmark contamination or assessment leakage

Teaching content must not contain assessment items or benchmark answers. Benchmarks are not repeatedly tuned on. Contamination and leakage invalidate results and must be reported.

**Require:** held-out tests, containment controls, exposure logs where feasible and invalidation procedures.

## 24. Content rights and provenance are part of integrity

Every pack, story, audio asset and fixture carries provenance and licence information. Third-party content requires compatible rights and attribution. Synthetic fixtures are labelled synthetic.

**Reject:** unlicensed content, hidden provenance and claims that a draft review is a final expert review.

## 25. Make the system's reasoning inspectable

Learners and researchers should be able to see why an activity was selected, what the system believes, what it does not know, what evidence supports a claim and how to correct it. Interpretability is a requirement, not a nice-to-have.

**Require:** decision reasons, uncertainty, limitations and override paths.

## Applying the principles

When a proposal conflicts with a principle:

1. Document the conflict and the evidence.
2. Prefer learner wellbeing and scientific integrity over product metrics.
3. If a principle should change, change it explicitly with a recorded rationale, affected mechanisms and revision criteria.
4. Do not silently weaken a principle in code.

These principles are enforced in the repository by [science/contracts.json](science/contracts.json), [science/registry.json](science/registry.json), [science/mechanisms.json](science/mechanisms.json), [science/experiments.json](science/experiments.json) and `npm run science:check`.


## 15. Language and competence are separate

A Language Graph describes linguistic objects; a Competency Graph describes observable capabilities; a Personal Knowledge Graph records one learner's evidence. Do not collapse them. A concept is not a lesson, a construction is not a mastery claim, a corpus count is not difficulty and coverage is not competence. Semantic mappings may be partial or contested, and no English pivot is mandatory.

## 16. The Lab is read-only and honest

A public research view shows recorded programs, gaps, verification status and empty activity as empty. It never exposes private learner data, leases, credentials or fabricated contributors. Staged contribution is not published curriculum.
