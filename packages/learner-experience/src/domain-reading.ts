import type {ReadingQuestion} from './reading-practice.js';
export type DomainPassage={id:string;title:string;translation:string;lines:readonly (readonly [string,string,string])[];questions:readonly ReadingQuestion[]};
// Synthetic replacement microstories authored for the 2026-12-27 OSS release
// closure (see docs/PROVENANCE-REPLACEMENTS.md). This is a reduced set: two
// passages per topic sequence instead of the previous snapshot's eight, with
// the sequence IDs (domain-<topic>-01/02) preserved. All text newly written.
export const domainPassages:readonly DomainPassage[]=[
  {
    "id": "domain-life-01",
    "title": "小雨做早饭",
    "translation": "Xiaoyu makes breakfast",
    "lines": [
      ["早上六点，小雨就起床给大家做早饭。","zǎo shang liù diǎn, xiǎo yǔ jiù qǐ chuáng gěi dà jiā zuò zǎo fàn","At six in the morning Xiaoyu got up to make breakfast for everyone."],
      ["她煮了鸡蛋，还热了一杯牛奶。","tā zhǔ le jī dàn, hái rè le yì bēi niú nǎi","She boiled eggs and warmed a cup of milk."],
      ["爸爸说：谢谢你，早饭真香。","bà ba shuō: xiè xie nǐ, zǎo fàn zhēn xiāng","Dad said: Thank you, the breakfast smells lovely."]
    ],
    "questions": [
      {"prompt":"小雨早上做什么？","translation":"What did Xiaoyu do in the morning?","choices":["做早饭","去跑步","看报纸"],"answer":0},
      {"prompt":"小雨煮了什么？","translation":"What did Xiaoyu boil?","choices":["米饭","鸡蛋","面条"],"answer":1}
    ]
  },
  {
    "id": "domain-life-02",
    "title": "回家路上买菜",
    "translation": "Buying vegetables on the way home",
    "lines": [
      ["下午下班以后，小明在回家的路上买菜。","xià wǔ xià bān yǐ hòu, xiǎo míng zài huí jiā de lù shang mǎi cài","After work in the afternoon, Xiaoming bought vegetables on the way home."],
      ["他买了西红柿和青菜，还买了一条鱼。","tā mǎi le xī hóng shì hé qīng cài, hái mǎi le yì tiáo yú","He bought tomatoes and greens, and also a fish."],
      ["回到家，他把菜洗好，准备做晚饭。","huí dào jiā, tā bǎ cài xǐ hǎo, zhǔn bèi zuò wǎn fàn","At home he washed the vegetables, ready to cook dinner."]
    ],
    "questions": [
      {"prompt":"小明什么时候买菜？","translation":"When did Xiaoming buy vegetables?","choices":["早上上班前","下午下班后","晚上睡觉前"],"answer":1},
      {"prompt":"小明买了哪种菜？","translation":"Which vegetables did Xiaoming buy?","choices":["西红柿和青菜","土豆和萝卜","白菜和黄瓜"],"answer":0}
    ]
  },
  {
    "id": "domain-life-03",
    "title": "整理房间",
    "translation": "Tidying the room",
    "lines": [
      ["周末的早上，小雨在家打扫房间。","zhōu mò de zǎo shang, xiǎo yǔ zài jiā dǎ sǎo fáng jiān","On a weekend morning, Xiaoyu cleaned the room at home."],
      ["她先洗衣服，然后擦桌子，还整理了椅子。","tā xiān xǐ yī fu, rán hòu cā zhuō zi, hái zhěng lǐ le yǐ zi","First she washed the clothes, then wiped the table and tidied the chairs."],
      ["房间干净以后，她坐下来喝了一杯热茶。","fáng jiān gān jìng yǐ hòu, tā zuò xià lái hē le yì bēi rè chá","When the room was clean, she sat down and drank a cup of hot tea."]
    ],
    "questions": [
      {"prompt":"小雨周末早上做什么？","translation":"What did Xiaoyu do on a weekend morning?","choices":["打扫房间","去超市","看电影"],"answer":0},
      {"prompt":"她先做什么？","translation":"What did she do first?","choices":["擦桌子","洗衣服","喝茶"],"answer":1}
    ]
  },
  {
    "id": "domain-life-04",
    "title": "提前做晚饭",
    "translation": "Cooking dinner early",
    "lines": [
      ["今天妈妈做晚饭早一点儿，因为晚上要去看电影。","jīn tiān mā ma zuò wǎn fàn zǎo yì diǎn ér, yīn wèi wǎn shang yào qù kàn diàn yǐng","Today mum cooked dinner a bit early because they were going to a film in the evening."],
      ["她先把米饭煮好，再炒青菜和鸡蛋。","tā xiān bǎ mǐ fàn zhǔ hǎo, zài chǎo qīng cài hé jī dàn","First she cooked the rice, then stir-fried greens and eggs."],
      ["大家吃完饭，六点半就出门去电影院了。","dà jiā chī wán fàn, liù diǎn bàn jiù chū mén qù diàn yǐng yuàn le","After eating, everyone left at half past six for the cinema."]
    ],
    "questions": [
      {"prompt":"妈妈为什么早做晚饭？","translation":"Why did mum cook dinner early?","choices":["要去看电影","有客人来","要出差"],"answer":0},
      {"prompt":"他们几点出门？","translation":"At what time did they leave?","choices":["五点半","六点半","七点半"],"answer":1}
    ]
  },
  {
    "id": "domain-life-05",
    "title": "超市购物",
    "translation": "Shopping at the supermarket",
    "lines": [
      ["陈华去超市买日用品，买了洗发水和牙膏。","chén huá qù chāo shì mǎi rì yòng pǐn, mǎi le xǐ fà shuǐ hé yá gāo","Chen Hua went to the supermarket to buy daily goods, buying shampoo and toothpaste."],
      ["超市人很多，但是排队不长，因为收银台开着很多。","chāo shì rén hěn duō, dàn shì pái duì bù cháng, yīn wèi shōu yín tái kāi zhe hěn duō","The supermarket was busy, but the queue was short because many checkouts were open."],
      ["他又买了一包纸巾，提着袋子就回家了。","tā yòu mǎi le yì bāo zhǐ jīn, tí zhe dài zi jiù huí jiā le","He also bought a pack of tissues and carried the bag home."]
    ],
    "questions": [
      {"prompt":"陈华买了什么？","translation":"What did Chen Hua buy?","choices":["洗发水和牙膏","面包和牛奶","书和笔"],"answer":0},
      {"prompt":"为什么排队不长？","translation":"Why was the queue short?","choices":["人少","收银台开着很多","超市要关门了"],"answer":1}
    ]
  },
  {
    "id": "domain-life-06",
    "title": "带伞出门",
    "translation": "Taking an umbrella",
    "lines": [
      ["今天早上阴天，天气预报说下午会下雨。","jīn tiān zǎo shang yīn tiān, tiān qì yù bào shuō xià wǔ huì xià yǔ","It was cloudy this morning; the forecast said it would rain in the afternoon."],
      ["张伟出门前带了伞，虽然现在还没下雨。","zhāng wěi chū mén qián dài le sǎn, suī rán xiàn zài hái méi xià yǔ","Zhang Wei took an umbrella before leaving, although it was not raining yet."],
      ["下午下起大雨的时候，他很高兴自己带了伞。","xià wǔ xià qǐ dà yǔ de shí hou, tā hěn gāo xìng zì jǐ dài le sǎn","When heavy rain fell in the afternoon, he was glad he had brought an umbrella."]
    ],
    "questions": [
      {"prompt":"天气预报说什么？","translation":"What did the forecast say?","choices":["下午会下雨","今天会晴天","明天下雪"],"answer":0},
      {"prompt":"张伟为什么高兴？","translation":"Why was Zhang Wei happy?","choices":["买到了新伞","因为带了伞没淋湿","朋友来接他"],"answer":1}
    ]
  },
  {
    "id": "domain-life-07",
    "title": "学做一道菜",
    "translation": "Learning to cook a dish",
    "lines": [
      ["刘敏想学做一道简单的菜，就上网找了菜谱。","liú mǐn xiǎng xué zuò yì dào jiǎn dān de cài, jiù shàng wǎng zhǎo le cài pǔ","Liu Min wanted to learn a simple dish, so she found a recipe online."],
      ["她先把材料都准备好，然后打开火慢慢炒。","tā xiān bǎ cái liào dōu zhǔn bèi hǎo, rán hòu dǎ kāi huǒ màn man chǎo","She first prepared all the ingredients, then turned on the heat and stir-fried slowly."],
      ["第一次做虽然慢，但是菜做得越来越香了。","dì yī cì zuò suī rán màn, dàn shì cài zuò dé yuè lái yuè xiāng le","Although she was slow the first time, the dish turned out more and more fragrant."]
    ],
    "questions": [
      {"prompt":"刘敏在哪里找菜谱？","translation":"Where did Liu Min find the recipe?","choices":["书店","网上","厨房里"],"answer":1},
      {"prompt":"她先准备什么？","translation":"What did she prepare first?","choices":["材料","盘子","桌子"],"answer":0}
    ]
  },
  {
    "id": "domain-life-08",
    "title": "公园野餐",
    "translation": "A picnic in the park",
    "lines": [
      ["因为周末天气晴朗，家里决定去公园野餐。","yīn wèi zhōu mò tiān qì qíng lǎng, jiā lǐ jué dìng qù gōng yuán yě cān","Because the weekend weather was fine, the family decided to picnic in the park."],
      ["妈妈准备三明治和水果，爸爸负责开车送大家去。","mā ma zhǔn bèi sān míng zhì hé shuǐ guǒ, bà ba fù zé kāi chē sòng dà jiā qù","Mum prepared sandwiches and fruit, and Dad drove everyone there."],
      ["他们一边吃东西一边聊天，虽然有点儿累，但是很开心。","tā men yì biān chī dōng xi yì biān liáo tiān, suī rán yǒu diǎn ér lèi, dàn shì hěn kāi xīn","They ate and chatted; although a little tired, everyone was very happy."]
    ],
    "questions": [
      {"prompt":"他们为什么去野餐？","translation":"Why did they go on a picnic?","choices":["天气晴朗","有空房间","朋友生日"],"answer":0},
      {"prompt":"谁负责开车？","translation":"Who was responsible for driving?","choices":["妈妈","爸爸","哥哥"],"answer":1}
    ]
  },
  {
    "id": "domain-travel-01",
    "title": "坐高铁去上海",
    "translation": "Taking the high-speed train to Shanghai",
    "lines": [
      ["小雨坐高铁去上海看朋友，车程只要两个小时。","xiǎo yǔ zuò gāo tiě qù shàng hǎi kàn péng you, chē chéng zhǐ yào liǎng gè xiǎo shí","Xiaoyu took the high-speed train to Shanghai to see a friend; the trip takes only two hours."],
      ["车上她看窗外的风景，不知不觉就到了。","chē shang tā kàn chuāng wài de fēng jǐng, bù zhī bù jué jiù dào le","On the train she watched the scenery outside and arrived before she knew it."],
      ["朋友在车站接她，两个人一起去吃了小吃。","péng you zài chē zhàn jiē tā, liǎng gè rén yì qǐ qù chī le xiǎo chī","Her friend met her at the station and they went to eat snacks together."]
    ],
    "questions": [
      {"prompt":"小雨坐什么去上海？","translation":"How did Xiaoyu go to Shanghai?","choices":["飞机","高铁","长途汽车"],"answer":1},
      {"prompt":"谁在车站接小雨？","translation":"Who met Xiaoyu at the station?","choices":["她妈妈","她的朋友","北京的同事"],"answer":1}
    ]
  },
  {
    "id": "domain-travel-02",
    "title": "海边度假",
    "translation": "A holiday by the sea",
    "lines": [
      ["暑假里，李华和家人去海边度假。","shǔ jià lǐ, lǐ huá hé jiā rén qù hǎi biān dù jià","During the summer holiday, Lihua went on holiday by the sea with her family."],
      ["白天他们游泳、捡贝壳，晚上在海边散步。","bái tiān tā men yóu yǒng, jiǎn bèi ké, wǎn shang zài hǎi biān sàn bù","By day they swam and picked up shells; in the evening they walked by the sea."],
      ["假期结束的时候，大家都晒黑了一点。","jià qī jié shù de shí hou, dà jiā dōu shài hēi le yì diǎn","When the holiday ended, everyone had tanned a little."]
    ],
    "questions": [
      {"prompt":"李华和谁一起去海边？","translation":"Who did Lihua go to the seaside with?","choices":["朋友们","家人","同学"],"answer":1},
      {"prompt":"他们白天做什么？","translation":"What did they do by day?","choices":["游泳和捡贝壳","看电影","爬山"],"answer":0}
    ]
  },
  {
    "id": "domain-travel-03",
    "title": "问路去火车站",
    "translation": "Asking the way to the station",
    "lines": [
      ["高翔第一次来北京，找不到火车站。","gāo xiáng dì yī cì lái běi jīng, zhǎo bú dào huǒ chē zhàn","Gao Xiang came to Beijing for the first time and could not find the station."],
      ["他问路人：火车站离这儿远吗？","tā wèn lù rén: huǒ chē zhàn lí zhè ér yuǎn ma","He asked a passer-by: Is the station far from here?"],
      ["路人说：不远，走路十分钟就到了。","lù rén shuō: bù yuǎn, zǒu lù shí fēn zhōng jiù dào le","The passer-by said it was not far, ten minutes on foot."]
    ],
    "questions": [
      {"prompt":"火车站离这儿远吗？","translation":"Is the station far from here?","choices":["很远","不远","找不到"],"answer":1},
      {"prompt":"走路要多久？","translation":"How long on foot?","choices":["十分钟","半小时","一个小时"],"answer":0}
    ]
  },
  {
    "id": "domain-travel-04",
    "title": "酒店入住",
    "translation": "Checking into the hotel",
    "lines": [
      ["林雪到酒店以后，把护照递给前台。","lín xuě dào jiǔ diàn yǐ hòu, bǎ hù zhào dì gěi qián tái","After arriving at the hotel, Lin Xue handed her passport to reception."],
      ["服务员登记完以后，把房卡递给她。","fú wù yuán dēng jì wán yǐ hòu, bǎ fáng kǎ dì gěi tā","After registering, the clerk handed her the room card."],
      ["她进房间放好行李，就下楼去吃晚饭了。","tā jìn fáng jiān fàng hǎo xíng li, jiù xià lóu qù chī wǎn fàn le","She put her luggage in the room, then went downstairs for dinner."]
    ],
    "questions": [
      {"prompt":"林雪把什么递给前台？","translation":"What did Lin Xue hand to reception?","choices":["房卡","护照","行李"],"answer":1},
      {"prompt":"登记完以后服务员给她什么？","translation":"After registering, what did the clerk give her?","choices":["房卡","早餐","地图"],"answer":0}
    ]
  },
  {
    "id": "domain-travel-05",
    "title": "提前去机场",
    "translation": "Leaving early for the airport",
    "lines": [
      ["去机场的公交车开得慢，所以他们提前一小时出发。","qù jī chǎng de gōng jiāo chē kāi de màn, suǒ yǐ tā men tí qián yì xiǎo shí chū fà","The airport bus was slow, so they set out an hour early."],
      ["虽然路上有点儿堵，但是到机场以后还有时间。","suī rán lù shang yǒu diǎn ér dǔ, dàn shì dào jī chǎng yǐ hòu hái yǒu shí jiān","Although the road was a bit jammed, there was still time after reaching the airport."],
      ["他们正在登机口坐着，等着登机。","tā men zhèng zài dēng jī kǒu zuò zhe, děng zhe dēng jī","They were sitting at the gate waiting to board."]
    ],
    "questions": [
      {"prompt":"他们为什么提前出发？","translation":"Why did they set out early?","choices":["公交车慢","太早了","没时间"],"answer":0},
      {"prompt":"办完手续以后他们做什么？","translation":"After checking in, what did they do?","choices":["去吃饭","在登机口等","回家"],"answer":1}
    ]
  },
  {
    "id": "domain-travel-06",
    "title": "打包行李",
    "translation": "Packing luggage",
    "lines": [
      ["出发前一晚，李华在家里打包行李。","chū fà qián yì wǎn, lǐ huá zài jiā lǐ dǎ bāo xíng li","The night before departure, Lihua packed her luggage at home."],
      ["她把衣服放进行李箱，又检查护照和钱包。","tā bǎ yī fu fàng jìn xíng li xiāng, yòu jiǎn chá hù zhào hé qián bāo","She put clothes in the suitcase and checked her passport and wallet."],
      ["都准备好了，她才洗澡休息，安心睡觉了。","dōu zhǔn bèi hǎo le, tā cái xǐ zǎo xiū xi, ān xīn shuì jiào le","With everything ready, she showered, rested, and slept soundly."]
    ],
    "questions": [
      {"prompt":"李华什么时候打包？","translation":"When did Lihua pack?","choices":["出发前一晚","出发当天","回来以后"],"answer":0},
      {"prompt":"她检查了什么？","translation":"What did she check?","choices":["衣服","护照和钱包","手机"],"answer":1}
    ]
  },
  {
    "id": "domain-travel-07",
    "title": "飞机上看窗外",
    "translation": "Looking out of the plane window",
    "lines": [
      ["飞机起飞以后，王磊看着窗外的城市。","fēi jī qǐ fēi yǐ hòu, wáng lěi kàn zhe chuāng wài de chéng shì","After takeoff, Wang Lei looked at the city outside the window."],
      ["下面的楼房越来越小，云层就在脚边飘。","xià miàn de lóu fáng yuè lái yuè xiǎo, yún céng jiù zài jiǎo biān piāo","The buildings below grew smaller and smaller, clouds drifting by his feet."],
      ["他拿出手机，拍了几张好看的照片。","tā ná chū shǒu jī, pāi le jǐ zhāng hǎo kàn de zhào piàn","He took out his phone and took several nice photos."]
    ],
    "questions": [
      {"prompt":"飞机起飞以后王磊看什么？","translation":"After takeoff, what did Wang Lei look at?","choices":["窗外的城市","电影","书"],"answer":0},
      {"prompt":"下面的楼房看起来怎么样？","translation":"How did the buildings below look?","choices":["越来越大","看不见了","越来越小"],"answer":2}
    ]
  },
  {
    "id": "domain-travel-08",
    "title": "旅行回来以后",
    "translation": "After returning from the trip",
    "lines": [
      ["旅行回来以后，周杰累得不想动。","lǚ xíng huí lái yǐ hòu, zhōu jié lèi de bù xiǎng dòng","After the trip, Zhou Jie was so tired he did not want to move."],
      ["他先洗了个澡，然后躺在沙发上休息。","tā xiān xǐ le gè zǎo, rán hòu tǎng zài shā fā shang xiū xi","He first took a bath, then lay on the sofa to rest."],
      ["他一边看照片一边跟朋友讲旅行的事，虽然很累，但是很值得。","tā yì biān kàn zhào piàn yì biān gēn péng you jiǎng lǚ xíng de shì, suī rán hěn lèi, dàn shì hěn zhí de","He looked at photos while telling friends about the trip; although tired, it was worth it."]
    ],
    "questions": [
      {"prompt":"周杰回来以后累吗？","translation":"Was Zhou Jie tired after returning?","choices":["不累","很累","有点儿困"],"answer":1},
      {"prompt":"他先做什么？","translation":"What did he do first?","choices":["洗澡","看照片","做饭"],"answer":0}
    ]
  },
  {
    "id": "domain-study-01",
    "title": "期末考试前",
    "translation": "Before the final exam",
    "lines": [
      ["期末考试快到了，王磊每天晚上都复习到十点。","qī mò kǎo shì kuài dào le, wáng lěi měi tiān wǎn shang dōu fù xí dào shí diǎn","The final exam is coming soon; Wang Lei reviews until ten every evening."],
      ["他的同桌小周也陪他一起复习，还互相提问。","tā de tóng zhuō xiǎo zhōu yě péi tā yì qǐ fù xí, hái hù xiāng tí wèn","His deskmate Xiaozhou reviews with him and they quiz each other."],
      ["考试那天，两个人心里都很平静。","kǎo shì nà tiān, liǎng gè rén xīn lǐ dōu hěn píng jìng","On the exam day, both of them felt calm."]
    ],
    "questions": [
      {"prompt":"王磊每天复习到几点？","translation":"Until what time does Wang Lei review every night?","choices":["八点","十点","十二点"],"answer":1},
      {"prompt":"谁陪王磊复习？","translation":"Who reviews with Wang Lei?","choices":["他的哥哥","他的同桌","他的老师"],"answer":1}
    ]
  },
  {
    "id": "domain-study-02",
    "title": "在图书馆借书",
    "translation": "Borrowing books at the library",
    "lines": [
      ["陈静去图书馆借书，她借了两本小说和一本词典。","chén jìng qù tú shū guǎn jiè shū, tā jiè le liǎng běn xiǎo shuō hé yì běn cí diǎn","Chen Jing went to the library to borrow books; she borrowed two novels and a dictionary."],
      ["管理员说：书要两周以后才可以还。","guǎn lǐ yuán shuō: shū yào liǎng zhōu yǐ hòu cái kě yǐ huán","The librarian said the books must be returned after two weeks."],
      ["陈静把书放进书包，坐公交车回家了。","chén jìng bǎ shū fàng jìn shū bāo, zuò gōng jiāo chē huí jiā le","Chen Jing put the books in her bag and took the bus home."]
    ],
    "questions": [
      {"prompt":"陈静借了几本书？","translation":"How many books did Chen Jing borrow?","choices":["一本","两本","三本"],"answer":2},
      {"prompt":"书什么时候还？","translation":"When must the books be returned?","choices":["两周以后","三天以后","下个星期"],"answer":0}
    ]
  },
  {
    "id": "domain-study-03",
    "title": "放学做作业",
    "translation": "Homework after school",
    "lines": [
      ["吴桐放学回家，先做作业再玩。","wú tóng fàng xué huí jiā, xiān zuò zuò yè zài wán","After school Wu Tong did homework first, then played."],
      ["她做了数学题，又写了语文的字词。","tā zuò le shù xué tí, yòu xiě le yǔ wén de zì cí","She did maths problems and wrote Chinese words."],
      ["作业写完以后，她才打开电视看动画片。","zuò yè xiě wán yǐ hòu, tā cái dǎ kāi diàn shì kàn dòng huà piàn","Only after finishing homework did she turn on the TV for cartoons."]
    ],
    "questions": [
      {"prompt":"吴桐回家先做什么？","translation":"What did Wu Tong do first at home?","choices":["看电视","做作业","吃饭"],"answer":1},
      {"prompt":"她做了哪两样作业？","translation":"Which two homework did she do?","choices":["数学和语文","英语和体育","音乐和美术"],"answer":0}
    ]
  },
  {
    "id": "domain-study-04",
    "title": "认真记笔记",
    "translation": "Taking notes carefully",
    "lines": [
      ["上课的时候，陈静认真记笔记。","shàng kè de shí hou, chén jìng rèn zhēn jì bǐ jì","During class Chen Jing took notes carefully."],
      ["老师写在黑板上的重点，她都记在本子上。","lǎo shī xiě zài hēi bǎn shang de zhòng diǎn, tā dōu jì zài běn zi shang","She wrote in her notebook everything the teacher highlighted on the board."],
      ["回到家以后，她又把笔记看了一遍。","huí dào jiā yǐ hòu, tā yòu bǎ bǐ jì kàn le yí biàn","Back home, she read the notes once more."]
    ],
    "questions": [
      {"prompt":"陈静把重点记在哪里？","translation":"Where did Chen Jing note the key points?","choices":["黑板上","手机里","本子上"],"answer":2},
      {"prompt":"回家以后她做什么？","translation":"After getting home, what did she do?","choices":["看笔记","做饭","睡觉"],"answer":0}
    ]
  },
  {
    "id": "domain-study-05",
    "title": "小组做报告",
    "translation": "A group report",
    "lines": [
      ["他们小组要做一个报告，大家一起商量。","tā men xiǎo zǔ yào zuò yí gè bào gào, dà jiā yì qǐ shāng liang","Their group had to make a report and discussed it together."],
      ["有人写提纲，有人找资料，分工很清楚。","yǒu rén xiě tí gāng, yǒu rén zhǎo zī liào, fēn gōng hěn qīng chu","Some wrote the outline and some found materials; the division of work was clear."],
      ["虽然时间有点儿紧，但是大家按时交了报告。","suī rán shí jiān yǒu diǎn ér jǐn, dàn shì dà jiā àn shí jiāo le bào gào","Although time was tight, everyone handed in the report on time."]
    ],
    "questions": [
      {"prompt":"大家怎么分工？","translation":"How did they divide the work?","choices":["有人写提纲有人找资料","一个人做","老师做"],"answer":0},
      {"prompt":"报告交得怎么样？","translation":"How was the report handed in?","choices":["迟了","按时交了","没交"],"answer":1}
    ]
  },
  {
    "id": "domain-study-06",
    "title": "图书馆复习",
    "translation": "Reviewing at the library",
    "lines": [
      ["期末考试快到了，刘洋每天去图书馆复习。","qī mò kǎo shì kuài dào le, liú yáng měi tiān qù tú shū guǎn fù xí","With finals near, Liu Yang went to the library to review every day."],
      ["因为白天有课，他晚上复习到九点才回家。","yīn wèi bái tiān yǒu kè, tā wǎn shang fù xí dào jiǔ diǎn cái huí jiā","Because he had classes by day, he reviewed until nine at night."],
      ["虽然内容很多，但是他一点儿也不着急。","suī rán nèi róng hěn duō, dàn shì tā yì diǎn ér yě bù zhāo jí","Although there was a lot to cover, he was not anxious at all."]
    ],
    "questions": [
      {"prompt":"刘洋在哪里复习？","translation":"Where did Liu Yang review?","choices":["图书馆","家里","教室"],"answer":0},
      {"prompt":"他复习到几点回家？","translation":"Until what time did he study before going home?","choices":["七点","十一点","九点"],"answer":2}
    ]
  },
  {
    "id": "domain-study-07",
    "title": "每天听录音",
    "translation": "Listening every day",
    "lines": [
      ["赵强每天听十五分钟英语录音。","zhào qiáng měi tiān tīng shí wǔ fēn zhōng yīng yǔ lù yīn","Zhao Qiang listened to English recordings for fifteen minutes every day."],
      ["开始的时候他听不懂，后来听得越来越清楚。","kāi shǐ de shí hou tā tīng bú dǒng, hòu lái tīng de yuè lái yuè qīng chu","At first he could not understand, later he understood more and more clearly."],
      ["他一边走路一边听，时间过得很快。","tā yì biān zǒu lù yì biān tīng, shí jiān guò de hěn kuài","He listened while walking, and time passed quickly."]
    ],
    "questions": [
      {"prompt":"赵强每天听多久？","translation":"How long did Zhao Qiang listen every day?","choices":["十五分钟","五分钟","一个小时"],"answer":0},
      {"prompt":"他什么时候听录音？","translation":"When did he listen to the recordings?","choices":["上课时","一边走一边听","吃饭时"],"answer":1}
    ]
  },
  {
    "id": "domain-study-08",
    "title": "学习计划",
    "translation": "A study plan",
    "lines": [
      ["王敏给自己定了一个学习计划。","wáng mǐn gěi zì jǐ dìng le yí gè xué xí jì huà","Wang Min made herself a study plan."],
      ["她每天背十个生词，周末还写一篇短文。","tā měi tiān bèi shí gè shēng cí, zhōu mò hái xiě yì piān duǎn wén","Every day she memorised ten new words and wrote a short passage at weekends."],
      ["坚持三个月以后，她不但会说很多话，而且写字也进步了。","jiān chí sān gè yuè yǐ hòu, tā bú dàn huì shuō hěn duō huà, ér qiě xiě zì yě jìn bù le","After three months she could not only say a lot but had also improved her writing."]
    ],
    "questions": [
      {"prompt":"王敏的计划是什么？","translation":"What was Wang Min's plan?","choices":["每天背十个生词","每周旅游","每天看电视"],"answer":0},
      {"prompt":"坚持三个月以后怎么样？","translation":"After three months, how was it?","choices":["什么都没变","不想学了","会说很多话而且写字进步了"],"answer":2}
    ]
  },
  {
    "id": "domain-work-01",
    "title": "第一次开会",
    "translation": "The first meeting",
    "lines": [
      ["新员工赵强第一次参加部门会议，心里有点紧张。","xīn yuán gōng zhào qiáng dì yī cì cān jiā bù mén huì yì, xīn lǐ yǒu diǎn jǐn zhāng","New employee Zhao Qiang attended a department meeting for the first time and felt a little nervous."],
      ["经理让他介绍自己的工作，他深吸一口气，慢慢地说完。","jīng lǐ ràng tā jiè shào zì jǐ de gōng zuò, tā shēn xī yì kǒu qì, màn man de shuō wán","The manager asked him to introduce his work; he took a deep breath and slowly finished."],
      ["会后，经理拍拍他的肩膀说：讲得不错。","huì hòu, jīng lǐ pāi pai tā de jiān bǎng shuō: jiǎng de bú cuò","After the meeting the manager patted his shoulder and said: Well presented."]
    ],
    "questions": [
      {"prompt":"赵强为什么紧张？","translation":"Why was Zhao Qiang nervous?","choices":["第一次开会","迟到了","忘了带材料"],"answer":0},
      {"prompt":"经理对他的介绍怎么评价？","translation":"How did the manager rate his introduction?","choices":["讲得不错","讲得太快了","需要重讲"],"answer":0}
    ]
  },
  {
    "id": "domain-work-02",
    "title": "加班还是回家",
    "translation": "Staying late or going home",
    "lines": [
      ["今天的报表还没做完，刘洋决定留下加班。","jīn tiān de bào biǎo hái méi zuò wán, liú yáng jué dìng liú xià jiā bān","Today’s report was not finished, so Liu Yang decided to stay and work late."],
      ["同事们都走了，办公室里只剩下他一个人。","tóng shì men dōu zǒu le, bàn gōng shì lǐ zhǐ shèng xià tā yí gè rén","His colleagues had all left; only he remained in the office."],
      ["九点左右，他把报表发给了经理，然后回家了。","jiǔ diǎn zuǒ yòu, tā bǎ bào biǎo fā gěi le jīng lǐ, rán hòu huí jiā le","At about nine he sent the report to the manager, then went home."]
    ],
    "questions": [
      {"prompt":"刘洋为什么加班？","translation":"Why did Liu Yang work late?","choices":["报表没做完","要开会","等同事"],"answer":0},
      {"prompt":"他几点把报表发给经理？","translation":"At about what time did he send the report?","choices":["七点","九点","十一点"],"answer":1}
    ]
  },
  {
    "id": "domain-work-03",
    "title": "回复邮件",
    "translation": "Replying to email",
    "lines": [
      ["上班以后，刘洋先打开邮箱看邮件。","shàng bān yǐ hòu, liú yáng xiān dǎ kāi yóu xiāng kàn yóu jiàn","After work started, Liu Yang opened her mailbox first."],
      ["她回了经理的邮件，又确认明天开会的时间。","tā huí le jīng lǐ de yóu jiàn, yòu què rèn míng tiān kāi huì de shí jiān","She replied to the manager and confirmed tomorrow's meeting time."],
      ["工作都处理完以后，她接了一杯水休息。","gōng zuò dōu chǔ lǐ wán yǐ hòu, tā jiē le yì bēi shuǐ xiū xi","After dealing with everything, she got a cup of water to rest."]
    ],
    "questions": [
      {"prompt":"刘洋上班后先做什么？","translation":"After work started, what did Liu Yang do first?","choices":["看邮件","喝水","开会"],"answer":0},
      {"prompt":"她确认了什么时间？","translation":"What time did she confirm?","choices":["午饭时间","明天的会议时间","下班时间"],"answer":1}
    ]
  },
  {
    "id": "domain-work-04",
    "title": "准备会议材料",
    "translation": "Preparing meeting materials",
    "lines": [
      ["明天部门要开会，老周今天准备材料。","míng tiān bù mén yào kāi huì, lǎo zhōu jīn tiān zhǔn bèi cái liào","The department meets tomorrow; Old Zhou prepared materials today."],
      ["他先打印文件，又把数据写在白板上。","tā xiān dǎ yìn wén jiàn, yòu bǎ shù jù xiě zài bái bǎn shang","He first printed documents, then wrote the data on the whiteboard."],
      ["都准备好了，他才收拾东西下班回家。","dōu zhǔn bèi hǎo le, tā cái shōu shi dōng xi xià bān huí jiā","With everything ready, he packed up and went home."]
    ],
    "questions": [
      {"prompt":"老周为什么准备材料？","translation":"Why did Old Zhou prepare materials?","choices":["明天开会","要出差","客人来"],"answer":0},
      {"prompt":"他把数据写在哪里？","translation":"Where did he write the data?","choices":["文件上","白板上","墙上"],"answer":1}
    ]
  },
  {
    "id": "domain-work-05",
    "title": "出差三个城市",
    "translation": "A trip to three cities",
    "lines": [
      ["这次出差要去三个城市，赵强提前做了准备。","zhè cì chū chāi yào qù sān gè chéng shì, zhào qiáng tí qián zuò le zhǔn bèi","This business trip covered three cities; Zhao Qiang prepared in advance."],
      ["他订好了酒店和火车票，虽然行程很忙。","tā dìng hǎo le jiǔ diàn hé huǒ chē piào, suī rán xíng chéng hěn máng","He booked hotels and train tickets, although the itinerary was busy."],
      ["客户都很好，所以工作做得非常顺利。","kè hù dōu hěn hǎo, suǒ yǐ gōng zuò zuò de fēi cháng shùn lì","The clients were all nice, so the work went very smoothly."]
    ],
    "questions": [
      {"prompt":"赵强提前订了什么？","translation":"What did Zhao Qiang book in advance?","choices":["酒店和火车票","餐厅","飞机"],"answer":0},
      {"prompt":"工作为什么顺利？","translation":"Why did the work go smoothly?","choices":["行程很忙","天气不好","客户很好"],"answer":2}
    ]
  },
  {
    "id": "domain-work-06",
    "title": "领办公用品",
    "translation": "Collecting office supplies",
    "lines": [
      ["办公室的打印纸快用完了。","bàn gōng shì de dǎ yìn zhǐ kuài yòng wán le","The office printer paper was almost used up."],
      ["陈静去仓库拿了新纸，又领了几支新笔。","chén jìng qù cāng kù ná le xīn zhǐ, yòu lǐng le jǐ zhī xīn bǐ","Chen Jing fetched new paper from the store-room and collected some new pens."],
      ["她把用品分给大家以后，才坐回座位工作。","tā bǎ yòng pǐn fēn gěi dà jiā yǐ hòu, cái zuò huí zuò wèi gōng zuò","After distributing the supplies, she sat back down to work."]
    ],
    "questions": [
      {"prompt":"办公室缺什么？","translation":"What was the office short of?","choices":["电脑","打印纸","桌子"],"answer":1},
      {"prompt":"陈静把用品分给了谁？","translation":"To whom did Chen Jing give the supplies?","choices":["大家","经理","客人"],"answer":0}
    ]
  },
  {
    "id": "domain-work-07",
    "title": "新同事第一天",
    "translation": "A new colleague's first day",
    "lines": [
      ["今天是新同事第一天上班。","jīn tiān shì xīn tóng shì dì yī tiān shàng bān","Today was the new colleague's first day at work."],
      ["经理带她认识同事，又带她看办公室。","jīng lǐ dài tā rèn shi tóng shì, yòu dài tā kàn bàn gōng shì","The manager introduced her to colleagues and showed her the office."],
      ["她一边学一边记，现在已经比较熟悉工作了。","tā yì biān xué yì biān jì, xiàn zài yǐ jīng bǐ jiào shú xi gōng zuò le","She learned while taking notes and is now fairly familiar with the work."]
    ],
    "questions": [
      {"prompt":"新同事第一天，经理带她做什么？","translation":"On her first day, what did the manager show her?","choices":["认识同事看办公室","去吃饭","开会"],"answer":0},
      {"prompt":"她一边学习一边做什么？","translation":"While learning, what else did she do?","choices":["吃饭","睡觉","记笔记"],"answer":2}
    ]
  },
  {
    "id": "domain-work-08",
    "title": "项目改要求",
    "translation": "The project requirements change",
    "lines": [
      ["项目本来这个月完成，但是客户改了要求。","xiàng mù běn lái zhè gè yuè wán chéng, dàn shì kè hù gǎi le yào qiú","The project was due this month, but the client changed the requirements."],
      ["大家开会讨论以后，决定下个月再交。","dà jiā kāi huì tǎo lùn yǐ hòu, jué dìng xià gè yuè zài jiāo","After discussing, everyone decided to deliver next month."],
      ["因为大家一起想办法，所以进度没有落下太多。","yīn wèi dà jiā yì qǐ xiǎng bàn fǎ, suǒ yǐ jìn dù méi yǒu là xià tài duō","Because everyone worked on solutions together, progress fell behind little."]
    ],
    "questions": [
      {"prompt":"客户做了什么？","translation":"What did the client do?","choices":["改了要求","提前付款","取消项目"],"answer":0},
      {"prompt":"项目改到什么时候交？","translation":"Delivery was moved to when?","choices":["这个月","下个月","明年"],"answer":1}
    ]
  },
  {
    "id": "domain-services-01",
    "title": "修理手机",
    "translation": "Repairing a phone",
    "lines": [
      ["周明的手机屏幕摔坏了，他去手机店修理。","zhōu míng de shǒu jī píng mù shuāi huài le, tā qù shǒu jī diàn xiū lǐ","Zhou Ming’s phone screen was broken in a fall, so he went to a phone shop to have it repaired."],
      ["师傅说换一块新屏幕要两百块，下午四点来取。","shī fu shuō huàn yí kuài xīn píng mù yào liǎng bǎi kuài, xià wǔ sì diǎn lái qǔ","The technician said a new screen would cost two hundred yuan and to collect it at four."],
      ["下午四点，周明拿到了修好的手机，就像新的一样。","xià wǔ sì diǎn, zhōu míng ná dào le xiū hǎo de shǒu jī, jiù xiàng xīn de yí yàng","At four Zhou Ming got his repaired phone back, good as new."]
    ],
    "questions": [
      {"prompt":"周明的手机哪里坏了？","translation":"What was broken on Zhou Ming’s phone?","choices":["电池","屏幕","充电口"],"answer":1},
      {"prompt":"修手机要花多少钱？","translation":"How much does the repair cost?","choices":["一百块","两百块","三百块"],"answer":1}
    ]
  },
  {
    "id": "domain-services-02",
    "title": "去取快递",
    "translation": "Collecting a parcel",
    "lines": [
      ["林雪收到短信，说她的快递到了小区门口。","lín xuě shōu dào duǎn xìn, shuō tā de kuài dì dào le xiǎo qū mén kǒu","Lin Xue received a text saying her parcel had arrived at the neighbourhood gate."],
      ["她带着身份证去快递点，找到了自己的包裹。","tā dài zhe shēn fèn zhèng qù kuài dì diǎn, zhǎo dào le zì jǐ de bāo guǒ","She took her ID card to the parcel point and found her package."],
      ["回家打开一看，里面是她买的新鞋子。","huí jiā dǎ kāi yí kàn, lǐ miàn shì tā mǎi de xīn xié zi","At home she opened it and saw the new shoes she had bought."]
    ],
    "questions": [
      {"prompt":"林雪去哪里取快递？","translation":"Where did Lin Xue collect the parcel?","choices":["小区门口","公司前台","邮局"],"answer":0},
      {"prompt":"包裹里面是什么？","translation":"What was inside the parcel?","choices":["一本书","新鞋子","一件外套"],"answer":1}
    ]
  },
  {
    "id": "domain-services-03",
    "title": "订火锅位",
    "translation": "Booking a hotpot table",
    "lines": [
      ["周末想去吃火锅，孙鹏提前打电话订位。","zhōu mò xiǎng qù chī huǒ guō, sūn péng tí qián dǎ diàn huà dìng wèi","Wanting hotpot at the weekend, Sun Peng phoned ahead to book."],
      ["他订了六点半的桌，还问停车场在哪儿。","tā dìng le liù diǎn bàn de zhuō, hái wèn tíng chē chǎng zài nǎ ér","He booked a table for six thirty and asked where the car park was."],
      ["服务员说：订好了，到时候直接来就行。","fú wù yuán shuō: dìng hǎo le, dào shí hou zhí jiē lái jiù xíng","The waiter said it was booked and to just come at the time."]
    ],
    "questions": [
      {"prompt":"孙鹏订了什么？","translation":"What did Sun Peng book?","choices":["火锅的桌位","火车票","酒店房间"],"answer":0},
      {"prompt":"他订的是几点？","translation":"What time did he book?","choices":["五点半","六点半","七点半"],"answer":1}
    ]
  },
  {
    "id": "domain-services-04",
    "title": "修理眼镜",
    "translation": "Repairing glasses",
    "lines": [
      ["高翔的眼镜坏了，他去眼镜店修理。","gāo xiáng de yǎn jìng huài le, tā qù yǎn jìng diàn xiū lǐ","Gao Xiang's glasses broke, so he went to an optician to repair them."],
      ["师傅检查了一下，说镜片要换新的。","shī fu jiǎn chá le yí xià, shuō jìng piàn yào huàn xīn de","The technician checked and said the lens needed replacing."],
      ["换好以后，他戴上感觉非常清楚。","huàn hǎo yǐ hòu, tā dài shàng gǎn jué fēi cháng qīng chu","After replacement, wearing them felt very clear."]
    ],
    "questions": [
      {"prompt":"高翔的眼镜哪里坏了？","translation":"What was broken on Gao Xiang's glasses?","choices":["镜腿","眼镜盒","镜片"],"answer":2},
      {"prompt":"换好以后感觉怎么样？","translation":"How did it feel after replacement?","choices":["很清楚","有点儿晕","看不见"],"answer":0}
    ]
  },
  {
    "id": "domain-services-05",
    "title": "银行办新卡",
    "translation": "Getting a new bank card",
    "lines": [
      ["吴桐去银行办一张新卡。","wú tóng qù yín háng bàn yì zhāng xīn kǎ","Wu Tong went to the bank to get a new card."],
      ["她带了身份证，提前填好了表格。","tā dài le shēn fèn zhèng, tí qián tián hǎo le biǎo gé","She brought her ID card and had filled in the form beforehand."],
      ["虽然排队的人很多，但是她办得很快。","suī rán pái duì de rén hěn duō, dàn shì tā bàn de hěn kuài","Although many people queued, she finished quickly."]
    ],
    "questions": [
      {"prompt":"吴桐去银行办什么？","translation":"What did Wu Tong go to the bank for?","choices":["新卡","取钱","转账"],"answer":0},
      {"prompt":"她为什么办得快？","translation":"Why did she finish quickly?","choices":["人少","提前填好表格","经理帮忙"],"answer":1}
    ]
  },
  {
    "id": "domain-services-06",
    "title": "改签航班",
    "translation": "Rebooking a flight",
    "lines": [
      ["因为天气不好，原来的航班取消了。","yīn wèi tiān qì bù hǎo, yuán lái de háng bān qǔ xiāo le","Because of bad weather, the original flight was cancelled."],
      ["李华去柜台改签，她选了明天上午的航班。","lǐ huá qù guì tái gǎi qiān, tā xuǎn le míng tiān shàng wǔ de háng bān","Lihua went to the counter to rebook and chose tomorrow morning's flight."],
      ["工作人员说：改签不用补钱。","gōng zuò rén yuán shuō: gǎi qiān bú yòng bǔ qián","Staff said no extra payment was needed for rebooking."]
    ],
    "questions": [
      {"prompt":"航班为什么取消？","translation":"Why was the flight cancelled?","choices":["天气不好","飞机坏了","没人坐"],"answer":0},
      {"prompt":"李华改到什么时候？","translation":"Lihua rebooked to when?","choices":["今天晚上","明天上午","后天"],"answer":1}
    ]
  },
  {
    "id": "domain-services-07",
    "title": "修理空调",
    "translation": "Repairing the air-conditioner",
    "lines": [
      ["家里的空调不制冷了，郑老师叫师傅来修。","jiā lǐ de kōng tiáo bù zhì lěng le, zhèng lǎo shī jiào shī fu lái xiū","The home air-conditioner stopped cooling, so Teacher Zheng called a technician."],
      ["师傅检查以后说：是缺了一点儿制冷剂。","shī fu jiǎn chá yǐ hòu shuō: shì quē le yì diǎn ér zhì lěng jì","After checking, the technician said it lacked refrigerant."],
      ["加好以后，房间慢慢凉快起来了。","jiā hǎo yǐ hòu, fáng jiān màn man liáng kuai qǐ lái le","After refilling, the room gradually cooled down."]
    ],
    "questions": [
      {"prompt":"空调出了什么问题？","translation":"What was wrong with the air-conditioner?","choices":["不制冷","太吵了","漏水"],"answer":0},
      {"prompt":"师傅怎么修的？","translation":"How did the technician fix it?","choices":["换了机器","加了制冷剂","修了电路"],"answer":1}
    ]
  },
  {
    "id": "domain-services-08",
    "title": "预约体检",
    "translation": "Booking a check-up",
    "lines": [
      ["妈妈预约了下周的体检。","mā ma yù yuē le xià zhōu de tǐ jiǎn","Mum booked a check-up for next week."],
      ["她不但要查血压，还要验血。","tā bú dàn yào chá xuè yā, hái yào yàn xuè","She needed not only a blood-pressure check but also a blood test."],
      ["因为早上要空腹，她前一天晚上就早早吃了饭。","yīn wèi zǎo shang yào kōng fù, tā qián yì tiān wǎn shang jiù zǎo zǎo chī le fàn","Because she had to fast in the morning, she ate early the night before."]
    ],
    "questions": [
      {"prompt":"妈妈预约了什么？","translation":"What did mum book?","choices":["体检","看牙","手术"],"answer":0},
      {"prompt":"她为什么前一天早早吃饭？","translation":"Why did she eat early the night before?","choices":["怕没时间","餐厅关门","要空腹"],"answer":2}
    ]
  },
  {
    "id": "domain-wellbeing-01",
    "title": "每天跑步",
    "translation": "Running every day",
    "lines": [
      ["孙鹏每天早上六点起床，沿着河边跑半小时。","sūn péng měi tiān zǎo shang liù diǎn qǐ chuáng, yán zhe hé biān pǎo bàn xiǎo shí","Sun Peng gets up at six every morning and runs for half an hour along the river."],
      ["跑完以后，他洗了个澡，吃早饭去上班。","pǎo wán yǐ hòu, tā xǐ le gè zǎo, chī zǎo fàn qù shàng bān","After running he showered, ate breakfast, and went to work."],
      ["坚持了一个月，他感觉精神比以前好多了。","jiān chí le yí gè yuè, tā gǎn jué jīng shen bǐ yǐ qián hǎo duō le","After a month of keeping it up, he felt much more energetic than before."]
    ],
    "questions": [
      {"prompt":"孙鹏每天早上跑多长时间？","translation":"How long does Sun Peng run every morning?","choices":["十分钟","半小时","一个小时"],"answer":1},
      {"prompt":"跑步一个月以后有什么变化？","translation":"What changed after a month of running?","choices":["精神好多了","跑得更快了","瘦了很多"],"answer":0}
    ]
  },
  {
    "id": "domain-wellbeing-02",
    "title": "早睡早起",
    "translation": "To bed early, up early",
    "lines": [
      ["吴桐以前总熬夜，最近她决定每天十一点睡觉。","wú tóng yǐ qián zǒng áo yè, zuì jìn tā jué dìng měi tiān shí yì diǎn shuì jiào","Wu Tong used to stay up late; recently she decided to sleep at eleven every day."],
      ["一星期以后，她早上醒来不觉得累了。","yì xīng qī yǐ hòu, tā zǎo shang xǐng lái bù jué de lèi le","After a week, she no longer felt tired when she woke in the morning."],
      ["她发现上课也能更集中注意力了。","tā fā xiàn shàng kè yě néng gèng jí zhōng zhù yì lì le","She found she could concentrate better in class too."]
    ],
    "questions": [
      {"prompt":"吴桐以前有什么习惯？","translation":"What habit did Wu Tong have before?","choices":["熬夜","早睡","跑步"],"answer":0},
      {"prompt":"早睡以后有什么好处？","translation":"What is the benefit of sleeping early?","choices":["上课更集中","跑得更快","吃得更多"],"answer":0}
    ]
  },
  {
    "id": "domain-wellbeing-03",
    "title": "晚饭后散步",
    "translation": "A walk after dinner",
    "lines": [
      ["晚饭以后，老周去小区里散步。","wǎn fàn yǐ hòu, lǎo zhōu qù xiǎo qū lǐ sàn bù","After dinner, Old Zhou went for a walk in the neighbourhood."],
      ["他走得很慢，一边走一边看花。","tā zǒu de hěn màn, yì biān zǒu yì biān kàn huā","He walked slowly, looking at the flowers as he went."],
      ["他已经走累了，才慢悠悠地回家洗澡休息。","tā yǐ jīng zǒu lèi le, cái màn yōu yōu de huí jiā xǐ zǎo xiū xi","Already tired from walking, he went home slowly to bathe and rest."]
    ],
    "questions": [
      {"prompt":"老周晚饭后去哪里？","translation":"Where did Old Zhou go after dinner?","choices":["小区里散步","公园跑步","超市"],"answer":0},
      {"prompt":"他走了多长时间？","translation":"How long did he walk?","choices":["一个小时","十分钟","半个小时"],"answer":2}
    ]
  },
  {
    "id": "domain-wellbeing-04",
    "title": "少喝可乐",
    "translation": "Drinking less cola",
    "lines": [
      ["孙鹏以前爱喝可乐，现在改喝白开水。","sūn péng yǐ qián ài hē kě lè, xiàn zài gǎi hē bái kāi shuǐ","Sun Peng used to love cola but now drinks plain water instead."],
      ["虽然刚开始不习惯，但是他还是坚持下来了。","suī rán gāng kāi shǐ bù xí guàn, dàn shì tā hái shi jiān chí xià lái le","Although it felt odd at first, he kept it up."],
      ["坚持一个月以后，他感觉精神好多了。","jiān chí yí gè yuè yǐ hòu, tā gǎn jué jīng shen hǎo duō le","After a month he felt much more energetic."]
    ],
    "questions": [
      {"prompt":"孙鹏现在喝什么？","translation":"What does Sun Peng drink now?","choices":["可乐","白开水","果汁"],"answer":1},
      {"prompt":"坚持一个月后怎么样？","translation":"After a month, how was it?","choices":["精神好多了","更累了","不想喝水"],"answer":0}
    ]
  },
  {
    "id": "domain-wellbeing-05",
    "title": "早上做操",
    "translation": "Morning exercises",
    "lines": [
      ["因为冬天冷，吴桐早上起床先做操。","yīn wèi dōng tiān lěng, wú tóng zǎo shang qǐ chuáng xiān zuò cāo","Because winter was cold, Wu Tong exercised first after getting up."],
      ["她先活动脖子，再伸手臂，又踢踢腿。","tā xiān huó dòng bó zi, zài shēn shǒu bì, yòu tī tī tuǐ","She first moved her neck, stretched her arms, then kicked her legs."],
      ["做完操以后，她感觉身上暖暖的。","zuò wán cāo yǐ hòu, tā gǎn jué shēn shang nuǎn nuǎn de","After exercising, she felt warm all over."]
    ],
    "questions": [
      {"prompt":"吴桐早上先做什么？","translation":"What did Wu Tong do first in the morning?","choices":["吃早饭","做操","看手机"],"answer":1},
      {"prompt":"做完操以后感觉怎么样？","translation":"How did she feel after exercising?","choices":["身上暖暖的","很困","肚子饿"],"answer":0}
    ]
  },
  {
    "id": "domain-wellbeing-06",
    "title": "早睡的建议",
    "translation": "Advice to sleep early",
    "lines": [
      ["最近工作忙，张伟总是睡得很晚。","zuì jìn gōng zuò máng, zhāng wěi zǒng shi shuì de hěn wǎn","Recently busy at work, Zhang Wei always slept very late."],
      ["虽然他很累，但是早上还是起不来。","suī rán tā hěn lèi, dàn shì zǎo shang hái shi qǐ bù lái","Although he was tired, he still could not get up in the morning."],
      ["经理对他说：你要早点儿睡，身体才能好。","jīng lǐ duì tā shuō: nǐ yào zǎo diǎn ér shuì, shēn tǐ cái néng hǎo","His manager told him to sleep earlier so his body could recover."]
    ],
    "questions": [
      {"prompt":"张伟最近怎么样？","translation":"How was Zhang Wei recently?","choices":["睡得很晚","睡得早","不用上班"],"answer":0},
      {"prompt":"经理建议他做什么？","translation":"What did the manager advise him to do?","choices":["多喝水","早点儿睡","多运动"],"answer":1}
    ]
  },
  {
    "id": "domain-wellbeing-07",
    "title": "周末爬山",
    "translation": "Climbing at the weekend",
    "lines": [
      ["周末他们去爬山，山路很长。","zhōu mò tā men qù pá shān, shān lù hěn cháng","At the weekend they went hiking; the mountain path was long."],
      ["大家一边爬山一边聊天，不觉得累。","dà jiā yì biān pá shān yì biān liáo tiān, bù jué de lèi","Everyone chatted while climbing and did not feel tired."],
      ["到了山顶以后，他们坐下来喝水看风景。","dào le shān dǐng yǐ hòu, tā men zuò xià lái hē shuǐ kàn fēng jǐng","Reaching the top, they sat down to drink water and enjoy the view."]
    ],
    "questions": [
      {"prompt":"他们周末去做什么？","translation":"What did they do at the weekend?","choices":["爬山","游泳","看电影"],"answer":0},
      {"prompt":"到山顶以后做什么？","translation":"After reaching the top, what did they do?","choices":["睡觉","做饭","喝水看风景"],"answer":2}
    ]
  },
  {
    "id": "domain-wellbeing-08",
    "title": "锻炼两个月",
    "translation": "Two months of exercise",
    "lines": [
      ["经过两个月锻炼，王磊的身体越来越好。","jīng guò liǎng gè yuè duàn liàn, wáng lěi de shēn tǐ yuè lái yuè hǎo","After two months of exercise, Wang Lei's health kept improving."],
      ["因为他每天早睡早起，所以上课也不困了。","yīn wèi tā měi tiān zǎo shuì zǎo qǐ, suǒ yǐ shàng kè yě bú kùn le","Because he slept early and rose early, he was no longer sleepy in class."],
      ["虽然训练很辛苦，但是他还会继续坚持。","suī rán xùn liàn hěn xīn kǔ, dàn shì tā hái huì jì xù jiān chí","Although training was hard, he would keep persisting."]
    ],
    "questions": [
      {"prompt":"锻炼两个月以后怎么样？","translation":"After two months of exercise, how was it?","choices":["身体越来越好","更累了","生病了"],"answer":0},
      {"prompt":"他还会继续吗？","translation":"Will he continue?","choices":["不会","还会坚持","不知道"],"answer":1}
    ]
  },
  {
    "id": "domain-people-01",
    "title": "认识新邻居",
    "translation": "Meeting a new neighbour",
    "lines": [
      ["对门搬来了一户新邻居，是郑老师和他的女儿。","duì mén bān lái le yí hù xīn lín jū, shì zhèng lǎo shī hé tā de nǚ ér","A new neighbour moved in opposite: Teacher Zheng and his daughter."],
      ["星期天，郑老师送来一盘自己做的点心。","xīng qī tiān, zhèng lǎo shī sòng lái yì pán zì jǐ zuò de diǎn xin","On Sunday Teacher Zheng brought over a plate of pastries he had made himself."],
      ["大家坐在楼下的长椅聊天，很快就熟了。","dà jiā zuò zài lóu xià de cháng yǐ liáo tiān, hěn kuài jiù shú le","Everyone sat on the bench downstairs chatting and soon became familiar."]
    ],
    "questions": [
      {"prompt":"新邻居带了什么来？","translation":"What did the new neighbour bring?","choices":["一盘点心","一瓶酒","一本书"],"answer":0},
      {"prompt":"大家在哪里聊天？","translation":"Where did everyone chat?","choices":["楼下的长椅","餐馆里","公园里"],"answer":0}
    ]
  },
  {
    "id": "domain-people-02",
    "title": "帮朋友搬家",
    "translation": "Helping a friend move house",
    "lines": [
      ["何欢这个周末搬家，高翔和王敏来帮忙。","hé huān zhè ge zhōu mò bān jiā, gāo xiáng hé wáng mǐn lái bāng máng","He Huan moves house this weekend; Gao Xiang and Wang Min came to help."],
      ["他们把桌子、椅子和几箱书搬上了车。","tā men bǎ zhuō zi, yǐ zi hé jǐ xiāng shū bān shàng le chē","They carried the table, chairs and several boxes of books onto the vehicle."],
      ["搬完以后，大家一起去吃了面条。","bān wán yǐ hòu, dà jiā yì qǐ qù chī le miàn tiáo","After moving everything, they all went to eat noodles together."]
    ],
    "questions": [
      {"prompt":"谁搬家？","translation":"Who is moving house?","choices":["高翔","何欢","王敏"],"answer":1},
      {"prompt":"搬完以后大家做什么？","translation":"What did everyone do after moving?","choices":["去看电影","去吃面条","去散步"],"answer":1}
    ]
  },
  {
    "id": "domain-people-03",
    "title": "帮同学拿课本",
    "translation": "Fetching a classmate's textbook",
    "lines": [
      ["小周的课本忘在教室了。","xiǎo zhōu de kè běn wàng zài jiào shì le","Xiaozhou's textbook was left in the classroom."],
      ["陈静跑到教室拿了书，又跑着送回去。","chén jìng pǎo dào jiào shì ná le shū, yòu pǎo zhe sòng huí qù","Chen Jing ran to the classroom to get the book and ran back to deliver it."],
      ["小周接到书，高兴地说：谢谢你。","xiǎo zhōu jiē dào shū, gāo xìng de shuō: xiè xie nǐ","Xiaozhou received the book and happily said thank you."]
    ],
    "questions": [
      {"prompt":"课本忘在哪里了？","translation":"Where was the textbook left?","choices":["教室","家里","图书馆"],"answer":0},
      {"prompt":"谁帮小周拿书？","translation":"Who helped Xiaozhou get the book?","choices":["王敏","陈静","老师"],"answer":1}
    ]
  },
  {
    "id": "domain-people-04",
    "title": "请假条看病",
    "translation": "A leave note and a doctor visit",
    "lines": [
      ["赵强发烧了，妈妈给他写了请假条。","zhào qiáng fā shāo le, mā ma gěi tā xiě le qǐng jià tiáo","Zhao Qiang had a fever, so his mother wrote him a leave note."],
      ["他把请假条交给老师，老师说：好好休息。","tā bǎ qǐng jià tiáo jiāo gěi lǎo shī, lǎo shī shuō: hǎo hǎo xiū xi","He gave the note to the teacher, who said to rest well."],
      ["下午妈妈带他去医院看了病。","xià wǔ mā ma dài tā qù yī yuàn kàn le bìng","In the afternoon his mother took him to hospital."]
    ],
    "questions": [
      {"prompt":"赵强为什么请假？","translation":"Why did Zhao Qiang take leave?","choices":["发烧了","去旅游","帮妈妈"],"answer":0},
      {"prompt":"谁带他去医院？","translation":"Who took him to hospital?","choices":["老师","妈妈","爸爸"],"answer":1}
    ]
  },
  {
    "id": "domain-people-05",
    "title": "帮邻居浇花",
    "translation": "Watering a neighbour's flowers",
    "lines": [
      ["楼上的邻居出差了，把钥匙给了老周。","lóu shang de lín jū chū chāi le, bǎ yào shi gěi le lǎo zhōu","The upstairs neighbour went on a trip and gave the key to Old Zhou."],
      ["他每天帮邻居浇花，还看看门口的信箱。","tā měi tiān bāng lín jū jiāo huā, hái kàn kan mén kǒu de xìn xiāng","Every day he watered the flowers and checked the mailbox by the door."],
      ["虽然有点儿麻烦，但是邻居回来后很高兴。","suī rán yǒu diǎn ér má fan, dàn shì lín jū huí lái hòu hěn gāo xìng","Although a bit of a bother, the neighbour was very pleased on returning."]
    ],
    "questions": [
      {"prompt":"老周每天帮邻居做什么？","translation":"What did Old Zhou do daily for the neighbour?","choices":["做饭","打扫","浇花"],"answer":2},
      {"prompt":"邻居回来后怎么样？","translation":"How was the neighbour on returning?","choices":["很高兴","很生气","没感觉"],"answer":0}
    ]
  },
  {
    "id": "domain-people-06",
    "title": "朋友生日蛋糕",
    "translation": "A birthday cake for a friend",
    "lines": [
      ["今天是高翔的生日，王敏给他做蛋糕。","jīn tiān shì gāo xiáng de shēng rì, wáng mǐn gěi tā zuò dàn gāo","Today was Gao Xiang's birthday; Wang Min made him a cake."],
      ["她一边做一边唱生日歌，蛋糕又香又好看。","tā yì biān zuò yì biān chàng shēng rì gē, dàn gāo yòu xiāng yòu hǎo kàn","She sang a birthday song while making it; the cake was fragrant and pretty."],
      ["虽然做得有点儿累，但是高翔非常感动。","suī rán zuò de yǒu diǎn ér lèi, dàn shì gāo xiáng fēi cháng gǎn dòng","Although she was a little tired, Gao Xiang was deeply moved."]
    ],
    "questions": [
      {"prompt":"谁给高翔做蛋糕？","translation":"Who made Gao Xiang a cake?","choices":["王敏","小周","妈妈"],"answer":0},
      {"prompt":"蛋糕怎么样？","translation":"How was the cake?","choices":["很难吃","又香又好看","太小了"],"answer":1}
    ]
  },
  {
    "id": "domain-people-07",
    "title": "同学聚会",
    "translation": "A class reunion",
    "lines": [
      ["毕业以后大家很久没见面了。","bì yè yǐ hòu dà jiā hěn jiǔ méi jiàn miàn le","After graduating everyone had not met for a long time."],
      ["上周六班长组织了一次聚会，大家都来了。","shàng zhōu liù bān zhǎng zǔ zhī le yí cì jù huì, dà jiā dōu lái le","Last Saturday the monitor organised a reunion and everyone came."],
      ["大家一边吃饭一边聊天，聊得越来越开心。","dà jiā yì biān chī fàn yì biān liáo tiān, liáo de yuè lái yuè kāi xīn","Everyone ate and chatted, growing happier and happier as they talked."]
    ],
    "questions": [
      {"prompt":"谁组织了聚会？","translation":"Who organised the reunion?","choices":["老师","班长","王敏"],"answer":1},
      {"prompt":"聚会上大家做什么？","translation":"What did everyone do at the reunion?","choices":["一边吃饭一边聊天","看电影","考试"],"answer":0}
    ]
  },
  {
    "id": "domain-people-08",
    "title": "帮助新同学",
    "translation": "Helping a new classmate",
    "lines": [
      ["新同学第一天来上学，不认识路。","xīn tóng xué dì yī tiān lái shàng xué, bù rèn shi lù","The new student came to school for the first day and did not know the way."],
      ["刘敏不但带她去教室，而且带她去食堂吃饭。","liú mǐn bú dàn dài tā qù jiào shì, ér qiě dài tā qù shí táng chī fàn","Liu Min not only took her to the classroom but also to the canteen for lunch."],
      ["因为刘敏很热心，新同学很快适应了学校生活。","yīn wèi liú mǐn hěn rè xīn, xīn tóng xué hěn kuài shì yìng le xué xiào shēng huó","Because Liu Min was warm-hearted, the new student soon adapted to school life."]
    ],
    "questions": [
      {"prompt":"新同学第一天怎么样？","translation":"How was the new student on the first day?","choices":["不认识路","迟到了","生病了"],"answer":0},
      {"prompt":"刘敏帮了什么忙？","translation":"How did Liu Min help?","choices":["给她钱","帮她做作业","带她去教室和食堂"],"answer":2}
    ]
  },
  {
    "id": "domain-community-01",
    "title": "小区的活动",
    "translation": "A neighbourhood activity",
    "lines": [
      ["这个星期六，小区在花园里举办跳舞活动。","zhè ge xīng qī liù, xiǎo qū zài huā yuán lǐ jǔ bàn tiào wǔ huó dòng","This Saturday the neighbourhood is holding a dancing activity in the garden."],
      ["很多老人都来参加，还有几个小朋友在旁边玩。","hěn duō lǎo rén dōu lái cān jiā, hái yǒu jǐ gè xiǎo péng you zài páng biān wán","Many older people joined in, and a few children played nearby."],
      ["活动结束的时候，每个人领到了一朵小礼物。","huó dòng jié shù de shí hou, měi gè rén lǐng dào le yì duǒ xiǎo lǐ wù","When the activity ended, everyone received a small gift."]
    ],
    "questions": [
      {"prompt":"活动在哪里举办？","translation":"Where was the activity held?","choices":["花园里","广场上","学校里"],"answer":0},
      {"prompt":"活动结束时每个人得到什么？","translation":"What did everyone receive at the end?","choices":["一本书","小礼物","一张票"],"answer":1}
    ]
  },
  {
    "id": "domain-community-02",
    "title": "垃圾分类",
    "translation": "Sorting the rubbish",
    "lines": [
      ["老周每天出门前，都把垃圾分好类再下楼。","lǎo zhōu měi tiān chū mén qián, dōu bǎ lā jī fēn hǎo lèi zài xià lóu","Before leaving home every day, Old Zhou sorts the rubbish before going downstairs."],
      ["剩菜剩饭放进厨余垃圾，纸箱放进可回收物。","shèng cài shèng fàn fàng jìn chú yú lā jī, zhǐ xiāng fàng jìn kě huí shōu wù","Leftover food goes into kitchen waste; cardboard boxes into recyclables."],
      ["他说：坚持下去，小区会变得更干净。","tā shuō: jiān chí xià qù, xiǎo qū huì biàn de gèng gān jìng","He says: If we keep it up, the neighbourhood will become cleaner."]
    ],
    "questions": [
      {"prompt":"剩菜剩饭放进哪种垃圾？","translation":"Where do leftover foods go?","choices":["可回收物","厨余垃圾","其他垃圾"],"answer":1},
      {"prompt":"老周为什么坚持分类？","translation":"Why does Old Zhou keep sorting?","choices":["怕被罚款","小区会更干净","别人都在做"],"answer":1}
    ]
  },
  {
    "id": "domain-community-03",
    "title": "图书交换活动",
    "translation": "A book-exchange activity",
    "lines": [
      ["小区这周六有图书交换活动。","xiǎo qū zhè zhōu liù yǒu tú shū jiāo huàn huó dòng","The neighbourhood had a book-exchange activity this Saturday."],
      ["大家把看完的书带来，放在花园的桌子上。","dà jiā bǎ kàn wán de shū dài lái, fàng zài huā yuán de zhuō zi shang","Everyone brought finished books and put them on garden tables."],
      ["你拿一本，我拿一本，大家都挑到了好书。","nǐ ná yì běn, wǒ ná yì běn, dà jiā dōu tiāo dào le hǎo shū","You took one and I took one; everyone picked a good book."]
    ],
    "questions": [
      {"prompt":"活动在哪里？","translation":"Where was the activity?","choices":["花园里","广场上","学校里"],"answer":0},
      {"prompt":"大家把书放在哪里？","translation":"Where did everyone put the books?","choices":["地上","桌子上","包里"],"answer":1}
    ]
  },
  {
    "id": "domain-community-04",
    "title": "捡到钥匙",
    "translation": "Finding a key",
    "lines": [
      ["王磊在小区门口捡到一把钥匙。","wáng lěi zài xiǎo qū mén kǒu jiǎn dào yì bǎ yào shi","Wang Lei found a key at the neighbourhood gate."],
      ["他把钥匙交给物业，在本子上登记了。","tā bǎ yào shi jiāo gěi wù yè, zài běn zi shang dēng jì le","He handed the key to the property office and registered it."],
      ["物业贴了通知，第二天失主就来领了。","wù yè tiē le tōng zhī, dì èr tiān shī zhǔ jiù lái lǐng le","The office posted a notice, and the owner came to claim it next day."]
    ],
    "questions": [
      {"prompt":"王磊在哪里捡到钥匙？","translation":"Where did Wang Lei find the key?","choices":["公园里","小区门口","超市"],"answer":1},
      {"prompt":"钥匙最后怎么样了？","translation":"What happened to the key in the end?","choices":["失主领走了","还在物业","丢了"],"answer":0}
    ]
  },
  {
    "id": "domain-community-05",
    "title": "消防演习",
    "translation": "A fire drill",
    "lines": [
      ["今天小区举行消防演习，大家很认真。","jīn tiān xiǎo qū jǔ xíng xiāo fáng yǎn xí, dà jiā hěn rèn zhēn","Today the neighbourhood held a fire drill and everyone took it seriously."],
      ["听到警报以后，大家从楼梯快速跑到楼下。","tīng dào jǐng bào yǐ hòu, dà jiā cóng lóu tī kuài sù pǎo dào lóu xià","On hearing the alarm, everyone quickly ran downstairs."],
      ["保安确认没有人落下，演习才顺利结束。","bǎo ān què rèn méi yǒu rén là xià, yǎn xí cái shùn lì jié shù","Only after security confirmed nobody was left behind did the drill end smoothly."]
    ],
    "questions": [
      {"prompt":"大家听到警报后做什么？","translation":"After the alarm, what did everyone do?","choices":["跑到楼下","继续睡觉","去吃饭"],"answer":0},
      {"prompt":"谁确认没有人落下？","translation":"Who confirmed nobody was left behind?","choices":["老师","经理","保安"],"answer":2}
    ]
  },
  {
    "id": "domain-community-06",
    "title": "花园清理落叶",
    "translation": "Clearing fallen leaves",
    "lines": [
      ["周六早上，志愿者去花园清理落叶。","zhōu liù zǎo shang, zhì yuàn zhě qù huā yuán qīng lǐ luò yè","On Saturday morning volunteers went to the garden to clear fallen leaves."],
      ["他们带上手套和扫帚，虽然叶子很多。","tā men dài shàng shǒu tào hé sǎo zhǒu, suī rán yè zi hěn duō","They brought gloves and brooms, although there were many leaves."],
      ["大家一起干，半个小时就清理干净了。","dà jiā yì qǐ gàn, bàn gè xiǎo shí jiù qīng lǐ gān jìng le","Working together, they cleaned up in half an hour."]
    ],
    "questions": [
      {"prompt":"志愿者去花园做什么？","translation":"What did the volunteers go to the garden for?","choices":["种花","清理落叶","玩耍"],"answer":1},
      {"prompt":"清理了多长时间？","translation":"How long did the cleaning take?","choices":["半个小时","一个小时","一天"],"answer":0}
    ]
  },
  {
    "id": "domain-community-07",
    "title": "社区食堂",
    "translation": "The community canteen",
    "lines": [
      ["小区新开了一个食堂，老人吃饭可以打折。","xiǎo qū xīn kāi le yí gè shí táng, lǎo rén chī fàn kě yǐ dǎ zhé","A new canteen opened in the neighbourhood; seniors get discounts."],
      ["刘奶奶每天去吃午饭，饭菜又便宜又好吃。","liú nǎi nai měi tiān qù chī wǔ fàn, fàn cài yòu pián yi yòu hǎo chī","Granny Liu ate lunch there daily; the food was cheap and tasty."],
      ["她一边吃饭一边跟邻居聊天，生活越来越方便。","tā yì biān chī fàn yì biān gēn lín jū liáo tiān, shēng huó yuè lái yuè fāng biàn","She ate while chatting with neighbours; life grew more and more convenient."]
    ],
    "questions": [
      {"prompt":"食堂给谁打折？","translation":"For whom are the canteen discounts?","choices":["老人","小孩子","上班族"],"answer":0},
      {"prompt":"刘奶奶在食堂做什么？","translation":"What did Granny Liu do at the canteen?","choices":["打扫卫生","一边吃饭一边聊天","做饭"],"answer":1}
    ]
  },
  {
    "id": "domain-community-08",
    "title": "垃圾分类宣传",
    "translation": "Waste-sorting publicity",
    "lines": [
      ["社区这周举办垃圾分类宣传活动。","shè qū zhè zhōu jǔ bàn lā jī fēn lèi xuān chuán huó dòng","The community held a waste-sorting publicity activity this week."],
      ["志愿者不但发传单，而且在现场教大家分类。","zhì yuàn zhě bú dàn fā chuán dān, ér qiě zài xiàn chǎng jiào dà jiā fēn lèi","Volunteers not only handed out leaflets but also taught sorting on site."],
      ["因为大家都参加了，小区变得越来越干净。","yīn wèi dà jiā dōu cān jiā le, xiǎo qū biàn de yuè lái yuè gān jìng","Because everyone took part, the neighbourhood became cleaner and cleaner."]
    ],
    "questions": [
      {"prompt":"社区举办什么活动？","translation":"What activity did the community hold?","choices":["跳舞比赛","考试","垃圾分类宣传"],"answer":2},
      {"prompt":"志愿者做了什么？","translation":"What did the volunteers do?","choices":["发传单还教分类","发礼物","写作业"],"answer":0}
    ]
  }
];

