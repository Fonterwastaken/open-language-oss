import type {Dialogue,Reply,Turn} from './dialogue.js';
import type {Mission} from './missions.js';
// Synthetic replacement dialogues authored for the 2026-12-27 OSS release
// closure. Dialogue/turn/reply/mission IDs are preserved from the previous
// snapshot; all wording is newly written (see docs/PROVENANCE-REPLACEMENTS.md).
const reply=(id:string,meaning:string,next:string|null,...forms:string[]):Reply=>({id,meaning,next,forms});
const turn=(id:string,partner:string,meaning:string,task:string,hint:string,...replies:Reply[]):Turn=>({id,partner,meaning,task,hint,replies});
export const r47Dialogues:readonly Dialogue[]=[
 {id:'r47-cafe-sold-out',title:'At a café · change your order',description:'The server has run out of your first choice. Find an alternative or decline politely.',start:'offer',turns:[
  turn('offer','对不起，红茶卖完了。您可以换咖啡，或者来瓶矿泉水。','Sorry, black tea is sold out. Coffee, or mineral water instead?','Choose coffee or mineral water.','换咖啡 / 矿泉水',
   reply('coffee','Then coffee, please.','coffee','那来一杯咖啡吧','换成咖啡好了','那我喝咖啡'),
   reply('water','Mineral water then.','water','那给我一瓶矿泉水','就来矿泉水吧','给我矿泉水')),
  turn('coffee','好的。咖啡加牛奶吗？','Certainly. Milk in the coffee?','Ask for milk.','加牛奶',
   reply('milk','Yes, with milk please.','end','加一点儿牛奶','要牛奶，谢谢','请加牛奶')),
  turn('water','矿泉水要常温的还是冰镇的？','Room-temperature or chilled water?','Choose room-temperature water.','常温的',
   reply('room','Room temperature, please.','end','常温的就行','不冰，常温','来常温的')),
  turn('end','马上给您送来。','Coming right away.','Thank the server.','谢谢',
   reply('thanks','Thank you.',null, '谢谢','多谢','谢谢你'))]},
 {id:'r47-plan-conflict',title:'Make plans · a scheduling conflict',description:'Your friend cannot make the original time. Agree on a different time or place.',start:'conflict',turns:[
  turn('conflict','明天上午我有事，来不了了，改个时间行吗？','I have something on tomorrow morning; can we change the time?','Propose tomorrow morning, or the day after.','明天上午 / 后天',
   reply('morning','Tomorrow morning then.','morning','那还是明天上午吧','就明天上午','改到明早吧'),
   reply('later','The day after tomorrow then.','later','改到后天吧','后天可以吗','那就后天吧')),
  turn('morning','好。在哪里碰面？','Good. Where shall we meet?','Suggest the school entrance.','学校门口',
   reply('school','Meet at the school entrance.','end','学校门口见','在学校门口碰头','我们学校门口见')),
  turn('later','后天我下午三点有空。','I am free at three on the day after tomorrow.','Confirm the day after at three.','后天下午三点',
   reply('three','Day after tomorrow at three, agreed.','end','后天下午三点，好的','三点见','后天三点见')),
  turn('end','那就这么定了。','Settled then.','Say goodbye.','定了',
   reply('bye','Settled. See you then.',null, '好，就这么定了','定了，再见','就这样说定了'))]},
 {id:'r47-shopping-alternative',title:'Shopping · find an alternative',description:'The item you want is unavailable. Find a suitable alternative.',start:'stock',turns:[
  turn('stock','这款白色已经没有了。您看看别的颜色？','This white one is out of stock. Another colour?','Ask for another colour, or for something cheaper.','别的颜色 / 便宜一点儿',
   reply('color','Any other colours?','color','还有别的颜色吗','换个颜色看看','有其他颜色吗'),
   reply('price','Something cheaper?','price','有便宜的吗','想看看便宜一点儿的','便宜点儿的有吗')),
  turn('color','蓝色还有。您要试穿吗？','Blue is still available. Will you try it on?','Ask to try the blue one.','试试蓝色的',
   reply('try','Let me try the blue one.','end','试试蓝色的','穿一下蓝色这件','我试试蓝色的')),
  turn('price','这件小号的便宜些，您看看？','This smaller one is cheaper. Take a look?','Ask for the smaller size.','看看小号的',
   reply('small','Show me the small size.','end','我要小号的','看一下小的','给我小号看看')),
  turn('end','好的，我给您拿过来。','Certainly, I will bring it.','Thank the assistant.','谢谢',
   reply('thanks','Thank you.',null, '谢谢您','多谢','谢谢你的帮助'))]},
 {id:'r47-directions-detour',title:'Directions · a change of route',description:'A road is closed. Work out how to get to your destination.',start:'closed',turns:[
  turn('closed','前面那条路在施工，走不通了。您去哪儿？','The road ahead is under construction. Where are you going?','Say the subway station or the train station.','去地铁站 / 去火车站',
   reply('metro','I am going to the subway station.','metro','我去地铁站','想到地铁站去','我想去地铁站'),
   reply('train','I am going to the train station.','train','我去火车站','要去火车站','我要到火车站去')),
  turn('metro','去地铁站的话，前面第一个路口左转就到了。','For the subway, turn left at the first crossing ahead.','Ask whether to turn left.','第一个路口左转吗',
   reply('left','Turn left at the first crossing?','end','第一个路口左转，对吗','往左拐是吗','在第一个路口左转吗')),
  turn('train','火车站要坐公交车。在那边站台上车。','Take a bus to the train station, from the stop over there.','Ask where to board the bus.','在哪儿坐公交车',
   reply('bus','Where do I catch the bus?','end','在哪儿上公交车','公交车站在哪里','应该在哪儿坐公交车')),
  turn('end','跟着指示牌走就不会错。','Follow the signs and you will not go wrong.','Thank them.','谢谢',
   reply('thanks','Thank you very much.',null, '谢谢您','多谢指路','谢谢你的指路'))]},
];
export const r47Missions:Readonly<Record<string,readonly Mission[]>>={
 'r47-cafe-sold-out':[{id:'coffee-milk',goal:'Switch from sold-out tea to coffee with milk.',expected:{offer:'coffee',coffee:'milk',end:'thanks'}},{id:'water-room',goal:'Choose room-temperature mineral water instead.',expected:{offer:'water',water:'room',end:'thanks'}}],
 'r47-plan-conflict':[{id:'morning-school',goal:'Move the plan to tomorrow morning at the school entrance.',expected:{conflict:'morning',morning:'school',end:'bye'}},{id:'later-three',goal:'Move the plan to the day after tomorrow afternoon at three.',expected:{conflict:'later',later:'three',end:'bye'}}],
 'r47-shopping-alternative':[{id:'color-try',goal:'Ask for another colour and try on the blue item.',expected:{stock:'color',color:'try',end:'thanks'}},{id:'price-small',goal:'Ask for a cheaper item, then the smaller size.',expected:{stock:'price',price:'small',end:'thanks'}}],
 'r47-directions-detour':[{id:'metro-left',goal:'Say you are heading to the subway station and ask about turning left.',expected:{closed:'metro',metro:'left',end:'thanks'}},{id:'train-bus',goal:'Say you are heading to the train station and ask where the bus stops.',expected:{closed:'train',train:'bus',end:'thanks'}}]};

