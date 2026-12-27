// Regression tests for the principled anti-starvation adaptive scheduling
// policy in packages/learning-runtime/src/index.ts.
// Verifies structural guarantees and deterministic synthetic simulations;
// NOT evidence of human learning efficacy.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAY,
  POLICY_VERSION,
  chooseNext,
  demonstrated,
  dueAt,
  introduced,
  rankCandidates,
  replay,
  assessmentCandidates,
} from '../dist/packages/learning-runtime/src/index.js';
import {validatePack} from '../dist/packages/language-ir/src/index.js';

function makeSyntheticPack(numCompetencies = 30) {
  const units = [];
  const competencies = [];
  const exercises = [];
  for (let i = 0; i < numCompetencies; i++) {
    const id = `skill-${String(i).padStart(3, '0')}`;
    units.push({id: `u-${i}`, kind: 'lexeme', form: `w${i}`, gloss: `word ${i}`});
    competencies.push({
      id,
      label: `Skill ${i}`,
      modality: 'recall',
      weight: 1,
      prerequisites: i >= 20 ? [`skill-${String(i - 20).padStart(3, '0')}`] : [],
      unitId: `u-${i}`,
    });
    for (let v = 0; v < 2; v++) {
      exercises.push({
        id: `ex-${i}-${v}`,
        type: 'recall',
        prompt: `Prompt ${v} for word ${i}`,
        answers: [`w${i}`],
        hint: `Starts with w${i}`,
        explanation: `The target word is w${i}.`,
        competencyIds: [id],
        partition: 'practice',
        durationSec: 15,
        contextId: `ctx-${i}-${v}`,
      });
    }
    exercises.push({
      id: `assess-${i}`,
      type: 'recall',
      prompt: `Novel assessment for word ${i}`,
      answers: [`w${i}`],
      hint: `Unseen prompt`,
      explanation: `Assessment word is w${i}.`,
      competencyIds: [id],
      partition: 'assessment',
      durationSec: 20,
      contextId: `assess-ctx-${i}`,
    });
  }
  return validatePack({
    schemaVersion: 1,
    id: 'synthetic-scheduler-test',
    title: 'Synthetic Scheduler Test',
    script: 'Latin',
    version: '0.1.0',
    sourceLanguage: 'en',
    targetLanguage: 'en',
    teachingLocale: 'en',
    direction: 'ltr',
    normalization: {caseFold: true, ignorePunctuation: true},
    provenance: {author: 'Open Language tests', license: 'Apache-2.0', reviewStatus: 'draft'},
    units,
    competencies,
    exercises,
  });
}

test('anti-starvation: decayed demonstrated items do not permanently starve new acquisition', () => {
  const pack = makeSyntheticPack(40);
  const events = [];
  let n = 0;
  // Demonstrate the first 20 competencies on day 0.
  for (let i = 0; i < 20; i++) {
    for (let v = 0; v < 2; v++) {
      events.push({
        id: `e-${++n}`,
        packId: pack.id,
        packVersion: pack.version,
        exerciseId: `ex-${i}-${v}`,
        at: i * 10000 + v * 1000,
        correct: true,
        hintsUsed: 0,
        durationMs: 10000,
        policyVersion: POLICY_VERSION,
      });
    }
  }
  // Fast-forward 90 days so every demonstrated item is heavily overdue (r ≈ 0).
  const now = 90 * DAY;
  const state = replay(pack, events);
  for (let i = 0; i < 20; i++) {
    assert.equal(demonstrated(state[`skill-${String(i).padStart(3, '0')}`]), true);
    assert.ok(dueAt(state[`skill-${String(i).padStart(3, '0')}`].memory) <= now);
  }
  const ranked = rankCandidates(pack, state, now, []);
  const top = ranked[0].exercise;
  const picksNew = top.competencyIds.some(id => state[id].attempts === 0);
  assert.equal(picksNew, true, `expected unvisited skill to outscore decayed demonstrated review, got ${top.id}`);
});

