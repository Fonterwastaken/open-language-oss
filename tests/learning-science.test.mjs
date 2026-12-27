import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import * as science from '../dist/packages/learning-science/src/index.js';
import { validatePack } from '../dist/packages/language-ir/src/index.js';

const readJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const exists = async path => {
  try {
    await access(new URL(path, import.meta.url));
    return true;
  } catch {
    return false;
  }
};

const base = 1_800_000_000_000;

const beliefObservation = overrides => ({
  id: `o-${Math.random()}`,
  competencyId: 'c1',
  at: base,
  correct: true,
  assisted: false,
  confidence: 1,
  contextId: 'ctx-a',
  evidenceKind: 'produced',
  ...overrides
});

const acquisitionObservation = overrides => ({
  id: `a-${Math.random()}`,
  competencyId: 'c1',
  dimension: 'independent-production',
  at: base,
  correct: true,
  assisted: false,
  contextId: 'ctx-a',
  confidence: 1,
  ...overrides
});

test('the registry validates, is acyclic and records no settled theory', async () => {
  const contracts = science.validateContractManifest(await readJson('../science/contracts.json'));
  const registry = science.validateScienceRegistry(await readJson('../science/registry.json'), science.contractIds(contracts));
  assert.equal(registry.problems.length, 35);
  assert.equal(new Set(registry.problems.map(p => p.id)).size, 35);
  assert.equal(science.dependencyOrder(registry).length, 35);
  assert.deepEqual(science.unresolvedDependencies(registry), []);
  for (const problem of registry.problems) {
    assert.ok(problem.theories.length >= 2, `${problem.id} needs competing theories`);
    assert.ok(problem.theories.every(t => t.settled === false));
    assert.ok(problem.contractsNow.length >= 1);
    assert.ok(problem.evidenceStatus.limitations.length >= 1);
    assert.ok(problem.contributorProgram.verification.length >= 1);
  }
  const audit = science.auditRegistry(registry);
  assert.equal(audit.problems, 35);
  assert.equal(audit.byEvidence['causal-human'], undefined);
  assert.ok(audit.warnings.some(w => /causal human evidence/i.test(w)));
});

test('the registry rejects settled theories and demographic inference', async () => {
  const contracts = science.validateContractManifest(await readJson('../science/contracts.json'));
  const raw = await readJson('../science/registry.json');
  const mutated = structuredClone(raw);
  mutated.problems[0].theories[0].settled = true;
  assert.throws(
    () => science.validateScienceRegistry(mutated, science.contractIds(contracts)),
    /never be marked settled/
  );

  const repertoire = structuredClone(await readJson('../science/fixtures/repertoire.json'));
  repertoire.nationality = 'Polish';
  assert.equal(science.validateRepertoire(repertoire).valid, false);
  const valid = await readJson('../science/fixtures/repertoire.json');
  assert.equal(science.validateRepertoire(valid).valid, true);
});

test('every established contract has an enforcing module', async () => {
  const contracts = science.validateContractManifest(await readJson('../science/contracts.json'));
  assert.equal(contracts.contracts.length, 20);
  const established = science.establishedContracts(contracts);
  assert.equal(established.length, 20);
  for (const contract of established) {
    assert.ok(contract.module, `${contract.id} has no module`);
    assert.equal(await exists(`../${contract.module}`), true, `${contract.id} module missing`);
  }
});

test('mechanism governance covers every problem and requires durable measurement', async () => {
  const contracts = science.validateContractManifest(await readJson('../science/contracts.json'));
  const registry = science.validateScienceRegistry(await readJson('../science/registry.json'), science.contractIds(contracts));
  const manifest = science.validateMechanismManifest(await readJson('../science/mechanisms.json'), registry);
  assert.equal(manifest.mechanisms.length, 16);
  const coverage = science.mechanismCoverage(manifest, registry);
  assert.deepEqual(coverage.uncoveredProblems, []);
  assert.deepEqual(science.mechanismsWithoutDurableMeasurement(manifest), []);
  for (const mechanism of manifest.mechanisms) {
    assert.ok(mechanism.rejectionCriteria.length >= 1, `${mechanism.id} has no rejection criteria`);
    assert.ok(mechanism.testableHypotheses.length >= 1);
    assert.ok(mechanism.requiredMeasurements.length >= 1);
  }
});

