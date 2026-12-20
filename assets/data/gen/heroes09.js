/* ---------------------------------------------------------------------
   自动生成，请勿手改 —— node tools/build-data.js
   来源：research/09-幻兵图鉴与推荐.md §五（每位英雄推荐幻兵：职能、武器 · 攻击类型、自身属性、推荐幻兵与破防值）（整理日期 2026-12-20）
   字段：hero / role / weapon / attackType / attrs / recs[{name, attr, brk}]
   --------------------------------------------------------------------- */
(function () {
  'use strict';
window.FFRS_DATA = window.FFRS_DATA || {};
window.FFRS_DATA.heroBuilds = {
  "heroes": [
    {
      "hero": "雷因",
      "role": "防御者",
      "weapon": "大剑",
      "attackType": "物理",
      "attrs": ["fire"],
      "recs": [
        {
          "name": "特伦",
          "attr": "ice",
          "brk": 29
        },
        {
          "name": "艾琳",
          "attr": "earth",
          "brk": 26
        },
        {
          "name": "卡米尔",
          "attr": "water",
          "brk": 26
        },
        {
          "name": "维多利亚",
          "attr": "dark",
          "brk": 20
        }
      ]
    },
    {
      "hero": "拉斯韦尔",
      "role": "破坏者",
      "weapon": "刀",
      "attackType": "物理",
      "attrs": ["ice"],
      "recs": [
        {
          "name": "艾美利亚",
          "attr": "fire",
          "brk": 26
        },
        {
          "name": "卡米尔",
          "attr": "water",
          "brk": 26
        },
        {
          "name": "维多利亚",
          "attr": "dark",
          "brk": 20
        },
        {
          "name": "塞西尔",
          "attr": "light",
          "brk": null
        }
      ]
    },
    {
      "hero": "菲娜",
      "role": "治疗者",
      "weapon": "弓",
      "attackType": "魔法",
      "attrs": ["light"],
      "recs": [
        {
          "name": "特伦",
          "attr": "ice",
          "brk": 29
        },
        {
          "name": "艾琳",
          "attr": "earth",
          "brk": 26
        },
        {
          "name": "艾美利亚",
          "attr": "fire",
          "brk": 26
        },
        {
          "name": "卡米尔",
          "attr": "water",
          "brk": 26
        }
      ]
    },
    {
      "hero": "莉德",
      "role": "攻击者",
      "weapon": "锤",
      "attackType": "物理",
      "attrs": ["earth"],
      "recs": [
        {
          "name": "特伦",
          "attr": "ice",
          "brk": 29
        },
        {
          "name": "艾美利亚",
          "attr": "fire",
          "brk": 26
        },
        {
          "name": "塞西尔",
          "attr": "light",
          "brk": null
        },
        {
          "name": "克莱夫",
          "attr": "fire",
          "brk": null
        }
      ]
    },
    {
      "hero": "杰科",
      "role": "攻击者",
      "weapon": "火枪",
      "attackType": "物理",
      "attrs": ["wind", "thunder"],
      "recs": [
        {
          "name": "特伦",
          "attr": "ice",
          "brk": 29
        },
        {
          "name": "艾琳",
          "attr": "earth",
          "brk": 26
        },
        {
          "name": "艾美利亚",
          "attr": "fire",
          "brk": 26
        },
        {
          "name": "塞西尔",
          "attr": "light",
          "brk": null
        }
      ]
    },
    {
      "hero": "尼科尔",
      "role": "支援者",
      "weapon": "书籍",
      "attackType": "魔法",
      "attrs": ["water"],
      "recs": [
        {
          "name": "特伦",
          "attr": "ice",
          "brk": 29
        },
        {
          "name": "艾琳",
          "attr": "earth",
          "brk": 26
        },
        {
          "name": "艾美利亚",
          "attr": "fire",
          "brk": 26
        },
        {
          "name": "维多利亚",
          "attr": "dark",
          "brk": 20
        }
      ]
    },
    {
      "hero": "樱",
      "role": "攻击者",
      "weapon": "魔棒",
      "attackType": "魔法",
      "attrs": ["thunder", "light", "dark"],
      "recs": [
        {
          "name": "特伦",
          "attr": "ice",
          "brk": 29
        },
        {
          "name": "艾琳",
          "attr": "earth",
          "brk": 26
        },
        {
          "name": "艾美利亚",
          "attr": "fire",
          "brk": 26
        },
        {
          "name": "克莱夫",
          "attr": "fire",
          "brk": null
        }
      ]
    },
    {
      "hero": "魔人菲娜",
      "role": "阻碍者",
      "weapon": "鞭",
      "attackType": "魔法",
      "attrs": ["dark"],
      "recs": [
        {
          "name": "特伦",
          "attr": "ice",
          "brk": 29
        },
        {
          "name": "艾琳",
          "attr": "earth",
          "brk": 26
        },
        {
          "name": "卡米尔",
          "attr": "water",
          "brk": 26
        },
        {
          "name": "塞西尔",
          "attr": "light",
          "brk": null
        }
      ]
    }
  ],
  "note": "思路：一具补职能、一具补英雄自身打不出的属性；BOSS 攻略通常让菲娜配莉亚当第二治疗（重复职能有时也对）。"
};
})();
