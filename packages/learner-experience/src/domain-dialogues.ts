import type {Dialogue,Reply,Turn} from './dialogue.js';
import type {Mission} from './missions.js';
// Every branch is independently authored. The shared graph builder keeps the
// turn structure and goal matching consistent, not the language itself.
type Line=readonly [string,string,string,string];
type Answer=readonly [string,...string[]];
type Branch={id:string;goal:string;reply:Answer;partner:Line;second:Answer;follow:Line;third:Answer};
type Scenario={id:string;title:string;description:string;first:Line;branches:readonly Branch[];end:readonly [...Line,Answer]};
const scenarios:readonly Scenario[]=[
  {
    "id": "pharmacy-help",
    "title": "At the pharmacy",
    "description": "Describe a symptom and ask for help with medicine.",
    "first": [
      "您好，您哪里不舒服？",
      "Hello, where do you feel unwell?",
      "Describe your symptoms.",
      "我…"
    ],
    "branches": [
      {
        "id": "head",
        "goal": "Say your head hurts and ask to see a doctor.",
        "reply": [
          "My head hurts.",
          "我头疼",
          "头疼"
        ],
        "partner": [
          "您发烧了吗？",
          "Do you have a fever?",
          "Answer whether you have a fever.",
          "没有发烧 / 发烧了"
        ],
        "second": [
          "I don't have a fever.",
          "我没有发烧",
          "没有发烧",
          "没发烧"
        ],
        "follow": [
          "您需要去医院看看吗？",
          "Do you need to see a doctor?",
          "Say you want to see a doctor.",
          "我想去…"
        ],
        "third": [
          "I want to see a doctor.",
          "我想去看医生",
          "我想看医生",
          "我要去医院"
        ]
      },
      {
        "id": "cough",
        "goal": "Say you have a cough and ask for information about medicine.",
        "reply": [
          "I have a cough.",
          "我咳嗽",
          "我在咳嗽",
          "咳嗽"
        ],
        "partner": [
          "您咳嗽几天了？",
          "How many days have you been coughing?",
          "Say two days.",
          "两天"
        ],
        "second": [
          "Two days.",
          "咳嗽两天了",
          "两天了",
          "两天"
        ],
        "follow": [
          "您想了解什么？",
          "What would you like to know?",
          "Ask how to take the medicine.",
          "这个药怎么…"
        ],
        "third": [
          "How do I take this medicine?",
          "这个药怎么吃",
          "这个药要怎么吃",
          "怎么吃这个药"
        ]
      }
    ],
    "end": [
      "如果您不舒服，请去看医生。",
      "If you feel unwell, please see a doctor.",
      "Thank the pharmacist.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "谢谢",
        "好的谢谢"
      ]
    ]
  },
  {
    "id": "lost-property",
    "title": "Lost property",
    "description": "Report a lost item and explain where you last had it.",
    "first": [
      "您好，您丢了什么东西？",
      "Hello, what have you lost?",
      "Report your missing item.",
      "我丢了…"
    ],
    "branches": [
      {
        "id": "key",
        "goal": "Report a missing key, say you were at the hotel, and leave your contact information.",
        "reply": [
          "I lost my key.",
          "我丢了钥匙",
          "我的钥匙不见了",
          "钥匙丢了"
        ],
        "partner": [
          "您最后在哪里用过钥匙？",
          "Where did you last use the key?",
          "Say at the hotel.",
          "在酒店"
        ],
        "second": [
          "At the hotel.",
          "我在酒店用过",
          "在酒店",
          "我在酒店"
        ],
        "follow": [
          "请留下您的联系方式。",
          "Please leave your contact information.",
          "Offer your phone number.",
          "我可以给您…"
        ],
        "third": [
          "I can give you my phone number.",
          "我可以给您我的电话号码",
          "我给您电话号码",
          "我的电话号码可以给您"
        ]
      },
      {
        "id": "bag",
        "goal": "Report missing luggage, say you were on the train, and request a phone call.",
        "reply": [
          "I lost my luggage.",
          "我丢了行李",
          "我的行李不见了",
          "行李丢了"
        ],
        "partner": [
          "您最后在哪里看到行李？",
          "Where did you last see it?",
          "Say on the train.",
          "在火车上"
        ],
        "second": [
          "On the train.",
          "在火车上",
          "我在火车上看到的",
          "我在火车上"
        ],
        "follow": [
          "如果找到了，我们怎么联系您？",
          "If we find it, how should we contact you?",
          "Ask for a phone call.",
          "请给我打电话"
        ],
        "third": [
          "Please call me.",
          "请给我打电话",
          "给我打电话就可以",
          "请打电话给我"
        ]
      }
    ],
    "end": [
      "好的，我们会尽量帮您找。",
      "Okay, we will try to help you find it.",
      "Thank the staff member.",
      "谢谢",
      [
        "Thanks for helping.",
        "谢谢您的帮助",
        "谢谢你",
        "谢谢"
      ]
    ]
  },
  {
    "id": "ticket-office",
    "title": "At the ticket office",
    "description": "Choose a route and ticket type and confirm a departure.",
    "first": [
      "您好，您要买去哪里的票？",
      "Hello, where do you want to travel?",
      "Choose a destination.",
      "我想买去…的票"
    ],
    "branches": [
      {
        "id": "beijing",
        "goal": "Buy a one-way ticket to Beijing for the morning.",
        "reply": [
          "A ticket to Beijing.",
          "我想买去北京的票",
          "去北京的票",
          "我要去北京的票"
        ],
        "partner": [
          "您要单程票还是往返票？",
          "One-way or return?",
          "Choose one-way.",
          "我要单程票"
        ],
        "second": [
          "One-way.",
          "我要单程票",
          "单程票",
          "单程"
        ],
        "follow": [
          "您想上午还是下午出发？",
          "Would you like to depart in the morning or afternoon?",
          "Choose the morning.",
          "我想上午出发"
        ],
        "third": [
          "In the morning.",
          "我想上午出发",
          "上午出发",
          "上午"
        ]
      },
      {
        "id": "shanghai",
        "goal": "Buy a return ticket to Shanghai for the afternoon.",
        "reply": [
          "A ticket to Shanghai.",
          "我想买去上海的票",
          "去上海的票",
          "我要去上海的票"
        ],
        "partner": [
          "您需要往返票吗？",
          "Do you need a return ticket?",
          "Ask for a return ticket.",
          "我要往返票"
        ],
        "second": [
          "A return ticket.",
          "我要往返票",
          "往返票",
          "需要往返票"
        ],
        "follow": [
          "下午三点的车可以吗？",
          "Does the three p.m. train work?",
          "Accept three p.m.",
          "下午三点可以"
        ],
        "third": [
          "Three p.m. works.",
          "下午三点可以",
          "三点可以",
          "可以谢谢"
        ]
      }
    ],
    "end": [
      "请确认一下您的车票。",
      "Please check your ticket.",
      "Confirm and thank the clerk.",
      "没问题，谢谢",
      [
        "It is correct, thank you.",
        "没问题谢谢",
        "好的谢谢",
        "谢谢"
      ]
    ]
  },
  {
    "id": "checkout-bill",
    "title": "Checking out of a hotel",
    "description": "Check the bill and choose a payment method.",
    "first": [
      "您好，您今天要退房吗？",
      "Hello, are you checking out today?",
      "Say you are checking out or need more time.",
      "我要退房 / 我想…"
    ],
    "branches": [
      {
        "id": "checkout",
        "goal": "Check out, ask to see the bill, and pay by card.",
        "reply": [
          "I want to check out.",
          "我现在要退房",
          "我要退房",
          "现在退房"
        ],
        "partner": [
          "这是您的账单。",
          "Here is your bill.",
          "Ask to check it first.",
          "我可以先…吗"
        ],
        "second": [
          "May I check it first?",
          "我可以先看看账单吗",
          "我想先看看账单",
          "我先看看可以吗"
        ],
        "follow": [
          "您用现金还是信用卡？",
          "Cash or credit card?",
          "Choose credit card.",
          "用信用卡"
        ],
        "third": [
          "By credit card.",
          "我用信用卡",
          "信用卡",
          "用信用卡付钱"
        ]
      },
      {
        "id": "later",
        "goal": "Ask to stay until the afternoon, accept an extra charge, and pay cash.",
        "reply": [
          "Can I check out later?",
          "我可以晚一点退房吗",
          "我想下午退房",
          "可以下午退房吗"
        ],
        "partner": [
          "可以，但是需要多付一点钱。",
          "Yes, but there is an extra charge.",
          "Accept the extra charge.",
          "可以 / 没问题"
        ],
        "second": [
          "That is fine.",
          "没问题",
          "可以",
          "好的没问题"
        ],
        "follow": [
          "您想怎么付钱？",
          "How would you like to pay?",
          "Choose cash.",
          "用现金"
        ],
        "third": [
          "In cash.",
          "我用现金付钱",
          "现金",
          "用现金"
        ]
      }
    ],
    "end": [
      "好的，谢谢您。",
      "Okay, thank you.",
      "Respond politely.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "谢谢",
        "好的谢谢"
      ]
    ]
  },
  {
    "id": "return-shop",
    "title": "Returning a purchase",
    "description": "Explain a problem with an item and request an exchange or refund.",
    "first": [
      "您好，请问有什么问题？",
      "Hello, what is the problem?",
      "Explain why the item is unsuitable.",
      "这个…"
    ],
    "branches": [
      {
        "id": "size",
        "goal": "Explain the clothes are too small, ask for a larger size, and accept the exchange.",
        "reply": [
          "These clothes are too small.",
          "这件衣服太小了",
          "衣服太小",
          "这件太小了"
        ],
        "partner": [
          "您想换一件大一点的吗？",
          "Would you like a larger one?",
          "Ask for a larger one.",
          "我要大一点的"
        ],
        "second": [
          "I would like a larger one.",
          "我想换大一点的",
          "我要大一点的",
          "换一件大一点的"
        ],
        "follow": [
          "这件怎么样？",
          "How about this one?",
          "Accept it.",
          "这件可以"
        ],
        "third": [
          "This one works.",
          "这件可以",
          "这件很合适",
          "可以就这件"
        ]
      },
      {
        "id": "broken",
        "goal": "Explain the item is broken and request a refund.",
        "reply": [
          "This item does not work.",
          "这个东西不能用了",
          "这个东西有问题",
          "这个有问题"
        ],
        "partner": [
          "您想换一个新的吗？",
          "Would you like a new one instead?",
          "Decline the exchange.",
          "我不想换"
        ],
        "second": [
          "I don't want an exchange.",
          "我不想换",
          "不用换了",
          "不想换"
        ],
        "follow": [
          "那您想怎么办？",
          "Then what would you like to do?",
          "Request a refund.",
          "我想退款"
        ],
        "third": [
          "I would like a refund.",
          "我想退款",
          "我要退款",
          "可以退款吗"
        ]
      }
    ],
    "end": [
      "好的，我帮您处理。",
      "Okay, I will handle it for you.",
      "Thank the clerk.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "谢谢",
        "好的谢谢"
      ]
    ]
  },
  {
    "id": "meal-problem",
    "title": "A problem with an order",
    "description": "Explain that a meal is incorrect and request a practical solution.",
    "first": [
      "您好，这道菜有什么问题吗？",
      "Hello, is there a problem with this dish?",
      "Describe the issue.",
      "这个菜…"
    ],
    "branches": [
      {
        "id": "salty",
        "goal": "Explain the dish is too salty, request another dish, and accept it.",
        "reply": [
          "This dish is too salty.",
          "这个菜太咸了",
          "这道菜太咸",
          "太咸了"
        ],
        "partner": [
          "您想换一道菜吗？",
          "Would you like another dish?",
          "Ask to change it.",
          "我想换"
        ],
        "second": [
          "I would like another dish.",
          "我想换一道菜",
          "可以换一道菜吗",
          "我要换菜"
        ],
        "follow": [
          "我们给您换成豆腐，可以吗？",
          "Can we replace it with tofu?",
          "Accept the tofu.",
          "豆腐可以"
        ],
        "third": [
          "Tofu is fine.",
          "豆腐可以",
          "可以换豆腐",
          "好的豆腐"
        ]
      },
      {
        "id": "wrong",
        "goal": "Explain you ordered noodles, not rice, request noodles, and accept the wait.",
        "reply": [
          "I ordered noodles, not rice.",
          "我点的是面条不是米饭",
          "我要的是面条不是米饭",
          "我点了面条不是米饭"
        ],
        "partner": [
          "对不起，我们给您换。您要什么？",
          "Sorry, we will replace it. What do you want?",
          "Request noodles.",
          "我要面条"
        ],
        "second": [
          "Noodles, please.",
          "请给我面条",
          "我要面条",
          "换成面条"
        ],
        "follow": [
          "需要等十分钟，可以吗？",
          "It will take ten minutes. Is that okay?",
          "Agree to wait.",
          "可以等"
        ],
        "third": [
          "I can wait.",
          "我可以等",
          "可以等十分钟",
          "没问题"
        ]
      }
    ],
    "end": [
      "对不起，让您久等了。",
      "Sorry to have kept you waiting.",
      "Respond politely.",
      "没关系",
      [
        "No problem.",
        "没关系",
        "没事谢谢",
        "没事"
      ]
    ]
  },
  {
    "id": "meeting-change",
    "title": "Rescheduling a meeting",
    "description": "Negotiate an alternative time and confirm the new plan.",
    "first": [
      "我们明天上午开会，可以吗？",
      "Can we meet tomorrow morning?",
      "Accept or decline the morning.",
      "我有空 / 我没空"
    ],
    "branches": [
      {
        "id": "morning",
        "goal": "Accept the morning, choose ten o’clock, and meet at the office.",
        "reply": [
          "Tomorrow morning works.",
          "明天上午可以",
          "我明天上午有空",
          "上午可以"
        ],
        "partner": [
          "九点还是十点？",
          "Nine or ten o'clock?",
          "Choose ten.",
          "十点"
        ],
        "second": [
          "Ten o'clock.",
          "十点可以",
          "我们十点见",
          "十点"
        ],
        "follow": [
          "我们在哪里见面？",
          "Where shall we meet?",
          "Suggest the office.",
          "在公司"
        ],
        "third": [
          "At the company.",
          "我们在公司见面",
          "在公司见",
          "公司"
        ]
      },
      {
        "id": "afternoon",
        "goal": "Decline the morning, propose the afternoon, and confirm an online meeting.",
        "reply": [
          "I am busy tomorrow morning.",
          "明天上午我很忙",
          "我明天上午没空",
          "上午不行"
        ],
        "partner": [
          "那明天下午怎么样？",
          "How about tomorrow afternoon?",
          "Accept the afternoon.",
          "下午可以"
        ],
        "second": [
          "The afternoon works.",
          "明天下午可以",
          "下午可以",
          "下午没问题"
        ],
        "follow": [
          "我们在公司见面还是在网上开会？",
          "In the office or online?",
          "Choose online.",
          "在网上开会"
        ],
        "third": [
          "Let's meet online.",
          "我们在网上开会吧",
          "网上开会",
          "在网上开会"
        ]
      }
    ],
    "end": [
      "好的，时间已经确定了。",
      "Okay, the time is confirmed.",
      "Confirm the plan.",
      "到时候见",
      [
        "See you then.",
        "到时候见",
        "好的到时候见",
        "好再见"
      ]
    ]
  },
  {
    "id": "interview-job",
    "title": "A job interview",
    "description": "Discuss your interests and explain why you want the job.",
    "first": [
      "您好，请介绍一下自己。",
      "Hello, please introduce yourself.",
      "Say you are a student or an engineer.",
      "我是…"
    ],
    "branches": [
      {
        "id": "student",
        "goal": "Introduce yourself as a student interested in technology and available at weekends.",
        "reply": [
          "I am a student.",
          "我现在是学生",
          "我是一个学生",
          "我是学生"
        ],
        "partner": [
          "您对什么感兴趣？",
          "What are you interested in?",
          "Say technology.",
          "我对技术…"
        ],
        "second": [
          "I am interested in technology.",
          "我对技术感兴趣",
          "我对技术很感兴趣",
          "我喜欢技术"
        ],
        "follow": [
          "您周末可以工作吗？",
          "Can you work on weekends?",
          "Say that you can.",
          "周末可以"
        ],
        "third": [
          "I can work on weekends.",
          "我周末可以工作",
          "周末可以工作",
          "周末可以"
        ]
      },
      {
        "id": "engineer",
        "goal": "Introduce yourself as an engineer, mention your experience, and say you can start next week.",
        "reply": [
          "I am an engineer.",
          "我是工程师",
          "我是一名工程师",
          "我是做工程师工作的"
        ],
        "partner": [
          "您以前做过这个工作吗？",
          "Have you done this work before?",
          "Say you have experience.",
          "我有经验"
        ],
        "second": [
          "I have relevant experience.",
          "我有这个工作的经验",
          "我有相关经验",
          "我有经验"
        ],
        "follow": [
          "您什么时候可以开始工作？",
          "When can you start?",
          "Say next week.",
          "我下周…"
        ],
        "third": [
          "I can start next week.",
          "我下周可以开始工作",
          "下周可以开始",
          "下周"
        ]
      }
    ],
    "end": [
      "谢谢您的时间，我们会联系您。",
      "Thank you for your time; we will contact you.",
      "Thank the interviewer.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "谢谢",
        "好的谢谢"
      ]
    ]
  },
  {
    "id": "apartment-viewing",
    "title": "Looking for a room",
    "description": "Describe housing needs and ask about location and price.",
    "first": [
      "您好，您想找什么样的房间？",
      "Hello, what kind of room are you looking for?",
      "Describe a priority.",
      "我想找…"
    ],
    "branches": [
      {
        "id": "quiet",
        "goal": "Look for a quiet room near work and ask the monthly price.",
        "reply": [
          "I want a quiet room.",
          "我想找一个安静的房间",
          "我要安静的房间",
          "我想要安静的房间"
        ],
        "partner": [
          "您希望房间离哪里近？",
          "What should the room be close to?",
          "Say your company.",
          "离公司近"
        ],
        "second": [
          "Close to work.",
          "我希望离公司近",
          "离公司近",
          "离我公司近"
        ],
        "follow": [
          "这里有一个房间，很安静。",
          "There is a quiet room here.",
          "Ask the monthly rent.",
          "一个月多少钱"
        ],
        "third": [
          "How much per month?",
          "这个房间一个月多少钱",
          "一个月多少钱",
          "每个月多少钱"
        ]
      },
      {
        "id": "transport",
        "goal": "Find a room near a subway station, ask whether there is air conditioning, and ask to see the room.",
        "reply": [
          "I want a room near a subway station.",
          "我想找离地铁站近的房间",
          "我想住在地铁站附近",
          "我要地铁站附近的房间"
        ],
        "partner": [
          "这个房间离地铁站很近。",
          "This room is close to the subway station.",
          "Ask whether there is air conditioning.",
          "有空调吗"
        ],
        "second": [
          "Is there air conditioning?",
          "房间里有空调吗",
          "有空调吗",
          "这个房间有空调吗"
        ],
        "follow": [
          "有空调。您还有什么问题？",
          "There is air conditioning. Any other questions?",
          "Ask to see the room.",
          "我可以看看…吗"
        ],
        "third": [
          "Can I see the room?",
          "我可以看看房间吗",
          "可以看房间吗",
          "我想看看房间"
        ]
      }
    ],
    "end": [
      "没问题，我们可以再联系。",
      "No problem; we can stay in touch.",
      "Thank the agent.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "谢谢",
        "好的谢谢"
      ]
    ]
  },
  {
    "id": "technical-help",
    "title": "Getting technical help",
    "description": "Explain a computer or phone issue and ask for assistance.",
    "first": [
      "您的设备有什么问题？",
      "What is wrong with your device?",
      "Describe the problem.",
      "我的…"
    ],
    "branches": [
      {
        "id": "network",
        "goal": "Say the computer cannot connect to the internet, try restarting, and confirm it now works.",
        "reply": [
          "My computer cannot connect to the internet.",
          "我的电脑不能上网",
          "电脑不能连接网络",
          "电脑不能上网"
        ],
        "partner": [
          "您可以先重新打开电脑。",
          "First, try restarting the computer.",
          "Agree to try.",
          "我试试"
        ],
        "second": [
          "I will try.",
          "好我试试",
          "我先试试",
          "我试一下"
        ],
        "follow": [
          "现在可以上网了吗？",
          "Can you go online now?",
          "Say it works.",
          "现在可以了"
        ],
        "third": [
          "It works now.",
          "现在可以上网了",
          "现在可以了",
          "可以了"
        ]
      },
      {
        "id": "battery",
        "goal": "Say the phone has no power, request a charger, and thank the helper.",
        "reply": [
          "My phone has no power.",
          "我的手机没电了",
          "手机没电了",
          "我的手机没有电了"
        ],
        "partner": [
          "您有充电器吗？",
          "Do you have a charger?",
          "Say you do not have one.",
          "我没有充电器"
        ],
        "second": [
          "I do not have a charger.",
          "我没有充电器",
          "没有充电器",
          "没有"
        ],
        "follow": [
          "我这里有一个。您需要吗？",
          "I have one here. Do you need it?",
          "Ask to borrow it.",
          "我可以借…吗"
        ],
        "third": [
          "May I borrow it?",
          "我可以借你的充电器吗",
          "可以借我吗",
          "我想借充电器"
        ]
      }
    ],
    "end": [
      "好的，希望能帮到您。",
      "Okay, I hope that helps.",
      "Thank the helper.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您的帮助",
        "谢谢你",
        "谢谢"
      ]
    ]
  },
  {
    "id": "airport-checkin",
    "title": "Airport check-in",
    "description": "Check baggage and choose a seat.",
    "first": [
      "您好，请出示您的护照。",
      "Hello, please show your passport.",
      "Hand over your passport and state whether you have checked baggage.",
      "这是我的护照…"
    ],
    "branches": [
      {
        "id": "bag",
        "goal": "Check a suitcase and choose a window seat.",
        "reply": [
          "Here is my passport. I have a suitcase to check.",
          "这是我的护照我有一个行李箱要托运",
          "我有行李要托运"
        ],
        "partner": [
          "您只有一个行李箱吗？",
          "Do you have only one suitcase?",
          "Confirm one suitcase.",
          "对只有一个"
        ],
        "second": [
          "Yes, only one.",
          "对只有一个",
          "是的一个"
        ],
        "follow": [
          "您想坐靠窗还是靠过道的位置？",
          "Window or aisle seat?",
          "Request a window seat.",
          "我想坐…"
        ],
        "third": [
          "A window seat, please.",
          "我想坐靠窗的位置",
          "请给我靠窗的座位"
        ]
      },
      {
        "id": "no-bag",
        "goal": "Say you have no checked baggage and choose an aisle seat.",
        "reply": [
          "Here is my passport. No checked baggage.",
          "这是我的护照我没有托运行李",
          "我没有行李要托运"
        ],
        "partner": [
          "您只有一个随身的包吗？",
          "Do you have just one carry-on bag?",
          "Confirm your carry-on.",
          "对"
        ],
        "second": [
          "Yes, just this bag.",
          "对只有这个包",
          "是的就这个包"
        ],
        "follow": [
          "您想要靠过道的座位吗？",
          "Would you like an aisle seat?",
          "Accept an aisle seat.",
          "我要…"
        ],
        "third": [
          "An aisle seat, please.",
          "我要靠过道的座位",
          "靠过道的可以"
        ]
      }
    ],
    "end": [
      "这是您的登机牌。",
      "Here is your boarding pass.",
      "Thank the staff member.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "谢谢"
      ]
    ]
  },
  {
    "id": "airport-delay",
    "title": "A delayed flight",
    "description": "Find out the new departure time or ask about another flight.",
    "first": [
      "您的航班延误了。",
      "Your flight is delayed.",
      "Ask for a new departure time or another flight.",
      "请问…"
    ],
    "branches": [
      {
        "id": "time",
        "goal": "Ask when the flight leaves, check the gate, and accept the update.",
        "reply": [
          "When will it depart now?",
          "现在几点起飞",
          "请问什么时候起飞"
        ],
        "partner": [
          "预计晚上八点起飞。",
          "It is expected to depart at eight tonight.",
          "Ask which gate to use.",
          "在哪个登机口"
        ],
        "second": [
          "Which gate?",
          "请问在哪个登机口",
          "是哪个登机口"
        ],
        "follow": [
          "还是十二号登机口。",
          "It is still gate twelve.",
          "Confirm gate twelve.",
          "十二号"
        ],
        "third": [
          "Okay, gate twelve.",
          "好的十二号登机口",
          "明白了十二号"
        ]
      },
      {
        "id": "other",
        "goal": "Ask for another flight and confirm its price before deciding.",
        "reply": [
          "Is there another flight?",
          "还有别的航班吗",
          "可以换一个航班吗"
        ],
        "partner": [
          "下午六点还有一个航班。",
          "There is another flight at six p.m.",
          "Ask whether it costs extra.",
          "需要多付钱吗"
        ],
        "second": [
          "Do I need to pay extra?",
          "需要多付钱吗",
          "要加钱吗"
        ],
        "follow": [
          "不需要多付钱。",
          "There is no extra charge.",
          "Accept the six p.m. flight.",
          "我想换…"
        ],
        "third": [
          "Please change me to the six p.m. flight.",
          "请帮我换成下午六点的航班",
          "我想换六点的航班"
        ]
      }
    ],
    "end": [
      "好的，请留意机场通知。",
      "Okay, please watch for airport announcements.",
      "Acknowledge the instruction.",
      "好的",
      [
        "Okay, thank you.",
        "好的谢谢",
        "我知道了谢谢"
      ]
    ]
  },
  {
    "id": "taxi-ride",
    "title": "Taking a taxi",
    "description": "Give a destination and negotiate a route.",
    "first": [
      "您好，您要去哪里？",
      "Hello, where are you going?",
      "Choose a destination.",
      "我要去…"
    ],
    "branches": [
      {
        "id": "hotel",
        "goal": "Go to the hotel and ask to use the quickest route.",
        "reply": [
          "I am going to this hotel.",
          "我要去这家酒店",
          "请送我去这个酒店"
        ],
        "partner": [
          "您想走高速公路吗？",
          "Would you like to take the expressway?",
          "Ask whether it is faster.",
          "这样更快吗"
        ],
        "second": [
          "Is that faster?",
          "走高速公路更快吗",
          "这样会快一点吗"
        ],
        "follow": [
          "对，现在市区很堵。",
          "Yes, the city roads are congested now.",
          "Accept the expressway.",
          "那就…"
        ],
        "third": [
          "Then let's take the expressway.",
          "那就走高速公路吧",
          "好走高速"
        ]
      },
      {
        "id": "station",
        "goal": "Go to the station and say you need to arrive by ten.",
        "reply": [
          "Please take me to the station.",
          "请送我去火车站",
          "我要去火车站"
        ],
        "partner": [
          "您几点的火车？",
          "What time is your train?",
          "Say you need to arrive before ten.",
          "十点以前…"
        ],
        "second": [
          "I need to arrive before ten.",
          "我得十点以前到",
          "我需要十点以前到车站"
        ],
        "follow": [
          "大约二十分钟就能到。",
          "We can get there in about twenty minutes.",
          "Agree to leave now.",
          "现在走吧"
        ],
        "third": [
          "Let's go now.",
          "好的现在走吧",
          "那我们走吧"
        ]
      }
    ],
    "end": [
      "好的，请系好安全带。",
      "Okay, please fasten your seat belt.",
      "Acknowledge.",
      "好的",
      [
        "Okay.",
        "好的",
        "好谢谢"
      ]
    ]
  },
  {
    "id": "bus-route",
    "title": "On a city bus",
    "description": "Check whether a bus serves your stop.",
    "first": [
      "您好，您要去哪儿？",
      "Hello, where are you going?",
      "State where you want to go.",
      "我要去…"
    ],
    "branches": [
      {
        "id": "museum",
        "goal": "Find the museum and ask the driver to tell you when to get off.",
        "reply": [
          "I am going to the museum.",
          "我要去博物馆",
          "我想去博物馆"
        ],
        "partner": [
          "这辆车可以到博物馆。",
          "This bus goes to the museum.",
          "Ask how many stops.",
          "还有几站"
        ],
        "second": [
          "How many stops?",
          "还有几站",
          "到博物馆还有几站"
        ],
        "follow": [
          "还有四站。",
          "Four more stops.",
          "Ask to be told at the stop.",
          "到了请告诉我"
        ],
        "third": [
          "Please tell me when we arrive.",
          "到了请告诉我",
          "到博物馆请叫我"
        ]
      },
      {
        "id": "library",
        "goal": "Find out where to change buses for the library.",
        "reply": [
          "I want to go to the library.",
          "我要去图书馆",
          "我想去图书馆"
        ],
        "partner": [
          "您需要换一辆车。",
          "You need to change buses.",
          "Ask where to change.",
          "在哪里换车"
        ],
        "second": [
          "Where do I change buses?",
          "我在哪里换车",
          "在哪里换车"
        ],
        "follow": [
          "在下一站换五路车。",
          "Change to bus five at the next stop.",
          "Confirm bus five.",
          "五路车"
        ],
        "third": [
          "So bus five at the next stop.",
          "下一站换五路车对吗",
          "好的五路车"
        ]
      }
    ],
    "end": [
      "没问题，请坐好。",
      "No problem; please sit safely.",
      "Thank the driver.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "谢谢"
      ]
    ]
  },
  {
    "id": "bank-counter",
    "title": "At a bank counter",
    "description": "Ask about exchanging money or withdrawing cash.",
    "first": [
      "您好，请问您需要什么服务？",
      "Hello, what service do you need?",
      "State your request.",
      "我想…"
    ],
    "branches": [
      {
        "id": "exchange",
        "goal": "Ask to exchange dollars into yuan and check the rate.",
        "reply": [
          "I want to exchange dollars into yuan.",
          "我想把美元换成人民币",
          "我想换人民币"
        ],
        "partner": [
          "您想换多少美元？",
          "How many dollars do you want to exchange?",
          "Say one hundred dollars.",
          "一百美元"
        ],
        "second": [
          "One hundred dollars.",
          "我想换一百美元",
          "一百美元"
        ],
        "follow": [
          "您还有什么问题吗？",
          "Do you have any other questions?",
          "Ask the exchange rate.",
          "汇率是多少"
        ],
        "third": [
          "What is the exchange rate today?",
          "今天的汇率是多少",
          "请问汇率是多少"
        ]
      },
      {
        "id": "withdraw",
        "goal": "Ask to withdraw five hundred yuan and check whether there is a fee.",
        "reply": [
          "I want to withdraw cash.",
          "我想取现金",
          "我想取钱"
        ],
        "partner": [
          "您要取多少钱？",
          "How much would you like to withdraw?",
          "Say five hundred yuan.",
          "五百块"
        ],
        "second": [
          "Five hundred yuan.",
          "我想取五百元",
          "五百块钱"
        ],
        "follow": [
          "好的，请出示银行卡。",
          "Okay, please show your bank card.",
          "Ask whether there is a service fee.",
          "有手续费吗"
        ],
        "third": [
          "Is there a fee?",
          "请问有手续费吗",
          "需要付手续费吗"
        ]
      }
    ],
    "end": [
      "好的，我帮您办理。",
      "Okay, I will help you process it.",
      "Thank the clerk.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "谢谢"
      ]
    ]
  },
  {
    "id": "post-office",
    "title": "At the post office",
    "description": "Send a letter or a parcel.",
    "first": [
      "您好，您想寄什么？",
      "Hello, what do you want to send?",
      "Choose a letter or parcel.",
      "我想寄…"
    ],
    "branches": [
      {
        "id": "letter",
        "goal": "Send a letter abroad and ask how long delivery takes.",
        "reply": [
          "I want to send a letter.",
          "我想寄一封信",
          "我要寄信"
        ],
        "partner": [
          "您想寄到哪个国家？",
          "Which country do you want to send it to?",
          "Say Poland.",
          "寄到波兰"
        ],
        "second": [
          "To Poland.",
          "我想寄到波兰",
          "寄到波兰"
        ],
        "follow": [
          "好的，这是国际邮件。",
          "Okay, that is international mail.",
          "Ask how long it takes.",
          "要多久"
        ],
        "third": [
          "How long will it take to arrive?",
          "大概要多久才能到",
          "请问需要多久"
        ]
      },
      {
        "id": "parcel",
        "goal": "Send a parcel to Shanghai and ask for tracking.",
        "reply": [
          "I want to send a parcel.",
          "我想寄一个包裹",
          "我要寄包裹"
        ],
        "partner": [
          "这个包裹寄到哪里？",
          "Where is this parcel going?",
          "Say Shanghai.",
          "寄到上海"
        ],
        "second": [
          "To Shanghai.",
          "寄到上海",
          "我想寄到上海"
        ],
        "follow": [
          "我们可以帮您寄快递。",
          "We can send it by express delivery.",
          "Ask for a tracking number.",
          "有单号吗"
        ],
        "third": [
          "Is there a tracking number?",
          "请问有快递单号吗",
          "可以给我单号吗"
        ]
      }
    ],
    "end": [
      "好的，请填写这张表。",
      "Okay, please fill in this form.",
      "Confirm you will fill it in.",
      "好的",
      [
        "Okay, thank you.",
        "好的谢谢",
        "好我来填"
      ]
    ]
  },
  {
    "id": "market-bargain",
    "title": "Buying fruit at a market",
    "description": "Ask quantities and negotiate a price.",
    "first": [
      "您好，您想买什么水果？",
      "Hello, what fruit would you like?",
      "Choose fruit.",
      "我想买…"
    ],
    "branches": [
      {
        "id": "apple",
        "goal": "Buy apples and ask for a lower price.",
        "reply": [
          "I would like apples.",
          "我想买苹果",
          "我要苹果"
        ],
        "partner": [
          "您要多少斤苹果？",
          "How many jin of apples?",
          "Say two jin.",
          "两斤"
        ],
        "second": [
          "Two jin.",
          "我要两斤",
          "两斤苹果"
        ],
        "follow": [
          "一共十二块钱。",
          "Twelve yuan in total.",
          "Ask whether it can be cheaper.",
          "能便宜一点吗"
        ],
        "third": [
          "Could it be a little cheaper?",
          "能便宜一点吗",
          "可以便宜点吗"
        ]
      },
      {
        "id": "banana",
        "goal": "Buy bananas, choose one jin, and request a bag.",
        "reply": [
          "I would like bananas.",
          "我想买香蕉",
          "我要香蕉"
        ],
        "partner": [
          "您想买几斤？",
          "How many jin would you like?",
          "Say one jin.",
          "一斤"
        ],
        "second": [
          "One jin.",
          "我要一斤",
          "一斤香蕉"
        ],
        "follow": [
          "好的，六块钱。",
          "Okay, six yuan.",
          "Ask for a bag.",
          "给我一个袋子"
        ],
        "third": [
          "A bag, please.",
          "请给我一个袋子",
          "可以给我一个袋子吗"
        ]
      }
    ],
    "end": [
      "好，给您。",
      "Here you are.",
      "Thank the seller.",
      "谢谢",
      [
        "Thank you.",
        "谢谢",
        "谢谢您"
      ]
    ]
  },
  {
    "id": "clothing-fit",
    "title": "Trying on clothes",
    "description": "Choose size or colour and ask to try something on.",
    "first": [
      "您好，您想看看什么衣服？",
      "Hello, what clothing would you like to look at?",
      "Choose an item.",
      "我想看看…"
    ],
    "branches": [
      {
        "id": "shirt",
        "goal": "Find a white shirt and ask to try a large size.",
        "reply": [
          "I would like to look at shirts.",
          "我想看看衬衫",
          "我想买衬衫"
        ],
        "partner": [
          "您喜欢什么颜色？",
          "What colour do you like?",
          "Say white.",
          "白色的"
        ],
        "second": [
          "White, please.",
          "我要白色的",
          "我喜欢白色"
        ],
        "follow": [
          "这件有大号。",
          "This one is available in a large size.",
          "Ask to try it on.",
          "可以试穿吗"
        ],
        "third": [
          "May I try it on?",
          "我可以试穿这件吗",
          "可以试穿吗"
        ]
      },
      {
        "id": "coat",
        "goal": "Find a black coat and ask about a smaller size.",
        "reply": [
          "I would like to look at coats.",
          "我想看看外套",
          "我想买外套"
        ],
        "partner": [
          "您觉得这件黑色的怎么样？",
          "What do you think of this black one?",
          "Say you like it.",
          "我喜欢"
        ],
        "second": [
          "I like this one.",
          "我喜欢这件",
          "这件很好看"
        ],
        "follow": [
          "这件是中号。",
          "This one is medium.",
          "Ask whether there is a smaller size.",
          "有小一点的吗"
        ],
        "third": [
          "Is there a smaller size?",
          "有小一点的吗",
          "有小号吗"
        ]
      }
    ],
    "end": [
      "好的，我帮您找一下。",
      "Okay, I will look for one.",
      "Thank the clerk.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "谢谢"
      ]
    ]
  },
  {
    "id": "haircut",
    "title": "At the hairdresser",
    "description": "Explain how you want your hair cut.",
    "first": [
      "您好，今天想怎么剪？",
      "Hello, how would you like your hair cut today?",
      "State your preference.",
      "我想…"
    ],
    "branches": [
      {
        "id": "short",
        "goal": "Ask for short hair, leave the top longer, and confirm.",
        "reply": [
          "I want a short haircut.",
          "我想剪短一点",
          "请帮我剪短"
        ],
        "partner": [
          "上面也剪短吗？",
          "Should I cut the top short as well?",
          "Keep the top longer.",
          "上面留长一点"
        ],
        "second": [
          "Leave the top a little longer.",
          "上面留长一点",
          "上面不要剪太短"
        ],
        "follow": [
          "两边剪短一点，可以吗？",
          "Can I cut the sides a little shorter?",
          "Agree to the sides.",
          "两边可以"
        ],
        "third": [
          "Yes, shorter on the sides.",
          "可以两边剪短一点",
          "两边可以剪短"
        ]
      },
      {
        "id": "trim",
        "goal": "Ask for a small trim and no change of style.",
        "reply": [
          "Just trim it a little.",
          "我只想剪一点点",
          "稍微剪一点就好"
        ],
        "partner": [
          "您想换个发型吗？",
          "Would you like a new hairstyle?",
          "Decline a new style.",
          "不用换"
        ],
        "second": [
          "No, keep the same style.",
          "不用换发型",
          "不要换发型"
        ],
        "follow": [
          "我只帮您修一下发尾。",
          "I will just trim the ends.",
          "Confirm that is right.",
          "对"
        ],
        "third": [
          "Yes, that is fine.",
          "对这样就好",
          "好的就这样"
        ]
      }
    ],
    "end": [
      "明白了，我们开始吧。",
      "Understood, let's begin.",
      "Agree.",
      "好的",
      [
        "Okay, thank you.",
        "好的谢谢",
        "好"
      ]
    ]
  },
  {
    "id": "laundry-service",
    "title": "Laundry service",
    "description": "Ask about washing or ironing and collection time.",
    "first": [
      "您好，需要洗什么衣服？",
      "Hello, what clothing needs washing?",
      "State what service you need.",
      "我想…"
    ],
    "branches": [
      {
        "id": "wash",
        "goal": "Ask to wash two shirts and collect them tomorrow.",
        "reply": [
          "I want to wash two shirts.",
          "我想洗两件衬衫",
          "请帮我洗两件衬衫"
        ],
        "partner": [
          "您什么时候来取？",
          "When will you collect them?",
          "Say tomorrow.",
          "明天来取"
        ],
        "second": [
          "I will collect them tomorrow.",
          "我明天来取",
          "明天取"
        ],
        "follow": [
          "明天下午可以拿。",
          "They will be ready tomorrow afternoon.",
          "Confirm the afternoon.",
          "下午可以"
        ],
        "third": [
          "Tomorrow afternoon works.",
          "明天下午可以",
          "好的下午来"
        ]
      },
      {
        "id": "iron",
        "goal": "Ask to iron a jacket and collect it this evening.",
        "reply": [
          "I want to have this jacket ironed.",
          "我想熨一下这件外套",
          "请帮我熨这件外套"
        ],
        "partner": [
          "您今天就需要吗？",
          "Do you need it today?",
          "Say yes, this evening.",
          "今天晚上"
        ],
        "second": [
          "Yes, this evening.",
          "对今天晚上需要",
          "今天晚上要用"
        ],
        "follow": [
          "晚上七点可以取。",
          "You can collect it at seven tonight.",
          "Accept seven.",
          "七点可以"
        ],
        "third": [
          "Seven is fine.",
          "七点可以",
          "好晚上七点来"
        ]
      }
    ],
    "end": [
      "好的，请保留这张收据。",
      "Okay, please keep this receipt.",
      "Thank the clerk.",
      "谢谢",
      [
        "Thank you.",
        "谢谢",
        "好的谢谢"
      ]
    ]
  },
  {
    "id": "library-loan",
    "title": "At the library",
    "description": "Borrow or return books and confirm the rules.",
    "first": [
      "您好，您要借书还是还书？",
      "Hello, are you borrowing or returning books?",
      "State your purpose.",
      "我想…"
    ],
    "branches": [
      {
        "id": "borrow",
        "goal": "Borrow a Chinese book and ask when it must be returned.",
        "reply": [
          "I want to borrow a book.",
          "我想借一本书",
          "我要借书"
        ],
        "partner": [
          "您想借哪一类书？",
          "What kind of book would you like?",
          "Say Chinese-language learning books.",
          "中文学习的书"
        ],
        "second": [
          "A book for learning Chinese.",
          "我想借学习中文的书",
          "中文学习的书"
        ],
        "follow": [
          "这里有一本很适合您。",
          "Here is one that suits you.",
          "Ask when to return it.",
          "什么时候还"
        ],
        "third": [
          "When do I have to return it?",
          "我什么时候要还书",
          "请问什么时候还"
        ]
      },
      {
        "id": "return",
        "goal": "Return a book and ask whether you can borrow another.",
        "reply": [
          "I want to return this book.",
          "我想还这本书",
          "我要还书"
        ],
        "partner": [
          "这本书没有过期。",
          "This book is not overdue.",
          "Ask to borrow another.",
          "可以再借一本吗"
        ],
        "second": [
          "May I borrow another book?",
          "我可以再借一本吗",
          "可以再借一本书吗"
        ],
        "follow": [
          "当然可以，您有借书证吗？",
          "Of course. Do you have a library card?",
          "Say yes.",
          "我有"
        ],
        "third": [
          "Yes, I have a library card.",
          "我有借书证",
          "有的"
        ]
      }
    ],
    "end": [
      "好的，祝您阅读愉快。",
      "Okay, enjoy your reading.",
      "Thank the librarian.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "谢谢"
      ]
    ]
  },
  {
    "id": "course-enrolment",
    "title": "Enrolling in a class",
    "description": "Choose a course schedule and ask about payment.",
    "first": [
      "您好，您想报名什么课程？",
      "Hello, which course would you like to enroll in?",
      "Choose a class.",
      "我想报名…"
    ],
    "branches": [
      {
        "id": "chinese",
        "goal": "Enroll in a Chinese course on weekends and ask the price.",
        "reply": [
          "I want to enroll in a Chinese course.",
          "我想报名中文课",
          "我想参加中文课程"
        ],
        "partner": [
          "您平时有空还是周末有空？",
          "Are you free on weekdays or weekends?",
          "Choose weekends.",
          "周末有空"
        ],
        "second": [
          "I am free at weekends.",
          "我周末有空",
          "周末可以"
        ],
        "follow": [
          "周六有一个初级班。",
          "There is a beginner class on Saturday.",
          "Ask the tuition fee.",
          "学费多少钱"
        ],
        "third": [
          "How much is the tuition?",
          "请问学费多少钱",
          "这个课程多少钱"
        ]
      },
      {
        "id": "cooking",
        "goal": "Enroll in a cooking class and choose the evening.",
        "reply": [
          "I want to learn cooking.",
          "我想报名做饭的课程",
          "我想学做饭"
        ],
        "partner": [
          "您想上午还是晚上上课？",
          "Morning or evening class?",
          "Choose evening.",
          "晚上上课"
        ],
        "second": [
          "I want an evening class.",
          "我想晚上上课",
          "晚上可以"
        ],
        "follow": [
          "星期四晚上有课。",
          "There is a class on Thursday evening.",
          "Confirm Thursday.",
          "星期四可以"
        ],
        "third": [
          "Thursday is fine.",
          "星期四晚上可以",
          "星期四可以"
        ]
      }
    ],
    "end": [
      "好的，我给您发报名信息。",
      "Okay, I will send the registration information.",
      "Thank the coordinator.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "好的谢谢"
      ]
    ]
  },
  {
    "id": "school-absence",
    "title": "Explaining an absence",
    "description": "Explain why you missed class and arrange missed work.",
    "first": [
      "你昨天为什么没来上课？",
      "Why didn't you come to class yesterday?",
      "Explain an absence.",
      "因为…"
    ],
    "branches": [
      {
        "id": "ill",
        "goal": "Explain you were ill, say you feel better, and ask about homework.",
        "reply": [
          "I was ill yesterday.",
          "我昨天生病了",
          "因为我昨天生病了"
        ],
        "partner": [
          "你今天好一点了吗？",
          "Are you feeling better today?",
          "Say you feel better.",
          "好多了"
        ],
        "second": [
          "Much better, thank you.",
          "我今天好多了谢谢",
          "好多了谢谢"
        ],
        "follow": [
          "那你可以补一下昨天的内容。",
          "Then you can catch up on yesterday's material.",
          "Ask what homework there was.",
          "昨天有什么作业"
        ],
        "third": [
          "What homework was there yesterday?",
          "昨天有什么作业",
          "请问昨天的作业是什么"
        ]
      },
      {
        "id": "appointment",
        "goal": "Explain you had an appointment, apologize, and ask for class notes.",
        "reply": [
          "I had an appointment yesterday.",
          "我昨天有一个约会",
          "我昨天有事"
        ],
        "partner": [
          "下次请提前告诉我。",
          "Please tell me in advance next time.",
          "Apologize and agree.",
          "对不起下次…"
        ],
        "second": [
          "Sorry, I will tell you in advance next time.",
          "对不起下次我会提前告诉您",
          "对不起我下次提前说"
        ],
        "follow": [
          "昨天的课很重要。",
          "Yesterday's class was important.",
          "Ask whether you may see the notes.",
          "可以看笔记吗"
        ],
        "third": [
          "May I look at the notes?",
          "我可以看一下昨天的笔记吗",
          "可以看笔记吗"
        ]
      }
    ],
    "end": [
      "好的，有问题再来问我。",
      "Okay, ask me if you have questions.",
      "Thank the teacher.",
      "谢谢老师",
      [
        "Thank you, teacher.",
        "谢谢老师",
        "好的谢谢老师"
      ]
    ]
  },
  {
    "id": "study-partner",
    "title": "Study with a partner",
    "description": "Decide what to practice and exchange help.",
    "first": [
      "我们今天练习什么？",
      "What should we practise today?",
      "Choose a language activity.",
      "我们练习…"
    ],
    "branches": [
      {
        "id": "listen",
        "goal": "Practice listening first and ask to repeat difficult sentences.",
        "reply": [
          "Let's practise listening.",
          "我们练习听力吧",
          "我想练习听力"
        ],
        "partner": [
          "好，我给你读几个句子。",
          "Okay, I'll read you some sentences.",
          "Ask for slow speech.",
          "请说慢一点"
        ],
        "second": [
          "Please speak a little more slowly.",
          "请说慢一点",
          "你能说慢一点吗"
        ],
        "follow": [
          "刚才那一句你听懂了吗？",
          "Did you understand the previous sentence?",
          "Ask to hear it again.",
          "请再说一遍"
        ],
        "third": [
          "Please say that again.",
          "刚才那句请再说一遍",
          "能再说一次吗"
        ]
      },
      {
        "id": "write",
        "goal": "Practice writing, ask about a character, and propose another exercise.",
        "reply": [
          "Let's practise writing characters.",
          "我们练习写汉字吧",
          "我想练习写字"
        ],
        "partner": [
          "好，你有什么问题？",
          "Okay, what questions do you have?",
          "Ask how to write this character.",
          "这个字怎么写"
        ],
        "second": [
          "How do you write this character?",
          "这个字怎么写",
          "请问这个字怎么写"
        ],
        "follow": [
          "我来写给你看。",
          "I'll write it for you.",
          "Suggest writing it yourself next.",
          "我来试试"
        ],
        "third": [
          "Let me try writing it.",
          "我也来写一下",
          "我想自己试试"
        ]
      }
    ],
    "end": [
      "好，我们继续练习。",
      "Good, let's keep practising.",
      "Agree.",
      "好",
      [
        "Okay.",
        "好我们继续",
        "好的"
      ]
    ]
  },
  {
    "id": "work-deadline",
    "title": "Discussing a deadline",
    "description": "Negotiate a task deadline and clarify priorities.",
    "first": [
      "这个任务什么时候能完成？",
      "When can this task be finished?",
      "Give a realistic time.",
      "我可以…"
    ],
    "branches": [
      {
        "id": "today",
        "goal": "Promise completion this afternoon and ask about priorities.",
        "reply": [
          "I can finish this afternoon.",
          "我今天下午可以完成",
          "下午就能完成"
        ],
        "partner": [
          "很好，但是还有另外一个任务。",
          "Good, but there is another task.",
          "Ask which task is more important.",
          "哪个更重要"
        ],
        "second": [
          "Which task is more important?",
          "请问哪个任务更重要",
          "哪个任务比较重要"
        ],
        "follow": [
          "先完成这个，再做另一个。",
          "Finish this one first, then do the other.",
          "Confirm the order.",
          "我先…"
        ],
        "third": [
          "I'll finish this one first.",
          "好的我先完成这个任务",
          "我先做这个"
        ]
      },
      {
        "id": "tomorrow",
        "goal": "Request until tomorrow morning and give a reason.",
        "reply": [
          "I need until tomorrow morning.",
          "我需要到明天上午",
          "明天上午才能完成"
        ],
        "partner": [
          "为什么需要更多时间？",
          "Why do you need more time?",
          "Say you need to check the data.",
          "需要检查数据"
        ],
        "second": [
          "I need to check the data.",
          "我还需要检查数据",
          "因为我要检查数据"
        ],
        "follow": [
          "好，明天上午十点可以吗？",
          "Okay, can you do ten tomorrow morning?",
          "Accept ten.",
          "十点可以"
        ],
        "third": [
          "Yes, ten tomorrow morning.",
          "明天上午十点可以",
          "好的十点"
        ]
      }
    ],
    "end": [
      "好的，请及时告诉我进度。",
      "Okay, please keep me updated on progress.",
      "Confirm.",
      "好的",
      [
        "Okay, I will.",
        "好的我会的",
        "没问题"
      ]
    ]
  },
  {
    "id": "project-feedback",
    "title": "Giving project feedback",
    "description": "Discuss a document and suggest a specific change.",
    "first": [
      "你觉得这个计划怎么样？",
      "What do you think of this plan?",
      "Give feedback.",
      "我觉得…"
    ],
    "branches": [
      {
        "id": "clear",
        "goal": "Say the plan is clear but needs a deadline.",
        "reply": [
          "The plan is clear.",
          "我觉得这个计划很清楚",
          "这个计划很清楚"
        ],
        "partner": [
          "还有什么需要改的吗？",
          "What else needs changing?",
          "Suggest a deadline.",
          "应该加上…"
        ],
        "second": [
          "We should add a deadline.",
          "应该加上截止日期",
          "需要一个截止日期"
        ],
        "follow": [
          "星期五以前完成，可以吗？",
          "Can we finish by Friday?",
          "Accept Friday.",
          "星期五可以"
        ],
        "third": [
          "Friday is fine.",
          "星期五以前可以完成",
          "星期五可以"
        ]
      },
      {
        "id": "cost",
        "goal": "Say the plan costs too much and suggest reducing expenses.",
        "reply": [
          "I think it costs too much.",
          "我觉得费用太高了",
          "这个计划太贵了"
        ],
        "partner": [
          "我们应该怎么改？",
          "How should we change it?",
          "Suggest reducing costs.",
          "应该减少…"
        ],
        "second": [
          "We should reduce costs.",
          "我们应该降低成本",
          "应该减少费用"
        ],
        "follow": [
          "那我们重新比较几个方案吧。",
          "Then let's compare several options again.",
          "Agree to compare.",
          "好我们…"
        ],
        "third": [
          "Let's compare them again.",
          "好我们再比较一下",
          "好的再比较"
        ]
      }
    ],
    "end": [
      "谢谢你的建议。",
      "Thank you for your suggestions.",
      "Respond politely.",
      "不客气",
      [
        "You're welcome.",
        "不客气",
        "没关系"
      ]
    ]
  },
  {
    "id": "customer-support",
    "title": "Customer support call",
    "description": "Ask for help with a missing or incorrect delivery.",
    "first": [
      "您好，请问有什么可以帮您？",
      "Hello, how can I help you?",
      "Report the problem.",
      "我的…"
    ],
    "branches": [
      {
        "id": "missing",
        "goal": "Report a missing package and request a status check.",
        "reply": [
          "I haven't received my package.",
          "我还没有收到包裹",
          "我的包裹还没到"
        ],
        "partner": [
          "请问您的订单号是多少？",
          "What is your order number?",
          "Offer the order number.",
          "我可以告诉您…"
        ],
        "second": [
          "I can give you my order number.",
          "我可以告诉您订单号",
          "我有订单号"
        ],
        "follow": [
          "我现在帮您查一下。",
          "I will check now.",
          "Ask when it will arrive.",
          "什么时候能到"
        ],
        "third": [
          "When will it arrive?",
          "请问什么时候能到",
          "大概什么时候送到"
        ]
      },
      {
        "id": "wrong",
        "goal": "Report the wrong item and ask for an exchange.",
        "reply": [
          "I received the wrong item.",
          "我收到的东西不对",
          "你们发错了东西"
        ],
        "partner": [
          "真的很抱歉。您想退款还是换货？",
          "We are sorry. Refund or exchange?",
          "Request an exchange.",
          "我想换货"
        ],
        "second": [
          "I want an exchange.",
          "我想换货",
          "我要换货"
        ],
        "follow": [
          "我们可以安排重新发货。",
          "We can arrange to ship it again.",
          "Ask whether you must return the old item.",
          "需要寄回去吗"
        ],
        "third": [
          "Do I need to send it back?",
          "我需要把这个寄回去吗",
          "需要寄回去吗"
        ]
      }
    ],
    "end": [
      "好的，我们会尽快处理。",
      "Okay, we will handle it as soon as possible.",
      "Thank the representative.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "好的谢谢"
      ]
    ]
  },
  {
    "id": "doctor-appointment",
    "title": "Making an appointment",
    "description": "Arrange a time to see a doctor.",
    "first": [
      "您好，您想预约医生吗？",
      "Hello, would you like to book a doctor appointment?",
      "Say when you need an appointment.",
      "我想…"
    ],
    "branches": [
      {
        "id": "today",
        "goal": "Ask for an appointment today, say afternoon, and accept three p.m.",
        "reply": [
          "I would like to see a doctor today.",
          "我今天想看医生",
          "我想预约今天的医生"
        ],
        "partner": [
          "上午已经没有号了。",
          "There are no appointments left this morning.",
          "Ask about the afternoon.",
          "下午还有吗"
        ],
        "second": [
          "Are there appointments this afternoon?",
          "今天下午还有号吗",
          "下午还有吗"
        ],
        "follow": [
          "下午三点有一个号。",
          "There is an appointment at three p.m.",
          "Accept three.",
          "三点可以"
        ],
        "third": [
          "Three p.m. works.",
          "下午三点可以",
          "三点可以"
        ]
      },
      {
        "id": "tomorrow",
        "goal": "Book tomorrow morning and ask what to bring.",
        "reply": [
          "I want to book tomorrow.",
          "我想预约明天",
          "我想明天看医生"
        ],
        "partner": [
          "您上午方便吗？",
          "Does morning suit you?",
          "Accept the morning.",
          "上午可以"
        ],
        "second": [
          "Tomorrow morning works.",
          "明天上午可以",
          "上午可以"
        ],
        "follow": [
          "好的，九点半。",
          "Okay, nine thirty.",
          "Ask what to bring.",
          "需要带什么"
        ],
        "third": [
          "What do I need to bring?",
          "请问我需要带什么",
          "需要带什么"
        ]
      }
    ],
    "end": [
      "好的，请提前到。",
      "Okay, please arrive a little early.",
      "Confirm.",
      "好的",
      [
        "Okay, thank you.",
        "好的谢谢",
        "我知道了"
      ]
    ]
  },
  {
    "id": "sports-registration",
    "title": "Joining a sports activity",
    "description": "Choose an activity and confirm the schedule.",
    "first": [
      "你想参加什么运动？",
      "What sport would you like to join?",
      "Choose a sport.",
      "我想…"
    ],
    "branches": [
      {
        "id": "swim",
        "goal": "Join swimming on Saturday and ask what to bring.",
        "reply": [
          "I want to swim.",
          "我想参加游泳活动",
          "我想游泳"
        ],
        "partner": [
          "星期六上午有一个班。",
          "There is a class Saturday morning.",
          "Accept Saturday morning.",
          "上午可以"
        ],
        "second": [
          "Saturday morning works.",
          "星期六上午可以",
          "星期六上午我有空"
        ],
        "follow": [
          "好，我们在游泳池见。",
          "Okay, meet at the swimming pool.",
          "Ask what to bring.",
          "需要带什么"
        ],
        "third": [
          "What do I need to bring?",
          "我需要带什么",
          "要带什么东西"
        ]
      },
      {
        "id": "basketball",
        "goal": "Join basketball on Sunday and ask whether beginners can join.",
        "reply": [
          "I want to play basketball.",
          "我想打篮球",
          "我想参加篮球活动"
        ],
        "partner": [
          "星期天下午有比赛。",
          "There is a match on Sunday afternoon.",
          "Ask if beginners can participate.",
          "初学者可以参加吗"
        ],
        "second": [
          "Can beginners join?",
          "初学者可以参加吗",
          "我是新手可以参加吗"
        ],
        "follow": [
          "当然可以，大家一起练习。",
          "Of course, everyone practises together.",
          "Confirm you will come.",
          "我会来"
        ],
        "third": [
          "I will come Sunday.",
          "我星期天会来",
          "好的我会来"
        ]
      }
    ],
    "end": [
      "好，到时候见。",
      "Okay, see you then.",
      "Say goodbye.",
      "到时候见",
      [
        "See you then.",
        "到时候见",
        "再见"
      ]
    ]
  },
  {
    "id": "museum-visit",
    "title": "Visiting a museum",
    "description": "Choose admission and ask about visiting rules.",
    "first": [
      "您好，您要买门票吗？",
      "Hello, would you like admission tickets?",
      "Say what kind of tickets.",
      "我要…"
    ],
    "branches": [
      {
        "id": "student",
        "goal": "Buy one student ticket and ask whether photos are allowed.",
        "reply": [
          "One student ticket, please.",
          "我要一张学生票",
          "请给我一张学生票"
        ],
        "partner": [
          "请出示您的学生证。",
          "Please show your student card.",
          "Say here it is.",
          "这是我的学生证"
        ],
        "second": [
          "Here is my student card.",
          "这是我的学生证",
          "给您我的学生证"
        ],
        "follow": [
          "好的，可以进去了。",
          "Okay, you can enter now.",
          "Ask about photography.",
          "可以拍照吗"
        ],
        "third": [
          "May I take photographs?",
          "请问里面可以拍照吗",
          "可以拍照吗"
        ]
      },
      {
        "id": "group",
        "goal": "Buy three tickets and ask about the closing time.",
        "reply": [
          "I want three tickets.",
          "我要买三张门票",
          "三张门票谢谢"
        ],
        "partner": [
          "您需要讲解服务吗？",
          "Do you need a guided explanation?",
          "Decline the service.",
          "不需要"
        ],
        "second": [
          "No, thank you.",
          "不需要谢谢",
          "不用了谢谢"
        ],
        "follow": [
          "好的，这是你们的门票。",
          "Okay, here are your tickets.",
          "Ask when the museum closes.",
          "几点关门"
        ],
        "third": [
          "What time does the museum close?",
          "请问博物馆几点关门",
          "几点关门"
        ]
      }
    ],
    "end": [
      "祝您参观愉快。",
      "Enjoy your visit.",
      "Thank the staff.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "谢谢"
      ]
    ]
  },
  {
    "id": "concert-tickets",
    "title": "Booking a performance",
    "description": "Choose a ticket type and check the seat.",
    "first": [
      "您好，您想看哪场演出？",
      "Hello, which performance would you like to see?",
      "Choose a performance time.",
      "我想看…"
    ],
    "branches": [
      {
        "id": "evening",
        "goal": "Book the evening performance and request two adjacent seats.",
        "reply": [
          "I want to see the evening performance.",
          "我想看晚上的演出",
          "我要晚上的票"
        ],
        "partner": [
          "您要几张票？",
          "How many tickets?",
          "Request two.",
          "两张"
        ],
        "second": [
          "Two tickets, please.",
          "我要两张票",
          "两张票谢谢"
        ],
        "follow": [
          "还有前排的座位。",
          "There are still seats in the front rows.",
          "Ask whether the seats are together.",
          "两个座位在一起吗"
        ],
        "third": [
          "Are the two seats together?",
          "这两个座位在一起吗",
          "座位是连在一起的吗"
        ]
      },
      {
        "id": "afternoon",
        "goal": "Book the afternoon show and ask whether student discounts are available.",
        "reply": [
          "I want the afternoon performance.",
          "我想看下午的演出",
          "我要下午的票"
        ],
        "partner": [
          "下午还有很多座位。",
          "There are many seats left for the afternoon.",
          "Ask for a student discount.",
          "有学生优惠吗"
        ],
        "second": [
          "Is there a student discount?",
          "请问有学生优惠吗",
          "学生票便宜吗"
        ],
        "follow": [
          "有，请带学生证。",
          "Yes, please bring your student card.",
          "Request one ticket.",
          "我要一张"
        ],
        "third": [
          "One ticket, please.",
          "那我要一张学生票",
          "请给我一张"
        ]
      }
    ],
    "end": [
      "好的，购票成功后请保存信息。",
      "Okay, save your details after purchasing.",
      "Confirm.",
      "好的",
      [
        "Okay, thank you.",
        "好的谢谢",
        "我知道了"
      ]
    ]
  },
  {
    "id": "weather-plan",
    "title": "Changing plans because of weather",
    "description": "Choose an indoor alternative or keep a plan.",
    "first": [
      "今天可能会下雨，我们还去公园吗？",
      "It may rain today. Shall we still go to the park?",
      "Propose what to do.",
      "我们…"
    ],
    "branches": [
      {
        "id": "indoors",
        "goal": "Suggest going to the cinema instead and choose the afternoon.",
        "reply": [
          "Let's go to the cinema instead.",
          "我们去电影院吧",
          "不如去看电影吧"
        ],
        "partner": [
          "好，你想什么时候去？",
          "Okay, when would you like to go?",
          "Suggest the afternoon.",
          "下午去"
        ],
        "second": [
          "Let's go this afternoon.",
          "我们下午去吧",
          "下午去可以吗"
        ],
        "follow": [
          "下午三点有一场电影。",
          "There is a movie at three p.m.",
          "Accept three.",
          "三点可以"
        ],
        "third": [
          "Three is fine.",
          "下午三点可以",
          "好三点去"
        ]
      },
      {
        "id": "park",
        "goal": "Keep the park plan and suggest bringing umbrellas.",
        "reply": [
          "We can still go to the park.",
          "我们还是可以去公园",
          "我还是想去公园"
        ],
        "partner": [
          "如果下雨怎么办？",
          "What if it rains?",
          "Suggest bringing umbrellas.",
          "带雨伞"
        ],
        "second": [
          "We can bring umbrellas.",
          "我们可以带雨伞",
          "带上雨伞就好"
        ],
        "follow": [
          "好，那我们早点出发吧。",
          "Okay, let's leave earlier then.",
          "Suggest nine o'clock.",
          "九点出发"
        ],
        "third": [
          "Let's leave at nine.",
          "我们九点出发吧",
          "九点出发可以"
        ]
      }
    ],
    "end": [
      "好，就这么决定了。",
      "Okay, that's decided.",
      "Agree.",
      "好",
      [
        "Okay.",
        "好",
        "没问题"
      ]
    ]
  },
  {
    "id": "family-invitation",
    "title": "Inviting family for dinner",
    "description": "Invite someone and coordinate food.",
    "first": [
      "你周末有什么安排？",
      "What plans do you have for the weekend?",
      "Invite the person for a meal.",
      "我想请你…"
    ],
    "branches": [
      {
        "id": "home",
        "goal": "Invite them home and offer to cook vegetables.",
        "reply": [
          "I want to invite you to my home for dinner.",
          "我想请你来我家吃饭",
          "周末来我家吃饭吧"
        ],
        "partner": [
          "好啊，需要我带什么吗？",
          "Great. Should I bring anything?",
          "Ask them to bring fruit.",
          "带点水果"
        ],
        "second": [
          "Please bring some fruit.",
          "你带点水果就好",
          "可以带一些水果"
        ],
        "follow": [
          "你准备做什么菜？",
          "What dishes will you prepare?",
          "Say vegetables.",
          "我准备做…"
        ],
        "third": [
          "I'll cook vegetables.",
          "我准备做蔬菜",
          "我会做一些蔬菜"
        ]
      },
      {
        "id": "restaurant",
        "goal": "Invite them to a restaurant and choose Saturday evening.",
        "reply": [
          "I want to invite you to a restaurant.",
          "我想请你去餐厅吃饭",
          "我们去饭店吃饭吧"
        ],
        "partner": [
          "星期六还是星期天？",
          "Saturday or Sunday?",
          "Choose Saturday.",
          "星期六"
        ],
        "second": [
          "Saturday is better.",
          "星期六比较好",
          "星期六可以"
        ],
        "follow": [
          "我们中午还是晚上去？",
          "Lunch or evening?",
          "Choose evening.",
          "晚上去"
        ],
        "third": [
          "Let's go in the evening.",
          "我们晚上去吧",
          "星期六晚上"
        ]
      }
    ],
    "end": [
      "好，我很期待。",
      "Great, I look forward to it.",
      "Respond warmly.",
      "到时候见",
      [
        "See you then.",
        "到时候见",
        "好到时候见"
      ]
    ]
  },
  {
    "id": "friend-disagreement",
    "title": "Resolving a disagreement",
    "description": "Explain a misunderstanding and agree on a solution.",
    "first": [
      "我觉得我们昨天有点儿误会。",
      "I think we had a little misunderstanding yesterday.",
      "Respond constructively.",
      "我觉得…"
    ],
    "branches": [
      {
        "id": "apology",
        "goal": "Apologize for speaking too quickly and offer to explain.",
        "reply": [
          "Sorry, I spoke too quickly.",
          "对不起我昨天说得太快了",
          "对不起我说得太快"
        ],
        "partner": [
          "我没有听明白你的意思。",
          "I didn't understand what you meant.",
          "Offer an explanation.",
          "我可以解释"
        ],
        "second": [
          "I can explain again.",
          "我可以再解释一下",
          "让我再解释一下"
        ],
        "follow": [
          "好，我们慢慢说。",
          "Okay, let's talk slowly.",
          "Agree to talk calmly.",
          "好"
        ],
        "third": [
          "Okay, let's talk it through.",
          "好我们慢慢说",
          "好的慢慢说"
        ]
      },
      {
        "id": "listen",
        "goal": "Say you want to understand the other person's view and suggest discussing it.",
        "reply": [
          "I want to understand your view.",
          "我想了解你的想法",
          "我想听听你的意见"
        ],
        "partner": [
          "我只是觉得那个办法不太合适。",
          "I just thought that method wasn't very suitable.",
          "Ask for a better suggestion.",
          "你有什么建议"
        ],
        "second": [
          "What do you suggest?",
          "那你有什么建议",
          "你觉得应该怎么办"
        ],
        "follow": [
          "我们可以一起找别的办法。",
          "We can look for another solution together.",
          "Agree to work together.",
          "我们一起…"
        ],
        "third": [
          "Let's find a solution together.",
          "好我们一起想办法",
          "我们一起找办法"
        ]
      }
    ],
    "end": [
      "谢谢你愿意和我谈。",
      "Thank you for being willing to talk.",
      "Respond.",
      "没关系",
      [
        "No problem.",
        "没关系",
        "我们是朋友"
      ]
    ]
  },
  {
    "id": "language-exchange",
    "title": "Arranging a language exchange",
    "description": "Set goals and choose a language balance.",
    "first": [
      "你想怎么练习语言？",
      "How do you want to practise languages?",
      "Choose a goal.",
      "我想…"
    ],
    "branches": [
      {
        "id": "chinese",
        "goal": "Request Mandarin conversation and ask for corrections.",
        "reply": [
          "I want to practise speaking Chinese.",
          "我想练习说中文",
          "我想练习中文口语"
        ],
        "partner": [
          "我们先用中文聊十分钟吧。",
          "Let's chat in Chinese for ten minutes first.",
          "Ask for error correction.",
          "请纠正我的错误"
        ],
        "second": [
          "Please correct my mistakes.",
          "如果我说错了请纠正我",
          "请纠正我的错误"
        ],
        "follow": [
          "好，我也想练习英语。",
          "Okay, I also want to practise English.",
          "Agree to switch afterwards.",
          "然后我们…"
        ],
        "third": [
          "Then we can speak English.",
          "然后我们可以说英语",
          "然后我们练习英语"
        ]
      },
      {
        "id": "balance",
        "goal": "Suggest equal time in Chinese and English and agree to weekly meetings.",
        "reply": [
          "Let's spend half the time on each language.",
          "我们一半时间说中文一半时间说英语",
          "中文和英语各练习一半时间"
        ],
        "partner": [
          "每种语言十五分钟怎么样？",
          "How about fifteen minutes per language?",
          "Accept fifteen minutes.",
          "十五分钟可以"
        ],
        "second": [
          "Fifteen minutes is fine.",
          "每种语言十五分钟可以",
          "十五分钟没问题"
        ],
        "follow": [
          "我们每周练习一次好吗？",
          "Shall we practise once a week?",
          "Agree to weekly practice.",
          "每周一次"
        ],
        "third": [
          "Yes, once a week.",
          "好我们每周练习一次",
          "每周一次可以"
        ]
      }
    ],
    "end": [
      "好，那我们开始吧。",
      "Great, let's begin.",
      "Agree.",
      "好的",
      [
        "Okay.",
        "好的",
        "好"
      ]
    ]
  },
  {
    "id": "online-order",
    "title": "Ordering something online",
    "description": "Choose delivery and confirm contact information.",
    "first": [
      "您好，您想怎么收货？",
      "Hello, how would you like to receive your order?",
      "Choose delivery or collection.",
      "我想…"
    ],
    "branches": [
      {
        "id": "delivery",
        "goal": "Request delivery and ask for arrival time.",
        "reply": [
          "I would like home delivery.",
          "我想送货上门",
          "请送到我家"
        ],
        "partner": [
          "请确认您的地址。",
          "Please confirm your address.",
          "Say the address is correct.",
          "地址没问题"
        ],
        "second": [
          "The address is correct.",
          "地址是对的",
          "地址没问题"
        ],
        "follow": [
          "好的，今天可以发货。",
          "Okay, we can ship today.",
          "Ask the expected arrival time.",
          "什么时候能收到"
        ],
        "third": [
          "When can I receive it?",
          "请问什么时候能收到",
          "大概什么时候送到"
        ]
      },
      {
        "id": "collect",
        "goal": "Choose self-collection and ask for the pickup location.",
        "reply": [
          "I would like to collect it myself.",
          "我想自己去取",
          "我想自取"
        ],
        "partner": [
          "您今天下午可以来取。",
          "You can collect it this afternoon.",
          "Accept afternoon.",
          "下午可以"
        ],
        "second": [
          "I'll come this afternoon.",
          "我今天下午来取",
          "下午可以"
        ],
        "follow": [
          "好的，请带上订单信息。",
          "Okay, bring your order information.",
          "Ask where to collect it.",
          "在哪里取"
        ],
        "third": [
          "Where do I collect it?",
          "请问在哪里取货",
          "我在哪里取"
        ]
      }
    ],
    "end": [
      "好的，订单已经确认。",
      "Okay, the order is confirmed.",
      "Thank the seller.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "谢谢"
      ]
    ]
  },
  {
    "id": "rent-repair",
    "title": "Requesting a home repair",
    "description": "Report a problem in a rented room.",
    "first": [
      "您好，房间有什么问题？",
      "Hello, what is wrong with the room?",
      "Describe the fault.",
      "房间的…"
    ],
    "branches": [
      {
        "id": "water",
        "goal": "Report no hot water and request a repair this evening.",
        "reply": [
          "There is no hot water.",
          "房间没有热水",
          "没有热水了"
        ],
        "partner": [
          "这个问题是什么时候开始的？",
          "When did the problem start?",
          "Say this morning.",
          "今天早上"
        ],
        "second": [
          "It started this morning.",
          "今天早上开始的",
          "从今天早上开始"
        ],
        "follow": [
          "我们可以派人来检查。",
          "We can send someone to check.",
          "Ask for this evening.",
          "今天晚上可以吗"
        ],
        "third": [
          "Can someone come this evening?",
          "今天晚上可以来吗",
          "可以今天晚上来检查吗"
        ]
      },
      {
        "id": "light",
        "goal": "Report a broken light and ask for a replacement tomorrow.",
        "reply": [
          "The room light is broken.",
          "房间的灯坏了",
          "灯不能用了"
        ],
        "partner": [
          "是哪个房间的灯？",
          "Which room's light?",
          "Say the bedroom.",
          "卧室的灯"
        ],
        "second": [
          "The bedroom light.",
          "是卧室的灯",
          "卧室的灯坏了"
        ],
        "follow": [
          "好，我们会安排维修。",
          "Okay, we will arrange a repair.",
          "Ask about tomorrow.",
          "明天可以吗"
        ],
        "third": [
          "Can it be fixed tomorrow?",
          "明天可以修好吗",
          "可以明天来修吗"
        ]
      }
    ],
    "end": [
      "好的，我帮您安排。",
      "Okay, I will arrange it for you.",
      "Thank the person.",
      "谢谢",
      [
        "Thank you.",
        "谢谢您",
        "好的谢谢"
      ]
    ]
  },
  {
    "id": "community-event",
    "title": "Joining a community event",
    "description": "Offer help and coordinate arrival.",
    "first": [
      "周末我们有一个活动，你想参加吗？",
      "We have an event this weekend. Do you want to join?",
      "Accept and choose a way to help.",
      "我想…"
    ],
    "branches": [
      {
        "id": "setup",
        "goal": "Volunteer for preparation and confirm early arrival.",
        "reply": [
          "I want to help with preparation.",
          "我想帮忙准备活动",
          "我可以帮忙准备"
        ],
        "partner": [
          "我们上午八点开始准备。",
          "We start preparing at eight a.m.",
          "Say you can arrive at eight.",
          "八点可以"
        ],
        "second": [
          "I can arrive at eight.",
          "我八点可以到",
          "八点没问题"
        ],
        "follow": [
          "需要搬桌子和椅子。",
          "We need to move tables and chairs.",
          "Offer help with chairs.",
          "我可以搬…"
        ],
        "third": [
          "I can move the chairs.",
          "我可以帮忙搬椅子",
          "我来搬椅子"
        ]
      },
      {
        "id": "welcome",
        "goal": "Volunteer to welcome guests and ask where to stand.",
        "reply": [
          "I can welcome the guests.",
          "我可以帮忙接待客人",
          "我想接待客人"
        ],
        "partner": [
          "太好了，活动十点开始。",
          "Great, the event starts at ten.",
          "Say you can arrive early.",
          "我会提前到"
        ],
        "second": [
          "I'll arrive early.",
          "我会提前到",
          "我可以早点到"
        ],
        "follow": [
          "请先到入口找我们。",
          "Please find us at the entrance first.",
          "Confirm the location.",
          "在入口见"
        ],
        "third": [
          "See you at the entrance.",
          "好的我们在入口见",
          "我到入口找你们"
        ]
      }
    ],
    "end": [
      "谢谢你的帮助。",
      "Thanks for your help.",
      "Respond.",
      "不客气",
      [
        "You're welcome.",
        "不客气",
        "没问题"
      ]
    ]
  },
  {
    "id": "environment-discussion",
    "title": "Discussing everyday environmental choices",
    "description": "Explain a practical preference and make a joint plan.",
    "first": [
      "我们怎么减少浪费？",
      "How can we reduce waste?",
      "Suggest an action.",
      "我们可以…"
    ],
    "branches": [
      {
        "id": "bags",
        "goal": "Suggest reusable bags and confirm you will bring one.",
        "reply": [
          "We can bring our own bags.",
          "我们可以自己带袋子",
          "我们可以带自己的袋子"
        ],
        "partner": [
          "这样就不需要每次买新袋子了。",
          "Then we won't need to buy new bags every time.",
          "Agree and give a reason.",
          "可以节省…"
        ],
        "second": [
          "Yes, we can save money.",
          "对这样可以节省钱",
          "这样也能省钱"
        ],
        "follow": [
          "明天我们一起去买菜吧。",
          "Let's buy vegetables together tomorrow.",
          "Confirm you will bring a bag.",
          "我会带袋子"
        ],
        "third": [
          "I'll bring a bag tomorrow.",
          "我明天会带袋子",
          "明天我自己带袋子"
        ]
      },
      {
        "id": "water",
        "goal": "Suggest reducing water waste and agree to check your habits.",
        "reply": [
          "We can save water.",
          "我们可以节约用水",
          "我们可以减少用水"
        ],
        "partner": [
          "在家里有什么办法？",
          "What can we do at home?",
          "Suggest closing the tap.",
          "把水龙头关好"
        ],
        "second": [
          "We can turn off the tap properly.",
          "我们应该把水龙头关好",
          "用完水要关水龙头"
        ],
        "follow": [
          "好，我们先改变自己的习惯。",
          "Okay, let's start by changing our own habits.",
          "Agree.",
          "好"
        ],
        "third": [
          "Yes, let's start with ourselves.",
          "好从我们自己开始",
          "我们先改变自己"
        ]
      }
    ],
    "end": [
      "好，这个办法很实际。",
      "Good, this is a practical idea.",
      "Agree.",
      "好",
      [
        "Yes.",
        "对",
        "好的"
      ]
    ]
  }
];
const reply=(id:string,a:Answer,next:string|null):Reply=>({id,meaning:a[0],forms:a.slice(1),next});
const turn=(id:string,line:Line,replies:Reply[]):Turn=>({id,partner:line[0],meaning:line[1],task:line[2],hint:line[3],replies});
export const domainDialogues:readonly Dialogue[]=scenarios.map(s=>({id:s.id,title:s.title,description:s.description,start:'start',turns:[turn('start',s.first,s.branches.map(b=>reply(b.id,b.reply,b.id+'-detail'))),...s.branches.flatMap(b=>[turn(b.id+'-detail',b.partner,[reply('detail',b.second,b.id+'-confirm')]),turn(b.id+'-confirm',b.follow,[reply('confirm',b.third,'end')])]),turn('end',[s.end[0],s.end[1],s.end[2],s.end[3]],[reply('close',s.end[4],null)])]}));
export const domainMissions:Readonly<Record<string,readonly Mission[]>>=Object.fromEntries(scenarios.map(s=>[s.id,s.branches.map(b=>({id:b.id,goal:b.goal,expected:{start:b.id,[b.id+'-detail']:'detail',[b.id+'-confirm']:'confirm',end:'close'}}))]));