test('experiments validate and simulation cannot claim causal human evidence', async () => {
  const raw = await readJson('../science/experiments.json');
  const registry = await readJson('../science/registry.json');
  const experiments = science.validateExperimentRegistry(raw, {
    problemIds: new Set(registry.problems.map(p => p.id))
  });
  assert.equal(experiments.experiments.length, 2);
  assert.equal(science.completedSimulations(experiments).length, 1);
  assert.equal(science.plannedHumanStudies(experiments).length, 1);
  assert.equal(science.experimentById(experiments, 'EXP-SIM-001').participantCriteria.humanParticipants, false);
  assert.ok(science.primaryOutcomes(science.experimentById(experiments, 'EXP-SIM-001')).length >= 1);

  const bad = structuredClone(raw.experiments.find(e => e.id === 'EXP-SIM-001'));
  bad.causalClaim = true;
  const validation = science.validateExperimentRecord(bad);
  assert.equal(validation.valid, false);
  assert.ok(validation.errors.some(e => /randomized/.test(e)));
  assert.ok(validation.errors.some(e => /delayed independent primary outcome/.test(e)));
});

test('claims cannot outrun their evidence level', () => {
  const limitations = ['Single simulation with shared assumptions'];
  const baseClaim = {
    id: 'CLAIM-TEST-1',
    statement: 'Information gain improves diagnostic selection.',
    scope: 'synthetic learners',
    evidenceLevel: 'simulation',
    claimStrength: 'supported',
    replications: 0,
    preregistered: false,
    limitations
  };
  assert.ok(science.validateClaim(baseClaim).some(e => /causal language|Supported claims/.test(e)));

  const observational = {
    ...baseClaim,
    evidenceLevel: 'observational',
    claimStrength: 'provisional',
    statement: 'Extended input correlates with higher comprehension scores.'
  };
  assert.deepEqual(science.validateClaim(observational), []);

  const causal = {
    ...baseClaim,
    evidenceLevel: 'observational',
    claimStrength: 'provisional',
    statement: 'Extended input improves comprehension.'
  };
  assert.ok(science.validateClaim(causal).some(e => /Causal language/.test(e)));

  const established = {
    ...baseClaim,
    evidenceLevel: 'causal-human',
    claimStrength: 'established',
    statement: 'Extended input increases delayed comprehension scores.',
    preregistered: false,
    replications: 1
  };
  assert.ok(science.validateClaim(established).some(e => /preregistration/.test(e)));
  assert.ok(science.validateClaim(established).some(e => /two independent replications/.test(e)));

  const supported = {
    ...established,
    claimStrength: 'supported',
    preregistered: true,
    replications: 2,
    limitations: ['Single site', 'Volunteer sample']
  };
  assert.deepEqual(science.validateClaim(supported), []);
  const unregistered = { ...supported, preregistered: false };
  assert.ok(science.validateClaim(unregistered).some(e => /preregistered/.test(e)));
});

test('a single success never supports mastery', () => {
  assert.equal(
    science.mayInferMastery({ independentSuccesses: 1, distinctContexts: 1, delayedSuccesses: 0, evidenceLevel: 'observational' })
      .allowed,
    false
  );
  assert.equal(
    science.mayInferMastery({ independentSuccesses: 2, distinctContexts: 2, delayedSuccesses: 1, evidenceLevel: 'observational' })
      .allowed,
    true
  );
  assert.equal(
    science.mayInferMastery({ independentSuccesses: 2, distinctContexts: 2, delayedSuccesses: 0, evidenceLevel: 'theory' })
      .allowed,
    false
  );
});

