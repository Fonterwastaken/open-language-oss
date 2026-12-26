import type {Pack} from '../../language-ir/src/index.js';
import {extraReading,type ReadingPassage,type ReadingQuestion} from './reading-practice.js';
import {tokenize,coverage} from './environment.js';
import {familiarUnits} from './immersion.js';
import type {LearnerState} from '../../learning-runtime/src/index.js';
import type {PracticeRecord} from './practice-records.js';

/** Stable, locally composed microtexts. Every line is taken verbatim from
 * an authored, audible passage. Combinations preserve the same narrator or
 * referenced person, and each question is explicitly tied to its line. */
const groups=[
 {id:'graded-tomorrow',key:'plans',questions:[
  {prompt:'Where is he going tomorrow?',choices:['School','Hospital','Park'],answer:0},
  {prompt:'Where is she going tomorrow?',choices:['School','Hospital','Park'],answer:1},
  {prompt:'Where am I going tomorrow?',choices:['School','Hospital','Park'],answer:2}]},
 {id:'graded-activities',key:'activities',questions:[
  {prompt:'What is he doing?',choices:['Eating noodles','Drinking milk','Watching a movie'],answer:0},
  {prompt:'What is she doing?',choices:['Eating noodles','Drinking milk','Watching a movie'],answer:1},
  {prompt:'What am I doing?',choices:['Eating noodles','Drinking milk','Watching a movie'],answer:2}]},
 {id:'graded-shopping',key:'shopping',questions:[
  {prompt:'What did he buy?',choices:['One book','Two tickets','Two books'],answer:0},
  {prompt:'What did she buy?',choices:['One book','Two tickets','Two books'],answer:1},
  {prompt:'Did I buy a book?',choices:['Yes','No','It does not say'],answer:1}]},
 {id:'graded-travel',key:'travel',questions:[
  {prompt:'Which city has he visited?',choices:['Beijing','Shanghai','Neither'],answer:0},
  {prompt:'Which city has she visited?',choices:['Beijing','Shanghai','Neither'],answer:1},
  {prompt:'Which city have I visited?',choices:['Beijing','Shanghai','Neither'],answer:0}]}
] as const;
const subjects=['His day','Her day','My day'];
const normalize=(s:string)=>s.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
const cache=new WeakMap<Pack,ReadingPassage[]>();
export function composedReading(pack:Pack):ReadingPassage[]{
 const prior=cache.get(pack);if(prior)return prior;
 const source=new Map(extraReading(pack).map(p=>[p.story.id,p])),hidden=new Set(pack.exercises.filter(e=>e.partition==='assessment').flatMap(e=>e.answers.map(normalize))),out:ReadingPassage[]=[];
 for(let person=0;person<3;person++)for(let a=0;a<groups.length;a++)for(let b=a+1;b<groups.length;b++){
  const g=groups[a],h=groups[b],first=source.get(g.id)?.story.lines[person],second=source.get(h.id)?.story.lines[person];
  if(!first||!second||[first,second].some(l=>hidden.has(normalize(l.text))))continue;
  const lines=[first,second],id='composed-v1-'+person+'-'+g.key+'-'+h.key;
  const questions:ReadingQuestion[]=[g.questions[person],h.questions[person]].map((q,i)=>{const shift=(person+a+b+i)%q.choices.length;return {prompt:q.prompt,choices:[...q.choices.slice(shift),...q.choices.slice(0,shift)],answer:(q.answer-shift+q.choices.length)%q.choices.length}});
  if(questions.some(q=>q.choices.some(c=>hidden.has(normalize(c)))))continue;
  const story={id,title:subjects[person]+': '+g.key+' & '+h.key,translation:subjects[person]+' · '+g.key+' and '+h.key,lines,requiredUnits:[...new Set(lines.flatMap(l=>tokenize(l.text,pack).flatMap(t=>t.units.slice(0,1).map(u=>u.id))))],provenance:pack.provenance};
  out.push({story,question:questions[0],questions});
 }
 cache.set(pack,out);return out;
}
export function allReading(pack:Pack){return [...extraReading(pack),...composedReading(pack),...pairedReading(pack),...extendedReading(pack)]}
export function personalReading(pack:Pack,state:LearnerState,records:readonly PracticeRecord[],goal:string){
 const known=familiarUnits(pack,state),read=new Set(records.filter(r=>r.kind==='story'&&r.mode==='reading').map(r=>r.contentId)),completed=new Set(records.filter(r=>r.kind==='story'&&r.mode==='reading'&&composedReading(pack).some(p=>p.story.id===r.contentId&&r.choices.length===p.questions.length&&r.choices.every((c,i)=>!c.assisted&&c.choice===p.questions[i].answer))).map(r=>r.contentId));
 const candidates=[...composedReading(pack),...pairedReading(pack).filter(p=>completed.has(p.story.id.replace('composed-v2-','composed-v1-'))),...readyExtendedReading(pack,completed)];
 const score=(x:{passage:ReadingPassage;c:ReturnType<typeof coverage>})=>x.c.ratio+(x.c.ratio>=.8&&x.c.ratio<=.95?.10:0)+(x.passage.story.id.startsWith('composed-v3-')?.12:0)+(goal==='travel'&&x.passage.story.id.includes('travel')?.08:0);
 return candidates.filter(p=>!read.has(p.story.id)).map(p=>({passage:p,c:coverage(p.story,pack,known)})).filter(x=>x.c.total>0&&x.c.ratio>=(x.passage.story.id.startsWith('composed-v3-')?.8:.65)).sort((a,b)=>score(b)-score(a)||a.passage.story.id.localeCompare(b.passage.story.id))[0];
}

