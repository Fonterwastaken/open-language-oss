// Conservative equivalence for authored Mandarin Pinyin; not a semantic grader.
import type {Exercise} from '../../language-ir/src/index.js';
const toneMarks=['','\u0304','\u0301','\u030c','\u0300',''];
const plain=(s:string)=>s.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/gu,'').normalize('NFC');
const alphabet=/^[a-züê\p{M}]+$/u;
const hasVowel=(s:string)=>/[aeiouüê]/u.test(plain(s))||/^(m|n|ng)$/u.test(plain(s));
function mark(s:string,tone:number){
 if(!/^[a-züê]+$/u.test(s)||!hasVowel(s))return null;
 let at=s.indexOf('a');if(at<0)at=s.indexOf('e');if(at<0)at=s.indexOf('ê');if(at<0&&s.includes('ou'))at=s.indexOf('o');
 if(at<0)for(let i=s.length-1;i>=0;i--)if(/[iouü]/u.test(s[i])){at=i;break}
 if(at<0&&/^(m|n|ng)$/u.test(s))at=0;
 if(at<0)return null;return (s.slice(0,at+1)+toneMarks[tone]+s.slice(at+1)).normalize('NFC');
}
export type PinyinKey={flat:string;boundaries:number[]};
export function pinyinKey(input:string):PinyinKey|null{
 // Trailing sentence punctuation is permitted; punctuation inside syllables is not.
 const raw=input.normalize('NFKC').toLowerCase().trim().replace(/u:/gu,'ü').replace(/v/gu,'ü').replace(/[。！？!?.,，]+$/u,'').trim().normalize('NFC');
 if(!raw||!/^[a-züê\p{M}1-5\s'’]+$/u.test(raw.normalize('NFD'))||/^['’]|['’]$|['’]\s*['’]/u.test(raw))return null;
 const tokens=raw.split(/[\s'’]+/u);const parts:string[]=[];
 for(const token of tokens){
  if(/[1-5]/u.test(token)){
   // Each numbered syllable is contiguous. A final unmarked neutral syllable
   // may follow (e.g. ni3 hao3 ma); no digits are silently removed.
   const chunks=token.match(/[a-züê]+[1-5]|[a-züê]+$/gu);
   if(!chunks||chunks.join('')!==token)return null;
   for(const chunk of chunks){const last=chunk.at(-1)!;if(/[1-5]/u.test(last)){const s=mark(chunk.slice(0,-1),Number(last));if(!s)return null;parts.push(s)}else{if(!hasVowel(chunk))return null;parts.push(chunk)}}
  }else{
   if(!alphabet.test(token.normalize('NFD'))||!hasVowel(token))return null;
   // Only the four Pinyin tone marks and diaeresis/circumflex are legal.
   if(/[\p{M}]/u.test(token.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300\u0308\u0302]/gu,'')))return null;
   parts.push(token);
  }
 }
 const flat=parts.join('').normalize('NFC');let offset=0;const boundaries:number[]=[];
 for(const part of parts.slice(0,-1)){offset+=Array.from(part.normalize('NFC')).length;boundaries.push(offset)}
 return {flat,boundaries};
}
export function hasAuthoredPinyin(e:Exercise){
 if(e.choices)return false;
 const han=e.answers.some(a=>/\p{Script=Han}/u.test(a));
 return e.answers.some(a=>!!pinyinKey(a)&&(han||/[1-5\u0304\u0301\u030c\u0300]/u.test(a.normalize('NFD'))||/\bpinyin\b/i.test(e.prompt)));
}
export function matchesPinyin(input:string,answers:readonly string[]){
 const candidate=pinyinKey(input);if(!candidate)return false;
 const keys=answers.map(pinyinKey).filter((k):k is PinyinKey=>!!k&&k.flat===candidate.flat);
 if(!keys.length)return false;
 if(!candidate.boundaries.length)return true; // authored compact spelling remains supported
 // Explicit user boundaries must agree with at least one authored segmentation.
 return keys.some(k=>candidate.boundaries.every(b=>k.boundaries.includes(b)));
}

