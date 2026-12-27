import type {Dialogue,Turn,Reply} from './dialogue.js';
import type {Mission} from './missions.js';
// Synthetic replacement foundation dialogues authored for the 2026-12-27 OSS
// release closure. Dialogue/route/mission IDs and the objective map are
// preserved; all wording is newly written (see docs/PROVENANCE-REPLACEMENTS.md).
// Practice drafts, not reviewed native-speaker material.
type Answer=readonly [string,...string[]];
type Prompt=readonly [string,string,string,string];
type Route={id:string;goal:string;answer:Answer;follow:Prompt;reply:Answer};
type Pair={id:string;title:string;description:string;prompt:Prompt;routes:readonly [Route,Route];closing:readonly [...Prompt,Answer]};
const pairs:readonly Pair[]=[
 {id:'r47-first-visit',title:'A first visit',description:'Greet somebody and respond politely when your friend is not home.',prompt:['你好，请问您找谁？','Hello! Who are you looking for?','Greet the person and say who you want to see.','我来找…'],routes:[
  {id:'yu',goal:'Greet the person, ask for Xiaoyu, and say you will come tomorrow.',answer:['Hello, I came to see Xiaoyu.','你好，我来找小雨','您好，我是来找小雨的'],follow:['对不起，小雨刚刚出门了。','Sorry, Xiaoyu just went out.','Say it is fine and you will come tomorrow.','没关系，我明天再来'],reply:['No problem, I will come again tomorrow.','没关系，我明天再来','那好，我明天过来']},
  {id:'ming',goal:'Greet the person, ask for Xiaoming, and say you will wait.',answer:['Hello, I came to see Xiaoming.','您好，我来找小明','你好，我找小明'],follow:['他还没回来。您等一会儿吗？','He is not back yet. Will you wait a while?','Say you will wait for him.','我等他一会儿'],reply:['I will wait for him a while.','那我等他一会儿','没关系，我等他回来']}
 ],closing:['好的，慢走，明天见。','Okay, take care. See you tomorrow.','Say goodbye until tomorrow.','明天见',['Goodbye, see you tomorrow.','再见，明天见','慢走，明天来']]},
 {id:'r47-photo-people',title:'Talk about a photo',description:'Introduce a person and identify another person in the photo.',prompt:['照片里站在你旁边的是谁？','Who is the person standing beside you in the photo?','Introduce your older brother or sister.','他是我哥哥 / 她是我姐姐'],routes:[
  {id:'brother',goal:'Introduce your older brother, then say you are both students.',answer:['He is my older brother.','他是我哥哥','他是我的哥哥'],follow:['你们两个都是学生吗？','Are both of you students?','Say you are both students.','我们都是学生'],reply:['Yes, we are both students.','我们都是学生','对，我们都是学生']},
  {id:'sister',goal:'Introduce your older sister, then say she is a teacher.',answer:['She is my older sister.','她是我姐姐','她是我的姐姐'],follow:['你姐姐也是学生吗？','Is your older sister also a student?','Say she is a teacher, not a student.','她是老师'],reply:['She is a teacher, not a student.','她是老师，不是学生','姐姐是老师']}
 ],closing:['谢谢你给我看这张照片。','Thank you for showing me this photo.','Say you are welcome.','不客气',['You are welcome.','不用谢','不客气']]},
 {id:'r47-drink-request',title:'Ask for another drink',description:'Decline a drink and ask whether you can have something else.',prompt:['咖啡和茶都有，你想喝点儿什么？','We have coffee and tea. What would you like?','Decline one and ask for the other, or for water.','我喝…，可以吗'],routes:[
  {id:'tea',goal:'Decline coffee and ask for tea.',answer:['I do not drink coffee. May I have tea?','我不喝咖啡，喝茶行吗','不要咖啡，我要茶'],follow:['当然可以。您要热茶吗？','Of course. Hot tea?','Ask for hot tea.','给我热茶'],reply:['Hot tea, please.','给我热茶，谢谢','来一杯热茶']},
  {id:'water',goal:'Decline tea and ask for water.',answer:['I do not want tea. May I have water?','我不想喝茶，给我水行吗','茶不要了，我喝水'],follow:['可以。冰水还是常温的？','Certainly. Iced or room-temperature?','Say you want water without ice.','常温的就行'],reply:['Room-temperature is fine.','常温的就行','不要冰的，常温水']}
 ],closing:['好的，请您稍等一会儿。','Certainly, please wait a moment.','Say you will wait.','好的，我等一下',['Okay, I will wait.','好的，谢谢','我在这儿等'] ]},
 {id:'r47-menu-needs',title:'Read the breakfast menu',description:'Choose something from a simple menu based on hunger or thirst.',prompt:['早餐有面包、鸡蛋、牛奶和果汁，你想选什么？','For breakfast there is bread, eggs, milk and juice. What will you choose?','Say whether you are hungry or thirsty and choose.','我饿了 / 我渴了'],routes:[
  {id:'bread',goal:'Say you are hungry, choose bread and ask for an egg too.',answer:['I am hungry; I want bread.','我饿了，来块面包吧','我饿了，想吃面包'],follow:['还要一个鸡蛋吗？','Would you also like an egg?','Say you want an egg too.','还要鸡蛋'],reply:['Yes, an egg too, please.','还要一个鸡蛋','再来一个鸡蛋']},
  {id:'juice',goal:'Say you are thirsty, choose juice and request it cold.',answer:['I am thirsty; I want juice.','我渴了，我想喝果汁','渴了，来杯果汁'],follow:['果汁有冰的，要吗？','The juice can be iced. Would you like that?','Say you want it iced.','要冰的'],reply:['Yes, iced please.','要冰的果汁','来杯冰果汁']}
 ],closing:['早餐马上就好，请慢用。','Breakfast is almost ready; enjoy.','Say thank you.','谢谢',['Thank you.','谢谢您','多谢了'] ]},
 {id:'r47-belongings',title:'Whose belongings?',description:'Say what you have and identify an object that belongs to you.',prompt:['你今天带电脑了，还是带手机了？','Did you bring a computer or a phone today?','Say which one you brought.','我带了…'],routes:[
  {id:'computer',goal:'Say you have a computer and identify it as yours.',answer:['I have a computer but no phone.','我带了电脑，没有手机','有电脑，没带手机'],follow:['桌上那台电脑是你的吗？','Is that computer on the table yours?','Say it is your computer.','那是我的电脑'],reply:['Yes, that is my computer.','对，那是我的电脑','是的，是我的']},
  {id:'phone',goal:'Say you have a phone and identify it as yours.',answer:['I have a phone but no computer.','我带了手机，没带电脑','有手机，电脑没带'],follow:['你手里这个是你的手机吗？','Is the phone in your hand yours?','Say it is your phone.','这是我的手机'],reply:['Yes, this is my phone.','对，这是我的手机','是我的手机']}
 ],closing:['那就把东西放在桌上吧。','Then put your things on the table.','Agree to put them there.','好的，就放这儿',['Okay, right here.','好的，放桌上','好，我放这儿'] ]},
 {id:'r47-language-ability',title:'What can you do in Chinese?',description:'Talk about speaking and writing abilities without claiming expertise.',prompt:['你现在会说中文吗？','Can you speak Chinese now?','Say how much Chinese you can speak.','会说一点儿 / 还不会'],routes:[
  {id:'little',goal:'Say you can speak a little and write a few characters.',answer:['I can speak a little Chinese.','我会说一点儿中文','会说一点中文'],follow:['那你会写汉字吗？','Then can you write Chinese characters?','Say you can write a few.','会写几个字'],reply:['I can write a few characters.','会写几个字','能写几个汉字']},
  {id:'beginner',goal:'Say you cannot speak Chinese yet and cannot yet write characters.',answer:['I cannot speak Chinese yet.','我还不会说中文','现在还不会说中文'],follow:['你现在会写汉字吗？','Can you write characters now?','Say you cannot write them yet.','还不会写'],reply:['Not yet; I cannot write characters yet.','还不会写汉字','现在还不会']}
 ],closing:['没关系，慢慢学，不着急。','No problem, learn slowly, no rush.','Say you will take it slowly.','慢慢来',['I will take it slowly.','不着急，慢慢学','好的，我慢慢来'] ]},
 {id:'r47-daily-routine',title:'A day in your life',description:'Talk about what you do in the morning and evening.',prompt:['你早上一般做什么？','What do you usually do in the morning?','Say you study Chinese in the morning or go to work.','早上我…'],routes:[
  {id:'study',goal:'Say you study Chinese in the morning and read in the evening.',answer:['I study Chinese in the morning.','我早上学习中文','早上我学中文'],follow:['你晚上还学习吗？','Do you study in the evening too?','Say you read books in the evening.','晚上看书'],reply:['In the evening I read books.','晚上看书','晚上读一会儿书']},
  {id:'work',goal:'Say you go to work in the morning and rest in the evening.',answer:['I go to work in the morning.','我早上去上班','早上我去工作'],follow:['你晚上工作吗？','Do you work in the evening?','Say you rest in the evening.','晚上休息'],reply:['In the evening I rest.','晚上休息','晚上休息看书']}
 ],closing:['这个习惯很好，继续保持。','That is a good habit; keep it up.','Thank them.','谢谢',['Thank you.','谢谢，我会继续的','谢谢，我坚持'] ]},
 {id:'r47-current-location',title:'Where are you now?',description:'Answer a friend asking where you are and what you are doing.',prompt:['你现在在哪儿呢？','Where are you now?','Say you are at school or at home.','我现在在…'],routes:[
  {id:'school',goal:'Say you are at school and clarify you are at the entrance.',answer:['I am at school now.','我现在在学校','我还在学校'],follow:['你在学校里面吗？','Are you inside the school?','Say you are at the school entrance.','我在校门口'],reply:['I am at the school gate.','我在校门口','就在学校门口等着']},
  {id:'home',goal:'Say you are home and that you are reading there.',answer:['I am at home now.','我现在在家','我还在家'],follow:['你在家做什么呢？','What are you doing at home?','Say you are reading at home.','在家看书'],reply:['I am reading at home.','我在家看书','现在在家读书']}
 ],closing:['原来这样，那一会儿再联系。','I see. Talk again in a little while.','Agree to talk later.','一会儿联系',['Talk later.','好，一会儿联系','行，晚点聊'] ]},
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

