import test from 'node:test';
import assert from 'node:assert/strict';
import {scaffold} from '../packages/sdk/pack.mjs';
import {validatePack} from '../dist/packages/language-ir/src/index.js';
import {POLICY_VERSION, CONTROL_POLICY, validateEvidence, replay} from '../dist/packages/learning-runtime/src/index.js';
import * as contentFactory from '../packages/content-factory/index.mjs';

// Compatibility contract: the exported surface of every public module in this
// snapshot. The same files ship in open-language-oss (see
// docs/PUBLIC-REPOSITORIES.md), so a changed export list is a breaking change
// for both repositories and must be a deliberate, reviewed decision.
const expectedExports = {
  'dist/packages/language-ir/src/index.js': ['validatePack'],
  'dist/packages/learning-runtime/src/index.js': ['CONTROL_POLICY','DAY','EvidenceProjection','POLICY_VERSION','activeMilestone','assessmentCandidates','chooseNext','demonstrated','dueAt','durable','evaluate','evaluateDetailed','expectedTaskSeconds','introduced','invalidatedEvidence','masteryEstimate','normalize','packEvidenceIndex','rankCandidates','replay','retrievability','summarize','uncertainty','validateEvidence'],
  'dist/packages/learning-runtime/src/diagnostics.js': ['diagnosticValue','probability','updateHypotheses'],
  'dist/packages/learning-runtime/src/knowledge.js': ['candidateChannels','channelDue','classifyResponse','dimensionRank','dimensionStatus','formatLabel','observedForm','suppliedLexicalReading','updateKnowledge'],
  'dist/packages/learning-runtime/src/memory.js': ['DAY','clamp','dueAt','emptyMemory','retrievability','review'],
  'dist/packages/learning-runtime/src/pinyin.js': ['hasAuthoredPinyin','matchesPinyin','pinyinKey'],
  'dist/packages/learning-runtime/src/session.js': ['restore','snapshot','validSequence'],
  'dist/packages/learning-runtime/src/transfer.js': ['downstreamWeight','emptyTransfer','transferEvidence'],
  'dist/packages/speech-core/src/acoustics.js': ['analyzePitch','compareContour','decodeWav','pitchCoaching','toneAdjustment'],
  'dist/packages/speech-core/src/lab.js': ['canFadePinyin','chooseLab','dominantConfusion','eligibleAudio','labAnswerMatches','labStats','makeEvent','readEvents','validLabEvent','validateLab'],
  'dist/packages/speech-core/src/sandhi.js': ['surfaceTones'],
  'dist/packages/storage/src/index.js': ['IndexedEventStore','MemoryStore','canonicalEvent','mergeJournal'],
  'dist/packages/storage/src/history.js': ['HistoryJournal','IndexedHistoryStore'],
  'dist/packages/storage/src/sqlite.js': ['SqliteJournal'],
  'dist/packages/learner-experience/src/adaptive-policy.js': ['adaptiveWrittenChoice','applicationGap','chooseSessionActivity','interferenceChoice'],
  'dist/packages/learner-experience/src/adaptive-session.js': ['familiarSentence','fluencyChoice','goalPracticeChoice','immersionChoice','practicePressure','recentPractice','recoveryChoice'],
  'dist/packages/learner-experience/src/audio.js': ['audioFor','completedPlaybackEvidence','openAudioChoices','openAudioFor','openAudioMatches','playbackCandidates','playbackLabel','previewFor','usableAudio','usableOpenAudio','usablePracticeAudio','utteranceKey'],
  'dist/packages/learner-experience/src/course.js': ['courseCandidates','courseEligible','courseTextReady','courseWords','mandarinCourse','sentenceBreakdown','uncoveredCourseTokens','unmetCourseWords'],
  'dist/packages/learner-experience/src/curriculum.js': ['activeLesson','courseDemonstrated','curriculumPath','lessonById','lessonPhase','planGuidedCourse','reviewCandidates','targetedIntervention','validCourseFocus'],
  'dist/packages/learner-experience/src/diagnostic-feedback.js': ['feedbackDiagnosis','uncertainCheck'],
  'dist/packages/learner-experience/src/guided-flow.js': ['flowStage','nextStep'],
  'dist/packages/learner-experience/src/independent-cue.js': ['independentCueKey'],
  'dist/packages/learner-experience/src/learning-needs.js': ['focusedRepairCandidates','learningNeeds','longTermRepair','repairComplete'],
  'dist/packages/learner-experience/src/lexical-acquisition.js': ['lexicalAcquisition','lexicalContextPriority','lexicalStage'],
  'dist/packages/learner-experience/src/outcomes.js': ['delayedWrittenRecall','durableProduction','learningOutcomes','retentionWindows'],
  'dist/packages/learner-experience/src/study-control.js': ['controlDeck','controlHistory','controlMatches','controlNext'],
};

test('public module export surface is unchanged', async () => {
  for (const [path, names] of Object.entries(expectedExports)) {
    const mod = await import('../' + path);
    assert.deepEqual(Object.keys(mod).sort(), [...names].sort(), `export drift in ${path}`);
  }
  assert.deepEqual(Object.keys(contentFactory).sort(),
    ['applyProposal','audit','canonical','checkSources','compatibility','hash','items','makeBundle','mergeDecisions','migrationCovered','migrationPlan','release','revise','verifyBundle','verifyRelease'].sort());
});

