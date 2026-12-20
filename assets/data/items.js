/* =====================================================================
   assets/data/items.js —— 素材料表与少量道具示例（手写）
   ---------------------------------------------------------------------
   装备与能力页的主要表格已经换成 research/10 的正式数据（自动生成在
   gen/gear10.js / gen/limits.js）：最强武器防具、十二武具、艾琳打造的武器、
   坚钢石 8 处、推荐饰品、极限技；gen/visions09.js 的共鸣与 gen/espers.js 的
   幻兽招式也并进能力表。这里只留：
     - 素材（魔石、坚钢石、红宝石碎片、石板碎片…）与数量
     - 资料里提到过、但不在上面几张表里的道具（卷轴、初始装备等）
     - 能力表里不属于极限技 / 共鸣 / 幻兽招式的几条
   ===================================================================== */
(function () {
  'use strict';
  var F = window.FFRS_DATA = window.FFRS_DATA || {};

  /* 武器 / 防具类型：9 种「试炼」的类型（大剑 / 刀 / 锤 / 魔棒 / 弓 / 火枪 / 轻装 / 重装 / 披风）加上 10 §二 里英雄实际用的书籍、鞭与法袍 */
  F.gearTypes = {
    weapon: ['大剑', '刀', '锤', '魔棒', '弓', '火枪', '书籍', '鞭'],
    armor: ['轻装', '重装', '披风', '法袍']
  };

  /* 其他道具。kind：armor 防具 / accessory 饰品 / item 道具 / key 重要物品 */
  F.items = [
    { name: '深红烈焰皮甲', kind: 'armor', type: null, typeNote: '具体分类待核', src: '雷因的初始装备', atk: null, def: null, eff: null, chapter: 1 },
    { name: '体力耳环', kind: 'accessory', type: null, typeNote: '饰品', src: '雷因的初始装备', atk: null, def: null, eff: null, chapter: 1 },
    { name: '火遁卷轴', kind: 'item', type: null, src: 'BOSS 前的宝箱', atk: null, def: null, eff: '拿到什么卷轴，就是在提示 BOSS 怕什么属性', chapter: 1 },
    { name: '冰遁卷轴', kind: 'item', type: null, src: 'BOSS 前的宝箱', atk: null, def: null, eff: '同上：是弱点提示', chapter: 1 },
    { name: '雷遁卷轴', kind: 'item', type: null, src: 'BOSS 前的宝箱', atk: null, def: null, eff: '同上：是弱点提示', chapter: 1 },
    { name: '古老的火枪', kind: 'weapon', type: '火枪', src: '忘却之宫石板碎片 76 个的宝箱', atk: null, def: null, eff: '计入奖杯「天之武具」', chapter: null },
    { name: '古老的鞭', kind: 'weapon', type: '鞭', src: '忘却之宫石板碎片 84 个的宝箱', atk: null, def: null, eff: '计入奖杯「天之武具」', chapter: null },
    { name: '方舟汲取', kind: null, type: null, typeNote: '种类待核', src: '忘却之宫最后两箱之一（碎片 99）', atk: null, def: null, eff: '纯收集', chapter: null },
    { name: '携光之刃', kind: 'weapon', type: '大剑', src: '忘却之宫宝箱；雷因的高分武器（物攻 179）', atk: 179, def: null, eff: '大剑 · 物攻 179', chapter: null },
    { name: '大地之锤', kind: 'key', type: null, src: '竞技场初级战斗 5（推荐 Lv32）首胜', atk: null, def: null, eff: '用来打破格兰珀特沙漠里的镇压石（泰坦）', chapter: 4 },
    { name: '通关证书', kind: 'key', type: null, src: '竞技场：初级 / 中级 / 上级全部战斗通关', atk: null, def: null, eff: '解锁下一阶；道具交换处买魔石与装备需要', chapter: 4 },
    { name: '地牢的钥匙', kind: 'key', type: null, src: '第 4 章佐尔达多城地牢，佐尔达多士兵掉落', atk: null, def: null, eff: '开门必需，不可重复补救', chapter: 4 },
    { name: '源氏盔甲', kind: 'armor', type: '重装', src: '吉尔伽美什给', atk: null, def: null, eff: '重装；与水晶护甲、钻石铠甲同物防', chapter: null }
  ];

  /* 素材与收集品 */
  F.materials = [
    { name: '魔石碎片', en: 'Magicite Shard', ja: '魔石', use: '幻兵觉醒（觉醒 1）', total: 27, src: '宝箱、特殊敌人、任务、竞技场首胜；用完后可在竞技场道具交换处购买（10,000 金币）' },
    { name: '魔石', en: 'Magicite', ja: '魔石', use: '幻兵觉醒（觉醒 2）', total: 30, src: '同上（竞技场道具交换处 50,000 金币）' },
    { name: '魔石结晶', en: 'Magicite Cryst', ja: '魔石', use: '幻兵觉醒（觉醒 3）', total: 29, src: '同上（竞技场道具交换处 250,000 金币；另有一艘商船出售 50,000 金币）' },
    { name: '坚钢石（精金）', en: 'Adamantite', ja: 'アダマンタイト', use: '艾琳第 6 章起在飞空艇甲板打造武器（每 1 块 1 把，共 8 个）', total: 8, src: '见装备与能力页「坚钢石 8 处」' },
    { name: '红宝石碎片', en: null, ja: null, use: '卡邦库尔：先读红玉洞窟深处的石碑，3 个碎片依次出现在地图上（需按顺序拿）', total: 3, src: '红玉洞窟' },
    { name: '石板碎片', en: 'Tablet Shard', ja: '石板のカケラ', use: '交给忘却之宫的失忆公主换宝箱（25 个宝箱按碎片数开启）', total: 99, src: '各岛城镇与迷宫，48 处地点' },
    { name: '白辉石', en: null, ja: null, use: '第 6 章交给婆婆', total: null, src: '第 6 章 · 研究所废墟（连续 2 步的目标）' }
  ];

  /* 能力表里不属于极限技 / 共鸣 / 幻兽招式的条目（这三类由生成数据自动并进能力表）。
     kind：passive 被动 / active 主动技能 / magic 魔法 */
  F.abilitiesOther = [
    { name: '分析', kind: 'active', owner: '幻兵 莉亚、克劳德 自带', lv: null, elem: null, desc: '直接看等级、HP、种族、掉落、弱点与耐性', chapter: 1 },
    { name: '魅惑无效', kind: 'passive', owner: '幻兵 莉亚', lv: null, elem: null, desc: '对塞壬的「诱惑」有效', chapter: 1 },
    { name: '复原', kind: 'magic', owner: '—', lv: null, elem: null, desc: '解除状态异常；对弱化效果无效', chapter: 1 }
  ];
  F.abilityKinds = { limit: '极限技', resonance: '共鸣', passive: '被动', active: '主动技能', magic: '魔法', summon: '幻兽' };
})();
