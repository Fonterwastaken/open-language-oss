import type {Pack,Exercise} from '../../language-ir/src/index.js';
import {DAY,validateEvidence,type Evidence,type LearnerState} from '../../learning-runtime/src/index.js';
import {observedForm,suppliedLexicalReading} from '../../learning-runtime/src/knowledge.js';
type Notation='hanzi'|'pinyin';
type Channel={cues:Set<string>;contexts:Set<string>;lastCorrect:boolean;week:boolean;month:boolean;firstAt:number|null;lastAt:number};
type LexicalProfile={hanzi?:Channel;pinyin?:Channel;unknownRecall:boolean;formCues:Set<string>;lastExposure:number|null;revisit:boolean};
const norm=(s:string)=>s.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
import {independentCueKey} from './independent-cue.js';
const channel=():Channel=>({cues:new Set(),contexts:new Set(),lastCorrect:false,week:false,month:false,firstAt:null,lastAt:0});
/** Evidence is attributed only to exact lexical targets, not the words in a
 * sentence. Delays refer to recorded written tasks, not all language exposure.
 * Unknown legacy notation stays separate; never infer character knowledge. */
export function lexicalAcquisition(pack:Pack,events:readonly Evidence[]){
 const by=new Map(pack.exercises.map(e=>[e.id,e])),units=new Map(pack.units.map(u=>[u.id,u])),skills=new Map(pack.competencies.map(s=>[s.id,s.unitId]));
 const seen=new Set<string>(),out=new Map<string,LexicalProfile>();
 for(const v of events.slice().sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){
  if(seen.has(v.id)||!validateEvidence(v,pack,by))continue;seen.add(v.id);const e=by.get(v.exerciseId)!;
  const ids=new Set(e.competencyIds.map(id=>skills.get(id)));
  for(const id of ids){const u=units.get(id??'');if(!id||!u||!['lexeme','function','morpheme'].includes(u.kind))continue;
   const r:LexicalProfile=out.get(id)??{unknownRecall:false,formCues:new Set(),lastExposure:null,revisit:false};const previous=r.lastExposure;r.lastExposure=v.at;out.set(id,r);
   if(e.partition==='assessment'||e.guidedStage||e.probeFor?.length||e.choices||e.type==='recognize'||v.hintsUsed||(v.confidence??1)<.7||!e.answers.some(a=>norm(a)===norm(u.form)))continue;
   const form=observedForm(pack,e,v);
   // Spelling supplied by citation pinyin + meaning is useful but cannot prove meaning-to-form recall.
   if(suppliedLexicalReading(e)){if(v.correct&&form==='hanzi')r.formCues.add(norm(e.prompt));continue;}
   if(!v.correct){
    if(form==='hanzi'||form==='pinyin'){const c=r[form];if(c){c.lastCorrect=false;c.week=false;c.month=false;c.lastAt=v.at}}
    else if(form==='empty'){for(const c of [r.hanzi,r.pinyin])if(c){c.lastCorrect=false;c.week=false;c.month=false;c.lastAt=v.at}}
    r.revisit=true;continue;
   }
   if(form==='unknown'){r.unknownRecall=true;continue;}
   if(form!=='hanzi'&&form!=='pinyin')continue;
   const c=r[form]??channel();r[form]=c;
   if(c.lastCorrect&&!r.revisit&&c.firstAt!==null&&previous!==null&&v.at-previous>=7*DAY)c.week=true;
   if(c.lastCorrect&&!r.revisit&&c.firstAt!==null&&previous!==null&&v.at-previous>=30*DAY)c.month=true;
   c.firstAt??=v.at;c.lastAt=v.at;c.lastCorrect=true;r.revisit=false;c.cues.add(independentCueKey(e));
   if(e.immersiveCue&&e.prompt.includes('___')||e.scenario||e.courseVariant)c.contexts.add(independentCueKey(e));
  }
 }
 return out;
}
export function lexicalStage(r:LexicalProfile|undefined){
 if(!r)return {label:'Not checked',hanziCues:0,pinyinCues:0,hanziContexts:0,pinyinContexts:0,formCues:0,week:false,month:false};
 const valid=[r.hanzi,r.pinyin].filter(c=>c?.lastCorrect),month=valid.some(c=>c?.month),week=valid.some(c=>c?.week);
 const label=r.revisit?'Needs a fresh recall':month?'Recalled after 30 days':week?'Recalled after 7 days':valid.some(c=>(c?.contexts.size??0)>=2)?'Recalled in two contexts':valid.some(c=>(c?.contexts.size??0)>=1)?'Recalled in context':valid.some(c=>(c?.cues.size??0)>=2)?'Recalled from two cues':valid.length?'Recalled independently':r.unknownRecall?'Earlier typed recall':r.formCues.size?'Written form practised':'Not checked';
 return {label,hanziCues:r.hanzi?.cues.size??0,pinyinCues:r.pinyin?.cues.size??0,hanziContexts:r.hanzi?.contexts.size??0,pinyinContexts:r.pinyin?.contexts.size??0,formCues:r.formCues.size,week,month};
}

/** A small tie-breaker among already eligible productive tasks. Keep the
 * established review/repair priority; do not make curriculum advancement
 * depend on an unavailable contextual cue. */
export function lexicalContextPriority(e:Exercise,state:LearnerState){
 if(!e.immersiveCue||e.choices||e.guidedStage||e.probeFor?.length||e.partition==='assessment'||e.competencyIds.length!==1)return 0;
 const s=state[e.competencyIds[0]];if(!s||s.exercises.includes(e.id))return 0;
 const k=s.knowledge;
 const typed=[...(k?.hanzi?.distinct??[]),...(k?.pinyin?.distinct??[]),...(k?.unknown?.distinct??[])];
 return typed.length?2:0;
}

