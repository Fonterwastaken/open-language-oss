import { readFile } from 'node:fs/promises';
import { validatePack } from '../dist/packages/language-ir/src/index.js';
import { chooseNext, replay, rankCandidates, evaluate, POLICY_VERSION } from '../dist/packages/learning-runtime/src/index.js';
import { MemoryStore } from '../dist/packages/storage/src/index.js';
const pack=validatePack(JSON.parse(await readFile(new URL('mandarin-demo.json',import.meta.url),'utf8')));
const store=new MemoryStore();
const start=1_800_000_000_000;
let seen=[];
for(let i=0;i<3;i++){
  const now=start+i*30_000;
  const exercise=chooseNext(pack,replay(pack,await store.list()),now,seen);
  if(!exercise)break;
  seen.push(exercise.id);
  const answer=exercise.answers[0];
  const correct=evaluate(pack,exercise,answer);
  await store.append({id:'demo-'+i,packId:pack.id,packVersion:pack.version,exerciseId:exercise.id,at:now,correct,hintsUsed:0,durationMs:3000,policyVersion:POLICY_VERSION,responseForm:'hanzi'});
  console.log(exercise.prompt+' -> '+answer+' ('+(correct?'correct':'incorrect')+')');
}
const events=await store.list();
const next=rankCandidates(pack,replay(pack,events),start+86_400_000)[0];
console.log('Stored events:',events.length);
console.log('Next-day recommendation:',next?.exercise.id??'none',next?.reason??'');

