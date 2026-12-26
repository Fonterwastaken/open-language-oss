import type {Dialogue,Reply,Turn} from './dialogue.js';
import type {Mission} from './missions.js';
// New IDs; historical paths and stored reply IDs remain unchanged.
const reply=(id:string,meaning:string,next:string|null,...forms:string[]):Reply=>({id,meaning,next,forms});
const turn=(id:string,partner:string,meaning:string,task:string,hint:string,...replies:Reply[]):Turn=>({id,partner,meaning,task,hint,replies});
export const r47Dialogues:readonly Dialogue[]=[
 {id:'r47-cafe-sold-out',title:'At a café · change your order',description:'The server has run out of your first choice. Find an alternative or decline politely.',start:'offer',turns:[
  turn('offer','不好意思，今天没有热茶了。您要咖啡还是矿泉水？','Sorry, we are out of hot tea today. Would you like coffee or mineral water?','Choose coffee or mineral water.','那我就要…',reply('coffee','Then I will have coffee.','coffee','那我就要咖啡吧','那我要一杯咖啡','那就咖啡吧'),reply('water','Then I will have mineral water.','water','那我就要矿泉水吧','那我要矿泉水','那就矿泉水吧')),
  turn('coffee','咖啡可以加牛奶。您要加吗？','We can add milk to the coffee. Would you like some?','Ask for a little milk.','请加…',reply('milk','Please add a little milk.','end','请加一点牛奶','加一点牛奶吧','请给我加点牛奶')),
  turn('water','矿泉水有常温的，也有冰的。','We have room-temperature and chilled mineral water.','Request room-temperature water.','我要常温的',reply('room','Room temperature, please.','end','我要常温的矿泉水','请给我常温的','常温的就好')),
  turn('end','好的，我马上给您拿来。','Okay, I will bring it to you right away.','Thank the server politely.','谢谢您',reply('thanks','Thank you.',null,'谢谢您','麻烦您了','谢谢您帮忙'))
 ]},
 {id:'r47-plan-conflict',title:'Make plans · a scheduling conflict',description:'Your friend cannot make the original time. Agree on a different time or place.',start:'conflict',turns:[
  turn('conflict','不好意思，我明天下午没空。我们改个时间吧？','Sorry, I am not free tomorrow afternoon. Shall we change the time?','Suggest tomorrow morning or the day after tomorrow.','我们可以…',reply('morning','How about tomorrow morning?','morning','那明天上午怎么样','我们明天上午见吧','改到明天上午可以吗'),reply('later','How about the day after tomorrow?','later','那后天怎么样','我们后天见吧','改到后天可以吗')),
  turn('morning','明天上午可以。我们在哪里见面？','Tomorrow morning works. Where shall we meet?','Suggest meeting at the school entrance.','在…门口',reply('school','Let’s meet at the school entrance.','end','我们在学校门口见吧','在学校门口见面吧','学校门口见吧')),
  turn('later','后天可以，我下午有空。几点见面？','The day after tomorrow works; I am free in the afternoon. What time shall we meet?','Suggest three in the afternoon.','下午三点',reply('three','Let’s meet at three in the afternoon.','end','那就下午三点见吧','我们下午三点见吧','下午三点见面可以吗')),
  turn('end','好的，就这么定了。','Okay, it is settled.','Confirm that you will see your friend then.','到时候见',reply('bye','See you then.',null,'好到时候见','到时候见','好的到时见'))
 ]},
 {id:'r47-shopping-alternative',title:'Shopping · find an alternative',description:'The item you want is unavailable. Find a suitable alternative.',start:'stock',turns:[
  turn('stock','这件衣服没有您要的颜色了。您想看看别的吗？','This clothing item is out of the color you wanted. Would you like to see something else?','Ask for a different color or a cheaper item.','有没有…',reply('color','Do you have another color?','color','还有别的颜色吗','有没有其他颜色','我想看看别的颜色'),reply('price','Do you have a cheaper one?','price','有没有便宜一点的','有更便宜的吗','我想看看便宜一点的')),
  turn('color','有蓝色的。您想试一下吗？','We have blue. Would you like to try it on?','Say you would like to try it on.','我想试…',reply('try','I would like to try this one on.','end','我想试试这件蓝色的','我可以试试这件吗','那我试一下吧')),
  turn('price','这件便宜一些，不过只有大号。','This one is a little cheaper, but we only have large.','Say it is too big and ask for a smaller one.','有没有小一点的',reply('small','It is too big. Do you have a smaller one?','end','太大了有没有小一点的','这个太大了有小号吗','我想要小一点的')),
  turn('end','好的，我帮您找一下。','Okay, I will look for one for you.','Thank the shop assistant.','谢谢您',reply('thanks','Thank you.',null,'谢谢您帮忙','麻烦您了','谢谢您'))
 ]},
 {id:'r47-directions-detour',title:'Directions · a change of route',description:'A road is closed. Work out how to get to your destination.',start:'closed',turns:[
  turn('closed','前面的路今天不能走。您要去地铁站还是火车站？','The road ahead is closed today. Are you going to the subway station or train station?','Tell the person your destination.','我要去…',reply('metro','I am going to the subway station.','metro','我要去地铁站','我想去地铁站','我去地铁站'),reply('train','I am going to the train station.','train','我要去火车站','我想去火车站','我去火车站')),
  turn('metro','地铁站不远，您可以从这边走过去。','The subway station is not far; you can walk there this way.','Ask whether you need to turn left.','要不要向左走',reply('left','Do I need to turn left?','end','我需要向左走吗','要往左边走吗','是不是要向左走')),
  turn('train','火车站有点远，您最好坐公交车。','The train station is a little far; it is best to take a bus.','Ask where the bus stop is.','公交车站在哪儿',reply('bus','Where is the bus stop?','end','请问公交车站在哪里','公交车站在哪儿','请问在哪儿坐公交车')),
  turn('end','我给您指一下路。','I will show you the way.','Thank the person for helping you.','谢谢您',reply('thanks','Thank you for your help.',null,'谢谢您的帮助','谢谢您帮忙','太谢谢您了'))
 ]}
];
export const r47Missions:Readonly<Record<string,readonly Mission[]>>={
 'r47-cafe-sold-out':[{id:'coffee-milk',goal:'Choose coffee instead of tea and ask for milk.',expected:{offer:'coffee',coffee:'milk',end:'thanks'}},{id:'water-room',goal:'Choose mineral water at room temperature.',expected:{offer:'water',water:'room',end:'thanks'}}],
 'r47-plan-conflict':[{id:'morning-school',goal:'Change to tomorrow morning and meet at the school entrance.',expected:{conflict:'morning',morning:'school',end:'bye'}},{id:'later-three',goal:'Change to the day after tomorrow at three in the afternoon.',expected:{conflict:'later',later:'three',end:'bye'}}],
 'r47-shopping-alternative':[{id:'color-try',goal:'Ask for another color and try on the blue item.',expected:{stock:'color',color:'try',end:'thanks'}},{id:'price-small',goal:'Ask for a cheaper item and then a smaller size.',expected:{stock:'price',price:'small',end:'thanks'}}],
 'r47-directions-detour':[{id:'metro-left',goal:'Say you are going to the subway station and ask whether to turn left.',expected:{closed:'metro',metro:'left',end:'thanks'}},{id:'train-bus',goal:'Say you are going to the train station and ask where to take the bus.',expected:{closed:'train',train:'bus',end:'thanks'}}]
};

