/* =====================================================================
   assets/data/site.js —— 站点结构数据（手写）：导航、页面清单、资料来源、
   术语四语对照、更新记录、待采集清单
   ---------------------------------------------------------------------
   - nav / pages 同时被 tools/build-pages.js 用来生成根目录的各个页面
     （<head>、侧栏、topbar、页脚 + tools/shell/pages/<file>.html 里的正文），改这里之后运行 node tools/build-pages.js。
   - sources 是资料来源总目录（research/00 §三）；页脚按 pages[].sources 取用。
   ===================================================================== */
(function () {
  'use strict';
  var F = window.FFRS_DATA = window.FFRS_DATA || {};

  F.site = {
    name: '共鸣攻略手记',
    game: '最终幻想：共鸣',
    gameEn: 'FINAL FANTASY RESONANCE',
    updated: '2026-12-28',
    version: 'v1.0'
  };

  /* ---------------------------------------------------------------------
     侧栏导航。key 用来在 pages[].nav 里标记当前页；num 是两位像素序号
     --------------------------------------------------------------------- */
  F.nav = [
    { key: 'overview', label: '总览', items: [
      { key: 'home', label: '首页', href: 'index.html' }
    ] },
    { key: 'walkthrough', label: '流程攻略', items: [
      { key: 'chapters', label: '章节一览', href: 'index.html#chapters', soft: true },
      { key: 'ch1', label: '探究的开端', num: '01', href: 'chapter-1.html' },
      { key: 'ch2', label: '天空永远是如此湛蓝', num: '02', href: 'chapter-2.html' },
      { key: 'ch3', label: '水都的守护者们', num: '03', href: 'chapter-3.html' },
      { key: 'ch4', label: '向这面旗帜起誓', num: '04', href: 'chapter-4.html' },
      { key: 'ch5', label: '时间留下的伤痕', num: '05', href: 'chapter-5.html' },
      { key: 'ch6', label: '明镜', num: '06', href: 'chapter-6.html' },
      { key: 'ch7', label: '夙愿的尽头', num: '07', href: 'chapter-7.html' },
      { key: 'ch8', label: '生命之梦的终结', num: '08', href: 'chapter-8.html' }
    ] },
    { key: 'systems', label: '系统与养成', items: [
      { key: 'battle', label: '战斗系统', href: 'battle.html' },
      { key: 'characters', label: '角色', href: 'characters.html' },
      { key: 'choices', label: '对话选项', href: 'choices.html' },
      { key: 'espers', label: '幻兽', href: 'espers.html' },
      { key: 'puzzles', label: '迷宫谜题与祠堂', href: 'puzzles.html' },
      { key: 'arena', label: '竞技场', href: 'arena.html' },
      { key: 'steal', label: '偷窃', href: 'steal.html' },
      { key: 'farming', label: '刷资源', href: 'farming.html' }
    ] },
    { key: 'database', label: '图鉴与资料', items: [
      { key: 'visions', label: '幻兵图鉴', href: 'visions.html' },
      { key: 'bosses', label: '首领弱点表', href: 'bosses.html' },
      { key: 'monsters', label: '怪物图鉴', href: 'monsters.html' },
      { key: 'equipment', label: '装备与能力', href: 'equipment.html' },
      { key: 'abilities', label: '能力索引', href: 'abilities.html' },
      { key: 'shops', label: '商店', href: 'shops.html' },
      { key: 'quests', label: '支线任务', href: 'quests.html' },
      { key: 'endgame', label: '通关与奖杯', href: 'endgame.html' },
      { key: 'library', label: '资料库', href: 'library.html' }
    ] },
    { key: 'progress', label: '个人进度', items: [
      { key: 'checklist', label: '收集清单', href: 'checklist.html' }
    ] }
  ];

  /* ---------------------------------------------------------------------
     页面清单：title 用于 <title>；desc 是 meta description；
     crumb 是 topbar 与页面头共用的面包屑；nav = 当前导航项（404 页写 null：不进导航、不高亮）；
     sources = 页脚列出的来源 id（见下面的 sources）；
     search = 全局搜索「页面」类的别名（不写 search 的页面不进搜索索引，如 404）
     --------------------------------------------------------------------- */
  var W = '流程攻略';
  F.pages = [
    { file: 'index.html', title: '首页', nav: 'home', crumb: ['总览', '首页'],
      desc: '《最终幻想：共鸣》个人攻略手记：流程、战斗系统、幻兵图鉴与收集清单的入口。',
      sources: ['se-jp', 'ps-hk', 'steam', 'ffwiki-zh', 'indietome', 'ithome-launch'],
      search: ['概览', '数字速览', '游戏概览', '快速入口', '章节一览', '八章', '全章节'] },

    { file: 'chapter-1.html', title: '第 1 章 · 探究的开端', nav: 'ch1', crumb: [W, '第 1 章 · 探究的开端'], chapter: 1, scripts: ['assets/data/gen/tips19.js', 'assets/data/gen/chests25.js', 'assets/data/gen/field26.js'],
      desc: '《最终幻想：共鸣》第 1 章「探究的开端」首领弱点表、目标时间线、首领卡与收集触发点。',
      sources: ['indietome-8', 'indietome-ch1', 'vaagame', 'ffwiki-zh-walkthrough', 'gamersky-walkthrough', 'ffwiki-zh-tips', 'gamersky-shards', 'bahamut-shards', 'game8-jp-shards', 'game8-jp-maps', 'indietome-map-points', 'ffwiki-zh-chests', 'game8-jp-field', 'ffwiki-zh-collectibles'],
      search: ['Tailing the Truth', '探求のはじまり', '第1章', '第一章', '流程', '攻略', 'walkthrough'] },
    { file: 'chapter-2.html', title: '第 2 章 · 天空永远是如此湛蓝', nav: 'ch2', crumb: [W, '第 2 章 · 天空永远是如此湛蓝'], chapter: 2, scripts: ['assets/data/gen/tips19.js', 'assets/data/gen/chests25.js', 'assets/data/gen/field26.js'],
      desc: '《最终幻想：共鸣》第 2 章「天空永远是如此湛蓝」首领弱点表、路线摘要与本章收集。',
      sources: ['indietome-8', 'vaagame', 'ffwiki-zh-guides', 'ffwiki-zh-walkthrough', 'gamersky-walkthrough', 'gamersky-shards', 'bahamut-shards', 'game8-jp-shards', 'game8-jp-maps', 'indietome-map-points', 'ffwiki-zh-chests', 'game8-jp-field', 'ffwiki-zh-collectibles'],
      search: ['Eternal Blue', '空の青さは変わらない', '第2章', '第二章', '迪尔纳特', '迪尔马基亚', '天风之维利亚斯'] },
    { file: 'chapter-3.html', title: '第 3 章 · 水都的守护者们', nav: 'ch3', crumb: [W, '第 3 章 · 水都的守护者们'], chapter: 3, scripts: ['assets/data/gen/tips19.js', 'assets/data/gen/chests25.js', 'assets/data/gen/field26.js'],
      desc: '《最终幻想：共鸣》第 3 章「水都的守护者们」首领弱点表、路线摘要与本章收集。',
      sources: ['indietome-8', 'vaagame', 'ffwiki-zh-guides', 'ffwiki-zh-walkthrough', 'gamersky-walkthrough', 'gamersky-shards', 'bahamut-shards', 'game8-jp-shards', 'game8-jp-maps', 'indietome-map-points', 'ffwiki-zh-chests', 'game8-jp-field', 'ffwiki-zh-collectibles'],
      search: ['Wardens of the Aquapolis', '水の都を守る者', '第3章', '第三章', '奥尔德里昂', '水都', '利维亚桑', '水华之维利亚斯'] },
    { file: 'chapter-4.html', title: '第 4 章 · 向这面旗帜起誓', nav: 'ch4', crumb: [W, '第 4 章 · 向这面旗帜起誓'], chapter: 4, scripts: ['assets/data/gen/tips19.js', 'assets/data/gen/chests25.js', 'assets/data/gen/field26.js'],
      desc: '《最终幻想：共鸣》第 4 章「向这面旗帜起誓」首领弱点表、路线摘要与本章收集。',
      sources: ['indietome-8', 'vaagame', 'ffwiki-zh-guides', 'ffwiki-zh-walkthrough', 'gamersky-walkthrough', 'gamersky-shards', 'bahamut-shards', 'game8-jp-shards', 'game8-jp-maps', 'indietome-map-points', 'ffwiki-zh-chests', 'game8-jp-field', 'ffwiki-zh-collectibles'],
      search: ['Banner Oath', 'この旗に誓って', '第4章', '第四章', '佐尔达多', '帝都', '劫火之维利亚斯', '杰科'] },
    { file: 'chapter-5.html', title: '第 5 章 · 时间留下的伤痕', nav: 'ch5', crumb: [W, '第 5 章 · 时间留下的伤痕'], chapter: 5, scripts: ['assets/data/gen/tips19.js', 'assets/data/gen/chests25.js', 'assets/data/gen/field26.js'],
      desc: '《最终幻想：共鸣》第 5 章「时间留下的伤痕」首领弱点表、路线摘要与本章收集。',
      sources: ['indietome-8', 'vaagame', 'ffwiki-zh-guides', 'ffwiki-zh-walkthrough', 'gamersky-walkthrough', 'gamersky-shards', 'bahamut-shards', 'game8-jp-shards', 'game8-jp-maps', 'indietome-map-points', 'ffwiki-zh-chests', 'game8-jp-field', 'ffwiki-zh-collectibles'],
      search: ['Scars of Time', '時の爪痕', '第5章', '第五章', '密西迪亚', '王土之维利亚斯', '魔人菲娜'] },
    { file: 'chapter-6.html', title: '第 6 章 · 明镜', nav: 'ch6', crumb: [W, '第 6 章 · 明镜'], chapter: 6, scripts: ['assets/data/gen/tips19.js', 'assets/data/gen/chests25.js', 'assets/data/gen/field26.js'],
      desc: '《最终幻想：共鸣》第 6 章「明镜」首领弱点表、路线摘要与本章收集。',
      sources: ['indietome-8', 'vaagame', 'ffwiki-zh-guides', 'ffwiki-zh-walkthrough', 'gamersky-walkthrough', 'gamersky-shards', 'bahamut-shards', 'game8-jp-shards', 'game8-jp-maps', 'indietome-map-points', 'ffwiki-zh-chests', 'game8-jp-field', 'ffwiki-zh-collectibles'],
      search: ['Tranquility', '明鏡', '第6章', '第六章', '格罗诺亚', '冰刃之维利亚斯', '奥丁的幻影'] },
    { file: 'chapter-7.html', title: '第 7 章 · 夙愿的尽头', nav: 'ch7', crumb: [W, '第 7 章 · 夙愿的尽头'], chapter: 7, scripts: ['assets/data/gen/tips19.js', 'assets/data/gen/chests25.js', 'assets/data/gen/field26.js'],
      desc: '《最终幻想：共鸣》第 7 章「夙愿的尽头」首领弱点表、路线摘要与本章收集。',
      sources: ['indietome-8', 'vaagame', 'ffwiki-zh-guides', 'ffwiki-zh-walkthrough', 'gamersky-walkthrough', 'gamersky-shards', 'bahamut-shards', 'game8-jp-shards', 'game8-jp-maps', 'indietome-map-points', 'ffwiki-zh-chests', 'game8-jp-field', 'ffwiki-zh-collectibles'],
      search: ['Reckoning', '悲願の果てに', '第7章', '第七章', '法尔姆', '五维利亚斯再战', '水晶塔'] },
    { file: 'chapter-8.html', title: '第 8 章 · 生命之梦的终结', nav: 'ch8', crumb: [W, '第 8 章 · 生命之梦的终结'], chapter: 8, scripts: ['assets/data/gen/tips19.js', 'assets/data/gen/chests25.js'],
      desc: '《最终幻想：共鸣》第 8 章「生命之梦的终结」首领弱点表、路线摘要与本章收集。',
      sources: ['indietome-8', 'vaagame', 'ffwiki-zh-guides', 'ffwiki-zh-walkthrough', 'gamersky-walkthrough', 'gamersky-shards', 'bahamut-shards', 'game8-jp-shards', 'game8-jp-maps', 'indietome-map-points', 'ffwiki-zh-chests'],
      search: ['生命の夢の終わりに', '第8章', '第八章', '水晶塔', '苏尔', '但丁'] },

    { file: 'choices.html', title: '对话选项', nav: 'choices', crumb: ['系统与养成', '对话选项'], scripts: ['assets/data/gen/choices17.js'],
      desc: '《最终幻想：共鸣》对话选项与永久能力值加成：8 处剧情三选一（选项原文 + 加成，可勾选已选哪项，进度存本机）、3 处剧透选项（折叠）、8 位角色支线奖励表；角色页显示该角色已获得的永久加成合计。',
      sources: ['ffwiki-zh-guides', 'ffwiki-zh-db', 'gamersky-walkthrough', 'indietome'],
      search: ['对话选项', '选项', '能力值', '永久加成', '三选一', '对话', '选择', '支线奖励'] },
    { file: 'shops.html', title: '商店', nav: 'shops', crumb: ['图鉴与资料', '商店'], scripts: ['assets/data/gen/db-shops.js'],
      desc: '《最终幻想：共鸣》商店 105 个：按地区 → 城镇列出每家店的库存（道具名、售价、限购、条件），可搜索「哪里能买 X」，道具名链到装备与道具页签以及掉落 / 偷窃反查；飞空艇商店按章节列出。',
      sources: ['indietome-db', 'ffwiki-zh-db', 'kamigame', 'appmedia'],
      search: ['商店', '哪里买', '哪里能买', '出售', '库存', '价格', '限购', '道具ショップ', '武器ショップ', '防具ショップ', '飞空艇商店', 'shop', 'ショップ'] },
    { file: 'battle.html', title: '战斗系统', nav: 'battle', crumb: ['系统与养成', '战斗系统'],
      desc: '《最终幻想：共鸣》战斗系统：行动顺序、弱点、破防槽、全面破防、追加阶段与共鸣，六职能的定义与推荐，敌人特性速查。',
      sources: ['ffwiki-zh-combat', 'ffwiki-zh-tips', 'gamersky-combat', '18183-combat', 'ffrwiki-battle', 'ffwiki-zh-combat2'],
      search: ['战斗循环', '职能', '系统', '破防', '共鸣', 'battle', '支援者'] },
    { file: 'characters.html', title: '角色', nav: 'characters', crumb: ['系统与养成', '角色'], scripts: ['assets/data/gen/choices17.js'],
      desc: '《最终幻想：共鸣》8 名可操作角色：职能、武器与攻击类型、自身属性、极限技 Lv1 / Lv2、推荐幻兵与最强武器、已获得的永久加成合计（来自对话选项与支线奖励）；魔人菲娜默认折叠。',
      sources: ['se-jp', 'ps-hk', 'ffwiki-zh-guides', 'questnotes-chars', 'indietome-growth', 'ffrwiki-chars'],
      search: ['同伴', '队伍', '雷因', 'character', 'キャラクター', '极限技', '推荐幻兵'] },
    { file: 'espers.html', title: '幻兽', nav: 'espers', crumb: ['系统与养成', '幻兽'], scripts: ['assets/data/gen/tips19.js'],
      desc: '《最终幻想：共鸣》9 只幻兽：属性、地点、获得方法、战斗数值与代表招式。',
      sources: ['ffwiki-zh-guides', 'vgtip', 'kamigame', 'appmedia', 'game8-jp'],
      search: ['召唤兽', 'Esper', '幻獣', '9 只', '塞壬', '拉姆', '巴哈姆特'] },
    { file: 'visions.html', title: '幻兵图鉴', nav: 'visions', crumb: ['图鉴与资料', '幻兵图鉴'], scripts: ['assets/data/gen/mr18.js'],
      desc: '《最终幻想：共鸣》26 具幻兵完整表：原作、职能、初始属性、共鸣、获取、觉醒 1–3、大师能力 AP；六职能定义与分布、初始属性分布、各职能推荐、每位英雄推荐幻兵、MR 与 AP 要点。',
      sources: ['ffwiki-zh-guides', 'ffwiki-zh-visions', 'questnotes-visions', 'ali213-visions', '3dm-visions', 'gamenowwhat'],
      search: ['Vision', 'ビジョン', '幻影', '图鉴', '26 具', '克劳德', '蒂娜', '觉醒', '初始属性', '共鸣', '大师能力', '推荐幻兵'] },
    { file: 'bosses.html', title: '首领弱点表', nav: 'bosses', crumb: ['图鉴与资料', '首领弱点表'], scripts: ['assets/data/gen/tips19.js', 'assets/data/gen/caves20.js'],
      desc: '《最终幻想：共鸣》首领弱点总表：主线 8 章、幻兽试炼、竞技场、终盘 BOSS、十二武具守护者、洞窟之主、原野稀有 BOSS 的等级、弱点、耐性 / 吸收 / 无效、破防槽与危险行动。',
      sources: ['ffwiki-zh-guides', 'ffwiki-zh-db', 'juyev', 'indietome-8', 'game8-jp', 'game-tier', 'appmedia', 'kamigame'],
      search: ['BOSS', '首领', '首领弱点', '弱点表', '怪物', '竞技场', '试炼', '强敌', '洞窟之主', '十二武具', '瓮', '状态异常'] },
    { file: 'monsters.html', title: '怪物图鉴', nav: 'monsters', crumb: ['图鉴与资料', '怪物图鉴'], scripts: ['assets/data/gen/db-enemies.js'],
      desc: '《最终幻想：共鸣》怪物图鉴：596 条敌人记录按名称合并为 413 种，同名变体按等级 / HP / 地区展开；等级、HP、破防槽、种族、地区→章节、8 属性相性、17 项状态耐性、特性原文、经验 / 金币、精通点数 MRP、掉落与偷窃（配置原值率）、出现地点与技能；已并入 ffresonance.wiki 怪物图鉴补录（出现地点 / 无掉落 / MRP，标来源与两源不一致）；顶栏难度切换（轻松 / 普通 / 专家）会换算 HP / 破防槽 / 速度并标「换算值」。',
      sources: ['indietome-db', 'indietome', 'ffwiki-zh-db', 'juyev', 'h1g', 'game8-jp', 'game8-jp-enemies'],
      search: ['怪物图鉴', '敌人', '图鉴', '怪物', '配置值', '变体', '种族', '状态耐性', '掉落', '偷窃', '反查', '难度', '轻松', '专家', '换算值', '图鉴补录', 'MRP', 'Bestiary', 'モンスター', '敌人图鉴'] },
    { file: 'abilities.html', title: '能力索引', nav: 'abilities', crumb: ['图鉴与资料', '能力索引'], scripts: ['assets/data/gen/db-abilities.js'],
      desc: '《最终幻想：共鸣》能力索引：1,652 条技能 / 被动 / 指令 / 大师能力记录，玩家可用的 689 条（主动 / 被动 / 指令 / 大师 / 极限技）按种类、属性、习得幻兵筛选，中 / 日 / 英名搜索；列 MP、AP、破防值、倍率、段数、暴击、命中（普通难度配置值）；敌方技能单独一个折叠视图。',
      sources: ['indietome-db', 'indietome', 'h1g', 'appmedia', 'ffwiki-zh-db'],
      search: ['能力索引', '技能', '能力', '被动', '主动', '大师能力', '指令', '极限技', '敌方技能', 'MP', 'AP', '破防值', '倍率', 'Ability', 'アビリティ', 'スキル'] },
    { file: 'equipment.html', title: '装备与能力', nav: 'equipment', crumb: ['图鉴与资料', '装备与能力'], scripts: ['assets/data/gen/db-gear.js'],
      desc: '《最终幻想：共鸣》装备与能力：全部装备 456 件（武器 250 / 防具 108 / 饰品 96，普通难度配置值与买卖价，可按部位筛选、任一数值排序、中 / 日 / 英名搜索）、8 位英雄最强武器与防具、十二武具 12 件、艾琳打造的 8 把武器与 8 个坚钢石位置、可按用途搜索的推荐饰品、极限技 Lv1 / Lv2 全表、素材与能力表。',
      sources: ['indietome-db', 'ffwiki-zh-guides', 'ffwiki-zh-db', 'juyev', 'game8-jp', 'kamigame', 'appmedia', 'game8-jp-items'],
      search: ['武器', '防具', '道具', '素材', '魔石', '坚钢石', '能力', '极限技', '卷轴', '装备 & 能力', 'Equipment & Ability', '饰品', '十二武具', '最强武器', '艾琳', '觉醒 1', '全部装备', '装备全表', '买价', '卖价', '物攻', '魔攻', '物防', '魔防'] },
    { file: 'puzzles.html', title: '迷宫谜题与祠堂', nav: 'puzzles', crumb: ['系统与养成', '迷宫谜题与祠堂'],
      desc: '《最终幻想：共鸣》7 座迷宫的谜题 + 2 只幻兽的谜语（地点 / 解法 / 报酬，可展开看步骤）、水晶塔隐形道路 8 步可勾选与 4 条死路、至圣殿 6 块石碑、光之祠堂问答说明。',
      sources: ['ffwiki-zh-guides', 'ffwiki-zh-db', 'indietome', 'vaagame', 'kamigame', 'appmedia'],
      search: ['谜题', '迷宫', '祠堂问答', '隐形道路', '水晶塔', '操纵杆', '石像', '石碑', '镇压石', '红宝石碎片', 'puzzle', '光之祠堂'] },
    { file: 'arena.html', title: '竞技场', nav: 'arena', crumb: ['系统与养成', '竞技场'], scripts: ['assets/data/gen/tips19.js'],
      desc: '《最终幻想：共鸣》王都格兰谢尔特竞技场：4 个位阶 20 场战斗（推荐等级 / 初次通关报酬 / 敌人）、道具交换处与装备柜台（可勾选购物清单）、群战与单挑两种队伍的要点、超上级报酬效果。',
      sources: ['ffwiki-zh-guides', 'ffwiki-zh-db', 'kamigame', 'appmedia', 'game8-jp', 'game-tier'],
      search: ['Colosseum', 'コロシアム', '初级', '中级', '上级', '超上级', '通关证书', '道具交换处', '装备柜台', '大地之锤', '魔石结晶', '好戏即将开始'] },
    { file: 'steal.html', title: '偷窃', nav: 'steal', crumb: ['系统与养成', '偷窃'],
      desc: '《最终幻想：共鸣》偷窃：吉坦的偷窃 / 抢夺 / 辨别 / 珍宝猎人、盗贼护臂、偷魔石、只能偷到的装备（按饰品 / 武器 / 防具，可搜索）、BOSS 偷窃表、梵的偷金币。',
      sources: ['ffwiki-zh-guides', 'ffwiki-zh-db', 'gamefaqs-board', 'h1g', 'appmedia', 'juyev'],
      search: ['偷窃', '抢夺', '盗窃', '盗贼', 'Steal', '盗む', '吉坦', '珍宝猎人', '辨别', '盗贼护臂', '只能偷到', '偷魔石', '偷金币', '金币猎手'] },
    { file: 'farming.html', title: '刷资源', nav: 'farming', crumb: ['系统与养成', '刷资源'],
      desc: '《最终幻想：共鸣》刷经验值 / 金币 / MRP：三条规则、各章最佳地点、金属系 / 金币龟系 / 仙人掌系打法、高出现率区域、加速手段、第 1 章购物清单、MR1–9 的 MRP 与 AP。',
      sources: ['ffwiki-zh-guides', 'indietome', 'appmedia', 'kamigame', 'game8-jp', 'gamersky-walkthrough'],
      search: ['刷', '练级', '升级', '经验值', '金币', '金策', 'MRP', '练级地点', '金属仙人掌', '金币龟', '仙人掌怪', '熟练者的手镯', '精通坠饰', '购物清单', 'farming'] },
    { file: 'checklist.html', title: '收集清单', nav: 'checklist', crumb: ['个人进度', '收集清单'], scripts: ['assets/data/gen/caves20.js', 'assets/data/gen/chests07.js', 'assets/data/gen/chests25.js', 'assets/data/gen/field26.js'],
      desc: '《最终幻想：共鸣》收集清单：石板碎片 99（按地点分组，逐片写位置说明 + 99 张 game8.jp 定位图，点开放大）、幻兵 26、幻兽 9、成就 40，进度保存在本机；附魔石来源逐条走法（含两处采集点位置）。',
      sources: ['ffwiki-zh-db', 'ffwiki-zh-magicite', 'indietome', 'juyev', 'vgtip', 'vaagame', 'kamigame', 'gamersky-shards', 'bahamut-shards', 'game8-jp-shards', 'game8-jp-items', 'game8-jp-maps', 'indietome-map-points', 'ffwiki-zh-chests', 'game8-jp-field', 'ffwiki-zh-collectibles'],
      search: ['进度', '勾选', '收集', '石板碎片', '石板位置', '碎片位置', '99个', 'checklist', '成就', '奖杯'] },
    { file: 'quests.html', title: '支线任务', nav: 'quests', crumb: ['图鉴与资料', '支线任务'],
      desc: '《最终幻想：共鸣》支线故事全 33 个：委托人、承接地点、章节与解锁条件、报酬；可按章节筛选并勾选完成（进度存本机，无一错过）。',
      sources: ['ffwiki-zh-guides', 'ffwiki-zh-db', 'indietome', 'juyev', 'gamersky-walkthrough', 'vaagame'],
      search: ['支线', '支线故事', '支线任务', 'quest', '委托', '重拾决心', '机械鸟', '莫古', '炼意者'] },
    { file: 'endgame.html', title: '通关与奖杯', nav: 'endgame', crumb: ['图鉴与资料', '通关与奖杯'], scripts: ['assets/data/gen/tips19.js'],
      desc: '《最终幻想：共鸣》通关与奖杯：40 个奖杯的条件与参考页、白金路线要点、可错过要素（几乎没有：7 个宝箱 + 飞空艇商店）、三次无法回头、6 个需特殊回去方法的地点、掉落补救、古老武具 12 处、商船 5 艘与密西迪亚雷达 13 处隐藏宝藏（顺序 / 扫描地点 / 素材）。',
      sources: ['ffwiki-zh-guides', 'ffwiki-zh-db', 'ffwiki-zh-radar', 'game8-jp', 'kamigame', 'h1g', 'game-tier', 'game8-jp-items'],
      search: ['奖杯', '白金', '通关后', '无法回头', '可错过', '掉落补救', 'trophy', '重拾决心', '全面进攻机械鸟'] },
    { file: 'library.html', title: '资料库', nav: 'library', crumb: ['图鉴与资料', '资料库'], scripts: ['assets/data/gen/db-report.js', 'assets/data/gen/tw00.js'],
      desc: '《最终幻想：共鸣》资料库：资料来源（简中 / 英文 / 日文）、IndieTome 数据来源与口径、大数据库自检与待核清单、术语四语对照表、更新记录与待采集清单。',
      sources: ['se-jp', 'ffwiki-zh', 'indietome', 'indietome-db', 'game8-jp'],
      search: ['来源', '术语', '术语表', '更新记录', '待采集', '链接', 'glossary'] },
    /* 404：GitHub Pages 的自定义 404 页（第十八轮发布时加）。走同一套壳；不进导航（nav: null）、不进搜索索引（不写 search）、不进章节 / 更新记录。
       正文片段 tools/shell/pages/404.html：回首页 + 搜索入口（data-search-open）+ 几个常去入口。 */
    { file: '404.html', title: '页面不存在', nav: null, crumb: ['共鸣攻略手记', '页面不存在'],
      desc: '《最终幻想：共鸣》攻略站的 404 页：这个地址没有对应的页面，可以回首页或直接搜索。',
      sources: ['ffwiki-zh-guides'] }
  ];

  /* 全局搜索里额外的页面入口（带锚点） */
  F.pageAnchors = [
    { title: '首领弱点表 · 竞技场', alias: ['竞技场', '欧米茄'], href: 'bosses.html#cat-arena', sum: '竞技场 10 场的等级、弱点与危险行动' },
    { title: '首领弱点表 · 十二武具的守护者', alias: ['十二武具', '试炼', '极致试炼'], href: 'bosses.html#cat-twelve', sum: '12 位守护者，每位两战' },
    { title: '首领弱点表 · 洞窟之主', alias: ['洞窟之主'], href: 'bosses.html#cat-cave', sum: '14 只洞窟强力怪物与击倒报酬' },
    { title: '首领弱点表 · 终盘 BOSS', alias: ['强敌', '究极神兵', '萨菲罗斯', '吉尔伽美什'], href: 'bosses.html#cat-endgame', sum: '通关前后与可选强敌' },
    { title: '幻兽试炼', alias: ['泰坦', '伊弗利特', '希瓦', '巴哈姆特'], href: 'bosses.html#cat-esper-trial', sum: '四只幻兽的试炼数据' },
    { title: '石板碎片清单', alias: ['石板', '99 个', '忘却之宫', '石板位置', '碎片位置'], href: 'checklist.html#tab-slate', sum: '48 处地点、99 个碎片，按章节分组勾选；逐片写位置说明' },
    { title: '魔石来源', alias: ['魔石', '魔石碎片', '魔石结晶', '觉醒素材'], href: 'checklist.html#tab-magicite', sum: '逐章的魔石来源' },
    { title: '幻兽清单', alias: ['幻兽进度'], href: 'checklist.html#tab-esper', sum: '9 只幻兽勾选' },
    { title: '成就清单', alias: ['奖杯', 'trophy', '白金'], href: 'checklist.html#tab-ach', sum: '40 个奖杯勾选（章节奖杯折叠）' },
    { title: '幻兵觉醒全表', alias: ['觉醒 1', '觉醒 2', '觉醒 3', '魔石'], href: 'visions.html#awake', sum: '26 具幻兵 × 3 阶能力 + 觉醒推荐' },
    { title: '精通等级与大师能力 AP', alias: ['MR', '大师能力', 'AP'], href: 'visions.html#mr', sum: 'AP90–130 与关键 MR 能力' },
    { title: '每位英雄推荐幻兵', alias: ['推荐幻兵', '破防值'], href: 'visions.html#hero-recommend', sum: '8 位英雄补职能 + 补属性，按共鸣破防值' },
    { title: '最强武器与防具', alias: ['最强武器', '改', '诸神黄昏'], href: 'equipment.html#best-gear', sum: '8 位英雄的最强（改）/ 次强 / 其他高分武器与防具路线' },
    { title: '十二武具', alias: ['古老武具', '试炼', '极致试炼'], href: 'equipment.html#twelve', sum: '12 件武具、守护者与三形态机制' },
    { title: '坚钢石 8 处', alias: ['坚钢石', '精金', '艾琳的武器'], href: 'equipment.html#adamantite', sum: '艾琳打造 8 把武器的材料位置' },
    { title: '推荐饰品', alias: ['饰品', '缎带', '护符'], href: 'equipment.html#tab-acc', sum: '78 件饰品按 10 类用途，可搜索' },
    { title: '白金路线要点', alias: ['白金', '路线'], href: 'endgame.html#platinum', sum: '从第 1 小时起就做的三件事与各系统加速' },
    { title: '三次无法回头', alias: ['无法回头', '莫布里兹', '水晶塔'], href: 'endgame.html#oneway', sum: '进入前准备与时机' },
    { title: '迷宫谜题一览', alias: ['谜题', '迷宫', '操纵杆', '水之神殿', '石像', '门禁卡', '石碑'], href: 'puzzles.html#list', sum: '9 个谜题：地点 / 解法 / 报酬，可展开看步骤' },
    { title: '水晶塔隐形道路', alias: ['隐形道路', '看不见的水晶地砖', '隐形道'], href: 'puzzles.html#hidden', sum: '8 步走法（可勾选）与 4 条死路' },
    { title: '光之祠堂问答', alias: ['祠堂问答', '问答', '三个问题', '没有错误答案'], href: 'puzzles.html#shrine', sum: '没有错误答案；部分答案只改最后一句台词' },
    { title: '竞技场 20 场', alias: ['竞技场', '位阶', '初级', '中级', '上级', '超上级', '通关证书'], href: 'arena.html#battles', sum: '推荐等级 / 初次通关报酬 / 敌人' },
    { title: '道具交换处与装备柜台', alias: ['道具交换处', '装备柜台', '竞技场商店', '购物'], href: 'arena.html#shop', sum: '按通关证书解锁，可勾选的购物清单' },
    { title: '只能偷到的装备', alias: ['偷窃', '只能偷', '稀有偷窃', '盗贼'], href: 'steal.html#gear', sum: '饰品 / 武器 / 防具，带对象与地点，可搜索' },
    { title: 'BOSS 偷窃表', alias: ['偷窃', 'BOSS', '稀有'], href: 'steal.html#bosses', sum: '普通 / 稀有偷窃物' },
    { title: '各章最佳练级地点', alias: ['练级', '刷经验', '金策', '刷金币', 'MRP'], href: 'farming.html#spots', sum: '按章节的经验 / 金币 / MRP 最佳地点' },
    { title: 'MR 表（MR1–9）', alias: ['MR', 'MRP', '精通等级', 'AP'], href: 'farming.html#mr', sum: '每阶所需 MRP 与 AP 增加' },
    { title: '状态异常速查', alias: ['状态异常', '中毒', '混乱', '石化', '即死', '魅惑', '狂暴', '沉默', '麻痹', '睡眠', '失明'], href: 'battle.html#status-quick', sum: '效果 / 治疗道具 / 预防装备 / 谁会施加' },
    { title: '能力值与 Lv1 → Lv99', alias: ['能力值', '生命值', '力量', '体力', '魔力', '精神', '速度', '物理攻击力', '神圣力'], href: 'battle.html#stats', sum: '7 项能力值、5 项战斗数值、8 位英雄 Lv1 → Lv99' },
    { title: '终盘 BOSS 8 场', alias: ['终盘', '萨菲罗斯', '究极神兵', '沉睡狮', '失控魔导兵器', '欧米茄'], href: 'endgame.html#bosses', sum: '等级 / HP / 地点；剧情不强制' },
    { title: '古老武具在哪', alias: ['古老武具', '十二武具', '古老的'], href: 'endgame.html#oldgear', sum: '12 件古老武具的位置' },
    { title: '5 艘商船', alias: ['商船', '船上商店', '海上'], href: 'endgame.html#ships', sum: '各卖 1 件、只卖 1 次' },
    { title: '密西迪亚雷达 13 处隐藏宝藏', alias: ['隐藏宝藏', '雷达', '密西迪亚雷达', '隐藏宝'], href: 'endgame.html#radar', sum: '13 处：顺序、奖励、扫描地点与所需雷达素材' },
    { title: '怪物图鉴', alias: ['敌人图鉴', '怪物', 'Bestiary', 'モンスター', '敌人', '种族', '变体'], href: 'monsters.html', sum: '413 种敌人：数值、相性、耐性、掉落、地点、技能' },
    { title: '掉落 / 偷窃反查', alias: ['掉落反查', '偷窃反查', '谁掉落', '从哪偷', '道具来源'], href: 'monsters.html#rev', sum: '输入道具名，列出所有掉落 / 偷窃它的敌人' },
    { title: '能力索引', alias: ['技能表', '能力表', 'Ability', 'アビリティ', '被动', '主动技能', '指令'], href: 'abilities.html', sum: '玩家可用能力 689 条，可按种类 / 属性 / 幻兵筛选' },
    { title: '敌方技能', alias: ['敌人技能', '敌方招式', 'てきのわざ'], href: 'abilities.html#enemy', sum: '1,050 条敌方 / 道具 / 未归类技能，默认折叠' },
    { title: '全部装备', alias: ['装备全表', '武器列表', '防具列表', '饰品列表', '装备数值', '买价', '卖价'], href: 'equipment.html#tab-all', sum: '456 件的配置值与买卖价，可筛选 / 排序 / 搜索' },
    { title: '数据口径与待核', alias: ['IndieTome', '配置值', '自检', '交叉校验', '两源不一致'], href: 'library.html#db', sum: '大数据库的来源、口径与交叉校验结果' },
    { title: '对话选项与永久加成', alias: ['对话选项', '三选一', '永久加成', '能力值加成'], href: 'choices.html', sum: '8 处剧情选项 + 3 处剧透选项 + 8 条支线奖励，可勾选' },
    { title: '商店与库存', alias: ['商店', '哪里买', '哪里能买', '库存', '限购'], href: 'shops.html', sum: '105 个商店按地区与城镇列出，可搜「哪里能买 X」' },
    { title: '洞窟之主 15 个', alias: ['洞窟之主', '洞窟'], href: 'bosses.html#caves15', sum: '15 个洞窟之主：洞窟、章节、数值、魔石与要点' },
    { title: '首领打法要点', alias: ['打法要点', '要点', '首领攻略'], href: 'bosses.html#tips-note', sum: '51 篇首领打法页的自写要点，附在首领卡上' },
    { title: '宝箱位置 219 个', alias: ['宝箱', '宝箱位置', '宝箱清单', '隐藏宝箱', '宝箱在哪', 'chest'], href: 'checklist.html#tab-chest', sum: '51 处地点逐个内容物与走法，186 张定位图；可错过 7 个' },
    { title: '野外道具 94 个', alias: ['野外道具', '闪光', '世界地图', '拾取点', 'field'], href: 'checklist.html#tab-field', sum: '9 个地区 94 个世界地图闪光拾取点，93 张定位图；12 个需要飞空艇，全部不会错过' },
    { title: '忘却之宫 25 个宝箱', alias: ['忘却之宫', '石板宝箱'], href: 'checklist.html#slate-chests', sum: '碎片数 → 房间 → 道具，随进度高亮' },
    { title: '幻兵精通等级 MR 表', alias: ['MR', '精通等级', 'MRP', '大师能力'], href: 'visions.html#mr', sum: '26 具 × MR1–9 的门槛与能力 / 能力值加成' }
  ];

  /* ---------------------------------------------------------------------
     图位规格：图位 key → 尺寸与适配方式。
     页面上每个图位（占位框或图片）都带 data-slot="<key>"，key 的约定：
       home-hero / home-overview / home-logo              首页主视觉 / 概览截图 / 标志
       chapter-<n> / chapter-<n>-route                    章节缩略图 / 路线示意图
       step-<章>-<步>        如 step-5-38                  目标时间线里某一步的截图
       boss-<首领 id>        如 boss-belmodar              首领头图
       vision-<slug> / esper-<slug> / char-<slug>         幻兵头像 / 幻兽头像 / 角色立绘
       其余                  如 battle-fullbreak          各页的说明图
     把图片放进 images/own/（文件名 = key，jpg / png / webp 都行），运行
     node tools/build-images.js，页面就会用它替换占位框；详见 images/own/README.md。
     --------------------------------------------------------------------- */
  F.slotSpecs = [
    { re: '^home-hero$', w: 1600, h: 900, variants: [960, 640], desc: '首页主视觉' },
    { re: '^home-overview$', w: 960, h: 540, variants: [640], desc: '首页概览截图' },
    { re: '^home-logo$', w: 640, h: 373, fit: 'contain', desc: '首页游戏标志（透明底）' },
    { re: '^chapter-\\d+-route$', w: 1200, h: 675, variants: [960], desc: '章节路线示意图' },
    { re: '^chapter-\\d+$', w: 640, h: 360, desc: '章节缩略图' },
    { re: '^step-\\d+-\\d+$', w: 960, h: 540, variants: [640], desc: '目标步骤截图' },
    { re: '^boss-', w: 800, h: 450, desc: '首领头图 / 首领截图' },
    { re: '^(vision|esper)-', w: 240, h: 240, desc: '幻兵 / 幻兽头像' },
    { re: '^char-', w: 480, h: 640, desc: '角色立绘（半身）' },
    { re: '^slate-shot-', w: 640, h: 360, variants: [320], desc: '石板碎片定位图（game8.jp 位置截图，日文界面；清单 / 章节页缩略图，点开放大）' },
    { re: '^chest-shot-', w: 640, h: 360, variants: [320], desc: '宝箱定位图（game8.jp 位置截图，日文界面；章节页 / 收集清单缩略图，点开放大）' },
    { re: '^enemy-icon-', w: 128, h: 128, fit: 'contain', desc: '怪物图鉴图标（游戏内敌人图标，透明底；列表 40px 小图 + 详情里 128px 原尺寸）' },
    { re: '^enemy-shot-', w: 640, h: 360, variants: [320], desc: '怪物图鉴首领截图（游戏内战斗画面，日文界面；详情里点开放大）' },
    { re: '^field-shot-', w: 640, h: 360, variants: [320], desc: '野外道具定位图（game8.jp 世界地图截图，日文界面；收集清单 / 章节页缩略图，点开放大）' },
    { re: '^characters-', w: 720, h: 1163, fit: 'contain', desc: '角色页整张立绘（透明底）' },
    { re: '.', w: 960, h: 540, variants: [640], desc: '页面说明图' }
  ];

  /* ---------------------------------------------------------------------
     只用于全局搜索的词条：关键术语与别名。href 必须指向真实存在的页与 id
     --------------------------------------------------------------------- */
  F.searchTerms = [
    { t: '破防', alias: ['Break', 'ブレイク', '击溃', '击破', '失衡'], href: 'battle.html#loop-gauge', sum: '清空敌人破防槽后的状态：该回合无法行动，防御崩溃。' },
    { t: '破防槽', alias: ['stagger gauge', '击破槽', '失衡槽'], href: 'battle.html#loop-gauge', sum: '敌人 HP 条下方的槽，打弱点削得最快。' },
    { t: '追加阶段', alias: ['Bonus Phase', '奖励阶段'], href: 'battle.html#loop-bonus', sum: '破防后获得的额外行动。' },
    { t: '全面破防', alias: ['Full Break', '全破防'], href: 'battle.html#loop-fullbreak', sum: '同一回合内所有敌人破防。' },
    { t: '共鸣', alias: ['Resonance', '共鳴', 'SELECT RESONANCE'], href: 'battle.html#loop-resonance', sum: '幻兵的终结技，在追加阶段末尾发动。' },
    { t: '行动顺序条', alias: ['顺序条', 'TURN ORDER'], href: 'battle.html#loop-order', sum: '蓝 = 我方，红 = 敌方，速度决定顺序。' },
    { t: '弱点', alias: ['分析', '耐性'], href: 'battle.html#loop-weakness', sum: '初始「？」，命中一次后暴露；「分析」直接看。' },
    { t: '破防预估', alias: ['子弹图标'], href: 'battle.html#loop', sum: '两行数字：HP 伤害 / 破防伤害。' },
    { t: '伤害与破防倍率', alias: ['倍率', '×1.5', '×3'], href: 'bosses.html#howto', sum: '弱点 ×1.5 / 普通 ×1 / 耐性 ×0.5；破防槽 ×3 / ×1 / ×0.5。' },
    { t: '危险行动', alias: ['大招'], href: 'bosses.html#howto', sum: '首领的强力招式：出招前要么破防打断，要么防御。' },
    { t: '幻兵', alias: ['Vision', 'ビジョン', '幻影', '幻象', '幻灵'], href: 'visions.html', sum: '历代英雄意志的结晶，每人装备 1 具。' },
    { t: '幻兵水晶', alias: ['Vision Crystal'], href: 'battle.html#m-visions', sum: '装备在角色身上的幻兵载体。' },
    { t: '某某的招式', alias: ['招式', '提达的招式', '幻兵技能', '指令菜单'], href: 'battle.html#m-visions', sum: '幻兵技能在指令菜单里的显示格式（官方简中截图确认）。' },
    { t: '光之祠堂', alias: ['Sanctum', '光の祠', '圣祠', '圣所', '圣域'], href: 'visions.html#notes', sum: '取得幻兵的地点，每座 3 问，怎么答都给。' },
    { t: '幻兽', alias: ['Esper', '幻獣', '召唤兽'], href: 'espers.html', sum: '9 只。城镇传闻 → 地图显示住处 → 挑战 → 缔结。' },
    { t: '幻兽试炼', alias: ['试炼'], href: 'espers.html#trials', sum: '拉姆、泰坦、伊弗利特、希瓦、巴哈姆特与奥丁的幻影的战斗数据。' },
    { t: '精通点数', alias: ['MRP', 'Mastery Points', '精通等级', '精通奖励', 'Mastery Rank'], href: 'battle.html#m-visions', sum: '装备幻兵赢战斗获得，提升精通等级。' },
    { t: '极限技', alias: ['Limit Burst', 'リミットバースト', '无尽驱动', '深红突袭', '无尽驱动', '刹那残圣', '永恒幕帘'], href: 'equipment.html#tab-limit', sum: '8 位英雄各两招（Lv1 / Lv2），带属性、习得等级与破防值。' },
    { t: '极限技槽', alias: ['槽规则', '200%', '破防蓄槽'], href: 'characters.html#limit-rules', sum: 'Lv1 消耗 100%；学会 Lv2 后槽 2 条最多 200%；破防 +25%，全面破防 +50%。' },
    { t: '觉醒', alias: ['觉醒 1', '觉醒 2', '觉醒 3', '魔石碎片', '魔石结晶', '真·破坏者', '究极'], href: 'visions.html#awake', sum: '26 具 × 3 阶能力全表与觉醒推荐。' },
    { t: '大师能力', alias: ['AP', '精通等级', 'MR9', 'MR'], href: 'visions.html#mr', sum: 'MR9 把 5 个 MR 能力并进 1 个栏位；AP 90–130。' },
    { t: '初始属性', alias: ['属性分布', '光 4', '暗 3'], href: 'visions.html#attrs', sum: '装备瞬间可用的属性；光暗最稀缺。' },
    { t: '六职能', alias: ['攻击者', '治疗者', '防御者', '破坏者', '支援者', '阻碍者'], href: 'visions.html#roles', sum: '游戏内定义、英雄与幻兵分布、职能推荐。' },
    { t: '魔石', alias: ['魔石碎片', '魔石结晶', 'Magicite', '觉醒素材'], href: 'checklist.html#tab-magicite', sum: '幻兵觉醒素材；逐章来源见收集清单。' },
    { t: '石板碎片', alias: ['Tablet Shard', '石板', '石板のカケラ'], href: 'checklist.html#tab-slate', sum: '99 个，48 处地点，按章节分组勾选。' },
    { t: '忘却之宫', alias: ['失忆公主', '回忆节点'], href: 'checklist.html#tab-slate', sum: '石板碎片 28 / 60 / 99 个开启回忆与结局。' },
    { t: '坚钢石', alias: ['精金', 'Adamantite', 'アダマンタイト'], href: 'checklist.html#tab-magicite', sum: '艾琳用来打造武器；已知来源是石板碎片 80、89 的宝箱。' },
    { t: '红宝石碎片', alias: ['红玉洞窟'], href: 'espers.html#e-carbuncle', sum: '卡邦库尔：先读石碑，再按顺序拿 3 个碎片。' },
    { t: '职能', alias: ['Role', 'ロール', 'Commando', 'Breaker', 'Sentinel', 'Medic', '突击者', '破防者', '守护者', '医疗者', '弱化者'], href: 'battle.html#roles', sum: '六种职能是提示不是限制；换幻兵 = 换职能。' },
    { t: '难度', alias: ['轻松', '普通', '专家', '换算值'], href: 'battle.html#m-other', sum: '三种难度内容相同，随时切换；卡 BOSS 先降难度。顶栏可切换，HP / 破防槽 / 速度会换算并标换算值。' },
    { t: '难度倍率与换算', alias: ['难度倍率', '换算值', '轻松', '专家'], href: 'library.html#db-diff', sum: '三种难度的 HP / 破防槽 / 速度 / 受伤 / 输出 / MRP 倍率与核对。' },
    { t: '状态异常', alias: ['中毒', '失明', '混乱', '睡眠', '魅惑', '狂暴', '即死', '复原', '万能药'], href: 'battle.html#status', sum: '「复原」或万能药可解；混乱 / 睡眠被物理打一下会醒。' },
    { t: '弱化效果', alias: ['弱守', '缓慢', '护盾', '急速'], href: 'battle.html#debuff', sum: '复原无效，只能等结束或用相反强化抵消。' },
    { t: '敌人特性', alias: ['钢蝠', '浮游之眼', '死化奇美拉', '绿色史莱姆', '小仙人掌', '哥布林'], href: 'battle.html#traits', sum: '第 1 章常见敌人特性速查表。' },
    { t: '维利亚斯', alias: ['Veritas', 'ヴェリアス'], href: 'bosses.html#cat-story', sum: '敌方铠甲军团，前缀有常暗 / 天风 / 王土 / 冰刃 / 水华 / 劫火。' },
    { t: '拉比斯', alias: ['Lapis'], href: 'index.html#overview', sum: '故事舞台，由多座元素水晶维系。' },
    { t: '对话选项', alias: ['力量', '体力', '魔力', '精神'], href: 'chapter-1.html#collectibles', sum: '剧情对话选项永久加能力值，没有错选。' },
    { t: '陆行鸟', alias: ['chocobo'], href: 'chapter-1.html#step-12', sum: '柯尔村借用，可绕开格兰珀特岛的蚁狮伏击。' },
    { t: '存档点', alias: ['魔法阵'], href: 'chapter-1.html#collectibles', sum: '第 1 个在城堡大厅左侧地面紫色魔法阵。' },
    { t: '光之莫古力', alias: ['莫古力', '觉醒'], href: 'chapter-1.html#collectibles', sum: '第 1 章后回格兰珀特找光之莫古力做幻兵觉醒。' },
    { t: '火遁 / 冰遁 / 雷遁卷轴', alias: ['卷轴', '火遁', '冰遁', '雷遁'], href: 'equipment.html#tab-gear', sum: '各 BOSS 前的宝箱给的卷轴 = 弱点提示。' },
    { t: '竞技场', alias: ['Colosseum', 'コロシアム'], href: 'bosses.html#cat-arena', sum: '王都格兰谢尔特，第 4 章开放，推荐 Lv25 到 Lv99。' },
    { t: '十二武具的守护者', alias: ['十二武具', '守护者', '极致试炼', '诸神黄昏', '佐助刀', '月神之弓'], href: 'bosses.html#cat-twelve', sum: '12 位，每位两战：试炼 Lv50 / 极致试炼 Lv75。' },
    { t: '十二武具', alias: ['古老武具', '改', '诸神黄昏', '金色发饰'], href: 'equipment.html#twelve', sum: '12 件武具与守护者、英雄对应；三形态觉醒为「改」。' },
    { t: '饰品', alias: ['推荐饰品', '缎带', '安全别针', '僧侣念珠', '力量石', '护符'], href: 'equipment.html#tab-acc', sum: '78 件按 10 类用途，可搜索、可按用途筛选。' },
    { t: '最强武器与防具', alias: ['最强武器', '改', '幻影背心', '楯无之铠', '领主之袍'], href: 'equipment.html#best-gear', sum: '8 位英雄的最强（改）/ 次强 / 其他高分武器与防具路线。' },
    { t: '艾琳的武器', alias: ['炼意者', '朱红守护', '止水', '埃律西昂'], href: 'equipment.html#erin-gear', sum: '1 个坚钢石打造 1 把，共 8 把；第 6 章起在飞空艇甲板。' },
    { t: '洞窟之主', alias: ['Cave Master'], href: 'bosses.html#cat-cave', sum: '14 只洞窟强力怪物，击倒报酬多为魔石。' },
    { t: '瓮', alias: ['黄瓮', '绿瓮', '红瓮', '蓝瓮', '紫瓮', '白瓮'], href: 'bosses.html#cat-urn', sum: '无弱点，破防槽 9,999。' },
    { t: '新手技巧', alias: ['常见失误', '失误'], href: 'battle.html#tips', sum: '七条技巧与第 1 章十个常见失误。' },
    { t: '术语表', alias: ['四语对照', '繁中', 'glossary'], href: 'library.html#glossary', sum: '简中 / 繁中 / 英文 / 日文对照。' },
    { t: '资料来源', alias: ['来源', '转载规则', '引用'], href: 'library.html#sources', sum: '按简中 / 英文 / 日文分组的外站清单。' }
  ];

  /* ---------------------------------------------------------------------
     资料来源总目录（research/00 §三）。group：official / zh / en / ja；
     kind（简中组内再分）：wiki / media / news。note：使用方式与提醒。
     --------------------------------------------------------------------- */
  F.sourceGroups = [
    { id: 'official', label: '官方', desc: '事实与官方截图；截图为宣传素材，个人站内使用并标注来源。' },
    { id: 'zh', label: '简体中文', desc: 'ffresonance.wiki 站方声明禁止把文字、带水印地图与图片转用到其他网站或应用——只做事实参考，本站文字全部自写。媒体文章同样只取事实。' },
    { id: 'en', label: '英文', desc: '英文术语以 ffresonance.wiki 英文版为准；更新快的站点用来核对最新版本数据。' },
    { id: 'ja', label: '日文', desc: '日文最全、更新最勤的一批；部分页面有 Cloudflare 验证，需要用浏览器打开。' }
  ];
  F.sources = [
    /* 官方 */
    { id: 'se-jp', group: 'official', label: 'SE 日本官网（系统、角色、截图最全）', url: 'https://www.jp.square-enix.com/FFRS/' },
    { id: 'se-asia', group: 'official', label: 'SE 亚洲繁中页', url: 'https://www.square-enix.com/asia/newsportal/zh-CHT/tw/FFRS/', note: '核对官方繁中译名时看这里' },
    { id: 'ps-hk', group: 'official', label: 'PlayStation 香港（简中商品说明，术语参考）', url: 'https://www.playstation.com/zh-hans-hk/games/final-fantasy-resonance/' },
    { id: 'steam', group: 'official', label: 'Steam 商店（截图、配置）', url: 'https://store.steampowered.com/app/3259780/FINAL_FANTASY_RESONANCE/' },
    { id: 'ff-portal', group: 'official', label: 'FF 门户 发售公告', url: 'https://jp.finalfantasy.com/news/6039/' },

    /* 简中 · 攻略 wiki / 资料库 */
    { id: 'ffwiki-zh', group: 'zh', kind: 'wiki', label: 'ffresonance.wiki 简中（最系统）', url: 'https://ffresonance.wiki/zh-hans/', note: '流程、BOSS 59 场、幻兵 26、怪物图鉴 409、能力 561、互动地图 104 处、玩法指南 45 课；只做事实参考' },
    { id: 'ffwiki-zh-guides', group: 'zh', kind: 'wiki', label: 'ffresonance.wiki 攻略索引', url: 'https://ffresonance.wiki/zh-hans/guides/', note: '首领弱点、9 只幻兽、石板碎片与魔石等指南都在这里' },
    { id: 'ffwiki-zh-magicite', group: 'zh', kind: 'wiki', label: 'ffresonance.wiki 魔石位置（魔石碎片 / 魔石 / 结晶逐章）', url: 'https://ffresonance.wiki/zh-hans/guides/ff-resonance-magicite-locations/', note: '只取事实、文字自写；2026-12-28 与 game8 对账用于 research/24 §二' },
    { id: 'ffwiki-zh-radar', group: 'zh', kind: 'wiki', label: 'ffresonance.wiki 密西迪亚雷达 13 处隐藏宝藏', url: 'https://ffresonance.wiki/zh-hans/guides/ff-resonance-mysidia-radar-treasures/', note: '只取事实（顺序、扫描地点、素材档位）；2026-12-28 用于 research/24 §三，未用其图' },
    { id: 'ffwiki-zh-combat', group: 'zh', kind: 'wiki', label: 'ffresonance.wiki 新手战斗', url: 'https://ffresonance.wiki/zh-hans/guides/ff-resonance-combat-for-beginners/' },
    { id: 'ffwiki-zh-tips', group: 'zh', kind: 'wiki', label: 'ffresonance.wiki 新手技巧', url: 'https://ffresonance.wiki/zh-hans/guides/ff-resonance-beginner-tips/' },
    { id: 'ffwiki-zh-visions', group: 'zh', kind: 'wiki', label: 'ffresonance.wiki 幻兵 26 具位置', url: 'https://ffresonance.wiki/zh-hans/guides/ff-resonance-all-visions-locations/' },
    { id: 'ffwiki-zh-walkthrough', group: 'zh', kind: 'wiki', label: 'ffresonance.wiki 流程攻略', url: 'https://ffresonance.wiki/zh-hans/guides/ff-resonance-walkthrough/' },
    { id: 'ffwiki-zh-db', group: 'zh', kind: 'wiki', label: 'ffresonance.wiki 资料库', url: 'https://ffresonance.wiki/zh-hans/database/' },
    { id: 'ffwiki-zh-combat2', group: 'zh', kind: 'wiki', label: 'ffresonance.wiki 战斗与系统', url: 'https://ffresonance.wiki/zh-hans/game/combat/' },
    { id: 'indietome', group: 'zh', kind: 'wiki', label: 'IndieTome 简中（八章流程、角色成长、石板清单可勾选）', url: 'https://indietome.com/zh-cn/games/final-fantasy-resonance/' },
    { id: 'indietome-8', group: 'zh', kind: 'wiki', label: 'IndieTome 八章汇总', url: 'https://indietome.com/zh-cn/games/final-fantasy-resonance/section-19/' },
    { id: 'indietome-ch1', group: 'zh', kind: 'wiki', label: 'IndieTome 第 1 章', url: 'https://indietome.com/zh-cn/games/final-fantasy-resonance/chapter-1/' },
    { id: 'indietome-growth', group: 'zh', kind: 'wiki', label: 'IndieTome 角色成长表', url: 'https://indietome.com/zh-cn/games/final-fantasy-resonance/section-03/' },
    { id: 'indietome-map-points', group: 'zh', kind: 'wiki', label: 'IndieTome 全地图宝箱、闪光拾取点与石板编号明细表（结构化数据 17.rows.json）', url: 'https://indietome.com/zh-cn/games/final-fantasy-resonance/section-17/', note: '只用来核宝箱的地点与内容物（没有数量与走法）' },
    { id: 'ffwiki-zh-chests', group: 'zh', kind: 'wiki', label: 'ffresonance.wiki 简中「宝箱清单」', url: 'https://ffresonance.wiki/zh-hans/world/map/chests/', note: '只核事实（每个地点的宝箱数 / 内容物 / 子区域 / 是否可错过），不采文字与图' },
    { id: 'ffwiki-zh-collectibles', group: 'zh', kind: 'wiki', label: 'ffresonance.wiki 简中「收集道具：世界地图上的所有道具」（94 个按地区分）', url: 'https://ffresonance.wiki/zh-hans/world/map/collectibles/', note: '只核事实（每个地区的野外道具名与数量），不采文字与图' },
    { id: 'indietome-db', group: 'zh', kind: 'wiki', label: 'IndieTome 资料库公开加载的结构化数据（敌人 / 技能 / 装备 / 首领相性，抓取日期 2026-12-21）', url: 'https://indietome.com/zh-cn/games/final-fantasy-resonance/section-06/',
      note: '原始文件存于 data/raw/indietome/（只读），字段与口径见 research/16；站方注明整理自中日文游戏资料（配置数值），本站只取名称与数值，说明文字自写或用游戏内原文' },
    { id: 'juyev', group: 'zh', kind: 'wiki', label: 'juyev 资料库（BOSS 99、装备 112、怪物 320、幻影 26、召唤兽 9）', url: 'https://juyev.com/zh/games/ffrs/' },
    { id: 'questnotes-chars', group: 'zh', kind: 'wiki', label: 'questnotes 角色页（版本更新勤）', url: 'https://questnotes.app/ff-resonance/characters/' },
    { id: 'questnotes-visions', group: 'zh', kind: 'wiki', label: 'questnotes 幻兵页', url: 'https://questnotes.app/ff-resonance/visions/' },
    { id: 'ffrwiki-battle', group: 'zh', kind: 'wiki', label: 'finalfantasyresonance.wiki 战斗系统', url: 'https://finalfantasyresonance.wiki/zh-CN/battle-system' },
    { id: 'ffrwiki-chars', group: 'zh', kind: 'wiki', label: 'finalfantasyresonance.wiki 角色', url: 'https://finalfantasyresonance.wiki/zh-CN/characters' },
    { id: 'vaagame', group: 'zh', kind: 'wiki', label: 'VAAGAME 流程（完成点 177 处）', url: 'https://vaagame.com/zh-CN/games/final-fantasy-resonance/walkthrough' },
    { id: 'gamenowwhat', group: 'zh', kind: 'wiki', label: 'Game. Now What? 幻兵解锁位置', url: 'https://gamenowwhat.com/zh-cn/ff-resonance/vision-unlock-locations/' },

    /* 简中 · 国内媒体攻略 */
    { id: 'gamersky', group: 'zh', kind: 'media', label: '游民星空 专题', url: 'https://www.gamersky.com/z/final-fantasy-resonance/', note: '攻略汇总：https://www.gamersky.com/z/final-fantasy-resonance/handbook/' },
    { id: 'gamersky-walkthrough', group: 'zh', kind: 'media', label: '游民星空 全流程图文攻略（Game8 / IGN 来源）', url: 'https://www.gamersky.com/handbook/202610/2234220.shtml' },
    { id: 'gamersky-combat', group: 'zh', kind: 'media', label: '游民星空 战斗系统指南', url: 'https://www.gamersky.com/handbook/202610/2233449.shtml' },
    { id: 'gamersky-shards', group: 'zh', kind: 'media', label: '游民星空 全部 99 个石板碎片位置（8 页，IGN Wiki 本地化）', url: 'https://www.gamersky.com/handbook/202610/2233728.shtml', note: '第 1 章 2233728.shtml，第 2–8 章 2233728_2.shtml … 2233728_8.shtml；2026-12-28 用于 research/23 石板碎片逐片核对' },
    { id: 'bahamut-shards', group: 'zh', kind: 'media', label: '巴哈姆特哈啦板「石板碎片全位置」（编号 1–99，附影片时间点）', url: 'https://forum.gamer.com.tw/C.php?bsn=179&snA=92354', note: '主帖第 1 章 + 9–16 樓分章；2026-12-28 用于 research/23 逐片核对与地点内编号顺序' },
    { id: 'ali213', group: 'zh', kind: 'media', label: '游侠 攻略专区', url: 'https://gl-ali.gamehub.wiki/z/155849/' },
    { id: 'ali213-visions', group: 'zh', kind: 'media', label: '游侠 幻兵全收集', url: 'https://gl.ali213.net/html/2026-10/1818297.html' },
    { id: '18183-visions', group: 'zh', kind: 'media', label: '18183 幻象解锁', url: 'https://www.18183.com/gonglue/202610/9066564.html' },
    { id: '18183-combat', group: 'zh', kind: 'media', label: '18183 战斗系统', url: 'https://www.18183.com/gonglue/202610/9071903.html' },
    { id: '3dm-visions', group: 'zh', kind: 'media', label: '3DM 幻兵祠堂位置', url: 'https://www.3dmgame.com/gl/3991931.html' },
    { id: 'playblackbox', group: 'zh', kind: 'media', label: '玩黑盒 全流程（Game8）', url: 'https://playblackbox.com/guides/2234220/' },
    { id: 'vgtip', group: 'zh', kind: 'media', label: 'VGTip 幻兵幻兽全收集', url: 'https://vgtip.3loumao.org/article/zui-zhong-huan-xiang-gong-ming-quan.html' },
    { id: 'game735', group: 'zh', kind: 'media', label: 'game735 繁中战斗', url: 'https://www.game735.com/thread-528369-1-1.html' },

    /* 简中 · 新闻 / 评测 */
    { id: 'ign-cn', group: 'zh', kind: 'news', label: 'IGN 中国 评测 8 分', url: 'https://www.ign.com.cn/final-fantasy-resonance/63504/zui-zhong-huan-xiang-gong-ming-you-xi-ping-ce-8-fen-ign-zhong-guo' },
    { id: 'ithome-launch', group: 'zh', kind: 'news', label: 'IT之家 发售报道', url: 'https://www.ithome.com/1/016/506.htm' },
    { id: 'ithome-preorder', group: 'zh', kind: 'news', label: 'IT之家 预购', url: 'https://www.ithome.com/0/962/177.htm' },
    { id: 'baike', group: 'zh', kind: 'news', label: '百度百科（制作人 / 总监、时长另记）', url: 'https://baike.baidu.com/item/%E6%9C%80%E7%BB%88%E5%B9%BB%E6%83%B3%EF%BC%9A%E5%85%B1%E9%B8%A3/67938713' },
    { id: 'taptap', group: 'zh', kind: 'news', label: 'TapTap（Steam 价格 / 好评率）', url: 'https://www.taptap.cn/app/893986' },

    /* 英文 */
    { id: 'ffwiki-en', group: 'en', label: 'ffresonance.wiki 英文版（与简中版同站，英文术语以此为准）', url: 'https://ffresonance.wiki/', note: 'https://ffresonance.wiki/guides/ 、https://ffresonance.wiki/database/' },
    { id: 'fextralife', group: 'en', label: 'Fextralife Wiki（Walkthrough 分章）', url: 'https://finalfantasyresonance.wiki.fextralife.com/Walkthrough' },
    { id: 'game8-en', group: 'en', label: 'Game8 英文（更新到 11 月下旬）', url: 'https://game8.co/games/Final-Fantasy-Resonance' },
    { id: 'ign-en', group: 'en', label: 'IGN Wiki 英文原版（游民全流程即本地化自此；Casey Defreitas）', url: 'https://www.ign.com/wikis/final-fantasy-resonance', note: '拦截脚本，需浏览器打开' },
    { id: 'fandom', group: 'en', label: 'Final Fantasy Fandom Wiki（系列资料、评级、版本）', url: 'https://finalfantasy.fandom.com/wiki/Final_Fantasy_Resonance', note: 'Cloudflare，需浏览器；文字默认 CC BY-SA 3.0，以站点页脚为准' },
    { id: 'vorxu', group: 'en', label: 'vorxu（流程 + 幻兵 + 资料库，图多）', url: 'https://vorxu.com/final-fantasy-resonance' },
    { id: 'lumgg', group: 'en', label: 'LUM.GG（幻兵强度榜，英文职能名）', url: 'https://lum.gg/final-fantasy-resonance' },
    { id: 'pixelforge', group: 'en', label: 'PixelForge Guides（八章 + 石板碎片按顺序）', url: 'https://www.pixelforgeguides.com/final-fantasy-resonance-walkthrough.html' },
    { id: 'codex', group: 'en', label: 'FF Resonance Codex（角色 / 配装）', url: 'https://ffresonancecodex.com/characters' },
    { id: 'gamefaqs-faq', group: 'en', label: 'GameFAQs 纯文本完整攻略「Visions of Lapis」v2.6.1（sinzero311，2026-11-24）', url: 'https://gamefaqs.gamespot.com/pc/665568-final-fantasy-resonance/faqs/82921', note: '网页版 visions-of-lapis.pages.dev' },
    { id: 'gamefaqs-board', group: 'en', label: 'GameFAQs 板块（稀有偷窃物等讨论）', url: 'https://gamefaqs.gamespot.com/boards/665570-final-fantasy-resonance' },

    /* 日文 */
    { id: 'game8-jp', group: 'ja', label: 'game8.jp（日文最全、更新最勤；最强榜 / 石板 / 魔石 / アダマンタイト / 古びた装備）', url: 'https://game8.jp/ffrs' },
    { id: 'game8-jp-maps', group: 'ja', kind: 'wiki', label: 'game8.jp マップ攻略一覧（各区域的标注地图、宝箱位置、攻略チャート与逐宝箱截图）', url: 'https://game8.jp/ffrs/821771', note: '宝箱位置走法与 186 张定位截图的来源（research/25）' },
    { id: 'game8-jp-enemies', group: 'ja', kind: 'wiki', label: 'game8.jp 敵一覧と弱点（敌人图标）与各首领 / 试炼 / 洞窟 / 竞技场的攻略页（战斗截图）', url: 'https://game8.jp/ffrs/821719', note: '怪物图鉴的 332 张敌人图标与 31 张战斗截图' },
    { id: 'game8-jp-field', group: 'ja', kind: 'wiki', label: 'game8.jp フィールドのアイテムの場所一覧（世界地图闪光拾取点与逐张世界地图截图）', url: 'https://game8.jp/ffrs/831448', note: '野外道具 93 张定位截图与数量、飞空艇条件的来源（research/26）' },
    { id: 'game8-jp-shards', group: 'ja', label: 'game8.jp 石板のカケラの場所一覧（全 99 个逐条位置）', url: 'https://game8.jp/ffrs/822512', note: '2026-12-28 用于 research/23 石板碎片逐片核对' },
    { id: 'game8-jp-items', group: 'ja', label: 'game8.jp 魔石 / 坚钢石 / 古びた装備 / 隠された宝 入手一覧', url: 'https://game8.jp/ffrs/829993', note: '魔石两处采集点（魔石の欠片 25 / 26）；坚钢石 8 处 https://game8.jp/ffrs/834864；古びた装備 12 件 https://game8.jp/ffrs/834859；隠された宝 13 处 https://game8.jp/ffrs/834252。2026-12-28 核对' },
    { id: 'kamigame', group: 'ja', label: '神ゲー攻略 kamigame（地图系收集：光の祠、石板のカケラ、魔石、幻獣、アダマンタイト、隠された宝、洞窟；十二武具の間；コロシアム）', url: 'https://kamigame.jp/ffrs/index.html' },
    { id: 'h1g', group: 'ja', label: 'ヘイグ h1g（MediaWiki 有志 wiki，3,320+ 页：任务、怪物、ロール、状态异常、奖杯 / Steam 成就）', url: 'https://h1g.jp/ffrs/', note: 'Cloudflare，需浏览器' },
    { id: 'appmedia', group: 'ja', label: 'AppMedia（流程图、选择枝差异、十二武具の間、コロシアム、盗む、MR / 升级 / 金策）', url: 'https://appmedia.jp/ffrs' },
    { id: 'ffwiki-ja', group: 'ja', label: 'ffresonance.wiki 日文版', url: 'https://ffresonance.wiki/ja/' },
    { id: 'gamerch', group: 'ja', label: 'Gamerch（章节攻略图表，按 BOSS 分段）', url: 'https://gamerch.com/ffrs/', note: 'https://gamerch.com/ffrs/1010866' },
    { id: 'syoyougame', group: 'ja', label: 'syoyougame（系统说明清晰：タイムライン制、素早さ重要）', url: 'https://syoyougame.jp/ffrs', note: 'https://syoyougame.jp/ffrs/5271910082' },
    { id: 'jpgamez', group: 'ja', label: 'JPGameZ（各章概要 + 主要 BOSS + 推荐等级）', url: 'https://jpgamez.com/ffrswiki/' },
    { id: 'game-tier', group: 'ja', label: 'game-tier（アルテマウェポン HP 390 万等强敌）', url: 'https://game-tier.com/ffrs/' }
  ];

  /* ---------------------------------------------------------------------
     术语四语对照（research/00 §二）。zh 本站用；alias 其他译法；
     tw 繁中——官方繁中译名尚未采集，全部待核；en / ja 只列已核实的。
     --------------------------------------------------------------------- */
  F.glossary = [
    { cat: '战斗', zh: '破防', alias: '击溃、击破、失衡', tw: null, en: 'Break', ja: 'ブレイク', note: '清空敌人破防槽后的状态；破防槽下方的标签显示 BREAK（官方简中截图确认）' },
    { cat: '战斗', zh: '破防槽', alias: '击破槽、失衡槽', tw: null, en: 'stagger gauge', ja: null, note: '敌人 HP 条下方' },
    { cat: '战斗', zh: '追加阶段', alias: '奖励阶段', tw: null, en: 'Bonus Phase（待核）', ja: null, note: '破防后获得的额外行动' },
    { cat: '战斗', zh: '全面破防', alias: '全破防', tw: null, en: 'Full Break', ja: null, note: '同一回合内所有敌人破防；战斗横幅显示「全面破防」（官方简中截图确认）' },
    { cat: '战斗', zh: '共鸣', alias: '—', tw: null, en: 'Resonance', ja: '共鳴', note: '幻兵的终结技，追加阶段末尾发动' },
    { cat: '战斗', zh: '极限技', alias: '—', tw: null, en: 'Limit Burst', ja: 'リミットバースト', note: '角色专属必杀；Lv1 消耗 100%，学会 Lv2 后槽变 2 条最多 200%' },
    { cat: '战斗', zh: '职能', alias: '职业、角色定位', tw: null, en: 'Role', ja: 'ロール', note: '六种，状态栏写作 ROLE；已确认：攻击者 / 治疗者 / 防御者 / 破坏者 / 支援者 / 阻碍者' },
    { cat: '战斗', zh: '攻击者 / 治疗者 / 防御者 / 破坏者', alias: '突击者 / 医疗者 / 守护者 / 破防者', tw: null, en: 'Commando / Medic / Sentinel / Breaker', ja: null, note: '媒体译法只作别名' },
    { cat: '战斗', zh: '支援者 / 阻碍者', alias: '强化者 / 弱化者', tw: null, en: '待核', ja: null, note: '支援者仅尼科尔（没有支援者幻兵）；阻碍者英雄为魔人菲娜。英文名待核' },
    { cat: '战斗', zh: '危险行动', alias: '—', tw: null, en: null, ja: null, note: '首领的强力招式；出招前要么破防打断，要么防御（名称来自首领弱点表）' },
    { cat: '战斗', zh: '某某的招式', alias: '幻兵技能', tw: null, en: null, ja: null, note: '幻兵的技能在指令菜单里的显示格式，如「提达的招式」（官方简中截图确认）' },
    { cat: '收集', zh: '装备 & 能力', alias: '装备与能力（本站页名）', tw: null, en: 'Equipment & Ability', ja: null, note: '游戏内的菜单名（官方简中截图确认）' },
    { cat: '幻兵', zh: '幻兵', alias: '幻影、幻象、幻灵', tw: null, en: 'Vision', ja: 'ビジョン', note: '历代英雄意志的结晶，每人装备 1 具' },
    { cat: '幻兵', zh: '幻兵水晶', alias: '—', tw: null, en: 'Vision Crystal', ja: null, note: '装备在角色身上' },
    { cat: '幻兵', zh: '光之祠堂', alias: '圣祠、圣所、圣域', tw: null, en: 'Sanctum', ja: '光の祠', note: '取得幻兵的地点' },
    { cat: '幻兵', zh: '精通点数 MRP', alias: 'Mastery Points', tw: null, en: 'MRP', ja: 'MRP', note: '装备幻兵战斗获得' },
    { cat: '幻兵', zh: '精通等级 / 精通奖励', alias: 'Mastery', tw: null, en: 'Mastery Rank', ja: 'MR', note: '被动能力，换装后仍可用' },
    { cat: '幻兽', zh: '幻兽', alias: '召唤兽', tw: null, en: 'Esper', ja: '幻獣', note: '9 只' },
    { cat: '收集', zh: '魔石碎片 / 魔石 / 魔石结晶', alias: '魔法石', tw: null, en: 'Magicite (Shard / Cryst)', ja: '魔石', note: '幻兵觉醒素材' },
    { cat: '收集', zh: '石板碎片', alias: '石板、Tablet Fragment', tw: null, en: 'Tablet Shard', ja: '石板のカケラ', note: '99 个' },
    { cat: '收集', zh: '坚钢石（精金）', alias: '—', tw: null, en: 'Adamantite', ja: 'アダマンタイト', note: '艾琳第 6 章起在飞空艇甲板打造武器；共 8 个（位置见装备页）' },
    { cat: '收集', zh: '竞技场', alias: '—', tw: null, en: 'Colosseum', ja: 'コロシアム', note: '王都格兰谢尔特' },
    { cat: '收集', zh: '十二武具', alias: '传奇武具', tw: null, en: 'Twelve Weapons（待核）', ja: '十二武具の間', note: '12 件，每件三形态：古老武具 → 试炼 Lv50 → 极致试炼 Lv75 觉醒为「改」；对应 12 位守护者' },
    { cat: '收集', zh: '洞窟之主', alias: '—', tw: null, en: 'Cave Master（待核）', ja: null, note: '各洞窟的强力怪物；共 15 个（Lv15–60），劫掠者 Lv15 起' },
    { cat: '系统', zh: '道具交换处', alias: '竞技场商店', tw: null, en: null, ja: null, note: '王都格兰谢尔特竞技场里按通关证书解锁的道具商店（名称来自竞技场攻略）' },
    { cat: '系统', zh: '装备柜台', alias: '—', tw: null, en: null, ja: null, note: '竞技场里卖装备的柜台，无证书即可买 5 件' },
    { cat: '系统', zh: '通关证书', alias: '证书', tw: null, en: null, ja: null, note: '初级 / 中级 / 上级，通关对应位阶后解锁道具交换处的商品' },
    { cat: '系统', zh: '偷窃 / 抢夺', alias: '盗む', tw: null, en: 'Steal / Mug（待核）', ja: '盗む', note: '吉坦的 MR1 / MR5 能力；游戏不显示成功率' },
    { cat: '系统', zh: '辨别 / 珍宝猎人', alias: '—', tw: null, en: null, ja: null, note: '吉坦觉醒 1 / 觉醒 3 的被动，装备即生效' },
    { cat: '系统', zh: '结算奖励', alias: '无伤奖励 / 过量击杀奖励 / 破防终结奖励', tw: null, en: null, ja: null, note: '经验 ×1.2 / 金币 ×1.3 / MRP ×1.3' },
    { cat: '系统', zh: '难度（轻松 / 普通 / 专家）', alias: '难易度、难度倍率', tw: null, en: 'Easy / Normal / Hard', ja: null, note: '普通为基准 ×1：敌人 HP ×0.6 / ×1 / ×1.6、破防槽 ×0.4 / ×1 / ×1.6、速度 ×0.8 / ×1 / ×1.4；我方受伤 ×0.6 / ×1 / ×1.4、我方输出 ×1.1 / ×1 / ×0.8、MRP ×1 / ×1 / ×1.5；经验金币不变。只改数值，不改招式 / 掉落 / 相性 / 地点（research/22 §一）' },
    { cat: '系统', zh: '换算值', alias: '难度换算', tw: null, en: null, ja: null, note: '站内怪物图鉴 / 首领表 / 首领卡 / 幻兽 / 终盘 / 洞窟之主在非普通难度下，按倍率换算 HP / 破防槽 / 速度并四舍五入后加的标注；普通难度显示配置原值' },
    { cat: '数据', zh: '图鉴补录', alias: '攻略补录', tw: null, en: null, ja: null, note: 'data/derived/bestiary-fill.json（ffresonance.wiki 怪物图鉴 120 页抽取，只取事实）：补出现地点、无掉落 / 无偷窃、首领 MRP 等；来源标「图鉴补录」，从 research/07 补的标「攻略补录」，与配置不一致时并列标「两源不一致」' },
    { cat: '剧情', zh: '十二武具之间', alias: '十二武具の間', tw: null, en: null, ja: '十二武具の間', note: '迪尔纳特，供奉古老武具打守护者的祭坛' },
    { cat: '剧情', zh: '镇压石', alias: '—', tw: null, en: null, ja: null, note: '塞壬之塔东边沙漠，用大地之锤打破后与泰坦战斗' },
    { cat: '数据', zh: '普通难度配置值', alias: '配置值', tw: null, en: null, ja: null, note: '游戏内配置数据里的数值（IndieTome 整理），按普通难度；与攻略表的人工记录可能略有出入' },
    { cat: '数据', zh: '配置原值', alias: '原值', tw: null, en: null, ja: null, note: '几率 / 倍率 / 命中 / 暴击等字段在配置里的原始数字，未换算成百分比或倍数' },
    { cat: '数据', zh: '变体', alias: '同名记录', tw: null, en: null, ja: null, note: '同一名称的多条敌人记录（不同等级 / 地区 / 形态），怪物图鉴里展开显示' },
    { cat: '数据', zh: '种族', alias: 'Race', tw: null, en: null, ja: null, note: '人类 / 鸟 / 兽 / 死灵 / 水栖 / 植物 / 昆虫 / 恶魔 / 龙 / 妖精 / 石 / 机械（译名待核）' },
    { cat: '数据', zh: '两源不一致', alias: '—', tw: null, en: null, ja: null, note: '首领弱点表（research/06，人工整理）与配置值对不上的地方，怪物图鉴详情里并排标出' },
    { cat: '剧情', zh: '维利亚斯', alias: '—', tw: null, en: 'Veritas', ja: 'ヴェリアス', note: '敌方铠甲军团，前缀有常暗 / 天风 / 王土 / 冰刃 / 水华 / 劫火' },
    { cat: '剧情', zh: '常暗 / 天风 / 王土 / 冰刃 / 水华 / 劫火', alias: '—', tw: null, en: 'Dark / Wind / Earth / Frost / Water / Flame（待核）', ja: '常闇 / 天風 / 王土 / 氷刃 / 水華 / 劫火', note: '依次对应' },
    { cat: '剧情', zh: '拉比斯', alias: '—', tw: null, en: 'Lapis', ja: null, note: '世界名' },
    { cat: '剧情', zh: 'ACTIVE TIME CHAT', alias: 'ATC、队伍聊天', tw: null, en: 'ACTIVE TIME CHAT', ja: null, note: '56 处' }
  ];

  /* 章节标题对照（research/00） */
  F.chapterNames = [
    { n: 1, zh: '探究的开端', tw: null, en: 'Tailing the Truth', ja: '探求のはじまり' },
    { n: 2, zh: '天空永远是如此湛蓝', tw: null, en: 'Eternal Blue', ja: '空の青さは変わらない' },
    { n: 3, zh: '水都的守护者们', tw: null, en: 'Wardens of the Aquapolis', ja: '水の都を守る者' },
    { n: 4, zh: '向这面旗帜起誓', tw: null, en: 'Banner Oath', ja: 'この旗に誓って' },
    { n: 5, zh: '时间留下的伤痕', tw: null, en: 'Scars of Time', ja: '時の爪痕' },
    { n: 6, zh: '明镜', tw: null, en: 'Tranquility', ja: '明鏡' },
    { n: 7, zh: '夙愿的尽头', tw: null, en: 'Reckoning', ja: '悲願の果てに' },
    { n: 8, zh: '生命之梦的终结', tw: null, en: null, ja: '生命の夢の終わりに' }
  ];

  /* 转载与引用规则（research/00 §一） */
  F.citeRules = [
    { src: 'Square Enix 官网 / PS Store / Steam 页面', how: '事实、官方截图', note: '截图为宣传素材，个人站内使用并标注来源' },
    { src: 'ffresonance.wiki', how: '只做事实参考', note: '站方声明禁止把文字、带水印地图与图片转用到其他网站或应用；本站文字全部自写，不搬其图' },
    { src: 'Final Fantasy Fandom Wiki', how: '可署名转载', note: '文字默认 CC BY-SA 3.0（署名 + 相同方式共享，以站点页脚为准）' },
    { src: '游民星空、IGN、游侠、3DM、18183 等', how: '事实参考 + 链接', note: '文章有版权，同样只取事实、自写文案' },
    { src: 'Game8 / Fextralife / kamigame / AppMedia 等', how: '事实参考 + 链接', note: '更新最快，用来核对最新版本数据' },
    { src: 'IndieTome、questnotes、juyev、VAAGAME 等', how: '事实参考 + 链接', note: '同上' }
  ];

  /* 游戏基本信息（research/01） */
  F.gameInfo = [
    { k: '名称', v: '最终幻想：共鸣', sub: 'FINAL FANTASY RESONANCE / ファイナルファンタジー レゾナンス（简称 FFRS）' },
    { k: '开发 · 发行', v: 'Square Enix × Lancarse / Square Enix', sub: '制作人 / 总监：中岛启辅 / 古屋海斗（据百度百科）' },
    { k: '发售', v: '2026-10-22', sub: 'Switch 2、Switch、PS5、Xbox Series X|S、Xbox on PC；Steam 2026-10-23' },
    { k: '官宣', v: '2026 年 6 月任天堂直面会', sub: null },
    { k: '平台补充', v: 'Switch / Switch 2 / PS5 有实体版，Xbox 仅数字版', sub: '已通过 Steam Deck 验证；PC 用 Denuvo' },
    { k: '价格', v: 'Steam 国区标准版 ¥268，数字豪华版 ¥348', sub: null },
    { k: '语言', v: '支持简体中文界面与字幕', sub: '主线全语音' },
    { k: '类型', v: 'HD-2D 回合制指令 RPG', sub: '系列首款 HD-2D 作品' },
    { k: '商业模式', v: '纯买断，无抽卡、无内购', sub: null },
    { k: '体验版', v: '2026-09-04 起配信', sub: '收录开场到第 1 章，存档可继承到正式版' },
    { k: '难度', v: '轻松 / 普通 / 专家', sub: '随时切换，内容相同' },
    { k: '分级', v: 'ESRB E10+ / CERO 15+ / PEGI 12', sub: '据 Fandom' },
    { k: '时长', v: '主线约 40 小时', sub: '主线 + 支线约 55 小时，全收集约 66 小时（HowLongToBe）；百度百科另记主线 30–40、全收集 60–80 小时' },
    { k: '评价', v: 'IGN 中国 8/10；游民星空 8.5', sub: 'Steam 好评率约 96%（TapTap 页显示，约 9000 篇评测）' },
    { k: '更新', v: '2026-12-13', sub: '可跳过共鸣动画、修正竞技场报酬（ffresonance.wiki 新闻）' }
  ];

  /* 数字速览（research/01） */
  F.gameNumbers = [
    { k: '主线章节', v: '8' }, { k: '可操作角色', v: '8' }, { k: '幻兵', v: '26' }, { k: '幻兽', v: '9' },
    { k: '石板碎片', v: '99' }, { k: 'BOSS 战', v: '59' }, { k: '怪物图鉴', v: '409 条' }, { k: '能力', v: '561 项' },
    { k: '地点', v: '104 处' }, { k: '玩法指南课程', v: '45 节' }, { k: 'ACTIVE TIME CHAT', v: '56 处' }, { k: '100% 完成点', v: '177 处' }
  ];

  /* 更新记录 */
  F.changelog = [
    { date: '2026-12-31', title: '第二十六 / 二十七轮：野外道具与宝箱页面审查 + 修正（美化助手）', items: [
      '带地址直达（收集清单的 #tab-field、#tab-chest 这类链接）的落点修好了：上一版手机上那条规则写在后面，把电脑上的值盖掉了，1280 / 1440 宽直达时面板落在离顶 304px 处、上方露出半句导语，装备页的一排页签也被带着从 121 跳到 304；现在按页分开写——收集清单 ≥ 640 宽 176px、手机 272px（8 个页签两列四排 200 + 顶栏 56 + 16，首帧不再跳），装备页一排页签仍是 121。',
      '1440 宽的页头标签行：加了「野外道具 94 · 单独计」后 7 个标签正好卡在栏宽到顶的边上，网页字体换进来时先挤成一排又换回两排，页头加载后跳 40px、整页跟着跳；现在标签行限宽 940px，两种字体状态下都是 5 + 2 两排，不再换排。',
      '手机上的折叠摘要（章节页的野外道具卡、宝箱卡里的忘却之宫）改成两行：第一行标题 + 右侧箭头，第二行整宽的地区 / 地点说明；之前箭头单独掉到最后一行多出一行，野外道具卡的标题在 320 宽还撑出摘要右缘 18px，现在标题放不下时在自己的格子里折行。',
      '「定位图待补」小标靠左：收集清单的行里它原来会被拉成整行（390 宽「克罗伯斯 · 帐篷」一整条虚线框），现在按内容宽靠左；章节页的同类行同理。',
      '收集清单的侧栏摘要加了「野外道具」一行后成了 8 行，1366×768 这类矮窗口里粘住时「重置全部进度」被顶出可视区；现在 ≥ 640 宽时行高 40 → 36、行距 6 → 4，整卡回到 7 行时的高度（手机的触控行高不变）。',
      '魔石来源页头计数后面的口径说明（按下面逐章表枚举，不含 2 处采集点）改成小一号的弱化文字，三个数字先读到；窄屏放不下时整段掉到下一行。',
      '无障碍：野外道具的读屏名称、弹层图注与勾选格提示都补上「需要飞空艇」（行里的金色小标在勾选格外面，读屏原来只读得到格子自己的文字）；弹层里多一句说明——闪光拾取点怎么捡、每个只能拾取一次，需要飞空艇的再多一句。',
      '自检：第二十六轮那项加严（1280 / 1440 / 390 的直达落点 = 顶栏 + 16 + 页签条，176 / 272；1440 页头标签限宽 940 且字体就绪前后都是 5 + 2；1280×768 摘要完整可见；390 / 320 两种折叠摘要两行、标题不撑出；390 下定位图待补小标靠左；读屏文字里 12 个「需要飞空艇」），仍是 42 项。'
    ] },
    { date: '2026-12-31', title: '第二十七轮：宝箱 5 处走法补齐、十二武具之间怎么进、魔石页头计数口径', items: [
      '宝箱里原标「走法待补」的 5 个补齐：格兰谢尔特城的魔雾高级恢复药×2 / 欺诈之衣 / 魔雾高级以太在 1 楼最西端的宝物库（从有大楼梯的大厅往西侧通道走、有士兵守着的门里），要再访王都、城堡复兴后（第 4 章起）才进得去，不算可错过；米特拉镇的帐篷在旅店里——绕到旅店背面从不起眼的小门进员工区，就在店主左手边；纳夏特镇的烟雾弹×2 在上段木栈台宿屋背后屋檐遮住的窄道里、靠岩壁那头。宝箱说明里的「走法待补」图例随之去掉，现在 219 个宝箱个个有走法。',
      '「隐藏宝箱」说清楚了：游戏里没有单独一类的隐藏宝箱——藏在隐藏通路、看不见的通道与谜题后面的宝箱都是这 219 个里的，走法逐条写着；正式叫「隐藏宝藏」的是飞空艇雷达才能扫到的 13 件（不是宝箱、不会错过）。通关页雷达表前加了一句说明，搜「隐藏宝箱」两种都能找到。',
      '十二武具之间怎么进、有什么前置：在风之大陆迪尔纳特西北的小岛上，第 5 章拿到飞空艇后才能去；每个试炼要先持有对应的古老武具（不必装在出战角色身上），先打 Lv50 试炼拿原版、再打 Lv75 试炼拿「改」——Lv75 要先过 Lv50，并且武器试炼要求能装备该类武器的任意角色 Lv70 以上、防具与饰品试炼要求雷恩 Lv70 以上。12 位守护者 ↔ 所需古老武具 ↔ 两档报酬的对照表在 research/15 §三（通关页的十二武具说明补了入口与前置这一条）。',
      '魔石来源页头的三类计数改成按下面的逐章表来数：碎片 27 · 魔石 31 · 结晶 26（不含 2 处采集点）——原来写的 27 / 30 / 29 和表里的条目对不上；ffresonance.wiki 日文版与 game8.jp 则各写 26 个（把采集点、商船、竞技场首通与幻兽试炼都算进「刚好够 26 具幻兵各用 1 个」），三种数的差异记在 research/07 §三。',
      '考据（不进页面）：IndieTome 地图点位里两张对不上的地图核清了——2014 是格兰谢尔特城的序章版本（9 个宝箱，序章期间开不了，不收），2110 是帝都佐尔达多（恢复之泉×2 那个）。33 个没有定位截图的宝箱再查也没有来源，仍标「定位图待补」。'
    ] },
    { date: '2026-12-31', title: '第二十六轮：世界地图野外道具 94 个（闪光拾取点全清单）', items: [
      '新增「野外道具」：世界地图上闪光点里的 94 件道具按「章 → 地区」逐个列出（9 个地区：格兰谢尔特 11、格兰珀特 7、克罗伯斯 4、迪尔纳特 8、奥尔德里昂 13、佐尔达多 14、密西迪亚 9、格罗诺亚 14、法尔姆 14），每个一行：编号格子勾选 + 内容物 × 数量 + 定位截图；收集清单加第 8 个页签（单独计进度，不进总进度），第 1–7 章的章节页各加一张「野外道具」卡（默认折起来，展开逐个看）。',
      '每个只能拾取一次、全部不会错过；其中 12 个标「需要飞空艇」（第 5 章拿到飞空艇后才到得了：奥尔德里昂 3、佐尔达多 2、格兰谢尔特 2、密西迪亚 3、格兰珀特 1、格罗诺亚 1）。',
      '定位图 93 张：game8.jp「フィールドのアイテムの場所一覧」的逐张世界地图游戏截图（日文界面，1920×1080，原图约 13 MB，压缩版 640×360 / 320×180 共 186 个文件），点开放大能直接看到发光点的位置；只有克罗伯斯的帐篷×1 没有截图，标「定位图待补」。',
      '收集清单的页签条因此变成 8 个：改成 ≥ 640 宽一律 4 列格子的两排（4 + 4，1280 与 1440 都是约 104px 高），手机 2 列 4 排，排数不随网页字体加载变化。资料见 research/26-世界地图野外道具.md；内容物与数量用 ffresonance.wiki「收集道具」核对（只核事实），地区归属另与 NiaMeowDB 核对；风遁卷轴·贰×2 两家记法不同，按截图所在的格罗诺亚收。',
      '自检加一项「第二十六轮 · 野外道具」（94 行 / 93 图 / 1 个待补 / 12 个需要飞空艇、8 个页签四列两排、勾选单独计且刷新后仍在、章节页折叠卡、390 不横滚），交互测试 41 → 42 项。'
    ] },
    { date: '2026-12-31', title: '第二十五轮：怪物图鉴配图审查 + 修正（美化助手）', items: [
      '怪物图鉴列表的 40px 小图修好了：上一版它们全部贴到名称格左上角、压到上一行（样式漏了一个基类，图片相对格子外定位了）；现在落在自己的格子里，图标顶边与名字第一行对齐。小图不要占位框的描边 / 角标 / 底色 / 阴影，截图小方图的圆角用站内统一的圆角。',
      '「图待补」小标：站内标签字号 12px、高 20px 与名字第一行同高、左缘与小图对齐；仍是虚线弱化色，不是按钮，键盘 Tab 也不会停在上面。',
      '详情里的配图并进标题行：图在名字左边，名字块占剩下的宽度，署名 / 「图待补」说明作名字块的第三行——战斗截图 / 图标 / 图待补三种形态结构相同，切换变体不跳版，标题行矮了约 70px。手机上截图整宽放在名字上方，128px 图标在 390 宽仍与名字并排、320 宽整块换行；标题行与下面的数值块左缘对齐。',
      '128px 的图标不进弹层：源图只有 128，再放大会糊；弹层只给 640×360 的战斗截图。',
      '无障碍名称：怪物图鉴的战斗截图统一说「战斗截图：<怪物名>」（缩略图、弹层里的图、对话框与舞台的标签），石板 / 宝箱的缩略图统一成「X 的定位图缩略图」。',
      '自检：第二十四轮那一项加严（每行的小图落在 40px 格子里、小标对齐、详情里的图是标题行第一项、无障碍名称、390 / 320 的排布），仍是 41 项。'
    ] },
    { date: '2026-12-31', title: '第二十四轮：怪物图鉴配图（413 种里 378 种有图、35 种标「图待补」）', items: [
      '怪物图鉴每行加了 40px 小图、展开详情里有大图：普通敌人用游戏内敌人图标（128×128 透明底），没有图标的首领用战斗截图（16:9，点开走定位图弹层可缩放看原图），已有首领头图的 16 种直接复用；同一只怪的不同变体、多个形态共用一张。共 332 张图标 + 30 张新战斗截图 + 16 种复用首领头图 = 378 种有图，35 种标「图待补」小标（没找到图的：部分普通敌人与首领、十二武具守护者的随从 / 翼 / 果实等）。',
      '页头加「有图 / 图待补」计数，数据与来源里说明图片口径；自检加一项「怪物图鉴配图」（每行要么有图要么图待补，没有第三种状态），交互测试 40 → 41 项。'
    ] },
    { date: '2026-12-31', title: '第二十三轮：页面文案里的内部来源名清理（宝箱 / 石板 / 魔石 / 通关页 / 首领别名）', items: [
      '玩家看得到的走法与说明不再夹带 wiki、game8、IndieTome、游民这类来源名：宝箱 5 条「具体位置待补」的说明（格兰谢尔特城 3 个、米特拉镇、纳夏特镇）、石板碎片 29 条位置描述、魔石来源 13 条走法与 2 条规则、通关页的 3 处说明、首领别名 5 处与第 4 章一步的备注都改成玩家话；这些考据留在仓库 research 文件的来源列 / 备注里，页面上只有署名处（截图的「截图：××」、页脚资料来源）还写来源。',
      '自检加严：「可见文案」一项连同来源名一起查（收集清单 / 通关 / 八张章节页的正文、title / aria-label / alt，署名处除外）。'
    ] },
    { date: '2026-12-31', title: '第二十二轮：宝箱清单页面审查 + 优化（美化助手）', items: [
      '章节页「宝箱」卡：改成和石板碎片卡一样的单列，每行「编号 + 内容物与走法 + 右侧缩略图」，说明整行可读（之前分成两栏，每栏不到 300px，说明被挤成十来个字一行，地区标题还会和它的地点分到两栏）；高度只多一成左右。',
      '宝箱标记一眼分得开：「可错过」红色实线（这一行的编号格子也是红色）、「一次性区域」金色实线、「走法待补」灰色虚线——之前「一次性区域」和「走法待补」长得一模一样。卡末与收集清单的说明里补了「走法待补」的意思。',
      '没截图的 33 个宝箱：不再用青色角标 + 虚线框的占位框（一排看起来像加载失败），改成一枚不可点的小标「定位图待补」；整个地点都没有截图的（忘却之宫 25 个、第 2 章开头海滩 2 个等）只在地点下写一句「没有定位截图，按走法找」，行里不再重复挂，收集清单展开第 1 章时短了约两千像素。',
      '忘却之宫的折叠：摘要写成「忘却之宫 · 25 个宝箱 · 展开逐个看」并带上地点说明（按累计交出的石板碎片数开箱），不点开也知道里面是什么。',
      '收集清单的页签条：7 个页签之前靠自然换行，1440 以上的宽屏在网页字体加载后从一排变两排、整个面板往下跳 54px；现在栏宽到顶时收窄页签内边距排成一排，1280–1423 用 4 列格子的两排（4 + 3，不再出现孤零零的一个），手机 2 列格子时最后一个占满一行，排数不再随字体变化。',
      '定位图弹层的工具栏：320 宽的手机上「还原 / 原图」换到第二排，关闭按钮完整留在第一排最右（之前被弹层边缘切掉一半，没法点）。',
      '自检：第二十一轮的宝箱一项补上以上几点（单列、标记类名、占位小标不是按钮、忘却之宫摘要与整地点无图、1280 页签四列两排、1440 一排、320 弹层工具栏两排且关闭按钮在弹层内）。'
    ] },
    { date: '2026-12-31', title: '第二十一轮：宝箱位置全清单（219 个，逐个走法 + 定位图）', items: [
      '新增「宝箱」：全游戏 51 处地点 219 个宝箱逐个列出内容物、数量与位置走法，可错过的 7 个标出来（燃烧中的格兰谢尔特城 2 个、奥尔德里昂旧市区 3 个、第 2 章开头海滩 2 个）；八张章节页各加一张「宝箱」卡，收集清单加「宝箱」页签（逐个勾选，单独计进度，不进总进度）。',
      '宝箱定位图 186 张：game8.jp 各区域页的逐宝箱游戏截图（日文界面，1920×1080，原图约 19 MB，压缩版 640×360 / 320×180 共 372 个文件），点开可放大、缩放、看原图；没截图的 33 个只写走法（其中 5 个走法待补）。',
      '通关与奖杯页的「可错过要素」：宝箱由 5 个更正为 7 个（补上第 2 章开头海滩的 2 个）。资料见 research/25-宝箱位置.md；来源 game8.jp 区域页的标注地图与攻略、IndieTome 地图点位数据、ffresonance.wiki 宝箱清单（只核事实）。'
    ] },
    { date: '2026-12-28', title: '第十八轮：发布到 GitHub Pages（线上地址 smy-101.github.io/ff-resonance）', items: [
      '站点开始公开发布：https://smy-101.github.io/ff-resonance/ （仓库 smy-101/ff-resonance，推送到 main 后由 GitHub Actions 自动重新生成并发布；页面内容与外观不变）。',
      '新增 404 页「页面不存在」：走同一套页面壳，带「回首页」「搜索资料」和几个常去入口；不进导航、不进搜索、不进更新记录。丢错的地址会先跳到它自己的地址再显示，样式与链接不会断。',
      '自检更严：每页的失败网络请求、非 2xx / 3xx 响应、落到站点目录之外的请求都判失败；可以对着发布目录或线上地址跑（node tools/check/run.js --root _site / --url https://smy-101.github.io/ff-resonance/），确认发布产物自包含。',
      '图片来源的说明改口径：站点公开上线后截图按原样公开——公开站含各攻略站截图，版权归原作者所有，如有侵权请联系删除（联系方式：仓库 Issues https://github.com/smy-101/ff-resonance/issues）；逐张的来源站 / 来源页署名照旧保留。'
    ] },
    { date: '2026-12-28', title: '第十七轮：站点改为由脚本生成页面（结构整理，页面内容与外观不变）', items: [
      '根目录 27 个页面改由脚本统一生成（导航、标题、页脚来源、样式与脚本引用），正文搬到各自独立的正文文件里再合并成整页；页面内容、外观、交互、锚点与本机进度键都没有变（逐页核对：除少掉 6 段旧的内部标记注释外，生成的 27 页与改前逐字节一致）。',
      '新增一键命令：npm run build（重建数据 + 页面）、npm run check（数据自检 + 页面与生成结果是否一致 + 全站自检）。仍然不装任何 npm 包、不需要 npm install，双击 index.html 照旧可用。',
      '以后改正文或页面外壳都改到对应的源文件再重新生成，不再手改整页；全站自检另外核对「每页都有正文文件、产物页面里没有旧标记」。'
    ] },
    { date: '2026-12-28', title: '第十六轮：收集点页面审查 + 优化（美化助手）', items: [
      '收集清单 · 石板碎片：每片碎片一行 = 编号格子 + 位置说明 + 定位截图，勾选格就是这片碎片的编号，不用再对着两处数字找；地点之间改成一条细线加留白，地点名后面直接显示进度（如 0 / 3）；定位截图在宽屏靠右放大成 16:9（168–224px），手机上落到说明下方整宽，说明不再被挤成十来个字一行；勾选格手机 44px、桌面 40px，更好点。',
      '章节页「石板碎片」卡：改成单列，每片「编号 + 说明 + 右侧缩略图」一行，说明用 14px 正文；不再出现两栏长短不齐、说明被缩成一行十几个字的情况。手机上说明整宽、缩略图落在说明下方，卡末注明截图来源（game8.jp，日文界面）。',
      '魔石来源走法：标签列定宽（以最宽的「竞技场首胜」为准），39 条来源行左缘对齐；走法说明改为 14px，与来源行留出间距，层次更清楚；手机上标签另起一行、说明整宽。',
      '密西迪亚雷达 13 处隐藏宝藏：序号列定宽居中、宝藏名不折行；手机上表格在框内左右滑动，并显示「左右滑动查看完整表格」，不再悄悄截掉雷达列。',
      '定位图弹层：工具栏固定在上，图和说明在下；窗口较矮时图让出高度（图在舞台里居中留边）、说明区自己滚动，弹层不再超出屏幕，横屏矮窗口时说明放到图右侧；拖动范围按图的实际边界计算，留边时拖到四边也不会露出空白；按钮放大到桌面 40px / 手机 44px，− ＋ × 换成与全站一致的线稿图标，新增「原图」链接（新窗口打开 1920×1080 原图）；百分比数字改用正常字重，不再被切掉笔画；操作提示按鼠标 / 触屏分别显示；关闭后焦点回到刚才点开的缩略图。',
      '可见文案整理：石板碎片的提示、魔石的补录说明和两条走法说明里不再出现内部资料编号，改成玩家能直接读懂的说法（「本站原先未统计 / 本站原先统计」）；来源名与数量（三家交叉核对、10 条 / 18 条）等事实不变。',
      '自检：更新「石板碎片逐片位置」（手机单列对齐、缩略图落说明下方；桌面每片一行、16:9 缩略图、编号与说明字号），新增「定位图弹层可用性」（按钮尺寸、鼠标 / 触屏提示、原图链接、还原按钮状态、焦点回归、矮窗口不超出视口、拖动仍限制在图边、手机 44px 格子、魔石走法左缘对齐、雷达表横滚提示）与「可见文案不带内部资料编号」两组回归；全部通过。'
    ] },
    { date: '2026-12-28', title: '第十五轮：石板定位图弹层可缩放（按钮 / 滚轮 / 双击 / 双指 / 拖动 / 键盘）+ 原图清晰度', items: [
      '位置图放大弹层支持缩放：工具栏「− / 百分比 / ＋ / 还原」按钮；滚轮以鼠标位置为锚点缩放（1×–4×）；双击在适应（1×）与 2× 间切换；触屏双指捏合；放大后可鼠标 / 单指拖动平移并 clamp 在图片边界内（未放大不拦截拖动）；键盘 + / - / 0，放大后方向键平移，Esc 仍关闭并在关闭时重置缩放与平移；打开时锁背景滚动（html.shot-lb-open overflow:hidden，舞台 touch-action:none），点遮罩 / × 关闭，拖动后不会误关。',
      '清晰度：打开弹层先显示 640 变体，随即按需加载 images/external/game8/slate-<key>.webp 原图（1920×1080 或 1000×562，100–200 KB/张）替换；缩略图仍只加载 320×180 懒加载，不增加页面初始负担。',
      '图注 / 走法 / 来源 / 提示保留（提示改为「滚轮 / 双击 / 双指捏合缩放 · 放大后拖动平移 · 点图外或按 Esc 关闭」），移动端 390 宽弹层 366px 不溢出；自检新增第十五轮缩放回归并更新原第十四轮回调（先 640 再原图）。'
    ] },
    { date: '2026-12-28', title: '第十四轮：石板碎片 99 张定位图（game8.jp）+ 魔石来源 39 组逐条走法 + 雷达 13 处隐藏宝藏', items: [
      '石板碎片 99 个逐片位置配图：game8.jp 822512 的 99 张游戏截图（日文界面，66 张 1920×1080 + 33 张 1000×562，原图约 8.9 MB，压缩版 640×360 / 320×180 共 198 个文件约 4.5 MB）收进 images/external/game8/slate-<key>.webp 与图位 slate-shot-<key>；逐个按描述内容与 research/23 的编号配对（配对表见 research/24 §一，tools/image-match.json 的 slateShots 可重抓）。checklist.html#tab-slate 与 8 张章节页收集卡里每片旁加 16:9 缩略图（loading=lazy，只取 320 变体，不拖首屏），点开 <dialog> 放大到 640 + 图注 / 走法 / 「截图：game8.jp（日文界面）」。游民星空同批截图（英文界面）与 game8 同位置，未重复收录。',
      '魔石来源：checklist.html#tab-magicite 的 39 组 / 86 条来源逐条补走法说明（research/24 §二，build-data 生成 magicite.js 的 items[].note）：宝箱写出具体箱子与数量（如忘却之宫 9/24/40/64 个碎片对应箱）；支线写清任务；BOSS / 击倒报酬写洞窟、等级与洞窟之主对应；竞技场写战斗场次；采集点 / 竞技场 / 商船 / 跳绳 / 雷达等补录（game8 另列 10 条原表未计来源，18 条事件赠礼 game8 未单列，逐条对账在 research/24 §二；不改原表 86 条合计口径）。',
      '密西迪亚雷达 13 处隐藏宝藏：endgame.html 新增 #radar 小节，逐处列出序号、宝藏、扫描地点（区域 + 地标 + 方向）、所需雷达档位（魔导天线 ①–⑤ / 共鸣石 ⑥–⑨ / 高输出发电机 ⑩–⑬）与找法（research/24 §三，wiki 表 + game8 核对）；game8 的 13 处地图是一张带大幅徽标的 2880×2880 世界地图，按「不搬带大水印的图」未收，页面上只有文字表。',
      '来源：资料库与页脚新增 ffresonance.wiki 魔石位置 / 密西迪亚雷达两篇（只取事实）；来源清单、更新记录、页面描述同步。'
    ] },
    { date: '2026-12-28', title: '第十三轮：石板碎片 99 个逐片位置（research/23）+ 坚钢石 8 处逐条 + 魔石采集点位置', items: [
      '补上 99 个石板碎片的逐片位置文字（此前只有按地点计数）：新增 research/23-收集点位置.md（游民星空 8 页、巴哈姆特哈啦板编号 1–99、game8.jp 全 99 个，三家交叉核对；IndieTome / ffresonance.wiki 只核对地点与个数），tools/build-data.js 读取表格生成 slate.js 的 places[].notes，key（slate-<章>-<地点序>-<片序>）与 48 处地点顺序不变。',
      'checklist.html#tab-slate：每个地点行下方新增逐片编号位置说明（可直接读，触屏可用；格子 title / 读屏文字同步带上位置）；章节页「收集与支线触发点 → 石板碎片」卡改为按地区列出各地点的逐片位置。',
      '来源冲突已在 research/23 逐条标注（纳夏特镇 / 造船厂 / 水都 / 密西迪亚塔等编号顺序，塞壬之塔 1F 左右，剑之洞窟、风之神殿第 2 片，魔道都市第 3 片店铺名，魔道图书馆第 2 片方向，兵器工厂机关，地牢牢房，漂浮大陆第 2 片地标，紫安镇 / 龙之颚章节归属）；未采集带水印平面图。',
      '顺手：坚钢石 8 处由 5 组拆成 8 条逐条列出（research/10 一行拆开，数量仍 8 处，已与 game8.jp 8 处核对）；魔石两处野外采集点补具体位置（紫安镇西北海岸 / 迪尔马基亚西边半岛西端，不计入合计）；古老武具 12 件走法补细节（魔棒空屋拿钥匙、雷达两件与三档雷达素材来源，research/15）；资料库来源清单与页脚补游民星空石板系列、巴哈姆特哈啦板、game8.jp 石板 / 魔石 / 坚钢石 / 古びた装備 / 隠された宝页，更新日期 2026-12-28。'
    ] },
    { date: '2026-12-21', title: '第十二轮：全站难度切换（轻松 / 普通 / 专家）+ 怪物图鉴补录（research/22 + data/derived/bestiary-fill.json）', items: [
      '顶栏新增「难度」切换（默认普通，记在本机 localStorage），页面顶部提示条显示当前的我方受伤 / 输出 / MRP 倍率；切换后怪物图鉴（列表 + 详情）、首领弱点表、首领卡、幻兽 / 终盘 / 洞窟之主 / 竞技场首领表里的 HP / 破防槽 / 速度按倍率换算并四舍五入，非普通难度标「换算值」，不改招式 / 掉落 / 相性 / 地点（经验 / 金币不变）。',
      '难度倍率校验：bestiary-fill.json 的 diff 字段 30 页 / 59 个等级的逐难度原值逐一比对，HP 57/57、破防槽 59/59、速度 48/48 全部落在 ±1 取整误差内（tools/build-db.js 自检）。',
      '怪物图鉴补录 bestiary-fill.json（119 页可用）：缺地点 54 种 → 6 种（图鉴补 198 条记录 + research/07 补希瓦；剩 6 种图鉴无同名条目保持待补）；无掉落 54 种 → 0（图鉴写明没有可掉落 / 可偷窃的道具）；首领 MRP 补 65 种 / 95 条；首领经验为 0 的 50 种全部是本来就不给（十二武具含部件 20 / 竞技场 15 / 剧情战事件用 3 / 剧情战增援 12）；两源不一致 2 条（萨菲罗斯 Lv45 破防槽、努奇 掉落），详情并列显示并标来源（配置值 / 图鉴补录 / 攻略补录）。',
      '资料库 #db 新增「难度倍率」表与「图鉴补录」结果，术语表与 README 同步。'
    ] },
    { date: '2026-12-21', title: '第九轮：research/18 重生成（截断补全）、19 的五维利亚斯再战与 06 对齐', items: [
      '幻兵页 MR 表按重新生成的 research/18 重建：5 处原文截断已补全（巴兹 MR7 魔法剑二刀流、弗利奥尼尔 MR5 扫荡攻击、香托托 MR9 连续咏唱、光之战士 MR9 咬紧牙关、雅·修特拉 MR9 魔法乱击），「原文截断，待补」标注去掉；MR4 行按表头记 AP+8（195 ×24、275 ×2）；MR9 一律是带 AP 的能力（20 ×2、30 ×4、35 ×1、40 ×9、50 ×9、60 ×1），26 具 × 9 级共 234 行。',
      '首领打法要点：research/19 第 7 章「五维利亚斯再战」一行改为与 06 一致（天风 Lv46 弱冰 → 劫火 Lv47 弱水 → 水华 Lv48 弱雷 → 王土 Lv49 弱风 → 常暗 Lv50 弱光），要点仍挂第 7 章 5 只，无新增。'
    ] },
    { date: '2026-12-21', title: '第八轮：对话选项、MR 表、首领打法要点、洞窟之主 15、装备全表改用 05、商店页（research/17–20 + 05 / 07 / 09 / 04）', items: [
      '新增「对话选项」页：8 处剧情三选一（选项原文 + 加成，每处可勾选「已选哪项」，存在本机）、3 处剧透选项（折叠）、8 条角色支线奖励（可勾选已做）；角色页新增「永久加成合计」表，按勾选实时算 7 项能力值的合计。',
      '幻兵页每具的展开区加 MR1–9 表（MRP 门槛 + 能力 / AP / 能力值加成 / MR9 大师能力，链到 MR 与 AP 要点）；新增「精通等级」排序（MR1–9 任选，按该级所需的 MRP 排）；26 具 × 9 级（MR4 门槛 195 ×24 / 275 ×2，MR4 均为 AP+8）。',
      '首领卡新增「打法要点」区块（research/19 的 51 篇，按名字对上 60 个首领；合并条目与再战按文中的写法分组显示），章节页的首领卡同样显示；首领页顶部放难度倍率说明；竞技场超上级 5 场、幻兽试炼 6 场、终盘 BOSS 8 场各链到对应要点。',
      '首领页新增「洞窟之主 15 个」分组：洞窟名、地区（章）、等级、HP、破防槽、弱点、危险行动、给的魔石、要点；收集清单新增「洞窟之主 15」勾选（对应奖杯魔石猎人 / 以弱制强 / 屠猎者），成就页签在这三个奖杯旁显示进度。',
      '装备全表改用 IndieTome 05.items.json 重建：每件显示部位与类型、全部能力值（物攻 / 魔攻 / 物防 / 魔防 / 速度 / HP / MP / 神圣力）、买卖价（454 件全有）、附带能力、获得途径（出售商店 217 / 掉落 75 / 地图 117，来源待补 90 标出）；新增「道具」页签：消耗品 51、贵重品 37、武具 19。',
      '新增「商店」页：105 个商店按地区 → 城镇列出库存 701 行（售价、限购 128 行、条件 45 行），可搜「哪里能买 X」，道具名链到装备 / 道具页签与掉落 / 偷窃反查；飞空艇上的 13 家按章节列出。',
      '收集清单的石板页签加「忘却之宫 25 个宝箱」表（碎片数 → 房间 → 道具），按当前石板进度高亮已开与下一个宝箱；术语表繁中列填入官方已确认的 7 项，并加角色 / 幻兵 / 幻兽的繁中实体名（names.json zh-TW）。'
    ] },
    { date: '2026-12-21', title: '第七轮：地图表待定项落实、塔耳塔罗斯龙归第 7 章', items: [
      'tools/map-chapters.json：塔耳塔罗斯龙之洞窟归第 7 章（法尔姆，龙之颚东侧；research/07 的魔石来源同步改到第 7 章并加注）、漩涡洞窟归第 1 章（页面上注「第 5 章起才能驾飞空艇进入」）、十二武具之间归第 2 章的岛、炎风洞窟归第 4 章的岛（佐尔达多火山）；グラース雪山查不到简中名与所属，照原文显示并标待核。',
      '章节推断的两条口径写进地图表与资料库页：竞技场按「第 4 章开放」归第 4 章；十二武具守护者不按类别推断章节。'
    ] },
    { date: '2026-12-21', title: '第六轮：能力说明补全、「地点待关联」敌人的章节推断', items: [
      '能力索引的说明补全：补入 data/derived 的中文说明（被动 179 / 大师能力 27 / 指令 78；日文原文来自 game8.jp，中文自译，说明下方可展开「日文原文」）与 16 条按日文名的规则（属性提升 / 属性耐性 / 状态免疫）；说明优先级改为 站内已有 > data/derived > 规则 > 按参数 > 待补。待补从 309 条降到 1 条（医者本心）。',
      '怪物图鉴：「地点待关联」的 205 条记录（96 种）没有地点记录，按地图名推断章节走不通；改用三层证据——同名其他记录的地区、首领弱点表的章节与地点、竞技场名单（research/14）——推断出章节的标「章节按…推断」，其余保留「待关联」；另建可手改的「地图名 → 章节」表（tools/map-chapters.json），供有地点但没有地区的记录使用。',
      '资料库页口径同步 research/16：locations 类型实际 4 类、Lanzelt 归第 1 章、种族为暂定译名。'
    ] },
    { date: '2026-12-21', title: '第五轮：怪物图鉴、装备全表、能力索引（IndieTome 结构化数据，research/16）', items: [
      '新增「怪物图鉴」页：596 条敌人记录按名称合并为 413 种，同名变体按等级 / HP / 地区展开；列表列等级、HP、破防槽、种族、地区→章节、弱点、是否首领；筛选地区（含待关联）、种族、弱点 8 属性、首领 / 普通、技能名，中 / 英 / 日名与道具名搜索；详情有 8 格属性相性、17 项状态耐性、特性原文、经验 / 金币、掉落与偷窃（配置原值率）、出现地点与类型、技能列表（链到能力索引）；掉落 / 偷窃反查；与首领弱点表并排对照，差异标「两源不一致」。',
      '新增「能力索引」页：1,652 条技能记录，玩家可用 689 条（主动 351 / 被动 217 / 指令 78 / 大师 27 / 极限技 16；按 research/16 口径为 557 条，接近 ffresonance.wiki 的 561 项），列 MP、AP、破防值、倍率、段数、暴击、命中；说明优先用 research/02 / 07 / 09 / 10 已有的文字，没有的按参数生成一句，被动没有文字的标「效果说明待补」；敌方技能 613 条、道具效果 65 条、未归类 283 条放在默认折叠的视图里。',
      '装备页新增「全部装备」页签：IndieTome 物品清单里的 454 件装备（武器 250 / 防具 108 / 饰品 96）按中文名并入站内装备（最强装备 / 十二武具 / 艾琳武器 / 饰品 78 / 道具表），共 456 件；351 件有配置值（武器 243 / 防具 108），147 件有买卖价，294 件有英文名；部位 / 类型按物品 ID 与配置名后缀推断，只有站内独有的「深红烈焰皮甲」标类型待核；可按部位筛选、任一数值列排序、中 / 日 / 英名搜索。',
      '三个大数据文件只在对应页面加载（site.js 的 pages[].scripts），全站搜索另用一份轻量索引；资料库页新增「数据来源与口径」和自检 / 交叉校验结果：首领弱点表 120 条全部对上图鉴，没有一条完全对不上；20 首领相性 159 行对上 157 行，10 行与配置不一致（多为漏写次要弱点 / 耐性）。',
      '导航「BOSS 与怪物」改名「首领弱点表」，新增「怪物图鉴」「能力索引」；术语表加配置值 / 配置原值 / 变体 / 种族 / 两源不一致。'
    ] },
    { date: '2026-12-20', title: '第四轮：谜题、竞技场、偷窃、刷资源、终盘与状态异常（research/13–15）', items: [
      '新增「迷宫谜题与祠堂」页：9 个谜题（7 座迷宫 + 卡邦库尔 / 泰坦两只幻兽的谜语）的地点 / 解法 / 报酬总表，每个可展开看步骤；水晶塔隐形道路 8 步可勾选清单与 4 条死路；至圣殿 6 块石碑的谜语与打法；光之祠堂问答只做说明（没有错误答案，部分答案只改最后一句台词）。章节页的「进入前提醒」自动带出该章谜题。',
      '新增「竞技场」页：4 个位阶 20 场战斗表（推荐等级 / 初次通关报酬 / 敌人）、道具交换处与装备柜台做成可勾选的购物清单、群战与单挑两种队伍的要点、超上级报酬效果。',
      '新增「偷窃」页：吉坦的偷窃 / 抢夺 / 辨别 / 珍宝猎人、盗贼护臂、偷魔石、只能偷到的装备（饰品 / 武器 / 防具，可搜索，带对象与地点）、BOSS 偷窃表、梵的偷金币。',
      '新增「刷资源」页：结算奖励三条规则与专家难度 MRP ×1.5、各章最佳地点、金属系 / 金币龟系 / 仙人掌系打法、高出现率区域、加速手段、第 1 章购物清单、MR1–9 的 MRP 与 AP。',
      '战斗系统页新增「能力值」节：7 项能力值、5 项战斗数值、8 位英雄 Lv1 → Lv99 全表、物理型 / 魔法型；新增「状态异常速查」表（效果 / 治疗 / 预防 / 谁会施加），首领卡加「会施加的异常」标签。',
      '通关与奖杯页新增：通关数据与没有 New Game+、终盘 BOSS 8 场（等级 / HP / 地点，首领页对应条目同步补 HP）、古老武具 12 处位置（装备页十二武具节加「古老武具在哪」列）、商船 5 件、最后三个石板碎片宝箱、洞窟之主 15 个概述。',
      '只能偷到的装备按 research/14 的列表：41 行来源（饰品 9 + 武器 21 行 + 防具 11）去重后 40 件，符文射手有恐鹤（林间道路）、迷失搜寻者（龙之颚）两处来源；2026-12-21 补上漏掉的符文鳞甲（飞龙）。'
    ] },
    { date: '2026-12-20', title: '第三轮：幻兵图鉴、配装、支线、奖杯（research/09–12）', items: [
      '幻兵图鉴 26 具完整表：原作、职能、初始属性、共鸣与效果、获取、觉醒 1–3 全表、大师能力 AP（90–130）；卡片可展开觉醒，新增按初始属性 / 职能 / 获取方式筛选与按职能 / 属性 / AP 排序；新增六职能定义与分布、初始属性分布、各职能推荐、每位英雄推荐幻兵、MR 与 AP 要点、觉醒推荐。',
      '2026-12-20 核对：research/09 §二总表按各幻兵页面的「基础」能力表修正了光之战士（雷 土 光）、吉坦（水）、香托托（雷 水）的初始属性，分布表与总表现在逐项一致；初始属性只算能力、不含共鸣，卡片上的「共鸣属性」单独标出。',
      '角色页补上武器 · 攻击类型、自身属性、极限技 Lv1 / Lv2（属性、习得、破防值、效果）、推荐幻兵（破防值）、最强武器与角色支线；装备页从示例变成正式数据页：最强武器与防具、十二武具 12 件、艾琳打造的 8 把武器、坚钢石 8 处、可按用途搜索的 78 件饰品、极限技全表、能力表。',
      '新增「支线任务」页：33 个支线按章节分组，可按章节 / 关键词筛选、勾选完成（与收集清单共用本机存储，单独计）；新增「通关与奖杯」页：40 个奖杯的条件与参考、白金路线、可错过要素（没有）、三次无法回头、6 个需特殊回去方法的地点、掉落补救、通关后。',
      '收集清单的成就从待补变正式：40 项可勾选（章节奖杯名称含剧透默认折叠），总进度改为 174 项（石板 99 + 幻兵 26 + 幻兽 9 + 成就 40）；首页进度卡同步。',
      '职能译名已确认：攻击者 / 治疗者 / 防御者 / 破坏者 / 支援者 / 阻碍者（原「强化者」改「支援者」），媒体译法只作别名，全站去掉职能待核。'
    ] },
    { date: '2026-12-20', title: '第二轮：目标时间线、官方图', items: [
      '8 章的目标时间线按游戏原文填满（research/08，共 161 步，第 1 章核对过顺序），同一条目标连续多步的按 k/N 展开；首领卡按目标原文自动关联，石板碎片与魔石按地点自动带出提示。',
      '官方公开素材入库：首页主视觉与标志、八章缩略图、战斗系统页、幻兵页、BOSS 页、角色页立绘；图片改为按图位清单的文件名自动匹配，见 images/own/README.md。',
      '首领译名统一为首领弱点表的简中名；魔石表里巴哈姆特的归属加了说明；按官方简中截图确认了「全面破防」「治疗者」「装备 & 能力」与「某某的招式」的用法。'
    ] },
    { date: '2026-12-20', title: '第一轮：建站', items: [
      '17 个页面上线：首页、8 章流程、战斗系统、幻兵图鉴、幻兽、角色、收集清单、BOSS 与怪物、装备与能力、资料库。',
      '首领弱点表入库：主线 8 章 + 幻兽试炼 / 竞技场 / 终盘 BOSS / 十二武具守护者 / 洞窟之主 / 原野稀有 / 支线 / 瓮，各章页顶部都有本章弱点表。',
      '9 只幻兽、石板碎片 48 处地点、逐章魔石来源入库；收集清单的石板部分改为按「地区 · 地点（个数）」分组勾选。',
      '第 2–8 章当时只有路线摘要、首领与本章收集。'
    ] }
  ];

  /* 待采集清单（research/04 §六 + 站内缺口） */
  F.pending = [
    { t: '各章 BOSS 弱点表', s: 'done', d: 'research/06 已入库：126 条首领数据。' },
    { t: '9 只幻兽', s: 'done', d: 'research/07 已入库。' },
    { t: '8 章目标时间线', s: 'done', d: 'research/08 已入库：161 步游戏原文目标。' },
    { t: '幻兵 26 具完整表（共鸣 / 觉醒 / 大师能力 AP）', s: 'done', d: 'research/09 已入库；初始属性分布与总表已核对一致。' },
    { t: '极限技、最强武器防具、十二武具、艾琳武器、坚钢石 8 处、推荐饰品', s: 'done', d: 'research/10 已入库。' },
    { t: '支线 33 个', s: 'done', d: 'research/11 已入库，见支线任务页。' },
    { t: '成就清单（40 个奖杯）与通关内容', s: 'done', d: 'research/12 已入库，见收集清单的成就页签与通关与奖杯页。' },
    { t: '99 个石板碎片的具体位置与定位图', s: 'done', d: 'research/23：48 处 99 条逐片位置；research/24：99 张 game8.jp 截图（日文界面），清单与章节页逐片显示、点开放大。' },
    { t: '魔石来源逐条走法', s: 'done', d: 'research/24 §二：39 组 / 86 条逐条说明（game8.jp 与 research/07 对账；10 条 game8 另列来源写入规则补充）。' },
    { t: '密西迪亚雷达 13 处隐藏宝藏', s: 'done', d: 'research/24 §三 + 通关页 #radar：顺序、扫描地点、三档素材；13 处的地图没有干净的来源：game8 只有一张带大幅徽标的世界地图，Gamerch / h1g 只有文字位置表（2026-12-31 再查），页面只有文字表。' },
    { t: '可错过要素', s: 'done', d: '2026-12-28 按 wiki 更新更正 research/12 §三；2026-12-31 按宝箱全清单（research/25）补上第 2 章开头海滩的 2 个：7 个宝箱 + 飞空艇商店下架商品会错过，其余不会。' },
    { t: '宝箱位置（全 219 个）', s: 'done', d: 'research/25：51 处地点 219 个宝箱逐个内容物与走法（game8.jp 各区域页的标注地图与攻略、IndieTome 地图点位数据、ffresonance.wiki 宝箱清单核对），186 张 game8.jp 定位图；各章页面与收集清单的「宝箱」页签逐个可勾。2026-12-31 补齐原来走法待补的 5 个（格兰谢尔特城宝物库 3 个：第 4 章起再访才进得去、米特拉镇帐篷、纳夏特镇烟雾弹×2）。还差 33 个的定位图（忘却之宫 25、第 2 章开头海滩 2、岩场洞窟 1、宝物库 3、米特拉镇帐篷、纳夏特镇烟雾弹×2）：各攻略站都没有逐宝箱截图。世界地图上的闪光拾取点不是宝箱，另见下一条。' },
    { t: '野外道具（世界地图闪光拾取点 94 个）', s: 'part', d: 'research/26：9 个地区 94 个逐个内容物与数量，93 张 game8.jp 定位图（收集清单「野外道具」页签与第 1–7 章的「野外道具」卡）。还差 1 张定位图：克罗伯斯的帐篷×1（只有清单条目、没有截图）。' },
    { t: '目标时间线的地点与备注', s: 'part', d: '多数步骤只有目标原文；地点、备注与截图位逐步补。' },
    { t: '全部对话选项与永久属性加成表', s: 'done', d: 'research/17 已入库：8 处剧情选项（3 处剧透折叠）+ 8 条支线奖励，见「对话选项」页。' },
    { t: '每具幻兵的性能值与英雄契合度', s: 'part', d: 'MR1–9 表已入库（research/18）；基础能力值与各等级学会能力待采。' },
    { t: '武器防具数值表、能力索引、怪物图鉴', s: 'done', d: 'IndieTome 结构化数据已入库（research/16）：装备全表 456 件、能力索引 1,652 条（玩家可用 689）、怪物图鉴 596 条 / 413 种；见对应页面。' },
    { t: '装备的英文名与买卖价', s: 'part', d: '456 件里 294 件有英文名、147 件有买卖价（IndieTome 13 只列了 147 件）；其余待补。' },
    { t: '敌人地区的「地点待关联」', s: 'part', d: '怪物图鉴 596 条里 205 条（96 种）IndieTome 未关联地区、也没有地点记录；按同名其他记录的地区、首领弱点表的章节与地点、竞技场名单推断出章节的标「章节按…推断」，其余保留「待关联」。' },
    { t: '能力说明', s: 'part', d: '玩家可用 689 条里 688 条有说明：站内 research 68、data/derived 自译 284（日文原文来自 game8.jp）、规则生成 24、按参数生成 312；只剩「医者本心」1 条待补。不从 ffresonance.wiki 抓说明。' },
    { t: '首领打法要点', s: 'part', d: 'research/19 覆盖 51 篇 / 60 个首领；22 个首领（饿鬼 Ver5、上古壳龙、试炼骑士、暗黑巴哈姆特、12 个竞技场前 4 阶敌人、新型魔导兵器等）还没有单独要点。' },
    { t: 'research/18 幻兵精通等级表', s: 'done', d: '2026-12-21 修订：整篇重新生成、5 处截断已补全；MR4 一律记 AP+8，MR9 一律为带 AP 的能力（26 具 × 9 级）；幻兵页不再有截断标注。' },
    { t: '道具效果说明', s: 'todo', d: ' 05 的消耗品 / 武具有技能 id，但没有可读的效果文字；research/02 的能力说明只覆盖一部分。' },
    { t: 'BOSS 的 HP 与掉落、各首领的出现地点', s: 'part', d: '竞技场 10 场、终盘 BOSS 8 场与幻兽的 HP 已入库；怪物图鉴有全部敌人的配置 HP、掉落与偷窃，首领卡的 HP 仍以首领弱点表为准。' },
    { t: '竞技场逐场详情、偷窃清单、古老武具藏匿地点、迷宫谜题、16 座光之祠堂问答', s: 'done', d: 'research/13–15 已入库：谜题页、竞技场页、偷窃页、装备页十二武具节；祠堂问答按版权与剧透考虑不做全文，只做说明。' },
    { t: '各迷宫谜题的分步截图', s: 'todo', d: '谜题页每个谜题都留了图位，等主人游玩时截图。' },
    { t: '支线幻兵的英 / 日名、特伦与莉亚的日文名、英雄日文名', s: 'todo', d: '7 具支线幻兵与 7 位英雄的别名待补。' },
    { t: '职能英文名（支援者、阻碍者）与维利亚斯前缀英文', s: 'todo', d: '待核，见术语表。' },
    { t: '官方繁中术语', s: 'todo', d: '术语表繁中列全部待核；可对照 SE 亚洲繁中页。' },
    { t: '怪物图鉴配图', s: 'part', d: '413 种里 378 种有图（游戏内敌人图标 332 张、战斗截图 31 张、另 16 种复用首领头图），35 种标「图待补」：攻略站的敌人一览与各首领页都没有它们的独立条目（只作随从 / 部位出现的、只在配置里的普通敌人与书页系敌人等）。' },
    { t: '图片', s: 'part', d: '官方公开素材、攻略站截图、99 张石板定位图、186 张宝箱定位图、93 张野外道具定位图、332 张敌人图标与 31 张战斗截图已入图位（共 1033 个 key）；步骤截图等剩余占位等主人游玩时截图，放图方法见 images/own/README.md。' }
  ];
})();
