import type {Pack,Story} from '../../language-ir/src/index.js';
import {tokenize} from './environment.js';
import {domainPassages} from './domain-reading.js';
import {immersivePassages} from './immersive-reading.js';
// Synthetic replacement passages authored for the 2026-12-27 OSS release closure
// (passage IDs preserved; see docs/PROVENANCE-REPLACEMENTS.md). Short texts built
// from beginner sentences; glosses are draft teaching content. No hidden
// assessment text is added.
const source=[["drinks-extra","A choice of drinks",[["你想喝果汁吗？","nǐ xiǎng hē guǒ zhī ma","Would you like juice?"],["我想喝水，不想喝茶。","wǒ xiǎng hē shuǐ, bù xiǎng hē chá","I want water; I do not want tea."],["服务员，我要一杯热水。","fú wù yuán, wǒ yào yì bēi rè shuǐ","Waiter, I would like a cup of hot water."],["好的，我马上就来。", "hǎo de, wǒ mǎ shàng jiù lái", "Okay, I will come right away."]],"What does the speaker ask the waiter for?",["Hot water","Tea","Juice"],0],["identity-extra","People and professions",[["他不是学生。","tā bú shì xué sheng","He is not a student."],["他在工厂工作，他是工人。","tā zài gōng chǎng gōng zuò, tā shì gōng rén","He works in a factory; he is a worker."]],"What is his job?",["Student","Worker","Doctor"],1],["activities-extra","An everyday activity",[["他们在做什么？","tā men zài zuò shén me","What are they doing?"],["他们正在教室里看书。","tā men zhèng zài jiào shì lǐ kàn shū","They are reading in the classroom."]],"What are they doing?",["Watching television","Reading","Cooking"],1],["price-extra","Choosing a purchase",[["这双鞋多少钱？","zhè shuāng xié duō shao qián","How much are these shoes?"],["我想买这双鞋。","wǒ xiǎng mǎi zhè shuāng xié","I want to buy these shoes."],["那件大衣多少钱？","nà jiàn dà yī duō shao qián","How much is that coat?"]],"Which item does the speaker explicitly want to buy?",["The coat","The shoes","A cup"],1],["plans-extra","A plan for tomorrow",[["你后天去哪里？","nǐ hòu tiān qù nǎ lǐ","Where are you going the day after tomorrow?"],["我后天去图书馆。","wǒ hòu tiān qù tú shū guǎn","I am going to the library the day after tomorrow."],["上午我有空。","shàng wǔ wǒ yǒu kòng","I am free in the morning."],["下午我们去图书馆吧。", "xià wǔ wǒ men qù tú shū guǎn ba", "Let us go to the library in the afternoon."]],"When is the speaker free?",["Morning","Afternoon","Evening"],0],["reasons-extra","Needs and actions",[["因为下雨，所以我不去公园。","yīn wèi xià yǔ, suǒ yǐ wǒ bú qù gōng yuán","Because it is raining, I am not going to the park."],["因为你饿了，所以你吃饭。","yīn wèi nǐ è le, suǒ yǐ nǐ chī fàn","Because you are hungry, you eat."],["因为我累了，所以我想休息。", "yīn wèi wǒ lèi le, suǒ yǐ wǒ xiǎng xiū xi", "Because I am tired, I want to rest."]],"Why is the speaker not going to the park?",["Because it is raining","Because he is tired","Because she is busy"],0]] as const;

