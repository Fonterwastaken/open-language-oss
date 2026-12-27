import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scaffold,inspect} from '../packages/sdk/pack.mjs';
import {chooseNext,evaluateDetailed,replay} from '../dist/packages/learning-runtime/src/index.js';
import {validatePack} from '../dist/packages/language-ir/src/index.js';
const pack=scaffold({id:'demo-es',targetLanguage:'es',script:'Latn',form:'hola',gloss:'hello',author:'Open Language'});
test('pack SDK and independent recall flow',()=>{assert.equal(inspect(pack).publicationReady,false);const e=chooseNext(pack,replay(pack,[]),Date.now());assert.ok(e);assert.equal(evaluateDetailed(pack,e,'hola',false).correct,true);assert.equal(evaluateDetailed(pack,e,'adiós',false).correct,false)});
test('bad pack is rejected',()=>{assert.throws(()=>validatePack({...pack,competencies:[{...pack.competencies[0],prerequisites:['missing']}]}))});