test('beliefs are distributions and recognition is not independent production', () => {
  const one = science.applyObservation('c1', [beliefObservation({ id: 'one' })]);
  assert.equal(one.status, 'insufficient-evidence');
  assert.equal(one.independentSuccesses, 1);
  assert.ok(one.caveats.some(c => /Recognition success/.test(c)));

  const twoContexts = science.applyObservation('c1', [
    beliefObservation({ id: 's1', at: base, contextId: 'ctx-a' }),
    beliefObservation({ id: 's2', at: base + 60_000, contextId: 'ctx-b' })
  ]);
  assert.equal(twoContexts.status, 'demonstrated');
  assert.equal(twoContexts.independentSuccesses, 2);
  assert.equal(twoContexts.distinctContexts.length, 2);

  const durable = science.applyObservation('c1', [
    beliefObservation({ id: 'd1', at: base, contextId: 'ctx-a', delayed: true }),
    beliefObservation({ id: 'd2', at: base + 7 * science.DAY_MS, contextId: 'ctx-b', delayed: true })
  ]);
  assert.equal(durable.status, 'durable');
  assert.equal(durable.delayedSuccesses, 2);

  const recognition = science.applyObservation('c1', [
    beliefObservation({ id: 'r1', evidenceKind: 'recognition', contextId: 'ctx-a' }),
    beliefObservation({ id: 'r2', evidenceKind: 'recognition', contextId: 'ctx-b' })
  ]);
  assert.equal(recognition.independentSuccesses, 0);
  assert.equal(recognition.recognitionSuccesses, 2);
  assert.equal(recognition.status, 'insufficient-evidence');

  const assisted = science.applyObservation('c1', [
    beliefObservation({ id: 'a1', assisted: true, contextId: 'ctx-a' }),
    beliefObservation({ id: 'a2', assisted: true, contextId: 'ctx-b' })
  ]);
  assert.equal(assisted.assistedSuccesses, 2);
  assert.equal(assisted.independentSuccesses, 0);
  assert.notEqual(assisted.status, 'demonstrated');
  assert.ok(science.observationWeight(beliefObservation({ assisted: true })) < science.observationWeight(beliefObservation({})));
});

test('BKT, calibration and sufficiency stay bounded and explicit', () => {
  const bkt = science.bktSequence([true, true, false, true]);
  assert.equal(bkt.trace.length, 4);
  assert.ok(bkt.mastery > 0 && bkt.mastery < 1);
  assert.ok(bkt.trace.every(x => x > 0 && x < 1));

  const calibration = science.calibration([
    { probability: 0.9, outcome: true },
    { probability: 0.1, outcome: false }
  ]);
  assert.equal(calibration.count, 2);
  assert.ok(calibration.brier < 0.05);
  assert.equal(calibration.bins.length, 5);

  const belief = science.applyObservation('c1', [beliefObservation({ id: 'x' })]);
  const sufficiency = science.evidenceSufficiency(belief);
  assert.equal(sufficiency.sufficientForMasteryClaim, false);
  assert.ok(sufficiency.missing.includes('independent successes'));
});

test('acquisition is evidence-based and never a universal ladder', () => {
  const profile = science.acquisitionProfile('c1', [acquisitionObservation({ id: 'one' })]);
  assert.equal(profile.sequenceAssumption, 'none');
  assert.equal(profile.dimensions['independent-production'].status, 'emerging');
  assert.ok(profile.dimensions['independent-production'].missing.includes('fewer than two independent successes'));
  assert.ok(profile.limitations.some(l => /not a mandated teaching sequence/.test(l)));

  const observed = science.acquisitionProfile('c1', [
    acquisitionObservation({ id: 'p1', contextId: 'ctx-a' }),
    acquisitionObservation({ id: 'p2', contextId: 'ctx-b' })
  ]);
  assert.equal(observed.dimensions['independent-production'].status, 'observed');

  const noBaseline = science.acquisitionProfile('c1', [
    acquisitionObservation({ id: 'l1', dimension: 'automaticity', latencyMs: 1000, contextId: 'ctx-a' }),
    acquisitionObservation({ id: 'l2', dimension: 'automaticity', latencyMs: 1000, contextId: 'ctx-b' }),
    acquisitionObservation({ id: 'l3', dimension: 'automaticity', latencyMs: 1000, contextId: 'ctx-a' })
  ]);
  assert.notEqual(noBaseline.dimensions.automaticity.status, 'observed');
  assert.ok(noBaseline.dimensions.automaticity.missing.some(m => /latency baseline/.test(m)));

  const withBaseline = science.acquisitionProfile('c1', [
    acquisitionObservation({ id: 'b1', dimension: 'automaticity', latencyMs: 900, baselineLatencyMs: 2000, contextId: 'ctx-a' }),
    acquisitionObservation({ id: 'b2', dimension: 'automaticity', latencyMs: 920, baselineLatencyMs: 2000, contextId: 'ctx-b' }),
    acquisitionObservation({ id: 'b3', dimension: 'automaticity', latencyMs: 910, baselineLatencyMs: 2000, contextId: 'ctx-a' })
  ]);
  assert.equal(withBaseline.dimensions.automaticity.status, 'observed');
});

