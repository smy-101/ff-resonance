/* =====================================================================
   design/assets/data.js —— 站点数据（classic script，无模块、无构建）
   约定：
   - 事实只取自 research/。缺失的字段写 null，页面显示「待采集 / 待补 / 待核」。
   - 顺序即默认显示顺序（幻兵 26 具：光之祠堂 16 → 剧情 2 → 支线 7 → 战斗 1）。
   - 后续接入 JSON / 生成器时，只需替换 window.FFRS_DATA 的来源。
   ===================================================================== */
(function () {
  'use strict';

  /* 八属性（图标 id = a-<key>） */
  var ATTRS = [
    { key: 'fire', name: '火' },
    { key: 'ice', name: '冰' },
    { key: 'thunder', name: '雷' },
    { key: 'water', name: '水' },
    { key: 'wind', name: '风' },
    { key: 'earth', name: '土' },
    { key: 'light', name: '光' },
    { key: 'dark', name: '暗' }
  ];

  /* 职能（译名以游戏内为准，待核） */
  var ROLES = ['攻击者', '破坏者', '防御者', '治疗者', '强化者', '阻碍者'];

  /* 幻兵获取方式 */
  var METHODS = {
    sanctum: '光之祠堂',
    story: '剧情加入',
    side: '支线报酬',
    battle: '战斗获得'
  };

  /* 八章主线：标题 / 推荐等级 / 路线来自 IndieTome 八章汇总；首领为已确认部分 */
  var CHAPTERS = [
    { n: 1, title: '探究的开端', en: 'Tailing the Truth', ja: '探求のはじまり', lv: 'Lv.1–11',
      route: '格兰谢尔特城 → 土之神殿 → 米特拉镇 → 装备幻兵 → 救国王 → 柯尔村借陆行鸟 → 克罗伯斯遗迹 → 格兰珀特 → 塞壬之塔 → 乘船去迪尔纳特',
      bosses: '贝尔摩达、塞壬 等 7 场', current: true },
    { n: 2, title: '天空永远是如此湛蓝', en: 'Eternal Blue', ja: '空の青さは変わらない', lv: 'Lv.11–19',
      route: '迪尔马基亚 → 造船会合莉德 → 雷鸣山 → 矮人工坊 → 莫布里兹飞空艇工厂限时逃脱 → 风之神殿（天风之维利亚斯）→ 飞空艇去奥尔德里昂',
      bosses: '天风之维利亚斯 等' },
    { n: 3, title: '水都的守护者们', en: 'Wardens of the Aquapolis', ja: '水の都を守る者', lv: 'Lv.19–27',
      route: '水都奥尔德里昂 → 水之洞窟救巫女 → 露露卡净化水源 → 旧市区击退魔物 → 多尔湖 → 瀑布回廊 → 守护者海角 → 水之神殿 → 追阿尔莎 → 乘船去佐尔达多',
      bosses: '利维亚桑 等' },
    { n: 4, title: '向这面旗帜起誓', en: 'Banner Oath', ja: 'この旗に誓って', lv: 'Lv.27–32',
      route: '列车 → 帝都佐尔达多 → 地下隧道 → 反叛军基地（杰科）→ 兵器工厂 → 潜入城救榭拉皇太子 → 对峙索泽皇帝 → 城顶升旗 → 企业号战拉扎罗夫',
      bosses: '劫火之维利亚斯 等' },
    { n: 5, title: '时间留下的伤痕', en: 'Scars of Time', ja: '時の爪痕', lv: 'Lv.32–39',
      route: '飞空艇雷达找密西迪亚 → 樱的家 → 恢复药工厂 → 苏尼乌村 → 无名古城（2 仆人）→ 魔道图书馆（5 书籍魔物）→ 禁书库 → 精神世界 → 密西迪亚塔 → 王土之维利亚斯 → 去格罗诺亚',
      bosses: '王土之维利亚斯 等' },
    { n: 6, title: '明镜', en: 'Tranquility', ja: '明鏡', lv: 'Lv.39–43',
      route: '格罗诺亚瘴气情报 → 研究所废墟取白辉石 → 接菲娜 → 瘴气沼泽 → 格罗诺亚神殿 → 至圣殿 → 与拉斯韦尔交手 → 追冰刃之维利亚斯 → 找暗之水晶异变线索',
      bosses: '冰刃之维利亚斯 等' },
    { n: 7, title: '夙愿的尽头', en: 'Reckoning', ja: '悲願の果てに', lv: 'Lv.44–50',
      route: '紫安镇 → 灵峰山追水华之维利亚斯 → 漂浮大陆 → 飞空艇直闯水晶塔',
      bosses: '水华之维利亚斯 等' },
    { n: 8, title: '生命之梦的终结', en: null, ja: '生命の夢の終わりに', lv: 'Lv.50–',
      route: '水晶塔 入口 → 中层 → 上层 → 塔顶',
      bosses: '待核（水晶塔）' }
  ];

  /* 第 1 章 19 个目标（游戏原文）。place 为已知地点，不确定写「第 1 章 · 拉比斯」。
     note / extra 为备注；bosses / visions 为相关卡片 slug；open = 默认展开 */
  var STEPS = [
    { n: 1, goal: '走出格兰谢尔特城', place: '格兰谢尔特城', chips: ['主线目标'],
      note: '教学关结束后操作雷因与拉斯韦尔，从王都出发，下一站是土之神殿。' },
    { n: 2, goal: '调查土之神殿', place: '土之神殿', chips: ['主线目标', '首领', '对话选项'], open: true,
      note: '土之水晶被身穿铠甲的「常暗之维利亚斯」摧毁；雷因与拉斯韦尔在神殿遇见从水晶中出现的失忆少女菲娜。',
      extra: '对话选项：雷因，力量 +3 / 体力 +3 二选一，永久生效，没有错选。',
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
      note: '首领：地狱骑士。它带着骷髅，只剩 1 个时会放大招，落单后行动改变——别先清骷髅。',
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
      note: '塔内首领：鲨鱼（受魔法攻击就放全体大招）与关底首领塞壬（「诱惑」会魅惑全队）。',
      extra: 'BOSS 前的宝箱给火遁 / 冰遁 / 雷遁卷轴，是在提示它怕什么。塔后有菲娜的对话选项，同样永久加能力值。',
      bosses: ['shark', 'siren'] },
    { n: 18, goal: '从格兰珀特乘船前往迪尔纳特大陆', place: '格兰珀特', chips: ['主线目标'], part: '1/2',
      note: '该目标在游戏的目标列表中出现两次，这是第 1 次。暂无补充记录。' },
    { n: 19, goal: '从格兰珀特乘船前往迪尔纳特大陆', place: '格兰珀特', chips: ['主线目标'], part: '2/2',
      note: '该目标在游戏的目标列表中出现两次，这是第 2 次。暂无补充记录。' }
  ];

  /* 第 1 章首领与关键战（7 张卡）。lv / hp / weak / resist 未入库 = null → 「待采集」 */
  var BOSSES = [
    { id: 'belmodar', name: '贝尔摩达', alias: ['Belmodar', 'ベルモーダー'], place: '土之神殿', step: 2,
      lv: null, hp: null, weak: null, resist: null, tags: ['首领'],
      tips: ['弱点与打法待采集。出招前先用「分析」，或者逐个属性试探。',
        'BOSS 前的宝箱若放着火遁 / 冰遁 / 雷遁卷轴，就是在提示它怕什么。'] },
    { id: 'hell-knight', name: '地狱骑士', alias: ['ヘルズハーレー'], aliasNote: '英文名待补', place: '格兰谢尔特城', step: 8,
      lv: null, hp: null, weak: null, resist: null, tags: ['首领', '关键战'],
      tips: ['带着骷髅出场；只剩 1 个时会放大招。',
        '落单后行动模式会改变——别先把骷髅清掉。'] },
    { id: 'hungerer', name: '饿鬼（饥饿者）', alias: ['Hungerer', 'ハンガー'], place: null,
      lv: null, hp: null, weak: null, resist: null, tags: ['首领'],
      tips: ['地点、等级与打法均待采集。'] },
    { id: 'antlion', name: '蚁狮', alias: [], aliasNote: '别名待补', place: '柯尔村南侧陷坑 / 格兰珀特岛', step: 10,
      lv: 'Lv20', hp: null, weak: null, resist: null, tags: ['关键战'],
      tips: ['受物理攻击就反击——用魔法打。',
        '只在步行时伏击：骑陆行鸟可以直接绕开。',
        'Lv20，高于本章推荐等级 Lv.1–11。'] },
    { id: 'shark', name: '鲨鱼', alias: [], aliasNote: '别名待补', place: '塞壬之塔', step: 17,
      lv: null, hp: null, weak: null, resist: null, tags: ['首领', '关键战'],
      tips: ['受魔法攻击就放全体大招——别用魔法。',
        '建议用雷属性物理攻击；弱点栏尚未确认，待采集。'] },
    { id: 'siren', name: '塞壬', alias: ['Siren', 'セイレーン'], place: '塞壬之塔', step: 17,
      lv: null, hp: null, weak: null, resist: null, tags: ['首领', '关键战'],
      tips: ['「诱惑」会魅惑全队。',
        '对策：僧侣念珠，或让莉亚在场（魅惑无效）。',
        '本章关底首领。'] },
    { id: 'veritas-dark', name: '常暗之维利亚斯', alias: [], aliasNote: '别名待补', place: null,
      lv: null, hp: null, weak: null, resist: null, tags: ['剧情战'],
      tips: ['剧情战：无法获胜的战斗。',
        '开场摧毁土之水晶的，正是身穿铠甲的常暗之维利亚斯。'] }
  ];

  /* 幻兵 26 具。glyph = 头像位临时记号；resonance = 共鸣技（已核实的才写） */
  var RESO_AWAKE = '魔石碎片 / 魔石 / 魔石结晶';
  var VISIONS = [
    { slug: 'clive', name: '克莱夫', glyph: '克莱', en: 'Clive', ja: 'クライヴ', role: '破坏者', method: 'sanctum', chapter: 1, place: '格兰谢尔特' },
    { slug: 'cloud', name: '克劳德', glyph: '克劳', en: 'Cloud', ja: 'クラウド', role: '破坏者', method: 'sanctum', chapter: 1, place: '格兰珀特',
      resonance: { name: '凌空破 (Climhazzard)', desc: '雷属性 · 物理单体 · 高暴击' } },
    { slug: 'terra', name: '蒂娜', glyph: '蒂娜', en: 'Terra', ja: 'ティナ', role: '攻击者', method: 'sanctum', chapter: 1, place: '克罗伯斯' },
    { slug: 'warrior-of-light', name: '光之战士', glyph: '光之', en: 'Warrior of Light', ja: '光の戦士', role: '防御者', method: 'sanctum', chapter: 1, place: '格兰珀特',
      resonance: { name: '水晶勇者', desc: '' } },
    { slug: 'noctis', name: '诺克提斯', glyph: '诺克', en: 'Noctis', ja: 'ノクティス', role: '攻击者', method: 'sanctum', chapter: 2, place: '迪尔纳特' },
    { slug: 'onion-knight', name: '洋葱剑士', glyph: '洋葱', en: 'Onion Knight', ja: 'オニオンナイト', role: '攻击者', method: 'sanctum', chapter: 2, place: '迪尔纳特' },
    { slug: 'zidane', name: '吉坦', glyph: '吉坦', en: 'Zidane', ja: 'ジタン', role: '阻碍者', method: 'sanctum', chapter: 2, place: '迪尔纳特' },
    { slug: 'firion', name: '弗利奥尼尔', glyph: '弗利', en: 'Firion', ja: 'フリオニール', role: '破坏者', method: 'sanctum', chapter: 3, place: '奥尔德里昂' },
    { slug: 'squall', name: '斯考尔', glyph: '斯考', en: 'Squall', ja: 'スコール', role: '攻击者', method: 'sanctum', chapter: 3, place: '奥尔德里昂' },
    { slug: 'tidus', name: '提达', glyph: '提达', en: 'Tidus', ja: 'ティーダ', role: '破坏者', method: 'sanctum', chapter: 3, place: '奥尔德里昂' },
    { slug: 'cecil', name: '塞西尔', glyph: '塞西', en: 'Cecil', ja: 'セシル', role: '防御者', method: 'sanctum', chapter: 4, place: '佐尔达多' },
    { slug: 'shantotto', name: '香托托', glyph: '香托', en: 'Shantotto', ja: 'シャントット', role: '攻击者', method: 'sanctum', chapter: 4, place: '佐尔达多' },
    { slug: 'yshtola', name: '雅·修特拉', glyph: '雅修', en: "Y'shtola", ja: 'ヤ・シュトラ', role: '破坏者', method: 'sanctum', chapter: 4, place: '佐尔达多' },
    { slug: 'bartz', name: '巴兹', glyph: '巴兹', en: 'Bartz', ja: 'バッツ', role: '破坏者', method: 'sanctum', chapter: 5, place: '密西迪亚' },
    { slug: 'lightning', name: '雷光', glyph: '雷光', en: 'Lightning', ja: 'ライトニング', role: '破坏者', method: 'sanctum', chapter: 5, place: '密西迪亚' },
    { slug: 'vaan', name: '梵', glyph: '梵', en: 'Vaan', ja: 'ヴァン', role: '破坏者', method: 'sanctum', chapter: 5, place: '密西迪亚' },
    { slug: 'tronn', name: '特伦', glyph: '特伦', en: 'Tronn', ja: null, aliasNote: '日文名待补', role: '破坏者', method: 'story', chapter: 1, place: '米特拉镇',
      note: '火 / 冰 / 雷三属性攻击魔法' },
    { slug: 'leah', name: '莉亚', glyph: '莉亚', en: 'Leah', ja: null, aliasNote: '日文名待补', role: '治疗者', method: 'story', chapter: 1, place: '米特拉镇',
      note: '回血、自带分析、魅惑无效' },
    { slug: 'ailun', name: '艾琳', glyph: '艾琳', en: null, ja: null, aliasNote: '英 / 日名待补', role: '破坏者', method: 'side', chapter: 5,
      quest: '炼意者', place: '工业都市迪尔马基亚', note: '支线中每 1 块坚钢石（精金）可为 1 名英雄打造武器。' },
    { slug: 'ameiliya', name: '艾美利亚', glyph: '艾美', en: null, ja: null, aliasNote: '英 / 日名待补', role: '阻碍者', method: 'side', chapter: 5,
      quest: '觉悟的结局', place: '帝都佐尔达多', prereq: '需先完成杰科支线「遗留的硬币」' },
    { slug: 'kamier', name: '卡米尔', glyph: '卡米', en: null, ja: null, aliasNote: '英 / 日名待补', role: '攻击者', method: 'side', chapter: 5,
      quest: '魔列车的呼唤声', place: '帝都居住区' },
    { slug: 'weiduoliya', name: '维多利亚', glyph: '维多', en: null, ja: null, aliasNote: '英 / 日名待补', role: '攻击者', method: 'side', chapter: 5,
      quest: '增殖！维多利亚的恐怖', place: '魔道都市密西迪亚' },
    { slug: 'weiluhelumu', name: '维鲁赫鲁姆', glyph: '维鲁', en: null, ja: null, aliasNote: '英 / 日名待补', role: '防御者', method: 'side', chapter: 5,
      quest: '被称为叛徒的将军', place: '佐尔达多城前广场', prereq: '需先完成卡米尔支线' },
    { slug: 'caihua', name: '彩花', glyph: '彩花', en: null, ja: null, aliasNote: '英 / 日名待补', role: '治疗者', method: 'side', chapter: 7,
      quest: '宝贝徒弟', place: '紫安镇（法尔姆）' },
    { slug: 'xialuote', name: '夏洛特', glyph: '夏洛', en: null, ja: null, aliasNote: '英 / 日名待补', role: '防御者', method: 'side', chapter: 7,
      quest: '弱者之盾', place: '港都格兰珀特' },
    { slug: 'sephiroth', name: '萨菲罗斯', glyph: '萨菲', en: 'Sephiroth', ja: 'セフィロス', role: '攻击者', method: 'battle', chapter: 5, chapterLabel: '第 5 章起',
      place: '漩涡洞窟（格兰珀特与格兰谢尔特之间）', note: 'Lv45，HP 250,000。可先拒绝，之后再回来。' }
  ];

  /* 幻兽 9 只 */
  var ESPERS = [
    { slug: 'siren', name: '塞壬', en: 'Siren', ja: 'セイレーン', how: '第 1 章 · 塞壬之塔（BOSS）', note: '「诱惑」会魅惑全队，需魅惑无效。' },
    { slug: 'ifrit', name: '伊弗利特', en: 'Ifrit', ja: null, how: null, note: '取得方式待采。' },
    { slug: 'shiva', name: '希瓦', en: 'Shiva', ja: null, how: null, note: '取得方式待采。' },
    { slug: 'ramuh', name: '拉姆', en: 'Ramuh', ja: null, how: '第 2 章起 · 迪尔纳特 · Lv20', note: '第一只不在剧情线上的幻兽。' },
    { slug: 'carbuncle', name: '卡邦库尔', en: 'Carbuncle', ja: null, how: null, note: '取得方式待采。' },
    { slug: 'odin', name: '奥丁', en: 'Odin', ja: null, how: '幻影 Lv45', note: '可选强敌。' },
    { slug: 'titan', name: '泰坦', en: 'Titan', ja: null, how: null, note: '取得方式待采。' },
    { slug: 'bahamut', name: '巴哈姆特', en: 'Bahamut', ja: null, how: 'Lv50', note: '序章剧情召唤。' },
    { slug: 'ninth', name: '第 9 只幻兽', en: null, ja: null, how: null, note: '名称与取得方式均待核。', unknown: true }
  ];

  /* 敌人特性（第 1 章，来自图鉴说明）。按示例敌人拆成 9 行 */
  var TRAIT_CATS = [
    { id: 'easy', label: '易破防' },
    { id: 'risk', label: '高危报酬' },
    { id: 'type', label: '属性 / 物魔选择' },
    { id: 'timing', label: '行动时机 / 破防' },
    { id: 'level', label: '等级压制' }
  ];
  var TRAITS = [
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

  /* 搜索词条：关键术语（别名含中英日与其他译法）。href 必须指向真实存在的页与 id */
  var TERMS = [
    { t: '破防', alias: ['Break', 'ブレイク', '击溃', '击破', '失衡'], href: 'battle.html#loop-gauge', sum: '清空敌人破防槽后的状态：该回合无法行动，防御崩溃。' },
    { t: '破防槽', alias: ['stagger gauge', '击破槽', '失衡槽'], href: 'battle.html#loop-gauge', sum: '敌人 HP 条下方的槽，打弱点削得最快。' },
    { t: '追加阶段', alias: ['Bonus Phase', '奖励阶段'], href: 'battle.html#loop-bonus', sum: '破防后获得的额外行动。' },
    { t: '全面破防', alias: ['Full Break', '全破防'], href: 'battle.html#loop-fullbreak', sum: '同一回合内所有敌人破防。' },
    { t: '共鸣', alias: ['Resonance', '共鳴', 'SELECT RESONANCE'], href: 'battle.html#loop-resonance', sum: '幻兵的终结技，在追加阶段末尾发动。' },
    { t: '行动顺序条', alias: ['顺序条', 'TURN ORDER'], href: 'battle.html#loop-order', sum: '蓝 = 我方，红 = 敌方，速度决定顺序。' },
    { t: '弱点', alias: ['分析', '耐性'], href: 'battle.html#loop-weakness', sum: '初始「？」，命中一次后暴露；「分析」直接看。' },
    { t: '破防预估', alias: ['子弹图标'], href: 'battle.html#loop', sum: '两行数字：HP 伤害 / 破防伤害。' },
    { t: '幻兵', alias: ['Vision', 'ビジョン', '幻影', '幻象', '幻灵'], href: 'visions.html', sum: '历代英雄意志的结晶，每人装备 1 具。' },
    { t: '幻兵水晶', alias: ['Vision Crystal'], href: 'battle.html#m-visions', sum: '装备在角色身上的幻兵载体。' },
    { t: '光之祠堂', alias: ['Sanctum', '光の祠', '圣祠', '圣所', '圣域'], href: 'visions.html#notes', sum: '取得幻兵的地点，每座 3 问，怎么答都给。' },
    { t: '幻兽', alias: ['Esper', '幻獣', '召唤兽'], href: 'checklist.html#tab-esper', sum: '9 只。城镇传闻 → 地图显示住处 → 挑战 → 缔结。' },
    { t: '精通点数', alias: ['MRP', 'Mastery Points', '精通等级', '精通奖励', 'Mastery Rank'], href: 'battle.html#m-visions', sum: '装备幻兵赢战斗获得，提升精通等级。' },
    { t: '极限技', alias: ['Limit Burst', 'リミットバースト', '无尽驱动', '深红突袭'], href: 'battle.html#m-limit', sum: '角色专属必杀，随等级解锁。' },
    { t: '魔石', alias: ['魔石碎片', '魔石结晶', 'Magicite'], href: 'battle.html#m-visions', sum: '幻兵觉醒素材；第 1 章后回格兰珀特找光之莫古力。' },
    { t: '石板碎片', alias: ['Tablet Shard', '石板', '石板のカケラ'], href: 'checklist.html#tab-slate', sum: '99 个，分布各岛城镇与迷宫。' },
    { t: '职能', alias: ['Role', 'ロール', 'Commando', 'Breaker', 'Sentinel', 'Medic', '突击者', '破防者', '守护者', '医疗者', '弱化者'], href: 'battle.html#roles', sum: '六种职能是提示不是限制；换幻兵 = 换职能。' },
    { t: '难度', alias: ['轻松', '普通', '专家'], href: 'battle.html#m-other', sum: '三种难度内容相同，随时切换；卡 BOSS 先降难度。' },
    { t: '状态异常', alias: ['中毒', '失明', '混乱', '睡眠', '魅惑', '狂暴', '即死', '复原', '万能药'], href: 'battle.html#status', sum: '「复原」或万能药可解；混乱 / 睡眠被物理打一下会醒。' },
    { t: '弱化效果', alias: ['弱守', '缓慢', '护盾', '急速'], href: 'battle.html#debuff', sum: '复原无效，只能等结束或用相反强化抵消。' },
    { t: '敌人特性', alias: ['钢蝠', '浮游之眼', '死化奇美拉', '绿色史莱姆', '小仙人掌', '哥布林'], href: 'battle.html#traits', sum: '第 1 章常见敌人特性速查表。' },
    { t: '维利亚斯', alias: ['Veritas', 'ヴェリアス'], href: 'chapter-1.html#boss-veritas-dark', sum: '敌方铠甲军团，前缀有常暗 / 天风 / 王土 / 冰刃 / 水华等。' },
    { t: '拉比斯', alias: ['Lapis'], href: 'index.html#overview', sum: '故事舞台，由多座元素水晶维系。' },
    { t: '对话选项', alias: ['力量', '体力', '魔力', '精神'], href: 'chapter-1.html#collectibles', sum: '剧情对话选项永久加能力值，没有错选。' },
    { t: '陆行鸟', alias: ['chocobo'], href: 'chapter-1.html#step-12', sum: '柯尔村借用，可绕开格兰珀特岛的蚁狮伏击。' },
    { t: '存档点', alias: ['魔法阵'], href: 'chapter-1.html#collectibles', sum: '第 1 个在城堡大厅左侧地面紫色魔法阵。' },
    { t: '光之莫古力', alias: ['莫古力', '觉醒'], href: 'chapter-1.html#collectibles', sum: '第 1 章后回格兰珀特找光之莫古力做幻兵觉醒。' },
    { t: '火遁 / 冰遁 / 雷遁卷轴', alias: ['卷轴', '火遁', '冰遁', '雷遁'], href: 'chapter-1.html#collectibles', sum: '各 BOSS 前的宝箱给的卷轴 = 弱点提示。' },
    { t: '新手技巧', alias: ['常见失误', '失误'], href: 'battle.html#tips', sum: '七条技巧与第 1 章十个常见失误。' },
    { t: '章节一览', alias: ['八章', '全章节'], href: 'chapter-1.html#chapter-list', sum: '8 章标题、推荐等级、路线与首领。' }
  ];

  window.FFRS_DATA = {
    attrs: ATTRS,
    roles: ROLES,
    methods: METHODS,
    chapters: CHAPTERS,
    steps: STEPS,
    bosses: BOSSES,
    visions: VISIONS,
    espers: ESPERS,
    traitCats: TRAIT_CATS,
    traits: TRAITS,
    terms: TERMS,
    awake: RESO_AWAKE
  };
})();
