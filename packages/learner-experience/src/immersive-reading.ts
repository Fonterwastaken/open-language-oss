import type {ReadingQuestion} from './reading-practice.js';
export const immersivePassages:readonly {id:string;title:string;translation:string;lines:readonly (readonly [string,string,string])[];questions:readonly ReadingQuestion[]}[]=[
  {
    "id": "xiaoyu-first-day",
    "title": "小雨的一天",
    "translation": "Xiaoyu’s first day",
    "lines": [
      [
        "小雨今天很忙。",
        "xiǎo yǔ jīn tiān hěn máng",
        "Xiaoyu is busy today."
      ],
      [
        "早上她先去学校，再去图书馆。",
        "zǎo shang tā xiān qù xué xiào zài qù tú shū guǎn",
        "In the morning she first goes to school, then to the library."
      ],
      [
        "她下午跟朋友一起学习中文。",
        "tā xià wǔ gēn péng you yī qǐ xué xí zhōng wén",
        "In the afternoon she studies Chinese with a friend."
      ],
      [
        "晚上她在家做饭。",
        "wǎn shang tā zài jiā zuò fàn",
        "In the evening she cooks at home."
      ],
      [
        "虽然她很累，但是她很开心。",
        "suī rán tā hěn lèi dàn shì tā hěn kāi xīn",
        "Although she is tired, she is happy."
      ]
    ],
    "questions": [
      {
        "prompt": "小雨早上先去哪里？",
        "translation": "Where does Xiaoyu go first in the morning?",
        "choices": [
          "学校",
          "图书馆",
          "家"
        ],
        "answer": 0
      },
      {
        "prompt": "她晚上做什么？",
        "translation": "What does she do in the evening?",
        "choices": [
          "学习中文",
          "做饭",
          "看电影"
        ],
        "answer": 1
      }
    ]
  },
  {
    "id": "xiaoming-weekend-story",
    "title": "小明的周末",
    "translation": "Xiaoming’s weekend",
    "lines": [
      [
        "小明周末不工作。",
        "xiǎo míng zhōu mò bù gōng zuò",
        "Xiaoming does not work this weekend."
      ],
      [
        "星期六上午，他打算去公园运动。",
        "xīng qī liù shàng wǔ tā dǎ suàn qù gōng yuán yùn dòng",
        "On Saturday morning he plans to exercise in the park."
      ],
      [
        "下午他要跟小雨见面。",
        "xià wǔ tā yào gēn xiǎo yǔ jiàn miàn",
        "In the afternoon he is going to meet Xiaoyu."
      ],
      [
        "他们想一起喝咖啡。",
        "tā men xiǎng yī qǐ hē kā fēi",
        "They want to have coffee together."
      ],
      [
        "星期天他准备在家休息。",
        "xīng qī tiān tā zhǔn bèi zài jiā xiū xi",
        "On Sunday he plans to rest at home."
      ]
    ],
    "questions": [
      {
        "prompt": "小明什么时候跟小雨见面？",
        "translation": "When will Xiaoming meet Xiaoyu?",
        "choices": [
          "星期六上午",
          "星期六下午",
          "星期天"
        ],
        "answer": 1
      },
      {
        "prompt": "星期天他打算做什么？",
        "translation": "What does he plan to do on Sunday?",
        "choices": [
          "运动",
          "学习",
          "休息"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "xiaoyu-train-story",
    "title": "去上海",
    "translation": "Xiaoyu travels to Shanghai",
    "lines": [
      [
        "小雨明天要去上海。",
        "xiǎo yǔ míng tiān yào qù shàng hǎi",
        "Xiaoyu is going to Shanghai tomorrow."
      ],
      [
        "她已经买了火车票。",
        "tā yǐ jīng mǎi le huǒ chē piào",
        "She has already bought a train ticket."
      ],
      [
        "她的家离车站很远。",
        "tā de jiā lí chē zhàn hěn yuǎn",
        "Her home is far from the station."
      ],
      [
        "她打算先坐地铁，再坐火车。",
        "tā dǎ suàn xiān zuò dì tiě zài zuò huǒ chē",
        "She plans to take the subway first, then the train."
      ],
      [
        "她希望下午到达上海。",
        "tā xī wàng xià wǔ dào dá shàng hǎi",
        "She hopes to arrive in Shanghai in the afternoon."
      ]
    ],
    "questions": [
      {
        "prompt": "小雨先坐什么车？",
        "translation": "Which transport does Xiaoyu plan to take first?",
        "choices": [
          "火车",
          "出租车",
          "地铁"
        ],
        "answer": 2
      },
      {
        "prompt": "她希望什么时候到上海？",
        "translation": "When does she hope to arrive?",
        "choices": [
          "下午",
          "早上",
          "晚上"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "xiaoyu-hotel-story",
    "title": "在酒店",
    "translation": "At the hotel",
    "lines": [
      [
        "小雨下午到了酒店。",
        "xiǎo yǔ xià wǔ dào le jiǔ diàn",
        "Xiaoyu arrived at the hotel in the afternoon."
      ],
      [
        "她预订了一个房间。",
        "tā yù dìng le yī ge fáng jiān",
        "She booked a room."
      ],
      [
        "房间在三楼，里面有一张床。",
        "fáng jiān zài sān lóu lǐ miàn yǒu yī zhāng chuáng",
        "The room is on the third floor and contains a bed."
      ],
      [
        "她觉得酒店很方便。",
        "tā jué de jiǔ diàn hěn fāng biàn",
        "She finds the hotel convenient."
      ],
      [
        "她准备明天早上去市场。",
        "tā zhǔn bèi míng tiān zǎo shang qù shì chǎng",
        "She plans to go to the market tomorrow morning."
      ]
    ],
    "questions": [
      {
        "prompt": "房间在几楼？",
        "translation": "Which floor is the room on?",
        "choices": [
          "一楼",
          "三楼",
          "五楼"
        ],
        "answer": 1
      },
      {
        "prompt": "小雨明天早上去哪里？",
        "translation": "Where will Xiaoyu go tomorrow morning?",
        "choices": [
          "机场",
          "医院",
          "市场"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "xiaoming-meal-story",
    "title": "一起吃饭",
    "translation": "Dinner together",
    "lines": [
      [
        "小明和小雨晚上一起去饭店。",
        "xiǎo míng hé xiǎo yǔ wǎn shang yī qǐ qù fàn diàn",
        "Xiaoming and Xiaoyu go to a restaurant together in the evening."
      ],
      [
        "小明想吃米饭和豆腐。",
        "xiǎo míng xiǎng chī mǐ fàn hé dòu fu",
        "Xiaoming wants rice and tofu."
      ],
      [
        "小雨想吃蔬菜，还想喝茶。",
        "xiǎo yǔ xiǎng chī shū cài hái xiǎng hē chá",
        "Xiaoyu wants vegetables and also wants tea."
      ],
      [
        "他们觉得豆腐很好吃。",
        "tā men jué de dòu fu hěn hǎo chī",
        "They think the tofu is delicious."
      ],
      [
        "然后，他们一起买单。",
        "rán hòu tā men yī qǐ mǎi dān",
        "Then they pay the bill together."
      ]
    ],
    "questions": [
      {
        "prompt": "谁想吃蔬菜？",
        "translation": "Who wants vegetables?",
        "choices": [
          "小明",
          "小雨",
          "服务员"
        ],
        "answer": 1
      },
      {
        "prompt": "他们觉得什么好吃？",
        "translation": "What do they find delicious?",
        "choices": [
          "米饭",
          "蔬菜",
          "豆腐"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "xiaoming-lost-key",
    "title": "钥匙在哪里？",
    "translation": "The missing key",
    "lines": [
      [
        "小明准备出门，但是他找不到钥匙。",
        "xiǎo míng zhǔn bèi chū mén dàn shì tā zhǎo bu dào yào shi",
        "Xiaoming is getting ready to leave, but cannot find his key."
      ],
      [
        "他先去卧室找。",
        "tā xiān qù wò shì zhǎo",
        "He first looks in the bedroom."
      ],
      [
        "然后，他去厨房找。",
        "rán hòu tā qù chú fáng zhǎo",
        "Then he looks in the kitchen."
      ],
      [
        "他终于在客厅找到了钥匙。",
        "tā zhōng yú zài kè tīng zhǎo dào le yào shi",
        "Finally he finds the key in the living room."
      ],
      [
        "现在他可以出门了。",
        "xiàn zài tā kě yǐ chū mén le",
        "Now he can leave."
      ]
    ],
    "questions": [
      {
        "prompt": "小明先在哪里找钥匙？",
        "translation": "Where does Xiaoming look first?",
        "choices": [
          "厨房",
          "卧室",
          "客厅"
        ],
        "answer": 1
      },
      {
        "prompt": "他在哪里找到了钥匙？",
        "translation": "Where does he finally find the key?",
        "choices": [
          "客厅",
          "学校",
          "厨房"
        ],
        "answer": 0
      }
    ]
  },
  {
    "id": "xiaoyu-health",
    "title": "小雨不舒服",
    "translation": "Xiaoyu feels unwell",
    "lines": [
      [
        "今天早上小雨觉得不舒服。",
        "jīn tiān zǎo shang xiǎo yǔ jué de bù shū fu",
        "Xiaoyu feels unwell this morning."
      ],
      [
        "她很累，头也有点儿疼。",
        "tā hěn lèi tóu yě yǒu diǎn er téng",
        "She is tired, and her head also aches a little."
      ],
      [
        "她给同事打电话。",
        "tā gěi tóng shì dǎ diàn huà",
        "She calls her colleague."
      ],
      [
        "她今天不去公司，在家休息。",
        "tā jīn tiān bù qù gōng sī zài jiā xiū xi",
        "Today she does not go to the company; she rests at home."
      ],
      [
        "下午她觉得好多了。",
        "xià wǔ tā jué de hǎo duō le",
        "In the afternoon she feels much better."
      ]
    ],
    "questions": [
      {
        "prompt": "小雨给谁打电话？",
        "translation": "Who does Xiaoyu call?",
        "choices": [
          "老师",
          "同事",
          "司机"
        ],
        "answer": 1
      },
      {
        "prompt": "她今天在哪里休息？",
        "translation": "Where does she rest today?",
        "choices": [
          "公司",
          "医院",
          "家"
        ],
        "answer": 2
      }
    ]
  },
  {
    "id": "xiaoming-language",
    "title": "学习的理由",
    "translation": "Why Xiaoming studies",
    "lines": [
      [
        "小明常常跟小雨练习中文。",
        "xiǎo míng cháng cháng gēn xiǎo yǔ liàn xí zhōng wén",
        "Xiaoming often practices Chinese with Xiaoyu."
      ],
      [
        "他觉得中文很有意思，但是有点儿难。",
        "tā jué de zhōng wén hěn yǒu yì si dàn shì yǒu diǎn er nán",
        "He thinks Chinese is interesting, but a little difficult."
      ],
      [
        "他希望能认识更多朋友。",
        "tā xī wàng néng rèn shi gèng duō péng you",
        "He hopes to meet more friends."
      ],
      [
        "他每天先复习，再学习中文。",
        "tā měi tiān xiān fù xí zài xué xí zhōng wén",
        "Every day he reviews first, then studies Chinese."
      ],
      [
        "明年他打算去中国旅行。",
        "míng nián tā dǎ suàn qù zhōng guó lǚ xíng",
        "Next year he plans to travel in China."
      ]
    ],
    "questions": [
      {
        "prompt": "小明每天先做什么？",
        "translation": "What does Xiaoming do first every day?",
        "choices": [
          "复习",
          "旅行",
          "运动"
        ],
        "answer": 0
      },
      {
        "prompt": "他明年打算去哪里？",
        "translation": "Where does he plan to go next year?",
        "choices": [
          "学校",
          "中国",
          "医院"
        ],
        "answer": 1
      }
    ]
  }
];

