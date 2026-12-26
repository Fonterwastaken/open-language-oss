import type {Pack} from '../../language-ir/src/index.js';
import type {LearnerState} from '../../learning-runtime/src/index.js';
import {productiveUnits} from './immersion.js';
export type SpeakingStage='model'|'recall'|'transfer';
export type SpeakingTask={id:string;topic:string;stage:SpeakingStage;cue:string;reference:string;pinyin:string;needs:readonly string[]};
export type SpeakingMethod='self-report'|'recording'|'local-transcript';
export type SpeakingReflection='comfortable'|'need-practice'|'unsure';
export type SpeakingAttempt={id:string;packVersion:string;at:number;taskId:string;stage:SpeakingStage;support:'model'|'revealed'|'none';method:SpeakingMethod;comparison:'not-checked'|'reference-match'|'unverified';reflection:SpeakingReflection};
// Practice drafts, not an independent exam or a pronunciation corpus.
const sets=[
 ['introductions','Introduce yourself',[
 ['Say hello to someone you just met.','你好','nǐ hǎo',['你好']],
 ['Introduce yourself as Xiaoyu.','我叫小雨','wǒ jiào xiǎo yǔ',['我','叫']],
 ['Tell your new acquaintance you are a student.','我是学生','wǒ shì xué sheng',['我','是','学生']]]],
 ['food','Order food and drinks',[
 ['Ask for a cup of tea.','请给我一杯茶','qǐng gěi wǒ yī bēi chá',['请','给','我','一','杯','茶']],
 ['Say you would like to drink water.','我想喝水','wǒ xiǎng hē shuǐ',['我','想','喝','水']],
 ['Tell a server you do not want coffee.','我不想喝咖啡','wǒ bù xiǎng hē kā fēi',['我','不','想','喝','咖啡']]]],
 ['directions','Find your way',[
 ['Ask where the subway station is.','请问地铁站在哪里','qǐng wèn dì tiě zhàn zài nǎ lǐ',['请','问','地铁站','在','哪里']],
 ['Say you are going to the airport.','我要去机场','wǒ yào qù jī chǎng',['我','要','去','机场']],
 ['Tell a friend you are waiting at the hotel entrance.','我在酒店门口等你','wǒ zài jiǔ diàn mén kǒu děng nǐ',['我','在','酒店','门口','等','你']]]],
 ['shopping','Buy something',[
 ['Ask how much this costs.','这个多少钱','zhè ge duō shao qián',['这','个','多少','钱']],
 ['Say you want to buy two books.','我想买两本书','wǒ xiǎng mǎi liǎng běn shū',['我','想','买','两','本','书']],
 ['Tell the seller this is too expensive.','这个太贵了','zhè ge tài guì le',['这','个','太','贵','了']]]],
 ['time','Make plans',[
 ['Ask if someone is free tomorrow.','你明天有时间吗','nǐ míng tiān yǒu shí jiān ma',['你','明天','有','时间','吗']],
 ['Say you will go to school in the morning.','我上午去学校','wǒ shàng wǔ qù xué xiào',['我','上午','去','学校']],
 ['Suggest meeting at three tomorrow afternoon.','我们明天下午三点见面吧','wǒ men míng tiān xià wǔ sān diǎn jiàn miàn ba',['我们','明天','下午','三','点','见面','吧']]]],
 ['daily','Talk about your day',[
 ['Say you get up at seven every day.','我每天七点起床','wǒ měi tiān qī diǎn qǐ chuáng',['我','每天','七','点','起床']],
 ['Say you study Mandarin in the evening.','我晚上学中文','wǒ wǎn shang xué zhōng wén',['我','晚上','学','中文']],
 ['Tell a friend you were very busy yesterday.','我昨天很忙','wǒ zuó tiān hěn máng',['我','昨天','很','忙']]]],
 ['help','Ask for help',[
 ['Ask someone to say it again.','请再说一遍','qǐng zài shuō yī biàn',['请','再','说','一','遍']],
 ['Say you do not understand.','我不懂','wǒ bù dǒng',['我','不','懂']],
 ['Ask if someone can help you.','你能帮我吗','nǐ néng bāng wǒ ma',['你','能','帮','我','吗']]]],
 ['preferences','Express preferences',[
 ['Say you like Chinese food.','我喜欢中国菜','wǒ xǐ huan zhōng guó cài',['我','喜欢','中国','菜']],
 ['Say you do not like coffee.','我不喜欢咖啡','wǒ bù xǐ huan kā fēi',['我','不','喜欢','咖啡']],
 ['Explain that you are not going because you are tired.','因为我很累所以不去','yīn wèi wǒ hěn lèi suǒ yǐ bù qù',['因为','我','很','累','所以','不','去']]]]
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

