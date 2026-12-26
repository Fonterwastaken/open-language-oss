import type {Pack} from '../../language-ir/src/index.js';
import {introduced,type LearnerState} from '../../learning-runtime/src/index.js';
import {validateLab,readEvents,eligibleAudio,type LabPack,type LabItem,type LabEvent} from '../../speech-core/src/lab.js';
import {audioFor,previewFor,openAudioMatches,type AudioAsset,type PracticeAudio,type OpenAudio} from './audio.js';
import {courseTextReady} from './course.js';
export function extendCourseLab(pack:Pack,base:LabPack,previews:PracticeAudio[],open:OpenAudio[]=[]):LabPack{
 if(!/^(cmn|zh)(-|$)/.test(pack.targetLanguage))return base;
 const norm=(s:string)=>s.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
 const hidden=new Set([...base.items.filter(i=>i.partition==='assessment').map(i=>norm(i.text)),...pack.exercises.filter(e=>e.partition==='assessment').flatMap(e=>e.answers.map(norm))]);
 const occupied=new Set(base.items.filter(i=>i.kind==='listening').map(i=>norm(i.text)));
 const items:LabItem[]=[];
 for(const e of pack.exercises){if(e.guidedStage!=='recognize'||!e.display||!e.choices||e.answers.length!==1||hidden.has(norm(e.display))||occupied.has(norm(e.display)))continue;
  const audio=previewFor(previews,e.display);if(!audio)continue;
  const id='course.listen.'+e.id;
  items.push({id,kind:'listening',text:e.display,pinyin:e.transliteration,prompt:'Listen. What does the word mean?',choices:e.choices,answer:e.answers[0],explanation:e.explanation,partition:'practice',targetId:'preview.'+audio.id,reviewStatus:'draft',introducedVersion:e.introducedVersion==='0.5.1'?'0.6.8':e.introducedVersion==='0.5.0'?'0.6.7':e.introducedVersion==='0.4.6'?'0.6.5':'0.6.2',relatedCompetencies:e.competencyIds});
  occupied.add(norm(e.display));
 }
 // Context sentences reuse the curated listening cue from the existing conversation
 // partner, rather than asking about an unknown answer. Choices are authored
 // English glosses from other context prompts, with distinct meanings.
 const contextual=pack.exercises.filter(e=>e.partition==='practice'&&e.scenario?.partnerMeaning&&e.scenario.partner);
 const glosses=[...new Set(contextual.map(e=>e.scenario!.partnerMeaning!))];
 for(const e of contextual){const text=e.scenario!.partner,meaning=e.scenario!.partnerMeaning!,audio=previewFor(previews,text);if(!audio||occupied.has(norm(text))||hidden.has(norm(text)))continue;
  const pool=glosses.filter(g=>g!==meaning);let h=0;for(const c of e.id)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;const wrong=pool.length>=2?[pool[h%pool.length],pool[(h%pool.length+1)%pool.length]]:pool;if(wrong.length!==2)continue;
  const choices=[...wrong];choices.splice(h%3,0,meaning);
  items.push({id:'course.listen.'+e.id,kind:'listening',text,prompt:'Listen. What did the speaker ask or say?',choices,answer:meaning,explanation:text+' · '+meaning,partition:'practice',targetId:'preview.'+audio.id,reviewStatus:'draft',introducedVersion:'0.6.2',relatedCompetencies:e.competencyIds});occupied.add(norm(text));
 }
 // Reuse already bundled sentence recordings for listening-for-meaning.
 // Distractors stay within the same construction, not unrelated vocabulary.
 const variants=pack.exercises.filter(e=>e.courseVariant&&e.partition==='practice'&&!e.id.startsWith('r72.grammar.')); // Diagnostic instructions are not listening meanings.
 const writtenChecks=new Set(pack.exercises.filter(e=>e.partition==='assessment').flatMap(e=>e.answers.map(norm)));
 for(const e of variants){
  const text=e.answers[0],meaning=e.prompt,clip=previewFor(previews,text);
  if(!clip||occupied.has(norm(text))||hidden.has(norm(text))||writtenChecks.has(norm(text)))continue;
  const alternatives=[...new Set(variants.filter(v=>v.id!==e.id&&v.introducedVersion===e.introducedVersion&&v.competencyIds[0]===e.competencyIds[0]&&v.prompt!==meaning).map(v=>v.prompt))];
  if(alternatives.length<2)continue;
  let hash=0;for(const c of e.id)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
  const choices=[alternatives[hash%alternatives.length],alternatives[(hash%alternatives.length+1)%alternatives.length]];
  choices.splice(hash%3,0,meaning);
  items.push({id:'course.listen.'+e.id,kind:'listening',text,prompt:'Listen for the meaning of the whole sentence.',choices,answer:meaning,explanation:text+' · '+meaning,partition:'practice',targetId:'preview.'+clip.id,reviewStatus:'draft',introducedVersion:e.introducedVersion==='0.5.6'?'0.6.11':e.introducedVersion==='0.5.1'?'0.6.8':e.introducedVersion==='0.5.0'?'0.6.7':e.introducedVersion==='0.4.9'?'0.6.6':e.introducedVersion==='0.4.5'?'0.6.4':'0.6.3',relatedCompetencies:[...new Set([...e.competencyIds,...(e.requiresCompetencies??[])])]});
  occupied.add(norm(text));
 }
 // Next-stage grammar listening uses the two authored practice examples for
 // a pattern. Reserved independent checks never become listening stimuli.
 const next=pack.exercises.filter(e=>e.introducedVersion==='0.4.6'&&e.type==='construct'&&!e.guidedStage&&e.partition==='practice');
 const meaningOf=(e:typeof next[number])=>e.prompt.replace(/\s*Write in Hanzi using .+\.$/u,'');
 for(const e of next){
  const text=e.answers[0],meaning=meaningOf(e),clip=previewFor(previews,text);
  if(!clip||occupied.has(norm(text))||hidden.has(norm(text))||writtenChecks.has(norm(text)))continue;
  const alternative=next.find(v=>v.id!==e.id&&v.competencyIds[0]===e.competencyIds[0]&&meaningOf(v)!==meaning);
  if(!alternative)continue;
  const other=meaningOf(alternative),choices=e.id.endsWith('.1')?[other,meaning]:[meaning,other];
  const prerequisites=pack.competencies.find(s=>s.id===e.competencyIds[0])?.prerequisites??[];
  items.push({id:'course.listen.'+e.id,kind:'listening',text,prompt:'Listen for the meaning of the whole sentence.',choices,answer:meaning,explanation:text+' · '+meaning,partition:'practice',targetId:'preview.'+clip.id,reviewStatus:'draft',introducedVersion:'0.6.5',relatedCompetencies:[...new Set([...e.competencyIds,...prerequisites])]});
  occupied.add(norm(text));
 }
 // Dictation targets are derived only from practice meaning-first items with bundled audio.
 const candidates=[...base.items,...items].filter(i=>i.kind==='listening'&&i.partition==='practice'&&i.relatedCompetencies?.length&&Array.from(norm(i.text)).length>=2&&Array.from(norm(i.text)).length<=18&&!hidden.has(norm(i.text))&&(previewFor(previews,i.text)||open.some(a=>norm(a.text)===norm(i.text))));
 const dictationTexts=new Set<string>();
 for(const i of candidates){const text=norm(i.text);if(dictationTexts.has(text)||!/^\p{Script=Han}+$/u.test(text))continue;dictationTexts.add(text);items.push({...i,id:'dictation.'+i.id,kind:'dictation',choices:[],answer:i.text,prompt:'Listen, then write what you heard in Chinese characters.',introducedVersion:i.introducedVersion==='0.6.11'?'0.6.11':i.introducedVersion==='0.6.10'?'0.6.10':'0.6.9',reviewStatus:'draft',explanation:i.text+' · '+i.answer});}
 return validateLab({...base,version:'0.6.11',compatibleVersions:[...new Set([...(base.compatibleVersions??[]),base.version,'0.6.1','0.6.2','0.6.3','0.6.4','0.6.5','0.6.6','0.6.7','0.6.8','0.6.9','0.6.10'])].filter(v=>v!=='0.6.11'),items:[...base.items,...items]});
}
export function readyListening(pack:Pack,state:LearnerState,lab:LabPack,events:LabEvent[],previews:PracticeAudio[],assets:AudioAsset[],recentSkills:string[],now:number,localOnly=false,kind:'listening'|'dictation'='listening',open:OpenAudio[]=[]){
 const relevant=new Set(recentSkills),history=new Map<string,LabEvent>();for(const e of readEvents(lab,events))if(!history.has(e.itemId)||history.get(e.itemId)!.at<e.at)history.set(e.itemId,e);
 const items=lab.items.filter(i=>i.partition==='practice'&&i.kind===kind&&i.relatedCompetencies?.length&&i.relatedCompetencies.every(id=>state[id]&&introduced(state[id]))&&courseTextReady(pack,i.text,state,i.introducedVersion==='0.6.11'?'0.5.6':['0.6.9','0.6.10'].includes(i.introducedVersion??'')?'0.5.5':i.introducedVersion==='0.6.8'?'0.5.1':i.introducedVersion==='0.6.7'?'0.5.0':i.introducedVersion==='0.6.6'?'0.4.9':i.introducedVersion==='0.6.5'?'0.4.6':'0.4.5')&&(!!previewFor(previews,i.text)||!!audioFor(assets,i.text)||open.some(a=>a.text.normalize('NFC')===i.text.normalize('NFC')))).filter(i=>{const prev=history.get(i.id);return !prev||now-prev.at>=(prev.correct?86400000:120000)});
 const localItems=localOnly?items.filter(i=>i.relatedCompetencies?.some(id=>relevant.has(id))):items;
 const tier=(i:LabItem)=>{const prev=history.get(i.id);const local=i.relatedCompetencies!.some(id=>relevant.has(id));return prev&&!prev.correct?(local?0:1):!prev?(local?2:3):local?4:5};
 return localItems.sort((a,b)=>tier(a)-tier(b)||(history.get(a.id)?.at??0)-(history.get(b.id)?.at??0)||a.id.localeCompare(b.id)).map(i=>i.id);
}