test('misconceptions stay competing hypotheses and recommendations stay scoped', async () => {
  const pack = validatePack(await readJson('../science/fixtures/mandarin-diagnostics-demo.json'));
  const graph = science.buildMisconceptionGraph(pack);
  assert.ok(graph.activities.length >= 1);
  assert.ok(graph.nodes.length >= 1);

  const firstProbe = graph.activities[0];
  const one = science.inferExplanations(graph, [
    { id: 'e1', activityId: firstProbe.id, at: base, correct: false, confidence: 1, errorPatternIds: ['mis-thanks-hello'] }
  ]);
  assert.equal(one.status, 'insufficient-evidence');
  assert.equal(one.top, null);
  assert.ok(one.limitations.some(l => /not calibrated/.test(l)));

  const noPattern = science.inferExplanations(graph, [
    { id: 'e0', activityId: firstProbe.id, at: base, correct: false, confidence: 1 }
  ]);
  assert.notEqual(one.priorEntropy, noPattern.priorEntropy);

  const two = science.inferExplanations(graph, [
    { id: 'e1', activityId: firstProbe.id, at: base, correct: false, confidence: 1, errorPatternIds: ['mis-thanks-hello'] },
    {
      id: 'e2',
      activityId: graph.activities.find(a => a.id !== firstProbe.id)?.id ?? firstProbe.id,
      at: base + 1000,
      correct: true,
      confidence: 1,
      errorPatternIds: ['mis-thanks-hello']
    }
  ]);
  assert.ok(two.effectiveObservations >= 1.5);
  assert.ok(two.ranked.length === science.EXPLANATION_KINDS.length);

  const competencies = pack.competencies.map(c => c.id);
  const scoped = science.selectDiscriminatingActivity(graph, two, { competencyIds: [competencies[0]] });
  if (scoped) assert.ok(scoped.activity.competencyIds.includes(competencies[0]));
});

test('transfer hypotheses come from repertoire and features, never demographics', async () => {
  const repertoire = await readJson('../science/fixtures/repertoire.json');
  const file = await readJson('../science/fixtures/transfer-features.json');
  const hypotheses = science.generateTransferHypotheses(repertoire, file.features, file.targetLanguage);
  assert.equal(hypotheses.length, 3);
  assert.ok(hypotheses.every(h => h.predictedObservation && h.limitations.length >= 1));
  assert.ok(hypotheses.some(h => h.direction === 'positive'));
  assert.ok(hypotheses.some(h => h.direction === 'negative'));

  const noSource = structuredClone(repertoire);
  noSource.languages = noSource.languages.filter(l => l.tag !== 'es-ES');
  const filtered = science.generateTransferHypotheses(noSource, file.features, file.targetLanguage);
  assert.equal(filtered.length, 2);

  const programs = (await readJson('../science/fixtures/language-pair-program.json')).programs;
  assert.equal(programs.length, 2);
  for (const program of programs) {
    const validation = science.validateLanguagePairProgram(program, file.features);
    assert.equal(validation.valid, true, `${program.id}: ${validation.errors.join('; ')}`);
    assert.ok(program.contributorRoles.length >= 1);
    assert.ok(program.verification.length >= 1);
  }
  const badProgram = structuredClone(programs[0]);
  badProgram.sourceLanguage = 'fr-FR';
  assert.equal(science.validateLanguagePairProgram(badProgram, file.features).valid, false);
});

