import {chooseLab,type LabEvent,type LabPack,type LabKind} from '../../speech-core/src/lab.js';
import type {AudioAsset} from './audio.js';
// Bounded supplemental practice; never promotes preview evidence to written mastery.
export function sessionSupplement(count:number,events:LabEvent[],pack:LabPack,assets:AudioAsset[]):LabKind|undefined{
 if(count<4||count%4!==0)return;
 const kinds:LabKind[]=['hanzi','tone','phoneme','listening'];
 const eligible=kinds.filter(k=>{const c=chooseLab(pack,k,events,assets);return c&&(k==='hanzi'||!!c.asset)});
 return eligible.sort((a,b)=>events.filter(e=>pack.items.find(i=>i.id===e.itemId)?.kind===a).length-events.filter(e=>pack.items.find(i=>i.id===e.itemId)?.kind===b).length)[0];
}

// Same scheduling decision for reviewed audio and optional device preview. Neither
// contributes to the written mastery model. Keep a minimum remaining time buffer.
export function planSupplement(count:number,events:LabEvent[],pack:LabPack,assets:AudioAsset[],remainingMs:number,deviceVoice:boolean):LabKind|undefined{
 if(count<4||count%4!==0||remainingMs<45000)return;
 const kinds:LabKind[]=['hanzi','tone','phoneme','listening'];
 const counts=new Map<LabKind,number>();const items=new Map(pack.items.map(i=>[i.id,i.kind]));
 for(const e of events){if(e.partition!=='practice')continue;const k=items.get(e.itemId);if(k)counts.set(k,(counts.get(k)??0)+1)}
 return kinds.filter(k=>{const c=chooseLab(pack,k,events,assets);return c&&(k==='hanzi'||!!c.asset||deviceVoice)}).sort((a,b)=>(counts.get(a)??0)-(counts.get(b)??0)||kinds.indexOf(a)-kinds.indexOf(b))[0];
}

/** Cross-modal planning without pretending written recall demonstrates hearing.
 * A recently practised construction can trigger a linked listening exercise.
 * Preview voice evidence remains device-preview and never updates written mastery. */
export function planLinkedSupplement(count:number,events:LabEvent[],pack:LabPack,assets:AudioAsset[],remainingMs:number,deviceVoice:boolean,recentSkills:readonly string[],now:number):{kind:LabKind;preferredIds:string[]}|undefined{
 const fallback=planSupplement(count,events,pack,assets,remainingMs,deviceVoice);if(!fallback)return;
 const ids=new Set(recentSkills);const eligible=pack.items.filter(i=>i.kind==='listening'&&i.partition==='practice'&&i.relatedCompetencies?.some(id=>ids.has(id))).filter(i=>{const t=chooseLab(pack,'listening',events,assets,'practice',[],[i.id]);if(t?.item.id!==i.id||(!t.asset&&!deviceVoice))return false;const prev=events.filter(e=>e.itemId===i.id&&e.partition==='practice').sort((a,b)=>a.at-b.at).at(-1);return !prev||(!prev.correct&&now-prev.at>=60000)||now-prev.at>=86400000});
 if(eligible.length&&count>=8){const chosen=chooseLab(pack,'listening',events,assets,'practice',[],eligible.map(i=>i.id));if(chosen&&(chosen.asset||deviceVoice))return {kind:'listening',preferredIds:eligible.map(i=>i.id)}}
 return {kind:fallback,preferredIds:[]};
}