/** Separate modality evidence: preview success is not a reviewed listening score. */
export function modalityProgress(pack:Pack,state:LearnerState,lab:LabPack|undefined,events:LabEvent[]){const result={recall:{done:0,total:0},recognition:{done:0,total:0},writing:{done:0,total:0},reading:{done:0,total:0},listening:{done:0,total:0},tone:{done:0,total:0},phoneme:{done:0,total:0},dictation:{done:0,total:0},reviewedListening:{done:0,total:0}};for(const c of pack.competencies){const k=c.modality;if(k==='recall'||k==='recognition'||k==='writing'||k==='reading'){result[k].total++;if(state[c.id]?.unassistedCorrect>=2&&state[c.id]?.exercises.length>=2)result[k].done++}}if(lab){const last=new Map<string,LabEvent>();for(const e of events)if(!last.has(e.itemId)||last.get(e.itemId)!.at<e.at)last.set(e.itemId,e);for(const i of lab.items){if(i.partition!=='practice')continue;const k=i.kind==='listening'?'listening':i.kind==='tone'?'tone':i.kind==='dictation'?'dictation':i.kind==='phoneme'?'phoneme':null;if(!k)continue;result[k].total++;const e=last.get(i.id);if(e?.correct)result[k].done++;if(i.kind==='listening'&&e?.mode==='reviewed-human'){result.reviewedListening.total++;if(e.correct)result.reviewedListening.done++}}}return result}
export function readyTones(lab:LabPack,events:LabEvent[],previews:PracticeAudio[],assets:AudioAsset[],now:number){const last=new Map<string,LabEvent>();for(const e of events)if(!last.has(e.itemId)||last.get(e.itemId)!.at<e.at)last.set(e.itemId,e);return lab.items.filter(i=>i.kind==='tone'&&i.partition==='practice'&&(previewFor(previews,i.text)||audioFor(assets,i.text))).filter(i=>{const e=last.get(i.id);return !e||now-e.at>=(e.correct?86400000:120000)}).sort((a,b)=>{const tier=(id:string)=>last.get(id)?.correct===false?0:!last.has(id)?1:2;return tier(a.id)-tier(b.id)||(last.get(a.id)?.at??0)-(last.get(b.id)?.at??0)||a.id.localeCompare(b.id)}).map(i=>i.id)}