test('fluency separates latency from communicative competence', () => {
  assert.equal(science.latencyEvidence([]).status, 'insufficient');

  const stable = science.latencyEvidence([
    { id: 'l1', competencyId: 'c1', at: base, latencyMs: 900, baselineMs: 1500, correct: true, assisted: false, contextId: 'ctx-a' },
    { id: 'l2', competencyId: 'c1', at: base + 1000, latencyMs: 920, baselineMs: 1500, correct: true, assisted: false, contextId: 'ctx-b' },
    { id: 'l3', competencyId: 'c1', at: base + 2000, latencyMs: 910, baselineMs: 1500, correct: true, assisted: false, contextId: 'ctx-a' }
  ]);
  assert.equal(stable.status, 'moderate');
  assert.ok(stable.caveats.some(c => /Faster is not better/.test(c)));

  const noBaseline = science.latencyEvidence([
    { id: 'n1', competencyId: 'c1', at: base, latencyMs: 900, correct: true, assisted: false, contextId: 'ctx-a' },
    { id: 'n2', competencyId: 'c1', at: base + 1000, latencyMs: 920, correct: true, assisted: false, contextId: 'ctx-b' },
    { id: 'n3', competencyId: 'c1', at: base + 2000, latencyMs: 910, correct: true, assisted: false, contextId: 'ctx-a' }
  ]);
  assert.equal(noBaseline.status, 'weak');
  assert.ok(noBaseline.caveats.some(c => /Baseline-relative ratios/.test(c)));

  const fastButWrong = science.speedOptimizationGuard({ targetMs: 1500, accuracy: 0.7, communicativeSuccess: 0.5 });
  assert.equal(fastButWrong.allowed, false);
  assert.ok(fastButWrong.reasons.length >= 2);

  const accessible = science.speedOptimizationGuard({
    targetMs: 2500,
    accuracy: 0.9,
    communicativeSuccess: 0.85,
    accessibilityNotes: ['motor impairment']
  });
  assert.equal(accessible.allowed, false);
  assert.equal(science.separateImmediateAndDelayed({ immediatePerformance: 0.9, delayedRetention: null, delayedAssessmentIndependent: true }).primaryOutcome, 'insufficient');
});

test('pronunciation evidence keeps constructs and instruments separate', () => {
  const asr = science.assessPronunciationEvidence([
    { id: 'a1', construct: 'intelligibility', instrument: 'asr', at: base, score: 0.9, scale: 'proportion', speakerId: 's1', listenerCount: 0, tokenIds: ['t1'], contrastIds: [], limitations: [] }
  ]);
  assert.equal(asr.constructs.intelligibility.status, 'insufficient');
  assert.ok(asr.warnings.some(w => /non-transcription construct/.test(w)));
  assert.equal(asr.permittedClaims.length, 0);
  assert.ok(asr.prohibitedClaims.some(c => /Speech recognition accuracy is not/.test(c)));

  const listeners = science.assessPronunciationEvidence([
    { id: 'l1', construct: 'intelligibility', instrument: 'naive-listener', at: base, score: 0.8, scale: 'proportion', speakerId: 's1', listenerCount: 2, tokenIds: ['t1'], contrastIds: [], limitations: [] },
    { id: 'l2', construct: 'intelligibility', instrument: 'naive-listener', at: base + 1000, score: 0.85, scale: 'proportion', speakerId: 's2', listenerCount: 3, tokenIds: ['t2'], contrastIds: [], limitations: [] }
  ]);
  assert.equal(listeners.constructs.intelligibility.status, 'observed');
  assert.ok(listeners.permittedClaims.some(c => /Human listeners understood/.test(c)));

  const block = {
    id: 'HVPT-ZH-TONE-01',
    contrastIds: ['zh-tone-2-3'],
    modality: 'perception',
    speakers: [{ id: 's1', tokenIds: ['ma2', 'ma3'] }, { id: 's2', tokenIds: ['ma2', 'ma3'] }],
    trialsPerToken: 4,
    feedback: 'immediate',
    variability: 'high',
    contextKinds: ['isolated-word', 'connected-speech'],
    limitations: ['synthetic tokens']
  };
  const invalid = science.validatePerceptionTrainingBlock(block);
  assert.equal(invalid.valid, false);
  block.speakers.push({ id: 's3', tokenIds: ['ma2', 'ma3'] });
  const valid = science.validatePerceptionTrainingBlock(block);
  assert.equal(valid.valid, true);
});

