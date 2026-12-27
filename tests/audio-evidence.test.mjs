// Audio evidence must be recorded without turning an unverified, mismatched,
// or self-attested response into independent learning evidence. Pronunciation
// review belongs to the separately validated lab workflow, not a client flag.
import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePack} from '../dist/packages/language-ir/src/index.js';
import {
  demonstrated, POLICY_VERSION, replay, validateEvidence,
} from '../dist/packages/learning-runtime/src/index.js';
import {readBackup} from '../dist/packages/learner-experience/src/backup.js';
import {platform} from '../apps/server/api.mjs';

const provenance = {author: 'Open Language test fixture', license: 'CC BY 4.0', reviewStatus: 'draft'};
const pack = validatePack({
  schemaVersion: 1,
  id: 'audio-evidence-fixture',
  version: '1.0.0',
  targetLanguage: 'es-ES',
  teachingLocale: 'en-US',
  direction: 'ltr',
  title: 'Audio evidence fixture',
  script: 'Latn',
  normalization: {caseFold: true, ignorePunctuation: true},
  provenance,
  units: [{id: 'u-audio', kind: 'lexeme', form: 'hola', gloss: 'hello', provenance}],
  competencies: [
    {id: 'listen', unitId: 'u-audio', modality: 'listening', prerequisites: [], label: 'Listen', weight: 1},
    {id: 'speak', unitId: 'u-audio', modality: 'pronunciation', prerequisites: [], label: 'Speak', weight: 1},
    {id: 'written', unitId: 'u-audio', modality: 'recall', prerequisites: [], label: 'Written recall', weight: 1},
  ],
  exercises: [
    {id: 'listen-1', competencyIds: ['listen'], type: 'recognize', prompt: 'Listen and choose.', answers: ['hola'], choices: ['hola', 'adios'], hint: 'Listen again.', explanation: 'Hello.', durationSec: 8, partition: 'practice', provenance},
    {id: 'listen-2', competencyIds: ['listen'], type: 'recognize', prompt: 'Listen and choose in another context.', answers: ['hola'], choices: ['hola', 'adios'], hint: 'Listen again.', explanation: 'Hello.', durationSec: 8, partition: 'practice', contextId: 'listen-context-2', provenance},
    {id: 'speak-1', competencyIds: ['speak', 'written'], type: 'construct', prompt: 'Say the word.', answers: ['hola'], hint: 'Say it again.', explanation: 'Hello.', durationSec: 8, partition: 'practice', provenance},
    {id: 'speak-2', competencyIds: ['speak'], type: 'construct', prompt: 'Say the word in another context.', answers: ['hola'], hint: 'Say it again.', explanation: 'Hello.', durationSec: 8, partition: 'practice', contextId: 'speak-context-2', provenance},
  ],
});
const at = Date.UTC(2026, 0, 15, 12);
const evidence = (exerciseId, extra = {}) => ({
  id: `${exerciseId}-${extra.at ?? at}`,
  packId: pack.id,
  packVersion: pack.version,
  exerciseId,
  at,
  correct: true,
  hintsUsed: 0,
  durationMs: 1000,
  policyVersion: POLICY_VERSION,
  responseForm: 'choice',
  ...extra,
});

test('audio modalities validate, but pronunciation is exposure only', () => {
  const event = evidence('speak-1', {observedModality: 'pronunciation', responseForm: 'other'});
  assert.equal(validateEvidence(event, pack), true);
  const projected = replay(pack, [event]);
  const state = projected.speak;
  assert.equal(state.attempts, 1);
  assert.equal(state.unverified, 1);
  assert.equal(state.unassistedCorrect, 0);
  assert.equal(state.memory.lastReviewAt, null);
  assert.equal(demonstrated(state), false);
  assert.equal(projected.written.attempts, 1);
  assert.equal(projected.written.unverified, 1);
  assert.equal(projected.written.unassistedCorrect, 0);
});

test('mismatched and low-confidence audio are not confirmed failures or mastery', () => {
  const mismatched = evidence('speak-1', {observedModality: 'recognition', responseForm: 'other'});
  const weakListening = evidence('listen-1', {observedModality: 'listening', confidence: 0.5});
  const state = replay(pack, [mismatched, weakListening]);
  assert.equal(state.speak.attempts, 1);
  assert.equal(state.speak.unverified, 1);
  assert.equal(state.speak.incorrect, 0);
  assert.equal(state.speak.memory.lastReviewAt, null);
  assert.equal(state.listen.attempts, 1);
  assert.equal(state.listen.unverified, 1);
  assert.equal(state.listen.unassistedCorrect, 0);
  assert.equal(state.listen.memory.lastReviewAt, null);
});

test('matching listening choices advance listening without advancing pronunciation', () => {
  const events = [
    evidence('listen-1', {observedModality: 'listening', at: at + 1}),
    evidence('listen-2', {observedModality: 'listening', at: at + 2}),
    evidence('speak-1', {observedModality: 'pronunciation', responseForm: 'other', at: at + 3}),
    evidence('speak-2', {observedModality: 'pronunciation', responseForm: 'other', at: at + 4}),
  ];
  const state = replay(pack, events);
  assert.equal(demonstrated(state.listen), true);
  assert.equal(state.listen.unassistedCorrect, 2);
  assert.equal(state.speak.attempts, 2);
  assert.equal(state.speak.unverified, 2);
  assert.equal(state.speak.unassistedCorrect, 0);
  assert.equal(demonstrated(state.speak), false);
  assert.equal(state.listen.exercises.includes('speak-1'), false);
  assert.equal(state.speak.exercises.includes('listen-1'), false);
});

test('a client-supplied review label cannot manufacture pronunciation mastery', () => {
  const event = evidence('speak-1', {
    observedModality: 'pronunciation', responseForm: 'other', verification: 'reviewed-human',
  });
  const state = replay(pack, [event]).speak;
  assert.equal(state.unverified, 1);
  assert.equal(state.unassistedCorrect, 0);
  assert.equal(demonstrated(state), false);
  assert.throws(() => readBackup({
    schemaVersion: 2, packId: pack.id, events: [event], captures: [], labEvents: [], labExposures: [], assessmentExposures: [],
  }, pack, undefined, at + 1000));
});

test('backup preserves validated audio modality without a review attestation', () => {
  const event = evidence('listen-1', {observedModality: 'listening'});
  const backup = readBackup({
    schemaVersion: 2, packId: pack.id, events: [event], captures: [], labEvents: [], labExposures: [], assessmentExposures: [],
  }, pack, undefined, at + 1000);
  assert.equal(backup.events[0].observedModality, 'listening');
});

test('the in-memory sync API accepts runtime audio evidence with its response form', () => {
  const api = platform(':memory:', pack);
  try {
    const account = api.handle('POST', '/api/account', undefined, {consent: true});
    assert.equal(account.status, 201);
    const event = evidence('listen-1', {observedModality: 'listening'});
    const pushed = api.handle('POST', '/api/events', `Bearer ${account.data.token}`, {events: [event]});
    assert.equal(pushed.status, 200);
    assert.equal(pushed.data.events[0].observedModality, 'listening');
    assert.equal(pushed.data.events[0].responseForm, 'choice');
  } finally {
    api.close();
  }
});
