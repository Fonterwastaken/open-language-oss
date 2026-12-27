import type {Pack} from '../../language-ir/src/index.js';
import type {LearnerState} from '../../learning-runtime/src/index.js';
import {productiveUnits} from './immersion.js';
export type SpeakingStage='model'|'recall'|'transfer';
export type SpeakingTask={id:string;topic:string;stage:SpeakingStage;cue:string;reference:string;pinyin:string;needs:readonly string[]};
export type SpeakingMethod='self-report'|'recording'|'local-transcript';
export type SpeakingReflection='comfortable'|'need-practice'|'unsure';
export type SpeakingAttempt={id:string;packVersion:string;at:number;taskId:string;stage:SpeakingStage;support:'model'|'revealed'|'none';method:SpeakingMethod;comparison:'not-checked'|'reference-match'|'unverified';reflection:SpeakingReflection};
// Synthetic replacement practice drafts authored for the 2026-12-27 OSS release
// closure (topic/stage structure preserved; see docs/PROVENANCE-REPLACEMENTS.md).
// Practice material only: not an independent exam or a pronunciation corpus.
const sets=[
 ['introductions','Introduce yourself',[
 ['Greet an elderly neighbour politely.','您好','nín hǎo',['您好']],
 ['Say that your surname is Li.','我姓李','wǒ xìng lǐ',['我','姓','李','叫','什么','名字','是']],
 ['Introduce your friend Anna to a teacher.','这是我的朋友安娜','zhè shì wǒ de péng you ān nà',['这是','我的','朋友','安娜','介绍','认识']]]],
 ['food','Order food and drinks',[
 ['Ask for a bowl of rice, please.','请给我一碗米饭','qǐng gěi wǒ yì wǎn mǐ fàn',['请','给我','一碗','米饭']],
 ['Say you would like some hot water.','我想喝热水','wǒ xiǎng hē rè shuǐ',['我','想','喝','热水']],
 ['Tell the waiter the noodles are too spicy for you.','面条太辣了，我吃不了','miàn tiáo tài là le, wǒ chī bù liǎo',['面条','太','辣','吃不了','我','不能吃','一点儿']]]],
 ['directions','Find your way',[
 ['Ask where the bus stop is.','请问，公交车站在哪里','qǐng wèn, gōng jiāo chē zhàn zài nǎ lǐ',['请问','公交车站','在哪里','怎么','走']],
 ['Say you want to go to the train station.','我要去火车站','wǒ yào qù huǒ chē zhàn',['我','要去','火车站','请问','怎么走']],
 ['Ask whether the museum is far from here.','博物馆离这里远吗','bó wù guǎn lí zhè lǐ yuǎn ma',['博物馆','离','这里','远']]]],
 ['shopping','Buy something',[
 ['Ask how much this wallet costs.','这个钱包多少钱','zhè ge qián bāo duō shao qián',['这个','钱包','多少钱']],
 ['Say you want to buy a blue notebook.','我想买一个蓝色的笔记本','wǒ xiǎng mǎi yí gè lán sè de bǐ jì běn',['我想买','一个','笔记本','蓝色','的','要']],
 ['Tell the shop assistant it is a bit expensive.','有点儿贵，可以便宜一点儿吗','yǒu diǎnr guì, kě yǐ pián yi yì diǎnr ma',['有点儿','贵','便宜','可以吗','一点儿']]]],
 ['time','Make plans',[
 ['Ask if your classmate is free this Sunday.','你这个星期天有空吗','nǐ zhè ge xīng qī tiān yǒu kòng ma',['你','这个星期天','有空','吗','星期天']],
 ['Suggest meeting at three in the afternoon.','我们下午三点见面吧','wǒ men xià wǔ sān diǎn jiàn miàn ba',['我们','下午','见面','三点','吧']],
 ['Say you will arrive ten minutes early.','我会提前十分钟到','wǒ huì tí qián shí fēn zhōng dào',['我会','提前','到','十分钟','提前到']]]],
 ['daily','Talk about your day',[
 ['Say you get up at seven every morning.','我每天早上七点起床','wǒ měi tiān zǎo shang qī diǎn qǐ chuáng',['我','每天','早上','起床']],
 ['Say you usually take the bus to work.','我平时坐公交车去上班','wǒ píng shí zuò gōng jiāo chē qù shàng bān',['我','平时','坐公交车','上班','去']],
 ['Say you read a little before going to bed.','睡觉前我看一会儿书','shuì jiào qián wǒ kàn yí huìr shū',['睡觉前','我看','书','一会儿','看','晚上']]]],
 ['help','Ask for help',[
 ['Ask someone to please say that again slowly.','请您慢一点儿再说一次','qǐng nín màn yì diǎnr zài shuō yí cì',['请','慢一点儿','再说一次']],
 ['Ask whether anyone can help you move this box.','有人能帮我搬这个箱子吗','yǒu rén néng bāng wǒ bān zhè ge xiāng zi ma',['有人','能帮我','搬']],
 ['Tell a stranger your phone battery is dead.','我的手机没电了','wǒ de shǒu jī méi diàn le',['我的','手机','没电了']]]],
 ['preferences','Express preferences',[
 ['Say you prefer tea to coffee.','我更喜欢茶，不喜欢咖啡','wǒ gèng xǐ huan chá, bù xǐ huan kā fēi',['我','更喜欢','茶','咖啡']],
 ['Say summer is your favourite season.','我最喜欢夏天','wǒ zuì xǐ huan xià tiān',['我','最喜欢','夏天','季节','喜欢']],
 ['Say you do not like watching television.','我不喜欢看电视','wǒ bù xǐ huan kàn diàn shì',['我','不喜欢','看电视']]]],
] as const;
const stages:SpeakingStage[]=['model','recall','transfer'];
export const speakingTopics=sets.map(([id,title,rows])=>({id,title,tasks:rows.map(([cue,reference,pinyin,needs],i):SpeakingTask=>({id:id+'-'+stages[i],topic:id,stage:stages[i],cue,reference,pinyin,needs}))}));
export const speakingTasks=speakingTopics.flatMap(t=>t.tasks);
const byId=new Map(speakingTasks.map(t=>[t.id,t]));
const key=(s:string)=>s.normalize('NFKC').replace(/[\s，。！？、,.!?；;：:]/gu,'');
export function speechComparison(task:SpeakingTask,text:string):SpeakingAttempt['comparison']{
 return text.trim()&&text.length<=300&&key(text)===key(task.reference)?'reference-match':'unverified';
}
export function availableSpeakingTopics(pack:Pack){
 const held=new Set(pack.exercises.filter(e=>e.partition==='assessment').flatMap(e=>e.answers.map(key)));
 return speakingTopics.filter(t=>t.tasks.every(x=>!held.has(key(x.reference))));
}
export function validateSpeakingHistory(pack:Pack,raw:unknown,now=Date.now()):SpeakingAttempt[]{
 if(!Array.isArray(raw)||raw.length>100000)throw Error('Invalid speaking history');
 const map=new Map<string,SpeakingAttempt>();
 for(const r of raw){
  const task=byId.get(r?.taskId);
  if(!r||!task||![pack.version,...(pack.compatibleVersions??[])].includes(r.packVersion)||typeof r.id!=='string'||!r.id||r.id.length>128||!Number.isSafeInteger(r.at)||r.at<0||r.at>now+86400000||r.stage!==task.stage||!['model','revealed','none'].includes(r.support)||(task.stage==='model')!==(r.support==='model')||!['self-report','recording','local-transcript'].includes(r.method)||!['not-checked','reference-match','unverified'].includes(r.comparison)||(r.method==='local-transcript')===(r.comparison==='not-checked')||!['comfortable','need-practice','unsure'].includes(r.reflection)||Object.keys(r).some(k=>!['id','packVersion','at','taskId','stage','support','method','comparison','reflection'].includes(k)))throw Error('Invalid speaking attempt');
  const clean:SpeakingAttempt={id:r.id,packVersion:r.packVersion,at:r.at,taskId:r.taskId,stage:r.stage,support:r.support,method:r.method,comparison:r.comparison,reflection:r.reflection};const old=map.get(r.id);if(old&&JSON.stringify(old)!==JSON.stringify(clean))throw Error('Conflicting speaking attempt');map.set(r.id,clean);
 }
 return [...map.values()].sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
}
export function speakingSummary(rows:readonly SpeakingAttempt[]){
 return {attempts:rows.length,recordings:rows.filter(r=>r.method==='recording').length,localTranscripts:rows.filter(r=>r.method==='local-transcript').length,unprompted:rows.filter(r=>r.support==='none').length,transferAttempts:rows.filter(r=>r.stage==='transfer'&&r.support==='none').length,topics:new Set(rows.map(r=>byId.get(r.taskId)?.topic)).size,assessed:false as const};
}
/** Scheduling heuristic only: self-reported comfort is not verified oral recall.
 * An unverified local transcript invites another practice opportunity, not a pronunciation penalty. */
