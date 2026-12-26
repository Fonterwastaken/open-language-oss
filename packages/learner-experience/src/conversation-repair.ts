import {matchesPinyin} from '../../learning-runtime/src/pinyin.js';
export type RepairKind='repeat'|'slower'|'meaning';
export const repairPhrases:Readonly<Record<RepairKind,readonly string[]>>={
 repeat:['可以再说一次吗','麻烦您再说一次','请您再说一次'],
 slower:['可以说慢一点吗','麻烦您说慢一点','请您说慢一点'],
 meaning:['这句话是什么意思','您这句话是什么意思','我没听懂这句话']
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
 repeat:{hanzi:'好的，我再说一次。',meaning:'Of course, I will say it again.'},
 slower:{hanzi:'好的，我说慢一点。',meaning:'Of course, I will speak more slowly.'},
 meaning:{hanzi:'我的意思是……',meaning:'What I mean is…'}
};

