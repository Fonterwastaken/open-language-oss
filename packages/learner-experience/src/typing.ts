import type {Pack} from '../../language-ir/src/index.js';
// Local lexicon lookup, not an answer-specific autocomplete. Use of this helper is assisted.
const pinyinKey=(s:string)=>s.toLowerCase().replace(/u:/g,'ü').replace(/v/g,'ü').normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/gu,'').normalize('NFC').replace(/[\s1-5'’]/gu,'');
export function characterCandidates(pack:Pack,query:string,limit=12){
 if(!/^(zh|cmn)([-_]|$)/i.test(pack.targetLanguage))return [];
 const k=pinyinKey(query.trim());if(!k||k.length>40||!/^[a-zü]+$/u.test(k))return [];
 return pack.units.filter(u=>(['lexeme','function','morpheme','grapheme'].includes(u.kind)||u.kind==='construction'&&/^[\p{Script=Han}]+$/u.test(u.form))&&!!u.transliteration&&/^[\p{Script=Han}]+$/u.test(u.form)).map(u=>({unit:u,key:pinyinKey(u.transliteration!)})).filter(x=>x.key.startsWith(k)).sort((a,b)=>Number(b.key===k)-Number(a.key===k)||a.key.length-b.key.length||a.unit.id.localeCompare(b.unit.id,'en')).slice(0,Math.max(1,Math.min(20,limit))).map(x=>({form:x.unit.form,pinyin:x.unit.transliteration!,gloss:x.unit.gloss}));
}

/** A small local input method, not a glossary: exact phonetic input only,
 * no semantic clues and no access to the exercise or its accepted answers. */
export function hanziInputCandidates(pack:Pack,query:string,limit=20){
 const key=pinyinKey(query.trim());if(!key||key.length>40||!/^[a-zü]+$/u.test(key))return [];
 const forms=new Set<string>();for(const unit of pack.units){if(unit.transliteration&&/^[\p{Script=Han}]+$/u.test(unit.form)&&pinyinKey(unit.transliteration)===key)forms.add(unit.form)}
 for(const unit of pack.units){if(!unit.transliteration||!/^\p{Script=Han}+$/u.test(unit.form))continue;const chars=Array.from(unit.form),syllables=unit.transliteration.trim().split(/[\s'’]+/u);if(chars.length===syllables.length)for(let i=0;i<chars.length;i++)if(pinyinKey(syllables[i])===key)forms.add(chars[i])}for(const [syllable,chars] of [['ming','明'],['hong','红'],['lan','兰'],['xue','雪'],['yu','雨']])if(key===syllable)for(const c of chars)forms.add(c);
 return [...forms].sort((a,b)=>a.localeCompare(b,'zh')).slice(0,Math.min(30,Math.max(1,limit))).map(form=>({form}));
}

