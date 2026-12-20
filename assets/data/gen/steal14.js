/* ---------------------------------------------------------------------
   自动生成，请勿手改 —— node tools/build-data.js
   来源：research/14-竞技场偷窃与刷资源.md §二（整理日期 2026-12-20）
   gear 只能偷到的装备 40 件（kind 饰品 / 武器 / 防具，name，sources[] 每处来源 {enemy, place}，raw 括号原文）；gearCount 行数 / 件数（41 行 / 40 件，符文射手两处来源）；bosses BOSS 偷窃（normal / rare）
   --------------------------------------------------------------------- */
(function () {
  'use strict';
window.FFRS_DATA = window.FFRS_DATA || {};
window.FFRS_DATA.steal14 = {
  "intro": ["来源：吉坦（阻碍者，祠堂在迪尔纳特第 2 章）MR1「偷窃」(15 AP)、MR5「抢夺」(20 AP，攻击并偷)；觉醒 1「辨别」（稀有几率 ↑）、觉醒 3「珍宝猎人」（偷窃成功必得稀有）——后两者装备吉坦即生效不占 AP；「偷窃 / 抢夺」需在「装备能力」里装上并花 AP，任何幻兵下都能装。", "配件：盗贼护臂（水晶塔 / 飞空艇商店 4,000 金币）提升偷窃成功率。", "游戏不显示几率。"],
  "magicite": [
    {
      "item": "魔石碎片",
      "target": "仙人掌怪",
      "place": "迪尔纳特、格罗诺亚世界地图等"
    },
    {
      "item": "魔石",
      "target": "仙人掌巨怪",
      "place": "格罗诺亚、法尔姆世界地图"
    },
    {
      "item": "魔石结晶",
      "target": "巨无霸仙人掌巨怪",
      "place": "竞技场"
    }
  ],
  "gear": [
    {
      "kind": "饰品",
      "name": "金刚珠",
      "sources": [
        {
          "enemy": "金属触手妖稀有",
          "place": null
        },
        {
          "enemy": "奥伯龙",
          "place": null
        }
      ],
      "raw": "金属触手妖稀有 / 奥伯龙"
    },
    {
      "kind": "饰品",
      "name": "疾风之手链",
      "sources": [
        {
          "enemy": "石像兽",
          "place": "水之神殿"
        }
      ],
      "raw": "石像兽 · 水之神殿"
    },
    {
      "kind": "饰品",
      "name": "天使戒指",
      "sources": [
        {
          "enemy": "大地巨虫",
          "place": null
        }
      ],
      "raw": "大地巨虫"
    },
    {
      "kind": "饰品",
      "name": "魔法坠饰",
      "sources": [
        {
          "enemy": "奇美拉",
          "place": null
        }
      ],
      "raw": "奇美拉"
    },
    {
      "kind": "饰品",
      "name": "疾风发簪",
      "sources": [
        {
          "enemy": "变形虫",
          "place": null
        }
      ],
      "raw": "变形虫"
    },
    {
      "kind": "饰品",
      "name": "铁木屐",
      "sources": [
        {
          "enemy": "厄庇墨透斯",
          "place": null
        }
      ],
      "raw": "厄庇墨透斯"
    },
    {
      "kind": "饰品",
      "name": "剧毒护符",
      "sources": [
        {
          "enemy": "毁灭魔界花",
          "place": null
        }
      ],
      "raw": "毁灭魔界花"
    },
    {
      "kind": "饰品",
      "name": "愤怒指环",
      "sources": [
        {
          "enemy": "死化奇美拉",
          "place": null
        }
      ],
      "raw": "死化奇美拉"
    },
    {
      "kind": "饰品",
      "name": "吸血护符",
      "sources": [
        {
          "enemy": "木卫三",
          "place": "龙之颚"
        }
      ],
      "raw": "木卫三 · 龙之颚"
    },
    {
      "kind": "武器",
      "name": "奥秘之刃",
      "sources": [
        {
          "enemy": "丝卡蒂",
          "place": null
        }
      ],
      "raw": "丝卡蒂"
    },
    {
      "kind": "武器",
      "name": "星光之刃",
      "sources": [
        {
          "enemy": "红色果酱怪",
          "place": null
        }
      ],
      "raw": "红色果酱怪"
    },
    {
      "kind": "武器",
      "name": "护盾长杖",
      "sources": [
        {
          "enemy": "奥伯龙",
          "place": null
        }
      ],
      "raw": "奥伯龙 / 研究所废墟"
    },
    {
      "kind": "武器",
      "name": "疾风鞭",
      "sources": [
        {
          "enemy": "研究所废墟",
          "place": null
        }
      ],
      "raw": "奥伯龙 / 研究所废墟"
    },
    {
      "kind": "武器",
      "name": "战斗长杖",
      "sources": [
        {
          "enemy": "水晶塔各敌",
          "place": null
        }
      ],
      "raw": "水晶塔各敌"
    },
    {
      "kind": "武器",
      "name": "转盘枪",
      "sources": [
        {
          "enemy": "水晶塔各敌",
          "place": null
        }
      ],
      "raw": "水晶塔各敌"
    },
    {
      "kind": "武器",
      "name": "神锤",
      "sources": [
        {
          "enemy": "水晶塔各敌",
          "place": null
        }
      ],
      "raw": "水晶塔各敌"
    },
    {
      "kind": "武器",
      "name": "月华之雨",
      "sources": [
        {
          "enemy": "水晶塔各敌",
          "place": null
        }
      ],
      "raw": "水晶塔各敌"
    },
    {
      "kind": "武器",
      "name": "死灵之书",
      "sources": [
        {
          "enemy": "水晶塔各敌",
          "place": null
        }
      ],
      "raw": "水晶塔各敌"
    },
    {
      "kind": "武器",
      "name": "破防者",
      "sources": [
        {
          "enemy": "布丁公主",
          "place": null
        }
      ],
      "raw": "布丁公主"
    },
    {
      "kind": "武器",
      "name": "审问官小锤",
      "sources": [
        {
          "enemy": "疯狂的暴君",
          "place": null
        }
      ],
      "raw": "疯狂的暴君"
    },
    {
      "kind": "武器",
      "name": "铁制短棍",
      "sources": [
        {
          "enemy": "罗塞塔",
          "place": null
        }
      ],
      "raw": "罗塞塔"
    },
    {
      "kind": "武器",
      "name": "秘银炮",
      "sources": [
        {
          "enemy": "掘地装甲",
          "place": "兵器工厂"
        }
      ],
      "raw": "掘地装甲 · 兵器工厂"
    },
    {
      "kind": "武器",
      "name": "权杖",
      "sources": [
        {
          "enemy": "夺灵魔",
          "place": null
        }
      ],
      "raw": "夺灵魔"
    },
    {
      "kind": "武器",
      "name": "力之鞭",
      "sources": [
        {
          "enemy": "触手妖",
          "place": null
        }
      ],
      "raw": "触手妖"
    },
    {
      "kind": "武器",
      "name": "符文射手",
      "sources": [
        {
          "enemy": "恐鹤",
          "place": "林间道路"
        },
        {
          "enemy": "迷失搜寻者",
          "place": "龙之颚"
        }
      ],
      "raw": "恐鹤 · 林间道路 / 迷失搜寻者 · 龙之颚，同一件两处来源"
    },
    {
      "kind": "武器",
      "name": "电击鞭",
      "sources": [
        {
          "enemy": "雷电基迦巨人",
          "place": null
        }
      ],
      "raw": "雷电基迦巨人"
    },
    {
      "kind": "武器",
      "name": "咒焰",
      "sources": [
        {
          "enemy": "欧罗巴",
          "place": null
        }
      ],
      "raw": "欧罗巴"
    },
    {
      "kind": "武器",
      "name": "强击长杖",
      "sources": [
        {
          "enemy": "冥鬼之眼",
          "place": "竞技场"
        }
      ],
      "raw": "冥鬼之眼 · 竞技场"
    },
    {
      "kind": "武器",
      "name": "荆棘鞭",
      "sources": [
        {
          "enemy": "突袭触手妖",
          "place": null
        }
      ],
      "raw": "突袭触手妖"
    },
    {
      "kind": "防具",
      "name": "黑法袍",
      "sources": [
        {
          "enemy": "暗黑魔道师",
          "place": null
        }
      ],
      "raw": "暗黑魔道师"
    },
    {
      "kind": "防具",
      "name": "骨铠甲",
      "sources": [
        {
          "enemy": "魔界花侯爵",
          "place": null
        }
      ],
      "raw": "魔界花侯爵"
    },
    {
      "kind": "防具",
      "name": "烈火骑士甲",
      "sources": [
        {
          "enemy": "熔龙",
          "place": null
        }
      ],
      "raw": "熔龙"
    },
    {
      "kind": "防具",
      "name": "钻石铠甲",
      "sources": [
        {
          "enemy": "古代石像兽",
          "place": null
        }
      ],
      "raw": "古代石像兽"
    },
    {
      "kind": "防具",
      "name": "冰天骑士甲",
      "sources": [
        {
          "enemy": "智化奇美拉",
          "place": null
        }
      ],
      "raw": "智化奇美拉"
    },
    {
      "kind": "防具",
      "name": "幻术法袍",
      "sources": [
        {
          "enemy": "漩涡",
          "place": null
        }
      ],
      "raw": "漩涡"
    },
    {
      "kind": "防具",
      "name": "幻象外套",
      "sources": [
        {
          "enemy": "中尉",
          "place": null
        }
      ],
      "raw": "中尉"
    },
    {
      "kind": "防具",
      "name": "神谕铠甲",
      "sources": [
        {
          "enemy": "蓝色触手妖",
          "place": null
        }
      ],
      "raw": "蓝色触手妖"
    },
    {
      "kind": "防具",
      "name": "护神大铠",
      "sources": [
        {
          "enemy": "夏塔克鸟",
          "place": null
        }
      ],
      "raw": "夏塔克鸟"
    },
    {
      "kind": "防具",
      "name": "岩石屏障",
      "sources": [
        {
          "enemy": "狱蟾蜍",
          "place": null
        }
      ],
      "raw": "狱蟾蜍"
    },
    {
      "kind": "防具",
      "name": "符文鳞甲",
      "sources": [
        {
          "enemy": "飞龙",
          "place": "佐尔达多世界地图 / 竞技场"
        }
      ],
      "raw": "飞龙 · 佐尔达多世界地图 / 竞技场"
    }
  ],
  "consumables": ["缎带（梅萨里娜稀有 · 水晶塔，可反复）、安全别针（死亡面具 / 诅咒雷多斯龙）、圣灵药（吉尔伽美什 / 沉睡狮 / 地龙）、不死鸟羽毛、特级以太；金色小 / 大 / 巨大甲壳（金币龟系）卖 2,500 / 5,000 / 10,000。"],
  "bosses": [
    {
      "boss": "蚁狮",
      "normal": ["土遁卷轴·壹"],
      "rare": []
    },
    {
      "boss": "新型魔导兵器",
      "normal": ["恢复药"],
      "rare": []
    },
    {
      "boss": "巨无霸仙人掌巨怪",
      "normal": ["魔雾特级以太"],
      "rare": ["魔石结晶"]
    },
    {
      "boss": "仙人掌巨怪",
      "normal": ["魔雾高级以太"],
      "rare": ["魔石"]
    },
    {
      "boss": "吉尔伽美什",
      "normal": ["以太", "手里剑", "魔雾高级以太"],
      "rare": ["风魔手里剑", "圣灵药"]
    },
    {
      "boss": "熔龙",
      "normal": ["特级恢复药"],
      "rare": ["烈火骑士甲"]
    },
    {
      "boss": "沉睡狮",
      "normal": ["魔雾特级恢复药"],
      "rare": ["圣灵药"]
    },
    {
      "boss": "铁巨人",
      "normal": ["恢复药"],
      "rare": ["不死鸟之尾"]
    },
    {
      "boss": "大天骸骨",
      "normal": [],
      "rare": ["土龙人偶"]
    },
    {
      "boss": "999 号",
      "normal": ["冷静手镯"],
      "rare": []
    },
    {
      "boss": "大地巨虫",
      "normal": ["烟雾弹"],
      "rare": ["天使戒指"]
    },
    {
      "boss": "沙地巨虫",
      "normal": ["土遁卷轴·贰"],
      "rare": ["巨像兵核心"]
    },
    {
      "boss": "实验体 9 号",
      "normal": ["魔法师的碎片"],
      "rare": []
    },
    {
      "boss": "饿鬼 Ver5",
      "normal": ["耳环"],
      "rare": []
    }
  ],
  "gold": "MR1「金币猎手」(10 AP，会偷金币)、MR3「破防时金币猎手」(25 AP)、觉醒 3「顺手讨债」（梵的招式 50% 发动）；偷金每 3 次成 2 次。",
  "gearCount": {
    "rows": 41,
    "items": 40,
    "rowsByKind": {
      "饰品": 9,
      "武器": 21,
      "防具": 11
    },
    "itemsByKind": {
      "饰品": 9,
      "武器": 20,
      "防具": 11
    }
  }
};
})();
