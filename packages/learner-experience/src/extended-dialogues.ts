import type {Dialogue,Turn,Reply} from './dialogue.js';
import type {Mission} from './missions.js';
// Synthetic replacement dialogues authored for the 2026-12-27 OSS release
// closure. Dialogue/turn/reply/mission IDs are preserved from the previous
// snapshot so stored references keep working; all wording is newly written
// (see docs/PROVENANCE-REPLACEMENTS.md).
const reply=(id:string,meaning:string,next:string|null,...forms:string[]):Reply=>({id,meaning,next,forms});
const turn=(id:string,partner:string,meaning:string,task:string,hint:string,...replies:Reply[]):Turn=>({id,partner,meaning,task,hint,replies});
export const extendedDialogues:readonly Dialogue[]=[
 {id:'xiaoyu-hotel',title:'Xiaoyu · At the hotel',description:'Check in, choose a room, ask about breakfast and find your room.',start:'booking',turns:[
  turn('booking','晚上好，请问您有预订吗？','Good evening. Do you have a reservation?','Say you have a booking, or that you have none.','我预订了 / 没有预订',
   reply('reserved','Yes, I have a reservation.','name','有的，我提前订了房','我预订过房间','有预订'),
   reply('walkin','No, I would like a room.','room','没有。我想订一间房','没预订，想住一晚','没订，想住一间','没有预订，我想开一间房')),
  turn('name','请问您叫什么名字？','May I ask your name?','Give your name, Xiaoyu.','我叫小雨',
   reply('yu','My name is Xiaoyu.','room','我叫小雨','名字是小雨','我的名字叫小雨')),
  turn('room','您住几晚？想要单人间还是双人间？','How many nights, and single or double room?','Say one or two nights.','住一晚 / 住两晚',
   reply('one','One night, a single room.','meal','住一晚，单人间','一晚就行','住一个晚上，单人间'),
   reply('two','Two nights, a double room.','meal','住两晚，双人间','两晚，住双人间','住两晚，要双人间')),
  turn('meal','房间包含早餐吗？需要我给您订早餐吗？','Does the room include breakfast? Shall I book it?','Ask for breakfast or decline it.','要早餐 / 不要早餐',
   reply('yes','Yes, please book breakfast.','floor','好，麻烦订早餐','要的，订一份早餐','好，请订早餐','订一份早餐吧'),
   reply('no','No breakfast needed, thank you.','floor','不用了，谢谢','不要早餐了','不用早餐，谢谢')),
  turn('floor','这是您的房卡，电梯在前面。祝您入住愉快！','Here is your key card; the lift is ahead. Enjoy your stay!','Thank the receptionist.','谢谢您',
   reply('thanks','Thank you very much.',null,'谢谢您，辛苦了','多谢您的帮助','太谢谢您了'))]},
 {id:'xiaoyu-station',title:'Xiaoyu · Find the station',description:'Ask directions, choose transport and confirm where to go.',start:'destination',turns:[
  turn('destination','您好，请问您想去哪里？','Hello, where would you like to go?','Say the train station or the airport.','去火车站 / 去机场',
   reply('station','I want to go to the train station.','station-distance','我想去火车站','去火车站怎么走','请问火车站怎么走'),
   reply('airport','I want to go to the airport.','airport-distance','我要去机场','去机场怎么走','我想去机场')),
  turn('station-distance','火车站离这里不远，您想走路去还是坐车去？','The station is not far. Walk or take transport?','Choose to walk.','走路去',
   reply('walk','I will walk there.','station-route','走路过去吧','我走路去','步行过去')),
  turn('airport-distance','去机场坐地铁最方便。您坐地铁好吗？','The subway is most convenient for the airport. Is that okay?','Accept the subway.','坐地铁',
   reply('metro','Yes, I will take the subway.','airport-route','好，我坐地铁去','坐地铁吧')),
  turn('station-route','出了门一直往前走，第一个路口左转就是。','Go straight out, then turn left at the first crossing.','Confirm turning left first.','第一个路口左转',
   reply('left','Turn left at the first crossing, understood.','confirm','第一个路口左转，明白了','先直行再左转，对吗','第一个路口左转，我明白了')),
  turn('airport-route','进了地铁站坐二号线，终点站就是机场。','Take Line 2 into the station; the last stop is the airport.','Confirm taking Line 2 to the end.','坐二号线到终点',
   reply('ahead','Line 2 to the last stop, understood.','confirm','坐二号线到终点站，对吗','二号线直达机场','坐二号线到终点站是吧')),
  turn('confirm','对，就是这样。还有问题吗？','That is right. Any other questions?','Say you understand and thank them.','明白了，谢谢',
   reply('none','I understand, thank you.','end','明白了，谢谢您','清楚了，谢谢','知道了，谢谢您')),
  turn('end','不客气，祝您一路顺利！','You are welcome. Have a smooth journey!','Say goodbye politely.','再见',
   reply('bye','Goodbye, thank you.',null,'再见，谢谢您','您慢走，再见'))]},
 {id:'xiaoming-meal',title:'Xiaoming · Dinner with a colleague',description:'Choose food, clarify a preference and settle the bill.',start:'food',turns:[
  turn('food','欢迎光临。您想吃什么？','Welcome. What would you like to eat?','Order rice or noodles.','要米饭 / 要面条',
   reply('rice','I would like rice.','rice-drink','我来一份米饭套餐','要米饭','给我一份米饭套餐'),
   reply('noodles','I would like noodles.','noodles-drink','我来一碗面条','要面条','给我一碗面条')),
  turn('rice-drink','喝点什么？我们有茶和矿泉水。','Something to drink? We have tea and mineral water.','Choose tea or water.','茶 / 矿泉水',
   reply('tea','Tea, please.','taste','来一杯茶','我喝茶','我要一杯茶'),
   reply('water','Mineral water, please.','taste','来瓶矿泉水','我喝矿泉水','给我一瓶矿泉水')),
  turn('noodles-drink','您要茶还是矿泉水？','Tea or mineral water for you?','Choose tea or water.','茶 / 矿泉水',
   reply('tea','Tea, please.','taste','请给我一杯茶','我要茶','一杯茶吧'),
   reply('water','Mineral water, please.','taste','请给我一瓶矿泉水','我要矿泉水','给我矿泉水')),
  turn('taste','菜怎么样？合口味吗？','How is the food? Does it suit your taste?','Say it is tasty, or a little salty.','好吃 / 有点儿咸',
   reply('good','Very tasty, thank you.','bill','很好吃，谢谢','味道真不错','真好吃，谢谢'),
   reply('salty','It is a little salty for me.','bill','有点儿咸，不过很好吃','稍微咸了点儿','有点儿咸，但是很好吃')),
  turn('bill','一共八十五元。您怎么付？','Eighty-five yuan in total. How will you pay?','Offer to pay the bill.','我来付钱',
   reply('pay','I will pay.','end','我来买单','这顿我请','我来结账')),
  turn('end','谢谢光临。下次再和朋友一起来！','Thanks for coming. Bring friends next time!','Agree to come again.','下次再来',
   reply('again','We will come again next time.',null,'好，下次还来','下次见，一定来','下次还来这儿吃','还会再来的'))]},
 {id:'xiaoming-weekend',title:'Xiaoming · Weekend plans',description:'Discuss your plans, negotiate a time and confirm a meeting.',start:'plan',turns:[
  turn('plan','周末你有什么打算？','What are your plans for the weekend?','Say you will study Chinese or exercise.','学习中文 / 锻炼身体',
   reply('study','I plan to study Chinese.','study-time','我打算学习中文','周末学中文'),
   reply('sport','I plan to exercise.','sport-time','我打算去锻炼','周末运动一下')),
  turn('study-time','那周六上午一起学可以吗？','Shall we study together on Saturday morning?','Decline the morning; you have class.','上午有课',
   reply('yes','Saturday morning works.','morning','周六上午可以','上午行','周六上午行'),
   reply('no','Saturday morning I have class.','afternoon','周六上午有课，下午行吗','上午不行，下午可以','上午有课，下午可以吗','周六上午我有课')),
  turn('sport-time','周六上午去跑步怎么样？','How about a run on Saturday morning?','Accept Saturday morning.','上午可以',
   reply('yes','Saturday morning is fine.','morning','周六上午可以','好，上午见','周六上午可以的'),
   reply('no','Saturday morning is fine too.','afternoon','上午也可以','下午也行','上午也可以去','周六上午也行')),
  turn('morning','好，就定在周六上午。去哪里见？','Good, Saturday morning it is. Where shall we meet?','Suggest the park or the library.','公园见 / 图书馆见',
   reply('agree','Let us meet at the park.','place','公园见吧','在公园见','在公园见面吧')),
  turn('afternoon','好，就定在周六下午。去哪里见？','Good, Saturday afternoon it is. Where shall we meet?','Suggest the library or the park.','图书馆见 / 公园见',
   reply('agree','Let us meet at the library.','place','图书馆见吧','在图书馆见','在图书馆见面吧')),
  turn('place','公园离你家近吗？','Is the park near your home?','Agree the meeting place.','就在公园见',
   reply('park','See you at the park then.','end','好，公园见','公园门口见','公园见'),
   reply('library','See you at the library then.','end','好，图书馆见','图书馆门口见','图书馆见')),
  turn('end','那周末见！','See you at the weekend then!','Say goodbye until then.','周末见',
   reply('bye','See you at the weekend.',null,'周末见','到时见','周末见面'))]},
];
export const extendedMissionOptions:Readonly<Record<string,readonly Mission[]>>={
 'xiaoyu-hotel':[{id:'reserved-two',goal:'As Xiaoyu, check in with a booking for two nights, request breakfast and thank the receptionist.',expected:{booking:'reserved',name:'yu',room:'two',meal:'yes',floor:'thanks'}},{id:'walkin-one',goal:'Without a booking, ask for one night and no breakfast, then thank the receptionist.',expected:{booking:'walkin',room:'one',meal:'no',floor:'thanks'}}],
 'xiaoyu-station':[{id:'walk',goal:'Get directions to the train station on foot and thank your helper.',expected:{destination:'station','station-distance':'walk','station-route':'left',confirm:'none',end:'bye'}},{id:'metro',goal:'Get directions to the airport by subway and thank your helper.',expected:{destination:'airport','airport-distance':'metro','airport-route':'ahead',confirm:'none',end:'bye'}}],
 'xiaoming-meal':[{id:'rice-tea',goal:'Order rice with tea, compliment the food, pay, and agree to return.',expected:{food:'rice','rice-drink':'tea',taste:'good',bill:'pay',end:'again'}},{id:'noodles-water',goal:'Order noodles with water, mention it is a little salty, pay, and agree to meet again.',expected:{food:'noodles','noodles-drink':'water',taste:'salty',bill:'pay',end:'again'}}],
 'xiaoming-weekend':[{id:'study-afternoon',goal:'Plan to study Chinese, propose the afternoon instead of the morning, and meet at the library.',expected:{plan:'study','study-time':'no',afternoon:'agree',place:'library',end:'bye'}},{id:'sport-morning',goal:'Plan to exercise on Saturday morning and meet at the park.',expected:{plan:'sport','sport-time':'yes',morning:'agree',place:'park',end:'bye'}}]};

