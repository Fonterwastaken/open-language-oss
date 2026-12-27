// Mandarin learner-experience verification against the public demo pack.
// Regression context: thanks-recall previously had only one distinct practice
// exercise, so it could never reach `demonstrated` (>=2 unassisted correct on
// >=2 distinct exercises). These tests pin reachability, assessment integrity,
// diagnosis/repair, persistence, audio degradation and Pinyin handling.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validatePack} from '../dist/packages/language-ir/src/index.js';
import {
  evaluate, evaluateDetailed, replay, rankCandidates, chooseNext,
  demonstrated, introduced, assessmentCandidates, POLICY_VERSION,
} from '../dist/packages/learning-runtime/src/index.js';
import {dueAt, retrievability, DAY} from '../dist/packages/learning-runtime/src/memory.js';
import {matchesPinyin} from '../dist/packages/learning-runtime/src/pinyin.js';
import {snapshot, restore} from '../dist/packages/learning-runtime/src/session.js';
import {MemoryStore} from '../dist/packages/storage/src/index.js';
import {usableAudio, usablePracticeAudio, playbackCandidates} from '../dist/packages/learner-experience/src/audio.js';
import {Journey, defaults} from '../dist/packages/learner-experience/src/index.js';

const raw = JSON.parse(await readFile(new URL('../examples/mandarin-demo.json', import.meta.url), 'utf8'));
const pack = validatePack(raw);
const now = 1_800_000_000_000;
const ev = (id, exerciseId, extra = {}) => ({
  id, packId: pack.id, packVersion: pack.version, exerciseId, at: now,
  correct: true, hintsUsed: 0, durationMs: 2000, policyVersion: POLICY_VERSION, responseForm: 'hanzi', ...extra,
});
const byId = id => pack.exercises.find(e => e.id === id);

test('every competency can in principle be demonstrated (2 distinct practice exercises)', () => {
  for (const c of pack.competencies) {
    const distinct = new Set(pack.exercises.filter(e => e.partition !== 'assessment' && e.competencyIds.includes(c.id)).map(e => e.id));
    assert.ok(distinct.size >= 2, `${c.id} has ${distinct.size} distinct practice exercise(s); demonstrated requires >=2`);
  }
});

test('prerequisite reachability: thanks is locked until hello is introduced, then reachable', () => {
  const initial = replay(pack, []);
  assert.ok(rankCandidates(pack, initial, now).some(d => d.exercise.id.startsWith('hello-')));
  assert.ok(!rankCandidates(pack, initial, now).some(d => d.exercise.id.startsWith('thanks-')));
  const afterHello = replay(pack, [ev('h1', 'hello-1')]);
  assert.ok(introduced(afterHello['hello-recall']));
  assert.ok(rankCandidates(pack, afterHello, now).some(d => d.exercise.id.startsWith('thanks-')));
});

test('perfect-learner simulation terminates with both competencies demonstrated (no loop/dead-end)', () => {
  const seen = [], events = [];
  for (let i = 0; i < 20; i++) {
    const ex = chooseNext(pack, replay(pack, events), now + i * 60_000, seen);
    if (!ex) break;
    seen.push(ex.id);
    events.push(ev('sim' + i, ex.id, {at: now + i * 60_000}));
  }
  assert.ok(events.length <= 20, 'simulation must terminate');
  const state = replay(pack, events);
  assert.equal(demonstrated(state['hello-recall']), true);
  assert.equal(demonstrated(state['thanks-recall']), true, 'thanks-recall was unreachable before the demo-pack fix');
});

test('independent recall: hinted/guided answers do not count as unassisted demonstration', () => {
  const hinted = replay(pack, [ev('a', 'hello-1', {hintsUsed: 1}), ev('b', 'hello-2', {hintsUsed: 1})]);
  assert.equal(hinted['hello-recall'].unassistedCorrect, 0);
  assert.equal(demonstrated(hinted['hello-recall']), false);
});

test('alternative valid answers accepted; unrelated/empty answers rejected (no false positives)', () => {
  assert.equal(evaluate(pack, byId('thanks-1'), '谢谢'), true);
  assert.equal(evaluate(pack, byId('thanks-1'), '谢谢你'), true, 'authored alternative 谢谢你 must be accepted');
  assert.equal(evaluate(pack, byId('thanks-1'), '谢谢您'), true, 'polite 谢谢您 is a valid alternative (linguistic review 2026-12-27)');
  assert.equal(evaluate(pack, byId('hello-1'), '您好'), true, 'polite 您好 is a valid greeting alternative');
  assert.equal(evaluate(pack, byId('thanks-1'), '您好'), false);
  assert.equal(evaluate(pack, byId('hello-1'), '谢谢'), false);
  assert.equal(evaluate(pack, byId('hello-1'), ''), false);
  // Pack-normalization contract: trailing sentence punctuation is ignored.
  assert.equal(evaluate(pack, byId('hello-1'), '你好。'), true);
});

