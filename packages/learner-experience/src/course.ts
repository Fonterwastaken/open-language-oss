import type {Exercise,Pack,Unit} from '../../language-ir/src/index.js';
import {introduced,activeMilestone,demonstrated,type LearnerState,type Decision} from '../../learning-runtime/src/index.js';
// Only the canonical taught answer is a requirement. Optional accepted
// variants are not prerequisites. Proper names supplied in the prompt are given.
type Lexeme={unit:Unit;skill:string};
const cache=new WeakMap<Pack,Lexeme[]>();
function lexicon(pack:Pack){let list=cache.get(pack);if(list)return list;list=pack.units.filter(u=>!!u.transliteration&&/^[\p{Script=Han}]+$/u.test(u.form)&&u.kind!=='grapheme').flatMap(unit=>{const s=pack.competencies.find(c=>c.unitId===unit.id&&['recall','recognition','writing','production'].includes(c.modality));return s?[{unit,skill:s.id}]:[]}).sort((a,b)=>b.unit.form.length-a.unit.form.length);cache.set(pack,list);return list}
function versionAtLeast(a:string,b:string){const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let n=0;n<3;n++)if(x[n]!==y[n])return x[n]>y[n];return true}
export function mandarinCourse(pack:Pack){return /^(cmn|zh)(-|$)/i.test(pack.targetLanguage)}
function tokenize(pack:Pack,text:string,exerciseVersion?:string){const tokens:{text:string;entry?:Lexeme}[]=[];for(let rest of text.match(/[\p{Script=Han}]+/gu)??[]){while(rest){const match=lexicon(pack).find(x=>rest.startsWith(x.unit.form)&&(!exerciseVersion||typeof x.unit.linguisticFeatures?.introducedVersion!=='string'||versionAtLeast(exerciseVersion,x.unit.linguisticFeatures.introducedVersion)));if(match){tokens.push({text:match.unit.form,entry:match});rest=rest.slice(match.unit.form.length)}else{const c=Array.from(rest)[0];tokens.push({text:c});rest=rest.slice(c.length)}}}return tokens}
function requiredText(e:Exercise){return e.type==='construct'?e.answers[0]??'':e.type==='recall'&&/_{2,}|\bcomplete\b|\bfill\b/i.test(e.prompt)?e.prompt:''}
function suppliedName(e:Exercise){return e.competencyIds.includes('grammar.name.writing')?e.prompt.match(/小[\p{Script=Han}]+/u)?.[0]??'':''}
// The immutable pack is indexed once. Planning must not re-tokenize
// hundreds of authored prompts after every answer.
const requirementCache=new WeakMap<Pack,WeakMap<Exercise,{words:Lexeme[];unknown:string[]}>>();
function requirements(pack:Pack,e:Exercise){
 let byExercise=requirementCache.get(pack);if(!byExercise){byExercise=new WeakMap();requirementCache.set(pack,byExercise)}
 const cached=byExercise.get(e);if(cached)return cached;
 const words=new Map<string,Lexeme>(),unknown:string[]=[];
 if(mandarinCourse(pack)){const given=suppliedName(e),source=given?requiredText(e).replaceAll(given,''):requiredText(e);const own=new Set(e.competencyIds);for(const t of tokenize(pack,source,e.introducedVersion??'0.4.5')){if(!t.entry)unknown.push(t.text);else if(!own.has(t.entry.skill))words.set(t.entry.skill,t.entry)}}
 const result={words:[...words.values()],unknown};byExercise.set(e,result);return result;
}
export function uncoveredCourseTokens(pack:Pack,e:Exercise){return requirements(pack,e).unknown}
export function courseWords(pack:Pack,e:Exercise){return requirements(pack,e).words}
export function courseTextReady(pack:Pack,text:string,state:LearnerState,exerciseVersion?:string){const tokens=tokenize(pack,text,exerciseVersion);return tokens.length>0&&tokens.every(t=>t.entry&&state[t.entry.skill]&&introduced(state[t.entry.skill]))}
export function unmetCourseWords(pack:Pack,e:Exercise,state:LearnerState){return courseWords(pack,e).filter(w=>!state[w.skill]||!introduced(state[w.skill]))}
export function courseEligible(pack:Pack,e:Exercise,state:LearnerState){return uncoveredCourseTokens(pack,e).length===0&&unmetCourseWords(pack,e,state).length===0}
export function sentenceBreakdown(pack:Pack,e:Exercise){if(!mandarinCourse(pack)||e.type!=='construct')return [];const given=suppliedName(e),answer=e.answers[0]??'';const parts=given?answer.split(given):[answer];return parts.flatMap((part,i)=>[...(i?[{form:given,pinyin:'',meaning:'Name given in the question'}]:[]),...tokenize(pack,part,e.introducedVersion??'0.4.5').map(t=>({form:t.text,pinyin:t.entry?.unit.transliteration??'',meaning:t.entry?.unit.gloss??''}))])}
export function courseCandidates(pack:Pack,state:LearnerState,candidates:Decision[],seen:string[]){
 if(!mandarinCourse(pack))return candidates;
 let eligible=candidates.filter(d=>courseEligible(pack,d.exercise,state));
 // Teach a word on its own before testing it inside an unfamiliar phrase.
 // Never place two tasks for the same competency consecutively when another
 // eligible task is available; give two intervening tasks whenever possible.
 const last=seen.slice(-2).map(id=>pack.exercises.find(e=>e.id===id)).filter((e):e is Exercise=>!!e);
 const units=new Map(pack.units.map(u=>[u.id,u.form]));const skills=new Map(pack.competencies.map(c=>[c.id,c]));const forms=(e:Exercise)=>e.competencyIds.map(id=>units.get(skills.get(id)?.unitId??'')).filter(Boolean);const previous=last.map(e=>({skills:new Set(e.competencyIds),forms:new Set(forms(e))}));
 const separated=(n:number)=>eligible.filter(d=>!previous.slice(-n).some(e=>d.exercise.competencyIds.some(id=>e.skills.has(id))||forms(d.exercise).some(f=>e.forms.has(f))));
 if(last.length){const spaced=separated(last.length);const different=separated(1);if(spaced.length)eligible=spaced;else if(different.length)eligible=different}
 // If a task for the active milestone is blocked by a word, prioritize
 // learning that word rather than introducing unrelated skills.
 if(seen.length%5===4){const due=eligible.filter(d=>d.reason==='retention'&&d.components.retention>5);if(due.length)return due}
 const goal=activeMilestone(pack,state);if(goal){const needed=new Set<string>();const visit=(id:string)=>{if(needed.has(id)||demonstrated(state[id]))return;needed.add(id);for(const d of pack.competencies.find(c=>c.id===id)?.prerequisites??[])visit(d)};for(const id of goal.competencyIds)visit(id);
 for(const d of candidates.filter(d=>d.exercise.competencyIds.some(id=>needed.has(id))))for(const w of unmetCourseWords(pack,d.exercise,state))needed.add(w.skill);
 const focused=eligible.filter(d=>d.exercise.competencyIds.some(id=>needed.has(id)));if(focused.length)eligible=focused;}
 return eligible;
}

