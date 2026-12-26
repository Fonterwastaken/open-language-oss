import type {Pack} from '../../language-ir/src/index.js';
import {type Evidence} from '../../learning-runtime/src/index.js';
import {repairFollowups} from './repair-followups.js';
export function repairKnowledgeMap(pack:Pack,events:readonly Evidence[],now:number){
 const rows=repairFollowups(pack,events,now),labels=new Map(pack.competencies.map(c=>[c.id,c.label]));
 const counts={needsCheck:0,waitingWeek:0,waitingMonth:0,monthChecked:0,ready:0};
 const items=rows.map(r=>{
  if(r.stage==='finish-repair')counts.needsCheck++;
  else if(r.stage==='week')counts.waitingWeek++;
  else if(r.stage==='month')counts.waitingMonth++;
  else counts.monthChecked++;
  const ready=r.stage!=='done'&&r.dueAt<=now;if(ready)counts.ready++;
  return {...r,label:labels.get(r.skillId)??r.skillId,ready};
 }).sort((a,b)=>Number(b.ready)-Number(a.ready)||Number(a.stage==='done')-Number(b.stage==='done')||a.dueAt-b.dueAt||a.skillId.localeCompare(b.skillId));
 return {counts,items};
}