test('extended input is planned as meaningful input, not a reward for drills', () => {
  const prediction = science.predictComprehensibility({ lexicalTokens: 100, knownLexicalTokens: 80 });
  assert.equal(prediction.method, 'coverage-heuristic');
  assert.equal(prediction.evidenceLevel, 'theory');
  assert.ok(prediction.score > 0.6 && prediction.score < 0.8);
  assert.ok(prediction.limitations.some(l => /Coverage is not comprehension/.test(l)));

  const balance = science.analyzeInputBalance({
    extensiveInputMinutes: 0,
    focusedInstructionMinutes: 120,
    retrievalMinutes: 20,
    communicativePracticeMinutes: 0
  });
  assert.ok(balance.warnings.some(w => /No extended input/.test(w)));
  assert.ok(balance.warnings.some(w => /No communicative practice/.test(w)));
  assert.ok(balance.notes.some(n => /No universal optimal balance/.test(n)));
});

test('compositional tests require independence, held-out items and no leakage', () => {
  const teaching = ['wo xihuan he kafe', 'ta xihuan he cha'];
  const testItem = {
    id: 'NOVEL-ZH-VP-01',
    components: ['ta', 'xihuan', 'he', 'kafe'],
    taughtExamples: ['wo xihuan he kafe'],
    context: 'ordering a drink for a friend',
    independent: true,
    hintsAllowed: false,
    heldOut: true,
    expectedMeaning: 'they like drinking coffee',
    limitations: ['single item']
  };
  assert.deepEqual(science.validateNovelCombinationTest(testItem, teaching), { valid: true, errors: [], warnings: [] });

  assert.equal(science.validateNovelCombinationTest({ ...testItem, hintsAllowed: true }, teaching).valid, false);
  assert.equal(
    science.validateNovelCombinationTest({ ...testItem, components: ['wo', 'xihuan', 'he', 'kafe'] }, teaching).valid,
    false
  );

  const competence = {
    id: 'COMP-ZH-VP',
    label: 'Verb phrase',
    mechanisms: ['lex-wo', 'lex-ta', 'construction-xihuan'],
    teachingCorpus: teaching,
    novelTests: [],
    evidenceLevel: 'theory',
    notes: []
  };
  const summary = science.summarizeComposition(competence);
  assert.equal(summary.demonstratedClaim, 'not-demonstrated');
  assert.equal(summary.generalizationRate, null);
  assert.ok(summary.warnings.some(w => /No novel-combination test/.test(w)));
});

test('pragmatic competence is intention and mutual understanding, not cultural rules', () => {
  const episode = {
    id: 'ep1',
    at: base,
    context: {
      setting: 'cafe',
      relationship: 'service',
      powerDistance: 'equal',
      imposition: 'low',
      formality: 'neutral',
      channel: 'spoken',
      goal: 'order a coffee'
    },
    intention: { id: 'i1', speechAct: 'request', content: 'one coffee please', desiredEffect: 'receive coffee' },
    utterance: 'coffee one please',
    listenerInterpretation: 'one coffee please',
    listenerConfirmed: true,
    repairMoves: ['none'],
    outcome: 'understood',
    appropriateness: { register: 4, politeness: 4, discourseManagement: 3, clarity: 5 },
    evidenceLevel: 'observational',
    limitations: ['single episode']
  };
  const evaluation = science.evaluateCommunicativeEpisode(episode);
  assert.equal(evaluation.success, true);
  assert.equal(evaluation.mutualUnderstanding, true);
  assert.ok(evaluation.notes.some(n => /Do not infer appropriateness/.test(n)));

  const badRubric = science.validatePragmaticRubric({ culture: 'east-asian', contextFactors: {}, dimensions: [] });
  assert.equal(badRubric.valid, false);
  const rubric = {
    contextFactors: { relationship: 'service', powerDistance: 'equal', imposition: 'low', formality: 'neutral', channel: 'spoken' },
    dimensions: ['clarity', 'register']
  };
  assert.equal(science.validatePragmaticRubric(rubric).valid, true);
});

