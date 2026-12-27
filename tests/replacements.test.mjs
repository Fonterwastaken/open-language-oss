// Regression tests for the 2026-12-27 synthetic replacements of the 12
// previously unresolved embedded-text modules (see
// docs/PROVENANCE-REPLACEMENTS.md). IDs, graph structure and mission maps
// from the previous snapshot are preserved; wording is newly authored.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validatePack} from '../dist/packages/language-ir/src/index.js';
import {validateDialogue, DialogueRun, dialogues} from '../dist/packages/learner-experience/src/dialogue.js';
import {domainDialogues, domainMissions} from '../dist/packages/learner-experience/src/domain-dialogues.js';
import {extendedDialogues, extendedMissionOptions} from '../dist/packages/learner-experience/src/extended-dialogues.js';
import {r47Dialogues, r47Missions} from '../dist/packages/learner-experience/src/r47-dialogues.js';
import {foundationDialogues, foundationMissions, objectiveDialogues} from '../dist/packages/learner-experience/src/r47-foundations.js';
import {domainPassages} from '../dist/packages/learner-experience/src/domain-reading.js';
import {immersivePassages} from '../dist/packages/learner-experience/src/immersive-reading.js';
import {extraReading} from '../dist/packages/learner-experience/src/reading-practice.js';
import {speakingTasks, speakingTopics} from '../dist/packages/learner-experience/src/speaking.js';
import {meaningContrasts} from '../dist/packages/learner-experience/src/meaning-contrasts.js';
import {characterFamily} from '../dist/packages/learner-experience/src/character-families.js';
import {repairIntent} from '../dist/packages/learner-experience/src/conversation-repair.js';

const pack = validatePack(JSON.parse(await readFile(new URL('../examples/mandarin-demo.json', import.meta.url), 'utf8')));

function runMission(dialogue, expected) {
  const run = new DialogueRun(dialogue);
  for (let guard = 0; guard < 20 && run.current; guard++) {
    const replyId = expected[run.current.id];
    assert.ok(replyId, `${dialogue.id}: no expected reply for turn ${run.current.id}`);
    const reply = run.current.replies.find(r => r.id === replyId);
    assert.ok(reply, `${dialogue.id}: turn ${run.current.id} has no reply ${replyId}`);
    const res = run.respond(reply.forms[0]);
    assert.equal(res.status, 'matched', `${dialogue.id}/${run.current?.id}: first authored form must match`);
  }
  assert.equal(run.current, null, `${dialogue.id}: mission path must complete`);
}

test('all 62 dialogues validate as graphs and every mission path completes', () => {
  assert.equal(dialogues.length, 62);
  for (const d of dialogues) validateDialogue(d);
  const byId = new Map(dialogues.map(d => [d.id, d]));
  for (const [did, missions] of Object.entries(domainMissions))
    for (const m of missions) runMission(byId.get(did), m.expected);
  for (const [did, missions] of Object.entries(extendedMissionOptions))
    for (const m of missions) runMission(byId.get(did), m.expected);
  for (const [did, missions] of Object.entries(r47Missions))
    for (const m of missions) runMission(byId.get(did), m.expected);
  for (const [did, missions] of Object.entries(foundationMissions))
    for (const m of missions) runMission(byId.get(did), m.expected);
});

