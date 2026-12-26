import type {Pack} from '../../language-ir/src/index.js';
import {validateEvidence,type Evidence,type LearnerState} from '../../learning-runtime/src/index.js';
import {learnerPortrait} from './learner-portrait.js';
import {lexicalAcquisition} from './lexical-acquisition.js';

type Lesson={title:string;objective:string;done:number;total:number};
export function todayPlan(input:{starting:boolean;hasHistory:boolean;due:number;lesson?:Lesson;moduleTitle?:string}){
 const {starting,hasHistory,due,lesson,moduleTitle}=input;
 if(starting)return {title:'Find your starting point',description:'A short written check to find where to begin.',label:'STARTING CHECK',action:'Start the check',module:'',done:0,total:0,due:0};
 return {title:lesson?.title??'Keep your Mandarin fresh',description:lesson?.objective??'Recall earlier language and use it in another context.',label:lesson?'YOUR NEXT SESSION':'KEEP IT FRESH',action:hasHistory?'Continue learning':'Start learning',module:moduleTitle??'',done:Math.max(0,Math.min(lesson?.done??0,lesson?.total??0)),total:Math.max(0,lesson?.total??0),due:Math.max(0,due)};
}
/** One truthful recommendation for both Learn and My Mandarin. The caller
 * supplies only a repair that Journey can actually start with this budget. */
export function recommendationCopy(plan:ReturnType<typeof todayPlan>,options:{repairLabel?:string;paused?:boolean}={}){
 if(options.paused)return {kind:'resume' as const,label:'SESSION SAVED',title:'Resume your session',description:'Continue from your saved task and progress.',action:'Resume session',why:'Your unfinished session is available.'};
 if(plan.label==='STARTING CHECK')return {kind:'placement' as const,label:'START HERE',title:plan.title,description:plan.description,action:plan.action,why:'A starting check helps select a suitable lesson.'};
 if(options.repairLabel)return {kind:'repair' as const,label:'PERSONAL REVIEW',title:options.repairLabel,description:'First, check an earlier difficulty without help. Then continue your planned lesson if time allows.',action:'Start personal review',why:'A fresh check is due and an eligible prompt is available.'};
 return {kind:'lesson' as const,label:'RECOMMENDED FOR YOU',title:plan.title,description:plan.description,action:plan.action,why:plan.total?'Build the next written skills in your course. Practice adapts to your answers.':'Revisit eligible language and build on your recorded practice.'};
}
/** Historical first recall is preserved; current recall and renewed recall
 * exclude units whose latest qualifying retrieval failed. No assessment
 * answer is returned by this model. */
export function sessionHighlights(pack:Pack,events:readonly Evidence[],state:LearnerState,eventIds:readonly string[]){
 const ids=new Set(eventIds),by=new Map(pack.exercises.map(e=>[e.id,e])),seen=new Set<string>();
 const valid=events.filter(e=>validateEvidence(e,pack,by)&&!seen.has(e.id)&&!!seen.add(e.id));
 const session=valid.filter(e=>ids.has(e.id)&&by.get(e.exerciseId)?.partition!=='assessment');
 const local=learnerPortrait(pack,session,state),all=learnerPortrait(pack,valid,state);
 const touched=[...local.words,...local.patterns],allProof=[...all.words,...all.patterns],full=new Map(allProof.map(p=>[p.unit.id,p]));
 const fresh=allProof.filter(p=>ids.has(p.firstEventId));
 const current=touched.filter(p=>!p.needsReview&&!full.get(p.unit.id)?.needsReview);
 const renewed=current.filter(p=>!ids.has(full.get(p.unit.id)?.firstEventId??''));
 const prior=learnerPortrait(pack,valid.filter(e=>!ids.has(e.id)),state);const before=new Map([...prior.words,...prior.patterns].map(p=>[p.unit.id,p]));
 const revisit=allProof.filter(p=>p.needsReview&&(touched.some(t=>t.unit.id===p.unit.id)||before.get(p.unit.id)?.needsReview===false));
 const examples=current.slice().sort((a,b)=>Number(ids.has(full.get(b.unit.id)?.firstEventId??''))-Number(ids.has(full.get(a.unit.id)?.firstEventId??''))||b.at-a.at).slice(0,4);
 return {fresh:fresh.length,renewed:renewed.length,current:current.length,revisit:revisit.length,examples};
}
export function depthOverview(pack:Pack,events:readonly Evidence[],state:LearnerState,proof=learnerPortrait(pack,events,state),lexical=lexicalAcquisition(pack,events)){
 const inventory=new Set(pack.units.filter(u=>u.kind==='lexeme').map(u=>u.id)),historical=proof.words.filter(p=>inventory.has(p.unit.id)),words=historical.filter(p=>!p.needsReview),known=new Set(words.map(p=>p.unit.id));
 const valid=[...lexical].filter(([id,r])=>known.has(id)&&!r.revisit).map(([,r])=>[r.hanzi,r.pinyin].filter(c=>c?.lastCorrect));
 return {current:words.length,inventory:inventory.size,lexemesRecalled:words.length,revisit:historical.filter(p=>p.needsReview).length,notYetRecalled:Math.max(0,inventory.size-historical.length),spelling:[...lexical].filter(([id,r])=>inventory.has(id)&&r.formCues.size>0).length,hanzi:[...lexical].filter(([id,r])=>known.has(id)&&!r.revisit&&r.hanzi?.lastCorrect).length,context:valid.filter(c=>c.some(x=>(x?.contexts.size??0)>0)).length,twoContexts:valid.filter(c=>c.some(x=>(x?.contexts.size??0)>=2)).length,week:valid.filter(c=>c.some(x=>x?.week)).length,month:valid.filter(c=>c.some(x=>x?.month)).length};
}
export function sessionMeter(elapsed:number,budget:number,count:number){
 const total=Number.isFinite(budget)&&budget>0?budget:0,used=Number.isFinite(elapsed)?Math.max(0,elapsed):0;
 return {percent:total?Math.min(100,Math.floor(used/total*100)):0,remaining:Math.max(0,Math.ceil((total-used)/60000)),count:Math.max(0,Math.floor(count)||0)};
}

