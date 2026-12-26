import type {Pack,Story} from '../../language-ir/src/index.js';
import type {LearnerState} from '../../learning-runtime/src/index.js';
import {tokenize,coverage} from './environment.js';
import type {Turn} from './dialogue.js';
import type {PracticeRecord} from './practice-records.js';
export function familiarUnits(pack:Pack,state:LearnerState){
 return new Set(pack.competencies.filter(c=>{const s=state[c.id];return !!s&&s.unassistedCorrect>0&&!s.recentFailure&&!s.transferRepair}).map(c=>c.unitId));
}
/** Familiarity for producing a reply is stricter than recognition.
 * Earlier legacy notation is only accepted when a recorded typed practice
 * example genuinely targeted Mandarin. This remains a lexical estimate. */
export function productiveUnits(pack:Pack,state:LearnerState){
 const by=new Map(pack.exercises.map(e=>[e.id,e]));
 const typed=(id:string)=>{const e=by.get(id);return !!e&&e.partition!=='assessment'&&!e.choices&&!e.guidedStage&&!e.probeFor?.length&&e.type!=='recognize'&&e.answers.some(a=>/\p{Script=Han}/u.test(a))};
 return new Set(pack.competencies.filter(c=>{const s=state[c.id];if(!s||s.recentFailure||s.transferRepair)return false;const k=s.knowledge;return [k?.hanzi,k?.pinyin,k?.unknown].some(ch=>ch?.latestCorrect===true&&ch.distinct.some(typed))}).map(c=>c.unitId));
}
export function turnSupport(pack:Pack,turn:Turn,known:ReadonlySet<string>,recent:readonly {assisted:boolean}[]){
 const tokens=tokenize(turn.partner,pack).filter(t=>t.lexical);
 const ratio=tokens.length?tokens.filter(t=>t.units.some(u=>known.has(u.id))).length/tokens.length:0;
 const independent=recent.slice(-2).filter(t=>!t.assisted).length;
 return {ratio,showMeaning:ratio<.65||(ratio<.85&&independent<2)};
}
export function rankedStories(pack:Pack,stories:readonly Story[],state:LearnerState,records:readonly PracticeRecord[],goal:string){
 const known=familiarUnits(pack,state);
 const attempted=new Map<string,number>();for(const r of records){if(r.kind==='story'&&r.mode==='reading')attempted.set(r.contentId,(attempted.get(r.contentId)??0)+1)}
 const travel=/travel|hotel|airport|station|ticket|train|flight|bus|journey/i;
 return stories.map(story=>{const c=coverage(story,pack,known);const visits=attempted.get(story.id)??0;const challenge=c.ratio>=.75&&c.ratio<=.95?.08:0;const shortStart=known.size<20?Math.min(.12,.12/Math.max(1,story.lines.length)):0;const score=c.ratio+challenge+shortStart-Math.min(.25,visits*.10)+(goal==='travel'&&travel.test(story.translation+' '+story.id)?.09:0);return {story,c,score,visits}}).sort((a,b)=>b.score-a.score||a.story.lines.length-b.story.lines.length||a.story.id.localeCompare(b.story.id));
}
export function familiarityLabel(ratio:number){return ratio>=.85?'Mostly familiar':ratio>=.55?'Some new words':'More new words'}

