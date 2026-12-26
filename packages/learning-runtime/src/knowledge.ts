import {hasAuthoredPinyin,pinyinKey} from './pinyin.js';
import type {Exercise,Pack} from '../../language-ir/src/index.js';
import type {Evidence,Decision,LearnerState} from './index.js';
import {DAY,dueAt,emptyMemory,review,retrievability,type Memory} from './memory.js';
export type ResponseForm='choice'|'hanzi'|'pinyin'|'other'|'empty';
export type Channel='recognition'|'hanzi'|'pinyin'|'written'|'context'|'reading'|'spelling'|'unknown';
export type ChannelState={attempts:number;correct:number;distinct:string[];memory:Memory;lastExposure:number|null;delayedDays:number;latestCorrect:boolean|null};
export type KnowledgeProfile=Partial<Record<Channel,ChannelState>>;
const mandarin=(pack:Pack)=>/^(cmn|zh)(-|$)/i.test(pack.targetLanguage);
const hanzi=(s:string)=>/^[\p{Script=Han}\p{P}\s]+$/u.test(s)&&/\p{Script=Han}/u.test(s);
const roman=(s:string)=>/^[a-züv\p{M}1-5\s'’:\p{P}]+$/iu.test(s.normalize('NFD'))&&/[a-z]/i.test(s);
export function classifyResponse(pack:Pack,e:Exercise,response:string):ResponseForm{
 if(!response.trim())return 'empty';
 if(e.choices)return 'choice';
 if(mandarin(pack)&&hanzi(response.normalize('NFKC')))return 'hanzi';
 if(mandarin(pack)&&hasAuthoredPinyin(e)&&pinyinKey(response))return 'pinyin';
 return 'other';
}
/** Legacy records do not contain the input. Only infer format when all valid
 * answers constrain it; never infer Hanzi from an answer bank allowing pinyin. */
export function observedForm(pack:Pack,e:Exercise,v:Evidence):ResponseForm|'unknown'{
 if(v.responseForm){if(e.choices)return 'choice';if(v.correct&&mandarin(pack)){if(v.responseForm==='hanzi'&&!e.answers.some(hanzi))return 'unknown';if(v.responseForm==='pinyin'&&!hasAuthoredPinyin(e))return 'unknown';if(v.responseForm==='choice'||v.responseForm==='empty')return 'unknown'}return v.responseForm;}
 if(e.choices)return 'choice';
 if(v.correct&&mandarin(pack)&&e.answers.length&&e.answers.every(hanzi))return 'hanzi';
 if(!mandarin(pack))return 'other';
 return 'unknown';
}
export function suppliedLexicalReading(e:Exercise){return e.id.startsWith('r47.lexical-form.')||e.id.startsWith('core.form-recall-v1.')&&e.prompt.includes('Citation pinyin:')}
export function candidateChannels(pack:Pack,e:Exercise):Channel[]{
 if(suppliedLexicalReading(e))return ['spelling'];
 if(e.readingStoryId)return ['reading'];
 if(e.choices)return ['recognition'];
 if(e.scenario||e.courseVariant||e.immersiveCue)return ['context'];
 if(!mandarin(pack))return ['written'];
 if(e.answers.some(hanzi)){const channels:Channel[]=['hanzi'];if(e.answers.some(a=>!hanzi(a)&&roman(a)))channels.push('pinyin');return channels}
 return hasAuthoredPinyin(e)?['pinyin']:['written'];
}
function observedChannels(pack:Pack,e:Exercise,v:Evidence):Channel[]{
 if(e.readingStoryId)return ['reading'];
 if(e.choices)return ['recognition'];
 const form=observedForm(pack,e,v);const channel:Channel=form==='hanzi'?'hanzi':form==='pinyin'?'pinyin':form==='other'?'written':'unknown';
 if(form==='empty')return [];
 if(suppliedLexicalReading(e))return form==='hanzi'?['spelling']:[]; // skipped tasks do not diagnose a particular format
 return (e.scenario||e.courseVariant||e.immersiveCue)&&channel!=='unknown'?[channel,'context']:[channel];
}
const initial=():ChannelState=>({attempts:0,correct:0,distinct:[],memory:emptyMemory(),lastExposure:null,delayedDays:0,latestCorrect:null});
export function updateKnowledge(profile:KnowledgeProfile,pack:Pack,e:Exercise,v:Evidence,priorExposure:number|null=null){
 if(e.partition==='assessment'||e.guidedStage||e.probeFor?.length||v.hintsUsed||(v.confidence??1)<.7)return;
 for(const channel of observedChannels(pack,e,v)){
  const s=profile[channel]??=initial(),prior=s.lastExposure,wasCorrect=s.latestCorrect===true;
  const lastRecordedExposure=prior===null?null:Math.max(prior,priorExposure??prior);
  s.attempts++;s.lastExposure=v.at;s.latestCorrect=v.correct;
  if(v.correct){s.correct++;if(!s.distinct.includes(e.id))s.distinct.push(e.id);if(wasCorrect&&lastRecordedExposure!==null&&v.at-lastRecordedExposure>=DAY)s.delayedDays=Math.max(s.delayedDays,Math.floor((v.at-lastRecordedExposure)/DAY))}
  if(!v.correct)s.delayedDays=0;
  if(channel!=='unknown')s.memory=review(s.memory,v.at,v.correct,false);
 }
}
export function dimensionStatus(s:ChannelState|undefined,now:number){
 if(!s?.attempts)return 'Not checked';
 if(s.latestCorrect===false)return 'Needs practice';
 if(!s.correct)return 'In practice';
 if(s.delayedDays>=7)return 'Recalled after a week';
 if(s.delayedDays>=1)return 'Recalled on another day';
 if(s.distinct.length>=2)return dueAt(s.memory)<=now?'Ready to revisit':'Recalled independently';
 return 'Recalled once';
}
/** A bounded re-ranking prior, not a measured learning gain. Only adjust
 * eligible exercises; the lesson, prerequisites and repair policy still win.
 * For mixed accepted formats, prefer Hanzi-only prompts when Hanzi is weak. */
export function dimensionRank(pack:Pack,state:LearnerState,candidates:Decision[],now:number){
 return candidates.map(d=>{
  const e=d.exercise;if(e.guidedStage||e.probeFor?.length||e.partition==='assessment')return d;
  const channels=candidateChannels(pack,e);
  const values=e.competencyIds.map(id=>{
   const profile=state[id].knowledge??{};
   if(channels.length>1)return 0; // a mixed-format task cannot guarantee a particular channel
   const c=channels[0],s=profile[c];if(!s?.attempts)return .25;
   return s.latestCorrect===false?.4:Math.max(0,.85-retrievability(s.memory,now))*.4;
  });
  const gain=values.length?values.reduce((a,b)=>a+b,0)/values.length:0;
  return {...d,score:d.score*(1+gain)};
 }).sort((a,b)=>b.score-a.score||a.exercise.id.localeCompare(b.exercise.id));
}

/** A separate productive memory can be due while recognition is still strong. */
export function channelDue(profile:KnowledgeProfile,now:number,channels?:readonly Channel[]){
 return (Object.keys(profile) as Channel[]).some(c=>c!=='unknown'&&(!channels||channels.includes(c))&&!!profile[c]?.correct&&dueAt(profile[c]!.memory)<=now);
}
export function formatLabel(form:ResponseForm|'unknown'){
 return form==='hanzi'?'Chinese characters':form==='pinyin'?'Pinyin':form==='unknown'?'Earlier written recall · notation not recorded':form==='choice'?'Recognition':'Written response';
}

