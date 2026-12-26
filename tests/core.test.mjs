import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validatePack } from '../dist/packages/language-ir/src/index.js';
import { evaluate, replay, chooseNext, rankCandidates, validateEvidence, POLICY_VERSION } from '../dist/packages/learning-runtime/src/index.js';
import { emptyMemory, review, retrievability, DAY } from '../dist/packages/learning-runtime/src/memory.js';
import { MemoryStore, mergeJournal } from '../dist/packages/storage/src/index.js';
import { surfaceTones } from '../dist/packages/speech-core/src/sandhi.js';
const raw=JSON.parse(await readFile(new URL('../examples/mandarin-demo.json',import.meta.url),'utf8'));
const pack=validatePack(raw), now=1_800_000_000_000;
const event=(id='a',extra={})=>({id,packId:pack.id,packVersion:pack.version,exerciseId:'hello-1',at:now,correct:true,hintsUsed:0,durationMs:2000,policyVersion:POLICY_VERSION,responseForm:'hanzi',...extra});
test('validates original example and rejects cyclic prerequisites',()=>{assert.equal(pack.units.length,2);const bad=structuredClone(raw);bad.competencies[0].prerequisites=['thanks-recall'];assert.throws(()=>validatePack(bad),/Cycle/);});
test('does not expose ineligible prerequisite exercises',()=>{const initial=replay(pack,[]);const ids=rankCandidates(pack,initial,now).map(x=>x.exercise.id);assert.ok(ids.includes('hello-1'));assert.ok(!ids.includes('thanks-1'));assert.match(chooseNext(pack,initial,now).id,/^hello-/);});
test('answer evaluation rejects unrelated answer',()=>{assert.equal(evaluate(pack,pack.exercises[0],'你好'),true);assert.equal(evaluate(pack,pack.exercises[0],'谢谢'),false);});
test('guided exposure does not count as successful retrieval',()=>{const m=emptyMemory();assert.deepEqual(review(m,now,true,true),m);const recalled=review(m,now,true,false);assert.equal(recalled.reviews,1);assert.ok(retrievability(recalled,now+DAY)<retrievability(recalled,now));});
test('event validation and replay are deterministic',()=>{const e=event();assert.equal(validateEvidence(e,pack),true);assert.equal(validateEvidence({...e,packId:'unknown'},pack),false);assert.deepEqual(replay(pack,[e]),replay(pack,[e]));assert.equal(replay(pack,[e])['hello-recall'].attempts,1);});
test('journal idempotence and conflict protection',async()=>{const s=new MemoryStore();const e=event();await s.append(e);await s.append(e);assert.equal((await s.list()).length,1);await assert.rejects(s.append({...e,correct:false}),/Conflicting event ID/);assert.throws(()=>mergeJournal([e],[{...e,correct:false}]),/Conflicting event ID/);});
test('bounded Mandarin tone helper preserves citation tones',()=>{const out=surfaceTones([{tone:3},{tone:3}]);assert.deepEqual(out.map(x=>x.citation),[3,3]);assert.deepEqual(out.map(x=>x.expected),[2,3]);});

