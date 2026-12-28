/* =====================================================================
   assets/data/core.js —— 站点核心数据（手写）：八属性、职能、八章主线、
   第 1 章 19 个目标、敌人特性
   ---------------------------------------------------------------------
   约定：
   - 事实只取自 research/。缺失的字段写 null，页面显示「待采集 / 待补 / 待核」。
   - 顺序即默认显示顺序。
   - 自动生成的数据（首领、幻兽、石板、魔石）在 assets/data/gen/，由
     node tools/build-data.js 从 research/06、07 生成，不要手改。
   ===================================================================== */
(function () {
  'use strict';
  var F = window.FFRS_DATA = window.FFRS_DATA || {};

  /* 八属性（图标 id = a-<key>） */
  F.attrs = [
    { key: 'fire', name: '火' },
    { key: 'ice', name: '冰' },
    { key: 'thunder', name: '雷' },
    { key: 'water', name: '水' },
    { key: 'wind', name: '风' },
    { key: 'earth', name: '土' },
    { key: 'light', name: '光' },
    { key: 'dark', name: '暗' }
  ];

  /* 命中与倍率（research/06，普通难度） */
  F.multipliers = [
    { hit: '弱点', dmg: '×1.5', gauge: '×3' },
    { hit: '普通', dmg: '×1', gauge: '×1' },
    { hit: '耐性', dmg: '×0.5', gauge: '×0.5' }
  ];

  /* 职能六种（游戏内已确认：攻击者 / 治疗者 / 防御者 / 破坏者 / 支援者 / 阻碍者，research/00、02、09）
     定义、分布与推荐在 gen/roles09.js；这里只留图标与配色，以及媒体译法（只作别名）与已核实的英文名 */
  F.roles = ['攻击者', '治疗者', '防御者', '破坏者', '支援者', '阻碍者'];
  F.roleStyle = {
    '攻击者': { icon: 'r-attack', attr: 'fire' },
    '治疗者': { icon: 'r-heal', attr: 'water' },
    '防御者': { icon: 'r-guard', attr: 'earth' },
    '破坏者': { icon: 'r-break', attr: 'thunder' },
    '支援者': { icon: 'r-buff', attr: 'wind' },
    '阻碍者': { icon: 'r-debuff', attr: 'dark' }
  };
  F.roleAlias = { '攻击者': '突击者', '治疗者': '医疗者', '防御者': '守护者', '破坏者': '破防者', '支援者': '强化者', '阻碍者': '弱化者' };
  F.roleEn = { '攻击者': 'Commando', '破坏者': 'Breaker', '防御者': 'Sentinel', '治疗者': 'Medic' };

  /* 幻兵获取方式 */
  F.methods = { sanctum: '光之祠堂', story: '剧情加入', side: '支线报酬', battle: '战斗获得' };

  /* ---------------------------------------------------------------------
     八章主线（research/04 §一；目标步数来自 research/08）
     title / en / ja：章节标题；lv：推荐等级；route：一句话路线；
     regions：石板碎片所在的地区（用作章节页的标签）；
     目标时间线（游戏原文，8 章 161 步）在 gen/steps.js + steps-meta.js
     --------------------------------------------------------------------- */
  F.chapters = [
    { n: 1, title: '探究的开端', en: 'Tailing the Truth', ja: '探求のはじまり', lv: 'Lv.1–11', lvRange: [1, 11], status: 'full',
      route: '格兰谢尔特城 → 土之神殿 → 米特拉镇 → 装备幻兵 → 救国王 → 柯尔村借陆行鸟 → 克罗伯斯遗迹 → 格兰珀特 → 塞壬之塔 → 乘船去迪尔纳特',
      regions: ['格兰谢尔特', '格兰珀特', '克罗伯斯'] },
    { n: 2, title: '天空永远是如此湛蓝', en: 'Eternal Blue', ja: '空の青さは変わらない', lv: 'Lv.11–19', lvRange: [11, 19], status: 'full',
      route: '迪尔马基亚 → 造船会合莉德 → 雷鸣山 → 矮人工坊 → 莫布里兹飞空艇工厂限时逃脱 → 风之神殿（天风之维利亚斯）→ 飞空艇去奥尔德里昂',
      regions: ['迪尔纳特'] },
    { n: 3, title: '水都的守护者们', en: 'Wardens of the Aquapolis', ja: '水の都を守る者', lv: 'Lv.19–27', lvRange: [19, 27], status: 'full',
      route: '水都奥尔德里昂 → 水之洞窟救巫女 → 露露卡净化水源 → 旧市区击退魔物 → 多尔湖 → 瀑布回廊 → 守护者海角 → 水之神殿 → 追阿尔莎 → 乘船去佐尔达多',
      regions: ['奥尔德里昂'] },
    { n: 4, title: '向这面旗帜起誓', en: 'Banner Oath', ja: 'この旗に誓って', lv: 'Lv.27–32', lvRange: [27, 32], status: 'full',
      route: '列车 → 帝都佐尔达多 → 地下隧道 → 反叛军基地（杰科）→ 兵器工厂 → 潜入城救榭拉皇太子 → 对峙佐尔达多皇帝 → 城顶升旗 → 企业号战拉扎罗夫',
      regions: ['格兰谢尔特', '佐尔达多'] },
    { n: 5, title: '时间留下的伤痕', en: 'Scars of Time', ja: '時の爪痕', lv: 'Lv.32–39', lvRange: [32, 39], status: 'full',
      route: '飞空艇雷达找密西迪亚 → 樱的家 → 恢复药工厂 → 苏尼乌村 → 无名古城（2 仆人）→ 魔道图书馆（5 书籍魔物）→ 禁书库 → 精神世界 → 密西迪亚塔 → 王土之维利亚斯 → 去格罗诺亚',
      regions: ['密西迪亚'] },
    { n: 6, title: '明镜', en: 'Tranquility', ja: '明鏡', lv: 'Lv.39–43', lvRange: [39, 43], status: 'full',
      route: '格罗诺亚瘴气情报 → 研究所废墟取白辉石 → 接菲娜 → 瘴气沼泽 → 格罗诺亚神殿 → 至圣殿 → 与拉斯韦尔交手 → 追冰刃之维利亚斯 → 找暗之水晶异变线索',
      regions: ['格罗诺亚'] },
    { n: 7, title: '夙愿的尽头', en: 'Reckoning', ja: '悲願の果てに', lv: 'Lv.44–50', lvRange: [44, 50], status: 'full',
      route: '紫安镇 → 灵峰山追水华之维利亚斯 → 漂浮大陆 → 飞空艇直闯水晶塔',
      regions: ['法尔姆'], note: '第 7 章是「五维利亚斯再战」。' },
    { n: 8, title: '生命之梦的终结', en: null, ja: '生命の夢の終わりに', lv: 'Lv.50–', lvRange: [50, null], status: 'full',
      route: '水晶塔 入口 → 中层 → 上层 → 塔顶',
      regions: ['水晶塔'], note: '第 8 章多个节点都显示「前往水晶塔的顶端」，核对进度要结合楼层与刚打的首领。' }
  ];
  F.chapters.forEach(function (c) {
    c.page = 'chapter-' + c.n + '.html';
    c.routeNodes = c.route.split('→').map(function (s) { return s.trim(); }).filter(Boolean);
  });

  /* 游戏原文的目标时间线（8 章 161 步）来自 research/08：
     tools/build-data.js 生成到 assets/data/gen/steps.js，手写补充在 assets/data/steps-meta.js */

  /* 敌人特性（第 1 章，来自图鉴说明，research/02 §10）。按示例敌人拆成 9 行 */
  F.traitCats = [
    { id: 'easy', label: '易破防' },
    { id: 'risk', label: '高危报酬' },
    { id: 'type', label: '属性 / 物魔选择' },
    { id: 'timing', label: '行动时机 / 破防' },
    { id: 'level', label: '等级压制' }
  ];
  F.traits = [
    { trait: '容易破防', enemy: '钢蝠等小型敌人', counter: '速破防，用掉追加行动', cat: 'easy' },
    { trait: '攻强难破防、报酬高', enemy: '浮游之眼', counter: '带弱点攻击，当小 BOSS 打', cat: 'risk' },
    { trait: '攻强难破防、报酬高', enemy: '死化奇美拉', counter: '带弱点攻击，当小 BOSS 打', cat: 'risk' },
    { trait: '受魔法攻击就放全体大招', enemy: '鲨鱼（塞壬之塔）', counter: '用物理', cat: 'type', also: '亦属攻强难破防、报酬高' },
    { trait: '受物理就反击', enemy: '蚁狮（格兰珀特岛）', counter: '用魔法，或骑陆行鸟绕开', cat: 'type' },
    { trait: '物理防御高', enemy: '绿色史莱姆', counter: '用魔法', cat: 'type' },
    { trait: '回避高，破防后不回避', enemy: '小仙人掌', counter: '先破防再打', cat: 'timing' },
    { trait: '只剩 1 个时放大招', enemy: '地狱骑士', counter: '别先清骷髅', cat: 'timing' },
    { trait: '对同级对手用强招', enemy: '哥布林', counter: '等级压过', cat: 'level' }
  ];

  /* 收集相关：石板碎片里程碑、忘却之宫宝箱、坚钢石（research/07 §二、§四；手写） */
  F.slateMilestones = [
    { n: 28, t: '第一段回忆', d: '交给忘却之宫的失忆公主 28 个，开启第一段回忆。' },
    { n: 60, t: '第二段回忆', d: '60 个开启第二段回忆，奖杯「遗忘的线索」。' },
    { n: 89, t: '奖杯拿全', d: '89 个即可拿全相关奖杯。' },
    { n: 99, t: '故事结局', d: '99 个见证故事结局。' }
  ];
  F.slateChests = [
    { n: 3, item: '公主的奖赏', note: '奖杯相关，共 3 个' },
    { n: 76, item: '古老的火枪', note: '计入「天之武具」' },
    { n: 80, item: '坚钢石', note: '计入「武器匠师」' },
    { n: 84, item: '古老的鞭', note: '计入「天之武具」' },
    { n: 89, item: '坚钢石', note: '计入「武器匠师」' },
    { n: 99, item: '方舟汲取、携光之刃', note: '最后两箱，纯收集' }
  ];
  F.slateNotes = [
    '交给格兰珀特一带「忘却之宫」的失忆公主：她分四层四个房间的 25 个宝箱，按碎片数开启。',
    '第 1 + 2 章共 27 个，差 1 个到 28——第 28 个在竞技场（第 4 章才开放）。',
    '第 7 章末 96 个，第 8 章水晶塔 3 个凑满 99。',
    '菲娜的精神世界可以晚点再去：密西迪亚塔里一本魔法书随时送进去，那里错过的碎片不会消失。',
    '格兰谢尔特城与土之神殿没有碎片（土之神殿第三区发光物是事件触发点）。',
    '每个碎片的位置描述见各地点格子下方的编号条目（来源：游民星空、巴哈姆特哈啦板、game8.jp，三家交叉核对，见 research/23）；带水印的平面图不搬运。'
  ];
  F.magiciteRules = [
    { t: '用途', d: '幻兵觉醒。合计含宝箱、支线报酬、事件赠礼、BOSS、竞技场首胜；采集点与预购特典不计入合计。' },
    { t: '数量', d: '魔石碎片 27 / 魔石 30 / 魔石结晶 29。' },
    { t: '用完之后', d: '一次性来源用完后：竞技场道具交换处（需通关证书：碎片 10,000 金币 / 魔石 50,000 / 结晶 250,000）、一艘商船卖结晶、3 只敌人各可偷 1 个。' },
    { t: '巴哈姆特的结晶', d: '原站按地点把它归在第 5 章的来源里；实际要到第 7 章集齐其余 7 只幻兽后才能挑战巴哈姆特。' },
    { t: '补充（忘却之宫）', d: '忘却之宫按石板碎片数给：9、24 个时魔石碎片；40 个时魔石；64 个时魔石结晶。' },
    { t: '补充（竞技场 / 商船）', d: '魔石结晶还来自竞技场上级战斗 1、上级战斗 5 首胜与商船 50,000 金币。' },
    { t: '采集点（不计入合计）', d: '魔石碎片有两处野外探索点：紫安镇西北、岛西侧海岸沿线；迪尔马基亚工业都市西边半岛（洋葱骑士的光之祠所在半岛）西端，需飞空艇降落。' },
    { t: '补录（2026-12-28，game8）', d: 'game8 表另列 10 条原表未计来源：第 1 章终盘教学事件（魔石碎片）、跳绳 10 次（第 1 章，碎片）/ 60 次（第 4 章起，魔石）、支线「超越极限！机械鸟！！！」（限界を超える！メカボ！！！，结晶）、雷达隐藏宝藏 ③（魔石）/ ⑦、⑩（结晶）、商船 50,000 金币（结晶）、竞技场上级战斗 1 / 5 首胜（结晶）；原表另有 18 条事件赠礼 game8 未单列（对照见 research/24 §二）。' }
  ];

  /* 难度倍率（research/22 §一；普通 = ×1）：只改数值，不改招式 / 掉落 / 相性 / 出现地点；经验值与金币不变。
     app.js 按 mult 换算页面上的 HP / 破防槽 / 速度（四舍五入取整）并标「换算值」；tools/build-db.js 用同一张表校验 bestiary-fill.json 的 30 页逐难度原值。 */
  F.difficulty = {
    key: 'ffrs-difficulty',
    def: 'normal',
    order: ['easy', 'normal', 'hard'],
    names: { easy: '轻松', normal: '普通', hard: '专家' },
    mult: {
      hp:    { easy: 0.6, normal: 1, hard: 1.6 },
      br:    { easy: 0.4, normal: 1, hard: 1.6 },
      spd:   { easy: 0.8, normal: 1, hard: 1.4 },
      taken: { easy: 0.6, normal: 1, hard: 1.4 },
      dealt: { easy: 1.1, normal: 1, hard: 0.8 },
      mrp:   { easy: 1,   normal: 1, hard: 1.5 },
      exp:   { easy: 1,   normal: 1, hard: 1 },
      gil:   { easy: 1,   normal: 1, hard: 1 }
    },
    source: 'research/22 §一（ffresonance.wiki 难易度指南 + 51 篇首领页难度表交叉核对）',
    note: '轻松 / 普通 / 专家可随时在「选项 → 游戏设置 → 更改战斗难度」切换；任何难度都能玩到全部内容，没有奖杯要求难度。等效战斗时长：专家 ≈ 普通的 2 倍，轻松 ≈ 一半多一点。'
  };
})();
