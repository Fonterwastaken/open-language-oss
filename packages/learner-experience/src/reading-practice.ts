import type {Pack,Story} from '../../language-ir/src/index.js';
import {tokenize} from './environment.js';
import {domainPassages} from './domain-reading.js';
import {immersivePassages} from './immersive-reading.js';
const source=[["drinks-extra","A choice of drinks",[["你想喝茶吗？","nǐ xiǎng hē chá ma","Would you like tea?"],["我不想喝茶。","wǒ bù xiǎng hē chá","I don't want tea."],["你想喝什么？","nǐ xiǎng hē shén me","What would you like to drink?"],["我想喝咖啡。","wǒ xiǎng hē kā fēi","I would like coffee."]],"What does the second speaker want?",["Coffee","Tea","Water"],0],["identity-extra","People and professions",[["他是老师。","tā shì lǎo shī","He is a teacher."],["他不是医生","tā bú shì yī shēng","He is not a doctor."]],"What is his job?",["Doctor","Teacher","Student"],1],["activities-extra","An everyday activity",[["你在做什么？","nǐ zài zuò shén me","What are you doing?"],["我正在看电影。","wǒ zhèng zài kàn diàn yǐng","I am watching a movie."]],"What is the speaker doing?",["Studying","Buying a book","Watching a movie"],2],["price-extra","Choosing a purchase",[["这本书多少钱？","zhè běn shū duō shao qián","How much is this book?"],["我想买这本书。","wǒ xiǎng mǎi zhè běn shū","I want to buy this book."],["手机多少钱？","shǒu jī duō shao qián","How much is the mobile phone?"]],"Which item does the speaker explicitly want to buy?",["The book","The phone","A cup"],0],["plans-extra","A plan for tomorrow",[["你明天去哪里？","nǐ míng tiān qù nǎ lǐ","Where are you going tomorrow?"],["我明天去公园。","wǒ míng tiān qù gōng yuán","I am going to the park tomorrow."],["我们一起去吗？","wǒ men yī qǐ qù ma","Shall we go together?"],["上午我有空。","shàng wǔ wǒ yǒu kòng","I am free in the morning."]],"When is the speaker free?",["Afternoon","Morning","Evening"],1],["reasons-extra","Needs and actions",[["因为我饿所以我吃饭","yīn wèi wǒ è suǒ yǐ wǒ chī fàn","Because I am hungry, I eat."],["因为你渴所以你喝水","yīn wèi nǐ kě suǒ yǐ nǐ hē shuǐ","Because you are thirsty, you drink water."],["如果我饿我就吃饭","rú guǒ wǒ è wǒ jiù chī fàn","If I am hungry, I eat."]],"Why does the first speaker eat?",["Because it is morning","Because they are tired","Because they are hungry"],2]] as const;

type Passage={id:string;title:string;translation?:string;lines:readonly (readonly [string,string,string])[];questions:readonly ReadingQuestion[]};
// Short, coherent texts assembled from already bundled, taught sentences.
// The glosses are draft teaching content. No hidden assessment text is added.
const passages:readonly Passage[]=[
 {id:'graded-tomorrow',title:'Tomorrow’s plans',lines:[['他明天去学校','tā míng tiān qù xué xiào','He is going to school tomorrow.'],['她明天去医院','tā míng tiān qù yī yuàn','She is going to the hospital tomorrow.'],['我明天去公园。','wǒ míng tiān qù gōng yuán','I am going to the park tomorrow.']],questions:[{prompt:'Where is she going tomorrow?',choices:['School','The hospital','The park'],answer:1},{prompt:'When are these plans?',choices:['Tomorrow','Yesterday','Right now'],answer:0}]},
 {id:'graded-activities',title:'Three different activities',lines:[['他正在吃面条','tā zhèng zài chī miàn tiáo','He is eating noodles.'],['她正在喝牛奶','tā zhèng zài hē niú nǎi','She is drinking milk.'],['我正在看电影','wǒ zhèng zài kàn diàn yǐng','I am watching a movie.']],questions:[{prompt:'Who is drinking milk?',choices:['The narrator','He','She'],answer:2},{prompt:'Which activity is the narrator doing?',choices:['Watching a movie','Eating noodles','Drinking milk'],answer:0}]},
 {id:'graded-shopping',title:'What they bought',lines:[['他买了一本书','tā mǎi le yī běn shū','He bought one book.'],['她买了两张票','tā mǎi le liǎng zhāng piào','She bought two tickets.'],['我没买书','wǒ méi mǎi shū','I did not buy a book.']],questions:[{prompt:'What did she buy?',choices:['A book','Two tickets','Two books'],answer:1},{prompt:'Who explicitly did not buy a book?',choices:['He','She','The narrator'],answer:2}]},
 {id:'graded-travel',title:'Places they have visited',lines:[['他去过北京','tā qù guo běi jīng','He has been to Beijing.'],['她去过上海','tā qù guo shàng hǎi','She has been to Shanghai.'],['我去过北京','wǒ qù guo běi jīng','I have been to Beijing.']],questions:[{prompt:'Who has visited Shanghai?',choices:['She','He','The narrator'],answer:0},{prompt:'Which two people have been to Beijing?',choices:['He and she','She and the narrator','He and the narrator'],answer:2}]},
 {id:'graded-preferences',title:'Shared preferences',lines:[['他喜欢电影','tā xǐ huan diàn yǐng','He likes movies.'],['她也喜欢电影','tā yě xǐ huan diàn yǐng','She also likes movies.'],['他们一起看电影','tā men yī qǐ kàn diàn yǐng','They watch movies together.']],questions:[{prompt:'What do both people like?',choices:['Music','Movies','Fruit'],answer:1},{prompt:'What do they do together?',choices:['Watch movies','Drink tea','Go to the park'],answer:0}]},
 {id:'graded-compare',title:'Comparing people',lines:[['他比我高','tā bǐ wǒ gāo','He is taller than me.'],['她比他高','tā bǐ tā gāo','She is taller than him.'],['他比我忙','tā bǐ wǒ máng','He is busier than me.']],questions:[{prompt:'Who is tallest, based on the first two lines?',choices:['The narrator','He','She'],answer:2},{prompt:'Who is busier than the narrator?',choices:['He','She','Not stated'],answer:0}]}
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

