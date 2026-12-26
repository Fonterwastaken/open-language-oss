import type {Exercise,Pack} from '../../language-ir/src/index.js';
import {DAY,packEvidenceIndex,validateEvidence,type Decision,type Evidence,type LearnerState} from '../../learning-runtime/src/index.js';
import {observedForm,suppliedLexicalReading} from '../../learning-runtime/src/knowledge.js';
import {hasAuthoredPinyin} from '../../learning-runtime/src/pinyin.js';
import {courseEligible} from './course.js';
import {independentCueKey as cue} from './independent-cue.js';
const typed=(e:Exercise)=>e.partition==='practice'&&!e.guidedStage&&!e.probeFor?.length&&!e.choices&&e.type!=='recognize'&&!suppliedLexicalReading(e)&&e.competencyIds.length===1;
type Notation='hanzi'|'pinyin';
type Followup={skillId:string;source:Exercise;failedAt:number;lastExposure:number;form:Notation|null;cues:Map<Notation,Set<string>>;recoveredAt:number|null;weekAt:number|null;monthAt:number|null};
export type RepairFollowup={skillId:string;source:Exercise;form:Notation|null;stage:'finish-repair'|'week'|'month'|'done';dueAt:number;recoveredAt:number|null;weekAt:number|null;monthAt:number|null;lastExposure:number;matchedCues:{hanzi:string[];pinyin:string[]}};
/** Conservative targeted-practice evidence. A success after a seven/thirty-day
 * gap is not proof of no off-app exposure, proficiency, or generalized skill. */
export function repairFollowups(pack:Pack,events:readonly Evidence[],now:number):RepairFollowup[]{
 if(!/^(cmn|zh)(-|$)/i.test(pack.targetLanguage))return [];
 const {byId}=packEvidenceIndex(pack),rows=new Map<string,Followup>(),seen=new Set<string>();
 for(const v of events.slice().sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){
  if(v.at>now||seen.has(v.id)||!validateEvidence(v,pack,byId))continue;seen.add(v.id);const e=byId.get(v.exerciseId)!;
  // All recorded practice of the targeted competency counts as an exposure,
  // even a choice, hint, unsupported response, or reserved check.
  const prior=new Map(e.competencyIds.map(id=>[id,rows.get(id)?.lastExposure]));
  for(const id of e.competencyIds){const row=rows.get(id);if(row)row.lastExposure=v.at;}
  if(!typed(e)||v.hintsUsed||(v.confidence??1)<.7)continue;
  const id=e.competencyIds[0],form=observedForm(pack,e,v),current=rows.get(id);
  if(!v.correct){
   if(!['hanzi','pinyin','empty','unknown'].includes(form))continue;
   rows.set(id,{skillId:id,source:e,failedAt:v.at,lastExposure:v.at,form:form==='hanzi'||form==='pinyin'?form:null,cues:new Map(),recoveredAt:null,weekAt:null,monthAt:null});continue;
  }
  if(!current||(form!=='hanzi'&&form!=='pinyin')||current.form&&current.form!==form||cue(e)===cue(current.source))continue;
  const previous=prior.get(id),gap=previous===undefined?0:v.at-previous;
  if(current.recoveredAt!==null){
   if(gap>=7*DAY)current.weekAt??=v.at;
   if(gap>=30*DAY)current.monthAt??=v.at;
  }else{
   const cues=current.cues.get(form)??new Set<string>();cues.add(cue(e));current.cues.set(form,cues);
   if(cues.size>=2){current.form=form;current.recoveredAt=v.at;}
  }
 }
 return [...rows.values()].map(r=>{
  const stage:RepairFollowup['stage']=r.recoveredAt===null?'finish-repair':r.weekAt===null?'week':r.monthAt===null?'month':'done';
  const days=stage==='finish-repair'?1:stage==='week'?7:stage==='month'?30:0;
  return {skillId:r.skillId,source:r.source,form:r.form,stage,dueAt:(stage==='finish-repair'?r.failedAt:r.lastExposure)+days*DAY,recoveredAt:r.recoveredAt,weekAt:r.weekAt,monthAt:r.monthAt,lastExposure:r.lastExposure,matchedCues:{hanzi:[...(r.cues.get('hanzi')??[])],pinyin:[...(r.cues.get('pinyin')??[])]}};
 }).sort((a,b)=>a.dueAt-b.dueAt||a.skillId.localeCompare(b.skillId));
}
export function dueRepairFollowup(pack:Pack,state:LearnerState,candidates:readonly Decision[],events:readonly Evidence[],now:number):{followup:RepairFollowup;exercise:Exercise}|undefined{
 for(const f of repairFollowups(pack,events,now).filter(r=>r.stage!=='done'&&r.dueAt<=now)){
  const pool=candidates.filter(d=>{const e=d.exercise;return typed(e)&&e.competencyIds[0]===f.skillId&&cue(e)!==cue(f.source)&&courseEligible(pack,e,state)&&(f.form==='hanzi'?e.answers.some(a=>/\p{Script=Han}/u.test(a)):f.form==='pinyin'?hasAuthoredPinyin(e):true)});
  const forms=(e:Exercise)=>{const a:Notation[]=[];if(e.answers.some(v=>/\p{Script=Han}/u.test(v)))a.push('hanzi');if(hasAuthoredPinyin(e))a.push('pinyin');return f.form?a.filter(v=>v===f.form):a};
  const advances=(e:Exercise)=>forms(e).length>0&&!f.matchedCues.hanzi.includes(cue(e))&&!f.matchedCues.pinyin.includes(cue(e));
  const workingForm=f.form??(f.matchedCues.hanzi.length&&!f.matchedCues.pinyin.length?'hanzi':f.matchedCues.pinyin.length&&!f.matchedCues.hanzi.length?'pinyin':null);
  const sameNotation=(e:Exercise)=>workingForm?forms(e).includes(workingForm):false;
  const eligible=f.stage==='finish-repair'?pool.filter(d=>advances(d.exercise)):pool;
  const best=eligible.sort((a,b)=>Number(sameNotation(b.exercise))-Number(sameNotation(a.exercise))||Number(!!b.exercise.immersiveCue||!!b.exercise.courseVariant)-Number(!!a.exercise.immersiveCue||!!a.exercise.courseVariant)||b.score-a.score)[0];
  if(best)return {followup:f,exercise:best.exercise};
 }
}

