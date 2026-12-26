import type {Pack} from '../../language-ir/src/index.js';
export type FamilyMember={form:string;pinyin:string;meaning:string};
export type CharacterFamily={label:string;kind:'sound'|'shape';note:string;members:readonly FamilyMember[]};
// Draft teaching notes, not claims about historical character origins.
const families:readonly CharacterFamily[]=[
 {label:'The 马 family',kind:'sound',note:'马 is a sound clue in 妈 and 吗. The left component helps distinguish their roles. Their tones differ.',members:[{form:'马',pinyin:'mǎ',meaning:'horse'},{form:'妈',pinyin:'mā',meaning:'mother'},{form:'吗',pinyin:'ma',meaning:'yes/no question particle'}]},
 {label:'The 也 family',kind:'sound',note:'他 and 她 share 也 on the right and are both pronounced tā. 也 itself is yě: a shared component does not guarantee a pronunciation.',members:[{form:'也',pinyin:'yě',meaning:'also'},{form:'他',pinyin:'tā',meaning:'he'},{form:'她',pinyin:'tā',meaning:'she'},{form:'地',pinyin:'dì',meaning:'ground; place'}]},
 {label:'Trees and woods',kind:'shape',note:'Notice how the same 木 shape is repeated. These visual associations help distinguish the written forms.',members:[{form:'木',pinyin:'mù',meaning:'tree; wood'},{form:'林',pinyin:'lín',meaning:'woods'},{form:'森',pinyin:'sēn',meaning:'dense forest'}]},
 {label:'Mouth-related shapes',kind:'shape',note:'Each includes 口; the other components distinguish the forms. Do not infer the meaning of an unfamiliar character from one component alone.',members:[{form:'口',pinyin:'kǒu',meaning:'mouth'},{form:'吃',pinyin:'chī',meaning:'eat'},{form:'喝',pinyin:'hē',meaning:'drink'},{form:'问',pinyin:'wèn',meaning:'ask'}]},
 {label:'The 包 sound clue',kind:'sound',note:'包 and 跑 have related sounds, but their initials and tones differ. The 足 component in 跑 is associated with movement.',members:[{form:'包',pinyin:'bāo',meaning:'bag; wrap'},{form:'跑',pinyin:'pǎo',meaning:'run'}]},
 {label:'The 方 sound clue',kind:'sound',note:'房 contains 方 and has a related sound. Compare the tones rather than treating the component as an exact pronunciation rule.',members:[{form:'方',pinyin:'fāng',meaning:'direction'},{form:'房',pinyin:'fáng',meaning:'room'}]},
 {label:'Sun and time shapes',kind:'shape',note:'These forms share a visible 日 component. Use the other shapes and the words around them to tell them apart.',members:[{form:'日',pinyin:'rì',meaning:'sun; day'},{form:'明',pinyin:'míng',meaning:'bright'},{form:'早',pinyin:'zǎo',meaning:'early'},{form:'晚',pinyin:'wǎn',meaning:'late'}]},
 {label:'The 门 shape',kind:'shape',note:'Notice the shape inside 门. It distinguishes 问 and 间; the shared outline alone is not enough.',members:[{form:'门',pinyin:'mén',meaning:'door'},{form:'问',pinyin:'wèn',meaning:'ask'},{form:'间',pinyin:'jiān',meaning:'room; interval'}]},
 ...[
  {
    "label": "The 青 sound clue",
    "kind": "sound",
    "note": "清 and 请 have related pronunciations, with different tones. 睛 has a similar final but a different initial and may be neutral in 眼睛. The component is a clue, not a rule.",
    "members": [
      {
        "form": "青",
        "pinyin": "qīng",
        "meaning": "blue-green"
      },
      {
        "form": "清",
        "pinyin": "qīng",
        "meaning": "clear"
      },
      {
        "form": "请",
        "pinyin": "qǐng",
        "meaning": "please; invite"
      },
      {
        "form": "情",
        "pinyin": "qíng",
        "meaning": "feeling"
      },
      {
        "form": "晴",
        "pinyin": "qíng",
        "meaning": "clear weather"
      },
      {
        "form": "睛",
        "pinyin": "jīng",
        "meaning": "eye (as in 眼睛)"
      }
    ]
  },
  {
    "label": "The 生 sound clue",
    "kind": "sound",
    "note": "姓 and 星 share the 生 component. They have related finals and distinct initials or tones. Learn the reading of each word in context.",
    "members": [
      {
        "form": "生",
        "pinyin": "shēng",
        "meaning": "life; be born"
      },
      {
        "form": "姓",
        "pinyin": "xìng",
        "meaning": "surname"
      },
      {
        "form": "性",
        "pinyin": "xìng",
        "meaning": "nature; characteristic"
      },
      {
        "form": "星",
        "pinyin": "xīng",
        "meaning": "star"
      }
    ]
  },
  {
    "label": "The 令 sound clue",
    "kind": "sound",
    "note": "冷 and 零 share 令. Their vowels and tones differ, so use the component to notice similarity rather than infer an exact pronunciation.",
    "members": [
      {
        "form": "令",
        "pinyin": "lìng",
        "meaning": "order"
      },
      {
        "form": "冷",
        "pinyin": "lěng",
        "meaning": "cold"
      },
      {
        "form": "零",
        "pinyin": "líng",
        "meaning": "zero"
      },
      {
        "form": "铃",
        "pinyin": "líng",
        "meaning": "bell"
      }
    ]
  },
  {
    "label": "The 羊 sound clue",
    "kind": "sound",
    "note": "样 includes 羊 and shares the final -ang. The tone changes; compare the full readings.",
    "members": [
      {
        "form": "羊",
        "pinyin": "yáng",
        "meaning": "sheep"
      },
      {
        "form": "样",
        "pinyin": "yàng",
        "meaning": "appearance; kind"
      },
      {
        "form": "洋",
        "pinyin": "yáng",
        "meaning": "ocean"
      },
      {
        "form": "详",
        "pinyin": "xiáng",
        "meaning": "detailed"
      }
    ]
  },
  {
    "label": "The 工 sound clue",
    "kind": "sound",
    "note": "红 includes 工. Their initials and tones differ; both readings end in -ong.",
    "members": [
      {
        "form": "工",
        "pinyin": "gōng",
        "meaning": "work"
      },
      {
        "form": "红",
        "pinyin": "hóng",
        "meaning": "red"
      },
      {
        "form": "江",
        "pinyin": "jiāng",
        "meaning": "river"
      },
      {
        "form": "功",
        "pinyin": "gōng",
        "meaning": "achievement"
      }
    ]
  },
  {
    "label": "The 交 sound clue",
    "kind": "sound",
    "note": "校 and 较 share 交, but 校 is xiào in 学校 and jiào in 校对. Learn the reading in the word where it appears.",
    "members": [
      {
        "form": "交",
        "pinyin": "jiāo",
        "meaning": "exchange"
      },
      {
        "form": "校",
        "pinyin": "xiào",
        "meaning": "school (in 学校)"
      },
      {
        "form": "较",
        "pinyin": "jiào",
        "meaning": "compare; relatively"
      }
    ]
  },
  {
    "label": "Eyes and looking",
    "kind": "shape",
    "note": "眼, 睛 and 睡 contain the 目 shape. The shared shape is useful for recognizing the family, but the other components distinguish them.",
    "members": [
      {
        "form": "目",
        "pinyin": "mù",
        "meaning": "eye"
      },
      {
        "form": "眼",
        "pinyin": "yǎn",
        "meaning": "eye"
      },
      {
        "form": "睛",
        "pinyin": "jīng",
        "meaning": "eye (as in 眼睛)"
      },
      {
        "form": "睡",
        "pinyin": "shuì",
        "meaning": "sleep"
      }
    ]
  },
  {
    "label": "Speech and language shapes",
    "kind": "shape",
    "note": "The simplified 讠 shape appears on the left of many characters associated with language or speech. Compare the other components.",
    "members": [
      {
        "form": "说",
        "pinyin": "shuō",
        "meaning": "speak"
      },
      {
        "form": "话",
        "pinyin": "huà",
        "meaning": "speech; words"
      },
      {
        "form": "语",
        "pinyin": "yǔ",
        "meaning": "language"
      },
      {
        "form": "读",
        "pinyin": "dú",
        "meaning": "read"
      },
      {
        "form": "记",
        "pinyin": "jì",
        "meaning": "remember; record"
      },
      {
        "form": "认",
        "pinyin": "rèn",
        "meaning": "recognize"
      }
    ]
  },
  {
    "label": "Water-related shapes",
    "kind": "shape",
    "note": "The 氵 shape is visible on the left. It often relates to water or liquid, but not every character with it has a literal water meaning.",
    "members": [
      {
        "form": "河",
        "pinyin": "hé",
        "meaning": "river"
      },
      {
        "form": "海",
        "pinyin": "hǎi",
        "meaning": "sea"
      },
      {
        "form": "洗",
        "pinyin": "xǐ",
        "meaning": "wash"
      },
      {
        "form": "酒",
        "pinyin": "jiǔ",
        "meaning": "alcoholic drink"
      }
    ]
  },
  {
    "label": "Feelings and states",
    "kind": "shape",
    "note": "忙, 怕 and 快 share 忄 on the left. Notice the different right-hand components and remember meanings in full words.",
    "members": [
      {
        "form": "忙",
        "pinyin": "máng",
        "meaning": "busy"
      },
      {
        "form": "情",
        "pinyin": "qíng",
        "meaning": "feeling"
      },
      {
        "form": "怕",
        "pinyin": "pà",
        "meaning": "fear"
      },
      {
        "form": "快",
        "pinyin": "kuài",
        "meaning": "fast"
      }
    ]
  },
  {
    "label": "Hand and action shapes",
    "kind": "shape",
    "note": "打, 找 and 把 contain 扌 on the left. It is often associated with hand actions; 把 also serves a grammatical function.",
    "members": [
      {
        "form": "打",
        "pinyin": "dǎ",
        "meaning": "hit; perform an action"
      },
      {
        "form": "找",
        "pinyin": "zhǎo",
        "meaning": "look for"
      },
      {
        "form": "把",
        "pinyin": "bǎ",
        "meaning": "hold; disposal marker"
      }
    ]
  },
  {
    "label": "Plant-related shapes",
    "kind": "shape",
    "note": "茶, 菜 and 药 have the 艹 shape at the top. It is a useful recognition cue, not a complete explanation of modern meanings.",
    "members": [
      {
        "form": "茶",
        "pinyin": "chá",
        "meaning": "tea"
      },
      {
        "form": "菜",
        "pinyin": "cài",
        "meaning": "vegetable; dish"
      },
      {
        "form": "药",
        "pinyin": "yào",
        "meaning": "medicine"
      },
      {
        "form": "花",
        "pinyin": "huā",
        "meaning": "flower"
      }
    ]
  },
  {
    "label": "Roof-related shapes",
    "kind": "shape",
    "note": "家, 安 and 室 share 宀. Notice the shapes under the roof rather than assuming every character has the meaning of a house.",
    "members": [
      {
        "form": "家",
        "pinyin": "jiā",
        "meaning": "home; family"
      },
      {
        "form": "安",
        "pinyin": "ān",
        "meaning": "peace; safety"
      },
      {
        "form": "室",
        "pinyin": "shì",
        "meaning": "room"
      }
    ]
  },
  {
    "label": "Movement-related shapes",
    "kind": "shape",
    "note": "These characters share 辶. Some describe movement or distance; others have grammatical uses. Compare them in words and sentences.",
    "members": [
      {
        "form": "这",
        "pinyin": "zhè",
        "meaning": "this"
      },
      {
        "form": "过",
        "pinyin": "guò",
        "meaning": "pass; experience marker"
      },
      {
        "form": "还",
        "pinyin": "hái",
        "meaning": "still; also"
      },
      {
        "form": "进",
        "pinyin": "jìn",
        "meaning": "enter"
      },
      {
        "form": "远",
        "pinyin": "yuǎn",
        "meaning": "far"
      },
      {
        "form": "近",
        "pinyin": "jìn",
        "meaning": "near"
      }
    ]
  }
] as CharacterFamily[]
];
export function characterFamily(pack:Pack,form:string):CharacterFamily|undefined{
 if(!/^(cmn|zh)(-|$)/.test(pack.targetLanguage))return undefined;
 const known=new Set(pack.units.flatMap(u=>u.form.match(/\p{Script=Han}/gu)??[]));
 const family=families.find(f=>f.members.some(m=>m.form===form)&&f.members.filter(m=>known.has(m.form)).length>=2);
 if(!family)return undefined;
 return {...family,members:family.members.filter(m=>known.has(m.form))};
}

