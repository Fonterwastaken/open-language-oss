// Unaided-recall and transfer semantics, following the pattern proposed in
// Core PR #6 ("Test unaided recall and transfer with synthetic learning
// fixtures", sogav21) — see docs/CORE-PR6-INTEGRATION.md. This file is an
// OSS-native arrangement with its own fixture; it does not copy PR #6 code.
import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePack} from '../dist/packages/language-ir/src/index.js';
import {assessmentCandidates, demonstrated, evaluateDetailed, replay, POLICY_VERSION, DAY} from '../dist/packages/learning-runtime/src/index.js';
import {classifyResponse} from '../dist/packages/learning-runtime/src/knowledge.js';

const prov = {author: 'Open Language contributors', license: 'CC BY 4.0', reviewStatus: 'draft'};
const pack = validatePack({
  schemaVersion: 1, id: 'retrieval-transfer-fixture', version: '0.1.0',
  targetLanguage: 'es-ES', teachingLocale: 'en-US', direction: 'ltr', title: 'Fixture', script: 'Latn',
  normalization: {caseFold: true, ignorePunctuation: true}, provenance: prov,
  units: [
    {id: 'w-window', kind: 'lexeme', form: 'ventana', gloss: 'window', provenance: prov},
    {id: 'w-door', kind: 'lexeme', form: 'puerta', gloss: 'door', provenance: prov},
  ],
  competencies: [{id: 'window-recall', unitId: 'w-window', modality: 'recall', prerequisites: [], label: 'Recall window', weight: 1}],
  exercises: [
    {id: 'win-recall-1', competencyIds: ['window-recall'], type: 'recall', prompt: 'How do you say window in Spanish?', answers: ['ventana'], hint: 'ven…', explanation: 'ventana means window.', durationSec: 8, partition: 'practice', contextId: 'win-card', provenance: prov},
    {id: 'win-recall-2', competencyIds: ['window-recall'], type: 'recall', prompt: 'Name the glass opening in a wall in Spanish, describing your classroom.', answers: ['ventana'], hint: 'ven…', explanation: 'ventana means window.', durationSec: 8, partition: 'practice', contextId: 'win-classroom', provenance: prov},
    {id: 'win-choice', competencyIds: ['window-recall'], type: 'recognize', guidedStage: 'recognize', prompt: 'Which word means window?', answers: ['ventana'], choices: ['puerta', 'ventana'], hint: 'ven…', explanation: 'ventana means window.', durationSec: 8, partition: 'practice', contextId: 'win-choice', provenance: prov},
    {id: 'win-assess', competencyIds: ['window-recall'], type: 'construct', prompt: 'Type a sentence saying the window is open.', answers: ['La ventana está abierta.'], hint: 'Write a complete sentence.', explanation: 'State that the window is open.', durationSec: 20, partition: 'assessment', contextId: 'win-novel', provenance: prov},
  ],
});
const at = Date.UTC(2026, 0, 15, 12);
const ev = (exId, response, t, hintsUsed = 0) => {
  const ex = pack.exercises.find(e => e.id === exId);
  return {id: `${exId}:${t}:${hintsUsed}`, packId: pack.id, packVersion: pack.version, exerciseId: exId, at: t, hintsUsed, durationMs: 1250, policyVersion: POLICY_VERSION, responseForm: classifyResponse(pack, ex, response), ...evaluateDetailed(pack, ex, response)};
};

test('cued recognition alone earns no independent retrieval, memory or transfer', () => {
  const state = replay(pack, [ev('win-choice', 'ventana', at), ev('win-choice', 'puerta', at + 1)]);
  const s = state['window-recall'];
  assert.equal(s.assistedCorrect, 1);
  assert.equal(s.unassistedCorrect, 0);
  assert.equal(s.memory.lastReviewAt, null);
  assert.equal(demonstrated(s), false);
  assert.deepEqual(assessmentCandidates(pack, state, at + DAY), []);
});

test('two unaided recalls demonstrate and unlock delayed assessment, without transfer credit', () => {
  const one = replay(pack, [ev('win-recall-1', 'ventana', at)]);
  assert.deepEqual(assessmentCandidates(pack, one, at + DAY), []);
  const two = replay(pack, [ev('win-recall-1', 'ventana', at), ev('win-recall-2', 'ventana', at + 60_000)]);
  const s = two['window-recall'];
  assert.equal(demonstrated(s), true);
  assert.deepEqual(s.transfer.contexts, []);
  assert.deepEqual(assessmentCandidates(pack, two, at + 60_000 + DAY, true).map(e => e.id), ['win-assess']);
});

test('transfer credit only for an unaided correct response in a novel assessment context', () => {
  const trained = [ev('win-recall-1', 'ventana', at), ev('win-recall-2', 'ventana', at + 60_000)];
  const later = at + 60_000 + DAY;
  const good = replay(pack, [...trained, ev('win-assess', 'La ventana está abierta.', later)])['window-recall'];
  assert.deepEqual(good.transfer.contexts, ['win-novel']);
  assert.deepEqual(good.transfer.delayedContexts, ['win-novel']);

  const aided = replay(pack, [...trained, ev('win-assess', 'La ventana está abierta.', later, 1)])['window-recall'];
  assert.deepEqual(aided.transfer.contexts, []);

  const failed = replay(pack, [...trained, ev('win-assess', 'La puerta está abierta.', later)])['window-recall'];
  assert.equal(failed.transfer.failedProbes, 1);
  assert.equal(failed.transferRepair, true);
  assert.deepEqual(failed.transfer.contexts, []);

  const repeated = replay(pack, [...trained, ev('win-assess', 'La puerta está abierta.', later), ev('win-assess', 'La ventana está abierta.', later + 1)])['window-recall'];
  assert.deepEqual(repeated.transfer.contexts, [], 'a repeated context after failure must not retroactively earn transfer');
});
