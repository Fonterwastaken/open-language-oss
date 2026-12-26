import type {Exercise,Pack} from '../../language-ir/src/index.js';
import {validateEvidence,packEvidenceIndex,type Evidence,type Decision,type LearnerState} from '../../learning-runtime/src/index.js';
import {hasAuthoredPinyin,pinyinKey,matchesPinyin} from '../../learning-runtime/src/pinyin.js';
import {observedForm,suppliedLexicalReading} from '../../learning-runtime/src/knowledge.js';
import {courseEligible} from './course.js';
const tone=/[\u0304\u0301\u030c\u0300]/gu;
const base=(s:string)=>s.normalize('NFD').replace(tone,'').normalize('NFC');
const toneSignature=(s:string)=>Array.from(s.normalize('NFC')).map(c=>c.normalize('NFD').match(tone)?.join('')??'');
const typed=(e:Exercise)=>e.partition==='practice'&&!e.guidedStage&&!e.probeFor?.length&&!e.choices&&e.type!=='recognize'&&!suppliedLexicalReading(e)&&e.competencyIds.length===1;
const cue=(e:Exercise)=>e.prompt.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
export type FeedbackDiagnosis={kind:'authored'|'pinyin-tone'|'not-recalled'|'uncertain';title:string;detail:string;given?:string;expected?:string};
/** A literal comparison of written pinyin with a checked transcription. Never
 * infer pronunciation, a grammatical cause, or semantic validity from similarity. */
export function feedbackDiagnosis(pack:Pack,e:Exercise,response:string,result:Pick<Evidence,'correct'|'confidence'|'errorIds'>):FeedbackDiagnosis|undefined{
 if(e.partition!=='practice'||result.correct||e.guidedStage)return;
 if(!response.trim())return {kind:'not-recalled',title:'Not recalled yet',detail:'Read the example. A different independent cue can check whether you can recall it.'};
 const matches=(e.errorPatterns??[]).filter(p=>result.errorIds?.includes(p.id));
 // Older authored grammar contrasts have an explanation but no per-pattern
 // feedback. Show the taught rule, without claiming a more specific cause.
 if((result.confidence??1)>=.7&&matches.length){
  if(matches.length===1&&matches[0].feedback?.trim())return {kind:'authored',title:'Compare this distinction',detail:matches[0].feedback};
  if(e.type==='construct'&&e.explanation.trim())return {kind:'authored',title:matches.length===1?'Review the taught pattern':'Review these possible distinctions',detail:e.explanation};
 }
 if(/^(cmn|zh)(-|$)/i.test(pack.targetLanguage)&&hasAuthoredPinyin(e)&&!/\p{Script=Han}/u.test(response)&&!matchesPinyin(response,e.answers)){
  const input=pinyinKey(response);
  if(input){
   const possibilities=e.answers.map(a=>({a,k:pinyinKey(a)})).filter(x=>x.k&&base(x.k.flat)===base(input.flat)&&input.boundaries.every(b=>x.k!.boundaries.includes(b)));
   const keys=new Set(possibilities.map(x=>x.k!.flat));
   if(keys.size===1&&possibilities.length&&possibilities.every(x=>JSON.stringify(x.k!.boundaries)===JSON.stringify(possibilities[0].k!.boundaries))){
    const expected=possibilities[0],sig=toneSignature(expected.k!.flat),given=toneSignature(input.flat),diff=sig.reduce((n,x,i)=>n+Number(x!==given[i]),0);
    if(diff>0)return {kind:'pinyin-tone',title:'Written tone marks differ',detail:'The letters match a checked pinyin form, but the written tone marks do not. This checks notation, not your spoken pronunciation.',given:response,expected:expected.a};
   }
  }
 }
 if((result.confidence??1)<.7)return {kind:'uncertain',title:'I cannot verify this answer',detail:'Your wording may be valid. This answer is not a confirmed error; another checked example can provide clearer evidence.'};
}
export function uncertainCheck(pack:Pack,state:LearnerState,candidates:readonly Decision[],seen:readonly string[],events:readonly Evidence[]):Exercise|undefined{
 const {byId}=packEvidenceIndex(pack),unique=new Map<string,Evidence>();
 for(const v of events)if(validateEvidence(v,pack,byId))unique.set(v.id,v);
 const rows=[...unique.values()].sort((a,b)=>b.at-a.at||b.id.localeCompare(a.id)),last=rows[0];if(!last||last.correct||last.hintsUsed||(last.confidence??1)>=.7)return;
 const e=byId.get(last.exerciseId)!;if(!typed(e)||!seen.includes(e.id))return;
 const form=observedForm(pack,e,last);if(form!=='hanzi'&&form!=='pinyin')return;
 const sid=e.competencyIds[0];
 // Only one immediate clarification per skill and session. No forced retry loop.
 if(rows.slice(1).some(v=>(v.confidence??1)<.7&&!v.correct&&byId.get(v.exerciseId)?.competencyIds.includes(sid)))return;
 return candidates.filter(({exercise:q})=>typed(q)&&q.competencyIds[0]===sid&&!seen.includes(q.id)&&cue(q)!==cue(e)&&courseEligible(pack,q,state)&&(form==='hanzi'?q.answers.some(a=>/\p{Script=Han}/u.test(a)):hasAuthoredPinyin(q))).sort((a,b)=>Number(!!a.exercise.courseVariant||!!a.exercise.immersiveCue)-Number(!!b.exercise.courseVariant||!!b.exercise.immersiveCue)||b.score-a.score)[0]?.exercise;
}

