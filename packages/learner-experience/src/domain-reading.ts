import type {ReadingQuestion} from './reading-practice.js';
export type DomainPassage={id:string;title:string;translation:string;lines:readonly (readonly [string,string,string])[];questions:readonly ReadingQuestion[]};
// Original draft microstories arranged in eight connected topic sequences.
export const domainPassages:readonly DomainPassage[]=[
  {
    "id": "domain-life-01",
    "title": "早上的电话",
    "translation": "A morning call",
    "lines": [
      [
        "早上七点，小雨的手机响了。",
        "zǎo shang qī diǎn xiǎo yǔ de shǒu jī xiǎng le",
        "At seven in the morning, Xiaoyu's phone rang."
      ],
      [
        "她妈妈问她今天忙不忙。",
        "tā mā ma wèn tā jīn tiān máng bu máng",
        "Her mother asked whether she was busy today."
      ],
      [
        "她说上午要上课，下午可以回家。",
        "tā shuō shàng wǔ yào shàng kè xià wǔ kě yǐ huí jiā",
        "She said she had class in the morning and could go home in the afternoon."
      ]
    ],
    "questions": [
      {
        "prompt": "谁给小雨打电话？",
        "translation": "Who called Xiaoyu?",
        "choices": [
          "妈妈",
          "老师",
          "朋友"
        ],
        "answer": 0
      },
      {
        "prompt": "她什么时候可以回家？",
        "translation": "When can she go home?",
        "choices": [
          "上午",
          "下午",
          "晚上"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-life-02",
    "title": "买早餐",
    "translation": "Buying breakfast",
    "lines": [
      [
        "小明早上没有做饭，所以去了附近的店。",
        "xiǎo míng zǎo shang méi yǒu zuò fàn suǒ yǐ qù le fù jìn de diàn",
        "Xiaoming did not cook in the morning, so he went to a nearby shop."
      ],
      [
        "他买了面包和一杯豆浆。",
        "tā mǎi le miàn bāo hé yī bēi dòu jiāng",
        "He bought bread and a cup of soy milk."
      ],
      [
        "他在去学校的路上吃了早餐。",
        "tā zài qù xué xiào de lù shang chī le zǎo cān",
        "He ate breakfast on his way to school."
      ]
    ],
    "questions": [
      {
        "prompt": "小明喝什么？",
        "translation": "What does Xiaoming drink?",
        "choices": [
          "咖啡",
          "水",
          "豆浆"
        ],
        "answer": 2
      },
      {
        "prompt": "他吃完早餐去哪里？",
        "translation": "Where is he headed?",
        "choices": [
          "学校",
          "医院",
          "公园"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-life-03",
    "title": "下雨了",
    "translation": "An unexpected shower",
    "lines": [
      [
        "小雨出门的时候，天气还很好。",
        "xiǎo yǔ chū mén de shí hou tiān qì hái hěn hǎo",
        "When Xiaoyu left home, the weather was still good."
      ],
      [
        "下午突然下雨了，她没有带雨伞。",
        "xià wǔ tū rán xià yǔ le tā méi yǒu dài yǔ sǎn",
        "It suddenly rained in the afternoon, and she had no umbrella."
      ],
      [
        "她在书店等雨停了再回家。",
        "tā zài shū diàn děng yǔ tíng le zài huí jiā",
        "She waited in a bookstore until the rain stopped, then went home."
      ]
    ],
    "questions": [
      {
        "prompt": "她忘了带什么？",
        "translation": "What did she forget to bring?",
        "choices": [
          "手机",
          "雨伞",
          "书"
        ],
        "answer": 1
      },
      {
        "prompt": "她在哪里等？",
        "translation": "Where does she wait?",
        "choices": [
          "银行",
          "医院",
          "书店"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-life-04",
    "title": "周末的房间",
    "translation": "A weekend tidy-up",
    "lines": [
      [
        "星期六，小明发现自己的房间很乱。",
        "xīng qī liù xiǎo míng fā xiàn zì jǐ de fáng jiān hěn luàn",
        "On Saturday, Xiaoming noticed that his room was messy."
      ],
      [
        "他先收拾桌子，再把衣服放好。",
        "tā xiān shōu shi zhuō zi zài bǎ yī fu fàng hǎo",
        "He tidied his desk first, then put away his clothes."
      ],
      [
        "一个小时以后，他的房间干净多了。",
        "yī ge xiǎo shí yǐ hòu tā de fáng jiān gān jìng duō le",
        "An hour later, his room was much cleaner."
      ]
    ],
    "questions": [
      {
        "prompt": "他先收拾什么？",
        "translation": "What did he tidy first?",
        "choices": [
          "桌子",
          "厨房",
          "阳台"
        ],
        "answer": 0
      },
      {
        "prompt": "房间后来怎么样？",
        "translation": "What was the room like afterwards?",
        "choices": [
          "更乱",
          "很冷",
          "干净多了"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-life-05",
    "title": "新邻居",
    "translation": "A new neighbour",
    "lines": [
      [
        "昨天，一位新邻居搬到了小雨家对面。",
        "zuó tiān yī wèi xīn lín jū bān dào le xiǎo yǔ jiā duì miàn",
        "Yesterday a new neighbour moved in opposite Xiaoyu's home."
      ],
      [
        "小雨见到她的时候，主动打了招呼。",
        "xiǎo yǔ jiàn dào tā de shí hou zhǔ dòng dǎ le zhāo hu",
        "When Xiaoyu saw her, she greeted her first."
      ],
      [
        "今天两个人约好一起喝茶。",
        "jīn tiān liǎng ge rén yuē hǎo yī qǐ hē chá",
        "Today the two arranged to have tea together."
      ]
    ],
    "questions": [
      {
        "prompt": "新邻居住在哪里？",
        "translation": "Where does the new neighbour live?",
        "choices": [
          "学校旁边",
          "小雨家对面",
          "酒店里"
        ],
        "answer": 1
      },
      {
        "prompt": "她们约好做什么？",
        "translation": "What did they arrange?",
        "choices": [
          "去银行",
          "写作业",
          "一起喝茶"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-life-06",
    "title": "生日礼物",
    "translation": "A birthday gift",
    "lines": [
      [
        "明天是小明妹妹的生日。",
        "míng tiān shì xiǎo míng mèi mei de shēng rì",
        "Tomorrow is Xiaoming's younger sister's birthday."
      ],
      [
        "她喜欢画画，所以他去书店买了一本画册。",
        "tā xǐ huan huà huà suǒ yǐ tā qù shū diàn mǎi le yī běn huà cè",
        "She likes drawing, so he went to a bookstore and bought an art book."
      ],
      [
        "晚上他准备把礼物送给妹妹。",
        "wǎn shang tā zhǔn bèi bǎ lǐ wù sòng gěi mèi mei",
        "He plans to give the present to his sister in the evening."
      ]
    ],
    "questions": [
      {
        "prompt": "妹妹喜欢做什么？",
        "translation": "What does his sister like doing?",
        "choices": [
          "画画",
          "游泳",
          "唱歌"
        ],
        "answer": 0
      },
      {
        "prompt": "他买了什么礼物？",
        "translation": "What gift did he buy?",
        "choices": [
          "衣服",
          "画册",
          "水果"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-life-07",
    "title": "家里的晚饭",
    "translation": "Dinner at home",
    "lines": [
      [
        "小雨邀请两个朋友来家里吃晚饭。",
        "xiǎo yǔ yāo qǐng liǎng ge péng you lái jiā lǐ chī wǎn fàn",
        "Xiaoyu invited two friends to dinner at her home."
      ],
      [
        "一个朋友不吃肉，她就多准备了蔬菜。",
        "yī ge péng you bù chī ròu tā jiù duō zhǔn bèi le shū cài",
        "One friend does not eat meat, so she prepared more vegetables."
      ],
      [
        "大家一边吃饭，一边聊最近的生活。",
        "dà jiā yī biān chī fàn yī biān liáo zuì jìn de shēng huó",
        "Everyone chatted about their recent lives while eating."
      ]
    ],
    "questions": [
      {
        "prompt": "为什么小雨多准备了蔬菜？",
        "translation": "Why did Xiaoyu prepare extra vegetables?",
        "choices": [
          "她没买到菜",
          "朋友不吃肉",
          "朋友不喝茶"
        ],
        "answer": 1
      },
      {
        "prompt": "他们吃饭的时候做什么？",
        "translation": "What do they do while eating?",
        "choices": [
          "看书",
          "写作业",
          "聊天"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-life-08",
    "title": "早一点睡",
    "translation": "A better evening routine",
    "lines": [
      [
        "小明最近每天晚上都玩手机到很晚。",
        "xiǎo míng zuì jìn měi tiān wǎn shang dōu wán shǒu jī dào hěn wǎn",
        "Recently Xiaoming has used his phone until late every night."
      ],
      [
        "早上他很累，上课也不容易集中注意力。",
        "zǎo shang tā hěn lèi shàng kè yě bù róng yì jí zhōng zhù yì lì",
        "He is tired in the morning and finds it hard to concentrate in class."
      ],
      [
        "他决定晚上十点把手机放下，早点休息。",
        "tā jué dìng wǎn shang shí diǎn bǎ shǒu jī fàng xià zǎo diǎn xiū xi",
        "He decides to put his phone down at ten and rest earlier."
      ]
    ],
    "questions": [
      {
        "prompt": "小明早上为什么累？",
        "translation": "Why is Xiaoming tired in the morning?",
        "choices": [
          "起床太早运动",
          "晚上玩手机到很晚",
          "吃饭太多"
        ],
        "answer": 1
      },
      {
        "prompt": "他决定什么时候放下手机？",
        "translation": "When does he decide to put down his phone?",
        "choices": [
          "晚上八点",
          "晚上九点",
          "晚上十点"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-travel-01",
    "title": "准备出发",
    "translation": "Preparing to leave",
    "lines": [
      [
        "小雨周五要去上海，周四晚上开始收拾行李。",
        "xiǎo yǔ zhōu wǔ yào qù shàng hǎi zhōu sì wǎn shang kāi shǐ shōu shi xíng li",
        "Xiaoyu is going to Shanghai on Friday and starts packing on Thursday evening."
      ],
      [
        "她先检查车票，再把衣服放进行李箱。",
        "tā xiān jiǎn chá chē piào zài bǎ yī fu fàng jìn xíng li xiāng",
        "She checks her train ticket, then puts clothes into her suitcase."
      ],
      [
        "她还记得带上充电器。",
        "tā hái jì de dài shàng chōng diàn qì",
        "She also remembers to bring a charger."
      ]
    ],
    "questions": [
      {
        "prompt": "她星期几出发？",
        "translation": "Which day does she leave?",
        "choices": [
          "星期四",
          "星期五",
          "星期六"
        ],
        "answer": 1
      },
      {
        "prompt": "她除了衣服还带了什么？",
        "translation": "What else does she bring?",
        "choices": [
          "充电器",
          "雨伞",
          "筷子"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-travel-02",
    "title": "火车上的座位",
    "translation": "A seat on the train",
    "lines": [
      [
        "小明上车以后，发现自己的座位旁边坐着一个老人。",
        "xiǎo míng shàng chē yǐ hòu fā xiàn zì jǐ de zuò wèi páng biān zuò zhe yī ge lǎo rén",
        "After boarding, Xiaoming found an elderly person sitting next to his seat."
      ],
      [
        "老人想坐靠窗的位置，小明同意和他换座位。",
        "lǎo rén xiǎng zuò kào chuāng de wèi zhi xiǎo míng tóng yì hé tā huàn zuò wèi",
        "The older man wanted a window seat, and Xiaoming agreed to swap seats."
      ],
      [
        "两个人一路上聊得很开心。",
        "liǎng ge rén yī lù shang liáo de hěn kāi xīn",
        "The two had a pleasant chat along the way."
      ]
    ],
    "questions": [
      {
        "prompt": "老人想坐在哪里？",
        "translation": "Where did the older man want to sit?",
        "choices": [
          "靠窗的位置",
          "火车门口",
          "车站"
        ],
        "answer": 0
      },
      {
        "prompt": "小明怎么做？",
        "translation": "What did Xiaoming do?",
        "choices": [
          "请老人下车",
          "同意换座位",
          "离开车厢"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-travel-03",
    "title": "找酒店",
    "translation": "Finding the hotel",
    "lines": [
      [
        "小雨出了车站，打开手机上的地图。",
        "xiǎo yǔ chū le chē zhàn dǎ kāi shǒu jī shàng de dì tú",
        "Xiaoyu left the station and opened the map on her phone."
      ],
      [
        "地图显示酒店离这里只有五百米。",
        "dì tú xiǎn shì jiǔ diàn lí zhè lǐ zhǐ yǒu wǔ bǎi mǐ",
        "The map showed the hotel was only five hundred metres away."
      ],
      [
        "她决定不坐出租车，直接走过去。",
        "tā jué dìng bù zuò chū zū chē zhí jiē zǒu guo qu",
        "She decided not to take a taxi, but walk there directly."
      ]
    ],
    "questions": [
      {
        "prompt": "酒店离车站多远？",
        "translation": "How far is the hotel from the station?",
        "choices": [
          "五千米",
          "两百米",
          "五百米"
        ],
        "answer": 2
      },
      {
        "prompt": "她怎么去酒店？",
        "translation": "How does she get to the hotel?",
        "choices": [
          "走路",
          "坐飞机",
          "坐出租车"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-travel-04",
    "title": "一个安静的房间",
    "translation": "A quiet room",
    "lines": [
      [
        "小雨拿到房间的钥匙以后，发现房间离电梯很近。",
        "xiǎo yǔ ná dào fáng jiān de yào shi yǐ hòu fā xiàn fáng jiān lí diàn tī hěn jìn",
        "After getting her room key, Xiaoyu found the room was near the lift."
      ],
      [
        "因为晚上想好好休息，她问能不能换一个房间。",
        "yīn wèi wǎn shang xiǎng hǎo hao xiū xi tā wèn néng bu néng huàn yī ge fáng jiān",
        "Because she wanted a good night's rest, she asked whether she could change rooms."
      ],
      [
        "服务员帮她安排了一个比较安静的房间。",
        "fú wù yuán bāng tā ān pái le yī ge bǐ jiào ān jìng de fáng jiān",
        "The staff member arranged a quieter room for her."
      ]
    ],
    "questions": [
      {
        "prompt": "她为什么想换房间？",
        "translation": "Why did she want to change rooms?",
        "choices": [
          "想要更安静",
          "房间没有床",
          "酒店太贵"
        ],
        "answer": 0
      },
      {
        "prompt": "服务员做了什么？",
        "translation": "What did the staff member do?",
        "choices": [
          "取消预订",
          "安排另一个房间",
          "送她去机场"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-travel-05",
    "title": "博物馆的一天",
    "translation": "A museum visit",
    "lines": [
      [
        "星期六上午，小雨去了上海的一家博物馆。",
        "xīng qī liù shàng wǔ xiǎo yǔ qù le shàng hǎi de yī jiā bó wù guǎn",
        "On Saturday morning, Xiaoyu visited a museum in Shanghai."
      ],
      [
        "那里有很多介绍城市历史的照片和资料。",
        "nà lǐ yǒu hěn duō jiè shào chéng shì lì shǐ de zhào piàn hé zī liào",
        "It had many photographs and materials about the city's history."
      ],
      [
        "她虽然没有看懂所有的中文介绍，但是学到了不少东西。",
        "tā suī rán méi yǒu kàn dǒng suǒ yǒu de zhōng wén jiè shào dàn shì xué dào le bù shǎo dōng xi",
        "Although she did not understand all the Chinese descriptions, she learned quite a lot."
      ]
    ],
    "questions": [
      {
        "prompt": "她参观的地方是什么？",
        "translation": "What kind of place did she visit?",
        "choices": [
          "体育馆",
          "博物馆",
          "银行"
        ],
        "answer": 1
      },
      {
        "prompt": "她看懂了所有中文吗？",
        "translation": "Did she understand all the Chinese?",
        "choices": [
          "全部看懂了",
          "没有去看",
          "没有全部看懂"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-travel-06",
    "title": "手机没电",
    "translation": "A phone without power",
    "lines": [
      [
        "小明在外面走了一上午，手机快没电了。",
        "xiǎo míng zài wài mian zǒu le yī shàng wǔ shǒu jī kuài méi diàn le",
        "After walking outside all morning, Xiaoming's phone was almost out of power."
      ],
      [
        "他找到一家咖啡店，问店员能不能充电。",
        "tā zhǎo dào yī jiā kā fēi diàn wèn diàn yuán néng bu néng chōng diàn",
        "He found a café and asked an employee if he could charge his phone."
      ],
      [
        "等手机充好电以后，他才继续去参观。",
        "děng shǒu jī chōng hǎo diàn yǐ hòu tā cái jì xù qù cān guān",
        "Only after his phone charged did he continue sightseeing."
      ]
    ],
    "questions": [
      {
        "prompt": "他的手机怎么了？",
        "translation": "What was wrong with his phone?",
        "choices": [
          "快没电了",
          "屏幕坏了",
          "找不到了"
        ],
        "answer": 0
      },
      {
        "prompt": "他在哪里充电？",
        "translation": "Where did he charge it?",
        "choices": [
          "火车站",
          "咖啡店",
          "公园"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-travel-07",
    "title": "错过公交车",
    "translation": "Missing the bus",
    "lines": [
      [
        "小雨到公交车站的时候，车刚刚开走。",
        "xiǎo yǔ dào gōng jiāo chē zhàn de shí hou chē gāng gang kāi zǒu",
        "When Xiaoyu reached the bus stop, the bus had just left."
      ],
      [
        "下一辆车还要等二十分钟。",
        "xià yī liàng chē hái yào děng èr shí fēn zhōng",
        "The next bus would take twenty minutes to arrive."
      ],
      [
        "她看了时间，发现走路只需要十五分钟，就决定走过去。",
        "tā kàn le shí jiān fā xiàn zǒu lù zhǐ xū yào shí wǔ fēn zhōng jiù jué dìng zǒu guo qu",
        "She checked the time, found walking took only fifteen minutes, and decided to walk."
      ]
    ],
    "questions": [
      {
        "prompt": "下一辆车多久以后到？",
        "translation": "How long until the next bus?",
        "choices": [
          "十分钟",
          "二十分钟",
          "三十分钟"
        ],
        "answer": 1
      },
      {
        "prompt": "她最终选择什么？",
        "translation": "What did she ultimately choose?",
        "choices": [
          "等车",
          "回酒店",
          "走路"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-travel-08",
    "title": "回家的路",
    "translation": "On the way home",
    "lines": [
      [
        "旅行结束前，小雨给朋友买了一些小礼物。",
        "lǚ xíng jié shù qián xiǎo yǔ gěi péng you mǎi le yī xiē xiǎo lǐ wù",
        "Before the trip ended, Xiaoyu bought small gifts for her friends."
      ],
      [
        "她提前一个小时到了火车站。",
        "tā tí qián yī ge xiǎo shí dào le huǒ chē zhàn",
        "She arrived at the railway station an hour early."
      ],
      [
        "在回家的路上，她用手机整理这几天的照片。",
        "zài huí jiā de lù shang tā yòng shǒu jī zhěng lǐ zhè jǐ tiān de zhào piàn",
        "On the way home she organized the photographs from the last few days on her phone."
      ]
    ],
    "questions": [
      {
        "prompt": "她给谁买礼物？",
        "translation": "Who did she buy gifts for?",
        "choices": [
          "朋友",
          "老师",
          "司机"
        ],
        "answer": 0
      },
      {
        "prompt": "她回家路上做什么？",
        "translation": "What did she do on her way home?",
        "choices": [
          "写合同",
          "整理照片",
          "买票"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-study-01",
    "title": "第一节中文课",
    "translation": "The first Chinese class",
    "lines": [
      [
        "小明第一次参加中文课，有一点紧张。",
        "xiǎo míng dì yī cì cān jiā zhōng wén kè yǒu yī diǎn jǐn zhāng",
        "Xiaoming attended Chinese class for the first time and was a little nervous."
      ],
      [
        "老师没有让大家马上写汉字，而是先练习打招呼。",
        "lǎo shī méi yǒu ràng dà jiā mǎ shàng xiě hàn zì ér shì xiān liàn xí dǎ zhāo hu",
        "The teacher did not have everyone write characters immediately, but practised greetings first."
      ],
      [
        "小明很快就能用中文介绍自己了。",
        "xiǎo míng hěn kuài jiù néng yòng zhōng wén jiè shào zì jǐ le",
        "Soon Xiaoming could introduce himself in Chinese."
      ]
    ],
    "questions": [
      {
        "prompt": "第一节课先练习什么？",
        "translation": "What did they practise first?",
        "choices": [
          "打招呼",
          "写作文",
          "做数学题"
        ],
        "answer": 0
      },
      {
        "prompt": "小明最后能做什么？",
        "translation": "What could Xiaoming do by the end?",
        "choices": [
          "看中文报纸",
          "介绍自己",
          "听懂新闻"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-study-02",
    "title": "听不懂的时候",
    "translation": "When listening is difficult",
    "lines": [
      [
        "老师读了一个句子，但是小雨没有听懂。",
        "lǎo shī dú le yī ge jù zi dàn shì xiǎo yǔ méi yǒu tīng dǒng",
        "The teacher read a sentence, but Xiaoyu did not understand it."
      ],
      [
        "她请老师说慢一点，然后又听了一次。",
        "tā qǐng lǎo shī shuō màn yī diǎn rán hòu yòu tīng le yī cì",
        "She asked the teacher to speak more slowly and listened again."
      ],
      [
        "第二次她听懂了句子的大意。",
        "dì èr cì tā tīng dǒng le jù zi de dà yì",
        "The second time, she understood the general meaning."
      ]
    ],
    "questions": [
      {
        "prompt": "小雨请老师做什么？",
        "translation": "What did Xiaoyu ask the teacher to do?",
        "choices": [
          "写得快一点",
          "说慢一点",
          "读英文"
        ],
        "answer": 1
      },
      {
        "prompt": "第二次有什么变化？",
        "translation": "What changed the second time?",
        "choices": [
          "她听懂了大意",
          "她不听了",
          "老师下课了"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-study-03",
    "title": "在图书馆复习",
    "translation": "Reviewing in the library",
    "lines": [
      [
        "考试还有三天，小明决定每天复习一个小时。",
        "kǎo shì hái yǒu sān tiān xiǎo míng jué dìng měi tiān fù xí yī ge xiǎo shí",
        "With three days until the exam, Xiaoming decided to review for an hour daily."
      ],
      [
        "他不想一直看答案，所以先自己写，再检查。",
        "tā bù xiǎng yī zhí kàn dá àn suǒ yǐ xiān zì jǐ xiě zài jiǎn chá",
        "He did not want to keep looking at the answers, so he wrote them himself first and then checked."
      ],
      [
        "不认识的词，他记在本子上。",
        "bù rèn shi de cí tā jì zài běn zi shang",
        "He wrote unfamiliar words in a notebook."
      ]
    ],
    "questions": [
      {
        "prompt": "离考试还有几天？",
        "translation": "How many days until the exam?",
        "choices": [
          "一天",
          "两天",
          "三天"
        ],
        "answer": 2
      },
      {
        "prompt": "他什么时候看答案？",
        "translation": "When does he look at the answers?",
        "choices": [
          "自己写完以后",
          "写以前",
          "从来不看"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-study-04",
    "title": "两种方法",
    "translation": "Two learning methods",
    "lines": [
      [
        "小雨喜欢一边听录音一边跟着读。",
        "xiǎo yǔ xǐ huan yī biān tīng lù yīn yī biān gēn zhe dú",
        "Xiaoyu likes listening to recordings and reading along."
      ],
      [
        "小明更喜欢先读文章，再听录音。",
        "xiǎo míng gèng xǐ huan xiān dú wén zhāng zài tīng lù yīn",
        "Xiaoming prefers reading a text first, then listening."
      ],
      [
        "他们决定试试对方的方法，看看哪种更适合自己。",
        "tā men jué dìng shì shi duì fāng de fāng fǎ kàn kan nǎ zhǒng gèng shì hé zì jǐ",
        "They decided to try each other's methods to see which suited them better."
      ]
    ],
    "questions": [
      {
        "prompt": "谁喜欢先读文章？",
        "translation": "Who prefers reading the text first?",
        "choices": [
          "小雨",
          "小明",
          "老师"
        ],
        "answer": 1
      },
      {
        "prompt": "他们决定做什么？",
        "translation": "What did they decide to do?",
        "choices": [
          "停止学习",
          "只用词典",
          "试试不同的方法"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-study-05",
    "title": "一个新词",
    "translation": "Learning a new word",
    "lines": [
      [
        "小明今天在文章里遇到了一个不认识的词。",
        "xiǎo míng jīn tiān zài wén zhāng lǐ yù dào le yī ge bù rèn shi de cí",
        "Today Xiaoming encountered an unfamiliar word in a text."
      ],
      [
        "他先根据前后的句子猜意思，然后才查词典。",
        "tā xiān gēn jù qián hòu de jù zi cāi yì si rán hòu cái chá cí diǎn",
        "He first guessed its meaning from the surrounding sentences, then checked a dictionary."
      ],
      [
        "晚上，他用这个词写了一个自己的句子。",
        "wǎn shang tā yòng zhè ge cí xiě le yī ge zì jǐ de jù zi",
        "In the evening he wrote his own sentence with the word."
      ]
    ],
    "questions": [
      {
        "prompt": "小明先做什么？",
        "translation": "What did he do first?",
        "choices": [
          "查词典",
          "猜词的意思",
          "问朋友"
        ],
        "answer": 1
      },
      {
        "prompt": "晚上他怎么练习这个词？",
        "translation": "How did he practise the word in the evening?",
        "choices": [
          "写自己的句子",
          "只看照片",
          "删掉这个词"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-study-06",
    "title": "小组讨论",
    "translation": "A group discussion",
    "lines": [
      [
        "今天中文课上，老师让大家讨论周末的计划。",
        "jīn tiān zhōng wén kè shang lǎo shī ràng dà jiā tǎo lùn zhōu mò de jì huà",
        "In today's Chinese lesson, the teacher asked everyone to discuss weekend plans."
      ],
      [
        "小雨想去爬山，小明建议去博物馆。",
        "xiǎo yǔ xiǎng qù pá shān xiǎo míng jiàn yì qù bó wù guǎn",
        "Xiaoyu wanted to hike, and Xiaoming suggested visiting a museum."
      ],
      [
        "因为周末可能下雨，他们最后决定去博物馆。",
        "yīn wèi zhōu mò kě néng xià yǔ tā men zuì hòu jué dìng qù bó wù guǎn",
        "Because it might rain at the weekend, they ultimately decided to visit the museum."
      ]
    ],
    "questions": [
      {
        "prompt": "小雨最初想做什么？",
        "translation": "What did Xiaoyu initially want to do?",
        "choices": [
          "爬山",
          "看电影",
          "去银行"
        ],
        "answer": 0
      },
      {
        "prompt": "为什么最后去博物馆？",
        "translation": "Why did they choose the museum?",
        "choices": [
          "没有时间",
          "老师要求",
          "可能下雨"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-study-07",
    "title": "考试以后",
    "translation": "After the exam",
    "lines": [
      [
        "考试结束了，小明觉得听力部分比阅读难。",
        "kǎo shì jié shù le xiǎo míng jué de tīng lì bù fen bǐ yuè dú nán",
        "The exam was over, and Xiaoming felt listening was harder than reading."
      ],
      [
        "他发现自己认识很多词，但是听到的时候反应不够快。",
        "tā fā xiàn zì jǐ rèn shi hěn duō cí dàn shì tīng dào de shí hou fǎn yìng bù gòu kuài",
        "He found that he knew many words but did not recognize them quickly enough when hearing them."
      ],
      [
        "他准备以后每天多听一些中文。",
        "tā zhǔn bèi yǐ hòu měi tiān duō tīng yī xiē zhōng wén",
        "He plans to listen to more Chinese each day from now on."
      ]
    ],
    "questions": [
      {
        "prompt": "他觉得哪部分更难？",
        "translation": "Which part did he find harder?",
        "choices": [
          "阅读",
          "听力",
          "写名字"
        ],
        "answer": 1
      },
      {
        "prompt": "他准备怎么改进？",
        "translation": "How does he plan to improve?",
        "choices": [
          "少听中文",
          "只写汉字",
          "每天多听中文"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-study-08",
    "title": "半年后的变化",
    "translation": "Six months later",
    "lines": [
      [
        "半年前，小雨只能用中文说几个简单的句子。",
        "bàn nián qián xiǎo yǔ zhǐ néng yòng zhōng wén shuō jǐ ge jiǎn dān de jù zi",
        "Six months ago, Xiaoyu could only say a few simple sentences in Chinese."
      ],
      [
        "现在她已经能和同学讨论自己的计划，也能听懂很多日常问题。",
        "xiàn zài tā yǐ jīng néng hé tóng xué tǎo lùn zì jǐ de jì huà yě néng tīng dǒng hěn duō rì cháng wèn tí",
        "Now she can discuss her plans with classmates and understand many everyday questions."
      ],
      [
        "她知道还有很多要学，所以继续每天练习。",
        "tā zhī dào hái yǒu hěn duō yào xué suǒ yǐ jì xù měi tiān liàn xí",
        "She knows there is still much to learn, so she keeps practising daily."
      ]
    ],
    "questions": [
      {
        "prompt": "半年前她的中文怎么样？",
        "translation": "What was her Chinese like six months ago?",
        "choices": [
          "只能说简单句子",
          "能看懂小说",
          "能翻译新闻"
        ],
        "answer": 0
      },
      {
        "prompt": "现在她还继续学习吗？",
        "translation": "Does she still keep studying?",
        "choices": [
          "已经停止了",
          "只在周末学",
          "每天继续练习"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-work-01",
    "title": "第一天上班",
    "translation": "A first day at work",
    "lines": [
      [
        "小明第一天去公司上班，提前半个小时到了。",
        "xiǎo míng dì yī tiān qù gōng sī shàng bān tí qián bàn ge xiǎo shí dào le",
        "On his first day at the company, Xiaoming arrived half an hour early."
      ],
      [
        "同事带他参观办公室，还介绍了工作流程。",
        "tóng shì dài tā cān guān bàn gōng shì hái jiè shào le gōng zuò liú chéng",
        "A colleague showed him the office and explained the workflow."
      ],
      [
        "他把不明白的问题记了下来，准备下午再问。",
        "tā bǎ bù míng bai de wèn tí jì le xià lai zhǔn bèi xià wǔ zài wèn",
        "He wrote down unclear questions to ask in the afternoon."
      ]
    ],
    "questions": [
      {
        "prompt": "小明提前多久到？",
        "translation": "How early did he arrive?",
        "choices": [
          "半个小时",
          "两个小时",
          "五分钟"
        ],
        "answer": 0
      },
      {
        "prompt": "他为什么记下问题？",
        "translation": "Why did he write down the questions?",
        "choices": [
          "要发广告",
          "准备下午问",
          "要取消会议"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-work-02",
    "title": "一封邮件",
    "translation": "An email at work",
    "lines": [
      [
        "小雨收到一封客户的邮件，客户想改变见面的时间。",
        "xiǎo yǔ shōu dào yī fēng kè hù de yóu jiàn kè hù xiǎng gǎi biàn jiàn miàn de shí jiān",
        "Xiaoyu received an email from a customer who wanted to change the meeting time."
      ],
      [
        "她看了一下日程，发现星期四下午有空。",
        "tā kàn le yī xià rì chéng fā xiàn xīng qī sì xià wǔ yǒu kòng",
        "She checked her schedule and found she was free Thursday afternoon."
      ],
      [
        "她回复邮件，提出了新的时间。",
        "tā huí fù yóu jiàn tí chū le xīn de shí jiān",
        "She replied with a new proposed time."
      ]
    ],
    "questions": [
      {
        "prompt": "客户想改变什么？",
        "translation": "What did the customer want to change?",
        "choices": [
          "合同价格",
          "见面时间",
          "公司地址"
        ],
        "answer": 1
      },
      {
        "prompt": "小雨什么时候有空？",
        "translation": "When is Xiaoyu free?",
        "choices": [
          "星期四下午",
          "星期三上午",
          "星期五晚上"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-work-03",
    "title": "会议前的准备",
    "translation": "Preparing for a meeting",
    "lines": [
      [
        "下午有一个重要会议，小明需要准备几张表格。",
        "xià wǔ yǒu yī ge zhòng yào huì yì xiǎo míng xū yào zhǔn bèi jǐ zhāng biǎo gé",
        "There was an important meeting in the afternoon, and Xiaoming needed to prepare several forms."
      ],
      [
        "他发现一个数字不对，就先联系负责数据的同事。",
        "tā fā xiàn yī ge shù zì bù duì jiù xiān lián xì fù zé shù jù de tóng shì",
        "He found one number was wrong, so he contacted the colleague responsible for the data."
      ],
      [
        "确认以后，他才把文件发给大家。",
        "què rèn yǐ hòu tā cái bǎ wén jiàn fā gěi dà jiā",
        "Only after confirming it did he send the document to everyone."
      ]
    ],
    "questions": [
      {
        "prompt": "他发现了什么问题？",
        "translation": "What problem did he find?",
        "choices": [
          "一个数字不对",
          "没有电脑",
          "会议取消了"
        ],
        "answer": 0
      },
      {
        "prompt": "他什么时候发文件？",
        "translation": "When did he send the document?",
        "choices": [
          "检查以前",
          "确认以后",
          "第二天早上"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-work-04",
    "title": "任务太多",
    "translation": "Too many tasks",
    "lines": [
      [
        "小雨今天有三个任务，但是只有两个小时。",
        "xiǎo yǔ jīn tiān yǒu sān ge rèn wu dàn shì zhǐ yǒu liǎng ge xiǎo shí",
        "Xiaoyu had three tasks today but only two hours."
      ],
      [
        "她先问经理哪个任务最重要，再安排自己的时间。",
        "tā xiān wèn jīng lǐ nǎ ge rèn wu zuì zhòng yào zài ān pái zì jǐ de shí jiān",
        "She first asked her manager which task was most important, then arranged her time."
      ],
      [
        "经理请她先完成客户需要的文件。",
        "jīng lǐ qǐng tā xiān wán chéng kè hù xū yào de wén jiàn",
        "The manager asked her to finish the document the customer needed first."
      ]
    ],
    "questions": [
      {
        "prompt": "她有多少时间？",
        "translation": "How much time does she have?",
        "choices": [
          "三个小时",
          "两个小时",
          "一天"
        ],
        "answer": 1
      },
      {
        "prompt": "她应该先完成什么？",
        "translation": "What should she complete first?",
        "choices": [
          "自己的作业",
          "会议记录",
          "客户需要的文件"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-work-05",
    "title": "一个不同的意见",
    "translation": "A different opinion",
    "lines": [
      [
        "开会的时候，小明提出了一个新的办法。",
        "kāi huì de shí hou xiǎo míng tí chū le yī ge xīn de bàn fǎ",
        "During a meeting, Xiaoming proposed a new approach."
      ],
      [
        "有一位同事觉得这个办法太贵，建议先做一个小测试。",
        "yǒu yī wèi tóng shì jué de zhè ge bàn fǎ tài guì jiàn yì xiān zuò yī ge xiǎo cè shì",
        "A colleague felt the approach was too expensive and suggested a small test first."
      ],
      [
        "小明同意了，因为这样可以先看到实际结果。",
        "xiǎo míng tóng yì le yīn wèi zhè yàng kě yǐ xiān kàn dào shí jì jié guǒ",
        "Xiaoming agreed because they could see actual results first."
      ]
    ],
    "questions": [
      {
        "prompt": "同事为什么有不同意见？",
        "translation": "Why did the colleague disagree?",
        "choices": [
          "办法太贵",
          "没有时间开会",
          "不会说中文"
        ],
        "answer": 0
      },
      {
        "prompt": "他们决定先做什么？",
        "translation": "What did they decide to do first?",
        "choices": [
          "买新电脑",
          "做小测试",
          "停止工作"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-work-06",
    "title": "电脑出了问题",
    "translation": "A computer problem",
    "lines": [
      [
        "小雨正在写报告，电脑突然不能连接网络。",
        "xiǎo yǔ zhèng zài xiě bào gào diàn nǎo tū rán bù néng lián jiē wǎng luò",
        "Xiaoyu was writing a report when her computer suddenly could not connect to the network."
      ],
      [
        "她先保存文件，然后请同事帮忙检查。",
        "tā xiān bǎo cún wén jiàn rán hòu qǐng tóng shì bāng máng jiǎn chá",
        "She first saved the document and then asked a colleague to check."
      ],
      [
        "问题解决以后，她继续完成报告。",
        "wèn tí jiě jué yǐ hòu tā jì xù wán chéng bào gào",
        "After the issue was solved, she continued completing the report."
      ]
    ],
    "questions": [
      {
        "prompt": "电脑有什么问题？",
        "translation": "What was wrong with the computer?",
        "choices": [
          "不能连接网络",
          "没有电池",
          "屏幕太小"
        ],
        "answer": 0
      },
      {
        "prompt": "她先做了什么？",
        "translation": "What did she do first?",
        "choices": [
          "删除文件",
          "保存文件",
          "回家"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-work-07",
    "title": "提前完成",
    "translation": "Finishing ahead of schedule",
    "lines": [
      [
        "小明本来打算星期五完成任务。",
        "xiǎo míng běn lái dǎ suàn xīng qī wǔ wán chéng rèn wu",
        "Xiaoming originally planned to finish the task on Friday."
      ],
      [
        "因为同事帮他解决了一个问题，他星期四就完成了。",
        "yīn wèi tóng shì bāng tā jiě jué le yī ge wèn tí tā xīng qī sì jiù wán chéng le",
        "Because a colleague helped solve a problem, he finished on Thursday."
      ],
      [
        "他没有马上发给客户，而是又检查了一次。",
        "tā méi yǒu mǎ shàng fā gěi kè hù ér shì yòu jiǎn chá le yī cì",
        "Instead of sending it immediately to the customer, he checked it once more."
      ]
    ],
    "questions": [
      {
        "prompt": "他实际什么时候完成？",
        "translation": "When did he actually finish?",
        "choices": [
          "星期五",
          "星期四",
          "星期六"
        ],
        "answer": 1
      },
      {
        "prompt": "完成以后他先做什么？",
        "translation": "What did he do first after finishing?",
        "choices": [
          "又检查一次",
          "马上发给客户",
          "关电脑回家"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-work-08",
    "title": "一个月的经验",
    "translation": "One month of experience",
    "lines": [
      [
        "小雨在公司工作了一个月，已经熟悉了很多日常任务。",
        "xiǎo yǔ zài gōng sī gōng zuò le yī ge yuè yǐ jīng shú xī le hěn duō rì cháng rèn wu",
        "After one month at the company, Xiaoyu was familiar with many daily tasks."
      ],
      [
        "她发现及时和同事沟通，可以减少很多不必要的问题。",
        "tā fā xiàn jí shí hé tóng shì gōu tōng kě yǐ jiǎn shǎo hěn duō bù bì yào de wèn tí",
        "She found that timely communication with colleagues could reduce many unnecessary problems."
      ],
      [
        "下个月，她希望能独立负责一个小项目。",
        "xià ge yuè tā xī wàng néng dú lì fù zé yī ge xiǎo xiàng mù",
        "Next month she hopes to take independent responsibility for a small project."
      ]
    ],
    "questions": [
      {
        "prompt": "她发现什么很有帮助？",
        "translation": "What did she find helpful?",
        "choices": [
          "及时沟通",
          "晚一点上班",
          "不问问题"
        ],
        "answer": 0
      },
      {
        "prompt": "下个月她希望做什么？",
        "translation": "What does she hope to do next month?",
        "choices": [
          "换公司",
          "独立负责小项目",
          "休假"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-services-01",
    "title": "买一件外套",
    "translation": "Buying a coat",
    "lines": [
      [
        "小雨在商场看到一件蓝色的外套。",
        "xiǎo yǔ zài shāng chǎng kàn dào yī jiàn lán sè de wài tào",
        "Xiaoyu saw a blue coat at the mall."
      ],
      [
        "她试穿以后发现有点儿大，就请店员拿小一号的。",
        "tā shì chuān yǐ hòu fā xiàn yǒu diǎn er dà jiù qǐng diàn yuán ná xiǎo yī hào de",
        "After trying it on, she found it a little large and asked for a smaller size."
      ],
      [
        "新的外套很合适，她决定买下来。",
        "xīn de wài tào hěn hé shì tā jué dìng mǎi xià lai",
        "The other coat fit well, so she decided to buy it."
      ]
    ],
    "questions": [
      {
        "prompt": "第一件外套有什么问题？",
        "translation": "What was wrong with the first coat?",
        "choices": [
          "太小",
          "太大",
          "太长"
        ],
        "answer": 1
      },
      {
        "prompt": "她最后买了吗？",
        "translation": "Did she buy a coat in the end?",
        "choices": [
          "没有",
          "明天才买",
          "买了"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-services-02",
    "title": "退货",
    "translation": "Returning a purchase",
    "lines": [
      [
        "小明昨天买的耳机今天不能用了。",
        "xiǎo míng zuó tiān mǎi de ěr jī jīn tiān bù néng yòng le",
        "The headphones Xiaoming bought yesterday no longer worked today."
      ],
      [
        "他带着收据回到商店，向店员说明了问题。",
        "tā dài zhe shōu jù huí dào shāng diàn xiàng diàn yuán shuō míng le wèn tí",
        "He returned to the shop with his receipt and explained the problem."
      ],
      [
        "店员检查以后，给他换了一副新的耳机。",
        "diàn yuán jiǎn chá yǐ hòu gěi tā huàn le yī fù xīn de ěr jī",
        "After checking, the employee exchanged them for a new pair."
      ]
    ],
    "questions": [
      {
        "prompt": "小明带了什么回商店？",
        "translation": "What did Xiaoming bring back to the shop?",
        "choices": [
          "收据",
          "护照",
          "车票"
        ],
        "answer": 0
      },
      {
        "prompt": "问题怎么解决的？",
        "translation": "How was the problem resolved?",
        "choices": [
          "修电脑",
          "换了新耳机",
          "买了手机"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-services-03",
    "title": "寄一个包裹",
    "translation": "Sending a parcel",
    "lines": [
      [
        "小雨想把几本书寄给住在北京的朋友。",
        "xiǎo yǔ xiǎng bǎ jǐ běn shū jì gěi zhù zài běi jīng de péng you",
        "Xiaoyu wanted to send some books to a friend living in Beijing."
      ],
      [
        "她到邮局以后，先填写地址，再问邮费。",
        "tā dào yóu jú yǐ hòu xiān tián xiě dì zhǐ zài wèn yóu fèi",
        "At the post office, she filled in the address first and then asked the postage."
      ],
      [
        "工作人员说三天左右就能收到。",
        "gōng zuò rén yuán shuō sān tiān zuǒ yòu jiù néng shōu dào",
        "The employee said the parcel should arrive in about three days."
      ]
    ],
    "questions": [
      {
        "prompt": "包裹要寄到哪里？",
        "translation": "Where is the parcel going?",
        "choices": [
          "上海",
          "北京",
          "广州"
        ],
        "answer": 1
      },
      {
        "prompt": "大概多久能收到？",
        "translation": "Approximately how long until it arrives?",
        "choices": [
          "一天",
          "一周",
          "三天"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-services-04",
    "title": "银行里的问题",
    "translation": "A question at the bank",
    "lines": [
      [
        "小明准备出国旅行，想换一些钱。",
        "xiǎo míng zhǔn bèi chū guó lǚ xíng xiǎng huàn yī xiē qián",
        "Xiaoming was preparing to travel abroad and wanted to exchange some money."
      ],
      [
        "他在银行先问了今天的汇率，又问有没有手续费。",
        "tā zài yín háng xiān wèn le jīn tiān de huì lǜ yòu wèn yǒu méi yǒu shǒu xù fèi",
        "At the bank, he first asked today's exchange rate and then whether there was a fee."
      ],
      [
        "了解费用以后，他才决定换多少钱。",
        "liǎo jiě fèi yòng yǐ hòu tā cái jué dìng huàn duō shao qián",
        "Only after understanding the fees did he decide how much to exchange."
      ]
    ],
    "questions": [
      {
        "prompt": "他为什么去银行？",
        "translation": "Why did he go to the bank?",
        "choices": [
          "换钱",
          "买书",
          "报名"
        ],
        "answer": 0
      },
      {
        "prompt": "决定以前他了解了什么？",
        "translation": "What did he find out before deciding?",
        "choices": [
          "天气",
          "费用",
          "菜单"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-services-05",
    "title": "错送的午饭",
    "translation": "A wrongly delivered lunch",
    "lines": [
      [
        "小雨中午在网上点了面条，但是收到的是米饭。",
        "xiǎo yǔ zhōng wǔ zài wǎng shàng diǎn le miàn tiáo dàn shì shōu dào de shì mǐ fàn",
        "Xiaoyu ordered noodles online at noon, but received rice."
      ],
      [
        "她给商家发消息，说明自己点的是什么。",
        "tā gěi shāng jiā fā xiāo xi shuō míng zì jǐ diǎn de shì shén me",
        "She messaged the business and explained what she had ordered."
      ],
      [
        "商家道歉，并重新送来了面条。",
        "shāng jiā dào qiàn bìng chóng xīn sòng lái le miàn tiáo",
        "The business apologized and delivered noodles again."
      ]
    ],
    "questions": [
      {
        "prompt": "她原来点了什么？",
        "translation": "What did she originally order?",
        "choices": [
          "米饭",
          "面条",
          "豆腐"
        ],
        "answer": 1
      },
      {
        "prompt": "商家后来怎么做？",
        "translation": "What did the business do afterwards?",
        "choices": [
          "没有回答",
          "取消所有订单",
          "重新送来面条"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-services-06",
    "title": "洗衣店",
    "translation": "At the laundry",
    "lines": [
      [
        "小明星期五有一个面试，需要穿干净的衬衫。",
        "xiǎo míng xīng qī wǔ yǒu yī ge miàn shì xū yào chuān gān jìng de chèn shān",
        "Xiaoming had an interview on Friday and needed a clean shirt."
      ],
      [
        "他星期三把衬衫送到洗衣店。",
        "tā xīng qī sān bǎ chèn shān sòng dào xǐ yī diàn",
        "He took his shirt to the laundry on Wednesday."
      ],
      [
        "店员告诉他星期四下午可以来取。",
        "diàn yuán gào su tā xīng qī sì xià wǔ kě yǐ lái qǔ",
        "The clerk told him he could collect it Thursday afternoon."
      ]
    ],
    "questions": [
      {
        "prompt": "小明星期五有什么？",
        "translation": "What does Xiaoming have on Friday?",
        "choices": [
          "面试",
          "比赛",
          "旅行"
        ],
        "answer": 0
      },
      {
        "prompt": "他什么时候可以取衣服？",
        "translation": "When can he collect the shirt?",
        "choices": [
          "星期三上午",
          "星期四下午",
          "星期六晚上"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-services-07",
    "title": "房间的灯坏了",
    "translation": "A broken light",
    "lines": [
      [
        "小雨晚上回到家，发现卧室的灯不亮了。",
        "xiǎo yǔ wǎn shang huí dào jiā fā xiàn wò shì de dēng bú liàng le",
        "When Xiaoyu returned home in the evening, the bedroom light no longer worked."
      ],
      [
        "她联系房东，问第二天能不能安排维修。",
        "tā lián xì fáng dōng wèn dì èr tiān néng bu néng ān pái wéi xiū",
        "She contacted the landlord and asked if a repair could be arranged the next day."
      ],
      [
        "房东答应上午派人来检查。",
        "fáng dōng dā ying shàng wǔ pài rén lái jiǎn chá",
        "The landlord agreed to send someone to check in the morning."
      ]
    ],
    "questions": [
      {
        "prompt": "哪里出了问题？",
        "translation": "Where is the problem?",
        "choices": [
          "厨房的水",
          "卧室的灯",
          "门口的电话"
        ],
        "answer": 1
      },
      {
        "prompt": "什么时候有人来检查？",
        "translation": "When will someone come to check?",
        "choices": [
          "第二天上午",
          "当天晚上",
          "下周"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-services-08",
    "title": "选择一个房间",
    "translation": "Choosing a room",
    "lines": [
      [
        "小明看了两个可以租的房间。",
        "xiǎo míng kàn le liǎng ge kě yǐ zū de fáng jiān",
        "Xiaoming looked at two rooms for rent."
      ],
      [
        "第一个比较便宜，但是离公司很远；第二个贵一点，走路十分钟就能到公司。",
        "dì yī ge bǐ jiào pián yi dàn shì lí gōng sī hěn yuǎn dì èr ge guì yī diǎn zǒu lù shí fēn zhōng jiù néng dào gōng sī",
        "The first was cheaper but far from the company; the second was a little more expensive but a ten-minute walk away."
      ],
      [
        "他更重视每天的时间，所以选择了第二个房间。",
        "tā gèng zhòng shì měi tiān de shí jiān suǒ yǐ xuǎn zé le dì èr ge fáng jiān",
        "He valued his daily time more, so he chose the second room."
      ]
    ],
    "questions": [
      {
        "prompt": "哪个房间比较便宜？",
        "translation": "Which room is cheaper?",
        "choices": [
          "第二个",
          "第一个",
          "一样贵"
        ],
        "answer": 1
      },
      {
        "prompt": "为什么他选择第二个？",
        "translation": "Why did he choose the second?",
        "choices": [
          "面积更大",
          "有游泳池",
          "离公司近"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-wellbeing-01",
    "title": "去运动",
    "translation": "Making time for exercise",
    "lines": [
      [
        "小雨每天坐在电脑前工作很久。",
        "xiǎo yǔ měi tiān zuò zài diàn nǎo qián gōng zuò hěn jiǔ",
        "Xiaoyu works in front of a computer for a long time each day."
      ],
      [
        "她想多运动，于是和朋友约好下班后去公园散步。",
        "tā xiǎng duō yùn dòng yú shì hé péng you yuē hǎo xià bān hòu qù gōng yuán sàn bù",
        "She wanted to move more, so she arranged to walk in the park with a friend after work."
      ],
      [
        "他们不走得很快，只是边走边聊天。",
        "tā men bù zǒu de hěn kuài zhǐ shì biān zǒu biān liáo tiān",
        "They did not walk fast; they just talked as they walked."
      ]
    ],
    "questions": [
      {
        "prompt": "小雨下班后去哪里？",
        "translation": "Where does she go after work?",
        "choices": [
          "公园",
          "银行",
          "电影院"
        ],
        "answer": 0
      },
      {
        "prompt": "他们一起做什么？",
        "translation": "What do they do together?",
        "choices": [
          "跑比赛",
          "散步聊天",
          "上课"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-wellbeing-02",
    "title": "早上的不舒服",
    "translation": "Feeling unwell",
    "lines": [
      [
        "小明早上起床的时候觉得头疼。",
        "xiǎo míng zǎo shang qǐ chuáng de shí hou jué de tóu téng",
        "When Xiaoming got up in the morning, he had a headache."
      ],
      [
        "他给老师发消息，说今天不能去上课。",
        "tā gěi lǎo shī fā xiāo xi shuō jīn tiān bù néng qù shàng kè",
        "He messaged his teacher to say he could not attend class today."
      ],
      [
        "他在家休息了一上午，下午联系了医生。",
        "tā zài jiā xiū xi le yī shàng wǔ xià wǔ lián xì le yī shēng",
        "He rested at home in the morning and contacted a doctor in the afternoon."
      ]
    ],
    "questions": [
      {
        "prompt": "小明哪里不舒服？",
        "translation": "Where does he feel discomfort?",
        "choices": [
          "头",
          "手",
          "腿"
        ],
        "answer": 0
      },
      {
        "prompt": "他下午联系了谁？",
        "translation": "Whom did he contact in the afternoon?",
        "choices": [
          "司机",
          "医生",
          "同事"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-wellbeing-03",
    "title": "预约时间",
    "translation": "Arranging an appointment",
    "lines": [
      [
        "小雨最近牙齿有点儿疼，想去看牙医。",
        "xiǎo yǔ zuì jìn yá chǐ yǒu diǎn er téng xiǎng qù kàn yá yī",
        "Xiaoyu's teeth have been hurting a little lately, so she wants to see a dentist."
      ],
      [
        "她上午有课，只能预约下午的时间。",
        "tā shàng wǔ yǒu kè zhǐ néng yù yuē xià wǔ de shí jiān",
        "She has class in the morning and can only book an afternoon appointment."
      ],
      [
        "诊所给她安排了下午四点的号。",
        "zhěn suǒ gěi tā ān pái le xià wǔ sì diǎn de hào",
        "The clinic arranged a four p.m. appointment."
      ]
    ],
    "questions": [
      {
        "prompt": "她为什么不能上午去？",
        "translation": "Why can't she go in the morning?",
        "choices": [
          "要旅行",
          "有课",
          "要买衣服"
        ],
        "answer": 1
      },
      {
        "prompt": "预约在几点？",
        "translation": "What time is the appointment?",
        "choices": [
          "下午两点",
          "下午三点",
          "下午四点"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-wellbeing-04",
    "title": "第一次游泳课",
    "translation": "A first swimming lesson",
    "lines": [
      [
        "小明不会游泳，但是一直想学。",
        "xiǎo míng bù huì yóu yǒng dàn shì yī zhí xiǎng xué",
        "Xiaoming could not swim but had always wanted to learn."
      ],
      [
        "他报名参加了初级游泳课，第一次上课有点紧张。",
        "tā bào míng cān jiā le chū jí yóu yǒng kè dì yī cì shàng kè yǒu diǎn jǐn zhāng",
        "He signed up for a beginner swimming class and felt a little nervous at the first lesson."
      ],
      [
        "老师先让大家在浅水区练习简单的动作。",
        "lǎo shī xiān ràng dà jiā zài qiǎn shuǐ qū liàn xí jiǎn dān de dòng zuò",
        "The instructor first had everyone practise simple movements in the shallow water."
      ]
    ],
    "questions": [
      {
        "prompt": "他为什么报名？",
        "translation": "Why did he sign up?",
        "choices": [
          "想学游泳",
          "想教中文",
          "想买票"
        ],
        "answer": 0
      },
      {
        "prompt": "第一节课在哪里练习？",
        "translation": "Where do they practise in the first lesson?",
        "choices": [
          "深水区",
          "浅水区",
          "教室"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-wellbeing-05",
    "title": "一场篮球比赛",
    "translation": "A basketball game",
    "lines": [
      [
        "星期天，小雨和同学一起去看篮球比赛。",
        "xīng qī tiān xiǎo yǔ hé tóng xué yī qǐ qù kàn lán qiú bǐ sài",
        "On Sunday, Xiaoyu went to watch a basketball game with classmates."
      ],
      [
        "她支持的队一开始落后，但是下半场打得越来越好。",
        "tā zhī chí de duì yī kāi shǐ luò hòu dàn shì xià bàn chǎng dǎ de yuè lái yuè hǎo",
        "The team she supported was behind at first but played increasingly well in the second half."
      ],
      [
        "最后比赛结束时，大家都站起来鼓掌。",
        "zuì hòu bǐ sài jié shù shí dà jiā dōu zhàn qǐ lai gǔ zhǎng",
        "At the end of the game, everyone stood and applauded."
      ]
    ],
    "questions": [
      {
        "prompt": "她去看什么比赛？",
        "translation": "What game did she watch?",
        "choices": [
          "足球",
          "游泳",
          "篮球"
        ],
        "answer": 2
      },
      {
        "prompt": "她支持的队下半场怎么样？",
        "translation": "How did her team do in the second half?",
        "choices": [
          "越来越好",
          "没有参加",
          "越来越差"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-wellbeing-06",
    "title": "一个忙碌的星期",
    "translation": "A busy week",
    "lines": [
      [
        "小明这个星期有很多作业，晚上一直睡得很晚。",
        "xiǎo míng zhè ge xīng qī yǒu hěn duō zuò yè wǎn shang yī zhí shuì de hěn wǎn",
        "Xiaoming had a lot of homework this week and kept going to sleep very late."
      ],
      [
        "他发现自己第二天学习的效率反而降低了。",
        "tā fā xiàn zì jǐ dì èr tiān xué xí de xiào lǜ fǎn ér jiàng dī le",
        "He found that his study efficiency the next day had actually decreased."
      ],
      [
        "周末他决定重新安排时间，给休息留出时间。",
        "zhōu mò tā jué dìng chóng xīn ān pái shí jiān gěi xiū xi liú chū shí jiān",
        "At the weekend he decided to rearrange his time and leave time for rest."
      ]
    ],
    "questions": [
      {
        "prompt": "他最近什么时候睡觉？",
        "translation": "When has he recently been going to sleep?",
        "choices": [
          "很早",
          "很晚",
          "中午"
        ],
        "answer": 1
      },
      {
        "prompt": "他周末决定做什么？",
        "translation": "What does he decide at the weekend?",
        "choices": [
          "重新安排时间",
          "继续熬夜",
          "取消所有作业"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-wellbeing-07",
    "title": "走路还是坐车",
    "translation": "Walking or taking a bus",
    "lines": [
      [
        "小雨发现从家到公司走路需要二十五分钟。",
        "xiǎo yǔ fā xiàn cóng jiā dào gōng sī zǒu lù xū yào èr shí wǔ fēn zhōng",
        "Xiaoyu found that walking from home to work took twenty-five minutes."
      ],
      [
        "坐公交车虽然快一些，但是还需要等车。",
        "zuò gōng jiāo chē suī rán kuài yī xiē dàn shì hái xū yào děng chē",
        "Although taking the bus was a little faster, she still had to wait for it."
      ],
      [
        "天气好的时候，她更愿意走路去公司。",
        "tiān qì hǎo de shí hou tā gèng yuàn yì zǒu lù qù gōng sī",
        "When the weather is good, she prefers to walk to work."
      ]
    ],
    "questions": [
      {
        "prompt": "走路到公司需要多久？",
        "translation": "How long does walking to work take?",
        "choices": [
          "十五分钟",
          "二十五分钟",
          "一个小时"
        ],
        "answer": 1
      },
      {
        "prompt": "她什么时候更愿意走路？",
        "translation": "When does she prefer walking?",
        "choices": [
          "下大雨时",
          "天气好时",
          "晚上很晚时"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-wellbeing-08",
    "title": "新的周末习惯",
    "translation": "A new weekend habit",
    "lines": [
      [
        "小明以前周末常常在家看手机。",
        "xiǎo míng yǐ qián zhōu mò cháng cháng zài jiā kàn shǒu jī",
        "Xiaoming used to spend weekends at home looking at his phone."
      ],
      [
        "最近他开始和朋友一起骑自行车。",
        "zuì jìn tā kāi shǐ hé péng you yī qǐ qí zì xíng chē",
        "Recently he started cycling with friends."
      ],
      [
        "他觉得这样不仅能运动，还能看到城市里不同的地方。",
        "tā jué de zhè yàng bù jǐn néng yùn dòng hái néng kàn dào chéng shì lǐ bù tóng de dì fang",
        "He feels that this lets him exercise and see different parts of the city."
      ]
    ],
    "questions": [
      {
        "prompt": "他最近周末做什么？",
        "translation": "What does he do at weekends now?",
        "choices": [
          "骑自行车",
          "在家看手机",
          "开会"
        ],
        "answer": 0
      },
      {
        "prompt": "他喜欢这个活动的原因是什么？",
        "translation": "Why does he like the activity?",
        "choices": [
          "可以不用出门",
          "可以运动和看城市",
          "可以坐飞机"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-people-01",
    "title": "久别重逢",
    "translation": "Meeting an old friend",
    "lines": [
      [
        "小雨在书店遇到了两年没见的老同学。",
        "xiǎo yǔ zài shū diàn yù dào le liǎng nián méi jiàn de lǎo tóng xué",
        "Xiaoyu met an old classmate she had not seen for two years at a bookstore."
      ],
      [
        "他们问起对方最近的工作和生活。",
        "tā men wèn qǐ duì fāng zuì jìn de gōng zuò hé shēng huó",
        "They asked each other about their recent work and life."
      ],
      [
        "因为还有别的安排，他们约好下周一起吃饭。",
        "yīn wèi hái yǒu bié de ān pái tā men yuē hǎo xià zhōu yī qǐ chī fàn",
        "As they had other plans, they arranged to eat together next week."
      ]
    ],
    "questions": [
      {
        "prompt": "他们多久没见了？",
        "translation": "How long had they not seen each other?",
        "choices": [
          "两个月",
          "两年",
          "十年"
        ],
        "answer": 1
      },
      {
        "prompt": "他们什么时候再见面？",
        "translation": "When will they meet again?",
        "choices": [
          "下周",
          "明年",
          "今天晚上"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-people-02",
    "title": "帮朋友搬家",
    "translation": "Helping a friend move",
    "lines": [
      [
        "小明的朋友星期六要搬家，需要一些帮助。",
        "xiǎo míng de péng you xīng qī liù yào bān jiā xū yào yī xiē bāng zhù",
        "Xiaoming's friend was moving on Saturday and needed some help."
      ],
      [
        "小明答应上午去帮他搬书和桌子。",
        "xiǎo míng dā ying shàng wǔ qù bāng tā bān shū hé zhuō zi",
        "Xiaoming agreed to help move books and tables in the morning."
      ],
      [
        "忙完以后，朋友请他一起吃午饭。",
        "máng wán yǐ hòu péng you qǐng tā yī qǐ chī wǔ fàn",
        "After the work, his friend invited him to lunch."
      ]
    ],
    "questions": [
      {
        "prompt": "小明上午去做什么？",
        "translation": "What does he do in the morning?",
        "choices": [
          "帮朋友搬家",
          "去博物馆",
          "买电脑"
        ],
        "answer": 0
      },
      {
        "prompt": "忙完后朋友请他做什么？",
        "translation": "What did his friend invite him to do afterwards?",
        "choices": [
          "学习中文",
          "吃午饭",
          "去医院"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-people-03",
    "title": "改变见面的时间",
    "translation": "Changing the meeting time",
    "lines": [
      [
        "小雨本来约好星期六上午和小明见面。",
        "xiǎo yǔ běn lái yuē hǎo xīng qī liù shàng wǔ hé xiǎo míng jiàn miàn",
        "Xiaoyu had originally arranged to meet Xiaoming Saturday morning."
      ],
      [
        "后来她发现上午有一个重要的家庭活动。",
        "hòu lái tā fā xiàn shàng wǔ yǒu yī ge zhòng yào de jiā tíng huó dòng",
        "Later she realized she had an important family activity that morning."
      ],
      [
        "她提前告诉小明，两个人改到下午见面。",
        "tā tí qián gào su xiǎo míng liǎng ge rén gǎi dào xià wǔ jiàn miàn",
        "She told Xiaoming in advance, and they moved the meeting to the afternoon."
      ]
    ],
    "questions": [
      {
        "prompt": "为什么她要改时间？",
        "translation": "Why did she need to change the time?",
        "choices": [
          "有家庭活动",
          "不想见朋友",
          "没有车票"
        ],
        "answer": 0
      },
      {
        "prompt": "新的见面时间是什么？",
        "translation": "What is the new time?",
        "choices": [
          "星期五",
          "星期六下午",
          "星期天上午"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-people-04",
    "title": "一次误会",
    "translation": "A misunderstanding",
    "lines": [
      [
        "小明看到小雨没有回复消息，以为她生气了。",
        "xiǎo míng kàn dào xiǎo yǔ méi yǒu huí fù xiāo xi yǐ wéi tā shēng qì le",
        "Seeing that Xiaoyu had not replied, Xiaoming thought she was angry."
      ],
      [
        "第二天小雨解释，她的手机昨天没有电了。",
        "dì èr tiān xiǎo yǔ jiě shì tā de shǒu jī zuó tiān méi yǒu diàn le",
        "The next day Xiaoyu explained that her phone had run out of battery."
      ],
      [
        "小明明白了，两个人决定以后有问题就直接问。",
        "xiǎo míng míng bai le liǎng ge rén jué dìng yǐ hòu yǒu wèn tí jiù zhí jiē wèn",
        "Xiaoming understood, and they decided to ask directly when there was a problem in future."
      ]
    ],
    "questions": [
      {
        "prompt": "小明最初以为什么？",
        "translation": "What did Xiaoming initially think?",
        "choices": [
          "她在旅行",
          "她生气了",
          "她在学校"
        ],
        "answer": 1
      },
      {
        "prompt": "真正的原因是什么？",
        "translation": "What was the actual reason?",
        "choices": [
          "手机没有电",
          "她不认识他",
          "她没有手机"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-people-05",
    "title": "不同的兴趣",
    "translation": "Different interests",
    "lines": [
      [
        "小雨喜欢看电影，小明更喜欢户外活动。",
        "xiǎo yǔ xǐ huan kàn diàn yǐng xiǎo míng gèng xǐ huan hù wài huó dòng",
        "Xiaoyu likes films, while Xiaoming prefers outdoor activities."
      ],
      [
        "这个周末他们想一起度过，但不想只做一个人喜欢的事。",
        "zhè ge zhōu mò tā men xiǎng yī qǐ dù guò dàn bù xiǎng zhǐ zuò yī ge rén xǐ huan de shì",
        "They wanted to spend the weekend together without doing only what one of them liked."
      ],
      [
        "他们决定上午去公园，晚上去电影院。",
        "tā men jué dìng shàng wǔ qù gōng yuán wǎn shang qù diàn yǐng yuàn",
        "They decided to go to the park in the morning and the cinema in the evening."
      ]
    ],
    "questions": [
      {
        "prompt": "谁更喜欢户外活动？",
        "translation": "Who prefers outdoor activities?",
        "choices": [
          "小雨",
          "小明",
          "老师"
        ],
        "answer": 1
      },
      {
        "prompt": "他们晚上去哪里？",
        "translation": "Where do they go in the evening?",
        "choices": [
          "公园",
          "学校",
          "电影院"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-people-06",
    "title": "给家人的消息",
    "translation": "A message to family",
    "lines": [
      [
        "小雨到外地工作以后，不能每天和家人见面。",
        "xiǎo yǔ dào wài dì gōng zuò yǐ hòu bù néng měi tiān hé jiā rén jiàn miàn",
        "After moving away for work, Xiaoyu could not see her family every day."
      ],
      [
        "她每周日晚上都会和父母打视频电话。",
        "tā měi zhōu rì wǎn shang dōu huì hé fù mǔ dǎ shì pín diàn huà",
        "She video-calls her parents every Sunday evening."
      ],
      [
        "虽然距离很远，他们仍然能了解彼此的生活。",
        "suī rán jù lí hěn yuǎn tā men réng rán néng liǎo jiě bǐ cǐ de shēng huó",
        "Although they live far apart, they can still keep up with each other's lives."
      ]
    ],
    "questions": [
      {
        "prompt": "她什么时候和父母打电话？",
        "translation": "When does she call her parents?",
        "choices": [
          "每周日晚上",
          "每天早上",
          "每月一号"
        ],
        "answer": 0
      },
      {
        "prompt": "她为什么这样做？",
        "translation": "Why does she do this?",
        "choices": [
          "想买手机",
          "不能每天见家人",
          "需要工作"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-people-07",
    "title": "感谢同事",
    "translation": "Thanking a colleague",
    "lines": [
      [
        "小明第一次做一个新的工作任务，不知道怎么开始。",
        "xiǎo míng dì yī cì zuò yī ge xīn de gōng zuò rèn wu bù zhī dào zěn me kāi shǐ",
        "Xiaoming was doing a new work task for the first time and did not know how to start."
      ],
      [
        "同事花了二十分钟给他解释重要的步骤。",
        "tóng shì huā le èr shí fēn zhōng gěi tā jiě shì zhòng yào de bù zhòu",
        "A colleague spent twenty minutes explaining the important steps."
      ],
      [
        "任务完成以后，他给同事发了一条感谢的消息。",
        "rèn wu wán chéng yǐ hòu tā gěi tóng shì fā le yī tiáo gǎn xiè de xiāo xi",
        "After finishing the task, he sent his colleague a message of thanks."
      ]
    ],
    "questions": [
      {
        "prompt": "同事帮助了多久？",
        "translation": "How long did the colleague help?",
        "choices": [
          "五分钟",
          "二十分钟",
          "两个小时"
        ],
        "answer": 1
      },
      {
        "prompt": "任务完成后他做了什么？",
        "translation": "What did he do after completing the task?",
        "choices": [
          "发消息感谢同事",
          "取消任务",
          "买了电脑"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-people-08",
    "title": "认识新朋友",
    "translation": "Making new friends",
    "lines": [
      [
        "小雨来到一个新的城市，认识的人不多。",
        "xiǎo yǔ lái dào yī ge xīn de chéng shì rèn shi de rén bù duō",
        "Xiaoyu arrived in a new city and did not know many people."
      ],
      [
        "她参加了一个周末的读书活动，在那里认识了几位喜欢阅读的人。",
        "tā cān jiā le yī ge zhōu mò de dú shū huó dòng zài nà lǐ rèn shi le jǐ wèi xǐ huan yuè dú de rén",
        "She attended a weekend reading event and met several people who enjoyed reading."
      ],
      [
        "他们准备每个月一起讨论一本书。",
        "tā men zhǔn bèi měi ge yuè yī qǐ tǎo lùn yī běn shū",
        "They plan to discuss one book together every month."
      ]
    ],
    "questions": [
      {
        "prompt": "她参加了什么活动？",
        "translation": "What event did she attend?",
        "choices": [
          "足球比赛",
          "读书活动",
          "工作面试"
        ],
        "answer": 1
      },
      {
        "prompt": "他们计划多久讨论一本书？",
        "translation": "How often will they discuss a book?",
        "choices": [
          "每天",
          "每周",
          "每月"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-community-01",
    "title": "带自己的袋子",
    "translation": "Bringing a reusable bag",
    "lines": [
      [
        "小明发现每次买菜都会拿一个新的塑料袋。",
        "xiǎo míng fā xiàn měi cì mǎi cài dōu huì ná yī ge xīn de sù liào dài",
        "Xiaoming noticed that every time he bought vegetables he took a new plastic bag."
      ],
      [
        "他决定在自己的包里放一个可以重复使用的袋子。",
        "tā jué dìng zài zì jǐ de bāo lǐ fàng yī ge kě yǐ chóng fù shǐ yòng de dài zi",
        "He decided to keep a reusable bag inside his own bag."
      ],
      [
        "这样去市场的时候，他就不用每次拿新袋子了。",
        "zhè yàng qù shì chǎng de shí hou tā jiù bù yòng měi cì ná xīn dài zi le",
        "That way, he did not need a new bag each time he went to the market."
      ]
    ],
    "questions": [
      {
        "prompt": "他为什么带自己的袋子？",
        "translation": "Why does he bring his own bag?",
        "choices": [
          "不用每次拿新袋子",
          "为了装电脑",
          "为了去学校"
        ],
        "answer": 0
      },
      {
        "prompt": "他把袋子放在哪里？",
        "translation": "Where does he keep the bag?",
        "choices": [
          "车站",
          "自己的包里",
          "商店"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-community-02",
    "title": "社区的活动",
    "translation": "A community event",
    "lines": [
      [
        "周末，小雨参加了一个社区活动。",
        "zhōu mò xiǎo yǔ cān jiā le yī ge shè qū huó dòng",
        "At the weekend, Xiaoyu attended a community event."
      ],
      [
        "她和其他人一起清理公园里的垃圾。",
        "tā hé qí tā rén yī qǐ qīng lǐ gōng yuán lǐ de lā jī",
        "She and others cleaned up litter in the park."
      ],
      [
        "活动结束以后，公园看起来比以前干净多了。",
        "huó dòng jié shù yǐ hòu gōng yuán kàn qi lai bǐ yǐ qián gān jìng duō le",
        "After the event, the park looked much cleaner than before."
      ]
    ],
    "questions": [
      {
        "prompt": "活动在哪里进行？",
        "translation": "Where did the activity take place?",
        "choices": [
          "医院",
          "公园",
          "银行"
        ],
        "answer": 1
      },
      {
        "prompt": "他们做了什么？",
        "translation": "What did they do?",
        "choices": [
          "清理垃圾",
          "看电影",
          "买衣服"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-community-03",
    "title": "一起种花",
    "translation": "Planting flowers together",
    "lines": [
      [
        "小明家附近有一块很小的空地。",
        "xiǎo míng jiā fù jìn yǒu yī kuài hěn xiǎo de kòng dì",
        "There is a small empty space near Xiaoming's home."
      ],
      [
        "几位邻居决定一起在那里种花。",
        "jǐ wèi lín jū jué dìng yī qǐ zài nà lǐ zhòng huā",
        "Several neighbours decided to plant flowers there together."
      ],
      [
        "他们安排好每天谁来浇水，几个月后花开得很好。",
        "tā men ān pái hǎo měi tiān shéi lái jiāo shuǐ jǐ ge yuè hòu huā kāi de hěn hǎo",
        "They arranged who would water them each day, and a few months later the flowers were blooming well."
      ]
    ],
    "questions": [
      {
        "prompt": "邻居们决定做什么？",
        "translation": "What did the neighbours decide to do?",
        "choices": [
          "建房子",
          "种花",
          "开商场"
        ],
        "answer": 1
      },
      {
        "prompt": "他们每天安排谁做什么？",
        "translation": "What daily task did they assign?",
        "choices": [
          "浇水",
          "做饭",
          "买票"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "domain-community-04",
    "title": "二手书",
    "translation": "Second-hand books",
    "lines": [
      [
        "小雨家里有很多已经读过的书。",
        "xiǎo yǔ jiā lǐ yǒu hěn duō yǐ jīng dú guo de shū",
        "Xiaoyu has many books at home that she has already read."
      ],
      [
        "她不想把书扔掉，就把其中几本带到社区的换书活动。",
        "tā bù xiǎng bǎ shū rēng diào jiù bǎ qí zhōng jǐ běn dài dào shè qū de huàn shū huó dòng",
        "She did not want to throw them away, so she brought several to a community book exchange."
      ],
      [
        "她用两本旧书换到了一本自己一直想看的书。",
        "tā yòng liǎng běn jiù shū huàn dào le yī běn zì jǐ yī zhí xiǎng kàn de shū",
        "She exchanged two old books for one she had long wanted to read."
      ]
    ],
    "questions": [
      {
        "prompt": "她为什么带书去活动？",
        "translation": "Why did she bring books to the event?",
        "choices": [
          "不想扔掉",
          "要上课",
          "想学习数学"
        ],
        "answer": 0
      },
      {
        "prompt": "她换到了什么？",
        "translation": "What did she get in exchange?",
        "choices": [
          "一台电脑",
          "两张票",
          "一本想看的书"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-community-05",
    "title": "少开一次车",
    "translation": "One fewer car trip",
    "lines": [
      [
        "小明以前常常开车去附近的商店。",
        "xiǎo míng yǐ qián cháng cháng kāi chē qù fù jìn de shāng diàn",
        "Xiaoming used to drive to nearby shops often."
      ],
      [
        "他发现有一家商店离家只有十分钟的路。",
        "tā fā xiàn yǒu yī jiā shāng diàn lí jiā zhǐ yǒu shí fēn zhōng de lù",
        "He found there was a shop only a ten-minute walk from home."
      ],
      [
        "从那以后，天气好的时候他就走过去。",
        "cóng nà yǐ hòu tiān qì hǎo de shí hou tā jiù zǒu guo qu",
        "Since then, he walks there when the weather is good."
      ]
    ],
    "questions": [
      {
        "prompt": "那家商店离家多远？",
        "translation": "How far is the shop from home?",
        "choices": [
          "十分钟的路",
          "两小时的路",
          "一天的路"
        ],
        "answer": 0
      },
      {
        "prompt": "天气好时他怎么去？",
        "translation": "How does he go when the weather is good?",
        "choices": [
          "开车",
          "走路",
          "坐飞机"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-community-06",
    "title": "新的手机还是维修",
    "translation": "Repairing instead of replacing",
    "lines": [
      [
        "小雨的手机电池已经不能用很长时间。",
        "xiǎo yǔ de shǒu jī diàn chí yǐ jīng bù néng yòng hěn cháng shí jiān",
        "Xiaoyu's phone battery no longer lasted very long."
      ],
      [
        "她本来想买一部新手机，但是维修店说可以只换电池。",
        "tā běn lái xiǎng mǎi yī bù xīn shǒu jī dàn shì wéi xiū diàn shuō kě yǐ zhǐ huàn diàn chí",
        "She originally wanted a new phone, but the repair shop said she could replace just the battery."
      ],
      [
        "她比较了费用，最后决定先维修。",
        "tā bǐ jiào le fèi yòng zuì hòu jué dìng xiān wéi xiū",
        "She compared the costs and decided to repair it first."
      ]
    ],
    "questions": [
      {
        "prompt": "手机的哪个部分有问题？",
        "translation": "Which part of the phone has a problem?",
        "choices": [
          "屏幕",
          "电池",
          "耳机"
        ],
        "answer": 1
      },
      {
        "prompt": "她最终决定做什么？",
        "translation": "What did she finally decide?",
        "choices": [
          "买电脑",
          "买新手机",
          "先维修"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "domain-community-07",
    "title": "网上的信息",
    "translation": "Information online",
    "lines": [
      [
        "小明在网上看到一条关于城市交通的消息。",
        "xiǎo míng zài wǎng shàng kàn dào yī tiáo guān yú chéng shì jiāo tōng de xiāo xi",
        "Xiaoming saw a message online about city transport."
      ],
      [
        "他不确定消息是不是真的，所以先去查看官方通知。",
        "tā bù què dìng xiāo xi shì bu shì zhēn de suǒ yǐ xiān qù chá kàn guān fāng tōng zhī",
        "He was not sure the message was true, so he checked the official notice first."
      ],
      [
        "确认信息以后，他才把消息发给朋友。",
        "què rèn xìn xī yǐ hòu tā cái bǎ xiāo xi fā gěi péng you",
        "Only after verifying the information did he send it to his friends."
      ]
    ],
    "questions": [
      {
        "prompt": "他为什么查看官方通知？",
        "translation": "Why did he check the official notice?",
        "choices": [
          "不知道消息是不是真的",
          "想买书",
          "需要换手机"
        ],
        "answer": 0
      },
      {
        "prompt": "他什么时候发给朋友？",
        "translation": "When did he send it to friends?",
        "choices": [
          "确认以前",
          "确认以后",
          "从来没发"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "domain-community-08",
    "title": "一个小改变",
    "translation": "A small change",
    "lines": [
      [
        "小雨的同事常常忘记离开会议室时关灯。",
        "xiǎo yǔ de tóng shì cháng cháng wàng jì lí kāi huì yì shì shí guān dēng",
        "Xiaoyu's colleagues often forgot to switch off the lights when leaving the meeting room."
      ],
      [
        "她没有批评大家，而是在门口放了一张简单的提醒。",
        "tā méi yǒu pī píng dà jiā ér shì zài mén kǒu fàng le yī zhāng jiǎn dān de tí xǐng",
        "Instead of criticizing everyone, she put a simple reminder by the door."
      ],
      [
        "后来大家离开时更容易想起关灯了。",
        "hòu lái dà jiā lí kāi shí gèng róng yì xiǎng qǐ guān dēng le",
        "Later everyone found it easier to remember to turn off the lights when leaving."
      ]
    ],
    "questions": [
      {
        "prompt": "同事们常常忘记做什么？",
        "translation": "What did the colleagues often forget?",
        "choices": [
          "关灯",
          "买票",
          "关电脑"
        ],
        "answer": 0
      },
      {
        "prompt": "小雨用什么方法解决问题？",
        "translation": "How did Xiaoyu address the problem?",
        "choices": [
          "批评同事",
          "取消会议",
          "放一张提醒"
        ],
        "answer": 2
      }
    ]
  }
];

