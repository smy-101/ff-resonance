/* =====================================================================
   assets/data/characters.js —— 可操作角色 8 名的手写补充
   ---------------------------------------------------------------------
   每个角色的事实数据由 research/09、10 生成：
     assets/data/gen/heroes09.js   职能、武器 · 攻击类型、自身属性、推荐幻兵（共鸣破防值）
     assets/data/gen/limits.js     极限技 Lv1 / Lv2（属性、习得、破防值、效果）
     assets/data/gen/gear10.js     最强武器与防具（按英雄名对应）
   这里只留手写的：slug、英文 / 日文名、加入时点、身份、性格、CV、初始装备、
   搭档、角色支线编号（quests11.js 的 n）、备注。页面按 name 合并。
   魔人菲娜是剧透角色：spoiler: true，页面默认折叠。
   ===================================================================== */
(function () {
  'use strict';
  var F = window.FFRS_DATA = window.FFRS_DATA || {};

  F.characters = [
    { slug: 'rain', name: '雷因', en: 'Rain', ja: null, role: '防御者',
      join: '教学关后',
      identity: '格兰谢尔特年轻骑士，飞空艇中队指挥官',
      trait: '开朗重义，对失踪的父亲心结复杂',
      partner: '夏洛特', initial: ['深红烈焰皮甲', '体力耳环'], cv: '冈本信彦 / Clifford Chapin',
      quest: 30,
      notes: ['第 1 章土之神殿有对话选项：力量 +3 / 体力 +3 二选一，永久生效，没有错选。'] },

    { slug: 'lasswell', name: '拉斯韦尔', en: 'Lasswell', ja: null, role: '破坏者',
      join: '教学关后',
      identity: '雷因的义兄弟兼副手',
      trait: '认真好学生，幼年失亲，由雷因家养大',
      quest: 31,
      notes: ['第 6 章有一场与拉斯韦尔交手的剧情战（无弱点，破防槽 9,999）。'] },

    { slug: 'fina', name: '菲娜', en: 'Fina', ja: null, role: '治疗者',
      join: '第 1 章，离开王都南侧出口时',
      identity: '从土之水晶出现的失忆少女',
      trait: '天真烂漫，擅长白魔法与弓，能与幻兽对话',
      quest: 25,
      notes: ['前期能改装备莉亚；BOSS 攻略通常让菲娜配莉亚当第二治疗。', '第 1 章塞壬之塔后有对话选项，永久加能力值。'] },

    { slug: 'lid', name: '莉德', en: 'Lid', ja: null, role: '攻击者',
      join: '第 2 章，迪尔马基亚对话后（Lv11）',
      identity: '工程师',
      trait: '机械与情报',
      quest: 11,
      notes: ['之后开飞空艇。', '极限技 Lv2「企业号」在第 4 章剧情（企业号战拉扎罗夫后）学会，不靠等级。'] },

    { slug: 'nichol', name: '尼科尔', en: 'Nichol', ja: null, role: '支援者',
      join: '第 3 章，水之洞窟事件后',
      identity: '支援型',
      trait: '强化与战术',
      quest: 12,
      notes: ['六职能里唯一的支援者（没有支援者幻兵）。', '第 5 章起在奥尔德里昂发布支线「尼科尔的工作」，完成后幻兽利维亚桑加入。'] },

    { slug: 'jake', name: '杰科', en: 'Jake', ja: null, role: '攻击者',
      join: '第 4 章，反叛军基地',
      identity: '反叛军出身',
      trait: null,
      quest: 13,
      notes: ['加入后先进后备，需要到编队画面让他上阵。', '媒体亦有译「杰克」。', '他的支线「遗留的硬币」是艾美利亚支线「觉悟的结局」的前置。'] },

    { slug: 'sakura', name: '樱', en: 'Sakura', ja: null, role: '攻击者',
      join: '第 5 章，密西迪亚西北家中',
      identity: '密西迪亚的少女',
      trait: '魔法输出',
      quest: 27,
      notes: ['极限技 Lv2「樱式究极」Lv35 学会，全体无属性魔法。'] },

    { slug: 'dark-fina', name: '魔人菲娜', en: 'Dark Fina', ja: '魔人フィーナ', role: '阻碍者',
      join: '第 5 章，击败后加入',
      identity: '剧透角色',
      trait: null,
      quest: 26,
      spoiler: true,
      notes: ['序章可操作：反复用暴雷，提示时召唤巴哈姆特。',
        '第 5 章作为首领出现（Lv38，弱点水 / 光，耐性暗，危险行动「敌托邦」），击败后加入。',
        '早期资料对加入章节记载不一（第 3 或第 5 章）；按第 5 章的首领战，记为第 5 章击败后加入。'] }
  ];

  F.characterNotes = [
    '全部同伴解锁有成就。',
    '8 位英雄各有一条角色支线（「重拾决心」奖杯），结尾给该英雄永久能力值奖励；支线见「支线任务」页。',
    '极限技槽规则：Lv1 消耗 100%；学会 Lv2 的英雄槽变 2 条、最多 200%，可以攒满放 Lv2，也可以用 100% 放 Lv1。让敌人破防时槽 +25%，全面破防 +50%；受击也蓄槽。',
    '每位英雄的推荐幻兵按「补职能 + 补英雄自身打不出的属性」挑选，括号里是共鸣破防值，详见幻兵图鉴的「每位英雄推荐幻兵」。'
  ];
})();