export function speakingReviewDays(attempt:SpeakingAttempt){if(attempt.support!=='none'||attempt.reflection!=='comfortable'||attempt.comparison==='unverified')return 1;return attempt.method==='local-transcript'&&attempt.comparison==='reference-match'?7:3;}
export function rankSpeaking(pack:Pack,state:LearnerState,rows:readonly SpeakingAttempt[],now:number){
 const units=new Map(pack.units.filter(u=>u.kind==='lexeme'||u.kind==='function'||u.kind==='morpheme').map(u=>[u.form,u.id])),known=productiveUnits(pack,state);
 return availableSpeakingTopics(pack).map((topic,index)=>{
  const needs=[...new Set(topic.tasks.flatMap(t=>t.needs))],familiarity=needs.filter(n=>known.has(units.get(n)??'')).length/needs.length;
  const recent=rows.filter(r=>byId.get(r.taskId)?.topic===topic.id).slice().sort((a,b)=>b.at-a.at)[0];
  const due=recent?now-recent.at>=speakingReviewDays(recent)*86400000:false;
  return {topic,familiarity,due,last:recent?.at??null,score:familiarity+(due?.35:recent?-.25:.15)-index*.002};
 }).sort((a,b)=>b.score-a.score);
}
export class SpeakingRun{
 index=0;revealed=false;method:SpeakingMethod|null=null;comparison:SpeakingAttempt['comparison']='not-checked';
 constructor(readonly tasks:readonly SpeakingTask[]){if(!tasks.length)throw Error('Empty speaking session')}
 get task(){return this.tasks[this.index]}
 get complete(){return this.index>=this.tasks.length}
 get showReference(){return this.task?.stage==='model'||this.revealed||this.method!==null}
 reveal(){if(!this.complete&&!this.method)this.revealed=true}
 attempt(method:SpeakingMethod,transcript?:string){if(this.complete||this.method||method==='local-transcript'&&!transcript?.trim())return false;this.method=method;this.comparison=method==='local-transcript'?speechComparison(this.task,transcript!):'not-checked';return true}
 record(pack:Pack,id:string,at:number,reflection:SpeakingReflection):SpeakingAttempt|null{
  if(!this.task||!this.method)return null;return {id,packVersion:pack.version,at,taskId:this.task.id,stage:this.task.stage,support:this.task.stage==='model'?'model':this.revealed?'revealed':'none',method:this.method,comparison:this.comparison,reflection};
 }
 next(){if(!this.method)return false;this.index++;this.method=null;this.revealed=false;this.comparison='not-checked';return true}
}