type Passage={id:string;title:string;translation?:string;lines:readonly (readonly [string,string,string])[];questions:readonly ReadingQuestion[]};
const passages:readonly Passage[]=[
 {id:'graded-tomorrow',title:'Tomorrow’s plans',lines:[['他后天去医院','tā hòu tiān qù yī yuàn','He is going to hospital the day after tomorrow.'],['她明天去学校','tā míng tiān qù xué xiào','She is going to school tomorrow.'],['我今天去公园。','wǒ jīn tiān qù gōng yuán','I am going to the park today.']],questions:[{prompt:'Where is he going the day after tomorrow?',choices:['School','The hospital','The park'],answer:1},{prompt:'When is the speaker going to the park?',choices:['Tomorrow','The day after tomorrow','Today'],answer:2}]},
 {id:'graded-activities',title:'Three different activities',lines:[['他正在吃面条','tā zhèng zài chī miàn tiáo','He is eating noodles.'],['她正在喝牛奶','tā zhèng zài hē niú nǎi','She is drinking milk.'],['我正在看报纸','wǒ zhèng zài kàn bào zhǐ','I am reading a newspaper.']],questions:[{prompt:'Who is drinking milk?',choices:['The narrator','He','She'],answer:2},{prompt:'Which activity is the narrator doing?',choices:['Eating noodles','Reading','Drinking milk'],answer:1}]},
 {id:'graded-shopping',title:'What they bought',lines:[['她买了一件大衣','tā mǎi le yí jiàn dà yī','She bought a coat.'],['他买了两张票','tā mǎi le liǎng zhāng piào','He bought two tickets.'],['我没买手机','wǒ méi mǎi shǒu jī','I did not buy a phone.']],questions:[{prompt:'What did she buy?',choices:['A phone','A coat','Two tickets'],answer:1},{prompt:'Which item did the narrator explicitly not buy?',choices:['A phone','A coat','Tickets'],answer:0}]},
 {id:'graded-travel',title:'Places they have visited',lines:[['他去过南京','tā qù guo nán jīng','He has been to Nanjing.'],['她去过成都','tā qù guo chéng dū','She has been to Chengdu.'],['我没去过西安','wǒ méi qù guo xī ān','I have not been to Xi’an.']],questions:[{prompt:'Where has she been?',choices:['Nanjing','Chengdu','Xi’an'],answer:1},{prompt:'Which city has the narrator not visited?',choices:['Nanjing','Chengdu','Xi’an'],answer:2}]},
 {id:'graded-preferences',title:'Shared preferences',lines:[['他喜欢音乐','tā xǐ huan yīn yuè','He likes music.'],['她也喜欢音乐','tā yě xǐ huan yīn yuè','She also likes music.'],['他们一起去听音乐会','tā men yì qǐ qù tīng yīn yuè huì','They go to a concert together.']],questions:[{prompt:'What do both people like?',choices:['Music','Movies','Fruit'],answer:0},{prompt:'What do they do together?',choices:['Watch a film','Go to a concert','Drink tea'],answer:1}]},
 {id:'graded-compare',title:'Comparing people',lines:[['他比我高','tā bǐ wǒ gāo','He is taller than me.'],['她比我矮','tā bǐ wǒ ǎi','She is shorter than me.'],['他比她忙','tā bǐ tā máng','He is busier than she is.']],questions:[{prompt:'Who is tallest, based on the first two lines?',choices:['The narrator','He','She'],answer:1},{prompt:'Who is busier than she is?',choices:['He','The narrator','Not stated'],answer:0}]},
];
export type ReadingQuestion={prompt:string;translation?:string;choices:readonly string[];answer:number};
export type ReadingPassage={story:Story;question:ReadingQuestion;questions:readonly ReadingQuestion[]};
function materialize(pack:Pack,p:Passage):ReadingPassage{
 const lines=p.lines.map(([text,transliteration,translation])=>({text,transliteration,translation}));
 const story={id:p.id,title:p.title,translation:p.translation??p.title,lines,requiredUnits:[...new Set(lines.flatMap(({text})=>tokenize(text,pack).flatMap(t=>t.units.slice(0,1).map(u=>u.id))))],provenance:pack.provenance};
 return {story,question:p.questions[0],questions:p.questions};
}
const readingCache=new WeakMap<Pack,ReadingPassage[]>();
export function extraReading(pack:Pack):ReadingPassage[]{
 const cached=readingCache.get(pack);if(cached)return cached;
 if(!/^(cmn|zh)(-|$)/.test(pack.targetLanguage))return [];
 const initial=source.map(([id,title,lines,prompt,choices,answer])=>materialize(pack,{id,title,lines,questions:[{prompt,choices,answer}]}));
 const result=[...initial,...passages.map(p=>materialize(pack,p)),...immersivePassages.map(p=>materialize(pack,p)),...domainPassages.map(p=>materialize(pack,p))];readingCache.set(pack,result);return result;
}
/** Temporary reading rehearsal, deliberately separate from proficiency evidence. */
export class ReadingRun{
 index=0;helped=false;answers:{correct:boolean;assisted:boolean}[]=[];selections:number[]=[];selected:number|null=null;
 readonly heardLines=new Set<number>();
 constructor(readonly passage:ReadingPassage,readonly mode:'reading'|'listening'='reading'){}
 heard(index:number){if(Number.isInteger(index)&&index>=0&&index<this.passage.story.lines.length)this.heardLines.add(index)}
 get ready(){return this.mode==='reading'||this.helped||this.heardLines.size===this.passage.story.lines.length}
 get current(){return this.passage.questions[this.index]}
 get complete(){return this.index>=this.passage.questions.length}
 help(){this.helped=true}
 answer(choice:number){if(!this.ready||!this.current||this.selected!==null||!Number.isInteger(choice)||choice<0||choice>=this.current.choices.length)return false;this.selected=choice;this.selections.push(choice);this.answers.push({correct:choice===this.current.answer,assisted:this.helped});return true}
 next(){if(this.selected===null)return false;this.selected=null;this.index++;return true}
 get independentCorrect(){return this.answers.filter(a=>a.correct&&!a.assisted).length}
}

