import {hasAuthoredPinyin,pinyinKey} from '../../learning-runtime/src/pinyin.js';
import type {Exercise,Pack} from '../../language-ir/src/index.js';
import {activeMilestone,demonstrated,type LearnerState} from '../../learning-runtime/src/index.js';
/** Presentation derives from the same state and accepted formats as the engine. It does not award evidence. */
export function journeyPath(pack:Pack,state:LearnerState){
 const active=activeMilestone(pack,state)?.id;
 return (pack.learningContent?.milestones??[]).map((m,index)=>{const done=m.competencyIds.filter(id=>state[id]&&demonstrated(state[id])).length;return {...m,index:index+1,done,total:m.competencyIds.length,status:done===m.competencyIds.length?'complete' as const:m.id===active?'current' as const:'later' as const}});
}
export function answerGuide(pack:Pack,e:Exercise){
 if(e.guidedStage==='build')return {label:'Build the sentence',detail:'Tap words in the correct order. Tap a selected word to remove it.',numberedPinyin:false};
 if(e.choices)return {label:'Choose one answer',detail:'Choose one answer, then check it.',numberedPinyin:false};
 if(!/^(zh|cmn)([-_]|$)/i.test(pack.targetLanguage))return {label:e.type==='construct'?'Type a sentence':'Type your answer',detail:'Use the spelling shown during practice.',numberedPinyin:false};
 const hanzi=e.answers.some(a=>/\p{Script=Han}/u.test(a));const numberedPinyin=hasAuthoredPinyin(e);
 return {label:e.type==='construct'?'Type your sentence':'Type your answer',detail:hanzi&&numberedPinyin?'Chinese characters or pinyin with tone marks or numbers.':numberedPinyin?'Pinyin with tone marks or numbers.':hanzi?'Use Chinese characters for this task.':'Use the requested notation.',numberedPinyin};
}

/** Plain-language task instructions; never include target answers or new scoring rules. */
export function exerciseInstruction(pack:Pack,e:Exercise){
 const guide=answerGuide(pack,e);
 const input=guide.detail||'Type your answer.';
 const base={learnTitle:'Meet a new word or phrase',learnDetail:'Look at the form, pronunciation and meaning. Then try to recall it.'};
 if(e.guidedStage==='build')return {...base,learnTitle:'Learn a sentence pattern',learnDetail:'Look at the order of the words, then build the sentence.',label:'PUT THE WORDS IN ORDER',detail:guide.detail};
 if(e.probeFor?.length)return {...base,label:'FOCUS ON THE PATTERN',detail:e.choices?'Choose the version that fits the requested meaning.':'Recall the missing part of the pattern.'};
 if(e.immersiveCue)return {...base,label:'COMPLETE THE SENTENCE',detail:e.choices?'Choose the word that fits the sentence.':'Fill the blank using the sentence as context. Use the hint for the meaning if needed.'};
 if(e.courseVariant)return {...base,label:'USE WHAT YOU KNOW',detail:input};
 if(e.readingStoryId)return {...base,label:'READ & UNDERSTAND',detail:e.choices?'Read the passage and choose the answer.':input};
 if(e.scenario)return {...base,learnTitle:'Learn a useful reply',learnDetail:'See how the expression is used before trying it in conversation.',label:'REAL CONVERSATION',detail:e.choices?'Choose a reply that fits the situation.':input};
 const unit=pack.units.find(u=>u.id===pack.competencies.find(c=>c.id===e.competencyIds[0])?.unitId);
 if(unit?.kind==='prosody')return {...base,learnTitle:'Learn a tone pattern',learnDetail:'Notice the tone marks. This is written tone practice, not a listening test.',label:'TONE PATTERNS',detail:'Choose the written tone or pattern.'};
 if(unit?.kind==='grapheme')return {...base,learnTitle:'Meet a Chinese character',learnDetail:'Notice its shape, pronunciation and meaning. Then try recognizing it.',label:'CHARACTER RECOGNITION',detail:'Choose the matching character or meaning.'};
 if(e.choices)return {...base,label:'RECOGNIZE',detail:'Choose one answer, then check it.'};
 if(e.type==='construct')return {...base,learnTitle:'Learn a sentence pattern',learnDetail:'Notice the word order and meaning. Then build a sentence yourself.',label:'BUILD A SENTENCE',detail:input};
 if(/_{2,}|\bcomplete\b|\bfill\b/i.test(e.prompt))return {...base,label:'COMPLETE THE PHRASE',detail:input};
 return {...base,label:'RECALL',detail:input};
}

