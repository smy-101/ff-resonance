/* =====================================================================
   assets/data/visions.js —— 幻兵 26 具（手写；research/03 §二）
   ---------------------------------------------------------------------
   顺序：光之祠堂 16 → 剧情 2 → 支线 7 → 战斗 1。
   glyph = 头像位的临时记号；resonance = 共鸣技（只写已核实的）；
   en / ja 缺的写 null，页面显示「待补」。支线幻兵的锚点用拼音，
   避免把未核实的罗马化名写进 URL。
   ===================================================================== */
(function () {
  'use strict';
  var F = window.FFRS_DATA = window.FFRS_DATA || {};

  F.visions = [
    {
      "slug": "clive",
      "name": "克莱夫",
      "glyph": "克莱",
      "en": "Clive",
      "ja": "クライヴ",
      "role": "破坏者",
      "method": "sanctum",
      "chapter": 1,
      "place": "格兰谢尔特"
    },
    {
      "slug": "cloud",
      "name": "克劳德",
      "glyph": "克劳",
      "en": "Cloud",
      "ja": "クラウド",
      "role": "破坏者",
      "method": "sanctum",
      "chapter": 1,
      "place": "格兰珀特",
      "resonance": {
        "name": "凌空破 (Climhazzard)",
        "desc": "雷属性 · 物理单体 · 高暴击"
      }
    },
    {
      "slug": "terra",
      "name": "蒂娜",
      "glyph": "蒂娜",
      "en": "Terra",
      "ja": "ティナ",
      "role": "攻击者",
      "method": "sanctum",
      "chapter": 1,
      "place": "克罗伯斯"
    },
    {
      "slug": "warrior-of-light",
      "name": "光之战士",
      "glyph": "光之",
      "en": "Warrior of Light",
      "ja": "光の戦士",
      "role": "防御者",
      "method": "sanctum",
      "chapter": 1,
      "place": "格兰珀特",
      "resonance": {
        "name": "水晶勇者",
        "desc": ""
      }
    },
    {
      "slug": "noctis",
      "name": "诺克提斯",
      "glyph": "诺克",
      "en": "Noctis",
      "ja": "ノクティス",
      "role": "攻击者",
      "method": "sanctum",
      "chapter": 2,
      "place": "迪尔纳特"
    },
    {
      "slug": "onion-knight",
      "name": "洋葱剑士",
      "glyph": "洋葱",
      "en": "Onion Knight",
      "ja": "オニオンナイト",
      "role": "攻击者",
      "method": "sanctum",
      "chapter": 2,
      "place": "迪尔纳特"
    },
    {
      "slug": "zidane",
      "name": "吉坦",
      "glyph": "吉坦",
      "en": "Zidane",
      "ja": "ジタン",
      "role": "阻碍者",
      "method": "sanctum",
      "chapter": 2,
      "place": "迪尔纳特"
    },
    {
      "slug": "firion",
      "name": "弗利奥尼尔",
      "glyph": "弗利",
      "en": "Firion",
      "ja": "フリオニール",
      "role": "破坏者",
      "method": "sanctum",
      "chapter": 3,
      "place": "奥尔德里昂"
    },
    {
      "slug": "squall",
      "name": "斯考尔",
      "glyph": "斯考",
      "en": "Squall",
      "ja": "スコール",
      "role": "攻击者",
      "method": "sanctum",
      "chapter": 3,
      "place": "奥尔德里昂"
    },
    {
      "slug": "tidus",
      "name": "提达",
      "glyph": "提达",
      "en": "Tidus",
      "ja": "ティーダ",
      "role": "破坏者",
      "method": "sanctum",
      "chapter": 3,
      "place": "奥尔德里昂"
    },
    {
      "slug": "cecil",
      "name": "塞西尔",
      "glyph": "塞西",
      "en": "Cecil",
      "ja": "セシル",
      "role": "防御者",
      "method": "sanctum",
      "chapter": 4,
      "place": "佐尔达多"
    },
    {
      "slug": "shantotto",
      "name": "香托托",
      "glyph": "香托",
      "en": "Shantotto",
      "ja": "シャントット",
      "role": "攻击者",
      "method": "sanctum",
      "chapter": 4,
      "place": "佐尔达多"
    },
    {
      "slug": "yshtola",
      "name": "雅·修特拉",
      "glyph": "雅修",
      "en": "Y'shtola",
      "ja": "ヤ・シュトラ",
      "role": "破坏者",
      "method": "sanctum",
      "chapter": 4,
      "place": "佐尔达多"
    },
    {
      "slug": "bartz",
      "name": "巴兹",
      "glyph": "巴兹",
      "en": "Bartz",
      "ja": "バッツ",
      "role": "破坏者",
      "method": "sanctum",
      "chapter": 5,
      "place": "密西迪亚"
    },
    {
      "slug": "lightning",
      "name": "雷光",
      "glyph": "雷光",
      "en": "Lightning",
      "ja": "ライトニング",
      "role": "破坏者",
      "method": "sanctum",
      "chapter": 5,
      "place": "密西迪亚"
    },
    {
      "slug": "vaan",
      "name": "梵",
      "glyph": "梵",
      "en": "Vaan",
      "ja": "ヴァン",
      "role": "破坏者",
      "method": "sanctum",
      "chapter": 5,
      "place": "密西迪亚"
    },
    {
      "slug": "tronn",
      "name": "特伦",
      "glyph": "特伦",
      "en": "Tronn",
      "ja": null,
      "aliasNote": "日文名待补",
      "role": "破坏者",
      "method": "story",
      "chapter": 1,
      "place": "米特拉镇",
      "note": "火 / 冰 / 雷三属性攻击魔法"
    },
    {
      "slug": "leah",
      "name": "莉亚",
      "glyph": "莉亚",
      "en": "Leah",
      "ja": null,
      "aliasNote": "日文名待补",
      "role": "治疗者",
      "method": "story",
      "chapter": 1,
      "place": "米特拉镇",
      "note": "回血、自带分析、魅惑无效"
    },
    {
      "slug": "ailun",
      "name": "艾琳",
      "glyph": "艾琳",
      "en": null,
      "ja": null,
      "aliasNote": "英 / 日名待补",
      "role": "破坏者",
      "method": "side",
      "chapter": 5,
      "quest": "炼意者",
      "place": "工业都市迪尔马基亚",
      "note": "支线中每 1 块坚钢石（精金）可为 1 名英雄打造武器。"
    },
    {
      "slug": "ameiliya",
      "name": "艾美利亚",
      "glyph": "艾美",
      "en": null,
      "ja": null,
      "aliasNote": "英 / 日名待补",
      "role": "阻碍者",
      "method": "side",
      "chapter": 5,
      "quest": "觉悟的结局",
      "place": "帝都佐尔达多",
      "prereq": "需先完成杰科支线「遗留的硬币」"
    },
    {
      "slug": "kamier",
      "name": "卡米尔",
      "glyph": "卡米",
      "en": null,
      "ja": null,
      "aliasNote": "英 / 日名待补",
      "role": "攻击者",
      "method": "side",
      "chapter": 5,
      "quest": "魔列车的呼唤声",
      "place": "帝都居住区"
    },
    {
      "slug": "weiduoliya",
      "name": "维多利亚",
      "glyph": "维多",
      "en": null,
      "ja": null,
      "aliasNote": "英 / 日名待补",
      "role": "攻击者",
      "method": "side",
      "chapter": 5,
      "quest": "增殖！维多利亚的恐怖",
      "place": "魔道都市密西迪亚"
    },
    {
      "slug": "weiluhelumu",
      "name": "维鲁赫鲁姆",
      "glyph": "维鲁",
      "en": null,
      "ja": null,
      "aliasNote": "英 / 日名待补",
      "role": "防御者",
      "method": "side",
      "chapter": 5,
      "quest": "被称为叛徒的将军",
      "place": "佐尔达多城前广场",
      "prereq": "需先完成卡米尔支线"
    },
    {
      "slug": "caihua",
      "name": "彩花",
      "glyph": "彩花",
      "en": null,
      "ja": null,
      "aliasNote": "英 / 日名待补",
      "role": "治疗者",
      "method": "side",
      "chapter": 7,
      "quest": "宝贝徒弟",
      "place": "紫安镇（法尔姆）"
    },
    {
      "slug": "xialuote",
      "name": "夏洛特",
      "glyph": "夏洛",
      "en": null,
      "ja": null,
      "aliasNote": "英 / 日名待补",
      "role": "防御者",
      "method": "side",
      "chapter": 7,
      "quest": "弱者之盾",
      "place": "港都格兰珀特"
    },
    {
      "slug": "sephiroth",
      "name": "萨菲罗斯",
      "glyph": "萨菲",
      "en": "Sephiroth",
      "ja": "セフィロス",
      "role": "攻击者",
      "method": "battle",
      "chapter": 5,
      "chapterLabel": "第 5 章起",
      "place": "漩涡洞窟（格兰珀特与格兰谢尔特之间）",
      "note": "Lv45，HP 250,000。可先拒绝，之后再回来。"
    }
  ];

  /* 幻兵系统要点与奖杯（research/03 §二） */
  F.visionRules = [
    { t: '不会错过', d: '获取方式 4 种，全部不会错过，通关后可以补齐。' },
    { t: '没有专属', d: '任何幻兵可以装备给任何角色。光之祠堂每座 3 问，怎么答都会给；4 座祠堂需要飞空艇才能去。' },
    { t: '独立成长', d: '幻兵用得越多解锁越多，精通等级不跨角色共享。' },
    { t: '每具 1 招共鸣', d: '共鸣是追加阶段的终结技；已核实的例子见各卡片，其余待采集。' },
    { t: '觉醒素材', d: '魔石碎片 / 魔石 / 魔石结晶，数量稀少。第 1 章后回格兰珀特找光之莫古力觉醒；来源见收集清单的「魔石来源」。' },
    { t: '奖杯', d: '10 具「集结的幻影」；26 具「祈祷凝成结晶」。' }
  ];

  /* 每具幻兵的觉醒素材种类与数量：资料里只有素材种类，数量待采集 */
  F.awake = '魔石碎片 / 魔石 / 魔石结晶';
})();
