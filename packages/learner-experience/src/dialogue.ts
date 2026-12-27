import {matchesPinyin} from '../../learning-runtime/src/pinyin.js';
import {repairIntent,type RepairKind} from './conversation-repair.js';
import {foundationDialogues} from './r47-foundations.js';
import {r47Dialogues} from './r47-dialogues.js';
import {domainDialogues} from './domain-dialogues.js';
import {extendedDialogues} from './extended-dialogues.js';
// Finite dialogue graph with synthetic replacement literals authored for the
// 2026-12-27 OSS release closure (see docs/PROVENANCE-REPLACEMENTS.md).
// No substring acceptance, remote inference or proficiency evidence.
export type Reply={id:string;forms:readonly string[];next:string|null;meaning:string};
export type Turn={id:string;partner:string;meaning:string;task:string;hint:string;replies:readonly Reply[]};
export type Dialogue={id:string;title:string;description:string;start:string;turns:readonly Turn[]};

export const dialogues:readonly Dialogue[]=[
 {id:'cafe',title:'At a café',description:'Order a drink, choose its temperature and thank the server.',start:'drink',turns:[
  {id:'drink',partner:'您好，请问想喝点儿什么？',meaning:'Hello! What would you like to drink?',task:'Order coffee or tea in Chinese.',hint:'我想要…',replies:[
   {id:'coffee',forms:['我想要一杯咖啡','给我一杯咖啡好吗','来一杯咖啡','一杯咖啡，谢谢','咖啡一杯','我要一杯咖啡','请给我咖啡','喝咖啡，谢谢'],next:'coffee-temp',meaning:'Coffee, please.'},
   {id:'tea',forms:['我想要一杯茶','给我一杯茶好吗','来一杯茶','一杯茶，谢谢','茶一杯','我要一杯茶','请给我茶','喝茶，谢谢'],next:'tea-temp',meaning:'Tea, please.'}]},
  ...(['coffee','tea'] as const).map(drink=>({id:drink+'-temp',partner:`${drink==='coffee'?'咖啡':'茶'}，您要热的还是冰镇的？`,meaning:`${drink==='coffee'?'Coffee':'Tea'}: hot or iced?`,task:'Say whether you want it hot or iced.',hint:'我要热的 / 我要冰镇的',replies:[{id:'hot',forms:['要热的','来热的','我喜欢热的','一杯热的','热的，谢谢'],next:'hot-end',meaning:'Hot, please.'},{id:'iced',forms:['要冰镇的','来冰的','我喜欢冰的','一杯冰的','冰的，谢谢'],next:'iced-end',meaning:'Iced, please.'}]})),
  ...(['hot','iced'] as const).map(temp=>({id:temp+'-end',partner:`好的，${temp==='hot'?'热的':'冰的'}马上就来。`,meaning:`Okay, your ${temp} one is coming right away.`,task:'Thank the server.',hint:'谢谢',replies:[{id:'thanks',forms:['谢谢','谢谢您','多谢','太感谢了','感谢您','非常感谢'],next:null,meaning:'Thank you.'}]}))]},
 {id:'meet',title:'Meet someone new',description:'Introduce yourself and talk about your interests.',start:'name',turns:[
  {id:'name',partner:'你好呀！请问你叫什么？',meaning:'Hello! May I ask your name?',task:'Introduce yourself as 小雨 or 小明.',hint:'我叫…',replies:[{id:'yu',forms:['我叫小雨','我的名字是小雨','叫小雨','小雨'],next:'yu-like',meaning:'My name is Xiaoyu.'},{id:'ming',forms:['我叫小明','我的名字是小明','叫小明','小明'],next:'ming-like',meaning:'My name is Xiaoming.'}]},
  ...(['yu','ming'] as const).map(n=>({id:n+'-like',partner:`${n==='yu'?'小雨':'小明'}，你好！平常你爱运动还是看电影？`,meaning:'Hello! Do you usually enjoy sports or films?',task:'Say you like sports or movies.',hint:'我爱…',replies:[{id:'music',forms:['我爱运动','我喜欢做运动','爱运动','喜欢运动'],next:'music-end',meaning:'I like sports.'},{id:'movies',forms:['我爱看电影','我喜欢看电影','爱看电影','喜欢电影'],next:'movies-end',meaning:'I like movies.'}]})),
  ...(['music','movies'] as const).map(n=>({id:n+'-end',partner:`真巧，我也${n==='music'?'爱运动':'爱看电影'}。很高兴认识你！`,meaning:`What a coincidence, I like ${n==='music'?'sports':'movies'} too. Nice to meet you!`,task:'Say you are pleased to meet them too.',hint:'见到你很高兴',replies:[{id:'bye',forms:['见到你也很高兴','认识你真高兴','我也很高兴见到你','很高兴认识你'],next:null,meaning:'Nice to meet you too.'}]}))]},
 {id:'plans',title:'Make a plan',description:'Choose where to go and agree a time with a friend.',start:'where',turns:[
  {id:'where',partner:'明天你打算去哪儿？',meaning:'Where are you planning to go tomorrow?',task:'Say you are going to school or the park tomorrow.',hint:'我明天去…',replies:[{id:'school',forms:['我明天去学校','明天我要去学校','明天去学校'],next:'school-time',meaning:'I am going to school tomorrow.'},{id:'shop',forms:['我明天去公园','明天我要去公园','明天去公园'],next:'shop-time',meaning:'I am going to the park tomorrow.'}]},
  ...(['school','shop'] as const).map(n=>({id:n+'-time',partner:`哦，去${n==='school'?'学校':'公园'}。你什么时间去？`,meaning:`Oh, to ${n==='school'?'school':'the park'}. When will you go?`,task:'Say you are going in the morning or afternoon.',hint:'上午去 / 下午去',replies:[{id:'morning',forms:['上午去','上午我就去','明天上午去','我上午去','明早去'],next:'morning-end',meaning:'In the morning.'},{id:'afternoon',forms:['下午去','下午我就去','明天下午去','我下午去','下午再去'],next:'afternoon-end',meaning:'In the afternoon.'}]})),
  ...(['morning','afternoon'] as const).map(n=>({id:n+'-end',partner:`${n==='morning'?'上午':'下午'}我也有时间。`,meaning:`I am free then too, in the ${n}.`,task:'Suggest going together.',hint:'一起去，好吗',replies:[{id:'together',forms:['一起去好吗','咱们一起去吧','那就一起去','一起去吧','一起去怎么样'],next:null,meaning:'Let’s go together.'}]}))]},
 {"id":"greetings","title":"A first introduction","description":"Greet someone, give your name and respond politely.","start":"hello","turns":[{"id":"hello","partner":"你好","meaning":"Hello!","task":"Say hello.","hint":"你好","replies":[{"id":"hello","forms":["你好","您好"],"next":"name","meaning":"Hello!"}]},{"id":"name","partner":"请问，你叫什么？","meaning":"May I ask your name?","task":"Say that your name is Xiaoming.","hint":"我叫…","replies":[{"id":"name","forms":["我叫小明","名字叫小明","我的名字是小明"],"next":"end","meaning":"My name is Xiaoming."}]},{"id":"end","partner":"认识你很高兴。","meaning":"Nice to meet you.","task":"Respond that you are glad to meet them too.","hint":"我也很高兴","replies":[{"id":"end","forms":["我也很高兴","认识你我也很高兴","见到你很高兴"],"next":null,"meaning":"Nice to meet you too."}]}]},
 {"id":"shop","title":"At a book and phone shop","description":"Rehearse answering questions about prices.","start":"hello","turns":[{"id":"hello","partner":"你好","meaning":"Hello!","task":"Greet the customer.","hint":"你好","replies":[{"id":"hello","forms":["你好","您好"],"next":"book","meaning":"Hello!"}]},{"id":"book","partner":"这本书标价多少？","meaning":"What is the marked price of this book?","task":"Say it costs ten yuan.","hint":"十块钱","replies":[{"id":"price","forms":["十块钱","标价十元","这本书要十块","十元钱"],"next":"phone","meaning":"Ten yuan."}]},{"id":"phone","partner":"那部手机呢？","meaning":"And that mobile phone?","task":"Say the phone costs one thousand yuan.","hint":"一千块钱","replies":[{"id":"end","forms":["一千块钱","那部手机一千元","要一千块钱","一千元钱"],"next":null,"meaning":"One thousand yuan."}]}]},
 {"id":"school","title":"Talking about school","description":"Say where you are and what you study.","start":"hello","turns":[{"id":"hello","partner":"你好","meaning":"Hello!","task":"Greet your friend.","hint":"你好","replies":[{"id":"hello","forms":["你好","您好"],"next":"where","meaning":"Hello!"}]},{"id":"where","partner":"请问你在什么地方？","meaning":"May I ask where you are?","task":"Say you are at school.","hint":"我在学校","replies":[{"id":"school","forms":["我在学校","现在在学校","人就在学校"],"next":"study","meaning":"I am at school."}]},{"id":"study","partner":"在学校你都学些什么？","meaning":"What do you study at school?","task":"Say you study Chinese.","hint":"学中文","replies":[{"id":"end","forms":["学中文","我学习中文","主要学中文","在学中文"],"next":null,"meaning":"I study Chinese."}]}]},
 {"id":"travel","title":"Travel experiences","description":"Say where you have been and what you like.","start":"hello","turns":[{"id":"hello","partner":"你好","meaning":"Hello!","task":"Greet the other person.","hint":"你好","replies":[{"id":"hello","forms":["你好","您好"],"next":"visited","meaning":"Hello!"}]},{"id":"visited","partner":"请问你去过北京没有？","meaning":"Have you ever been to Beijing?","task":"Say yes or no.","hint":"去过 / 没去过","replies":[{"id":"yes","forms":["去过北京","我去过","去过"],"next":"like","meaning":"I have been to Beijing."},{"id":"no","forms":["没去过北京","我还没去过","还没去过","还没有去过北京"],"next":"other","meaning":"I have not been to Beijing."}]},{"id":"like","partner":"北京你喜欢吗？","meaning":"Do you like Beijing?","task":"Say you like Beijing.","hint":"我喜欢北京","replies":[{"id":"end","forms":["我喜欢北京","很喜欢北京","喜欢，很喜欢","北京我很喜欢"],"next":null,"meaning":"I like Beijing."}]},{"id":"other","partner":"那你去过什么地方？","meaning":"Then where have you been?","task":"Say you have been to Shanghai.","hint":"去过上海","replies":[{"id":"end","forms":["去过上海","我去过上海","上海我去过"],"next":null,"meaning":"I have been to Shanghai."}]}]}
 ,...extendedDialogues,...domainDialogues,...r47Dialogues,...foundationDialogues
];

