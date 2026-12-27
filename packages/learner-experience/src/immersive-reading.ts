import type {ReadingQuestion} from './reading-practice.js';
// Synthetic replacement stories authored for the 2026-12-27 OSS release closure
// (story IDs preserved; see docs/PROVENANCE-REPLACEMENTS.md).
export const immersivePassages:readonly {id:string;title:string;translation:string;lines:readonly (readonly [string,string,string])[];questions:readonly ReadingQuestion[]}[]=[
  {
    "id": "xiaoyu-first-day",
    "title": "小雨的新学期",
    "translation": "Xiaoyu’s new term",
    "lines": [
      ["今天是新学期的第一天，小雨很早就起床了。","jīn tiān shì xīn xué qī de dì yī tiān, xiǎo yǔ hěn zǎo jiù qǐ chuáng le","Today is the first day of the new term, and Xiaoyu got up very early."],
      ["她洗脸以后吃了早饭，然后背上书包去学校。","tā xǐ liǎn yǐ hòu chī le zǎo fàn, rán hòu bēi shàng shū bāo qù xué xiào","After washing her face and eating breakfast, she put on her schoolbag and went to school."],
      ["路上她看见了小明。小明说：你也这么早！","lù shang tā kàn jiàn le xiǎo míng. xiǎo míng shuō: nǐ yě zhè me zǎo!","On the way she saw Xiaoming. Xiaoming said: You are early too!"],
      ["到了学校，老师欢迎大家，讲了新学期的安排。","dào le xué xiào, lǎo shī huān yíng dà jiā, jiǎng le xīn xué qī de ān pái","At school the teacher welcomed everyone and explained the new term’s arrangements."],
      ["这个新学期，小雨希望自己进步。", "zhè gè xīn xué qī, xiǎo yǔ xī wàng zì jǐ jìn bù", "This new term, Xiaoyu hopes to make progress."]
    ],
    "questions": [
      {"prompt":"小雨今天为什么起得很早？","translation":"Why did Xiaoyu get up early today?","choices":["因为要早起吃饭","因为是新学期的第一天","因为要去图书馆"],"answer":1},
      {"prompt":"小雨在路上遇见了谁？","translation":"Whom did Xiaoyu meet on the way?","choices":["小明","老师","她妈妈"],"answer":0}
    ]
  },
  {
    "id": "xiaoming-weekend-story",
    "title": "小明周末去爬山",
    "translation": "Xiaoming goes hiking at the weekend",
    "lines": [
      ["上个星期天，小明和朋友们一起去爬山。","shàng gè xīng qī tiān, xiǎo míng hé péng you men yì qǐ qù pá shān","Last Sunday, Xiaoming went hiking with his friends."],
      ["他们坐车来到山脚下，天气很好，太阳不大。","tā men zuò chē lái dào shān jiǎo xià, tiān qì hěn hǎo, tài yáng bú dà","They took a vehicle to the foot of the mountain. The weather was fine and the sun was not strong."],
      ["爬到半山腰的时候，大家累了，就坐下来休息。","pá dào bàn shān yāo de shí hou, dà jiā lèi le, jiù zuò xià lái xiū xi","Halfway up, everyone was tired, so they sat down to rest."],
      ["最后他们爬到了山顶，在山上吃了午饭才下山。","zuì hòu tā men pá dào le shān dǐng, zài shān shang chī le wǔ fàn cái xià shān","At last they reached the top and ate lunch on the mountain before coming down."],
      ["下山以后，大家都很累，但是很高兴。", "xià shān yǐ hòu, dà jiā dōu hěn lèi, dàn shì hěn gāo xìng", "After coming down, everyone was tired but very happy."]
    ],
    "questions": [
      {"prompt":"他们在半山腰休息，是因为什么？","translation":"Why did they rest halfway up?","choices":["因为下雨了","因为大家累了","因为要吃午饭"],"answer":1},
      {"prompt":"他们什么时候吃午饭？","translation":"When did they eat lunch?","choices":["在山脚下","在半山腰","在山顶"],"answer":2}
    ]
  },
  {
    "id": "xiaoyu-train-story",
    "title": "小雨第一次坐火车",
    "translation": "Xiaoyu takes a train for the first time",
    "lines": [
      ["小雨要去外地看奶奶，这是她第一次坐火车。","xiǎo yǔ yào qù wài dì kàn nǎi nai, zhè shì tā dì yī cì zuò huǒ chē","Xiaoyu is going out of town to see her grandmother; this is her first train ride."],
      ["到了车站，她先买票，再找到自己的车厢。","dào le chē zhàn, tā xiān mǎi piào, zài zhǎo dào zì jǐ de chē xiāng","At the station she bought her ticket first, then found her carriage."],
      ["火车上，她坐在窗边，看着外面的田野往后退。","huǒ chē shang, tā zuò zài chuāng biān, kàn zhe wài miàn de tián yě wǎng hòu tuì","On the train she sat by the window, watching the fields slide backwards outside."],
      ["下了火车，奶奶在站口等她，两个人高兴地回家了。","xià le huǒ chē, nǎi nai zài zhàn kǒu děng tā, liǎng gè rén gāo xìng de huí jiā le","When she got off, Grandma was waiting at the station entrance, and the two happily went home."],
      ["这次回家，小雨觉得特别开心。", "zhè cì huí jiā, xiǎo yǔ jué de tè bié kāi xīn", "This trip home made Xiaoyu especially happy."]
    ],
    "questions": [
      {"prompt":"小雨坐火车去哪里？","translation":"Where is Xiaoyu going by train?","choices":["去看奶奶","去上大学","去旅游"],"answer":0},
      {"prompt":"火车上小雨坐在什么地方？","translation":"Where did Xiaoyu sit on the train?","choices":["车厢门口","窗边","餐车里"],"answer":1}
    ]
  },
  {
    "id": "xiaoyu-hotel-story",
    "title": "小雨住酒店",
    "translation": "Xiaoyu stays at a hotel",
    "lines": [
      ["小雨出门旅游，在一个小城市住进了一家酒店。","xiǎo yǔ chū mén lǚ yóu, zài yí gè xiǎo chéng shì zhù jìn le yì jiā jiǔ diàn","Xiaoyu travelled out of town and checked into a hotel in a small city."],
      ["前台的阿姨给了她房卡，还告诉她早餐的时间。","qián tái de ā yí gěi le tā fáng kǎ, hái gào su tā zǎo cān de shí jiān","The receptionist gave her the key card and also told her the breakfast time."],
      ["房间不大，但是很干净，窗外能看见一条河。","fáng jiān bú dà, dàn shì hěn gān jìng, chuāng wài néng kàn jiàn yì tiáo hé","The room was not big, but very clean, and a river could be seen from the window."],
      ["第二天早上，小雨在酒店吃了早饭才去景点。","dì èr tiān zǎo shang, xiǎo yǔ zài jiǔ diàn chī le zǎo fàn cái qù jǐng diǎn","The next morning Xiaoyu ate breakfast at the hotel before going to the sights."],
      ["晚上回酒店的时候，她觉得今天很充实。", "wǎn shang huí jiǔ diàn de shí hou, tā jué de jīn tiān hěn chōng shí", "Returning to the hotel in the evening, she felt the day had been full."]
    ],
    "questions": [
      {"prompt":"酒店前台告诉小雨什么？","translation":"What did the hotel receptionist tell Xiaoyu?","choices":["房间的价格","早餐的时间","明天几点退房"],"answer":1},
      {"prompt":"从窗外能看见什么？","translation":"What could be seen from the window?","choices":["一条河","一座山","一个公园"],"answer":0}
    ]
  },
  {
    "id": "xiaoming-meal-story",
    "title": "小明请同事吃饭",
    "translation": "Xiaoming treats his colleagues to a meal",
    "lines": [
      ["小明升职了，他请同事们一起吃晚饭祝贺一下。","xiǎo míng shēng zhí le, tā qǐng tóng shì men yì qǐ chī wǎn fàn zhù hè yí xià","Xiaoming was promoted, so he invited his colleagues to dinner to celebrate."],
      ["他订了一家安静的餐馆，点了几个大家都爱吃的菜。","tā dìng le yì jiā ān jìng de cān guǎn, diǎn le jǐ gè dà jiā dōu ài chī de cài","He booked a quiet restaurant and ordered several dishes everyone likes."],
      ["吃饭的时候，大家聊天、笑得很高兴。","chī fàn de shí hou, dà jiā liáo tiān, xiào de hěn gāo xìng","During the meal everyone chatted and laughed happily."],
      ["临走的时候，小明去前台把账单结了。","lín zǒu de shí hou, xiǎo míng qù qián tái bǎ zhàng dān jié le","When leaving, Xiaoming went to the desk and settled the bill."],
      ["同事们都说：谢谢你，下次还来。", "tóng shì men dōu shuō: xiè xie nǐ, xià cì hái lái", "His colleagues all said: Thank you, let us come again next time."]
    ],
    "questions": [
      {"prompt":"小明为什么请同事吃饭？","translation":"Why did Xiaoming treat his colleagues?","choices":["因为他升职了","因为同事帮了他","因为是周末"],"answer":0},
      {"prompt":"离开的时候小明做了什么？","translation":"What did Xiaoming do when leaving?","choices":["订了餐馆","把账单结了","送同事回家"],"answer":1}
    ]
  },
  {
    "id": "xiaoming-lost-key",
    "title": "小明丢了钥匙",
    "translation": "Xiaoming lost his key",
    "lines": [
      ["晚上回到家，小明发现钥匙不在口袋里了。","wǎn shang huí dào jiā, xiǎo míng fā xiàn yào shi bú zài kǒu dai lǐ le","Coming home in the evening, Xiaoming found his key was not in his pocket."],
      ["他把书包翻了一遍，又打开手机找了一遍。","tā bǎ shū bāo fān le yí biàn, yòu dǎ kāi shǒu jī zhǎo le yí biàn","He turned his bag inside out and then searched with his phone torch."],
      ["这时候门开了，原来钥匙在妈妈手里。","zhè shí hou mén kāi le, yuán lái yào shi zài mā ma shǒu lǐ","Just then the door opened; the key turned out to be in his mother’s hand."],
      ["原来早上出门的时候，妈妈顺手把钥匙带走了。","yuán lái zǎo shang chū mén de shí hou, mā ma shùn shǒu bǎ yào shi dài zǒu le","It turned out that when leaving that morning, his mother had taken the key with her."],
      ["小明笑了笑，把钥匙放好了。", "xiǎo míng xiào le xiào, bǎ yào shi fàng hǎo le", "Xiaoming smiled and put the key away properly."]
    ],
    "questions": [
      {"prompt":"小明在哪里找钥匙？","translation":"Where did Xiaoming look for the key?","choices":["在书包里","在桌子上","在车上"],"answer":0},
      {"prompt":"钥匙最后在哪里？","translation":"Where was the key in the end?","choices":["在口袋里","在妈妈手里","在书包里"],"answer":1}
    ]
  },
  {
    "id": "xiaoyu-health",
    "title": "小雨感冒了",
    "translation": "Xiaoyu has a cold",
    "lines": [
      ["昨天小雨淋了雨，今天早上头疼，嗓子也不舒服。","zuó tiān xiǎo yǔ lín le yǔ, jīn tiān zǎo shang tóu téng, sǎng zi yě bù shū fu","Yesterday Xiaoyu got rained on; this morning her head hurt and her throat felt unwell too."],
      ["妈妈带她去看医生。医生说要多休息，多喝水。","mā ma dài tā qù kàn yī shēng. yī shēng shuō yào duō xiū xi, duō hē shuǐ","Her mother took her to see the doctor, who said to rest more and drink more water."],
      ["小雨今天没有去学校，在家好好休息了一天。","xiǎo yǔ jīn tiān méi yǒu qù xué xiào, zài jiā hǎo hǎo xiū xi le yì tiān","Xiaoyu did not go to school today and rested properly at home for a day."],
      ["到了晚上，她觉得好多了，头也不疼了。","dào le wǎn shang, tā jué de hǎo duō le, tóu yě bù téng le","By evening she felt much better, and her head no longer hurt."],
      ["第二天，她又高高兴兴地去上学了。", "dì èr tiān, tā yòu gāo gāo xìng xìng de qù shàng xué le", "The next day she happily went back to school again."]
    ],
    "questions": [
      {"prompt":"医生让小雨怎么做？","translation":"What did the doctor tell Xiaoyu to do?","choices":["多休息，多喝水","多运动","多看书"],"answer":0},
      {"prompt":"小雨今天为什么没去学校？","translation":"Why did Xiaoyu not go to school today?","choices":["因为生病了","因为放假了","因为要旅游"],"answer":0}
    ]
  },
  {
    "id": "xiaoming-language",
    "title": "小明练中文",
    "translation": "Xiaoming practises Chinese",
    "lines": [
      ["小明在学中文，他每天都花半小时练习。","xiǎo míng zài xué zhōng wén, tā měi tiān dōu huā bàn xiǎo shí liàn xí","Xiaoming is learning Chinese; he spends half an hour practising every day."],
      ["早上他听录音，晚上他读课文，还写几个生字。","zǎo shang tā tīng lù yīn, wǎn shang tā dú kè wén, hái xiě jǐ gè shēng zì","In the morning he listens to recordings; in the evening he reads the text and writes a few new words."],
      ["每个星期天，他和朋友用中文聊天一个小时。","měi gè xīng qī tiān, tā hé péng you yòng zhōng wén liáo tiān yí gè xiǎo shí","Every Sunday he chats in Chinese with a friend for one hour."],
      ["现在他能说简单的句子，也能看懂短的文章了。","xiàn zài tā néng shuō jiǎn dān de jù zi, yě néng kàn dǒng duǎn de wén zhāng le","Now he can say simple sentences and can also understand short texts."],
      ["他说：以后还要继续努力练习。", "tā shuō: yǐ hòu hái yào jì xù nǔ lì liàn xí", "He says he will keep practising hard from now on."]
    ],
    "questions": [
      {"prompt":"小明每天练习多长时间？","translation":"How long does Xiaoming practise every day?","choices":["半小时","一个小时","两个小时"],"answer":0},
      {"prompt":"星期天小明做什么？","translation":"What does Xiaoming do on Sundays?","choices":["听录音","和朋友用中文聊天","写生字"],"answer":1}
    ]
  }
];

