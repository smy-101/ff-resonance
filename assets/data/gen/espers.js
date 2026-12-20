/* ---------------------------------------------------------------------
   自动生成，请勿手改 —— node tools/build-data.js
   来源：research/07-幻兽与收集.md §一（整理日期 2026-12-20）
   手写补充（slug、可获得章节、战斗对应的弱点表条目等）在 assets/data/meta.js
   --------------------------------------------------------------------- */
(function () {
  'use strict';
window.FFRS_DATA = window.FFRS_DATA || {};
window.FFRS_DATA.espers = [
  {
    "id": "siren",
    "name": "塞壬",
    "en": "Siren",
    "attr": "wind",
    "region": "格兰珀特",
    "place": "塞壬之塔",
    "placeNote": null,
    "placeText": "格兰珀特 · 塞壬之塔",
    "how": "第 1 章塔顶打倒她",
    "battle": {
      "lv": 11,
      "hp": 20000,
      "note": null
    },
    "battleText": "Lv11，HP 20,000",
    "move": {
      "name": "狂迷之声",
      "desc": "几率对全体施加睡眠、沉默"
    },
    "movesText": "狂迷之声：几率对全体施加睡眠、沉默",
    "order": 1
  },
  {
    "id": "ramuh",
    "name": "拉姆",
    "en": "Ramuh",
    "attr": "thunder",
    "region": "迪尔纳特",
    "place": "雷鸣山",
    "placeNote": null,
    "placeText": "迪尔纳特 · 雷鸣山",
    "how": "第 2 章起，从矮人工坊附近的隐藏道路进雷鸣山赢试炼；他问起雷时答「感受到了恐惧」，另两个回答只会让他再问；某些剧情时段不现身",
    "battle": {
      "lv": 20,
      "hp": 24000,
      "note": null
    },
    "battleText": "Lv20，HP 24,000",
    "move": {
      "name": "制裁之雷",
      "desc": "全体雷属性魔法"
    },
    "movesText": "制裁之雷：全体雷属性魔法",
    "order": 2
  },
  {
    "id": "carbuncle",
    "name": "卡邦库尔",
    "en": "Carbuncle",
    "attr": null,
    "region": "奥尔德里昂",
    "place": "红玉洞窟",
    "placeNote": null,
    "placeText": "奥尔德里昂 · 红玉洞窟",
    "how": "第 3 章起，先读洞窟深处的石碑，3 个红宝石碎片才会依次出现在地图上（需按顺序拿），带回去即可；没有战斗",
    "battle": {
      "lv": null,
      "hp": null,
      "note": "无战斗"
    },
    "battleText": "无战斗",
    "move": {
      "name": "红宝石之光",
      "desc": "全体反射"
    },
    "movesText": "红宝石之光：全体反射",
    "order": 3
  },
  {
    "id": "leviathan",
    "name": "利维亚桑",
    "en": "Leviathan",
    "attr": "water",
    "region": "奥尔德里昂",
    "place": "多尔湖",
    "placeNote": null,
    "placeText": "奥尔德里昂 · 多尔湖",
    "how": "第 3 章在多尔湖打倒它；第 5 章起尼科尔在奥尔德里昂发布支线「尼科尔的工作」，完成结尾加入；任务唯一战斗是东南方 Lv40 鱼人，经水之洞窟回多尔湖，不再与利维亚桑战斗",
    "battle": {
      "lv": 23,
      "hp": 40000,
      "note": null
    },
    "battleText": "Lv23，HP 40,000",
    "move": {
      "name": "大海啸",
      "desc": "全体水属性魔法"
    },
    "movesText": "大海啸：全体水属性魔法",
    "order": 4
  },
  {
    "id": "titan",
    "name": "泰坦",
    "en": "Titan",
    "attr": "earth",
    "region": null,
    "place": "格兰珀特",
    "placeNote": "塞壬之塔东边沙漠",
    "placeText": "格兰珀特（塞壬之塔东边沙漠）",
    "how": "竞技场初级战斗 5（推荐 Lv32）赢到大地之锤，打破沙漠里的镇压石；竞技场第 4 章开放",
    "battle": {
      "lv": 30,
      "hp": 65000,
      "note": null
    },
    "battleText": "Lv30，HP 65,000",
    "move": {
      "name": "大地之怒",
      "desc": "全体土属性魔法"
    },
    "movesText": "大地之怒：全体土属性魔法",
    "order": 5
  },
  {
    "id": "ifrit",
    "name": "伊弗利特",
    "en": "Ifrit",
    "attr": "fire",
    "region": null,
    "place": "佐尔达多",
    "placeNote": "帝都东边火山口",
    "placeText": "佐尔达多（帝都东边火山口）",
    "how": "第 5 章起驾飞空艇飞进火山口赢试炼",
    "battle": {
      "lv": 33,
      "hp": 96000,
      "note": null
    },
    "battleText": "Lv33，HP 96,000",
    "move": {
      "name": "地狱之火炎",
      "desc": "全体火属性魔法"
    },
    "movesText": "地狱之火炎：全体火属性魔法",
    "order": 6
  },
  {
    "id": "shiva",
    "name": "希瓦",
    "en": "Shiva",
    "attr": "ice",
    "region": null,
    "place": "密西迪亚",
    "placeNote": "西南方冰封小岛",
    "placeText": "密西迪亚（西南方冰封小岛）",
    "how": "第 5 章起降落在小岛走进暴风雪赢试炼；可先拒绝",
    "battle": {
      "lv": 35,
      "hp": 115000,
      "note": null
    },
    "battleText": "Lv35，HP 115,000",
    "move": {
      "name": "钻石星尘",
      "desc": "全体冰属性魔法"
    },
    "movesText": "钻石星尘：全体冰属性魔法",
    "order": 7
  },
  {
    "id": "odin",
    "name": "奥丁",
    "en": "Odin",
    "attr": null,
    "region": "格罗诺亚",
    "place": "斩雨石碑",
    "placeNote": null,
    "placeText": "格罗诺亚 · 斩雨石碑",
    "how": "第 6 章起，越过瘴气沼泽后在斩雨石碑接支线「那刀刃能斩铁断金」：西之断崖打倒奥丁的幻影（Lv45，HP 175,000），把剑带到无名古城",
    "battle": null,
    "battleText": "—",
    "move": {
      "name": "斩铁剑",
      "desc": "全体无属性物理，几率即死"
    },
    "movesText": "斩铁剑：全体无属性物理，几率即死",
    "order": 8
  },
  {
    "id": "bahamut",
    "name": "巴哈姆特",
    "en": "Bahamut",
    "attr": null,
    "region": null,
    "place": "飞空艇",
    "placeNote": null,
    "placeText": "飞空艇",
    "how": "第 7 章起，其余 7 只（卡邦库尔、拉姆、利维亚桑、伊弗利特、希瓦、泰坦、奥丁）全部到手后，进飞空艇菲娜听到呼唤，告诉埃文准备好了",
    "battle": {
      "lv": 50,
      "hp": 200000,
      "note": "无弱点"
    },
    "battleText": "Lv50，HP 200,000，无弱点",
    "move": {
      "name": "百万火光",
      "desc": "全体无属性魔法；倒计时归零即放；储存受到的属性攻击累积后反击"
    },
    "movesText": "百万火光：全体无属性魔法；倒计时归零即放；储存受到的属性攻击累积后反击",
    "order": 9
  }
];
})();