// Only remove ordinary separators, not characters carrying meaning, and never search substrings.
export function dialogueKey(text:string){return text.normalize('NFKC').replace(/[\s，。！？、,.!?；;：:]/gu,'')}
export function matchReply(turn:Turn,text:string):Reply|undefined{if(!text.trim()||text.length>300)return;const key=dialogueKey(text);const direct=turn.replies.find(r=>r.forms.some(f=>dialogueKey(f)===key));if(direct)return direct;
 // A question can carry the conventional polite prefix 请问. Do not remove
 // negation, time, quantity, or any other semantic content.
 if(!key.startsWith('请问'))return;const rest=key.slice(2);const possible=turn.replies.filter(r=>r.forms.some(f=>/[？?]$/.test(f)||/(吗|呢)$/.test(dialogueKey(f))||/哪里|哪儿|多少|什么|怎么|几/.test(f))).filter(r=>r.forms.some(f=>dialogueKey(f)===rest));return possible.length===1?possible[0]:undefined}
export function validateDialogue(d:Dialogue){const map=new Map(d.turns.map(t=>[t.id,t]));if(map.size!==d.turns.length||!map.has(d.start))throw Error('Invalid dialogue graph');const reached=new Set<string>();const visit=(id:string,path:Set<string>)=>{if(path.has(id))throw Error('Dialogue cycle');const t=map.get(id);if(!t||!t.replies.length)throw Error('Missing turn');reached.add(id);const forms=new Set<string>();for(const r of t.replies){if(!r.forms.length)throw Error('Empty reply');for(const form of r.forms){const f=dialogueKey(form);if(!f||forms.has(f))throw Error('Ambiguous reply');forms.add(f)}if(r.next!==null)visit(r.next,new Set([...path,id]))}};visit(d.start,new Set());if(reached.size!==map.size)throw Error('Unreachable turn');return d}
export type DialogueEntry={turnId:string;replyId:string;partner:string;reply:string;meaning:string;assisted:boolean};
export class DialogueRun{
 current:Turn|null;history:DialogueEntry[]=[];helped=false;private pendingUnverified='';repairCount=0;
 constructor(readonly dialogue:Dialogue){validateDialogue(dialogue);this.current=dialogue.turns.find(t=>t.id===dialogue.start)!}
 help(){this.helped=true}
 clearPending(){this.pendingUnverified=''}
 requestRepair(kind:RepairKind){if(!this.current||this.repairCount>=2)return false;this.pendingUnverified='';this.repairCount++;this.helped=true;return true}
 respond(text:string,transcribe?:(form:string)=>string|null){const t=this.current;if(!t)return {status:'complete' as const};const direct=matchReply(t,text),r=direct??(transcribe?matchTranscribedReply(t,text,transcribe):undefined);if(!r){const repair=repairIntent(text,transcribe);if(repair){this.clearPending();return this.requestRepair(repair)?{status:'repair' as const,kind:repair}:{status:'repair-limit' as const}}this.pendingUnverified=text.trim().slice(0,300);this.helped=true;return {status:'unverified' as const}}this.pendingUnverified='';this.history.push({turnId:t.id,replyId:r.id,partner:t.partner,reply:text,meaning:r.meaning,assisted:this.helped||!direct});this.current=r.next===null?null:this.dialogue.turns.find(x=>x.id===r.next)!;this.helped=false;this.repairCount=0;return {status:'matched' as const,reply:r}}
 /** An unmatched free reply may continue only by explicitly choosing its intended meaning. The text is not assessed; the branch is assisted. */
 clarify(replyId:string){const t=this.current;if(!t||!this.pendingUnverified)return false;const r=t.replies.find(x=>x.id===replyId);if(!r)return false;this.history.push({turnId:t.id,replyId:r.id,partner:t.partner,reply:this.pendingUnverified,meaning:r.meaning,assisted:true});this.pendingUnverified='';this.current=r.next===null?null:this.dialogue.turns.find(x=>x.id===r.next)!;this.helped=false;this.repairCount=0;return true}
}

/** Use the same conservative authored Pinyin equivalence as guided lessons.
 * Explicit syllable boundaries must agree; ambiguous branches abstain. */
export function matchTranscribedReply(turn:Turn,text:string,transcribe:(form:string)=>string|null){
 if(!text.trim()||text.length>300)return undefined;
 const matched=turn.replies.filter(r=>r.forms.some(f=>{const p=transcribe(f);return p!==null&&matchesPinyin(text,[p])}));
 return matched.length===1?matched[0]:undefined;
}