/** A distinct practice task requires interpreting both lines, rather than a
 * single matching keyword. Existing v1 story IDs and questions are unchanged. */
const pairedCache=new WeakMap<Pack,ReadingPassage[]>();
export function pairedReading(pack:Pack):ReadingPassage[]{
 const prior=pairedCache.get(pack);if(prior)return prior;
 const out:ReadingPassage[]=[];
 for(const p of composedReading(pack)){
  const [a,b]=p.questions;if(!a||!b||[a,b].some(q=>q.choices.includes('Yes')||q.choices.includes('No')))continue;
  const x=a.choices[a.answer],y=b.choices[b.answer],wrongA=a.choices.find((_,i)=>i!==a.answer),wrongB=b.choices.find((_,i)=>i!==b.answer);
  if(!wrongA||!wrongB)continue;
  const choices=[x+' · '+y,wrongA+' · '+y,x+' · '+wrongB];
  if(new Set(choices).size!==3)continue;
  const shift=Array.from(p.story.id).reduce((n,c)=>n+c.charCodeAt(0),0)%3;
  const q:ReadingQuestion={prompt:a.prompt+' '+b.prompt+' Choose the pair of answers that is supported by both lines.',choices:[...choices.slice(shift),...choices.slice(0,shift)],answer:(3-shift)%3};
  out.push({story:{...p.story,id:p.story.id.replace('composed-v1-','composed-v2-')},question:q,questions:[q]});
 }
 pairedCache.set(pack,out);return out;
}

// Three connected facts, reused verbatim from authored passages about one
// subject. This is scaffolded comprehension, not independent novel transfer.
const extendedCache=new WeakMap<Pack,ReadingPassage[]>();
export function extendedReading(pack:Pack):ReadingPassage[]{
 const prior=extendedCache.get(pack);if(prior)return prior;
 const source=new Map(extraReading(pack).map(p=>[p.story.id,p])),hidden=new Set(pack.exercises.filter(e=>e.partition==='assessment').flatMap(e=>e.answers.map(normalize))),out:ReadingPassage[]=[];
 for(let person=0;person<3;person++)for(let a=0;a<groups.length;a++)for(let b=a+1;b<groups.length;b++)for(let c=b+1;c<groups.length;c++){
  const selected=[groups[a],groups[b],groups[c]],lines=selected.map(g=>source.get(g.id)?.story.lines[person]);
  if(lines.some(l=>!l||hidden.has(normalize(l.text))))continue;
  const checked=lines.filter((l):l is NonNullable<typeof l>=>!!l);
  const questions:ReadingQuestion[]=selected.map((g,i)=>{const q=g.questions[person],shift=(person+a+b+c+i)%q.choices.length;return {prompt:q.prompt,choices:[...q.choices.slice(shift),...q.choices.slice(0,shift)],answer:(q.answer-shift+q.choices.length)%q.choices.length}});
  if(questions.some(q=>q.choices.some(c=>hidden.has(normalize(c)))))continue;
  const id='composed-v3-'+person+'-'+selected.map(g=>g.key).join('-'),title=subjects[person]+': '+selected.map(g=>g.key).join(' · ');
  const story={id,title,translation:title,lines:checked,requiredUnits:[...new Set(checked.flatMap(l=>tokenize(l.text,pack).flatMap(t=>t.units.slice(0,1).map(u=>u.id))))],provenance:pack.provenance};out.push({story,question:questions[0],questions});
 }
 extendedCache.set(pack,out);return out;
}
export function readyExtendedReading(pack:Pack,completed:ReadonlySet<string>){
 return extendedReading(pack).filter(p=>{const [, ,person,a,b,c]=p.story.id.split('-');return [[a,b],[a,c],[b,c]].filter(([x,y])=>completed.has('composed-v1-'+person+'-'+x+'-'+y)).length>=2});
}

