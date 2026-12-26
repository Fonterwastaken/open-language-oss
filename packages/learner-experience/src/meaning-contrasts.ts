import type {Exercise,Pack} from '../../language-ir/src/index.js';
export type MeaningContrast={id:string;title:string;skills:readonly string[];forms:readonly string[];note:string;examples:readonly {text:string;meaning:string}[]};
// Draft, deliberately contextual explanations: these are useful contrasts,
// not claims that one Chinese word has exactly one English translation.
const contrasts:readonly MeaningContrast[]=[
 {id:'ability-permission',title:'Learned ability or permission?',skills:['grammar.skill-hui.writing','grammar.permission.writing'],forms:['会','能','可以'],note:'会 often describes a learned skill. 能 often concerns ability or circumstances. 可以 commonly expresses permission or possibility. They can overlap; context matters.',examples:[{text:'我会说中文',meaning:'I know how to speak Chinese.'},{text:'我可以用电脑吗',meaning:'May I use the computer?'}]},
 {id:'negation',title:'A negative wish or an event that did not happen?',skills:['negation.production','grammar.negative-past.writing','grammar.negative-possession.writing'],forms:['不','没'],note:'不 commonly negates habits, states and intentions. 没 or 没有 commonly denies completed events or possession. In these examples, the first is a wish, the second is an event.',examples:[{text:'我不想喝咖啡',meaning:'I do not want to drink coffee.'},{text:'我没喝咖啡',meaning:'I did not drink coffee.'},{text:'我没有书',meaning:'I do not have a book.'}]},
 {id:'aspect',title:'A completed event or a previous experience?',skills:['grammar.completed-le.writing','grammar.experience-guo.writing'],forms:['了','过'],note:'Post-verbal 了 marks perfective aspect in suitable contexts; 过 marks prior experience. Neither is simply a past-tense ending. Sentence-final 了 can have another function.',examples:[{text:'他买了一本书',meaning:'He bought one book.'},{text:'他去过北京',meaning:'He has been to Beijing.'}]},
 {id:'two',title:'二 or 两?',skills:['grammar.classifier-general.writing','grammar.classifier-specific.writing'],forms:['二','两'],note:'Use 二 when naming the digit and in conventional expressions such as 星期二. 两 is usual before a classifier for two things. There are additional number-pattern exceptions.',examples:[{text:'星期二',meaning:'Tuesday.'},{text:'两本书',meaning:'Two books.'}]},
 {id:'identity-quality',title:'Identity or description?',skills:['grammar.identity.writing','grammar.identity-negative.writing','grammar.adjective.writing'],forms:['是','很'],note:'是 links a subject to a noun identity. Many adjectives can be predicates without 是; 很 often makes a neutral affirmative description natural and need not mean strongly “very”.',examples:[{text:'我是学生',meaning:'I am a student.'},{text:'我很忙',meaning:'I am busy.'}]},
 {id:'question',title:'Yes/no or missing information?',skills:['question.production','grammar.what-object.writing','grammar.location-question.writing'],forms:['吗','什么','哪里'],note:'吗 asks whether a statement is true. 什么 and 哪里 occupy the slot of the unknown information. Do not normally add 吗 to a simple question-word question.',examples:[{text:'你想喝茶吗',meaning:'Would you like tea?'},{text:'你想喝什么？',meaning:'What would you like to drink?'}]},
 {id:'location-motion',title:'Where someone is or where they are going?',skills:['grammar.location.writing','grammar.location-question.writing','grammar.motion.writing'],forms:['在','去'],note:'在 expresses location here; 去 expresses motion towards a destination. These two patterns answer different questions.',examples:[{text:'我在家',meaning:'I am at home.'},{text:'我去学校',meaning:'I go to school.'}]},
 {id:'possessive',title:'Having something or saying whose it is?',skills:['grammar.possession.writing','grammar.possessive-de.writing'],forms:['有','的'],note:'有 forms a statement of possession or existence. 的 connects a possessor to an item in a noun phrase. The two examples perform different jobs.',examples:[{text:'我有书',meaning:'I have a book.'},{text:'我的书',meaning:'My book.'}]}
];
const key=(s:string)=>s.normalize('NFKC').replace(/[\p{P}\s]/gu,'');
export function meaningContrast(pack:Pack,e:Exercise):MeaningContrast|undefined{
 if(!/^(cmn|zh)(-|$)/.test(pack.targetLanguage)||e.partition==='assessment')return undefined;
 const by=new Map(pack.competencies.map(s=>[s.id,s.unitId]));const units=new Set(e.competencyIds.map(id=>pack.units.find(u=>u.id===by.get(id))?.form));
 const c=contrasts.find(c=>c.skills.some(id=>e.competencyIds.includes(id))||c.forms.some(f=>units.has(f)));
 if(!c)return undefined;
 const hidden=new Set(pack.exercises.filter(x=>x.partition==='assessment').flatMap(x=>x.answers.map(key)));
 return c.examples.every(x=>!hidden.has(key(x.text)))?c:undefined;
}
export {contrasts as meaningContrasts};

