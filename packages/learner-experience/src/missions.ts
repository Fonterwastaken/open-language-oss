import {foundationMissions} from './r47-foundations.js';
import {r47Missions} from './r47-dialogues.js';
import {domainMissions} from './domain-dialogues.js';
import {extendedMissionOptions} from './extended-dialogues.js';
import type {Dialogue,DialogueEntry,Turn,Reply} from './dialogue.js';
export type Mission={id:string;goal:string;expected:Readonly<Record<string,string>>};
const missions:Readonly<Record<string,readonly Mission[]>>={
 ...extendedMissionOptions,...domainMissions,...r47Missions,...foundationMissions,
 cafe:[
  {id:'hot-tea',goal:'Order hot tea and thank the server.',expected:{drink:'tea','tea-temp':'hot','hot-end':'thanks'}},
  {id:'iced-coffee',goal:'Order iced coffee and thank the server.',expected:{drink:'coffee','coffee-temp':'iced','iced-end':'thanks'}}
 ],
 meet:[
  {id:'sports',goal:'Introduce yourself as 小雨 and say you like sports. Respond politely.',expected:{name:'yu','yu-like':'music','music-end':'bye'}},
  {id:'movies',goal:'Introduce yourself as 小明 and say you like movies. Respond politely.',expected:{name:'ming','ming-like':'movies','movies-end':'bye'}}
 ],
 plans:[
  {id:'school-morning',goal:'Tell your friend you are going to school tomorrow morning and suggest going together.',expected:{where:'school','school-time':'morning','morning-end':'together'}},
  {id:'park-afternoon',goal:'Tell your friend you are going to the park tomorrow afternoon and suggest going together.',expected:{where:'shop','shop-time':'afternoon','afternoon-end':'together'}}
 ],
 greetings:[{id:'introduce',goal:'Greet someone, introduce yourself as 小明 and respond politely.',expected:{hello:'hello',name:'name',end:'end'}}],
 shop:[{id:'prices',goal:'Greet a customer and tell them the book costs ten yuan and the phone one thousand yuan.',expected:{hello:'hello',book:'price',phone:'end'}}],
 school:[{id:'study',goal:'Greet your friend, say you are at school and that you study Chinese.',expected:{hello:'hello',where:'school',study:'end'}}],
 travel:[
  {id:'beijing',goal:'Greet your partner. Say you have visited Beijing and that you like it.',expected:{hello:'hello',visited:'yes',like:'end'}},
  {id:'shanghai',goal:'Greet your partner. Say you have not visited Beijing but have visited Shanghai.',expected:{hello:'hello',visited:'no',other:'end'}}
 ]
};
export function missionFor(dialogue:Dialogue,attempt=0):Mission|undefined{
 const options=missions[dialogue.id];if(!options?.length)return undefined;
 const mission=options[Math.max(0,Math.floor(attempt))%options.length];
 // Confirm that the authored mission follows a complete path in the actual graph.
 const seen=new Set<string>();let id:string|null=dialogue.start;
 while(id!==null){if(seen.has(id))return undefined;seen.add(id);const turn:Turn|undefined=dialogue.turns.find(t=>t.id===id);const reply:Reply|undefined=turn?.replies.find(r=>r.id===mission.expected[id!]);if(!reply)return undefined;id=reply.next}
 return seen.size===Object.keys(mission.expected).length?mission:undefined;
}
export function missionResult(mission:Mission,history:readonly DialogueEntry[]){
 const matched=Object.entries(mission.expected).filter(([turn,reply])=>history.some(h=>h.turnId===turn&&h.replyId===reply)).length;
 return {matched,total:Object.keys(mission.expected).length,achieved:matched===Object.keys(mission.expected).length,withoutHelp:history.filter(h=>!h.assisted).length};
}

/** Prefer unvisited missions, then a different incomplete mission, then the
 * least recently practised complete one. Do not equate retries with mastery. */
export function nextMission(dialogue:Dialogue,history:readonly {contentId:string;missionId?:string;at:number;turns:readonly {turnId:string;replyId:string;assisted:boolean}[]}[],attempt=0):Mission|undefined{
 const options:Mission[]=[];for(let i=0;i<8;i++){const m=missionFor(dialogue,i);if(!m||options.some(x=>x.id===m.id))break;options.push(m)}
 if(!options.length)return;
 const recent=history.filter(r=>r.contentId===dialogue.id&&r.missionId).sort((a,b)=>b.at-a.at);
 const rank=options.map((m,i)=>{const last=recent.find(r=>r.missionId===m.id);const complete=last&&Object.entries(m.expected).every(([turn,reply])=>last.turns.some(t=>t.turnId===turn&&t.replyId===reply&&!t.assisted));return {m,i,last,complete}});
 return rank.sort((a,b)=>Number(!!a.last)-Number(!!b.last)||Number(a.m.id===recent[0]?.missionId)-Number(b.m.id===recent[0]?.missionId)||Number(!!a.complete)-Number(!!b.complete)||(a.last?.at??0)-(b.last?.at??0)||((a.i-attempt%options.length+options.length)%options.length)-((b.i-attempt%options.length+options.length)%options.length))[0].m;
}

