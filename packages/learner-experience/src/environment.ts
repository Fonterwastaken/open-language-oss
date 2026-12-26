import type {Pack,Story,Unit,Exercise} from '../../language-ir/src/index.js';
export type Token={text:string;units:Unit[];lexical:boolean};
const tokenIndexes=new WeakMap<Pack,{index:Map<string,Unit[]>;starts:Map<string,string[]>}>();
function tokenIndex(pack:Pack,fold:(s:string)=>string){let result=tokenIndexes.get(pack);if(result)return result;const index=new Map<string,Unit[]>(),starts=new Map<string,string[]>();for(const u of pack.units){if(!['lexeme','function','morpheme'].includes(u.kind))continue;const f=fold(u.form.normalize('NFC'));if(!f)continue;index.set(f,[...(index.get(f)??[]),u]);}for(const f of [...index.keys()].sort((a,b)=>b.length-a.length||a.localeCompare(b))){const first=Array.from(f)[0];const group=starts.get(first)??[];group.push(f);starts.set(first,group)}result={index,starts};tokenIndexes.set(pack,result);return result}
export function tokenize(text:string,pack:Pack):Token[]{
 const input=text.normalize('NFC');const fold=(s:string)=>pack.normalization.caseFold?s.toLocaleLowerCase(pack.targetLanguage):s;
 const {index,starts}=tokenIndex(pack,fold);const out:Token[]=[];let pos=0;
 // Space-delimited scripts need whole-word boundaries; for unsegmented East Asian
 // scripts, dictionary longest-match is explicitly a heuristic, not morphology.
 const bounded=/^(Latn|Arab|Kore)$/.test(pack.script);const word=/[\p{L}\p{M}\p{N}]/u;
 while(pos<input.length){const rest=input.slice(pos),frest=fold(rest);const prev=Array.from(input.slice(0,pos)).at(-1)??'';const match=(starts.get(Array.from(frest)[0])??[]).find(f=>frest.startsWith(f)&&(!bounded||(!word.test(prev)&&!word.test(Array.from(rest.slice(f.length))[0]??''))));
 let t:string;if(match)t=rest.slice(0,match.length);else if(bounded&&word.test(rest[0]))t=rest.match(/^[\p{L}\p{M}\p{N}]+/u)![0];else t=Array.from(rest)[0];out.push({text:t,units:match?index.get(match)??[]:[],lexical:/[\p{L}\p{N}]/u.test(t)});pos+=t.length;}
 return out;
}
export function coverage(story:Story,pack:Pack,known:Set<string>){const tokens=story.lines.flatMap(l=>tokenize(l.text,pack)).filter(t=>t.lexical);const matched=tokens.filter(t=>t.units.some(u=>known.has(u.id))).length;return {matched,total:tokens.length,unknown:tokens.filter(t=>!t.units.length).length,ratio:tokens.length?matched/tokens.length:0};}
export type Capture={unitId:string;at:number};
export function readCaptures(raw:unknown,pack:Pack):Capture[]{if(!Array.isArray(raw))return [];const ids=new Set(pack.units.map(u=>u.id));const seen=new Set<string>();return raw.filter(x=>x&&ids.has(x.unitId)&&Number.isSafeInteger(x.at)&&x.at>=0&&!seen.has(x.unitId)&&!!seen.add(x.unitId));}
export function prioritize<T extends {exercise:Exercise}>(candidates:T[],pack:Pack,captures:Capture[],seen:string[]):T[]{if(seen.length%3!==0||!captures.length)return candidates;const ids=new Set(captures.map(c=>c.unitId));const skills=new Set(pack.competencies.filter(c=>ids.has(c.unitId)).map(c=>c.id));const i=candidates.findIndex(c=>c.exercise.partition!=='assessment'&&c.exercise.competencyIds.some(id=>skills.has(id)));return i<0?candidates:[candidates[i],...candidates.slice(0,i),...candidates.slice(i+1)];}


/** Conservative citation transcription for checked dialogue replies. Unlike
 * lexical coverage tokenization, this also recognizes taught construction
 * forms (e.g. 想). Never guess an unknown or ambiguous pronunciation. */
const citationIndexes=new WeakMap<Pack,Map<string,{form:string;readings:Set<string>}[]>>();
export function citationTranscription(pack:Pack,text:string):string|null{
 if(!/^(cmn|zh)(-|$)/i.test(pack.targetLanguage)||text.length>300)return null;
 let index=citationIndexes.get(pack);
 if(!index){
  const forms=new Map<string,Set<string>>();
  for(const u of pack.units){
   if(!['lexeme','function','morpheme','construction'].includes(u.kind)||!/^\p{Script=Han}+$/u.test(u.form)||!u.transliteration)continue;
   const reading=u.transliteration.normalize('NFC').toLowerCase().trim().replace(/\s+/gu,' ');
   if(!/^[a-zü\p{M}\s]+$/iu.test(reading.normalize('NFD'))||reading.split(' ').length!==Array.from(u.form).length)continue;
   const readings=forms.get(u.form)??new Set<string>();readings.add(reading);forms.set(u.form,readings);
  }
  index=new Map();for(const [form,readings] of [...forms].sort(([a],[b])=>b.length-a.length||a.localeCompare(b))){
   const key=Array.from(form)[0];const group=index.get(key)??[];group.push({form,readings});index.set(key,group);
  }
  citationIndexes.set(pack,index);
 }
 const clean=text.normalize('NFC').replace(/[\p{P}\s]/gu,'');
 if(!/^\p{Script=Han}+$/u.test(clean))return null;
 const output:string[]=[];let remaining=clean;
 while(remaining){
  const match=index.get(Array.from(remaining)[0])?.find(x=>remaining.startsWith(x.form));
  if(!match||match.readings.size!==1)return null;
  output.push([...match.readings][0]);remaining=remaining.slice(match.form.length);
 }
 return output.join(' ');
}