test('motivation rejects manipulation and distinguishes effort from friction', () => {
  const design = science.evaluateMotivationDesign([
    {
      mechanic: 'variable-reward',
      description: 'random bonus',
      canBeDisabled: true,
      evidenceLevel: 'theory',
      limitations: []
    },
    {
      mechanic: 'goal-setting',
      description: 'learner-set weekly goal',
      canBeDisabled: true,
      evidenceLevel: 'theory',
      limitations: ['goal choice can be influenced by defaults']
    }
  ]);
  assert.equal(design.rejected.length, 1);
  assert.equal(design.accepted.length, 1);
  assert.ok(design.warnings.some(w => /manipulative/.test(w)));

  assert.equal(
    science.classifyEffort({
      learnerReportsChallenge: true,
      errorsAreConceptual: true,
      timeLostToInterface: true,
      retriesSucceed: true,
      accessibilityBarrier: false
    }).kind,
    'interface-friction'
  );
  assert.equal(
    science.classifyEffort({
      learnerReportsChallenge: true,
      errorsAreConceptual: true,
      timeLostToInterface: false,
      retriesSucceed: true,
      accessibilityBarrier: false
    }).kind,
    'productive-cognitive-effort'
  );
  assert.equal(science.assessMotivation([]).status, 'insufficient-evidence');
});

test('teaching optimises under constraints and gates complex adaptation', () => {
  const blocked = science.deploymentGate({
    causalHumanEvidence: false,
    preregistered: false,
    independentReplications: 0,
    delayedRetentionMeasured: false,
    independentAssessment: true,
    negativeResultsPublished: false,
    benchmarkContaminationControlled: true,
    assessmentLeakageControlled: true,
    wellbeingAndAccessibilityReviewed: false
  });
  assert.equal(blocked.deployable, false);
  assert.ok(blocked.blockedReasons.length >= 5);
  assert.ok(!blocked.allowedPolicies.includes('greedy-immediate'));

  const allowed = science.deploymentGate({
    causalHumanEvidence: true,
    preregistered: true,
    independentReplications: 2,
    delayedRetentionMeasured: true,
    independentAssessment: true,
    negativeResultsPublished: true,
    benchmarkContaminationControlled: true,
    assessmentLeakageControlled: true,
    wellbeingAndAccessibilityReviewed: true
  });
  assert.equal(allowed.deployable, true);
  assert.ok(allowed.notes.some(n => /not universal superiority/.test(n)));

  const candidates = [
    {
      id: 'c1',
      label: 'story',
      minutes: 10,
      expectedDurableGain: 0.2,
      gainUncertainty: 0.1,
      immediatePerformanceGain: 0.1,
      delayedRetentionEvidence: 'observational',
      accessibilityCost: 0,
      wellbeingRisk: 0,
      goalAlignment: 0.8,
      prerequisitesMet: true,
      evidenceLevel: 'observational',
      limitations: []
    },
    {
      id: 'c2',
      label: 'drill',
      minutes: 2,
      expectedDurableGain: 0.02,
      gainUncertainty: 0.2,
      immediatePerformanceGain: 0.5,
      delayedRetentionEvidence: 'none',
      accessibilityCost: 0,
      wellbeingRisk: 0,
      goalAlignment: 0.2,
      prerequisitesMet: true,
      evidenceLevel: 'theory',
      limitations: []
    }
  ];
  const randomA = science.selectTeachingAction(candidates, { policy: 'random', seed: 7 });
  const randomB = science.selectTeachingAction(candidates, { policy: 'random', seed: 7 });
  assert.equal(randomA.candidate.id, randomB.candidate.id);
  assert.ok(randomA.warnings.some(w => /baseline/.test(w)));
  const durable = science.selectTeachingAction(candidates, { policy: 'greedy-durable-lcb' });
  assert.equal(durable.candidate.candidate.id, 'c1');

  const outcomes = science.separateOutcomes({
    immediatePerformance: 0.9,
    delayedRetention: null,
    transfer: null,
    selfReportedEnjoyment: 0.9,
    primaryOutcome: 'durable-communicative-competence',
    warnings: []
  });
  assert.equal(outcomes.primaryOutcome, 'insufficient');
  assert.ok(outcomes.warnings.some(w => /Delayed retention is missing/.test(w)));
});