test('policy versions are part of the evidence contract', () => {
  assert.equal(POLICY_VERSION, 'acquisition-5');
  assert.equal(CONTROL_POLICY, 'control-1');
  const pack = scaffold({id:'demo-es', targetLanguage:'es', script:'Latn', form:'hola', gloss:'hello', author:'Open Language'});
  const base = {id:'e1', packId: pack.id, packVersion: pack.version, exerciseId: 'word.1.practice', at: 1000, correct: true, hintsUsed: 0, durationMs: 100, policyVersion: POLICY_VERSION};
  assert.equal(validateEvidence(base, pack), true);
  // Older policies remain readable; unknown policies are rejected, never reinterpreted.
  for (const policyVersion of ['acquisition-4','acquisition-3','acquisition-2','foundation-1', CONTROL_POLICY])
    assert.equal(validateEvidence({...base, policyVersion}, pack), true, policyVersion);
  assert.equal(validateEvidence({...base, policyVersion: 'acquisition-99'}, pack), false);
  assert.equal(validateEvidence({...base, confidence: 1.5}, pack), false);
  assert.equal(validateEvidence({...base, packVersion: '9.9.9'}, pack), false);
});

const draft = () => structuredClone(scaffold({id:'demo-es', targetLanguage:'es', script:'Latn', form:'hola', gloss:'hello', author:'Open Language'}));

test('validatePack rejects a prerequisite cycle', () => {
  const pack = draft();
  pack.units.push({id:'word.2', kind:'lexeme', form:'gracias', gloss:'thank you', provenance: pack.provenance});
  pack.competencies.push(
    {id:'word.1.deeper', unitId:'word.1', modality:'recall', prerequisites:['word.2.recall'], label:'deeper', weight:1},
    {id:'word.2.recall', unitId:'word.2', modality:'recall', prerequisites:['word.1.deeper'], label:'thanks', weight:1});
  pack.exercises.push(
    {id:'word.1.deeper.practice', competencyIds:['word.1.deeper'], type:'recall', prompt:'again', answers:['hola'], hint:'hola', explanation:'hello', durationSec:20, partition:'practice', provenance: pack.provenance},
    {id:'word.2.practice', competencyIds:['word.2.recall'], type:'recall', prompt:'thank you', answers:['gracias'], hint:'gracias', explanation:'thank you', durationSec:20, partition:'practice', provenance: pack.provenance});
  assert.throws(() => validatePack(pack), /Cycle/);
});

test('validatePack rejects uncovered competencies and assessment leakage', () => {
  const uncovered = draft();
  uncovered.competencies.push({id:'word.1.extra', unitId:'word.1', modality:'recall', prerequisites:[], label:'extra', weight:1});
  assert.throws(() => validatePack(uncovered));

  const leaking = draft();
  leaking.exercises[0].contextId = 'shared-context';
  leaking.exercises.push({id:'word.1.assess', competencyIds:['word.1.recall'], type:'recall', prompt:'hello?', answers:['hola'], hint:'hola', explanation:'hello', durationSec:20, partition:'assessment', contextId:'shared-context', provenance: leaking.provenance});
  assert.throws(() => validatePack(leaking), /leaks into practice/);

  const noContext = draft();
  noContext.exercises.push({id:'word.1.assess', competencyIds:['word.1.recall'], type:'recall', prompt:'hello?', answers:['hola'], hint:'hola', explanation:'hello', durationSec:20, partition:'assessment', provenance: noContext.provenance});
  assert.throws(() => validatePack(noContext), /contextId/);
});

test('scaffolded packs cannot be released as cleared content', () => {
  const pack = draft();
  const sources = [{id:'src1', title:'Original fixture', author:'Open Language', license:'CC BY 4.0', location:'packages/sdk/example.json', rights:'confirmed', rightsEvidence:'authored in-tree', attribution:'Open Language contributors'}];
  const bundle = contentFactory.makeBundle(pack, sources);
  // A placeholder licence is refused outright...
  assert.throws(() => contentFactory.release(bundle, {version:'0.2.0', previous: pack, license:'PENDING', author:'Open Language'}), /license/i);
  // ...and so is a real licence while records lack approvals.
  assert.throws(() => contentFactory.release(bundle, {version:'0.2.0', previous: pack, license:'CC BY 4.0', author:'Open Language'}), /not approved/);
  // A source with unconfirmed rights blocks release preparation.
  const pending = contentFactory.makeBundle(pack, [{...sources[0], rights:'pending'}]);
  assert.throws(() => contentFactory.release(pending, {version:'0.2.0', previous: pack, license:'CC BY 4.0', author:'Open Language'}));
});

test('replay ignores invalid and duplicate evidence deterministically', () => {
  const pack = draft();
  const good = {id:'e1', packId: pack.id, packVersion: pack.version, exerciseId:'word.1.practice', at:1000, correct:true, hintsUsed:0, durationMs:100, policyVersion: POLICY_VERSION};
  const state = replay(pack, [good, {...good}, {...good, id:'e2', policyVersion:'bogus'}, {...good, id:'e3', at:-1}]);
  assert.equal(state['word.1.recall'].attempts, 1);
});