export function lessonAudioProgress(pack:Pack,lab:LabPack|undefined,events:LabEvent[],lessonId:string){const lesson=pack.learningContent?.curriculum?.flatMap(m=>m.lessons).find(l=>l.id===lessonId);if(!lesson||!lab)return {done:0,total:0};const skills=new Set(lesson.competencyIds);const items=lab.items.filter(i=>i.partition==='practice'&&(i.kind==='listening'&&i.relatedCompetencies?.some(id=>skills.has(id))||i.kind==='tone'&&lessonId==='tone-pinyin'));const latest=new Map<string,LabEvent>();for(const e of events)if(!latest.has(e.itemId)||latest.get(e.itemId)!.at<e.at)latest.set(e.itemId,e);return {done:items.filter(i=>latest.get(i.id)?.correct).length,total:items.length}}

/** Listening is independent from written knowledge. Attribute whole-sentence
 * success to the primary target only, never every prerequisite word. */
export function listeningEvidence(lab:LabPack|undefined,events:LabEvent[]){
 const result=new Map<string,{preview:number;reviewed:number;lastAt:number;latestCorrect:boolean}>();
 if(!lab)return result;const by=new Map(lab.items.map(i=>[i.id,i])),last=new Map<string,LabEvent>();
 for(const e of readEvents(lab,events))if(!last.has(e.itemId)||last.get(e.itemId)!.at<e.at)last.set(e.itemId,e);
 for(const e of last.values()){const i=by.get(e.itemId),id=i?.relatedCompetencies?.[0];if(!id||i?.kind!=='listening'||e.partition!=='practice')continue;const s=result.get(id)??{preview:0,reviewed:0,lastAt:0,latestCorrect:false};if(e.correct){if(e.mode==='reviewed-human')s.reviewed++;else s.preview++}if(e.at>=s.lastAt){s.lastAt=e.at;s.latestCorrect=e.correct}result.set(id,s)}
 return result;
}