test('vertical slice stays observational, per-competency and conservative', async () => {
  const pack = validatePack(await readJson('../science/fixtures/mandarin-diagnostics-demo.json'));
  const observations = [
    { id: 'c1', exerciseId: 'hello-1', at: base, correct: true, hintsUsed: 0, durationMs: 3000 },
    { id: 'c2', exerciseId: 'thanks-1', at: base + 60_000, correct: false, hintsUsed: 0, durationMs: 6000, errorIds: ['mis-thanks-hello'] },
    { id: 'c3', exerciseId: 'probe-thanks-production', at: base + 120_000, correct: false, hintsUsed: 0, durationMs: 3500, errorIds: ['mis-thanks-hello'] },
    { id: 'c4', exerciseId: 'probe-thanks-recognition', at: base + 150_000, correct: true, hintsUsed: 0, durationMs: 2500 }
  ];
  const report = science.analyzeLearnerSlice(pack, observations, { now: base + 200_000 });
  assert.equal(report.evidenceLevel, 'observational');
  assert.deepEqual(report.integrity, {
    causalClaims: false,
    masteryFromSingleResponse: false,
    asrPronunciationClaims: false,
    demographicInference: false,
    simulationEvidence: false,
    productTelemetryIsObservational: true
  });
  assert.ok(report.limitations.length >= 1);
  for (const belief of Object.values(report.beliefs)) {
    if (belief.independentSuccesses < 2) assert.notEqual(belief.status, 'demonstrated');
  }
  const competencyIds = new Set(pack.competencies.map(c => c.id));
  assert.ok(Object.keys(report.misconceptionGraph.explanationsByCompetency).every(id => competencyIds.has(id)));
  if (report.misconceptionGraph.recommendation) {
    const recommendation = report.misconceptionGraph.recommendation;
    assert.ok(recommendation.activity.competencyIds.some(id => competencyIds.has(id)));
    assert.ok(recommendation.limitations.length >= 1);
  }
});

test('diagnostic simulation is deterministic and explicitly not human evidence', () => {
  const a = science.simulateDiagnosticSelection({ learners: 200, probes: 5, seed: 42 });
  const b = science.simulateDiagnosticSelection({ learners: 200, probes: 5, seed: 42 });
  assert.equal(a.simulationOnly, true);
  assert.equal(a.notEvidenceAboutHumans, true);
  assert.deepEqual(a.policies, b.policies);
  assert.ok(Number.isFinite(a.policies['information-gain'].accuracyAtMaxProbes));
  const belief = science.applyObservation('c1', [beliefObservation({ id: 'one' })]);
  const choice = science.selectInformativeDiagnostic(
    [
      { id: 'recognition', competencyId: 'c1', format: 'recognition', expectedSeconds: 5, pCorrectIfKnown: 0.9, pCorrectIfUnknown: 0.6, reliability: 0.8 },
      { id: 'production', competencyId: 'c1', format: 'free-production', expectedSeconds: 30, pCorrectIfKnown: 0.85, pCorrectIfUnknown: 0.2, reliability: 0.9 }
    ],
    belief,
    { maxSeconds: 40 }
  );
  assert.ok(choice === null || choice.option.id === 'recognition' || choice.option.id === 'production');
});

test('science JSON schemas exist and parse', async () => {
  const schemas = [
    '../science/schema/registry.schema.json',
    '../science/schema/contracts.schema.json',
    '../science/schema/mechanisms.schema.json',
    '../science/schema/experiments.schema.json',
    '../science/schema/result.schema.json',
    '../science/schema/repertoire.schema.json',
    '../science/schema/transfer-features.schema.json',
    '../science/schema/language-pair-program.schema.json'
  ];
  for (const path of schemas) {
    const schema = await readJson(path);
    assert.equal(schema.$schema, 'https://json-schema.org/draft/2020-12/schema');
    assert.ok(schema.title);
  }
  assert.equal(await exists('../VISION.md'), true);
  assert.equal(await exists('../PRINCIPLES.md'), true);
  assert.equal(await exists('../AGENTS.md'), true);
  assert.equal(await exists('../docs/SCIENCE-GOVERNANCE.md'), true);
  assert.equal(await exists('../docs/ROADMAP.md'), true);
});
