/* =====================================================================
   assets/data/meta.js —— 手写补充数据（与自动生成的数据按名字合并）
   ---------------------------------------------------------------------
   这里的键必须和 research 里表格的名字一致：
   - bossesMeta：主线首领用「章|名字」（如 '1|贝尔摩达'），其余用名字。
   - espersMeta：用幻兽表的名字单元格（如 '塞壬 Siren'）。
   事实只取自 research/；没有的字段不写，页面显示「待采集 / 待补 / 待核」。
   ===================================================================== */
(function () {
  'use strict';
  var F = window.FFRS_DATA = window.FFRS_DATA || {};

  /* 维利亚斯前缀对照（research/00：Dark / Wind / Earth / Frost / Water / Flame 待核；光辉的前缀待核） */
  var VERITAS = {
    dark:  { en: 'Dark',  ja: '常闇', note: '前缀译名待核' },
    wind:  { en: 'Wind',  ja: '天風', note: '前缀译名待核' },
    earth: { en: 'Earth', ja: '王土', note: '前缀译名待核' },
    frost: { en: 'Frost', ja: '氷刃', note: '前缀译名待核' },
    water: { en: 'Water', ja: '水華', note: '前缀译名待核' },
    flame: { en: 'Flame', ja: '劫火', note: '前缀译名待核' }
  };
  function veritas(prefix, extra) {
    var p = VERITAS[prefix];
    var out = { alias: ['Veritas', 'ヴェリアス'], prefix: { en: p.en, ja: p.ja, note: p.note } };
    Object.keys(extra || {}).forEach(function (k) { out[k] = extra[k]; });
    return out;
  }
  var RE7 = '第 7 章「五维利亚斯再战」里会再打一次（Lv46–50）。';

  /* ---------------------------------------------------------------------
     首领：手写补充
     slug   固定锚点（#b-<slug>），章节步骤、幻兽、速查栏用它链接
     aka    目标原文或资料里用到的其他写法（如「索泽皇帝」），步骤时间线据此自动关联首领
     alias  [英文, 日文]；aliasNote 别名说明；prefix 维利亚斯前缀
     place  出现地点；hp（已核实的才写）；reward 击倒报酬（魔石表「击倒报酬」列）
     tips   打法与备注；step 相关的第 1 章目标序号；link.esper / link.vision / link.character 相关卡片
     --------------------------------------------------------------------- */
  F.bossesMeta = {
    /* ---- 第 1 章 ---- */
    '1|铁巨人（序章）': { slug: 'iron-giant-prologue', place: '序章',
      tips: ['序章战斗。资料记录：操作魔人菲娜，反复用暴雷，提示时召唤巴哈姆特。'] },
    '1|贝尔摩达': { slug: 'belmodar', alias: ['Belmodar', 'ベルモーダー'], place: '土之神殿', step: 2,
      tips: ['弱点火 / 暗，耐性雷——别拿雷打。', '危险行动「强击冲撞」。', 'BOSS 前的宝箱若放着火遁 / 冰遁 / 雷遁卷轴，就是在提示它怕什么。'] },
    '1|地狱骑士': { slug: 'hell-knight', alias: ['ヘルズハーレー'], aliasNote: '英文名待补', place: '格兰谢尔特城', step: 8,
      tips: ['弱点是冰和光，不是火。', '带着骷髅出场；只剩 1 个时会放大招（危险行动「白银枪」）。', '落单后行动模式会改变——别先把骷髅清掉。'] },
    '1|毒花妖': { slug: 'poison-flower' },
    '1|饿鬼': { slug: 'hungerer', alias: ['Hungerer', 'ハンガー'], aliasNote: '又称「饥饿者」',
      tips: ['初战弱点冰，危险行动「重力」。', '第 1 章会再战一次（Ver2），弱点变成光。'] },
    '1|饿鬼 Ver2（再战）': { slug: 'hungerer-v2', alias: ['Hungerer', 'ハンガー'],
      tips: ['再战弱点是光（初战是冰），危险行动「重力」「生化喷射器」。', '再战还带 2 只弱火 / 光的强化幽鬼兵。'] },
    '1|假士兵': { slug: 'fake-soldier' },
    '1|塞壬': { slug: 'siren', alias: ['Siren', 'セイレーン'], place: '塞壬之塔', step: 17, hp: 20000,
      reward: '魔石碎片', link: { esper: 'siren' },
      tips: ['弱点雷，耐性水；Lv11，HP 20,000。', '危险行动「诱惑」会魅惑全队。对策：僧侣念珠，或让莉亚在场（魅惑无效）。', '本章关底首领。打倒后，幻兽塞壬为菲娜所用。'] },
    '1|劫掠者': { slug: 'raider', place: '劫掠者之洞窟', hp: 30000, reward: '魔石碎片', tips: ['弱点风，危险行动「强击冲撞」。', '击倒报酬：魔石碎片（见魔石来源第 1 章）。', '也是第 1 个洞窟之主（Lv15，HP 30,000，破防槽 600）；洞窟之主 15 个的要点见 bosses.html#caves15。'] },
    '1|常暗之维利亚斯': veritas('dark', { slug: 'veritas-dark', tips: ['Lv17，高于本章推荐等级 Lv.1–11；打不动先练级或调低难度。', '危险行动「断罪刻印」。', RE7] }),
    '1|蚁狮': { slug: 'antlion', tag: '关键战', place: '柯尔村南侧陷坑 / 格兰珀特岛', step: 10,
      tips: ['弱点水，危险行动「沙尘风暴」。', '受物理攻击就反击——用魔法打。', '只在步行时伏击：骑陆行鸟可以直接绕开。', 'Lv20，高于本章推荐等级。'] },

    /* ---- 第 2 章 ---- */
    '2|液态雷电': { alias: ['リクイドサンダー'], aliasNote: '英文名待补', tips: ['雷属性无效，危险行动「一百万伏特」。'] },
    '2|炸弹之母': { alias: ['Mother Bomb', 'マザーボム'], aliasNote: 'IndieTome 译「母炸弹」', tips: ['弱点水，耐性火。'] },
    '2|阿德剌斯特亚': { alias: ['Adresteia', 'アドラステア'], tips: ['弱点雷 / 水，危险行动「波动炮」。'] },
    '2|天风之维利亚斯': veritas('wind', { slug: 'veritas-wind', tips: ['风属性无效，危险行动「天来之风」。', RE7] }),
    '2|拉姆（幻兽试炼）': { slug: 'ramuh', alias: ['Ramuh'], place: '迪尔纳特 · 雷鸣山', hp: 24000, reward: '魔石碎片', link: { esper: 'ramuh' },
      tips: ['幻兽拉姆的试炼：从矮人工坊附近的隐藏道路进雷鸣山。', '他问起雷时答「感受到了恐惧」，另两个回答只会让他再问。', '雷属性无效；危险行动「雷霆火花」。'] },
    '2|守护者': { tips: ['弱点雷，危险行动「波动炮」。'] },

    /* ---- 第 3 章 ---- */
    '3|海浪罗普罗斯': { slug: 'wave-ropros', alias: ['ウェイブロプロス'], aliasNote: '日文 wiki 名', tips: ['弱点冰，危险行动「捕食」「呼唤了猎物」。'] },
    '3|水龙': { alias: ['水竜'], aliasNote: '英文名待补', tips: ['弱点雷，耐性水，危险行动「泡沫吐息」。'] },
    '3|利维亚桑': { slug: 'leviathan', alias: ['Leviathan', 'リヴァイアサン'], place: '奥尔德里昂 · 多尔湖', hp: 40000, reward: '魔石碎片', link: { esper: 'leviathan' },
      tips: ['弱点雷，耐性水；Lv23，HP 40,000。', '危险行动「大海啸」「失控大海啸」。', '第 3 章在多尔湖打倒它；第 5 章起完成尼科尔的支线「尼科尔的工作」才加入。'] },
    '3|水华之维利亚斯': veritas('water', { slug: 'veritas-water', tips: ['水属性无效，危险行动「已吸收水晶核！」。', RE7] }),

    /* ---- 第 4 章 ---- */
    '4|劫火之维利亚斯': veritas('flame', { slug: 'veritas-flame', place: '兵器工厂（共 3 场）',
      tips: ['兵器工厂 3 场弱点都是水；前两场（打不赢）吸收火，第三场火减半。', '危险行动「狂猛狱炎」。', RE7] }),
    '4|拉扎罗夫': { slug: 'lazharov', place: '企业号战', aliasNote: '别名待补' },
    '4|佐尔达多皇帝': { alias: ['ゾルダード皇帝'], slug: 'zoldaad-emperor', aka: ['索泽皇帝'], aliasNote: 'IndieTome 译「索泽皇帝」', tips: ['弱点水，危险行动「地狱转轴」。'] },
    '4|饿鬼 Ver5（再战）': { alias: ['Hungerer', 'ハンガー'], tips: ['第 4 章再战，弱点火 / 光；危险行动「死亡之爪」。'] },
    '4|实验体 9 号': { tips: ['弱点水，耐性火，危险行动「突刺」。'] },

    /* ---- 第 5 章 ---- */
    '5|魔人菲娜': { slug: 'dark-fina', alias: ['Dark Fina', '魔人フィーナ'], link: { character: 'dark-fina' },
      tips: ['Lv38，弱点水 / 光，耐性暗；危险行动「敌托邦」。', '第 5 章击败后加入队伍（角色页有剧透折叠的介绍）。'] },
    '5|王土之维利亚斯': veritas('earth', { slug: 'veritas-earth', tips: ['耐性土，危险行动「破碎吐息」。', RE7] }),
    '5|液态火焰': { tips: ['吸收火——别用火打。危险行动「烧尽」。'] },
    '5|提丰': { aliasNote: '别名待补', tips: ['弱点冰，耐性风，危险行动「鼻息」。'] },

    /* ---- 第 6 章 ---- */
    '6|光辉之维利亚斯': { slug: 'veritas-ch6', alias: ['Veritas', 'ヴェリアス'], aliasNote: '前缀（光辉）译名待核', tips: ['弱点暗，耐性光；危险行动「神圣抹除」「裁决晓光」。'] },
    '6|拉斯韦尔（剧情战）': { slug: 'lasswell-story', alias: ['Lasswell'], aliasNote: '英文名待补', tips: ['无弱点，破防槽 9,999——对应流程里的「与拉斯韦尔交手」。'] },
    '6|冰刃之维利亚斯': veritas('frost', { slug: 'veritas-frost', tips: ['弱点火，耐性冰；危险行动「冻狱天锤击」「列冰激闪斩」。'] }),
    '6|奥丁的幻影': { slug: 'odin-phantom', alias: ['Odin'], place: '格罗诺亚 · 西之断崖', hp: 175000, reward: '魔石结晶', link: { esper: 'odin' },
      tips: ['支线「那刀刃能斩铁断金」的战斗：打倒后把剑带到无名古城，幻兽奥丁加入。', '弱点雷；Lv45，HP 175,000；危险行动「斩铁剑」。'] },

    /* ---- 第 7 章 ---- */
    '7|天风之维利亚斯': veritas('wind', { slug: 'veritas-wind-2', tips: ['风属性无效，危险行动「天来之风」。'] }),
    '7|劫火之维利亚斯': veritas('flame', { slug: 'veritas-flame-2', tips: ['弱点水，耐性火（第 4 章兵器工厂是吸收火）；危险行动「狂猛狱炎」。'] }),
    '7|水华之维利亚斯': veritas('water', { slug: 'veritas-water-2', tips: ['水属性无效，危险行动「已吸收水晶核！」。'] }),
    '7|王土之维利亚斯': veritas('earth', { slug: 'veritas-earth-2', tips: ['耐性土，危险行动「破碎吐息」。'] }),
    '7|常暗之维利亚斯': veritas('dark', { slug: 'veritas-dark-2', tips: ['弱点光，耐性暗；危险行动「断罪刻印」。'] }),

    /* ---- 第 8 章 ---- */
    '8|但丁': { slug: 'dante', alias: ['ダンテ・スペクター'], aliasNote: '日文 wiki 名', tips: ['弱点土 / 光，危险行动「水晶长枪」。'] },
    '8|暗黑巴哈姆特': { reward: '魔石结晶', aliasNote: '别名待补', tips: ['弱点光；危险行动「百万火光」。'] },
    '8|苏尔': { slug: 'sol', aka: ['索尔'], alias: ['Sol', 'ソル'], aliasNote: 'IndieTome 译「索尔」', tips: ['与索尔的一对一决斗；两个等级（52 / 55）对应两场战斗或两个形态。', '弱点暗；危险行动「时间失控」「究极」。'] },
    '8|混沌之暗': { tips: ['弱点随形态变化；暗属性无效；危险行动「天启射线」「深渊之暗」。'] },

    /* ---- 幻兽试炼 ---- */
    '泰坦': { slug: 'titan', alias: ['Titan'], place: '格兰珀特 · 塞壬之塔东边沙漠', hp: 65000, reward: '魔石', link: { esper: 'titan' },
      tips: ['竞技场初级战斗 5（推荐 Lv32）赢到大地之锤，打破沙漠里的镇压石后挑战。'] },
    '伊弗利特': { slug: 'ifrit', alias: ['Ifrit'], place: '佐尔达多 · 帝都东边火山口', hp: 96000, reward: '魔石', link: { esper: 'ifrit' } },
    '希瓦': { slug: 'shiva', alias: ['Shiva'], place: '密西迪亚 · 西南方冰封小岛', hp: 115000, reward: '魔石', link: { esper: 'shiva' },
      tips: ['耐性水、吸收冰——冰属性攻击会给她回血。'] },
    '巴哈姆特': { slug: 'bahamut', alias: ['Bahamut'], place: '飞空艇', hp: 200000, link: { esper: 'bahamut' },
      tips: ['无弱点；危险行动「百万火光」。', '其余 7 只幻兽全部到手后，在飞空艇触发。'] },

    /* ---- 竞技场 ---- */
    '欧米茄': { aliasNote: '别名待补', hp: 9999999,
      tips: ['竞技场最上级（推荐 Lv99）；HP 9,999,999，弱雷；危险行动「焚毁晶球」「灾祸」。'] },
    /* ---- 终盘 BOSS（research/15 §二）：等级 / HP / 地点 ---- */
    '终焉魔兽': { hp: 4500000, place: '竞技场 · 超上级 3',
      tips: ['竞技场超上级 3（推荐 Lv90）；Lv90，HP 4,500,000，弱火吸冰。', '也在终盘 BOSS 里，剧情不强制。'] },
    '神龙': { hp: 4000000, place: '竞技场 · 超上级 4',
      tips: ['竞技场超上级 4（推荐 Lv95）；Lv95，HP 4,000,000，无弱点，耐光吸水。'] },

    /* ---- 终盘 BOSS ---- */
    '吉尔伽美什': { place: '塞壬之塔（打开错误的宝箱）→ 飞空艇甲板 → 克罗伯斯大桥', aliasNote: '别名待补', hp: 90000, hp2: 180000,
      tips: ['初战（Lv11）是打不赢的：打开塞壬之塔里错误的宝箱才出现，会分析我方并念出结果，然后偷走源氏护手离开。', '三个等级（11 / 40 / 45）对应三场战斗；后两场 HP 90,000 → 180,000（Lv40 飞空艇甲板、Lv45 克罗伯斯大桥）。', '追逐从第 1 章塞壬之塔开始；倒数第二场取回源氏护手，最后一场得源氏盔甲。'] },
    '萨菲罗斯': { slug: 'sephiroth', alias: ['Sephiroth', 'セフィロス'], place: '漩涡洞窟（格兰珀特与格兰谢尔特之间）', hp: 250000, reward: '魔石结晶', link: { vision: 'sephiroth' },
      tips: ['第 5 章起驾飞空艇进入；Lv45，HP 250,000，无弱点。', '打倒后获得幻兵萨菲罗斯（攻击者）。可先拒绝，之后再回来。'] },
    '究极神兵': { slug: 'ultima-weapon', alias: ['Ultima Weapon', 'アルテマウェポン'], place: '阿朵拉陨石坑', hp: 3900000,
      tips: ['弱点与耐性都随形态变化；危险行动「究极光束」。', 'Lv70，HP 3,900,000；奖杯「我乃究极……」，500,000 金币。'] },
    '沉睡狮': { place: '法尔姆 · 龙之颚', hp: 300000,
      tips: ['Lv52，HP 300,000；弱土光暗，吸火冰风雷水。', '偷窃：魔雾特级恢复药 / 圣灵药（见偷窃页）。'] },
    '失控魔导兵器': { place: '法尔姆 · 龙之颚', hp: 573000,
      tips: ['Lv63，HP 573,000；弱雷水；危险行动「波动炮」。'] },
    '新型魔导兵器': { hp: null, tips: ['终盘 BOSS 表里另有失控版（Lv63）；本条是剧情里的新型魔导兵器。'] },

    /* ---- 竞技场（research/14 §一 20 场战斗表里标了 HP 的） ---- */
    '大口花': { hp: 510000, place: '竞技场 · 中级 3',
      tips: ['中级 3（推荐 Lv43）；HP 510,000，破防槽 1,800，弱土，吸水。', '会削自己生出小口花（召唤会再叫 3 只）、愈疗全体；危险行动「强击冲撞」（全体 4 次）与「号令」（小口花每回合行动 2 次）→ 带土属性，先清小的。', '冷静手镯防花粉混乱、宝石指环防突进麻痹。'] },
    '小口花': { hp: 13500, place: '竞技场 · 中级 3', tips: ['中级 3；HP 13,500，弱土，危险行动「突进」。'] },
    '野生冰原蚁狮': { hp: 135000, place: '竞技场 · 中级 1', tips: ['中级 1（推荐 Lv40）；HP 135,000，弱火。'] },
    '黑牙': { hp: 135000, place: '竞技场 · 中级 1', tips: ['中级 1；HP 135,000，弱水光风。'] },
    '混沌龙': { hp: 150000, place: '竞技场 · 中级 2', tips: ['中级 2（推荐 Lv41）；HP 150,000，弱雷光。'] },
    '熔龙': { hp: 150000, place: '竞技场 · 中级 2', tips: ['中级 2；HP 150,000，弱土光；偷稀有烈火骑士甲。'] },
    '魔界花皇后': { hp: 2100000, place: '竞技场 · 超上级 1', tips: ['超上级 1（推荐 Lv75）；HP 2,100,000。'] },
    '圣龙': { hp: 1950000, place: '竞技场 · 超上级 2', tips: ['超上级 2（推荐 Lv80）；HP 1,950,000。'] },

    /* ---- 十二武具的守护者（每位两战：试炼 Lv50 / 极致试炼 Lv75）---- */
    '艾鲁那特': { trial: '武器 / 防具类型待采' },
    '布拉奇乌姆': { trial: '武器 / 防具类型待采' },
    '达比': { trial: '弓' },
    '努奇': { trial: '武器 / 防具类型待采', tips: ['弱点与耐性都随形态变化。'] },
    '萨达鲁丝德': { trial: '重装' },
    '夏乌拉': { trial: '披风' },

    /* ---- 洞窟之主：击倒报酬见魔石来源表 ---- */
    /* 洞窟之主 15 个（research/20 给了 HP 与洞窟名；research/06 的洞窟之主表没有 HP） */
    '修格斯': { place: '修格斯之洞窟（第 2 章 · 迪尔纳特）', hp: 45500, reward: '魔石碎片' },
    '鲁克鸟': { place: '鲁克鸟之洞窟（第 3 章 · 奥尔德里昂）', hp: 46800, reward: '魔石碎片' },
    '夺心魔': { place: '夺心魔之洞窟（第 3 章 · 奥尔德里昂）', hp: 52000, reward: '魔石' },
    '歌革玛各': { place: '歌革玛各之洞窟（第 4 章 · 佐尔达多）', hp: 78000, reward: '魔石' },
    '炎蝮蛇': { place: '炎蝮蛇之洞窟（第 4 章 · 佐尔达多）', hp: 89700, reward: '魔石' },
    '莎乐美': { place: '莎乐美之洞窟（第 5 章 · 密西迪亚）', hp: 200000, reward: '魔石' },
    '霜巨人': { place: '霜巨人之洞窟（第 5 章 · 密西迪亚）', hp: 240000, reward: '魔石' },
    '变异魔界花': { place: '变异魔界花之洞窟（第 5 章 · 奥尔德里昂）', hp: 270000, reward: '魔石' },
    '塔耳塔罗斯龙': { place: '塔耳塔罗斯龙之洞窟（第 7 章 · 法尔姆）', hp: 350000, reward: '魔石结晶' },
    '地下墓穴': { place: '地下墓穴之洞窟（第 5 章 · 密西迪亚）', hp: 380000, reward: '魔石结晶' },
    '恐惧巨人': { place: '恐惧巨人之洞窟（第 6 章 · 格罗诺亚）', hp: 450000, reward: '魔石结晶' },
    '死冥爬虫': { place: '死冥爬虫之洞窟（第 6 章 · 格罗诺亚）', hp: 444444, reward: '魔石结晶' },
    '巨型雷多斯龙': { place: '巨型雷多斯龙之洞窟（第 7 章 · 法尔姆）', hp: 800000, reward: '魔石结晶' },
    '威胁魔界花': { place: '威胁魔界花之洞窟（第 7 章 · 法尔姆）', hp: 700000, reward: '魔石结晶' }
  };

  /* 不在首领弱点表里、但资料里提到的战斗：手写整行，运行时并入首领列表 */
  F.extraBosses = [
    { id: 'shark', cat: 'story', chapter: 1, name: '鲨鱼', base: '鲨鱼', form: null, lv: null, lvNum: null,
      weak: [], weakText: '', weakVaries: false, noWeak: false, resist: [], absorb: [], nullify: [], otherText: '',
      otherVaries: false, gauge: '', gaugeNum: null, danger: [], dangerText: '', noData: true,
      place: '塞壬之塔', step: 17, tag: '关键战',
      tips: ['受魔法攻击就放全体大招——别用魔法。', '建议用雷属性物理攻击。', '等级、弱点、破防槽未列入首领弱点表，待采集。'] }
  ];

  /* 首领分类（显示顺序与说明） */
  F.bossCats = [
    { id: 'story', label: '主线', desc: '第 1–8 章。按普通难度数值；两个等级表示两场战斗或两个形态。' },
    { id: 'esper-trial', label: '幻兽试炼', desc: '拉姆、奥丁的幻影在主线表里；这里是其馀四只。' },
    { id: 'arena', label: '竞技场', desc: '王都格兰谢尔特，第 4 章开放，推荐 Lv25 到 Lv99；首胜报酬丰厚，最上级到 Lv99 欧米茄。' },
    { id: 'endgame', label: '终盘 BOSS', desc: '通关前后与可选强敌。' },
    { id: 'twelve', label: '十二武具的守护者', desc: '每位两战：试炼 Lv50 / 极致试炼 Lv75。试炼按武器 / 防具类型各一：大剑、刀、锤、魔棒、弓、火枪、轻装、重装、披风。' },
    { id: 'cave', label: '洞窟之主', desc: '各洞窟的强力怪物；击倒报酬多为魔石。' },
    { id: 'field', label: '原野稀有 BOSS', desc: '原野上稀有出现的强敌。' },
    { id: 'side', label: '支线故事 BOSS', desc: '支线故事里的战斗。' },
    { id: 'urn', label: '瓮', desc: '无弱点，破防槽 9,999。' }
  ];

  /* 瓮（research/06 末尾的一句话，没有表格） */
  F.urns = [
    { id: 'urn-yellow', name: '黄瓮', lv: '15', lvNum: 15 },
    { id: 'urn-green', name: '绿瓮', lv: '22', lvNum: 22 },
    { id: 'urn-red', name: '红瓮', lv: '30', lvNum: 30 },
    { id: 'urn-blue', name: '蓝瓮', lv: '36', lvNum: 36 },
    { id: 'urn-purple', name: '紫瓮', lv: '42', lvNum: 42 },
    { id: 'urn-white', name: '白瓮', lv: '55', lvNum: 55 }
  ];

  /* ---------------------------------------------------------------------
     幻兽：手写补充（键 = research/07 幻兽表的名字单元格）
     since 可获得章节；short 卡片上的获取方式短句；boss 对应首领弱点表里的条目 id
     --------------------------------------------------------------------- */
  F.espersMeta = {
    '塞壬 Siren':       { slug: 'siren',     since: 1, short: '塞壬之塔塔顶打倒',   boss: 'siren' },
    '拉姆 Ramuh':       { slug: 'ramuh',     since: 2, short: '雷鸣山赢下试炼',     boss: 'ramuh' },
    '卡邦库尔 Carbuncle': { slug: 'carbuncle', since: 3, short: '石碑 + 3 个红宝石碎片', boss: null },
    '利维亚桑 Leviathan': { slug: 'leviathan', since: 3, join: 5, short: '多尔湖打倒，第 5 章支线加入', boss: 'leviathan' },
    '泰坦 Titan':       { slug: 'titan',     since: 4, short: '竞技场初级 5 → 大地之锤', boss: 'titan' },
    '伊弗利特 Ifrit':   { slug: 'ifrit',     since: 5, short: '火山口赢下试炼',     boss: 'ifrit' },
    '希瓦 Shiva':       { slug: 'shiva',     since: 5, short: '冰封小岛赢下试炼',   boss: 'shiva' },
    '奥丁 Odin':        { slug: 'odin',      since: 6, short: '支线「那刀刃能斩铁断金」', boss: 'odin-phantom' },
    '巴哈姆特 Bahamut': { slug: 'bahamut',   since: 7, short: '其馀 7 只集齐后',    boss: 'bahamut' }
  };

  /* 幻兽规则与奖杯（research/07 §一） */
  F.esperRules = [
    { t: '怎么找', d: '城镇里听到传闻后，地图显示幻兽活动区域；前往挑战，胜利即为菲娜所用。9 只全部不会错过。' },
    { t: '怎么用', d: '装备方式同幻兵（主菜单「装备」）。一场战斗只能召唤一只，召唤消耗 50 MP，幻兽停留 3 回合。' },
    { t: '奖杯', d: '3 只「与幻兽的契约」；9 只「行星的统治者们」。' },
    { t: '注意', d: '序章剧情里的巴哈姆特不会留下，要到第 7 章才真正获得。试炼难度递增快，最值得专程绕路的是 Lv20 拉姆。' }
  ];
})();
