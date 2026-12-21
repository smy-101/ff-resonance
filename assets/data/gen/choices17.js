/* ---------------------------------------------------------------------
   自动生成，请勿手改 —— node tools/build-data.js
   来源：research/17-对话选项与属性加成.md（整理日期 2026-12-21）
   choices[] = {n, ch, hero, place, spoiler, options[{idx, text, stat, amount}]} 8 处（spoiler 3 处只有编号与加成）；quests[] = {hero, quest, ch, bonus[{stat, amount}]} 8 条；advice[] 选择建议
   --------------------------------------------------------------------- */
(function () {
  'use strict';
window.FFRS_DATA = window.FFRS_DATA || {};
window.FFRS_DATA.choices17 = {
  "date": "2026-12-21",
  "stats": ["生命值", "法力值", "力量", "体力", "魔力", "精神", "速度"],
  "choices": [
    {
      "n": 1,
      "ch": 1,
      "hero": "雷因",
      "place": "土之神殿",
      "spoiler": false,
      "options": [
        {
          "idx": null,
          "text": "我来打头阵，一切都交给我指挥",
          "stat": "力量",
          "amount": 3
        },
        {
          "idx": null,
          "text": "以调查为优先，察觉到危险就立刻撤退",
          "stat": "体力",
          "amount": 3
        },
        {
          "idx": null,
          "text": "合作最重要，遇到什么事就立刻联络我",
          "stat": "精神",
          "amount": 3
        }
      ]
    },
    {
      "n": 2,
      "ch": 1,
      "hero": "菲娜",
      "place": "塞壬之塔",
      "spoiler": false,
      "options": [
        {
          "idx": null,
          "text": "我们需要你的力量，希望你和我们一起战斗",
          "stat": "法力值",
          "amount": 10
        },
        {
          "idx": null,
          "text": "战斗不是只有进攻。防守就交给你了",
          "stat": "体力",
          "amount": 3
        },
        {
          "idx": null,
          "text": "你一直都有帮到我们啊，我们可是同伴嘛",
          "stat": "精神",
          "amount": 3
        }
      ]
    },
    {
      "n": 3,
      "ch": 2,
      "hero": "莉德",
      "place": "造船厂（迪尔纳特）",
      "spoiler": false,
      "options": [
        {
          "idx": null,
          "text": "打起精神来吧，我们都会陪着你",
          "stat": "力量",
          "amount": 3
        },
        {
          "idx": null,
          "text": "莉德的哥哥会改变，说不定是有理由的",
          "stat": "魔力",
          "amount": 3
        },
        {
          "idx": null,
          "text": "无论相隔多远，你们依旧是兄妹",
          "stat": "体力",
          "amount": 3
        }
      ]
    },
    {
      "n": 4,
      "ch": 3,
      "hero": "尼科尔",
      "place": "水都奥尔德里昂",
      "spoiler": false,
      "options": [
        {
          "idx": null,
          "text": "以后也要多多指挥我们啊，靠你了",
          "stat": "生命值",
          "amount": 30
        },
        {
          "idx": null,
          "text": "这下子我们就是真正的伙伴了",
          "stat": "魔力",
          "amount": 3
        },
        {
          "idx": null,
          "text": "以后你也像平常那样，有话就直说吧",
          "stat": "速度",
          "amount": 3
        }
      ]
    },
    {
      "n": 5,
      "ch": 4,
      "hero": "杰科",
      "place": "地牢（佐尔达多）",
      "spoiler": false,
      "options": [
        {
          "idx": null,
          "text": "很高兴你能加入，以后就要靠你了",
          "stat": "生命值",
          "amount": 30
        },
        {
          "idx": null,
          "text": "杰科的枪可以给我们加强很多战力",
          "stat": "力量",
          "amount": 3
        },
        {
          "idx": null,
          "text": "一起为了守护世界而战吧",
          "stat": "体力",
          "amount": 3
        }
      ]
    },
    {
      "n": 6,
      "ch": 4,
      "hero": "拉斯韦尔",
      "place": "反叛军的基地",
      "spoiler": true,
      "options": [
        {
          "idx": 1,
          "text": null,
          "stat": "法力值",
          "amount": 10
        },
        {
          "idx": 2,
          "text": null,
          "stat": "力量",
          "amount": 3
        },
        {
          "idx": 3,
          "text": null,
          "stat": "速度",
          "amount": 3
        }
      ]
    },
    {
      "n": 7,
      "ch": 5,
      "hero": "樱",
      "place": "苏尼乌村（密西迪亚）",
      "spoiler": true,
      "options": [
        {
          "idx": 1,
          "text": null,
          "stat": "法力值",
          "amount": 10
        },
        {
          "idx": 2,
          "text": null,
          "stat": "魔力",
          "amount": 3
        },
        {
          "idx": 3,
          "text": null,
          "stat": "精神",
          "amount": 3
        }
      ]
    },
    {
      "n": 8,
      "ch": 6,
      "hero": "魔人菲娜",
      "place": "研究所废墟（格罗诺亚）",
      "spoiler": true,
      "options": [
        {
          "idx": 1,
          "text": null,
          "stat": "法力值",
          "amount": 10
        },
        {
          "idx": 2,
          "text": null,
          "stat": "魔力",
          "amount": 3
        },
        {
          "idx": 3,
          "text": null,
          "stat": "精神",
          "amount": 3
        }
      ]
    }
  ],
  "quests": [
    {
      "hero": "莉德",
      "quest": "飞向那片天空的另一端",
      "ch": 5,
      "bonus": [
        {
          "stat": "生命值",
          "amount": 100
        },
        {
          "stat": "法力值",
          "amount": 30
        },
        {
          "stat": "力量",
          "amount": 25
        },
        {
          "stat": "魔力",
          "amount": 25
        }
      ]
    },
    {
      "hero": "尼科尔",
      "quest": "尼科尔的工作",
      "ch": 5,
      "bonus": [
        {
          "stat": "生命值",
          "amount": 100
        },
        {
          "stat": "法力值",
          "amount": 30
        },
        {
          "stat": "魔力",
          "amount": 30
        },
        {
          "stat": "速度",
          "amount": 20
        }
      ]
    },
    {
      "hero": "杰科",
      "quest": "遗留的硬币",
      "ch": 5,
      "bonus": [
        {
          "stat": "生命值",
          "amount": 100
        },
        {
          "stat": "法力值",
          "amount": 30
        },
        {
          "stat": "力量",
          "amount": 30
        },
        {
          "stat": "体力",
          "amount": 20
        }
      ]
    },
    {
      "hero": "菲娜",
      "quest": "闪耀的理由",
      "ch": 6,
      "bonus": [
        {
          "stat": "生命值",
          "amount": 100
        },
        {
          "stat": "法力值",
          "amount": 30
        },
        {
          "stat": "精神",
          "amount": 30
        },
        {
          "stat": "魔力",
          "amount": 20
        }
      ]
    },
    {
      "hero": "樱",
      "quest": "密西迪亚之花",
      "ch": 6,
      "bonus": [
        {
          "stat": "生命值",
          "amount": 100
        },
        {
          "stat": "法力值",
          "amount": 30
        },
        {
          "stat": "魔力",
          "amount": 30
        },
        {
          "stat": "精神",
          "amount": 20
        }
      ]
    },
    {
      "hero": "拉斯韦尔",
      "quest": "两名最强之人",
      "ch": 7,
      "bonus": [
        {
          "stat": "生命值",
          "amount": 100
        },
        {
          "stat": "法力值",
          "amount": 30
        },
        {
          "stat": "力量",
          "amount": 30
        },
        {
          "stat": "速度",
          "amount": 20
        }
      ]
    },
    {
      "hero": "雷因",
      "quest": "全新的花朵",
      "ch": 7,
      "bonus": [
        {
          "stat": "生命值",
          "amount": 100
        },
        {
          "stat": "法力值",
          "amount": 30
        },
        {
          "stat": "体力",
          "amount": 30
        },
        {
          "stat": "力量",
          "amount": 20
        }
      ]
    },
    {
      "hero": "魔人菲娜",
      "quest": "她最后的假日",
      "ch": 6,
      "bonus": [
        {
          "stat": "生命值",
          "amount": 100
        },
        {
          "stat": "法力值",
          "amount": 30
        },
        {
          "stat": "魔力",
          "amount": 30
        },
        {
          "stat": "力量",
          "amount": 20
        }
      ]
    }
  ],
  "advice": ["物理型（雷因、拉斯韦尔、莉德、杰科）优先力量 / 速度；魔法型（菲娜、尼科尔、魔人菲娜、樱）优先魔力 / 精神；治疗者菲娜的「体力」在前期更稳，「法力值 +10」适合常放魔法的玩法。", "对话选项的量很小（+3），无需纠结；角色支线奖励（+25～30）才是大头，尽早做。"]
};
})();
