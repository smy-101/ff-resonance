/* =====================================================================
   assets/data/characters.js —— 可操作角色 8 名（手写；research/01 §人物、03 §一）
   ---------------------------------------------------------------------
   role 职能；weapon / attr 武器与属性（「—」写 null）；join 加入时点；
   limits 极限技（名称、习得等级、效果，缺的写 null）；
   recVisions 推荐幻兵（slug，对应 visions.js）；notes 备注。
   魔人菲娜是剧透角色：spoiler: true，页面默认折叠。
   ===================================================================== */
(function () {
  'use strict';
  var F = window.FFRS_DATA = window.FFRS_DATA || {};

  F.characters = [
    { slug: 'rain', name: '雷因', en: 'Rain', ja: null, role: '防御者', weapon: '大剑', attr: 'fire', armor: ['重装', '轻装'],
      join: '教学关后',
      identity: '格兰谢尔特年轻骑士，飞空艇中队指挥官',
      trait: '开朗重义，对失踪的父亲心结复杂',
      limits: [
        { name: '无尽驱动', lv: 1, desc: '火属性物理单体，对破防中的敌人伤害 +50%' },
        { name: '深红突袭', lv: 25, desc: null }
      ],
      recVisions: ['tronn', 'ailun', 'kamier'], partner: '夏洛特',
      initial: ['深红烈焰皮甲', '体力耳环'], cv: '冈本信彦 / Clifford Chapin',
      notes: ['第 1 章土之神殿有对话选项：力量 +3 / 体力 +3 二选一，永久生效，没有错选。'] },

    { slug: 'lasswell', name: '拉斯韦尔', en: 'Lasswell', ja: null, role: '破坏者', weapon: '刀', attr: 'ice',
      join: '教学关后',
      identity: '雷因的义兄弟兼副手',
      trait: '认真好学生，幼年失亲，由雷因家养大',
      limits: [],
      notes: ['第 6 章有一场与拉斯韦尔交手的剧情战。'] },

    { slug: 'fina', name: '菲娜', en: 'Fina', ja: null, role: '治疗者', weapon: '弓', attr: null, weaponNote: '白魔法',
      join: '第 1 章，离开王都南侧出口时',
      identity: '从土之水晶出现的失忆少女',
      trait: '天真烂漫，擅长白魔法与弓，能与幻兽对话',
      limits: [],
      notes: ['前期能改装备莉亚。', '第 1 章塞壬之塔后有对话选项，永久加能力值。'] },

    { slug: 'lid', name: '莉德', en: 'Lid', ja: null, role: '攻击者', weapon: '火枪', attr: null, weaponNote: '机械',
      join: '第 2 章，迪尔马基亚对话后（Lv11）',
      identity: '工程师',
      trait: '机械与情报',
      limits: [],
      notes: ['之后开飞空艇。'] },

    { slug: 'nichol', name: '尼科尔', en: 'Nichol', ja: null, role: '强化者', weapon: null, attr: null,
      join: '第 3 章，水之洞窟事件后',
      identity: '支援型',
      trait: '强化与战术',
      limits: [],
      notes: ['第 5 章起在奥尔德里昂发布支线「尼科尔的工作」，完成后幻兽利维亚桑加入。'] },

    { slug: 'jake', name: '杰科', en: 'Jake', ja: null, role: '攻击者', weapon: null, attr: null,
      join: '第 4 章，反叛军基地',
      identity: '反叛军出身',
      trait: null,
      limits: [],
      notes: ['加入后先进后备，需要到编队画面让他上阵。', '媒体亦有译「杰克」。', '他的支线「遗留的硬币」是艾美利亚支线「觉悟的结局」的前置。'] },

    { slug: 'sakura', name: '樱', en: 'Sakura', ja: null, role: '攻击者', weapon: null, attr: null, roleNote: '魔法输出',
      join: '第 5 章，密西迪亚西北家中',
      identity: '密西迪亚的少女',
      trait: '魔法输出',
      limits: [],
      notes: [] },

    { slug: 'dark-fina', name: '魔人菲娜', en: 'Dark Fina', ja: '魔人フィーナ', role: null, weapon: null, attr: null,
      join: '第 5 章，击败后加入',
      identity: '剧透角色',
      trait: null,
      limits: [],
      spoiler: true,
      notes: ['序章可操作：反复用暴雷，提示时召唤巴哈姆特。',
        '第 5 章作为首领出现（Lv38，弱点水 / 光，耐性暗，危险行动「敌托邦」），击败后加入。',
        '早期资料对加入章节记载不一（第 3 或第 5 章）；按第 5 章的首领战，记为第 5 章击败后加入。'] }
  ];

  F.characterNotes = [
    '全部同伴解锁有成就。',
    '每名角色有专属极限技（Limit Burst），随等级解锁；目前已核实的只有雷因的两招。',
    '剧情对话选项会永久加能力值（力量 / 体力 / 魔力 / 精神 / 速度 / HP / MP），没有错选；完整选项表待采集。'
  ];
})();
