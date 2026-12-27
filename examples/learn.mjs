import {scaffold} from '../packages/sdk/pack.mjs';
import {replay,chooseNext,evaluateDetailed} from '../dist/packages/learning-runtime/src/index.js';
import {createInterface} from 'node:readline/promises';
const pack=scaffold({id:'demo-es',targetLanguage:'es',script:'Latn',form:'hola',gloss:'hello',author:'Open Language'});
const q=chooseNext(pack,replay(pack,[]),Date.now());
const rl=createInterface({input:process.stdin,output:process.stdout});
try{const answer=await rl.question(q.prompt+'\n> ');const result=evaluateDetailed(pack,q,answer,false);console.log(result.correct?'Correct.':'Not recognized by the finite answer bank. Reference: '+q.answers[0]);console.log('This is a minimal fixture, not a complete course or a speaking assessment.')}finally{rl.close()}
