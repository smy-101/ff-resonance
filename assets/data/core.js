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

  /* 职能六种（译名以游戏内为准，待核；英文另两职待核） */
  F.roles = ['攻击者', '破坏者', '防御者', '治疗者', '强化者', '阻碍者'];
  F.roleDetail = [
    { name: '攻击者', alias: '突击者', en: 'Commando', duty: '主输出', eg: ['莉德', '杰科', '樱'], egVisions: ['蒂娜', '诺克提斯'], icon: 'r-attack', attr: 'fire' },
    { name: '破坏者', alias: '破防者', en: 'Breaker', duty: '专攻弱点、管破防槽', eg: ['拉斯韦尔'], egVisions: ['特伦', '克劳德'], icon: 'r-break', attr: 'thunder' },
    { name: '防御者', alias: '守护者', en: 'Sentinel', duty: '承伤、护卫、给防护增益', eg: ['雷因'], egVisions: ['光之战士'], icon: 'r-guard', attr: 'earth' },
    { name: '治疗者', alias: '医疗者', en: 'Medic', duty: '治疗续航', eg: ['菲娜'], egVisions: ['莉亚'], icon: 'r-heal', attr: 'water' },
    { name: '强化者', alias: '强化者', en: null, duty: '攻防、破防力等正向增益', eg: ['尼科尔'], egVisions: [], icon: 'r-buff', attr: 'wind' },
    { name: '阻碍者', alias: '弱化者', en: null, duty: '给敌人上负面', eg: [], egVisions: ['吉坦', '艾美利亚'], icon: 'r-debuff', attr: 'dark' }
  ];

  /* 幻兵获取方式 */
  F.methods = { sanctum: '光之祠堂', story: '剧情加入', side: '支线报酬', battle: '战斗获得' };

  /* ---------------------------------------------------------------------
     八章主线（research/04 §一）
     title / en / ja：章节标题；lv：推荐等级；route：一句话路线；
     routeNodes：把一句话路线按「→」拆开的路线节点（不是游戏内的目标原文）；
     status：full = 目标时间线已按游戏原文整理；outline = 只有路线与首领（详情待补）
     --------------------------------------------------------------------- */
  F.chapters = [
    { n: 1, title: '探究的开端', en: 'Tailing the Truth', ja: '探求のはじまり', lv: 'Lv.1–11', lvRange: [1, 11], status: 'full',
      route: '格兰谢尔特城 → 土之神殿 → 米特拉镇 → 装备幻兵 → 救国王 → 柯尔村借陆行鸟 → 克罗伯斯遗迹 → 格兰珀特 → 塞壬之塔 → 乘船去迪尔纳特',
      regions: ['格兰谢尔特', '格兰珀特', '克罗伯斯'] },
    { n: 2, title: '天空永远是如此湛蓝', en: 'Eternal Blue', ja: '空の青さは変わらない', lv: 'Lv.11–19', lvRange: [11, 19], status: 'outline',
      route: '迪尔马基亚 → 造船会合莉德 → 雷鸣山 → 矮人工坊 → 莫布里兹飞空艇工厂限时逃脱 → 风之神殿（天风之维利亚斯）→ 飞空艇去奥尔德里昂',
      regions: ['迪尔纳特'] },
    { n: 3, title: '水都的守护者们', en: 'Wardens of the Aquapolis', ja: '水の都を守る者', lv: 'Lv.19–27', lvRange: [19, 27], status: 'outline',
      route: '水都奥尔德里昂 → 水之洞窟救巫女 → 露露卡净化水源 → 旧市区击退魔物 → 多尔湖 → 瀑布回廊 → 守护者海角 → 水之神殿 → 追阿尔莎 → 乘船去佐尔达多',
      regions: ['奥尔德里昂'] },
    { n: 4, title: '向这面旗帜起誓', en: 'Banner Oath', ja: 'この旗に誓って', lv: 'Lv.27–32', lvRange: [27, 32], status: 'outline',
      route: '列车 → 帝都佐尔达多 → 地下隧道 → 反叛军基地（杰科）→ 兵器工厂 → 潜入城救榭拉皇太子 → 对峙索泽皇帝 → 城顶升旗 → 企业号战拉扎罗夫',
      regions: ['格兰谢尔特', '佐尔达多'] },
    { n: 5, title: '时间留下的伤痕', en: 'Scars of Time', ja: '時の爪痕', lv: 'Lv.32–39', lvRange: [32, 39], status: 'outline',
      route: '飞空艇雷达找密西迪亚 → 樱的家 → 恢复药工厂 → 苏尼乌村 → 无名古城（2 仆人）→ 魔道图书馆（5 书籍魔物）→ 禁书库 → 精神世界 → 密西迪亚塔 → 王土之维利亚斯 → 去格罗诺亚',
      regions: ['密西迪亚'] },
    { n: 6, title: '明镜', en: 'Tranquility', ja: '明鏡', lv: 'Lv.39–43', lvRange: [39, 43], status: 'outline',
      route: '格罗诺亚瘴气情报 → 研究所废墟取白辉石 → 接菲娜 → 瘴气沼泽 → 格罗诺亚神殿 → 至圣殿 → 与拉斯韦尔交手 → 追冰刃之维利亚斯 → 找暗之水晶异变线索',
      regions: ['格罗诺亚'] },
    { n: 7, title: '夙愿的尽头', en: 'Reckoning', ja: '悲願の果てに', lv: 'Lv.44–50', lvRange: [44, 50], status: 'outline',
      route: '紫安镇 → 灵峰山追水华之维利亚斯 → 漂浮大陆 → 飞空艇直闯水晶塔',
      regions: ['法尔姆'], note: '第 7 章是「五维利亚斯再战」。' },
    { n: 8, title: '生命之梦的终结', en: null, ja: '生命の夢の終わりに', lv: 'Lv.50–', lvRange: [50, null], status: 'outline',
      route: '水晶塔 入口 → 中层 → 上层 → 塔顶',
      regions: ['水晶塔'], note: '第 8 章多个节点都显示「前往水晶塔的顶端」，核对进度要结合楼层与刚打的首领。' }
  ];
  F.chapters.forEach(function (c) {
    c.page = 'chapter-' + c.n + '.html';
    c.routeNodes = c.route.split('→').map(function (s) { return s.trim(); }).filter(Boolean);
  });

  /* 第 1 章 19 个目标（游戏原文，research/04 §二）。
     place 为已知地点；note / extra 为备注；bosses / visions 为相关卡片 id；open = 默认展开 */
  F.steps = [
    { n: 1, goal: '走出格兰谢尔特城', place: '格兰谢尔特城', chips: ['主线目标'],
      note: '教学关结束后操作雷因与拉斯韦尔，从王都出发，下一站是土之神殿。' },
    { n: 2, goal: '调查土之神殿', place: '土之神殿', chips: ['主线目标', '首领', '对话选项'], open: true,
      note: '土之水晶被身穿铠甲的「常暗之维利亚斯」摧毁；雷因与拉斯韦尔在神殿遇见从水晶中出现的失忆少女菲娜。',
      extra: '首领：贝尔摩达（Lv4，弱点火 / 暗，耐性雷）。对话选项：雷因，力量 +3 / 体力 +3 二选一，永久生效，没有错选。',
      bosses: ['belmodar'] },
    { n: 3, goal: '前往米特拉镇', place: '米特拉镇', chips: ['主线目标', '幻兵'],
      note: '剧情幻兵加入：特伦（破坏者，火 / 冰 / 雷三属性攻击魔法）与莉亚（治疗者，回血、自带分析、魅惑无效）。',
      visions: ['tronn', 'leah'] },
    { n: 4, goal: '前往雷因的家', place: '雷因的家', chips: ['主线目标'],
      note: '暂无补充记录。' },
    { n: 5, goal: '调查雷因的家', place: '雷因的家', chips: ['主线目标'],
      note: '暂无补充记录。' },
    { n: 6, goal: '装备幻兵', place: '幻兵菜单', chips: ['主线目标', '幻兵', '图位'],
      note: '每名角色装备 1 具幻兵。幻兵不占回合，技能在战斗菜单的幻兵页签里。',
      shot: '装备幻兵界面截图位' },
    { n: 7, goal: '前往格兰谢尔特城', place: '格兰谢尔特城', chips: ['主线目标'],
      note: '暂无补充记录。' },
    { n: 8, goal: '拯救格兰谢尔特王', place: '格兰谢尔特城', chips: ['主线目标', '首领'],
      note: '首领：地狱骑士（Lv6，弱点冰 / 光）。它带着骷髅，只剩 1 个时会放大招，落单后行动改变——别先清骷髅。',
      extra: '城堡大厅左侧地面的紫色魔法阵，是第 1 个存档点。',
      bosses: ['hell-knight'] },
    { n: 9, goal: '前往纳夏特镇', place: '纳夏特镇', chips: ['主线目标'],
      note: '暂无补充记录。' },
    { n: 10, goal: '前往柯尔村', place: '柯尔村', chips: ['主线目标', '关键战'],
      note: '柯尔村南侧的陷坑是蚁狮（Lv20）的地点之一。它受物理攻击就反击——用魔法打。',
      bosses: ['antlion'] },
    { n: 11, goal: '在柯尔村的旅店留宿', place: '柯尔村', chips: ['主线目标'],
      note: '暂无补充记录。' },
    { n: 12, goal: '借一只陆行鸟', place: '柯尔村', chips: ['主线目标', '事件'],
      note: '蚁狮只在步行时伏击。骑上陆行鸟，可以直接绕开格兰珀特岛上的伏击。' },
    { n: 13, goal: '前往纳夏特镇', place: '纳夏特镇', chips: ['主线目标'],
      note: '这个目标在游戏的目标列表里出现两次，这是第二次，按顺序保留。暂无补充记录。' },
    { n: 14, goal: '前往克罗伯斯遗迹', place: '克罗伯斯', chips: ['主线目标', '幻兵'],
      note: '克罗伯斯地区有一座光之祠堂，可以取得幻兵蒂娜（攻击者）。',
      visions: ['terra'] },
    { n: 15, goal: '寻找埃玛的妈妈', place: '第 1 章 · 拉比斯', chips: ['主线目标', '事件'],
      note: '暂无补充记录。' },
    { n: 16, goal: '在格兰珀特找一艘船', place: '港都格兰珀特', chips: ['主线目标', '幻兵'],
      note: '格兰珀特有两座光之祠堂：克劳德与光之战士。第 1 章之后回这里找光之莫古力，可以做幻兵觉醒。',
      visions: ['cloud', 'warrior-of-light'] },
    { n: 17, goal: '前往塞壬之塔', place: '塞壬之塔', chips: ['主线目标', '首领', '对话选项'],
      note: '塔内首领：鲨鱼（受魔法攻击就放全体大招）与关底首领塞壬（Lv11，弱点雷；「诱惑」会魅惑全队）。',
      extra: 'BOSS 前的宝箱给火遁 / 冰遁 / 雷遁卷轴，是在提示它怕什么。塔后有菲娜的对话选项，同样永久加能力值。',
      bosses: ['shark', 'siren'] },
    { n: 18, goal: '从格兰珀特乘船前往迪尔纳特大陆', place: '格兰珀特', chips: ['主线目标'], part: '1/2',
      note: '该目标在游戏的目标列表中出现两次，这是第 1 次。暂无补充记录。' },
    { n: 19, goal: '从格兰珀特乘船前往迪尔纳特大陆', place: '格兰珀特', chips: ['主线目标'], part: '2/2',
      note: '该目标在游戏的目标列表中出现两次，这是第 2 次。暂无补充记录。' }
  ];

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
    '每个碎片的具体位置描述待补（原站为带水印的互动地图，不搬运）。'
  ];
  F.magiciteRules = [
    { t: '用途', d: '幻兵觉醒。合计含宝箱、支线报酬、事件赠礼、BOSS、竞技场首胜；采集点与预购特典不计入合计。' },
    { t: '数量', d: '魔石碎片 27 / 魔石 30 / 魔石结晶 29。' },
    { t: '用完之后', d: '一次性来源用完后：竞技场道具交换处（需通关证书：碎片 10,000 金币 / 魔石 50,000 / 结晶 250,000）、一艘商船卖结晶、3 只敌人各可偷 1 个。' },
    { t: '待核', d: '魔石表第 5 章列有「BOSS 巴哈姆特 结晶」，而幻兽表写巴哈姆特第 7 章起才能挑战，两处不一致。', warn: true }
  ];
  F.adamantite = [
    '艾琳每 1 块坚钢石（精金 / Adamantite / アダマンタイト）为 1 名英雄打造武器（支线「炼意者」，第 5 章，迪尔马基亚）。',
    '已知来源：石板碎片 80、89 各 1 个；其余地点待采。'
  ];
})();