test('error diagnosis and repair: known confusion is diagnosed and repair is prioritised', () => {
  const detail = evaluateDetailed(pack, byId('hello-1'), '谢谢');
  assert.equal(detail.correct, false);
  assert.deepEqual(detail.errorIds, ['thanks-for-hello']);
  assert.equal(detail.confidence, 1, 'a diagnosed error is verified evidence, not an abstention');
  const state = replay(pack, [ev('bad', 'hello-1', {correct: false})]);
  assert.equal(state['hello-recall'].recentFailure, true);
  const ranked = rankCandidates(pack, state, now + 60_000);
  assert.ok(ranked[0].components.repair > 0, 'repair component must be positive after a recent failure');
  assert.ok(ranked[0].exercise.competencyIds.includes('hello-recall'));
});

test('assessment integrity: no assessment candidates before demonstration; novel contexts after', () => {
  const fresh = replay(pack, []);
  assert.deepEqual(assessmentCandidates(pack, fresh, now), []);
  const events = [ev('1', 'hello-1'), ev('2', 'hello-2'), ev('3', 'thanks-1'), ev('4', 'thanks-2')];
  const state = replay(pack, events);
  const later = now + 2 * DAY;
  assert.deepEqual(assessmentCandidates(pack, state, later, true).map(e => e.id).sort(), ['hello-assess-1', 'thanks-assess-1']);
  // Assessment contexts must be disjoint from every practice context (validatePack also enforces this).
  const practiceContexts = new Set(pack.exercises.filter(e => e.partition !== 'assessment').map(e => e.contextId ?? e.id));
  for (const e of pack.exercises.filter(e => e.partition === 'assessment'))
    assert.ok(!practiceContexts.has(e.contextId), `assessment context ${e.contextId} leaks into practice`);
  const leaking = structuredClone(raw);
  leaking.exercises.find(e => e.id === 'hello-assess-1').contextId = 'hello-practice-1';
  assert.throws(() => validatePack(leaking), /leaks into practice/);
});

test('review scheduling: unassisted recall schedules future review and retrievability decays', () => {
  const state = replay(pack, [ev('r', 'hello-1')]);
  const mem = state['hello-recall'].memory;
  assert.ok(mem.reviews >= 1);
  assert.ok(dueAt(mem) > now || retrievability(mem, now + DAY) < retrievability(mem, now));
  assert.ok(retrievability(mem, now + DAY) < retrievability(mem, now));
});

test('progress persistence: store round-trip replays identically; session snapshot restores, tampering rejected', async () => {
  const store = new MemoryStore();
  await store.append(ev('p1', 'hello-1'));
  await store.append(ev('p1', 'hello-1')); // idempotent
  const listed = await store.list();
  assert.equal(listed.length, 1);
  assert.deepEqual(replay(pack, listed), replay(pack, [ev('p1', 'hello-1')]));
  const item = {seen: [], current: byId('hello-1'), started: now, hints: 0, answer: '你好', feedback: false, correct: false, mode: 'practice'};
  const restored = restore(pack, snapshot(pack, item, 1), []);
  assert.equal(restored.session.current.id, 'hello-1');
  assert.equal(restore(pack, {...snapshot(pack, item, 1), packId: 'unknown'}, []), null);
});

test('Journey session flow: start, discovery, answer, submit, next, and restore in a new instance', async () => {
  let t = now, n = 0;
  const clock = () => t;
  const journal = {v: null, read() { return this.v; }, write(x) { this.v = x; }};
  const store = new MemoryStore();
  const journey = new Journey(pack, store, journal, clock, () => 'uuid-' + (++n));
  await journey.load();
  assert.equal(journey.start('practice', defaults), true);
  assert.equal(journey.item.current.id, 'hello-1');
  journey.discover(); // first exposure: discovery scaffold, must be dismissed before answering
  journey.answer(journey.item.current.answers[0]);
  t += 2000;
  assert.equal(await journey.submit(), true);
  assert.equal(journey.item.correct, true);
  assert.equal((await store.list()).length, 1);
  journey.next(defaults);
  assert.ok(journey.item, 'session must advance to a next item, not dead-end');
  // A fresh Journey over the same store/journal restores the paused session.
  const resumed = new Journey(pack, store, journal, clock, () => 'uuid-x');
  await resumed.load();
  assert.equal(resumed.events.length, 1);
  assert.ok(resumed.item, 'saved session item must restore');
});

test('audio availability degrades gracefully: no assets shipped, assessment never falls back to previews', () => {
  assert.deepEqual(usableAudio(null), []);
  assert.deepEqual(usableAudio({assets: [{bad: 1}]}), []);
  assert.deepEqual(usablePracticeAudio(undefined), []);
  assert.deepEqual(playbackCandidates('assessment', undefined, undefined, undefined), []);
  assert.deepEqual(playbackCandidates('practice', undefined, undefined, undefined), [{kind: 'device'}]);
});

test('Mandarin-specific handling: Pinyin tone equivalence is exact, Hanzi hint matches unit transliteration', () => {
  assert.equal(matchesPinyin('ni3 hao3', ['nǐ hǎo']), true);
  assert.equal(matchesPinyin('nǐ hǎo', ['nǐ hǎo']), true);
  assert.equal(matchesPinyin('ni2 hao3', ['nǐ hǎo']), false, 'wrong tone must not match');
  const units = new Map(pack.units.map(u => [u.id, u]));
  for (const e of pack.exercises) {
    const unit = units.get(pack.competencies.find(c => c.id === e.competencyIds[0]).unitId);
    assert.equal(e.hint, unit.transliteration, `${e.id} hint must match ${unit.id} transliteration`);
  }
});