test('preserved identifiers: domain scenarios, passages, dialogues, objectives', () => {
  assert.deepEqual(domainDialogues.map(d => d.id), [
    'pharmacy-help','lost-property','ticket-office','checkout-bill','return-shop','meal-problem','meeting-change','interview-job','apartment-viewing','technical-help','airport-checkin','airport-delay','taxi-ride','bus-route','bank-counter','post-office','market-bargain','clothing-fit','haircut','laundry-service','library-loan','course-enrolment','school-absence','study-partner','work-deadline','project-feedback','customer-support','doctor-appointment','sports-registration','museum-visit','concert-tickets','weather-plan','family-invitation','friend-disagreement','language-exchange','online-order','rent-repair','community-event','environment-discussion',
  ]);
  assert.deepEqual(domainPassages.map(p => p.id), [
    'domain-life-01','domain-life-02','domain-life-03','domain-life-04','domain-life-05','domain-life-06','domain-life-07','domain-life-08',
    'domain-travel-01','domain-travel-02','domain-travel-03','domain-travel-04','domain-travel-05','domain-travel-06','domain-travel-07','domain-travel-08',
    'domain-study-01','domain-study-02','domain-study-03','domain-study-04','domain-study-05','domain-study-06','domain-study-07','domain-study-08',
    'domain-work-01','domain-work-02','domain-work-03','domain-work-04','domain-work-05','domain-work-06','domain-work-07','domain-work-08',
    'domain-services-01','domain-services-02','domain-services-03','domain-services-04','domain-services-05','domain-services-06','domain-services-07','domain-services-08',
    'domain-wellbeing-01','domain-wellbeing-02','domain-wellbeing-03','domain-wellbeing-04','domain-wellbeing-05','domain-wellbeing-06','domain-wellbeing-07','domain-wellbeing-08',
    'domain-people-01','domain-people-02','domain-people-03','domain-people-04','domain-people-05','domain-people-06','domain-people-07','domain-people-08',
    'domain-community-01','domain-community-02','domain-community-03','domain-community-04','domain-community-05','domain-community-06','domain-community-07','domain-community-08',
  ]);
  assert.deepEqual(immersivePassages.map(p => p.id), [
    'xiaoyu-first-day','xiaoming-weekend-story','xiaoyu-train-story','xiaoyu-hotel-story','xiaoming-meal-story','xiaoming-lost-key','xiaoyu-health','xiaoming-language',
  ]);
  for (const id of ['cafe','meet','plans','greetings','shop','school','travel','xiaoyu-hotel','xiaoyu-station','xiaoming-meal','xiaoming-weekend','r47-cafe-sold-out','r47-first-visit'])
    assert.ok(dialogues.some(d => d.id === id), `missing dialogue ${id}`);
  assert.equal(Object.keys(objectiveDialogues).length, 20);
  for (const target of Object.values(objectiveDialogues))
    assert.ok(dialogues.some(d => d.id === target), `objective target missing: ${target}`);
});

test('reading set: 84 passages (6 source + 6 graded + 8 immersive + 64 domain), questions well-formed', () => {
  const all = extraReading(pack);
  assert.equal(all.length, 84);
  for (const p of all) {
    assert.ok(p.story.lines.length >= 2, p.story.id);
    assert.ok(p.questions.length >= 1, p.story.id);
    for (const q of p.questions) {
      assert.ok(q.answer >= 0 && q.answer < q.choices.length, `${p.story.id} answer index`);
      assert.ok(new Set(q.choices).size === q.choices.length, `${p.story.id} duplicate choices`);
    }
  }
});

test('speaking, contrasts, character families and repair phrases survive replacement', () => {
  assert.equal(speakingTopics.length, 8);
  assert.equal(speakingTasks.length, 24);
  assert.deepEqual(meaningContrasts.map(c => c.id), ['ability-permission','negation','aspect','two','identity-quality','question','location-motion','possessive']);
  const fakePack = {targetLanguage: 'zh-CN', units: [{form: '马'}, {form: '妈妈'}]};
  const fam = characterFamily(fakePack, '马');
  assert.ok(fam && fam.label.includes('马'), 'character family lookup must still work');
  assert.equal(repairIntent('请再说一遍好吗'), 'repeat');
  assert.equal(repairIntent('请说得慢一点'), 'slower');
  assert.equal(repairIntent('这是什么意思'), 'meaning');
});

test('content parity restorations: domain tiers, immersive lines, speaking needs, reply variants', () => {
  assert.equal(domainPassages.length, 64);
  for (const topic of ['life', 'travel', 'study', 'work', 'services', 'wellbeing', 'people', 'community']) {
    const mine = domainPassages.filter(p => p.id.startsWith('domain-' + topic + '-'));
    assert.deepEqual(mine.map(p => p.id), Array.from({length: 8}, (_, i) => 'domain-' + topic + '-' + String(i + 1).padStart(2, '0')));
    for (const p of mine) {
      assert.equal(p.lines.length, 3, p.id);
      assert.equal(p.questions.length, 2, p.id);
      for (const q of p.questions) assert.equal(q.choices.length, 3, p.id);
    }
  }
  const hanziCount = p => p.lines.map(l => l[0]).join('').match(/[\u4e00-\u9fff]/g)?.length ?? 0;
  const meanChars = suffix => {
    const list = domainPassages.filter(p => p.id.endsWith(suffix));
    return list.reduce((a, p) => a + hanziCount(p), 0) / list.length;
  };
  assert.ok(meanChars('-08') > meanChars('-03'), 'difficulty tier -08 must be longer on average than tier -03');
  for (const p of immersivePassages) assert.equal(p.lines.length, 5, p.id);
  assert.equal(speakingTasks.reduce((a, task) => a + task.needs.length, 0), 108);
  for (const d of dialogues) for (const turn of d.turns) for (const r of turn.replies)
    assert.ok(r.forms.length >= 2, d.id + '/' + turn.id + '/' + r.id + ' must keep at least two accepted forms');
});