/** A conservative cross-mode projection for the learner profile.
 * A sentence comprehension response cannot prove recall of an individual word.
 * Imported human-recording claims require matching current licensed asset metadata.
 * Keep context-level observations in the lab history, not every linked word. */
export function attributedListeningEvidence(pack:Pack,lab:LabPack|undefined,events:LabEvent[],assets:AudioAsset[],open:OpenAudio[]=[]){
 const result=new Map<string,{preview:number;reviewed:number;lastAt:number;latestCorrect:boolean}>();
 if(!lab)return result;
 const by=new Map(lab.items.map(i=>[i.id,i])),skills=new Map(pack.competencies.map(s=>[s.id,s])),units=new Map(pack.units.map(u=>[u.id,u]));
 const norm=(s:string)=>s.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
 const last=new Map<string,LabEvent>();
 for(const e of readEvents(lab,events).slice().sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))){
  const i=by.get(e.itemId)!;
  if(i.kind!=='listening'||e.partition!=='practice'||e.rate===.75||e.replays>0)continue;
  if(e.mode==='reviewed-human'&&!eligibleAudio(lab,i,assets).some(a=>a.id===e.assetId&&a.speaker===e.speaker))continue;
  if(e.mode==='human-source-preview'&&!open.some(a=>a.id===e.sourceId&&openAudioMatches(a,i.text)))continue;
  last.set(i.id,e);
 }
 for(const e of last.values()){
  const i=by.get(e.itemId)!,id=i.relatedCompetencies?.[0],u=units.get(skills.get(id??'')?.unitId??'');
  if(!id||!u)continue;
  if(['lexeme','function','morpheme'].includes(u.kind)&&norm(i.text)!==norm(u.form))continue;
  if(!['lexeme','function','morpheme','construction'].includes(u.kind))continue;
  const r=result.get(id)??{preview:0,reviewed:0,lastAt:0,latestCorrect:false};
  if(e.correct){if(e.mode==='reviewed-human')r.reviewed++;else r.preview++}
  if(e.at>=r.lastAt){r.lastAt=e.at;r.latestCorrect=e.correct}
  result.set(id,r);
 }
 return result;
}

