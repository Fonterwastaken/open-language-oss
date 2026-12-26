import type {Dialogue,Turn,Reply} from './dialogue.js';
import type {Mission} from './missions.js';
// Each route has a different communicative intent and partner follow-up.
// These are practice drafts, not reviewed native-speaker material.
type Answer=readonly [string,...string[]];
type Prompt=readonly [string,string,string,string];
type Route={id:string;goal:string;answer:Answer;follow:Prompt;reply:Answer};
type Pair={id:string;title:string;description:string;prompt:Prompt;routes:readonly [Route,Route];closing:readonly [...Prompt,Answer]};
const pairs:readonly Pair[]=[
 {id:'r47-first-visit',title:'A first visit',description:'Greet somebody and respond politely when your friend is not home.',prompt:['你好！你来找谁？','Hello! Who are you here to see?','Greet the person and say who you want to see.','你好，我来找…'],routes:[
  {id:'yu',goal:'Greet the person, ask for Xiaoyu, and say you will come tomorrow.',answer:['Hello, I came to see Xiaoyu.','你好我来找小雨','您好我来找小雨'],follow:['对不起，小雨现在不在。','Sorry, Xiaoyu is not here now.','Say it is okay and that you will come tomorrow.','没关系，我明天…'],reply:['No problem; I will come tomorrow.','没关系我明天再来','没关系那我明天再来']},
  {id:'ming',goal:'Greet the person, ask for Xiaoming, and say you will wait.',answer:['Hello, I came to see Xiaoming.','你好我来找小明','您好我来找小明'],follow:['对不起，小明还没回来。','Sorry, Xiaoming is not back yet.','Say it is okay and that you will wait here.','没关系，我在这儿…'],reply:['No problem; I will wait here.','没关系我在这儿等一下','没关系我在这里等他']}
 ],closing:['谢谢你的理解。','Thank you for understanding.','Respond politely.','不客气',['You are welcome.','不客气','不用客气']]},
 {id:'r47-photo-people',title:'Talk about a photo',description:'Introduce a person and identify another person in the photo.',prompt:['照片里站在你旁边的是谁？','Who is standing beside you in the photo?','Introduce your brother or sister.','他是… / 她是…'],routes:[
  {id:'brother',goal:'Introduce your older brother, then say you are both students.',answer:['He is my older brother.','他是我哥哥','他是我的哥哥'],follow:['你们两个都是学生吗？','Are both of you students?','Say you are both students.','我们都是…'],reply:['We are both students.','我们两个都是学生','我们都是学生']},
  {id:'sister',goal:'Introduce your older sister, then say she is a teacher.',answer:['She is my older sister.','她是我姐姐','她是我的姐姐'],follow:['你姐姐也是学生吗？','Is your older sister also a student?','Say she is a teacher, not a student.','她不是…'],reply:['She is not a student; she is a teacher.','她不是学生她是老师','她不是学生是老师']}
 ],closing:['你们看起来很高兴。','You look happy together.','Say your family members get along well.','我们一家人…',['Our family gets along well.','我们一家人关系很好','我们家人关系很好']]},
 {id:'r47-drink-request',title:'Ask for another drink',description:'Decline a drink and ask whether you can have something else.',prompt:['我们有咖啡和茶。你想喝什么？','We have coffee and tea. What would you like to drink?','Decline coffee and ask for tea, or decline tea and ask for water.','我不想喝…，可以…吗？'],routes:[
  {id:'tea',goal:'Decline coffee and ask for tea.',answer:['I do not want coffee. May I have tea?','我不想喝咖啡可以喝茶吗','我不要咖啡可以给我茶吗'],follow:['当然可以。你想喝热茶吗？','Of course. Would you like hot tea?','Ask for hot tea.','请给我…'],reply:['Hot tea, please.','请给我一杯热茶','我要一杯热茶谢谢']},
  {id:'water',goal:'Decline tea and ask for water.',answer:['I do not want tea. May I have water?','我不想喝茶可以喝水吗','我不要茶可以给我水吗'],follow:['当然可以。你想喝冰水吗？','Of course. Would you like iced water?','Say you want water without ice.','不要冰的'],reply:['Water without ice, please.','请给我一杯不加冰的水','我想喝不加冰的水']}
 ],closing:['好的，请等一下。','Okay, please wait a moment.','Thank the server.','谢谢',['Thank you.','谢谢您帮忙','麻烦您了']]},
 {id:'r47-menu-needs',title:'Read the breakfast menu',description:'Choose something from a simple menu based on hunger or thirst.',prompt:['今天有面包、鸡蛋、牛奶和果汁。你想来点儿什么？','Today we have bread, eggs, milk and juice. What would you like?','Say you are hungry and want bread, or thirsty and want juice.','我饿了 / 我渴了'],routes:[
  {id:'bread',goal:'Say you are hungry, choose bread and ask for an egg too.',answer:['I am hungry; I want bread.','我饿了我想吃面包','我饿了想吃点面包'],follow:['还要一个鸡蛋吗？','Would you also like an egg?','Say you want an egg too.','我还想要…'],reply:['I would also like an egg.','我还想要一个鸡蛋','再给我一个鸡蛋吧']},
  {id:'juice',goal:'Say you are thirsty, choose juice and request it cold.',answer:['I am thirsty; I want juice.','我渴了我想喝果汁','我渴了想喝点果汁'],follow:['果汁有冰的，你要吗？','We have chilled juice; would you like that?','Say you want cold juice.','我要冰的'],reply:['Chilled juice, please.','我要一杯冰果汁','请给我冰的果汁']}
 ],closing:['好，我给你准备。','Okay, I will prepare that for you.','Thank the person.','谢谢',['Thanks.','谢谢你帮忙','麻烦你了']]},
 {id:'r47-belongings',title:'Whose belongings?',description:'Say what you have and identify an object that belongs to you.',prompt:['你带电脑了，还是带手机了？','Did you bring a computer or a phone?','Say you have a computer but no phone, or the reverse.','我有…，没有…'],routes:[
  {id:'computer',goal:'Say you have a computer and identify it as yours.',answer:['I have a computer but no phone.','我有电脑没有手机','我有电脑但是没有手机'],follow:['桌上这台电脑是你的吗？','Is the computer on the table yours?','Say it is your computer.','这是我的…'],reply:['Yes, that is my computer.','对这是我的电脑','这台电脑是我的']},
  {id:'phone',goal:'Say you have a phone and identify it as yours.',answer:['I have a phone but no computer.','我有手机没有电脑','我有手机但是没有电脑'],follow:['桌上这个手机是你的吗？','Is the phone on the table yours?','Say it is your phone.','这是我的…'],reply:['Yes, that is my phone.','对这是我的手机','这个手机是我的']}
 ],closing:['好，我知道了。','Okay, I understand.','Thank the person for asking.','谢谢',['Thanks.','谢谢你关心','谢谢你问我']]},
 {id:'r47-language-ability',title:'What can you do in Chinese?',description:'Talk about speaking and writing abilities without claiming expertise.',prompt:['你现在会说中文吗？','Can you speak Chinese now?','Say you speak a little or cannot speak Chinese yet.','我会… / 我还不会…'],routes:[
  {id:'little',goal:'Say you can speak a little and write a few characters.',answer:['I can speak a little Chinese.','我会说一点儿中文','我会说一点中文'],follow:['那你会写汉字吗？','Then can you write Chinese characters?','Say you can write a few characters.','我会写…'],reply:['I can write a few characters.','我会写几个汉字','我会写几个简单的汉字']},
  {id:'beginner',goal:'Say you cannot speak Chinese yet and cannot yet write characters.',answer:['I cannot speak Chinese yet.','我还不会说中文','我现在还不会说中文'],follow:['你现在会写汉字吗？','Can you write characters now?','Say you cannot write characters yet.','我还不会写…'],reply:['I cannot write characters yet.','我还不会写汉字','我现在还不会写汉字']}
 ],closing:['没关系，我们慢慢学。','No problem, we can learn gradually.','Say you would like to learn together.','一起学',['Let’s learn together.','我们一起学中文吧','那我们一起学吧']]},
 {id:'r47-daily-routine',title:'A day in your life',description:'Talk about what you do in the morning and evening.',prompt:['你早上一般做什么？','What do you usually do in the morning?','Say you study Chinese or go to work.','我早上…'],routes:[
  {id:'study',goal:'Say you study Chinese in the morning and read in the evening.',answer:['I study Chinese in the morning.','我早上学习中文','我每天早上学中文'],follow:['你晚上还学习吗？','Do you also study in the evening?','Say you read books in the evening.','我晚上…'],reply:['I read books in the evening.','我晚上读一会儿书','我每天晚上读书']},
  {id:'work',goal:'Say you go to work in the morning and rest in the evening.',answer:['I go to work in the morning.','我早上去工作','我每天早上去上班'],follow:['你晚上工作吗？','Do you work in the evening?','Say you rest in the evening.','我晚上…'],reply:['I rest in the evening.','我晚上在家休息','我晚上不工作在家休息']}
 ],closing:['你的生活很有规律。','Your life has a regular routine.','Say you try to keep a regular routine.','我每天…',['I try to keep a regular routine.','我每天尽量按时休息','我尽量每天按时起床']]},
 {id:'r47-current-location',title:'Where are you now?',description:'Answer a friend asking where you are and what you are doing.',prompt:['你现在在哪儿？','Where are you now?','Say you are at school or at home.','我现在在…'],routes:[
  {id:'school',goal:'Say you are at school and clarify you are at the entrance.',answer:['I am at school now.','我现在在学校','我还在学校'],follow:['你在学校里面吗？','Are you inside the school?','Say you are at the school entrance.','我在…门口'],reply:['I am at the school entrance.','我在学校的门口','我现在在学校门口']},
  {id:'home',goal:'Say you are home and that you are reading there.',answer:['I am at home now.','我现在在家','我还在家'],follow:['你在家做什么呢？','What are you doing at home?','Say you are reading at home.','我在家…'],reply:['I am reading at home.','我现在在家看书','我在家读一会儿书']}
 ],closing:['好，那我一会儿再联系你。','Okay, I will contact you again in a little while.','Say you will talk later.','一会儿见',['Talk to you later.','好我们一会儿再聊','好的待会儿聊']]}
];
const reply=(id:string,a:Answer,next:string|null):Reply=>({id,meaning:a[0],forms:a.slice(1),next});
const turn=(id:string,p:Prompt,replies:Reply[]):Turn=>({id,partner:p[0],meaning:p[1],task:p[2],hint:p[3],replies});
export const foundationDialogues:readonly Dialogue[]=pairs.map(p=>({id:p.id,title:p.title,description:p.description,start:'start',turns:[
 turn('start',p.prompt,p.routes.map(r=>reply(r.id,r.answer,r.id))),
 ...p.routes.map(r=>turn(r.id,r.follow,[reply('continue',r.reply,'end')])),
 turn('end',p.closing.slice(0,4) as unknown as Prompt,[reply('end',p.closing[4],null)])
]}));
export const foundationMissions:Readonly<Record<string,readonly Mission[]>>=Object.fromEntries(pairs.map(p=>[p.id,p.routes.map(r=>({id:r.id,goal:r.goal,expected:{start:r.id,[r.id]:'continue',end:'end'}}))]));
/** Same twenty fixed curriculum IDs as release-closure.test.mjs; explicit
 * objective-to-situation mapping, not a proxy based on dialogue count. */
export const objectiveDialogues:Readonly<Record<string,string>>={
 'first-greeting':'r47-first-visit','polite-replies':'r47-first-visit','first-people':'r47-photo-people','more-people':'r47-photo-people','names':'meet','identity':'r47-photo-people','personal-details':'r47-photo-people','drinks':'cafe','questions':'r47-drink-request','food':'xiaoming-meal','menu':'r47-menu-needs','food-needs':'r47-menu-needs','preferences':'meet','have':'r47-belongings','possessive':'r47-belongings','abilities':'r47-language-ability','routine':'r47-daily-routine','location':'r47-current-location','go':'plans','directions':'r47-directions-detour'
};

