import {matchesPinyin} from '../../learning-runtime/src/pinyin.js';
// Synthetic replacement phrases authored for the 2026-12-27 OSS release closure;
// see docs/PROVENANCE-REPLACEMENTS.md. The matcher logic below is unchanged.
export type RepairKind='repeat'|'slower'|'meaning';
export const repairPhrases:Readonly<Record<RepairKind,readonly string[]>>={
 repeat:['请再说一遍好吗','能重复一次吗','麻烦您再说一遍'],
 slower:['请说得慢一点','可以慢一点儿说吗','麻烦您慢点说'],
 meaning:['这是什么意思','请问这句话什么意思','我不太明白']
};
const normalize=(s:string)=>s.normalize('NFKC').replace(/[\s，。！？、,.!?；;：:]/gu,'');
export function repairIntent(text:string,transcribe?:(form:string)=>string|null):RepairKind|undefined{
 if(!text.trim()||text.length>300)return;
 const kinds=Object.keys(repairPhrases) as RepairKind[];
 const direct=kinds.filter(k=>repairPhrases[k].some(f=>normalize(f)===normalize(text)));
 if(direct.length)return direct.length===1?direct[0]:undefined;
 if(!transcribe)return;
 const matched=kinds.filter(k=>repairPhrases[k].some(f=>{const p=transcribe(f);return p!==null&&matchesPinyin(text,[p])}));
 return matched.length===1?matched[0]:undefined;
}
export const repairResponse:Readonly<Record<RepairKind,{hanzi:string;meaning:string}>>={
 repeat:{hanzi:'好的，我再说一遍。',meaning:'Of course, I will say it once more.'},
 slower:{hanzi:'好的，我说慢一点儿。',meaning:'Of course, I will speak a little more slowly.'},
 meaning:{hanzi:'我的意思是这样的……',meaning:'What I mean is this…'}
};