/** Remove redundant answer-format text and automatic pattern spoilers from
 * normal practice only; original authored prompts remain in held-out checks. */
export function practicePrompt(pack:Pack,e:Exercise){
 if(!/^(zh|cmn)([-_]|$)/i.test(pack.targetLanguage))return e.prompt;
 return e.prompt.replace(/\s*Write in Hanzi using .+\.$/u,'').replace(/\s*\(type Hanzi or pinyin\)\.?$/i,'').replace(/\s*(?:Type Hanzi or tone-marked pinyin|Use Hanzi, not pinyin)\.$/i,'').replace(/^Recall the target Mandarin word:\s*/i,'Write the Mandarin word for: ').replace(/^Recall the target word for this cue:\s*/i,'Write the Mandarin word for: ');
}
export function formatExample(pack:Pack,e:Exercise){
 const g=answerGuide(pack,e);
 if(e.guidedStage==='build')return 'Tap the words in the right order. This is guided practice; typing comes later.';
 if(e.choices||!/^(zh|cmn)([-_]|$)/i.test(pack.targetLanguage))return '';
 const hanzi=e.answers.some(a=>/\p{Script=Han}/u.test(a));
 return g.numberedPinyin?(hanzi?'Use Hanzi or pinyin with tone marks or numbers.':'Use pinyin with tone marks or numbers.')+' Neutral syllables may be unmarked.':hanzi?'Use Hanzi (Chinese characters). If you lack a Chinese keyboard, use the input helper below.':'Use the requested notation.';
}

export function answerFormatIssue(pack:Pack,e:Exercise,response:string){
 if(e.choices||e.guidedStage||!response.trim()||!/^(cmn|zh)(-|$)/i.test(pack.targetLanguage))return '';
 const hanzi=e.answers.some(a=>/\p{Script=Han}/u.test(a)),py=hasAuthoredPinyin(e),hasHan=/\p{Script=Han}/u.test(response);
 if(hasHan&&/[a-z]/i.test(response))return 'Use either Chinese characters or pinyin, not both in the same answer.';
 if(hanzi&&!py&&!hasHan)return 'This task needs Chinese characters. Use the pinyin input helper below to type Hanzi.';
 if(py&&!hanzi&&hasHan)return 'This task needs pinyin rather than Chinese characters.';
 if(py&&!hasHan&&!pinyinKey(response))return 'Check the pinyin format: keep each syllable together and put its tone number at the end, or use tone marks.';
 return '';
}

/** Explain what an attempt means, not what the learner is worth. */
export function learningFeedbackNote(e:Exercise,correct:boolean,unverified:boolean,hints:number){
 if(unverified)return 'No confirmed error. Compare with the example and continue.';
 if(e.probeFor?.length)return correct?'Pattern checked. You will try it in a sentence later.':'Notice the difference. We can revisit this pattern.';
 if(e.guidedStage||hints>0)return correct?'Good practice. Try it without help when it comes up again.':'Use the example now; you can practise again later.';
 if(e.immersiveCue&&correct)return 'You recalled the word from a Mandarin context.';
 if(e.courseVariant&&correct)return 'You used the pattern in another combination.';
 return correct?(e.choices?'You recognized the answer without help.':'You recalled it on your own.'):'We’ll revisit this in a later exercise.';
}

/** Compare fixed-form confirmed errors only; open or uncertain replies are not diagnosed. */
export function answerComparison(pack:Pack,e:Exercise,response:string,correct:boolean,unverified:boolean){
 if(correct||unverified||e.partition==='assessment'||e.guidedStage||e.scenario||e.immersiveCue||!response.trim()||e.choices)return null;
 const n=(v:string)=>v.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
 const a=n(response),b=n(e.answers[0]??'');
 if(!/^\p{Script=Han}+$/u.test(a)||!/^\p{Script=Han}+$/u.test(b)||e.answers.filter(x=>/^\p{Script=Han}+$/u.test(n(x))).length!==1)return null;
 let prefix=0;while(prefix<a.length&&prefix<b.length&&a[prefix]===b[prefix])prefix++;
 let suffix=0;while(suffix<a.length-prefix&&suffix<b.length-prefix&&a[a.length-1-suffix]===b[b.length-1-suffix])suffix++;
 const given=a.slice(prefix,a.length-suffix),expected=b.slice(prefix,b.length-suffix);
 if(!given&&!expected)return null;
 return {given:given||'—',expected:expected||'—',prefix:b.slice(0,prefix),suffix:suffix?b.slice(-suffix):''};
}

