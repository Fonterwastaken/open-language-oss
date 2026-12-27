import type {Dialogue,Reply,Turn} from './dialogue.js';
import type {Mission} from './missions.js';
// Synthetic replacement scenarios authored for the 2026-12-27 OSS release
// closure. Scenario/branch IDs and the graph builder are preserved; all
// dialogue wording is newly written (see docs/PROVENANCE-REPLACEMENTS.md).
// The shared graph builder keeps turn structure and goal matching consistent.
type Line=readonly [string,string,string,string];
type Answer=readonly [string,...string[]];
type Branch={id:string;goal:string;reply:Answer;partner:Line;second:Answer;follow:Line;third:Answer};
type Scenario={id:string;title:string;description:string;first:Line;branches:readonly Branch[];end:readonly [...Line,Answer]};
const scenarios:readonly Scenario[]=[
  {
    "id": "pharmacy-help",
    "title": "At the pharmacy",
    "description": "Describe a symptom and ask for help with medicine.",
    "first": ["您好，您哪里不舒服？","Hello, where do you feel unwell?","Describe your symptoms.","我…"],
    "branches": [
      {"id":"head","goal":"Say your head hurts and ask to see a doctor.","reply":["My head hurts; I would like to see a doctor.","我头疼，想看医生","头疼得厉害"],"partner":["您发烧了吗？","Do you have a fever?","Answer whether you have a fever.","没有发烧 / 发烧了"],"second":["No fever, just a bad headache.","我没有发烧，就是头疼","没发烧，头很疼","没有发烧，头疼得厉害"],"follow":["您需要去医院看看吗？","Do you need to see a doctor?","Say you want to see a doctor.","我想去…"],"third":["Yes, I want to see a doctor.","我想去看医生","好的，我去医院","我想去医院看医生"]},
      {"id":"cough","goal":"Say you have a cough and ask what medicine to take.","reply":["I have a cough. What medicine should I take?","我咳嗽，该吃什么药","咳嗽好几天了","我咳嗽了，该吃什么药"],"partner":["您咳嗽几天了？","How many days have you been coughing?","Say three days.","三天了"],"second":["Three days now.","咳嗽三天了","已经三天了","已经咳嗽三天了"],"follow":["您想先试试止咳糖浆吗？","Would you like to try cough syrup first?","Ask how to take the medicine.","这个药怎么吃"],"third":["How should I take this medicine?","这个药怎么吃","一次吃多少","这个药该怎么吃"]}
    ],
    "end": ["好的，您慢走，注意休息。","Okay, take care and rest well.","Say thank you and goodbye.","谢谢，再见",["Thank you, goodbye.","谢谢，再见","好的，再见","谢谢，再见了"]]
  },
  {
    "id": "lost-property",
    "title": "Lost property",
    "description": "Report a lost item and ask how to get it back.",
    "first": ["您好，请问有什么可以帮您的？","Hello, how can I help you?","Say you lost something.","我丢了…"],
    "branches": [
      {"id":"key","goal":"Say you lost your house key and ask if it was handed in.","reply":["I lost my house key. Was it handed in?","我把家里的钥匙丢了","钥匙不见了","我家的钥匙丢了"],"partner":["钥匙是什么样子的？","What does the key look like?","Describe the key charm.","挂着一个小熊"],"second":["It has a little bear charm on it.","上面挂着一个小熊","是一个小熊挂件","钥匙上挂着小熊"],"follow":["我们这里没有这把钥匙。您再想想丢在哪儿了？","We do not have that key. Think where you lost it.","Say you may have left it in a taxi.","可能落在出租车上了"],"third":["I may have left it in a taxi.","可能落在出租车上了","坐车的时候丢的","可能落在车上了"]},
      {"id":"bag","goal":"Say you lost a black bag and ask how to check.","reply":["I lost a black bag. How can I check?","我丢了一个黑包，怎么查","黑色的包不见了","黑包丢了，怎么找"],"partner":["包里有什么贵重的东西吗？","Was there anything valuable in the bag?","Say your wallet is in it.","钱包在包里"],"second":["My wallet is in the bag.","包里有我的钱包","钱包也在包里","钱包在黑包里"],"follow":["我们记一下您的电话，有消息告诉您。","We will note your number and let you know.","Give your number in words.","我的电话是…"],"third":["My phone number is one-three-eight…","我的电话是一三八……","可以记下我的号码","我的号码是一三八……"]}
    ],
    "end": ["好的，我们会尽快联系您。","Okay, we will contact you as soon as possible.","Thank the staff.","谢谢",["Thank you.","谢谢","好的，谢谢","谢谢您"]]
  },
  {
    "id": "ticket-office",
    "title": "At the ticket office",
    "description": "Buy a train ticket and ask about times and seats.",
    "first": ["您好，去哪里？什么时候走？","Hello, where to? When will you travel?","Say destination and date.","去…，明天走"],
    "branches": [
      {"id":"beijing","goal":"Ask for a Beijing ticket tomorrow and choose a seat.","reply":["To Beijing tomorrow, please. A window seat if possible.","去北京，明天走","明天去北京的票","我要明天去北京的票"],"partner":["上午九点有一趟，您要几张？","There is a 9 a.m. train. How many tickets?","Say one ticket.","一张票"],"second":["One ticket, please.","一张票","就要一张","我要一张票"],"follow":["靠窗还是靠过道的座位？","Window or aisle seat?","Say window seat.","靠窗的座位"],"third":["A window seat, please.","靠窗的","要窗边的位置","要靠窗的座位"]},
      {"id":"shanghai","goal":"Ask when the Shanghai train leaves and if student tickets exist.","reply":["When does the Shanghai train leave? Are there student tickets?","去上海的车几点开","上海的票，有学生票吗","上海的车几点开？有学生票吗"],"partner":["早上七点半开，有学生票。","It leaves at 7:30. Student tickets are available.","Say you will take the student ticket.","买学生票"],"second":["I will buy the student ticket.","买张学生票","就要学生票","买学生票"],"follow":["请出示学生证。","Please show your student card.","Say here it is.","给你，学生证"],"third":["Here is my student card.","学生证在这儿","拿着，这是我的证件","这是我的学生证"]}
    ],
    "end": ["票给您，祝您一路平安。","Here is your ticket. Have a safe trip.","Thank the clerk.","谢谢",["Thank you.","谢谢","好的，谢谢","谢谢您"]]
  },
  {
    "id": "checkout-bill",
    "title": "Checking out of a hotel",
    "description": "Settle the bill and ask about late checkout.",
    "first": ["早上好，您要退房吗？","Good morning. Are you checking out?","Say you are checking out.","对，我退房"],
    "branches": [
      {"id":"checkout","goal":"Ask to see the bill and check the minibar charge.","reply":["Please show me the bill. Is the minibar included?","请让我看一下账单","账单包括小冰箱的饮料吗","我看看账单，小冰箱的东西算了吗"],"partner":["账单里有一瓶水和一包饼干。","The bill has water and biscuits from the minibar.","Say you did not use them.","我没用那些东西"],"second":["I did not use those items.","那些东西我都没用","小冰箱我没动","小冰箱里的东西我没用"],"follow":["好的，我马上帮您核对。","Okay, I will check that right away.","Thank the clerk.","麻烦您了"],"third":["Thank you for checking.","麻烦您了","谢谢您的帮助","谢谢您帮我核对"]},
      {"id":"later","goal":"Ask if you can stay until noon.","reply":["Can I stay until twelve?","可以住到中午吗","能晚一点退房吗","能住到中午再退房吗"],"partner":["可以，中午退房不用加钱。","Yes, noon checkout is free.","Say thank you.","太好了，谢谢"],"second":["Wonderful, thank you.","太好了","真好，谢谢","太好了，谢谢您"],"follow":["您把行李放在大堂也可以。","You can also leave luggage in the lobby.","Say that is kind of them.","您想得真周到"],"third":["That is thoughtful of you.","您想得真周到","谢谢您的提醒","您想得很周到"]}
    ],
    "end": ["这是您的押金，欢迎再来。","Here is your deposit. Welcome back anytime.","Say goodbye politely.","谢谢，再见",["Thank you, goodbye.","谢谢，再见","再见，慢走","谢谢您的帮助，再见"]]
  },
  {
    "id": "return-shop",
    "title": "Returning a purchase",
    "description": "Explain a defect and ask about exchange or refund.",
    "first": ["您好，有什么问题吗？","Hello, is there a problem?","Describe the problem with the item.","这个…坏了"],
    "branches": [
      {"id":"size","goal":"Say the shoes are too small and ask to exchange.","reply":["These shoes are too small. Can I exchange them?","这双鞋太小了，能换吗","鞋子小了一号","这双鞋小了，可以换大一号吗"],"partner":["您想换大一号的吗？","Would you like the next size up?","Say yes, one size bigger.","换大一号的"],"second":["Yes, one size bigger.","换大一号","对，大一号的","换大一号的吧"],"follow":["可以，我去仓库拿。","Certainly, I will fetch them from the stockroom.","Thank the assistant.","谢谢"],"third":["Thank you.","谢谢","好的，谢谢","谢谢您"]},
      {"id":"broken","goal":"Say the kettle stopped working and ask for a refund.","reply":["This kettle stopped working. Can I get a refund?","这个水壶坏了，能退款吗","水壶不工作了","水壶坏了，可以退款吗"],"partner":["您有发票吗？","Do you have the receipt?","Say the receipt is here.","有，发票在这儿"],"second":["Yes, here is the receipt.","发票在这儿","带着发票呢","发票带来了"],"follow":["好的，我给您退款。","Okay, I will process the refund.","Thank the assistant.","谢谢您的帮助"],"third":["Thank you for your help.","谢谢您的帮助","好的，谢谢","麻烦您退款了"]}
    ],
    "end": ["给您办好了，欢迎下次光临。","All done. Welcome back next time.","Say thank you.","谢谢",["Thank you.","谢谢","好的，谢谢","谢谢您"]]
  },
  {
    "id": "meal-problem",
    "title": "A problem with an order",
    "description": "Point out a mistake in the dish and ask for a change.",
    "first": ["您好，菜怎么样？","Hello, how is the food?","Point out the problem politely.","这个菜…"],
    "branches": [
      {"id":"salty","goal":"Say the dish is too salty and ask for a milder one.","reply":["This dish is a little too salty.","这个菜有点儿太咸了","太咸了，吃不下去","这个菜太咸了"],"partner":["对不起，我给您换一份淡一点的。","Sorry, I will bring a milder one.","Accept the change.","换一份淡的吧"],"second":["Please bring a milder one.","换一份淡的","好的，换淡一点的","请换淡一点儿的"],"follow":["让您久等了。","Sorry to keep you waiting.","Say it is fine.","没关系"],"third":["No problem.","没关系，不等","好的，没事","没关系，不用等"]},
      {"id":"wrong","goal":"Say this is not what you ordered and ask for the right dish.","reply":["Sorry, this is not the dish I ordered.","对不起，这不是我点的菜","点错了，这不是我的","这不是我点的鱼"],"partner":["是吗？我马上看看您的单子。","Really? Let me check your order right away.","Say you ordered fish.","我点的是鱼"],"second":["I ordered fish.","我点的是鱼香肉丝","要的是鱼，不是这个","我要的是鱼香肉丝"],"follow":["对不起，我马上给您换。","Sorry, I will change it right away.","Thank the waiter.","谢谢，更换吧"],"third":["Thank you, please change it.","谢谢，请换一下","麻烦您换了","请您换一下，谢谢"]}
    ],
    "end": ["真的对不起，请慢用。","I am very sorry. Please enjoy your meal.","Say thank you.","谢谢",["Thank you.","谢谢","好的，谢谢","谢谢您"]]
  },
  {
    "id": "meeting-change",
    "title": "Rescheduling a meeting",
    "description": "Propose a new meeting time and confirm the place.",
    "first": ["我们下午的会还照常吗？","Does our afternoon meeting still stand?","Say you need to move it.","下午的会…"],
    "branches": [
      {"id":"morning","goal":"Move the meeting to tomorrow morning.","reply":["Can we move it to tomorrow morning?","能改到明早吗","明天上午开会行吗","会议能改到明天上午吗"],"partner":["明早几点？","What time tomorrow morning?","Suggest nine o'clock.","九点吧"],"second":["Nine o'clock, shall we?","九点吧","明早九点","明天九点吧"],"follow":["好，我通知大家。","Okay, I will tell everyone.","Thank your colleague.","谢谢你的配合"],"third":["Thanks for your cooperation.","谢谢配合","辛苦你了","谢谢你的配合"]},
      {"id":"afternoon","goal":"Move the meeting to tomorrow afternoon.","reply":["Tomorrow afternoon would suit me better.","明天下午更合适","改到明天下午吧","明天下午开会比较合适"],"partner":["明天下午两点可以吗？","Two tomorrow afternoon?","Agree to two o'clock.","两点可以"],"second":["Two o'clock works.","两点可以","下午两点行","下午两点可以"],"follow":["好，我去订会议室。","Okay, I will book the room.","Thank your colleague.","谢谢你订会议室"],"third":["Thank you for booking the room.","谢谢你订会议室","好的，麻烦你了","谢谢你帮忙订会议室"]}
    ],
    "end": ["那就这么定了，我去通知大家。","Settled then; I will notify everyone.","Agree to the new arrangement.","好的，就这样",["Agreed.","好的，就这样","行，就这么定了","就按这个时间吧"]]
  },
  {
    "id": "interview-job",
    "title": "A job interview",
    "description": "Introduce yourself and answer questions about experience.",
    "first": ["请先介绍一下你自己。","Please introduce yourself first.","Introduce yourself briefly.","我叫…，是…"],
    "branches": [
      {"id":"student","goal":"Say you are a graduating student and describe your major.","reply":["I am a graduating student majoring in accounting.","我是一名应届毕业生，学会计的","快毕业了，专业是会计","我是应届毕业生，学的会计"],"partner":["你有实习经验吗？","Do you have internship experience?","Say you interned at a bank.","在银行实习过"],"second":["I interned at a bank last summer.","去年夏天在银行实习过","在银行实习了两个月","去年夏天我在银行实习"],"follow":["你周末可以上班吗？","Can you work at weekends?","Say yes, weekends are fine.","周末可以"],"third":["Yes, weekends are fine.","周末可以上班","可以，周末没问题","周末上班可以"]},
      {"id":"engineer","goal":"Say you are a software engineer and ask about hours.","reply":["I am a software engineer with three years' experience.","我做了三年软件工程师","是一名工程师","我是软件工程师，有三年经验"],"partner":["你能适应加班吗？","Can you cope with overtime?","Say occasional overtime is fine.","偶尔加班可以"],"second":["Occasional overtime is fine.","偶尔加班可以接受","能加班，没问题","偶尔加班没问题"],"follow":["这个岗位需要出差吗？","Does this post involve travel?","Ask about business trips.","需要出差吗"],"third":["Does the job require travel?","这个工作要出差吗","需要经常出差吗","工作需要出差吗"]}
    ],
    "end": ["谢谢你来面试，结果很快通知你。","Thanks for coming; we will notify you soon.","Thank the interviewer politely.","谢谢您的面试机会",["Thank you for the interview opportunity.","谢谢面试机会","感谢您的邀请","谢谢您的面试机会"]]
  },
  {
    "id": "apartment-viewing",
    "title": "Looking for a room",
    "description": "Ask about rent, noise and transport near a flat.",
    "first": ["您来看房？这套房今天上午刚收拾好。","Viewing the flat? It was cleaned this morning.","Ask about the monthly rent.","租金一个月多少"],
    "branches": [
      {"id":"quiet","goal":"Ask if the flat is quiet and about neighbours.","reply":["Is it quiet here at night? What are the neighbours like?","晚上安静吗？邻居怎么样","这儿吵不吵","晚上吵吗？邻居怎么样"],"partner":["晚上很安静。邻居是上班族。","It is quiet at night. The neighbours are working people.","Ask if there is a lift.","有电梯吗"],"second":["Is there a lift?","有电梯吗","是几楼，有电梯吗","这栋楼有电梯吗"],"follow":["有电梯，六楼也不累。","There is a lift; the sixth floor is easy.","Say that sounds good.","听起来不错"],"third":["That sounds good.","听起来不错","挺好的","听起来很好"]},
      {"id":"transport","goal":"Ask how far the station is and where buses stop.","reply":["How far is the subway station? Where is the bus stop?","地铁站有多远？公交站在哪儿","离车站近吗","到地铁站要走多久？公交站在哪儿"],"partner":["走路十分钟到地铁站，公交站在小区门口。","Ten minutes on foot to the subway; the bus stop is at the gate.","Ask about water and heating fees.","水电费怎么算"],"second":["How are water and heating charged?","水电费怎么收","暖气费包括在租金里吗","暖气费怎么算"],"follow":["租金里包括取暖费，不包括水电。","Heating is included; water and electricity are not.","Say you understand.","明白了"],"third":["Understood, thank you.","明白了，谢谢","好的，知道了","明白了，谢谢您"]}
    ],
    "end": ["您考虑一下，有问题随时打电话。","Think it over and call any time with questions.","Thank the agent.","谢谢，再联系",["Thank you, in touch again.","谢谢，再联系","好的，再见","谢谢您，再联系"]]
  },
  {
    "id": "technical-help",
    "title": "Getting technical help",
    "description": "Describe a computer problem and ask for support.",
    "first": ["您好，技术支持。您的电脑出什么问题了？","Hello, technical support. What is wrong with your computer?","Describe the problem.","电脑…"],
    "branches": [
      {"id":"network","goal":"Say the internet keeps dropping and ask for a fix.","reply":["The internet keeps cutting out.","网络总断线","网一会儿就断了","网络老是断"],"partner":["您重启过路由器吗？","Have you restarted the router?","Say you restarted it this morning.","早上重启过了"],"second":["I restarted it this morning.","今天早上重启过","重启了，还是断","今天早上已经重启过了"],"follow":["好的，我派人明天上午过去看看。","Okay, someone will come tomorrow morning.","Ask what time they will come.","明天几点来"],"third":["What time will they come tomorrow?","明天几点过来","上午还是下午","明天什么时间来"]},
      {"id":"battery","goal":"Say the battery drains fast and ask about replacement.","reply":["The battery runs out very fast.","电池特别不耐用","电一下就没了","电池用不了多久"],"partner":["电脑用了几年了？","How old is the computer?","Say it is four years old.","用了四年了"],"second":["It has been used for four years.","用了四年","买了四年了","电脑用了四年了"],"follow":["可能是电池老化了，可以更换。","It may be an ageing battery; it can be replaced.","Ask how much replacement costs.","换电池多少钱"],"third":["How much is a replacement battery?","换一块电池多少钱","更换要多少钱","换电池要多少钱"]}
    ],
    "end": ["我们会尽快处理，请您放心。","We will handle it promptly; do not worry.","Thank the support officer.","谢谢你的帮助",["Thank you for your help.","谢谢帮助","好的，谢谢","谢谢你的帮助"]]
  },
  {
    "id": "airport-checkin",
    "title": "Airport check-in",
    "description": "Check in, ask about baggage and boarding.",
    "first": ["您好，请出示护照和机票。","Hello, please show your passport and ticket.","Show documents and say your flight.","这是我的护照和机票"],
    "branches": [
      {"id":"bag","goal":"Say you have one checked bag and ask about the gate.","reply":["I have one checked bag. Which gate is boarding?","我有一件托运行李","在哪个登机口登机"],"partner":["行李请放在传送带上。登机口在7号。","Put the bag on the belt. The gate is number seven.","Ask when boarding starts.","几点开始登机"],"second":["When does boarding start?","几点开始登机","登机时间是几点"],"follow":["下午两点开始登机。","Boarding starts at two in the afternoon.","Say you understand.","明白了，谢谢"],"third":["Understood, thank you.","明白了，谢谢","好的，谢谢"]},
      {"id":"no-bag","goal":"Say you have only hand luggage and ask about security.","reply":["I only have hand luggage. Where is security check?","我只有手提行李","随身带着行李"],"partner":["请往前走，入口在左边。","Go straight ahead; the entrance is on the left.","Ask if liquids are allowed.","液体能带吗"],"second":["Can I take liquids in my hand luggage?","手提行李能带液体吗","液体可以带多少"],"follow":["一百毫升以下可以带。","Up to one hundred millilitres is allowed.","Say thank you.","好的，谢谢"],"third":["Okay, thank you.","好的，谢谢","知道了，谢谢"]}
    ],
    "end": ["祝您旅途愉快，一路平安。","Have a pleasant journey and travel safely.","Wish them a good trip back.","谢谢，旅途愉快",["Thank you, have a good trip.","谢谢，旅途愉快","好的，再见"]]
  },
  {
    "id": "airport-delay",
    "title": "A delayed flight",
    "description": "Ask about a delayed flight and rebooking options.",
    "first": ["对不起，您的航班延误了。","Sorry, your flight is delayed.","Ask how long the delay is.","延误多久"],
    "branches": [
      {"id":"time","goal":"Ask when the flight will take off and about meals.","reply":["When will we take off? Will meals be provided?","飞机几点起飞？包餐吗","还要等多久"],"partner":["预计晚上八点起飞，会提供餐食。","It should leave at eight in the evening, with meals provided.","Ask where to wait.","在哪里等"],"second":["Where should I wait?","在哪里等","在哪儿等候"],"follow":["请在登机口区域等通知。","Please wait in the gate area for announcements.","Say you will wait there.","在那儿等着"],"third":["I will wait there.","在那儿等着","好的，就在那儿等"]},
      {"id":"other","goal":"Ask about changing to another flight.","reply":["Can I change to another flight?","能改签其他航班吗","可以换一班飞机吗"],"partner":["可以，今晚还有一班九点的。","Yes, there is a nine o'clock flight tonight.","Say you will take the later one.","改到九点那班"],"second":["Please move me to the nine o'clock flight.","改到九点那班吧","换到晚上的航班"],"follow":["座位在最后一排，可以吗？","The seat is in the last row. Is that okay?","Accept the seat.","可以，就那班"],"third":["That flight is fine.","可以，就坐那班","好的，换晚上的"]}
    ],
    "end": ["给您带来的不便，我们很抱歉。","We apologise for the inconvenience.","Accept the apology politely.","没关系",["No problem.","没关系","好的，理解"]]
  },
  {
    "id": "taxi-ride",
    "title": "Taking a taxi",
    "description": "Tell the driver the destination and ask about the route.",
    "first": ["您要去哪里？","Where would you like to go?","Give your destination.","去…"],
    "branches": [
      {"id":"hotel","goal":"Ask to go to the hotel and how long it takes.","reply":["To the Grand Hotel, please. How long does it take?","去大酒店","到大酒店要多久"],"partner":["大概二十分钟，不堵车的话。","About twenty minutes if there is no traffic.","Ask if the meter is running.","打表吗"],"second":["Is the meter running?","打表计价吗","按表收费吗"],"follow":["对，全程打表。","Yes, the meter runs throughout.","Say that is fine.","好的，按表走"],"third":["Fine, by the meter.","好的，按表计价","行，就这么走"]},
      {"id":"station","goal":"Ask to go to the train station and to arrive by nine.","reply":["To the train station; I need to arrive by nine.","去火车站","九点前要到火车站"],"partner":["现在走，八点四十能到。","Leaving now, we arrive at twenty to nine.","Say that works.","来得及，谢谢"],"second":["That works, thank you.","来得及","赶得上，谢谢"],"follow":["请系好安全带。","Please fasten your seat belt.","Thank the driver.","谢谢师傅"],"third":["Thank you, driver.","谢谢师傅","辛苦您了"]}
    ],
    "end": ["到了，请您下车注意安全。","We are here. Take care getting out.","Thank the driver.","谢谢师傅",["Thank you, driver.","谢谢师傅","辛苦了"]]
  },
  {
    "id": "bus-route",
    "title": "On a city bus",
    "description": "Ask which bus to take and where to get off.",
    "first": ["请问您要去哪里？","May I ask where you are going?","Say your destination.","去…"],
    "branches": [
      {"id":"museum","goal":"Ask which bus goes to the museum and the stop name.","reply":["Which bus goes to the museum? What is the stop called?","去博物馆坐几路车？站名叫什么","博物馆坐哪趟公交"],"partner":["坐12路，在博物馆站下车。","Take bus 12 and get off at the museum stop.","Ask how many stops away it is.","几站到？"],"second":["How many stops is it?","几站路","坐几站下车"],"follow":["坐五站就到了。","Five stops and you are there.","Thank the driver.","谢谢，我记住了"],"third":["Thank you, I have noted it.","谢谢，我记住了","好的，明白了"]},
      {"id":"library","goal":"Ask if the bus goes to the library and how long the ride is.","reply":["Does this bus go to the library? How long is the ride?","这趟车去图书馆吗？要坐多久","图书馆坐几路"],"partner":["去，要坐四十分钟。","Yes, it takes forty minutes.","Ask how much the fare is.","票价多少钱"],"second":["How much is the fare?","车票多少钱","投币几块"],"follow":["两块钱，投币或刷卡都可以。","Two yuan; coins or card both work.","Thank the driver.","好的，谢谢"],"third":["Okay, thank you.","好的，谢谢","明白了，谢谢"]}
    ],
    "end": ["到了博物馆站请下车。","Get off at the museum stop.","Thank the driver.","谢谢师傅",["Thank you, driver.","谢谢师傅","辛苦了"]]
  },
  {
    "id": "bank-counter",
    "title": "At a bank counter",
    "description": "Ask about exchanging money or withdrawing cash.",
    "first": ["您好，请问办什么业务？","Hello, what business would you like?","Say what you need.","我想…"],
    "branches": [
      {"id":"exchange","goal":"Ask today's dollar rate and exchange amount.","reply":["What is today's dollar rate? I want to exchange.","今天美元汇率是多少？我想换钱","换一百美元要多少钱"],"partner":["今天一美元约合七块二。","Today one dollar is about 7.2 yuan.","Ask to exchange one hundred dollars.","换一百美元"],"second":["Exchange one hundred dollars, please.","换一百美元","就换一百美金"],"follow":["请出示身份证。","Please show your ID card.","Say here it is.","身份证在这儿"],"third":["Here is my ID card.","身份证给您","这是我的证件"]},
      {"id":"withdraw","goal":"Ask to withdraw cash and whether a fee applies.","reply":["I would like to withdraw some cash. Is there a fee?","我想取点现金，有手续费吗","能取五百块吗"],"partner":["我们柜台取钱不收手续费。","Counter withdrawals have no fee.","Say you will withdraw five hundred.","取五百块"],"second":["Withdraw five hundred yuan.","取五百元","就取五百块钱"],"follow":["请输入密码。","Please enter your PIN.","Say you have entered it.","输好了"],"third":["Done entering it.","输好了","密码输完了"]}
    ],
    "end": ["钱给您，请收好，欢迎下次光临。","Here is your money. Please keep it safe, and welcome back.","Thank the clerk.","谢谢",["Thank you.","谢谢","好的，谢谢"]]
  },
  {
    "id": "post-office",
    "title": "At the post office",
    "description": "Send a letter or a parcel and ask about delivery time.",
    "first": ["您好，寄信还是寄包裹？","Hello, a letter or a parcel?","Say what you want to send.","我想寄…"],
    "branches": [
      {"id":"letter","goal":"Ask postage for a letter abroad and delivery time.","reply":["What is postage for a letter abroad? How long does it take?","寄到国外的信邮费多少？要几天","这封信寄到美国多少钱"],"partner":["航空信件大概一周到。","Airmail takes about a week.","Ask for an envelope there.","有信封卖吗"],"second":["Can I buy an envelope here?","这儿有信封吗","能买个信封吗"],"follow":["左边柜台有，慢走。","The left counter sells them. Take care.","Thank the clerk.","谢谢，我去买"],"third":["Thank you, I will buy one.","谢谢，我去买一个","好的，谢谢"]},
      {"id":"parcel","goal":"Ask parcel pricing by weight and tracking.","reply":["How much is this parcel? Can I track it?","这个包裹多少钱？能查物流吗","按重量收费吗"],"partner":["三公斤收二十五块，可以查单号。","Three kilograms is twenty-five yuan; you can track the number.","Ask for the tracking number.","单号给我一下"],"second":["Please give me the tracking number.","把单号给我","我想记下单号"],"follow":["单号在回单上，请收好。","The number is on your receipt; keep it safe.","Thank the clerk.","谢谢，我收好了"],"third":["Thank you, I have kept it.","谢谢，我收好了","好的，谢谢"]}
    ],
    "end": ["回单给您，慢走。","Here is your receipt. Take care.","Thank the clerk.","谢谢",["Thank you.","谢谢","好的，谢谢"]]
  },
  {
    "id": "market-bargain",
    "title": "Buying fruit at a market",
    "description": "Ask the price of fruit and negotiate politely.",
    "first": ["来看看，今天的苹果很新鲜。","Come and look; today's apples are fresh.","Ask the price per kilo.","苹果一斤多少钱"],
    "branches": [
      {"id":"apple","goal":"Ask if apples can be cheaper and choose two kilos.","reply":["Can the apples be a little cheaper?","苹果能便宜一点儿吗","可以便宜些吗"],"partner":["好，两块五一斤，卖给你。","Okay, 2.5 yuan a kilo for you.","Say you will take two kilos.","来两斤"],"second":["Two kilos, please.","来两斤吧","要两斤"],"follow":["给您称一下，好的。","Let me weigh them for you.","Thank the seller.","谢谢"],"third":["Thank you.","谢谢","好的，谢谢"]},
      {"id":"banana","goal":"Ask banana price and if ripe bananas are available.","reply":["How much are the bananas? Are any ripe ones ready to eat?","香蕉多少钱？有熟的吗","香蕉一斤几块"],"partner":["熟的在这边，三块一斤。","The ripe ones are here, three yuan a kilo.","Ask for one bunch of ripe ones.","来一串熟的"],"second":["One ripe bunch, please.","来一串熟香蕉","要一串熟的"],"follow":["给您装好了。","Here they are, packed for you.","Thank the seller.","谢谢"],"third":["Thank you.","谢谢","好的，谢谢"]}
    ],
    "end": ["拿好了，欢迎再来。","Here you are. Come again.","Thank the seller.","谢谢，下次见",["Thank you, see you next time.","谢谢，下次见","好，再见"]]
  },
  {
    "id": "clothing-fit",
    "title": "Trying on clothes",
    "description": "Ask for a size and comment on the fit.",
    "first": ["您好，想找什么尺码的衣服？","Hello, what size are you looking for?","Say your size.","中码的"],
    "branches": [
      {"id":"shirt","goal":"Ask to try a medium shirt and say it fits.","reply":["Can I try on a medium shirt?","试一件中码衬衫行吗","中码的能试吗"],"partner":["试衣间在那边。","The fitting room is over there.","Ask where the mirror is.","镜子在哪儿"],"second":["Where is the mirror?","试衣间的镜子在哪","镜子在什么地方"],"follow":["这件大小合适吗？","Does this size fit you well?","Say it fits nicely.","正合适"],"third":["It fits perfectly.","正合适","大小正好"]},
      {"id":"coat","goal":"Ask for a large coat and say the sleeves are long.","reply":["A large coat, please. The sleeves look long.","来一件大码外套","大码的外套有吗"],"partner":["袖子长一点儿不要紧吗？","Is it a problem that the sleeves are long?","Say sleeves can be long.","袖子长点儿没事"],"second":["Longer sleeves are fine.","袖子长点儿没关系","长一点儿可以"],"follow":["那这件给您包好。","Then I will wrap this one up for you.","Thank the assistant.","谢谢，包上吧"],"third":["Thank you, wrap it up please.","谢谢，包起来吧","好的，包上"]}
    ],
    "end": ["给您包好了，欢迎再来。","All wrapped up. Welcome back.","Thank the assistant.","谢谢",["Thank you.","谢谢","好的，谢谢"]]
  },
  {
    "id": "haircut",
    "title": "At the hairdresser",
    "description": "Describe the haircut you want and ask the price.",
    "first": ["您好，想怎么剪？","Hello, how would you like your hair cut?","Describe the style you want.","想剪成…"],
    "branches": [
      {"id":"short","goal":"Ask for a short cut and say you have an appointment.","reply":["A short cut, please. I have an appointment.","剪短一点儿，我预约过","想剪短发"],"partner":["您约的是几点？","What time was your appointment?","Say ten o'clock.","十点的预约"],"second":["My appointment is at ten.","约的十点","十点预约的"],"follow":["好的，请这边坐。","Certainly, please sit here.","Thank the hairdresser.","谢谢"],"third":["Thank you.","谢谢","好的，谢谢"]},
      {"id":"trim","goal":"Ask for a trim and say not too much off.","reply":["Just a trim, please. Not too much off.","就修一下，别剪太多","稍微修一修"],"partner":["只修发尾可以吗？","Just the ends, is that right?","Say ends only is fine.","只修发尾就行"],"second":["Ends only is fine.","只修发尾","对，就修发尾"],"follow":["好的，马上就来。","Okay, right away.","Thank the hairdresser.","谢谢"],"third":["Thank you.","谢谢","好的，谢谢"]}
    ],
    "end": ["剪好了，您看看怎么样？","All done. How does it look?","Say you like it.","很好看，谢谢",["It looks great, thank you.","很好看，谢谢","满意，谢谢"]]
  },
  {
    "id": "laundry-service",
    "title": "Laundry service",
    "description": "Ask about washing a coat and collection time.",
    "first": ["您好，洗什么衣服？","Hello, what clothes would you like washed?","Say you want to wash a coat.","想洗一件大衣"],
    "branches": [
      {"id":"wash","goal":"Ask washing price and whether it can be ready Friday.","reply":["How much to wash this coat? Ready by Friday?","这件大衣洗一次多少钱？周五能好吗","干洗要多少钱"],"partner":["四十块，周五下午可以取。","Forty yuan; ready Friday afternoon.","Ask if delivery is possible.","能送货吗"],"second":["Can it be delivered?","能送到家吗","可以送货上门吗"],"follow":["送货要加十块钱。","Delivery adds ten yuan.","Say delivery is fine.","送货可以"],"third":["Delivery is fine.","送货可以","好的，麻烦送货"]},
      {"id":"iron","goal":"Ask about ironing a shirt and express service.","reply":["Can you iron this shirt? Is there express service?","这件衬衫能熨吗？有特快吗","衬衫熨一下多少钱"],"partner":["特快两个小时，多收十块。","Express takes two hours and costs ten more.","Say you need it today.","今天就要"],"second":["I need it today.","今天就需要","能不能今天好"],"follow":["没问题，今天傍晚取。","No problem; collect this evening.","Thank the staff.","谢谢，今天来取"],"third":["Thank you, I will collect it today.","谢谢，今天来取","好的，谢谢"]}
    ],
    "end": ["衣服收好了，这是您的单子。","Your clothes are received; here is your ticket.","Thank the staff.","谢谢",["Thank you.","谢谢","好的，谢谢"]]
  },
  {
    "id": "library-loan",
    "title": "At the library",
    "description": "Borrow or return books and ask about loan periods.",
    "first": ["您好，要借书还是还书？","Hello, borrowing or returning?","Say what you need.","我来…"],
    "branches": [
      {"id":"borrow","goal":"Ask to borrow two books and the loan period.","reply":["I would like to borrow two books. How long can I keep them?","借两本书，能借多久","想借两本书看"],"partner":["可以借三周，可以续借一次。","Three weeks, with one renewal.","Ask if dictionaries can be borrowed.","词典能借吗"],"second":["Can dictionaries be borrowed too?","词典也能借吗","大词典可以借走吗"],"follow":["参考书只能在馆里看。","Reference books are for use in the library only.","Say you understand.","知道了"],"third":["Understood.","知道了","明白了，谢谢"]},
      {"id":"return","goal":"Return a book and ask about overdue fees.","reply":["I am returning this book. Any overdue fee?","还这本书，有逾期费吗","来还书的"],"partner":["还没有逾期，不用交钱。","Not overdue yet; no fee.","Thank the librarian.","谢谢，不用交钱"],"second":["Thank you, no fee needed.","谢谢您","好的，不用交费"],"follow":["书已经退了，欢迎再来。","The book is returned. Welcome back.","Thank the librarian.","谢谢，再见"],"third":["Thank you, goodbye.","谢谢，再见","好的，再见"]}
    ],
    "end": ["书借好了，请爱护。欢迎再来。","Books borrowed. Please take care of them; welcome back.","Thank the librarian.","谢谢",["Thank you.","谢谢","好的，谢谢"]]
  },
  {
    "id": "course-enrolment",
    "title": "Enrolling in a class",
    "description": "Ask about courses, schedules and fees.",
    "first": ["欢迎来到培训中心，您想学什么？","Welcome to the training centre. What would you like to learn?","Ask about a course.","我想学…"],
    "branches": [
      {"id":"chinese","goal":"Ask about beginner Chinese class times and price.","reply":["What times is beginner Chinese? How much is it?","初级中文课几点上？学费多少","报中文班怎么收费"],"partner":["每周两次，一共八百块。","Twice a week, eight hundred yuan in total.","Ask when the next class starts.","下一期什么时候开始"],"second":["When does the next term start?","下一期何时开课","什么时候开始上课"],"follow":["下周一开课，您可以先试听。","It starts next Monday; you can trial first.","Say you will try a lesson.","我来试听"],"third":["I will come to a trial lesson.","我来试听一节课","好的，试听一下"]},
      {"id":"cooking","goal":"Ask about a cooking class and what to bring.","reply":["Is there a cooking class? What should I bring?","有烹饪课吗？要带什么","想学做菜，学费多少"],"partner":["有，周六上午，围裙教室提供。","Yes, Saturday mornings; aprons are provided.","Ask how many lessons there are.","一共几节课"],"second":["How many lessons in total?","一共多少节课","总共上几节"],"follow":["一共八节，每节两个小时。","Eight lessons, two hours each.","Say that sounds good.","听起来不错"],"third":["That sounds good.","听起来不错","好的，报名"]}
    ],
    "end": ["给您登记好了，欢迎加入。","You are registered. Welcome aboard.","Thank the staff.","谢谢",["Thank you.","谢谢","好的，谢谢"]]
  },
  {
    "id": "school-absence",
    "title": "Explaining an absence",
    "description": "Tell the teacher why you were absent and ask about homework.",
    "first": ["你昨天为什么没来上课？","Why did you miss class yesterday?","Explain your absence.","昨天我…"],
    "branches": [
      {"id":"ill","goal":"Say you were ill and ask about missed homework.","reply":["I was ill yesterday. What homework did I miss?","昨天我生病了，漏了什么作业吗","昨天没来是因为发烧了"],"partner":["作业是练习第三课的生词。","The homework is unit three vocabulary practice.","Thank the teacher.","谢谢老师，我补上"],"second":["Thank you, I will catch up.","我会补上的","谢谢，我去补作业"],"follow":["好好休息，别着急。","Rest well; do not worry.","Say you feel better now.","现在好多了"],"third":["I feel much better now.","现在好多了","已经不烧了"]},
      {"id":"appointment","goal":"Say you had a hospital appointment and ask for the notes.","reply":["I had a hospital appointment. Can I get the class notes?","昨天去医院看病，能要笔记吗","有医院的预约"],"partner":["我把笔记发给你。","I will send you the notes.","Thank the teacher.","谢谢老师发笔记"],"second":["Thank you for sending the notes.","谢谢您发笔记","笔记发我好吗"],"follow":["病看好了吗？","Are you better now?","Say it is all right now.","都好了，谢谢"],"third":["All better now, thank you.","都好了，谢谢","已经没事了"]}
    ],
    "end": ["下次来上课要提前告诉我。","Tell me in advance next time you miss class.","Promise to do so.","好的，我会提前说",["Okay, I will say in advance.","好的，下次提前说","知道了，谢谢"]]
  },
  {
    "id": "study-partner",
    "title": "Study with a partner",
    "description": "Agree how to practise listening or writing together.",
    "first": ["我们怎么一起练习比较好？","How shall we practise together?","Suggest listening practice.","先练…"],
    "branches": [
      {"id":"listen","goal":"Propose listening practice and ask about materials.","reply":["Let us start with listening. Do you have recordings?","先练听力吧，你有录音吗","听力先练，录音在哪儿"],"partner":["我有老师的录音，可以发给你。","I have the teacher’s recordings; I can send them.","Ask when to meet.","什么时候见面练"],"second":["When shall we meet to practise?","什么时候碰面练","约个时间练习"],"follow":["周三下午在图书馆。","Wednesday afternoon at the library.","Agree to Wednesday at the library.","好，周三图书馆见"],"third":["Good, Wednesday at the library.","好，周三图书馆见","行，就图书馆"]},
      {"id":"write","goal":"Propose writing practice and ask about correcting each other.","reply":["Let us practise writing. Will you correct mine?","练写字吧，你帮我改吗","互相改作文好吗"],"partner":["好，我改你的，你改我的。","Good; I correct yours and you correct mine.","Agree to swap corrections.","就这样互相改"],"second":["Agreed, we correct each other.","就这样，互相改","好，互改作文"],"follow":["那我们周五交换作文。","Then we swap essays on Friday.","Say see you Friday.","周五见"],"third":["See you on Friday.","周五见","周五交换作文"]}
    ],
    "end": ["就这么定了，到时候见。","Settled then. See you then.","Agree to the plan.","好的，到时候见",["Okay, see you then.","好的，到时候见","行，就这样"]]
  },
  {
    "id": "work-deadline",
    "title": "Discussing a deadline",
    "description": "Talk about finishing work on time and asking for more time if needed.",
    "first": ["这个项目什么时候能完成？","When can this project be finished?","Say when you can finish.","我…能完成"],
    "branches": [
      {"id":"today","goal":"Say you can finish today and ask about review.","reply":["I can finish it today.","今天能做完","下午就交"],"partner":["做完以后谁检查？","Who will check it afterwards?","Say the manager will check.","经理检查"],"second":["The manager will check it.","经理来检查","交经理看"],"follow":["好，你先做完，然后交之前告诉我一声。","Good; finish it first, then let me know before you hand it in.","Say you will let them know.","交之前告诉你"],"third":["I will tell you before handing it in.","交之前告诉您","好的，会先说一声"]},
      {"id":"tomorrow","goal":"Say you need until tomorrow and explain why.","reply":["I need until tomorrow; the data is not ready yet.","需要明天，数据还没齐","明天才能交完"],"partner":["数据什么时候能齐？","When will the data be complete?","Say it arrives this evening.","今晚能到齐"],"second":["It will arrive this evening.","今晚就齐了","数据今晚到"],"follow":["那明天上午交可以吗？","Then tomorrow morning is okay?","Agree to tomorrow morning.","明天上午交"],"third":["Tomorrow morning is fine.","明天上午交","行，明天交"]}
    ],
    "end": ["就按这个时间来，有变化告诉我。","Go with that timing; tell me of any change.","Agree to report changes.","好的，有变化告诉你",["Okay, I will report any change.","好的，有变化就说","行，会及时告诉"]]
  },
  {
    "id": "project-feedback",
    "title": "Giving project feedback",
    "description": "Describe what is clear in a plan and what the cost will be.",
    "first": ["你看这个方案怎么样？","What do you think of this plan?","Give your impression.","我觉得…"],
    "branches": [
      {"id":"clear","goal":"Say the plan is clear and ask about the next step.","reply":["The plan is very clear, especially the timeline.","方案很清楚，时间表也好","思路很明白"],"partner":["你觉得下一步做什么？","What should we do next?","Suggest testing it first.","先做个小测试"],"second":["Test it on a small scale first.","先小范围试一下","先试点看看"],"follow":["好，我去安排试点。","Good, I will arrange the pilot.","Thank your colleague.","谢谢你的建议"],"third":["Thank you for the suggestion.","谢谢建议","好的，麻烦你了"]},
      {"id":"cost","goal":"Ask about the cost and whether it fits the budget.","reply":["What will this cost? Is it within budget?","这个方案要花多少钱？在预算里吗","费用怎么算"],"partner":["大概五万块，预算是八万。","About fifty thousand; the budget is eighty.","Say the budget is enough.","预算够了"],"second":["The budget is enough.","八万够用","预算足够了"],"follow":["好，那就按这个方案走。","Good, proceed with this plan then.","Agree to proceed.","行，就按这个走"],"third":["Agreed, proceed with it.","好的，就按这个方案","行，继续吧"]}
    ],
    "end": ["我把意见整理成文字发给你。","I will put the feedback in writing for you.","Thank them for the feedback.","谢谢你的反馈",["Thanks for your feedback.","谢谢反馈","好的，谢谢"]]
  },
  {
    "id": "customer-support",
    "title": "Customer support call",
    "description": "Report a missing or wrong item from an order.",
    "first": ["您好，客服中心。请问有什么问题？","Hello, customer service. How can I help?","Describe the order problem.","我订的东西…"],
    "branches": [
      {"id":"missing","goal":"Say an item is missing from the parcel and ask for resending.","reply":["One item is missing from my parcel.","包裹里少了一件东西","少发了一件"],"partner":["您说的是哪一件？","Which item do you mean?","Say the blue shirt is missing.","蓝衬衫少了"],"second":["The blue shirt is missing.","蓝色的衬衫没发","少了蓝衬衫"],"follow":["我马上给您补发。","I will resend it right away.","Thank the agent.","谢谢你们补发"],"third":["Thanks for resending it.","谢谢补发","好的，谢谢"]},
      {"id":"wrong","goal":"Say you received the wrong colour and ask to exchange.","reply":["I received the wrong colour. Can I exchange it?","收到的颜色不对，能换吗","发错颜色了"],"partner":["您要什么颜色？","What colour would you like?","Say you want black.","要黑色"],"second":["I want black.","换成黑色的","要黑色的那件"],"follow":["好的，我给您换货。","Okay, I will exchange it for you.","Thank the agent.","谢谢，麻烦换货了"],"third":["Thanks for the exchange.","谢谢换货","好的，谢谢"]}
    ],
    "end": ["给您添麻烦了，请您谅解。","Sorry for the trouble; please forgive us.","Say it is fine.","没关系",["No problem.","没关系","好的，理解"]]
  },
  {
    "id": "doctor-appointment",
    "title": "Making an appointment",
    "description": "Book a doctor appointment and ask about preparation.",
    "first": ["您好，预约门诊吗？","Hello, booking an outpatient appointment?","Say you want an appointment.","我想预约…"],
    "branches": [
      {"id":"today","goal":"Ask if there are slots today and what to bring.","reply":["Are there slots today? What should I bring?","今天还有号吗？带什么","今天能看门诊吗"],"partner":["下午三点还有号，带身份证。","There are three o'clock slots; bring your ID.","Say you will arrive early.","我提前十分钟到"],"second":["I will arrive ten minutes early.","我提前十分钟到","早到十分钟"],"follow":["请先在前台登记。","Please register at the desk first.","Thank the clerk.","谢谢，我去登记"],"third":["Thank you, I will register.","谢谢，我先登记","好的，去前台"]},
      {"id":"tomorrow","goal":"Book tomorrow morning and ask about fasting.","reply":["Tomorrow morning, please. Do I need to fast?","明早的号可以吗？需要空腹吗","约明天的门诊"],"partner":["明早九点。抽血要空腹。","Nine tomorrow morning. Fasting is needed for blood tests.","Say you will not eat breakfast.","不吃早饭"],"second":["I will skip breakfast.","不吃早饭去","早饭不吃了"],"follow":["空腹喝点水可以。","A little water is fine while fasting.","Say understood.","明白，水可以喝"],"third":["Understood, water is fine.","明白了","知道，水能喝"]}
    ],
    "end": ["到时间请到候诊区等。","Please wait in the waiting area at your time.","Acknowledge politely.","好的，谢谢",["Okay, thank you.","好的，谢谢","明白了，谢谢"]]
  },
  {
    "id": "sports-registration",
    "title": "Joining a sports activity",
    "description": "Sign up for swimming or basketball and ask what to bring.",
    "first": ["欢迎报名体育活动，您选哪项？","Welcome to sports registration. Which activity?","Choose an activity.","我想报…"],
    "branches": [
      {"id":"swim","goal":"Sign up for swimming and ask what to bring.","reply":["I would like swimming. What should I bring?","我想学游泳，要带什么","报名游泳"],"partner":["带泳衣和毛巾就可以。","Just bring a swimsuit and towel.","Ask when classes start.","什么时候开始"],"second":["When do classes start?","几时开始上课","什么时候开课"],"follow":["下周二开始，今天先填表。","They start next Tuesday; fill in the form today.","Say you will fill it in.","好的，我填表"],"third":["Okay, I will fill in the form.","好的，我填表","这就填"]},
      {"id":"basketball","goal":"Sign up for basketball and ask about sessions.","reply":["Basketball, please. How often are sessions?","报名打篮球，什么时候练","篮球班怎么安排"],"partner":["每周两次，周三和周六。","Twice a week, Wednesdays and Saturdays.","Ask where to meet.","在哪里集合"],"second":["Where do we meet?","在哪里集合","去哪儿集合"],"follow":["在体育馆门口集合。","Meet at the gym entrance.","Say you will be there.","好的，准时到"],"third":["Okay, I will be on time.","好的，我准时到","体育馆门口见"]}
    ],
    "end": ["报名表给您，欢迎参加。","Here is your form. Welcome to join.","Thank the staff.","谢谢",["Thank you.","谢谢","好的，谢谢"]]
  },
  {
    "id": "museum-visit",
    "title": "Visiting a museum",
    "description": "Ask about tickets and what to see in the museum.",
    "first": ["欢迎来到博物馆，需要票吗？","Welcome to the museum. Do you need tickets?","Ask about tickets.","门票多少钱"],
    "branches": [
      {"id":"student","goal":"Ask for a student ticket and what exhibitions are on.","reply":["Student ticket, please. What exhibitions are on?","买学生票，现在有什么展览","学生票半价吗"],"partner":["有古代文物展，在二楼。","There is an ancient artefacts exhibition on the second floor.","Ask if photos are allowed.","能拍照吗"],"second":["Can I take photos?","可以拍照吗","馆里能拍照吗"],"follow":["可以拍，但不要开闪光灯。","Photos are fine, but no flash.","Thank the staff.","好的，不开闪光灯"],"third":["Okay, no flash.","好的，不开闪光","明白了，谢谢"]},
      {"id":"group","goal":"Ask about group tickets and whether guides are available.","reply":["Do you have group tickets? Are guides available?","有团体票吗？有讲解员吗","团体参观怎么买票"],"partner":["十人以上团购八折，有讲解。","Groups of ten or more get 20% off, with a guide.","Ask how long the tour takes.","讲解要多久"],"second":["How long is the guided tour?","讲解要多长时间","跟着讲解走要多久"],"follow":["大约一个小时。","About one hour.","Say one hour is fine.","一小时可以"],"third":["One hour is fine.","一小时行","好的，就约讲解"]}
    ],
    "end": ["祝您参观愉快。","Enjoy your visit.","Wish them a pleasant visit.","谢谢，参观愉快",["Thank you, enjoy the visit.","谢谢，祝参观愉快","好的，再见"]]
  },
  {
    "id": "concert-tickets",
    "title": "Booking a performance",
    "description": "Ask about concert tickets and seat prices.",
    "first": ["您好，想看哪场演出？","Hello, which performance would you like?","Ask about tonight's concert.","今晚的音乐会…"],
    "branches": [
      {"id":"evening","goal":"Ask for two evening tickets and the price.","reply":["Two tickets for tonight, please. How much?","今晚的票，两张，多少钱","买两张今晚的票"],"partner":["中档座位每张两百块。","Middle seats are two hundred yuan each.","Ask if seats together are available.","座位能连在一起吗"],"second":["Can the seats be together?","两个座位连在一起吗","能坐一起吗"],"follow":["可以，我给您留两个连座。","Yes, I will hold two adjoining seats.","Thank the seller.","谢谢，留连座"],"third":["Thanks for holding adjoining seats.","谢谢留连座","好的，谢谢"]},
      {"id":"afternoon","goal":"Ask about afternoon family tickets and suitability for children.","reply":["Are there afternoon family tickets? Is it suitable for children?","下午场有家庭票吗？适合小孩吗","亲子票多少钱"],"partner":["下午场有亲子票，节目都是儿歌。","The afternoon show has family tickets with children’s songs.","Ask about the duration.","演出多久"],"second":["How long is the performance?","演出多长时间","一共演多久"],"follow":["大概九十分钟，中间休息。","About ninety minutes, with an interval.","Say ninety minutes is fine.","九十分钟可以"],"third":["Ninety minutes is fine.","九十分钟可以","好的，就下午场"]}
    ],
    "end": ["票给您，请提前半小时入场。","Here are your tickets; please enter half an hour early.","Thank the seller.","谢谢",["Thank you.","谢谢","好的，谢谢"]]
  },
  {
    "id": "weather-plan",
    "title": "Changing plans because of weather",
    "description": "Change an outdoor plan because of rain or heat.",
    "first": ["明天天气预报有大雨，我们的计划要改吗？","Tomorrow’s forecast is heavy rain. Should we change our plan?","Suggest changing the plan.","改计划吧"],
    "branches": [
      {"id":"indoors","goal":"Suggest moving indoors and ask about a place.","reply":["Let us move it indoors. Any good place?","改到室内吧，有什么地方合适","室内活动怎么样"],"partner":["如果下雨，我们就在室内活动。图书馆有活动室，可以借。","If it rains, we will do it indoors. The library has an activity room we can borrow.","Ask if Friday afternoon works.","周五下午行吗"],"second":["Is Friday afternoon okay?","周五下午可以吗","星期五下午呢"],"follow":["可以，我去借活动室。","Yes, I will borrow the room.","Thank your friend.","谢谢你借活动室"],"third":["Thanks for borrowing the room.","谢谢借活动室","好的，麻烦你了"]},
      {"id":"park","goal":"Say the park is closed in rain and propose a museum instead.","reply":["The park will be too wet. How about the museum?","公园太湿了，去博物馆怎么样","下雨公园去不了"],"partner":["博物馆明天也开门，挺好的。","The museum is open tomorrow too; good idea.","Ask what time to meet.","几点在那儿见"],"second":["What time shall we meet there?","几点见面比较好","在博物馆几点碰头"],"follow":["下午一点半吧。","Half past one in the afternoon.","Agree to meet then.","一点半见"],"third":["See you at half past one.","一点半见","好的，一点半见"]}
    ],
    "end": ["就这么定，记得带伞。","Settled then. Remember an umbrella.","Agree to bring an umbrella.","好的，带把伞",["Okay, I will bring an umbrella.","好，带伞去","记得带伞"]]
  },
  {
    "id": "family-invitation",
    "title": "Inviting family for dinner",
    "description": "Invite relatives for dinner and agree on food and time.",
    "first": ["这周末来家里吃饭吧？","Come to dinner at our home this weekend?","Accept the invitation warmly.","好啊，我来"],
    "branches": [
      {"id":"home","goal":"Agree to come home for dinner and offer to bring a dish.","reply":["Wonderful, I will come. Shall I bring a dish?","好啊，我带一道菜去","来家里吃饭，带点什么"],"partner":["带水果就行，菜我们准备。","Just bring fruit; we will prepare the food.","Ask what time to arrive.","几点到你家"],"second":["What time should I arrive?","几点到合适","几时过去"],"follow":["六点左右到就可以。","Around six is fine.","Say you will arrive at six.","六点到"],"third":["I will arrive at six.","六点到","好的，六点过去"]},
      {"id":"restaurant","goal":"Suggest a restaurant instead and ask about booking.","reply":["How about a restaurant instead? Shall I book?","去餐馆吃怎么样？我来订位","在外面吃吧，我订桌"],"partner":["好啊，你熟悉哪家餐馆？","Good idea. Which restaurant do you know?","Suggest the one near the park.","公园旁那家"],"second":["The one by the park.","公园旁边那家","就去公园旁的餐馆"],"follow":["好，我订七点的桌。","Okay, I will book for seven.","Agree to seven o'clock.","七点，好的"],"third":["Seven o'clock, agreed.","好的，七点","行，七点见"]}
    ],
    "end": ["那周末见，别客气。","See you at the weekend. Make yourself at home.","Say you will come on time.","好的，周末见",["Okay, see you at the weekend.","好，周末见","知道了，周末到"]]
  },
  {
    "id": "friend-disagreement",
    "title": "Resolving a disagreement",
    "description": "Apologise and listen to a friend after a quarrel.",
    "first": ["上次的事，我想跟你道个歉。","About last time, I would like to apologise.","Listen and respond gently.","你说，我听着"],
    "branches": [
      {"id":"apology","goal":"Apologise sincerely and ask to start again.","reply":["I am sorry I spoke too harshly that day.","那天我说话太重了，对不起","是我不好，抱歉"],"partner":["其实我也有不对的地方。","Actually I was partly at fault too.","Say you both misunderstood.","我们都误会了"],"second":["We both misunderstood each other.","我们互相误会了","都是误会"],"follow":["以后有话好好说。","Let us talk properly next time.","Agree to talk calmly.","好，好好说话"],"third":["Okay, talk calmly next time.","好，下次好好说","行，不吵了"]},
      {"id":"listen","goal":"Say you want to listen first and hear their view.","reply":["Let me hear your side first.","你先说说你的想法","我想听你怎么想的"],"partner":["我那天是太累了，脾气不好。","I was too tired that day and in a bad temper.","Say you understand being tired.","累了能理解"],"second":["I can understand being tired.","累了可以理解","心情不好能理解"],"follow":["以后累的时候先休息。","Next time rest first when tired.","Agree to rest first.","好，先休息"],"third":["Okay, rest first next time.","好，下次先休息","行，先休息再说"]}
    ],
    "end": ["朋友之间，有话说开就好了。","Among friends, talking it out settles things.","Agree that talking helps.","说开就好了",["Talking it out is enough.","说开就好了","嗯，说开了就好"]]
  },
  {
    "id": "language-exchange",
    "title": "Arranging a language exchange",
    "description": "Arrange exchanging Chinese and English practice.",
    "first": ["我们互相练语言怎么样？","How about we practise languages with each other?","Agree to an exchange.","好啊，互相练"],
    "branches": [
      {"id":"chinese","goal":"Ask to practise Chinese first and suggest a place.","reply":["Let us start with Chinese. Where shall we meet?","先练中文吧，在哪儿见","从中文开始练"],"partner":["在学校图书馆三楼怎么样？","How about the third floor of the school library?","Agree to the library.","图书馆三楼好"],"second":["The library third floor is good.","图书馆三楼，行","就三楼见"],"follow":["周四下午四点可以吗？","Thursday at four?","Confirm Thursday at four.","周四四点，可以"],"third":["Thursday at four works.","周四四点可以","好，周四见"]},
      {"id":"balance","goal":"Suggest half-half timing and ask about materials.","reply":["Half the time each language? What materials shall we use?","每种语言一半时间？用什么材料","各练一半，带课本吗"],"partner":["带各自的课本就行。","Just bring your own textbooks.","Say you will bring yours.","我带我的课本"],"second":["I will bring my textbook.","我带课本来","好，我也带书"],"follow":["那就周四见。","Then see you Thursday.","Agree to Thursday.","周四见"],"third":["See you Thursday.","周四见","好的，周四见"]}
    ],
    "end": ["说定了，周四见。","Settled. See you Thursday.","Confirm Thursday.","周四见",["See you Thursday.","周四见","好，周四见"]]
  },
  {
    "id": "online-order",
    "title": "Ordering something online",
    "description": "Ask about delivery and returning an online order.",
    "first": ["网上买的东西还没到，怎么办？","The online order has not arrived. What should I do?","Ask about the delivery status.","到哪一步了"],
    "branches": [
      {"id":"delivery","goal":"Ask when it will be delivered and if tomorrow is possible.","reply":["When will it be delivered? Is tomorrow possible?","什么时候送到？明天能到吗","快递到哪儿了"],"partner":["已经到本地站了，明天送。","It is at the local station; delivered tomorrow.","Ask about afternoon delivery.","下午送吗"],"second":["Will it arrive in the afternoon?","下午能送到吗","明天下午到吗"],"follow":["明天下午两点左右到。","Around two tomorrow afternoon.","Say you will wait at home.","我在家等着"],"third":["I will wait at home.","我在家等","明天在家等"]},
      {"id":"collect","goal":"Suggest collecting it yourself and ask where.","reply":["Can I collect it myself? Where to?","能自己去取吗？去哪里取","我去站点拿吧"],"partner":["在小区东门站点，带取件码。","At the east-gate station; bring the code.","Ask if the code is by text.","取件码在短信里吗"],"second":["Is the code in the text message?","取件码是短信里的吗","码在短信上吗"],"follow":["对，出示短信就可以取。","Yes, show the text to collect it.","Say you understand.","明白，出示短信"],"third":["Understood, show the text.","明白了","好，拿短信去取"]}
    ],
    "end": ["有进度我会短信告诉您。","I will text you about progress.","Thank them.","谢谢，有进度告诉我",["Thanks, let me know the progress.","谢谢，告诉我进度","好的，谢谢"]]
  },
  {
    "id": "rent-repair",
    "title": "Requesting a home repair",
    "description": "Report a leaking tap or broken light and agree a visit time.",
    "first": ["您好，房子有什么问题要修？","Hello, what needs repairing in the flat?","Describe the problem.","房子…坏了"],
    "branches": [
      {"id":"water","goal":"Say the kitchen tap leaks and ask when someone can come.","reply":["The kitchen tap is leaking. When can someone come?","厨房水龙头漏水","水管在漏水"],"partner":["我今天下午过去可以吗？","Can I come this afternoon?","Say this afternoon is fine.","下午可以来"],"second":["This afternoon is fine.","下午可以","今天下午行"],"follow":["大概三点左右到。","Around three o'clock.","Say you will be home.","我在家等您"],"third":["I will wait at home.","我在家等","三点见"]},
      {"id":"light","goal":"Say the living-room light is broken and ask about a visit.","reply":["The living-room light is broken.","客厅灯坏了","灯不亮了"],"partner":["您有备用的灯泡吗？","Do you have a spare bulb?","Say there is none at home.","家里没有备用的"],"second":["I do not have a spare.","家里没有","没备用的灯泡"],"follow":["我带灯泡一起过去。","I will bring a bulb with me.","Thank them.","谢谢你带灯泡"],"third":["Thanks for bringing a bulb.","谢谢带灯泡来","好的，谢谢"]}
    ],
    "end": ["修好之前有问题随时找我。","Call me any time if there are problems before the repair.","Thank them.","谢谢，随时联系",["Thank you, in touch any time.","谢谢，随时联系","好的，多谢"]]
  },
  {
    "id": "community-event",
    "title": "Joining a community event",
    "description": "Ask how to join a neighbourhood activity and help set up.",
    "first": ["社区活动怎么报名参加？","How do I sign up for the community activity?","Ask how to register.","怎么报名"],
    "branches": [
      {"id":"setup","goal":"Offer to help set up and ask when to arrive.","reply":["I can help set up. When should I arrive?","我可以帮忙布置，几点到","需要人手布置吗"],"partner":["早上八点来花园集合。","Come to the garden at eight in the morning.","Ask what to bring.","带什么东西"],"second":["What should I bring?","需要带什么","带什么过去"],"follow":["带一双手套帮忙就行。","Just gloves to help with.","Say you will bring gloves.","我带上手套"],"third":["I will bring gloves.","我戴上手套来","好的，带手套"]},
      {"id":"welcome","goal":"Offer to welcome guests and ask where to stand.","reply":["I can welcome guests. Where should I stand?","我可以迎宾，站在哪儿","负责接待客人"],"partner":["站在门口签到处。","Stand at the sign-in desk by the door.","Ask when guests arrive.","客人几点到"],"second":["When do guests arrive?","客人何时来","几点开始签到"],"follow":["九点开始签到。","Sign-in starts at nine.","Say you will arrive by nine.","九点前到门口"],"third":["I will arrive before nine.","九点前到","好的，准时到"]}
    ],
    "end": ["谢谢你帮忙，活动更热闹。","Thanks for helping; it will liven things up.","Thank the organiser.","谢谢组织活动",["Thanks for organising.","谢谢组织","好的，不客气"]]
  },
  {
    "id": "environment-discussion",
    "title": "Discussing everyday environmental choices",
    "description": "Talk about reducing plastic and saving water at home.",
    "first": ["我们聊聊环保吧，先从家里做起怎么样？","Let us talk about the environment, starting at home?","Agree to start at home.","从家里开始吧"],
    "branches": [
      {"id":"bags","goal":"Suggest carrying a bag and ask about reusable options.","reply":["Carrying a bag when shopping is a good start.","购物带个袋子很好","自己带购物袋吧"],"partner":["我家里有几个布袋子。","I have a few cloth bags at home.","Ask where to keep them.","布袋放哪里好"],"second":["Where is best to keep cloth bags?","布袋放哪儿方便","袋子放在哪儿"],"follow":["放在包里随身带着。","Keep them in your bag and carry them. ","Say you will keep one in your bag.","包里放一个"],"third":["I will keep one in my bag.","包里放一个袋子","好，随身带"]},
      {"id":"water","goal":"Suggest saving water and agree to check habits.","reply":["We can save water at home.","我们可以节约用水","在家里省点水"],"partner":["在家里有什么办法？","What can we do at home?","Suggest turning off the tap.","把水龙头关好"],"second":["Turn the tap off properly.","用完把水龙头关紧","随手关水龙头"],"follow":["好，我们先改变自己的习惯。","Good, let us start with our own habits.","Agree to start with ourselves.","先从自己做起"],"third":["Start with ourselves first.","从我们自己开始","好，先改习惯"]}
    ],
    "end": ["这个办法很实际。","That is a practical idea.","Agree it is practical.","办法很实际",["That is practical.","很实际","好的，就这么做"]]
  }
];
const reply=(id:string,a:Answer,next:string|null):Reply=>({id,meaning:a[0],forms:a.slice(1),next});
const turn=(id:string,line:Line,replies:Reply[]):Turn=>({id,partner:line[0],meaning:line[1],task:line[2],hint:line[3],replies});
export const domainDialogues:readonly Dialogue[]=scenarios.map(s=>({id:s.id,title:s.title,description:s.description,start:'start',turns:[turn('start',s.first,s.branches.map(b=>reply(b.id,b.reply,b.id+'-detail'))),...s.branches.flatMap(b=>[turn(b.id+'-detail',b.partner,[reply('detail',b.second,b.id+'-confirm')]),turn(b.id+'-confirm',b.follow,[reply('confirm',b.third,'end')])]),turn('end',[s.end[0],s.end[1],s.end[2],s.end[3]],[reply('close',s.end[4],null)])]}));
export const domainMissions:Readonly<Record<string,readonly Mission[]>>=Object.fromEntries(scenarios.map(s=>[s.id,s.branches.map(b=>({id:b.id,goal:b.goal,expected:{start:b.id,[b.id+'-detail']:'detail',[b.id+'-confirm']:'confirm',end:'close'}}))]));
