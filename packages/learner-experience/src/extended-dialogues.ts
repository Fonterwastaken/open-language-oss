import type {Dialogue,Turn,Reply} from './dialogue.js';
import type {Mission} from './missions.js';
const reply=(id:string,meaning:string,next:string|null,...forms:string[]):Reply=>({id,meaning,next,forms});
const turn=(id:string,partner:string,meaning:string,task:string,hint:string,...replies:Reply[]):Turn=>({id,partner,meaning,task,hint,replies});
export const extendedDialogues:readonly Dialogue[]=[
 {id:'xiaoyu-hotel',title:'Xiaoyu · At the hotel',description:'Check in, choose a room, ask about breakfast and find your room.',start:'booking',turns:[
  turn('booking','您好，您预订了房间吗？','Hello, have you booked a room?','Tell the receptionist you have a reservation or need a room.','我预订了… / 我想要…',reply('reserved','I have booked a room.','name','我预订了房间','预订了','我订了房间'),reply('walkin','I would like a room.','room','没有我想要一个房间','我想要一个房间','我想住在这里','我想要房间')),
  turn('name','请问，您叫什么名字？','May I ask your name?','Give your name as Xiaoyu.','我叫…',reply('yu','My name is Xiaoyu.','room','我叫小雨','小雨','我的名字是小雨')),
  turn('room','您想住一晚还是两晚？','Would you like to stay one night or two?','Say how many nights.','我想住…',reply('one','One night.','meal','我想住一晚','住一晚','一晚'),reply('two','Two nights.','meal','我想住两晚','住两晚','两晚')),
  turn('meal','明天早上有早餐。您需要吗？','There is breakfast tomorrow morning. Do you need it?','Accept or decline breakfast.','我需要… / 不用了',reply('yes','I would like breakfast.','floor','我需要早餐','需要','我要早餐','好的谢谢'),reply('no','No need, thank you.','floor','不用了谢谢','我不需要早餐','不用了')),
  turn('floor','您的房间在三楼。','Your room is on the third floor.','Thank the receptionist.','谢谢您',reply('thanks','Thank you. ',null,'谢谢','谢谢您','好的谢谢'))
 ]},
 {id:'xiaoyu-station',title:'Xiaoyu · Find the station',description:'Ask directions, choose transport and confirm where to go.',start:'destination',turns:[
  turn('destination','您好，您要去哪里？','Hello, where do you want to go?','Say you want to go to the train station or airport.','我想去…',reply('station','I want to go to the station.','station-distance','我想去火车站','我要去火车站','去火车站'),reply('airport','I want to go to the airport.','airport-distance','我想去机场','我要去机场','去机场')),
  turn('station-distance','火车站离这里不远。','The train station is not far from here.','Ask whether you can walk there.','可以…吗？',reply('walk','Can I walk there?','station-route','可以走路去吗','我可以走路去吗','可以走过去吗')),
  turn('airport-distance','机场离这里很远。','The airport is far from here.','Ask whether you can take the subway.','可以坐…吗？',reply('metro','Can I take the subway?','airport-route','可以坐地铁吗','我可以坐地铁吗')),
  turn('station-route','可以。先向左走，再向右走。','Yes. First go left, then right.','Confirm that you go left first.','先向…走',reply('left','First I go left.','confirm','我先向左走','先向左走','先往左走')),
  turn('airport-route','可以。地铁站就在前面。','Yes. The subway station is just ahead.','Confirm the subway station is ahead.','地铁站在…',reply('ahead','The subway station is ahead.','confirm','地铁站在前面','地铁站就在前面','在前面')),
  turn('confirm','您还有别的问题吗？','Do you have any other questions?','Say no and thank the person.','没有，谢谢',reply('none','No, thanks.','end','没有谢谢','没有了谢谢','不用了谢谢')),
  turn('end','不客气，祝您一路顺风！','You are welcome. Have a good trip!','Say goodbye.','再见',reply('bye','Goodbye.',null,'再见','谢谢再见'))
 ]},
 {id:'xiaoming-meal',title:'Xiaoming · Dinner with a colleague',description:'Choose food, clarify a preference and settle the bill.',start:'food',turns:[
  turn('food','你想吃面条还是米饭？','Would you like noodles or rice?','Choose rice or noodles.','我想吃…',reply('rice','Rice, please.','rice-drink','我想吃米饭','我要米饭','米饭'),reply('noodles','Noodles, please.','noodles-drink','我要面条','面条','我想要面条')),
  ...['rice','noodles'].map(food=>turn(food+'-drink','你想喝茶还是水？','Would you like tea or water?','Choose a drink.','我想喝…',reply('tea','Tea, please.','taste','我想喝茶','我要茶','茶'),reply('water','Water, please.','taste','我想喝水','我要水','水'))),
  turn('taste','你觉得这道菜怎么样？','What do you think of this dish?','Say it is tasty or a little salty.','我觉得…',reply('good','I think it is delicious.','bill','我觉得很好吃','很好吃','我觉得这道菜很好吃'),reply('salty','I think it is a little salty.','bill','我觉得有点儿咸','有点儿咸','我觉得这道菜有点儿咸')),
  turn('bill','我们现在买单吗？','Shall we pay the bill now?','Agree to pay now.','好，我们…',reply('pay','Okay, let’s pay.','end','好我们买单','我们买单吧','好的买单')),
  turn('end','今天很开心，下次再一起吃饭吧！','I had a good time today. Let’s eat together again next time!','Agree to meet again.','好，下次…',reply('again','Okay, next time.',null,'好下次见','好的下次见','好啊','好下次一起吃饭'))
 ]},
 {id:'xiaoming-weekend',title:'Xiaoming · Weekend plans',description:'Discuss your plans, negotiate a time and confirm a meeting.',start:'plan',turns:[
  turn('plan','你周末打算做什么？','What do you plan to do this weekend?','Say you plan to study Chinese or exercise.','我打算…',reply('study','I plan to study Chinese.','study-time','我打算学习中文','我打算学中文'),reply('sport','I plan to exercise.','sport-time','我打算运动','我想运动')),
  ...['study','sport'].map(plan=>turn(plan+'-time','星期六上午你有空吗？','Are you free on Saturday morning?','Accept or say you are busy.','我有空 / 我没空',reply('yes','I am free.','morning','我有空','有空','我星期六上午有空'),reply('no','I am busy.','afternoon','我没空','没有空','我上午很忙','我没时间'))),
  turn('morning','那我们星期六上午见面吧。','Then let’s meet Saturday morning.','Agree to meet in the morning.','好，上午见',reply('agree','Okay, see you in the morning.','place','好上午见','好的上午见','好星期六上午见')),
  turn('afternoon','那星期六下午怎么样？','How about Saturday afternoon then?','Accept the afternoon.','下午可以',reply('agree','The afternoon works.','place','下午可以','星期六下午可以','好下午见')),
  turn('place','我们在哪里见面？','Where should we meet?','Suggest the park or the library.','我们在…见面吧',reply('park','Let’s meet at the park.','end','我们在公园见面吧','在公园见','公园'),reply('library','Let’s meet at the library.','end','我们在图书馆见面吧','在图书馆见','图书馆')),
  turn('end','好的，到时候见！','Okay, see you then!','Confirm and say goodbye.','到时候见',reply('bye','See you then.',null,'到时候见','好的再见','再见'))
 ]}
];
export const extendedMissionOptions:Readonly<Record<string,readonly Mission[]>>={
 'xiaoyu-hotel':[
 {id:'reserved-two',goal:'You are Xiaoyu. Check in with your reservation, stay two nights, request breakfast and thank the receptionist.',expected:{booking:'reserved',name:'yu',room:'two',meal:'yes',floor:'thanks'}},
 {id:'walkin-one',goal:'You have no reservation. Ask for a room for one night, decline breakfast and thank the receptionist.',expected:{booking:'walkin',room:'one',meal:'no',floor:'thanks'}}],
 'xiaoyu-station':[
 {id:'walk',goal:'Find the train station on foot. Confirm the first direction and thank your helper.',expected:{destination:'station','station-distance':'walk','station-route':'left',confirm:'none',end:'bye'}},
 {id:'metro',goal:'Find the airport by subway. Confirm where the subway station is and thank your helper.',expected:{destination:'airport','airport-distance':'metro','airport-route':'ahead',confirm:'none',end:'bye'}}],
 'xiaoming-meal':[
 {id:'rice-tea',goal:'Order rice and tea, say the food is tasty, pay and agree to eat together again.',expected:{food:'rice','rice-drink':'tea',taste:'good',bill:'pay',end:'again'}},
 {id:'noodles-water',goal:'Order noodles and water, mention that the dish is a little salty, pay and agree to meet again.',expected:{food:'noodles','noodles-drink':'water',taste:'salty',bill:'pay',end:'again'}}],
 'xiaoming-weekend':[
 {id:'study-afternoon',goal:'Plan to study Chinese, decline the morning, accept the afternoon and meet at the library.',expected:{plan:'study','study-time':'no',afternoon:'agree',place:'library',end:'bye'}},
 {id:'sport-morning',goal:'Plan to exercise, accept the morning and meet at the park.',expected:{plan:'sport','sport-time':'yes',morning:'agree',place:'park',end:'bye'}}]
};

