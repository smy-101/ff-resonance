/* =====================================================================
   assets/data/visions.js —— 幻兵的手写补充（与 research/09 生成的数据按名字合并）
   ---------------------------------------------------------------------
   26 具幻兵的事实（职能、原作、初始属性、共鸣、获取、觉醒、大师能力 AP）由
   tools/build-data.js 从 research/09 生成到 assets/data/gen/visions09.js。
   这里只留「生成数据里没有的东西」：
     slug     固定锚点（#v-<slug>），URL 与搜索链接用它（支线幻兵用拼音，不写未核实的罗马化名）
     glyph    头像位的衬线字记号
     en / ja  英文 / 日文名（资料里没有的写 null，页面显示待补）
     aliasNote  别名缺项说明
     prereq   前置条件（支线幻兵）
     note     备注
   其余推荐、觉醒规律、MR / AP 等见 gen/roles09.js。
   ===================================================================== */
(function () {
  'use strict';
  var F = window.FFRS_DATA = window.FFRS_DATA || {};

  F.visionsMeta = [
    { slug: 'clive', name: '克莱夫', glyph: '克莱', en: 'Clive', ja: 'クライヴ' },
    { slug: 'cloud', name: '克劳德', glyph: '克劳', en: 'Cloud', ja: 'クラウド' },
    { slug: 'terra', name: '蒂娜', glyph: '蒂娜', en: 'Terra', ja: 'ティナ' },
    { slug: 'warrior-of-light', name: '光之战士', glyph: '光之', en: 'Warrior of Light', ja: '光の戦士' },
    { slug: 'noctis', name: '诺克提斯', glyph: '诺克', en: 'Noctis', ja: 'ノクティス' },
    { slug: 'onion-knight', name: '洋葱剑士', glyph: '洋葱', en: 'Onion Knight', ja: 'オニオンナイト' },
    { slug: 'zidane', name: '吉坦', glyph: '吉坦', en: 'Zidane', ja: 'ジタン' },
    { slug: 'firion', name: '弗利奥尼尔', glyph: '弗利', en: 'Firion', ja: 'フリオニール' },
    { slug: 'squall', name: '斯考尔', glyph: '斯考', en: 'Squall', ja: 'スコール' },
    { slug: 'tidus', name: '提达', glyph: '提达', en: 'Tidus', ja: 'ティーダ' },
    { slug: 'cecil', name: '塞西尔', glyph: '塞西', en: 'Cecil', ja: 'セシル' },
    { slug: 'shantotto', name: '香托托', glyph: '香托', en: 'Shantotto', ja: 'シャントット' },
    { slug: 'yshtola', name: '雅·修特拉', glyph: '雅修', en: "Y'shtola", ja: 'ヤ・シュトラ' },
    { slug: 'bartz', name: '巴兹', glyph: '巴兹', en: 'Bartz', ja: 'バッツ' },
    { slug: 'lightning', name: '雷光', glyph: '雷光', en: 'Lightning', ja: 'ライトニング' },
    { slug: 'vaan', name: '梵', glyph: '梵', en: 'Vaan', ja: 'ヴァン' },
    { slug: 'tronn', name: '特伦', glyph: '特伦', en: 'Tronn', ja: null, aliasNote: '日文名待补', note: '火 / 冰 / 雷三属性攻击魔法' },
    { slug: 'leah', name: '莉亚', glyph: '莉亚', en: 'Leah', ja: null, aliasNote: '日文名待补', note: '回血、自带分析、魅惑无效' },
    { slug: 'ailun', name: '艾琳', glyph: '艾琳', en: null, ja: null, aliasNote: '英 / 日名待补', note: '支线中每 1 块坚钢石（精金）可为 1 名英雄打造武器。' },
    { slug: 'ameiliya', name: '艾美利亚', glyph: '艾美', en: null, ja: null, aliasNote: '英 / 日名待补', prereq: '需先完成杰科支线「遗留的硬币」' },
    { slug: 'kamier', name: '卡米尔', glyph: '卡米', en: null, ja: null, aliasNote: '英 / 日名待补' },
    { slug: 'weiduoliya', name: '维多利亚', glyph: '维多', en: null, ja: null, aliasNote: '英 / 日名待补' },
    { slug: 'weiluhelumu', name: '维鲁赫鲁姆', glyph: '维鲁', en: null, ja: null, aliasNote: '英 / 日名待补', prereq: '需先完成卡米尔支线「魔列车的呼唤声」' },
    { slug: 'caihua', name: '彩花', glyph: '彩花', en: null, ja: null, aliasNote: '英 / 日名待补' },
    { slug: 'xialuote', name: '夏洛特', glyph: '夏洛', en: null, ja: null, aliasNote: '英 / 日名待补' },
    { slug: 'sephiroth', name: '萨菲罗斯', glyph: '萨菲', en: 'Sephiroth', ja: 'セフィロス', note: 'Lv45，HP 250,000。可先拒绝，之后再回来。' }
  ];

  /* 幻兵系统要点（research/03 §二；职能、推荐、觉醒、MR 见 gen/roles09.js 与幻兵页） */
  F.visionRules = [
    { t: '不会错过', d: '获取方式 4 种，全部不会错过，通关后可以补齐。' },
    { t: '没有专属', d: '任何幻兵可以装备给任何角色。光之祠堂每座 3 问，怎么答都会给；4 座祠堂需要飞空艇才能去。' },
    { t: '独立成长', d: '幻兵用得越多解锁越多，精通等级不跨角色共享。' },
    { t: '每具 1 招共鸣', d: '共鸣是追加阶段的终结技；26 具的共鸣与效果见各卡片，属性由幻兵决定。' },
    { t: '觉醒素材', d: '魔石碎片 / 魔石 / 魔石结晶，数量稀少。第 1 章后回格兰珀特找光之莫古力觉醒；来源见收集清单的「魔石来源」。' },
    { t: '奖杯', d: '10 具「集结的幻影」；26 具「祈祷凝成结晶」。' }
  ];
})();
