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
  }
];

