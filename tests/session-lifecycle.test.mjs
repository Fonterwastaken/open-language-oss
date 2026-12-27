// The bare benchmark adapter intentionally reports an exhausted ranking as a
// stall. The production Journey must instead finish cleanly and permit a new
// session; it must never invent a random or repeated fallback exercise.
import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePack} from '../dist/packages/language-ir/src/index.js';
import {Journey, defaults} from '../dist/packages/learner-experience/src/index.js';
import {MemoryStore} from '../dist/packages/storage/src/index.js';

const provenance = {author: 'Open Language test fixture', license: 'CC BY 4.0', reviewStatus: 'draft'};
const pack = validatePack({
  schemaVersion: 1,
  id: 'narrow-session-fixture',
  version: '1.0.0',
  targetLanguage: 'es-ES',
  teachingLocale: 'en-US',
  direction: 'ltr',
  title: 'Narrow session fixture',
  script: 'Latn',
  normalization: {caseFold: true, ignorePunctuation: true},
  provenance,
  units: [{id: 'u-only', kind: 'lexeme', form: 'hola', gloss: 'hello', provenance}],
  competencies: [{id: 'only', unitId: 'u-only', modality: 'recall', prerequisites: [], label: 'Only', weight: 1}],
  exercises: [
    {id: 'only-1', competencyIds: ['only'], type: 'recall', prompt: 'Say hello.', answers: ['hola'], hint: 'Hint', explanation: 'Hello.', durationSec: 8, partition: 'practice'},
    {id: 'only-2', competencyIds: ['only'], type: 'recall', prompt: 'Say hello in another context.', answers: ['hola'], hint: 'Hint', explanation: 'Hello.', durationSec: 8, partition: 'practice', contextId: 'only-context-2'},
  ],
});

test('Journey ends an exhausted narrow session cleanly and can restart', async () => {
  let now = 1_800_000_000_000;
  let id = 0;
  const journal = {value: null, read() { return this.value; }, write(value) { this.value = value; }};
  const store = new MemoryStore();
  const journey = new Journey(pack, store, journal, () => now, () => `event-${++id}`);
  await journey.load();
  assert.equal(journey.start('practice', defaults), true);

  for (let index = 0; index < 2; index++) {
    assert.ok(journey.item, `item ${index + 1} should be available`);
    if (journey.item.discovery) journey.discover();
    journey.answer(journey.item.current.answers[0]);
    now += 1000;
    assert.equal(await journey.submit(), true);
    journey.next(defaults);
  }

  assert.equal(journey.item, null);
  assert.equal(journey.summary.endReason, 'exhausted');
  assert.equal(journey.summary.attempts, 2);
  assert.equal(journey.eventIds.length, 2);

  // Starting again is a new session, not a hidden continuation of the
  // exhausted exclusion list.
  assert.equal(journey.start('practice', defaults), true);
  assert.ok(journey.item);
  assert.equal(journey.eventIds.length, 0);
  assert.equal(journey.summary, null);
});
