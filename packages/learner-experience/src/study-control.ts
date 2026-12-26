// Frozen candidate comparator: spaced retrieval + authored context, not the
// weak least-attempt rotation used by the legacy policy study.
import type {Pack} from '../../language-ir/src/index.js';
const DAY=86400000;
export type ControlCard={id:string;unitId:string;form:string;gloss:string;pinyin:string;prompt:string;kind:'direct'|'context';rank:number;requiresUnitIds:string[]};
export type ControlReview={id:string;cardId:string;at:number;correct:boolean};
const norm=(s:string)=>s.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
export function controlDeck(pack:Pack):ControlCard[]{
 const units=new Map(pack.units.map(u=>[u.id,u])),skills=new Map(pack.competencies.map(s=>[s.id,s.unitId])),lessons=pack.learningContent?.curriculum?.flatMap(m=>m.lessons)??[];
 const core=[...new Set([...lessons.filter(l=>!l.extension),...lessons.filter(l=>l.extension)].flatMap(l=>l.competencyIds).map(id=>skills.get(id)).filter((id):id is string=>!!id&&units.get(id)?.kind==='lexeme'))].slice(0,500);
 const inventory=new Map<string,ControlCard[]>(),hidden=new Set(pack.exercises.filter(e=>e.partition==='assessment').flatMap(e=>e.answers.map(norm)));
 for(const e of pack.exercises){if(e.partition!=='practice'||e.guidedStage||e.probeFor?.length||e.choices||e.type==='recognize'||e.answers.length<1)continue;
  const ids=[...new Set(e.competencyIds.map(id=>skills.get(id)))];
  for(const id of ids){if(!id)continue;const rank=core.indexOf(id),u=units.get(id);if(rank<0||!u||!e.answers.some(a=>norm(a)===norm(u.form))||e.prompt.includes(u.form))continue;
   const kind=e.immersiveCue||e.courseVariant||e.scenario?'context':'direct';
   if(kind==='context'&&!e.prompt.includes('___'))continue;
   const requires=[...new Set((e.requiresCompetencies??[]).map(id=>skills.get(id)).filter((x):x is string=>!!x&&x!==u.id&&units.get(x)?.kind==='lexeme'))];if(kind==='context'&&requires.some(id=>!core.includes(id)))continue;
   const list=inventory.get(id)??[];list.push({id:e.id,unitId:id,form:u.form,gloss:u.gloss,pinyin:u.transliteration??'',prompt:e.prompt,kind,rank,requiresUnitIds:requires});inventory.set(id,list);
  }
 }
 return core.flatMap(id=>{const list=inventory.get(id)??[],direct=list.find(c=>c.kind==='direct'),u=units.get(id)!;const fallback:ControlCard|undefined=!direct&&u.gloss&&u.transliteration&&!hidden.has(norm(u.form))&&!/\p{Script=Han}/u.test(u.gloss)?{id:'control.direct.'+id,unitId:id,form:u.form,gloss:u.gloss,pinyin:u.transliteration,kind:'direct',rank:core.indexOf(id),prompt:'Write in Hanzi: '+u.gloss,requiresUnitIds:[]}:undefined;const first=direct??fallback;return first?[first,...list.filter(c=>c.kind==='context').slice(0,2)]:[]});
}
export function controlHistory(deck:ControlCard[],raw:unknown):ControlReview[]{
 if(!Array.isArray(raw)||raw.length>100000)throw Error('Invalid control history');const ids=new Set(deck.map(c=>c.id)),seen=new Set<string>();return raw.map(r=>{if(!r||typeof r.id!=='string'||!r.id||seen.has(r.id)||!ids.has(r.cardId)||!Number.isSafeInteger(r.at)||r.at<0||typeof r.correct!=='boolean'||Object.keys(r).some(k=>!['id','cardId','at','correct'].includes(k)))throw Error('Invalid control review');seen.add(r.id);return r as ControlReview}).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
}
export function controlNext(deck:ControlCard[],history:ControlReview[],now:number){
 const rows=controlHistory(deck,history),state=new Map<string,{streak:number;due:number;last:number;correct:boolean}>(),known=new Set<string>(),by=new Map(deck.map(c=>[c.id,c]));
 for(const [index,r] of rows.entries()){const old=state.get(r.cardId);const streak=r.correct?(old?.streak??0)+1:0;state.set(r.cardId,{streak,due:r.at+(r.correct?[1,3,7,14,30][Math.min(4,streak-1)]*DAY:0),last:index,correct:r.correct});if(r.correct&&by.get(r.cardId)?.kind==='direct')known.add(by.get(r.cardId)!.unitId)}
 const eligible=(c:ControlCard)=>c.kind==='direct'||known.has(c.unitId)&&c.requiresUnitIds.every(id=>known.has(id));
 const due=deck.filter(c=>{const s=state.get(c.id);return eligible(c)&&s&&s.due<=now&&(s.correct||rows.length-s.last>=3||now-rows[s.last].at>=60000)}).sort((a,b)=>state.get(a.id)!.due-state.get(b.id)!.due||a.rank-b.rank);
 if(due.length)return {card:due[0],newCard:false};
 const fresh=deck.filter(c=>eligible(c)&&!state.has(c.id)).sort((a,b)=>a.rank-b.rank||Number(a.kind==='context')-Number(b.kind==='context'));
 if(fresh.length)return {card:fresh[0],newCard:true};
 return null;
}
export function controlMatches(c:ControlCard,response:string){return norm(response)===norm(c.form)}