test('long-break return: forgotten demonstrated item triggers repair priority', () => {
  const pack = makeSyntheticPack(10);
  const events = [];
  let n = 0;
  // Demonstrate skill-000, fast-forward 60 days, then fail a review.
  for (let v = 0; v < 2; v++) {
    events.push({
      id: `e-${++n}`,
      packId: pack.id,
      packVersion: pack.version,
      exerciseId: `ex-0-${v}`,
      at: v * 1000,
      correct: true,
      hintsUsed: 0,
      durationMs: 10000,
      policyVersion: POLICY_VERSION,
    });
  }
  events.push({
    id: `e-${++n}`,
    packId: pack.id,
    packVersion: pack.version,
    exerciseId: 'ex-0-0',
    at: 60 * DAY,
    correct: false,
    hintsUsed: 0,
    durationMs: 12000,
    policyVersion: POLICY_VERSION,
  });
  const state = replay(pack, events);
  const next = chooseNext(pack, state, 60 * DAY + 5000);
  assert.ok(next, 'chooseNext must return an exercise');
  assert.deepEqual(next.competencyIds, ['skill-000'], 'forgotten skill must be repaired before new acquisition');
});

test('review interleaving: consecutive reviews of demonstrated skills activate anti-starvation boost', () => {
  const pack = makeSyntheticPack(10);
  const events = [];
  let n = 0;
  for (let i = 0; i < 4; i++) {
    for (let v = 0; v < 2; v++) {
      events.push({
        id: `e-${++n}`,
        packId: pack.id,
        packVersion: pack.version,
        exerciseId: `ex-${i}-${v}`,
        at: i * 10000 + v * 1000,
        correct: true,
        hintsUsed: 0,
        durationMs: 10000,
        policyVersion: POLICY_VERSION,
      });
    }
  }
  const now = 45 * DAY;
  const state = replay(pack, events);
  const withoutExclude = rankCandidates(pack, state, now, []).find(d => d.exercise.competencyIds.includes('skill-005'));
  const afterTwoReviews = rankCandidates(pack, state, now, ['ex-0-0', 'ex-1-0']).find(d => d.exercise.competencyIds.includes('skill-005'));
  assert.ok(withoutExclude && afterTwoReviews);
  assert.ok(
    afterTwoReviews.score > withoutExclude.score,
    `expected anti-starvation boost after 2 consecutive demonstrated reviews (${afterTwoReviews.score} > ${withoutExclude.score})`,
  );
});

test('full-course reachability: perfect learner reaches 100% demonstration and unseen transfer', () => {
  const pack = makeSyntheticPack(30);
  const events = [];
  let n = 0;
  let day = 0;
  let seen = [];
  const maxAttempts = 120; // 30 skills * 2 exercises = 60 min floor
  for (let i = 0; i < maxAttempts; i++) {
    if (i % 6 === 0 && i > 0) { day++; seen = []; }
    const now = day * DAY + (i % 6) * 60000;
    const state = replay(pack, events);
    if (Object.values(state).every(demonstrated)) break;
    const e = chooseNext(pack, state, now, seen);
    assert.ok(e, `chooseNext returned null at attempt ${i}`);
    seen.push(e.id);
    events.push({
      id: `sim-${++n}`,
      packId: pack.id,
      packVersion: pack.version,
      exerciseId: e.id,
      at: now,
      correct: true,
      hintsUsed: 0,
      durationMs: 10000,
      policyVersion: POLICY_VERSION,
    });
  }
  const final = replay(pack, events);
  const dem = Object.values(final).filter(demonstrated).length;
  assert.equal(dem, pack.competencies.length, `expected all ${pack.competencies.length} competencies demonstrated, got ${dem}`);
  assert.equal(Object.values(final).filter(introduced).length, pack.competencies.length);
  const assess = assessmentCandidates(pack, final, (day + 2) * DAY);
  assert.equal(assess.length, pack.competencies.length, 'every demonstrated skill must unlock its unseen assessment');
});
