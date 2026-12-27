// Multilingual extensibility contract (P0.6).
// These are minimal *contract fixtures*, not courses. They prove the shared
// pack schema / runtime can represent Arabic (RTL), Spanish, Japanese,
// Korean and Polish packs without code changes. Only the Mandarin demo in
// examples/ is presented as a learner-facing demonstration; no other language
// is learner-ready in this repository.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {validatePack} from '../dist/packages/language-ir/src/index.js';
import {evaluate, replay, rankCandidates, demonstrated, POLICY_VERSION} from '../dist/packages/learning-runtime/src/index.js';
import {selectLanguage} from '../dist/packages/learner-experience/src/catalog.js';

const provenance = {author: 'Open Language contributors', license: 'CC BY 4.0', reviewStatus: 'draft'};

function fixture({id, targetLanguage, direction, script, first, second, upperFirst}) {
  const mk = (suffix, form, gloss, translit, prompt) => ({
    unit: {id: suffix, kind: 'lexeme', form, gloss, transliteration: translit, provenance},
    comp: {id: suffix + '-recall', unitId: suffix, modality: 'recall', prerequisites: [], label: 'Recall ' + gloss, weight: 1},
    ex: n => ({
      id: `${suffix}-${n}`, competencyIds: [suffix + '-recall'], type: 'recall', prompt,
      answers: [form], hint: translit, explanation: `${form} means ${gloss}.`, durationSec: 8,
      partition: 'practice', contextId: `${suffix}-practice-${n}`, provenance,
    }),
  });
  const a = mk('w1', first.form, first.gloss, first.translit, first.prompt);
  const b = mk('w2', second.form, second.gloss, second.translit, second.prompt);
  b.comp.prerequisites = ['w1-recall'];
  return validatePack({
    schemaVersion: 1, id, version: '0.1.0', targetLanguage, teachingLocale: 'en-US',
    direction, title: id + ' contract fixture', script,
    normalization: {caseFold: true, ignorePunctuation: true}, provenance,
    units: [a.unit, b.unit], competencies: [a.comp, b.comp],
    exercises: [a.ex(1), a.ex(2), b.ex(1), b.ex(2)],
  });
}

const now = 1_800_000_000_000;
const ev = (pack, id, exerciseId) => ({
  id, packId: pack.id, packVersion: pack.version, exerciseId, at: now,
  correct: true, hintsUsed: 0, durationMs: 2000, policyVersion: POLICY_VERSION,
});
const exercised = (pack, answerFor) => {
  for (const langPack of [pack]) {
    assert.equal(evaluate(langPack, langPack.exercises[0], answerFor(langPack.exercises[0].answers[0])), true);
  }
};

const fixtures = [
  fixture({id: 'fixture-ar', targetLanguage: 'ar', direction: 'rtl', script: 'Arab',
    first: {form: 'مرحبا', gloss: 'hello', translit: 'marhaban', prompt: 'How do you say hello in Arabic?'},
    second: {form: 'شكرا', gloss: 'thank you', translit: 'shukran', prompt: 'How do you say thank you in Arabic?'}}),
  fixture({id: 'fixture-es', targetLanguage: 'es-ES', direction: 'ltr', script: 'Latn',
    first: {form: 'hola', gloss: 'hello', translit: 'ola', prompt: 'How do you say hello in Spanish?'},
    second: {form: 'gracias', gloss: 'thank you', translit: 'grasia', prompt: 'How do you say thank you in Spanish?'}}),
  fixture({id: 'fixture-ja', targetLanguage: 'ja-JP', direction: 'ltr', script: 'Jpn',
    first: {form: 'こんにちは', gloss: 'hello', translit: 'konnichiwa', prompt: 'How do you say hello in Japanese?'},
    second: {form: 'ありがとう', gloss: 'thank you', translit: 'arigatō', prompt: 'How do you say thank you in Japanese?'}}),
  fixture({id: 'fixture-ko', targetLanguage: 'ko-KR', direction: 'ltr', script: 'Hang',
    first: {form: '안녕하세요', gloss: 'hello', translit: 'annyeonghaseyo', prompt: 'How do you say hello in Korean?'},
    second: {form: '감사합니다', gloss: 'thank you', translit: 'gamsahamnida', prompt: 'How do you say thank you in Korean?'}}),
  fixture({id: 'fixture-pl', targetLanguage: 'pl-PL', direction: 'ltr', script: 'Latn',
    first: {form: 'cześć', gloss: 'hello', translit: 'czeszcz', prompt: 'How do you say hello in Polish?'},
    second: {form: 'dziękuję', gloss: 'thank you', translit: 'dzienkuje', prompt: 'How do you say thank you in Polish?'}}),
];

test('ar/es/ja/ko/pl contract fixtures validate, gate prerequisites, evaluate and demonstrate', () => {
  for (const pack of fixtures) {
    // Prerequisite gating: second competency locked until the first is introduced.
    const initialIds = rankCandidates(pack, replay(pack, []), now).map(d => d.exercise.id);
    assert.ok(initialIds.includes('w1-1') && !initialIds.includes('w2-1'), pack.id);
    // Exact authored answer accepted; unrelated answer rejected.
    assert.equal(evaluate(pack, pack.exercises[0], pack.exercises[0].answers[0]), true, pack.id);
    assert.equal(evaluate(pack, pack.exercises[0], 'unrelated-answer-zzz'), false, pack.id);
    // Perfect progression demonstrates both competencies.
    const events = ['w1-1', 'w1-2', 'w2-1', 'w2-2'].map((ex, i) => ({...ev(pack, 'e' + i, ex), at: now + i * 1000}));
    const state = replay(pack, events);
    assert.equal(demonstrated(state['w1-recall']), true, pack.id);
    assert.equal(demonstrated(state['w2-recall']), true, pack.id);
  }
});

test('Latin-script case folding works for Spanish/Polish fixtures', () => {
  const es = fixtures.find(p => p.id === 'fixture-es');
  const pl = fixtures.find(p => p.id === 'fixture-pl');
  assert.equal(evaluate(es, es.exercises[0], 'HOLA'), true);
  assert.equal(evaluate(pl, pl.exercises[0], 'CZEŚĆ'), true);
  exercised(es, s => s.toUpperCase());
});

test('Arabic fixture is RTL and the catalog distinguishes preview languages from the Mandarin demo', async () => {
  assert.equal(fixtures[0].direction, 'rtl');
  assert.equal(selectLanguage('mandarin').label, 'Mandarin');
  assert.equal(selectLanguage('preview-es').label, 'Spanish');
  assert.equal(selectLanguage('no-such-language').key, 'mandarin', 'unknown keys fall back to mandarin');
  // Exactly one learner-facing pack ships in examples/: the Mandarin demo.
  const examplePacks = (await readdir(new URL('../examples/', import.meta.url))).filter(f => f.endsWith('.json'));
  assert.deepEqual(examplePacks, ['mandarin-demo.json']);
});
