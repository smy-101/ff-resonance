/* =====================================================================
   assets/data/items.js —— 装备、道具、素材与能力（手写）
   ---------------------------------------------------------------------
   资料里目前只有零星条目（research/02、03、04、06、07），所以这里只放
   已知的示例行：每行标明出处里写到了什么，没写到的数值一律 null
   （页面显示「待采集」）。完整的武器防具数值表、能力 561 项索引待采集。
   ===================================================================== */
(function () {
  'use strict';
  var F = window.FFRS_DATA = window.FFRS_DATA || {};

  /* 武器 / 防具类型（对应 9 种「试炼」，research/02 §6、04 §五） */
  F.gearTypes = {
    weapon: ['大剑', '刀', '锤', '魔棒', '弓', '火枪'],
    armor: ['轻装', '重装', '披风']
  };

  /* 装备与道具示例。kind：weapon 武器 / armor 防具 / accessory 饰品（分类待核）/ item 道具 / material 素材 / key 重要物品 */
  F.items = [
    { name: '深红烈焰皮甲', kind: 'armor', type: null, typeNote: '具体分类待核', src: '雷因的初始装备', atk: null, def: null, eff: null, chapter: 1 },
    { name: '体力耳环', kind: 'accessory', type: null, typeNote: '饰品为推测分类，待核', src: '雷因的初始装备', atk: null, def: null, eff: null, chapter: 1 },
    { name: '僧侣念珠', kind: 'accessory', type: null, typeNote: '饰品为推测分类，待核', src: '第 1 章应对塞壬「诱惑」的对策之一', atk: null, def: null, eff: '用于防魅惑（具体效果待核）', chapter: 1 },
    { name: '火遁卷轴', kind: 'item', type: null, src: 'BOSS 前的宝箱', atk: null, def: null, eff: '拿到什么卷轴，就是在提示 BOSS 怕什么属性', chapter: 1 },
    { name: '冰遁卷轴', kind: 'item', type: null, src: 'BOSS 前的宝箱', atk: null, def: null, eff: '同上：是弱点提示', chapter: 1 },
    { name: '雷遁卷轴', kind: 'item', type: null, src: 'BOSS 前的宝箱', atk: null, def: null, eff: '同上：是弱点提示', chapter: 1 },
    { name: '古老的火枪', kind: 'weapon', type: '火枪', src: '忘却之宫石板碎片 76 个的宝箱', atk: null, def: null, eff: '计入奖杯「天之武具」', chapter: null },
    { name: '古老的鞭', kind: 'weapon', type: null, typeNote: '鞭不在 9 种试炼类型里，分类待核', src: '忘却之宫石板碎片 84 个的宝箱', atk: null, def: null, eff: '计入奖杯「天之武具」', chapter: null },
    { name: '方舟汲取', kind: null, type: null, typeNote: '种类待核', src: '忘却之宫最后两箱之一（碎片 99）', atk: null, def: null, eff: '纯收集', chapter: null },
    { name: '携光之刃', kind: null, type: null, typeNote: '种类待核', src: '忘却之宫最后两箱之一（碎片 99）', atk: null, def: null, eff: '纯收集', chapter: null },
    { name: '源氏护手', kind: null, type: null, typeNote: '种类待核', src: '被吉尔伽美什在初战（Lv11）后偷走', atk: null, def: null, eff: null, chapter: 1 },
    { name: '大地之锤', kind: 'key', type: null, src: '竞技场初级战斗 5（推荐 Lv32）首胜', atk: null, def: null, eff: '用来打破格兰珀特沙漠里的镇压石（泰坦）', chapter: 4 },
    { name: '通关证书', kind: 'key', type: null, src: '竞技场', atk: null, def: null, eff: '竞技场道具交换处购买魔石需要', chapter: 4 }
  ];

  /* 素材与收集品 */
  F.materials = [
    { name: '魔石碎片', en: 'Magicite Shard', ja: '魔石', use: '幻兵觉醒', total: 27, src: '宝箱、特殊敌人、任务、竞技场首胜；用完后可在竞技场道具交换处购买（10,000 金币）' },
    { name: '魔石', en: 'Magicite', ja: '魔石', use: '幻兵觉醒', total: 30, src: '同上（竞技场道具交换处 50,000 金币）' },
    { name: '魔石结晶', en: 'Magicite Cryst', ja: '魔石', use: '幻兵觉醒', total: 29, src: '同上（竞技场道具交换处 250,000 金币；另有一艘商船出售）' },
    { name: '坚钢石（精金）', en: 'Adamantite', ja: 'アダマンタイト', use: '艾琳每 1 块为 1 名英雄打造武器', total: null, src: '石板碎片 80、89 各 1 个；其余地点待采' },
    { name: '红宝石碎片', en: null, ja: null, use: '卡邦库尔：先读红玉洞窟深处的石碑，3 个碎片依次出现在地图上（需按顺序拿）', total: 3, src: '红玉洞窟' },
    { name: '石板碎片', en: 'Tablet Shard', ja: '石板のカケラ', use: '交给忘却之宫的失忆公主换宝箱', total: 99, src: '各岛城镇与迷宫，48 处地点' },
    { name: '白辉石', en: null, ja: null, use: '待采', total: null, src: '第 6 章 · 研究所废墟' }
  ];

  /* 能力示例。kind：limit 极限技 / resonance 共鸣 / passive 被动 / active 主动技能 / magic 魔法 */
  F.abilities = [
    { name: '无尽驱动', kind: 'limit', owner: '雷因', lv: 'Lv1', elem: 'fire', desc: '火属性物理单体；对破防中的敌人伤害 +50%', chapter: null },
    { name: '深红突袭', kind: 'limit', owner: '雷因', lv: 'Lv25', elem: null, desc: null, chapter: null },
    { name: '凌空破 (Climhazzard)', kind: 'resonance', owner: '幻兵 克劳德', lv: null, elem: 'thunder', desc: '雷属性物理单体，高暴击', chapter: 1 },
    { name: '水晶勇者', kind: 'resonance', owner: '幻兵 光之战士', lv: null, elem: null, desc: null, chapter: 1 },
    { name: '分析', kind: 'active', owner: '幻兵 莉亚、克劳德 自带', lv: null, elem: null, desc: '直接看等级、HP、种族、掉落、弱点与耐性', chapter: 1 },
    { name: '魅惑无效', kind: 'passive', owner: '幻兵 莉亚', lv: null, elem: null, desc: '对塞壬的「诱惑」有效', chapter: 1 },
    { name: '回血（招式名待采）', kind: 'active', owner: '幻兵 莉亚', lv: null, elem: null, desc: null, chapter: 1 },
    { name: '火 / 冰 / 雷三属性攻击魔法（招式名待采）', kind: 'magic', owner: '幻兵 特伦', lv: null, elem: null, desc: null, chapter: 1 },
    { name: '复原', kind: 'magic', owner: '—', lv: null, elem: null, desc: '解除状态异常；对弱化效果无效', chapter: 1 }
  ];
  F.abilityKinds = { limit: '极限技', resonance: '共鸣', passive: '被动', active: '主动技能', magic: '魔法', summon: '幻兽' };
})();
