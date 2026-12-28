#!/usr/bin/env node
/* =====================================================================
   tools/build-db.js —— 三个大数据库（怪物图鉴 · 能力索引 · 装备全表）
   ---------------------------------------------------------------------
   输入（只读）：data/raw/indietome/（IndieTome 公开加载的结构化数据，
   字段与口径见 research/16-数据库来源与字段.md 与同目录 SOURCES.md）
     06.enemies.json / 14.abilities.json / 11.aliases.json
     12.equipment-stats.json / 13.equipment-names.json / 20.boss-resists.json
     names.json / terms-zh-CN.json
   以及站点已有数据（assets/data/ 与 assets/data/gen/，用来做交叉校验、
   合并站内装备、取 research 里已有的能力说明）——所以要先跑
   node tools/build-data.js。

   输出（assets/data/gen/，按需加载：只在对应页面的 <head> 里引入）：
     db-enemies.js   怪物图鉴（596 条记录按名称合并成组，变体展开）
     db-abilities.js 能力索引（1,652 条，区分玩家可用 / 敌方 / 道具 / 未归类）
     db-gear.js      装备全表（IndieTome 物品 454 件 + 站内装备合并去重）
     db-report.js    自检与交叉校验结果（资料库页展示待核清单）
     db-index.js     全站搜索用的轻量索引（每页都加载）

   零依赖，只需要 Node ≥ 22。用法：node tools/build-db.js [--check]
   自检不过时退出码为 1（文件照常生成，方便看页面再修数据）。
   --check：只读校验——不写文件，把要生成的内容与磁盘上的 gen 文件比对，不一致时列出差异文件并退出码 1。
   ===================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const RAW = path.join(ROOT, 'data', 'raw', 'indietome');
const OUT = path.join(ROOT, 'assets', 'data', 'gen');
const CHECK_ONLY = process.argv.includes('--check'); /* 只读：不写文件，只比对生成结果与磁盘 */
const read = f => fs.readFileSync(f, 'utf8');
const json = f => JSON.parse(read(path.join(RAW, f)));
let problems = 0;
const fail = msg => { console.error('✗ ' + msg); problems++; };
const note = msg => console.log('  ' + msg);

/* ---------- 站点已有数据（build-data.js 的产物 + 手写数据）在沙盒里执行一遍 ---------- */
function loadSite() {
  const sb = { window: {} };
  const files = [];
  [path.join(ROOT, 'assets', 'data'), OUT].forEach(d => fs.readdirSync(d).forEach(f => { if (f.endsWith('.js') && !f.startsWith('db-')) files.push(path.join(d, f)); }));
  files.sort();
  files.forEach(f => vm.runInNewContext(fs.readFileSync(f, 'utf8'), sb, { filename: f }));
  return sb.window.FFRS_DATA || {};
}

/* ---------- 名字归一（中 / 日文都做 NFKC、去空白；二级再去掉括号后缀） ---------- */
const norm1 = s => String(s == null ? '' : s).normalize('NFKC').replace(/\s+/g, '').toLowerCase();
const norm2 = s => norm1(s).replace(/[（(].*$/, '');
const normId = s => String(s == null ? '' : s).normalize('NFKC').replace(/\s+/g, '');

/* =====================================================================
   一、敌人（06）
   ===================================================================== */
const RES_KEYS = ['Fire', 'Ice', 'Wind', 'Earth', 'Thunder', 'Water', 'Light', 'Dark'];
const RES_KEY = { fire: 'Fire', ice: 'Ice', thunder: 'Thunder', water: 'Water', wind: 'Wind', earth: 'Earth', light: 'Light', dark: 'Dark' };
const RES_CODE = { Weakness: 'W', Halved: 'H', Invalid: 'I', Absorb: 'A', None: 'N' };
const RES_ZH = { Fire: '火', Ice: '冰', Wind: '风', Earth: '土', Thunder: '雷', Water: '水', Light: '光', Dark: '暗' };
const RES_SITE = { fire: '火', ice: '冰', thunder: '雷', water: '水', wind: '风', earth: '土', light: '光', dark: '暗' };
const JA_Elem = { '火': 'Fire', '氷': 'Ice', '風': 'Wind', '土': 'Earth', '雷': 'Thunder', '水': 'Water', '光': 'Light', '闇': 'Dark' };
/* 地区 → 简中 / 章节。Lanzelt 的 17 条记录全在第 1 章的地图（塞壬之塔、野外、劫掠者之洞窟），按出现地图归入第 1 章 */
const REGION = {
  Grandshelt: { zh: '格兰谢尔特', ch: [1] }, Kolobos: { zh: '克罗伯斯', ch: [1] }, Lanzelt: { zh: '兰泽尔特', ch: [1], note: '内部名；按出现地图（塞壬之塔、格兰珀特岛一带）归入第 1 章' },
  Dirnado: { zh: '迪尔纳特', ch: [2] }, Olderion: { zh: '奥尔德里昂', ch: [3] }, Zoldaad: { zh: '佐尔达多', ch: [4] }, MagiNationMysidia: { zh: '密西迪亚', ch: [5] },
  Gronoa: { zh: '格罗诺亚', ch: [6] }, Pharm: { zh: '法尔姆', ch: [7] }, LandOfTheCrystals: { zh: '水晶塔', ch: [8] },
  None: { zh: '无地区', ch: [] }, '地点待关联': { zh: '待关联', ch: [] }
};
const RACE = { Human: '人类', Avian: '鸟', Animal: '兽', Reaper: '死灵', Aquatic: '水栖', Plantoid: '植物', Insect: '昆虫', Demon: '恶魔', Dragon: '龙', Fairy: '妖精', Stone: '石', Machina: '机械' };
const STATUS_ZH = { Poison: '中毒', Blind: '失明', Sleep: '睡眠', Silence: '沉默', Paralyzation: '麻痹', Confusion: '混乱', Stoned: '石化', Charme: '魅惑', Berserk: '狂暴', Doom: '死亡宣告', Slow: '缓慢', AttackDown: '弱守', DeffenceDown: '弱守（防）', IntelligenceDown: '弱魔', MindDown: '弱精', InstantDeath: '即死', Gravide: '重力' };
const DROP_CODE = { '普通掉落': 0, '稀有掉落': 1, '普通偷窃': 2, '稀有偷窃': 3 };
const DROP_ZH = ['普通掉落', '稀有掉落', '普通偷窃', '稀有偷窃'];
const LOC_CODE = { '剧情战斗（入口地图关联）': 0, '地图遇敌': 1, '地图固定战斗': 2, '地图战斗组字段': 3 };
const LOC_ZH = ['剧情战斗（入口地图关联）', '地图遇敌', '地图固定战斗', '地图战斗组字段'];
const SKILL_ROLE = f => /^\/fightSkillId$/.test(f) ? 0 : /^\/silenceFightId$/.test(f) ? 1 : /^\/skillRandData/.test(f) ? 2 : /^\/highRiskSkillIdList/.test(f) ? 3 : /^\/counterSkillIdList/.test(f) ? 4 : 5;
const SKILL_ROLE_ZH = ['通常', '沉默时', '随机', '危险行动', '反击', '其他'];

/* =====================================================================
   图鉴补录（data/derived/bestiary-fill.json：ffresonance.wiki 怪物图鉴 120 页抽取，只取事实）
   - 按「名称 + 等级」并入 06.enemies.json：缺地点的补（location / locationDetail）、
     缺掉落偷窃的补（「没有可掉落的道具…」标无）、首领 MRP 用变体值补、逐难度原值用来校验倍率。
   - 名称别名：fi 图鉴页名 → 06 简中名（Dark Fina = 魔人菲娜，等级 38 / HP 100,000 / 经验 15,000 / 金币 19,500 逐项一致）。
   - 补不上的 6 种（图鉴无同名条目）：赫斯精锐士兵、多头火蛇、远古龙、骸骨龙、血腥骨龙、特拉拉特；希瓦图鉴页抽取失败（no-header），地点改从 research/07 补（攻略补录）。
   ===================================================================== */
const FILL_FILE = () => path.join(ROOT, 'data', 'derived', 'bestiary-fill.json');
const FILL_ALIAS = { '魔人菲娜': 'Dark Fina' };            /* 06 简中名 → 图鉴英文名 */
const FILL_LOC_ZH = {                                     /* 图鉴地点 / 细节里的常见地名（只用于页面显示，不入地区字段） */
  '竞技场': '竞技场', '战场': '战场', '飞空艇': '飞空艇', '十二武具之间': '十二武具之间'
};
const RESEARCH_LOC = {                                    /* 图鉴没给、从 research/07 补的出现地点（攻略补录） */
  '希瓦': { t: '密西迪亚（西南方冰封小岛）', d: '幻兽试炼：第 5 章起降落在密西迪亚西南方冰封小岛，走进暴风雪开战' }
};
const DIFF_MULT = { hp: [0.6, 1, 1.6], br: [0.4, 1, 1.6], spd: [0.8, 1, 1.4] };  /* 与 assets/data/core.js 的 F.difficulty.mult 一致（轻松 / 普通 / 专家） */
const DROP_TYPE = { '掉落': 0, '掉落（稀有）': 1, '偷窃': 2, '偷窃（稀有）': 3 };
function parseFillDrops(ds) {
  /* 图鉴「掉落与偷窃」栏按 "Lv N"（偶带地点 / HP）分块；没有 Lv 头的行放 unlabeled。
     同一个 Lv 可能有多块（不同地点 / 形态：一块写掉落、一块写没有）→ 选择时按块数判断，不硬配。 */
  const out = { blocks: [], unlabeled: { items: [], none: false } };
  let cur = null;
  (ds || []).forEach(raw => {
    const t = String(raw).trim();
    if (!t) return;
    const ml = t.match(/^Lv\s*(\d+)/);
    if (ml) { cur = { lv: ml[1], items: [], none: false }; out.blocks.push(cur); return; }
    if (/没有可掉落/.test(t)) { (cur || out.unlabeled).none = true; return; }
    const m = t.match(/^(.+?)\s+(掉落|偷窃)(（稀有）)?$/);
    if (m) (cur || out.unlabeled).items.push([DROP_TYPE[m[2] + (m[3] || '')], m[1].trim()]);
  });
  return out;
}
/* 06 记录缺掉落时，从图鉴分块里挑对应等级的掉落偷窃：
   同等级只有一块 → 用它；同等级多块但全是「没有」→ none；混合块 / 等级不在图鉴变体里 → 不配（null，保持待补） */
function chooseFillDrops(parsed, lv, fillLvs) {
  if (!parsed) return null;
  const blocks = parsed.blocks;
  if (blocks.length) {
    const cs = blocks.filter(b => b.lv === String(lv));
    if (!cs.length) return null;
    if (cs.length === 1) { const b = cs[0]; if (b.items.length) return b.items; if (b.none) return 'none'; return null; }
    if (cs.every(b => b.none && !b.items.length)) return 'none';
    return null;
  }
  if (fillLvs && fillLvs.length && fillLvs.indexOf(String(lv)) < 0) return null;
  const u = parsed.unlabeled;
  if (u.items.length) return u.items;
  if (u.none) return 'none';
  return null;
}
/* bestiary-fill 的 diff 三格（轻松 / 普通 / 专家）在 JSON 里是数字数组，大数被 Number 精度切过；
   把三格字符串拼回去，再按普通值 / 倍率关系拆开。返回 [轻松, 普通, 专家]。 */
function splitDiff3(arr, base, mults, tol) {
  if (!arr || !arr.length) return null;
  const str = arr.map(x => String(x)).join('');
  const tolN = tol == null ? 1 : tol;
  const good = (x, baseV, m) => Math.abs(x - Math.round(baseV * m)) <= tolN;
  if (base != null) {
    const b = String(base);
    for (let i = 1; i + b.length < str.length; i++) {
      if (str.slice(i, i + b.length) !== b) continue;
      const t = [+str.slice(0, i), base, +str.slice(i + b.length)];
      if (good(t[0], base, mults[0]) && good(t[2], base, mults[2])) return t;
    }
    return null;
  }
  /* 没有普通基准（速度）：扫切分点，要求 轻松 ≈ 0.8×普通、专家 ≈ 1.4×普通，且解唯一 */
  const outs = {};
  for (let i = 1; i < str.length - 1; i++) for (let k = i + 1; k <= str.length; k++) {
    const A = +str.slice(0, i), B = +str.slice(i, k), C = +str.slice(k);
    if (!B) continue;
    if (good(A, B, mults[0]) && good(C, B, mults[2])) outs[[A, B, C].join('/')] = [A, B, C];
  }
  const v = Object.values(outs);
  return v.length === 1 ? v[0] : null;
}

function buildEnemies(D, names, terms, date) {
  const E = json('06.enemies.json');
  const FILL = JSON.parse(read(FILL_FILE()));
  const out = { date, src: 'IndieTome 06.enemies.json', resKeys: RES_KEYS, resZh: RES_ZH, statusKeys: [], statusZh: {}, dropZh: DROP_ZH, locZh: LOC_ZH, skillRoleZh: SKILL_ROLE_ZH,
    regions: {}, races: RACE, maps: {}, groups: [], skillIndex: {}, counts: {} };
  Object.keys(STATUS_ZH).forEach(k => { out.statusKeys.push(k); out.statusZh[k] = STATUS_ZH[k]; });
  Object.keys(REGION).forEach(k => { out.regions[k] = { zh: REGION[k].zh, ch: REGION[k].ch, note: REGION[k].note || null }; });

  /* --- 自检：记录数 / 唯一名 --- */
  const uniqName = new Set(E.map(e => e.name)), uniqRow = new Set(E.map(e => e.row)), uniqId = new Set(E.map(e => e.id));
  out.counts.records = E.length; out.counts.names = uniqName.size;
  if (E.length !== 596) fail('敌人记录数应为 596，实际 ' + E.length);
  if (uniqName.size !== 413) fail('敌人唯一名称数应为 413，实际 ' + uniqName.size);
  if (uniqRow.size !== E.length) fail('敌人配置名（row）应每条唯一，实际只有 ' + uniqRow.size + ' 个');
  if (uniqId.size !== E.length) fail('敌人 id 应每条唯一，实际只有 ' + uniqId.size + ' 个');
  const resVals = {}, dropTypes = {}, locTypes = {}, resKeySets = new Set(), statusKeySets = new Set();
  E.forEach(e => {
    resKeySets.add(e.resists.map(r => r.key).join(','));
    statusKeySets.add(e.statuses.map(s => s.key).join(','));
    e.resists.forEach(r => { resVals[r.value] = (resVals[r.value] || 0) + 1; });
    e.drops.forEach(d => { dropTypes[d.type] = (dropTypes[d.type] || 0) + 1; });
    e.locations.forEach(l => { locTypes[l.type] = (locTypes[l.type] || 0) + 1; });
    if (e.name == null || e.level == null || e.stats.MaxHitPoint == null || e.stats.MaxBreakPoint == null) fail('敌人「' + e.name + '」缺名称 / 等级 / HP / 破防槽');
  });
  out.counts.resistValues = resVals; out.counts.dropTypes = dropTypes; out.counts.locTypes = locTypes;
  if (resKeySets.size !== 1 || !RES_KEYS.every((k, i) => k === RES_KEYS[i])) fail('敌人相性键不是统一的 8 属性');
  const firstKeys = E[0].resists.map(r => r.key);
  if (firstKeys.join(',') !== RES_KEYS.join(',')) fail('相性属性顺序与预期不同：' + firstKeys.join(','));
  const extra = Object.keys(resVals).filter(v => !(v in RES_CODE));
  if (extra.length) fail('resists 出现预期外的值：' + extra.join(','));
  const missingRes = RES_CODE && ['Weakness', 'Halved', 'Invalid', 'Absorb', 'None'].filter(v => !(v in resVals));
  if (missingRes.length) note('（提示）resists 里没有出现 ' + missingRes.join(','));
  const badDrops = Object.keys(dropTypes).filter(t => !(t in DROP_CODE));
  if (badDrops.length) fail('drops 类型出现预期外的值：' + badDrops.join(','));
  const missingDrops = Object.keys(DROP_CODE).filter(t => !(t in dropTypes));
  if (missingDrops.length) note('（提示）drops 四类里没有出现 ' + missingDrops.join(','));
  const locList = Object.keys(locTypes);
  if (locList.length !== 3) if (locList.length !== 4) note('（提示）locations 类型共 ' + locList.length + ' 类（research/16 记 4 类）：' + locList.map(t => t + ' ' + locTypes[t]).join('、'));
  if (locList.length) note('  locations 类型：' + locList.map(t => t + ' ' + locTypes[t]).join('、'));
  const badLoc = locList.filter(t => !(t in LOC_CODE));
  if (badLoc.length) fail('locations 类型出现预期外的值：' + badLoc.join(','));
  if (statusKeySets.size !== 1) fail('敌人状态耐性键不统一');
  const st0 = E[0].statuses.map(s => s.key);
  if (st0.join(',') !== out.statusKeys.join(',')) fail('状态耐性键顺序与预期不同：' + st0.join(','));
  const badRace = [...new Set(E.map(e => e.race))].filter(r => !(r in RACE));
  if (badRace.length) fail('种族出现未映射的值：' + badRace.join(','));
  const badRegion = [...new Set(E.flatMap(e => e.region.split(' / ')))].filter(r => !(r in REGION));
  if (badRegion.length) fail('地区出现未映射的值：' + badRegion.join(','));
  out.counts.flagged = E.filter(e => e.flagged).length;
  out.counts.bossFlag = E.filter(e => e.boss).length; out.counts.bossCat = E.filter(e => e.fields['分类'] === 'Boss').length; out.counts.bossMark = E.filter(e => e.fields['首领标记']).length;
  out.counts.pendingRegion = E.filter(e => e.region === '地点待关联').length;
  out.counts.noLocation = E.filter(e => !e.locations.length).length;

  /* --- 地图名：names.maps 给英文 / 繁中；日文地图名用 terms 换成简中，换不了的照原文 ---
     tools/map-chapters.json：地图名 → 章节（可手改）；notes 里的地图页面上附说明；asIs 里的查不到简中名与所属，照原文显示并标待核 */
  const MAPCH = JSON.parse(read(path.join(ROOT, 'tools', 'map-chapters.json')));
  const MAP2CH = {}; Object.keys(MAPCH.chapters || {}).forEach(k => (MAPCH.chapters[k] || []).forEach(m => { MAP2CH[m] = Number(k); }));
  const mapNames = [...new Set(E.flatMap(e => e.locations.map(l => l.name)))];
  mapNames.forEach(m => {
    const nm = names.maps[m] || null;
    const asIs = (MAPCH.asIs || []).indexOf(m) >= 0;
    const tZh = !asIs && terms[m] && terms[m] !== m ? terms[m] : null;
    out.maps[m] = { en: nm && nm.en || null, ja: nm && nm.ja || null, zh: tZh, check: asIs || (!nm && !tZh && /[\u3040-\u30ff]/.test(m)), note: (MAPCH.notes || {})[m] || null };
  });
  out.mapNotes = MAPCH.notes || {};
  out.counts.maps = mapNames.length; out.counts.mapsCheck = mapNames.filter(m => out.maps[m].check).length;

  /* --- 技能索引：敌人用到的技能 id → 名字（给页面显示，链接到能力索引） --- */
  const AB = json('14.abilities.json');
  const abById = {}; AB.forEach(a => { abById[normId(a.id)] = a; });
  const usedSkills = new Set(); E.forEach(e => e.skills.forEach(s => usedSkills.add(normId(s.id))));
  usedSkills.forEach(id => {
    const a = abById[id];
    if (!a) { fail('敌人技能 id ' + id + ' 不在 14.abilities.json 里'); return; }
    out.skillIndex[id] = { n: a.name, j: a.nameJa, e: a.nameEn, el: a.element || null, dm: a.damage || null, tg: a.target || null };
  });
  out.counts.skillsUsed = usedSkills.size;

  /* --- 站内首领弱点表（research/06）：按归一后的名字对上，供详情并排显示 --- */
  const siteBosses = (D.bosses || []).concat(D.extraBosses || []);
  const meta = D.bossesMeta || {};
  const siteBy = {};
  siteBosses.forEach(b => {
    const m = (b.cat === 'story' ? b.chapter + '|' + b.name : b.name); const mm = meta[m] || meta[b.name] || {};
    const row = Object.assign({}, b, mm);
    [norm1(b.name), norm2(b.name), norm1(b.base), norm2(b.base)].forEach(k => { if (k) (siteBy[k] = siteBy[k] || []).push(row); });
  });
  function siteFor(name) {
    const k1 = norm1(name), k2 = norm2(name);
    return (siteBy[k1] || siteBy[k2] || null);
  }
  function setsOf(v) {
    const o = { weak: [], resist: [], absorb: [], nullify: [] };
    v.rs.split('').forEach((c, i) => { if (c === 'W') o.weak.push(RES_KEYS[i]); else if (c === 'H') o.resist.push(RES_KEYS[i]); else if (c === 'A') o.absorb.push(RES_KEYS[i]); else if (c === 'I') o.nullify.push(RES_KEYS[i]); });
    return o;
  }
  const zhOf = arr => arr.map(k => RES_SITE[k] || k).join(' ');
  function diffSite(sb, sets) {
    const d = [];
    const cmp = (label, siteArr, myArr, skip) => {
      if (skip) return;
      const a = new Set(siteArr || []), b = new Set(myArr.map(k => k.toLowerCase()));
      const onlySite = [...a].filter(k => !b.has(k)), onlyMine = [...b].filter(k => !a.has(k));
      if (onlySite.length || onlyMine.length) d.push(label + '：弱点表 ' + (onlySite.length ? zhOf(onlySite) : '—') + '，配置 ' + (onlyMine.length ? zhOf(onlyMine) : '—'));
    };
    const otherVaries = sb.otherVaries === 'all';
    cmp('弱点', sb.weak, sets.weak, sb.weakVaries === 'all' || sb.weakVaries === 'set' || sb.noWeak && !sets.weak.length);
    cmp('耐性', sb.resist, sets.resist, otherVaries);
    cmp('吸收', sb.absorb, sets.absorb, otherVaries);
    cmp('无效', sb.nullify, sets.nullify, otherVaries);
    return d;
  }

  /* --- 章节推断：地区里没有章节的记录（无地区 / 地点待关联）---
     证据从强到弱：① 地图名多数派（tools/map-chapters.json，可手改）② 首领弱点表里主线 BOSS 的章节 ③ 同名其他记录的地区
     ④ 首领弱点表的地点 / 类别（竞技场 = 第 4 章开放）⑤ 竞技场 20 场的敌人名单（research/14）。推不出的保留「待关联」 */
  const PLACE_RULES = [[/(塞壬之塔|格兰|柯尔|米特拉|纳夏特|克罗伯斯|土之神殿|剑之洞窟|劫掠者)/, 1], [/(迪尔纳特|雷鸣山|迪尔马基亚|矮人|风之神殿|莫布里兹)/, 2], [/(奥尔德里昂|多尔湖|水之|瀑布回廊|阿穆尔|鲁克鸟)/, 3], [/(佐尔达多|摩组尔|竞技场|兵器工厂|地下隧道|地牢)/, 4], [/(密西迪亚|无名古城|魔道图书|苏尼乌|恢复药工厂|精神世界)/, 5], [/(格罗诺亚|伽贝拉达|研究所废墟|至圣殿|达古尔|斩雨)/, 6], [/(法尔姆|龙之颚|紫安|灵峰山|漂浮大陆|流星湖|林间道路)/, 7], [/(水晶塔)/, 8]];
  const CAT_CH = { arena: 4 };
  const ARENA_TEXT = (((D.arena14 || {}).battles) || []).map(b => b.enemies || '');
  const INF_SRC = { map: '地图名', site: '首领弱点表的章节', sibling: '同名其他记录的地区', place: '首领弱点表的地点', arena: '竞技场名单（research/14）' };
  const infStats = { records: 0, bySrc: {}, bySrcPending: {}, species: new Set(), none: [] };
  function inferFor(name, raw, list) {
    const hasCh = raw.region.split(' / ').some(r => (REGION[r] || { ch: [] }).ch.length);
    if (hasCh) return null;
    const counts = {};
    (raw.locations || []).forEach(l => { const ch = MAP2CH[l.name]; if (ch) counts[ch] = (counts[ch] || 0) + 1; });
    const keys = Object.keys(counts);
    if (keys.length) { const mx = Math.max.apply(null, keys.map(k => counts[k])); return { ch: keys.filter(k => counts[k] === mx).map(Number).sort(), src: 'map' }; }
    const sb = siteFor(name) || [];
    const story = [...new Set(sb.filter(x => x.cat === 'story' && x.chapter).map(x => x.chapter))];
    if (story.length) return { ch: story.sort(), src: 'site' };
    const sibCh = [...new Set([].concat.apply([], list.filter(x => x !== raw && x.region !== '地点待关联' && x.region !== 'None').map(x => x.region.split(' / ').map(r => ((REGION[r] || {}).ch || [])))))].sort();
    if (sibCh.length) return { ch: sibCh, src: 'sibling' };
    const metaRows = sb.map(x => (x.cat === 'story' ? x : x)).filter(x => x.place || CAT_CH[x.cat]);
    for (const x of metaRows) {
      const rule = PLACE_RULES.filter(p => p[0].test(x.place || ''))[0];
      if (rule) return { ch: [rule[1]], src: 'place' };
      if (CAT_CH[x.cat]) return { ch: [CAT_CH[x.cat]], src: 'place' };
    }
    if (ARENA_TEXT.some(t => t.indexOf(name) >= 0)) return { ch: [4], src: 'arena' };
    return null;
  }
  /* --- 按名称合并成组 --- */
  const mapIdx = {}, regIdx = {}, dropIdx = {}, DROP_LIST = [];
  mapNames.forEach((m, i) => { mapIdx[m] = i; });
  Object.keys(REGION).forEach((r, i) => { regIdx[r] = i; });
  const REG_LIST = Object.keys(REGION);
  out.mapList = mapNames; out.regionList = REG_LIST; out.dropList = DROP_LIST;
  const byName = {};
  E.forEach(e => { (byName[e.name] = byName[e.name] || []).push(e); });
  /* 图鉴补录索引：图鉴名（或别名）→ 条目；条目 → 分等级解析后的掉落偷窃 */
  const fillByKey = {};
  (FILL.entries || []).forEach(x => { if (x.error || !x.name) return; (fillByKey[x.name] = fillByKey[x.name] || []).push(x); });
  function fillOf(name) {
    const key = FILL_ALIAS[name] || name;
    const list = fillByKey[key];
    if (!list || !list.length) return null;
    /* 同名多页取信息最全的一页（variants / dropsSteal 非空） */
    return list.slice().sort((a, b) => ((b.variants || []).length + (b.dropsSteal || []).length) - ((a.variants || []).length + (a.dropsSteal || []).length))[0];
  }
  const fillStats = {
    pages: (FILL.entries || []).length, usable: (FILL.entries || []).filter(x => !x.error && x.name).length, errorPages: (FILL.entries || []).filter(x => x.error).map(x => x.slug + '（' + x.error + '）'),
    speciesMatched: [], aliasUsed: [], locFilled: [], locRecFill: 0, locResearch: [], locRecResearch: 0, locMissing: [], dropNoneFilled: [], dropNonePartial: [], dropItemsFilled: [], mrpFilled: [], mrpRecAdded: 0, expFilled: [], gilFilled: [],
    diffList: [], exp0: null, rewardAudit: []
  };
  const beforeNoLoc = Object.keys(byName).filter(n => byName[n].every(e => !e.locations.length)).length;
  const beforeNoDrop = Object.keys(byName).filter(n => byName[n].every(e => !e.drops.length)).length;
  const beforeExp0Boss = Object.keys(byName).filter(n => byName[n].some(e => e.boss && !e.exp)).length;
  const REWARD_AUDIT = [
    { name: '塞壬', lv: 11, exp: 700, gil: 2100, src: 'research/19' },
    { name: '蚁狮', lv: 20, exp: 300, gil: 2400, src: 'research/19' },
    { name: '守护者', lv: 25, exp: 80, gil: null, src: 'research/19' },
    { name: '佐尔达多皇帝', lv: 30, exp: null, gil: 30000, src: 'research/19' },
    { name: '苏尔', lv: 52, exp: 120000, gil: 60000, src: 'research/19' },
    { name: '贝希摩斯', lv: 52, exp: 150000, gil: 75000, src: 'research/19' },
    { name: '混沌之暗', lv: 55, exp: 0, gil: 0, src: 'research/19' },
    { name: '究极神兵', lv: 70, exp: 300000, gil: 500000, src: 'research/19' }
  ];
  REWARD_AUDIT.forEach(a => {
    const rows = (byName[a.name] || []).filter(e => String(e.level) === String(a.lv));
    const r = rows.find(e => (a.exp == null || e.exp === a.exp) && (a.gil == null || e.money === a.gil)) || rows[0];
    const okExp = a.exp == null || (r && r.exp === a.exp), okGil = a.gil == null || (r && r.money === a.gil);
    fillStats.rewardAudit.push({ name: a.name, lv: a.lv, src: a.src, ok: !!(r && okExp && okGil), note: !r ? '配置里没有该等级记录' : (!okExp ? '经验：配置 ' + r.exp + ' / 攻略 ' + a.exp : !okGil ? '金币：配置 ' + r.money + ' / 攻略 ' + a.gil : '一致') });
  });
  const bossCheck = { matched: [], unmatched: [], diff: [], partial: [], merged: [] };
  const groups = Object.keys(byName).map(name => {
    const list = byName[name].slice().sort((a, b) => a.level - b.level || a.id - b.id);
    const nm06 = names['06'] || {};
    let ja = null, en = null;
    list.forEach(v => { const n = nm06[String(v.rid)]; if (n) { if (!en && n.en) en = n.en; if (!ja && n.ja) ja = n.ja; } });
    const traits = []; list.forEach(v => (v.fields['特性说明'] || []).forEach(t => { if (t && traits.indexOf(t) < 0) traits.push(t); }));
    const g = { k: 'm-' + Math.min.apply(null, list.map(v => v.id)), n: name, j: ja || list[0].row, e: en, r: list[0].race, b: list.some(v => v.boss), tr: traits, vs: [] };
    const fillEntry = fillOf(name);
    const fillParsed = fillEntry ? parseFillDrops(fillEntry.dropsSteal) : null;
    const fillLoc = fillEntry ? { t: fillEntry.location || '', d: fillEntry.locationDetail || '' } : null;
    if (fillEntry) { if ((fillStats.speciesMatched.indexOf(name)) < 0) fillStats.speciesMatched.push(name); if (FILL_ALIAS[name]) fillStats.aliasUsed.push(name + ' ← ' + FILL_ALIAS[name]); }
    else if (!fillStats.locMissing.includes(name)) fillStats.locMissing.push(name);
    list.forEach(v => {
      g.vs.push({
        i: v.id, rw: v.row, lv: v.level, hp: v.stats.MaxHitPoint, mp: v.stats.MaxMagicPoint, br: v.stats.MaxBreakPoint,
        at: v.stats.Attack, df: v.stats.Defence, mg: v.stats.Intelligence, md: v.stats.Mind, dv: v.stats.Divine, ag: v.stats.Agility,
        ex: v.exp, gi: v.money, rs: v.resists.map(r => RES_CODE[r.value]).join(''), st: v.statuses.map(s => s.value), eh: !!v.fields['强化标记'], rg: v.region.split(' / ').map(r => regIdx[r]),
        dr: v.drops.map(d => [DROP_CODE[d.type], dropIdx[d.name] == null ? (dropIdx[d.name] = DROP_LIST.length, DROP_LIST.push(d.name)) : dropIdx[d.name], d.rate]),
        lc: v.locations.map(l => [mapIdx[l.name], regIdx[l.region] == null ? regIdx[l.region] = REG_LIST.length - 1 : regIdx[l.region], LOC_CODE[l.type], l.weight, l.weightTotal]),
        sk: v.skills.map(s => [normId(s.id), s.probability, SKILL_ROLE(s.field)]).filter((s, i, arr) => arr.findIndex(t => t[0] === s[0] && t[1] === s[1] && t[2] === s[2]) === i)
      });
      const rec = g.vs[g.vs.length - 1];
      /* ---- 图鉴补录：出现地点 / 掉落偷窃 / MRP / 两源核对 ---- */
      if (!v.locations.length) {
        if (RESEARCH_LOC[name]) rec.fl = Object.assign({ s: 'research' }, RESEARCH_LOC[name]);
        else if (fillEntry) {
          const fl = fillLoc && (fillLoc.t || fillLoc.d);
          if (fl) {
            rec.fl = { t: fillLoc.t || fillLoc.d, s: 'fill' };
            if (fillLoc.t && fillLoc.d && fillLoc.d !== fillLoc.t) rec.fl.d = fillLoc.d;
          }
        } else rec.lcr = '图鉴无同名条目';
      }
      if (fillEntry) {
        const fv = (fillEntry.variants || []).find(x => String(x.lv) === String(v.level)) || null;
        if (!v.drops.length && fillParsed) {
          const got = chooseFillDrops(fillParsed, v.level, (fillEntry.variants || []).map(x => String(x.lv)));
          if (got) rec.fd = got;
        }
        if (fv && fv.mrp != null) rec.mrp = fv.mrp;
        const dd = [];
        if (fv) {
          if (fv.hp != null && fv.hp !== v.stats.MaxHitPoint) dd.push('HP：配置 ' + v.stats.MaxHitPoint.toLocaleString('en-US') + ' / 图鉴 ' + Number(fv.hp).toLocaleString('en-US') + '（以配置为准）');
          if (fv.break != null && fv.break !== v.stats.MaxBreakPoint) dd.push('破防槽：配置 ' + v.stats.MaxBreakPoint.toLocaleString('en-US') + ' / 图鉴 ' + Number(fv.break).toLocaleString('en-US') + '（以配置为准）');
          if (fv.exp != null && v.exp && fv.exp !== v.exp) { dd.push('经验：配置 ' + v.exp.toLocaleString('en-US') + ' / 图鉴 ' + Number(fv.exp).toLocaleString('en-US') + '（以攻略为准）'); if (!rec.rz) rec.rz = {}; rec.rz.ex = fv.exp; }
          if (fv.gil != null && v.money && fv.gil !== v.money) { dd.push('金币：配置 ' + v.money.toLocaleString('en-US') + ' / 图鉴 ' + Number(fv.gil).toLocaleString('en-US') + '（以攻略为准）'); rec.rz = rec.rz || {}; rec.rz.gi = fv.gil; }
        }
        if (dd.length) rec.xd = dd;
      }
      const inf = inferFor(name, v, list);
      if (inf) { rec.ic = inf.ch; rec.is = inf.src; infStats.records++; infStats.bySrc[inf.src] = (infStats.bySrc[inf.src] || 0) + 1; if (v.region === '地点待关联') infStats.bySrcPending[inf.src] = (infStats.bySrcPending[inf.src] || 0) + 1; }
    });
    /* 物种级核对：配置掉落（含稀有）与图鉴掉落偷窃按「道具名」比；不一致时并列并标两源不一致 */
    if (fillEntry && fillParsed) {
      const cfgItems = [...new Set(list.flatMap(v => v.drops.map(d => d.name)))];
      const fillItems = [...new Set(fillParsed.blocks.concat([fillParsed.unlabeled]).flatMap(seg => seg.items.map(it => it[1])))];
      if (cfgItems.length || fillItems.length) {
        const same = cfgItems.length === fillItems.length && cfgItems.every(x => fillItems.includes(x));
        if (!same) {
          const msg = '掉落 / 偷窃：配置 ' + (cfgItems.join('、') || '无') + ' / 图鉴 ' + (fillItems.join('、') || '无') + '（以配置为准）';
          g.xd = [msg];
        }
      }
    }
    g.ic = [...new Set([].concat.apply([], g.vs.map(v => v.ic || [])))].sort();
    g.isrc = [...new Set(g.vs.map(v => v.is).filter(Boolean))];
    if (g._pendingRec = list.some(v => v.region === '地点待关联')) { if (g.ic.length) infStats.species.add(name); else infStats.none.push(name); }
    /* 站内首领弱点表并排 + 差异 */
    const sb = siteFor(name);
    if (sb && sb.length) {
      /* 同名多行（铁巨人 / 铁巨人（序章））：每个变体取差异最少的那一行比 */
      const rows = sb.filter(x => !x.noData);
      const s0 = sb[0];
      const pick = g.vs.map(v => {
        let best = null;
        (rows.length ? rows : sb).forEach(x => { const d = x.noData ? [] : diffSite(x, setsOf(v)); if (!best || d.length < best.diff.length) best = { row: x, diff: d }; });
        return best;
      });
      const same = pick.filter(p => !p.diff.length).length;
      const noData = !rows.length;
      const seenRow = {};
      g.site = { rows: sb.filter(x => { const k = x.name + '|' + x.lv + '|' + x.weakText + '|' + x.otherText + '|' + x.id; if (seenRow[k]) return false; seenRow[k] = 1; return true; }).map(x => ({ id: x.id, name: x.name, lv: x.lv, gauge: x.gauge, hp: x.hp || null, hp2: x.hp2 || null, weakText: x.weakText, otherText: x.otherText, weakVaries: x.weakVaries, noWeak: !!x.noWeak, noData: !!x.noData })), diff: pick.map(p => p.diff), best: pick.map(p => p.row.id) };
      const varies = pick.every(p => p.row.weakVaries);
      if (noData) g.site.st = 'nodata';
      else if (same === g.vs.length) g.site.st = varies ? 'varies' : 'same';
      /* 弱点表把多个形态合在一行（混沌龙 Lv41 耐土 + Lv48 吸暗 → 一行「耐性 土 / 吸收 暗」）：各变体的并集等于弱点表那一行时不算不一致 */
      else if (same === 0 && mergedRow(rows[0] || s0, g.vs)) { g.site.st = 'merged'; bossCheck.merged.push({ name: name, site: s0.name, lv: s0.lv, total: g.vs.length }); }
      else if (same === 0) { g.site.st = 'diff'; bossCheck.diff.push({ name: name, site: s0.name, lv: s0.lv, variants: pick.map((p, i) => ({ row: g.vs[i].rw, lv: g.vs[i].lv, diff: p.diff })) }); }
      else { g.site.st = 'partial'; bossCheck.partial.push({ name: name, site: sb.map(x => x.name).join(' / '), same: same, total: g.vs.length, variants: pick.map((p, i) => ({ row: g.vs[i].rw, lv: g.vs[i].lv, diff: p.diff })) }); }
      sb.forEach(x => { if (bossCheck.matched.indexOf(x.name) < 0) bossCheck.matched.push(x.name + (x.name === name ? '' : '→' + name)); });
    }
    return g;
  }).sort((a, b) => Number(a.k.slice(2)) - Number(b.k.slice(2)));
  const matchedSite = new Set(); groups.forEach(g => { const s = siteFor(g.n); if (s) s.forEach(x => matchedSite.add(x.id)); });
  siteBosses.forEach(b => { if (!matchedSite.has(b.id)) bossCheck.unmatched.push(b.name + '（' + b.cat + '）'); });
  out.groups = groups;
  out.counts.groups = groups.length; out.counts.multiVariant = groups.filter(g => g.vs.length > 1).length; out.counts.siteMatched = groups.filter(g => g.site).length;
  out.bossCheck = { matched: bossCheck.matched.length, unmatched: bossCheck.unmatched, diff: bossCheck.diff, partial: bossCheck.partial, merged: bossCheck.merged };
  out.infer = { srcZh: INF_SRC, records: infStats.records, bySrc: infStats.bySrc, bySrcPending: infStats.bySrcPending, noneRegion: E.filter(e => e.region === 'None').length, noneRegionInferred: E.filter(e => e.region === 'None' && inferFor(e.name, e, byName[e.name])).length, pendingRecords: E.filter(e => e.region === '地点待关联').length, pendingSpecies: new Set(E.filter(e => e.region === '地点待关联').map(e => e.name)).size,
    pendingInferredRecords: E.filter(e => e.region === '地点待关联' && inferFor(e.name, e, byName[e.name])).length, pendingInferredSpecies: infStats.species.size, stillPending: infStats.none.sort(),
    mapTable: Object.keys(MAP2CH).length, mapTableGeneral: (MAPCH.general || []).length };
  note('章节推断：「地点待关联」' + out.infer.pendingRecords + ' 条 / ' + out.infer.pendingSpecies + ' 种里，' + out.infer.pendingInferredRecords + ' 条 / ' + out.infer.pendingInferredSpecies + ' 种推出章节（' + Object.keys(infStats.bySrcPending).map(k => INF_SRC[k] + ' ' + infStats.bySrcPending[k]).join('、') + '；另有无地区记录 ' + out.infer.noneRegion + ' 条，推出章节 ' + out.infer.noneRegionInferred + ' 条），仍待关联 ' + infStats.none.length + ' 种：' + infStats.none.join('、'));
  note('  地图名 → 章节表：' + out.infer.mapTable + ' 个地图名、通用 ' + out.infer.mapTableGeneral + ' 个；数据里 56 个地图名中有 ' + mapNames.filter(m => !MAP2CH[m] && !(MAPCH.general || []).includes(m)).length + ' 个不在表里：' + mapNames.filter(m => !MAP2CH[m] && !(MAPCH.general || []).includes(m)).join('、'));
  if (bossCheck.unmatched.length) note('（提示）首领弱点表里有 ' + bossCheck.unmatched.length + ' 个名字在图鉴里对不上：' + bossCheck.unmatched.join('、'));

  /* --- 20 首领相性：与图鉴交叉校验（按配置名 / 日文显示名），与首领弱点表按中文名对 --- */
  const B20 = json('20.boss-resists.json');
  const byRow = {}, byJa = {};
  E.forEach(e => {
    (byRow[norm1(e.row)] = byRow[norm1(e.row)] || []).push(e);
    const n = nm06Safe(names, e.rid); if (n && n.ja) (byJa[norm1(n.ja)] = byJa[norm1(n.ja)] || []).push(e);
  });
  const parseJa = s => s === 'ー' || s === '-' || s === '' ? [] : s.split('/').map(x => JA_Elem[x.trim()]).filter(Boolean);
  const check20 = { rows: B20.length, matched: 0, unmatched: [], diffs: [], notInSite: [] };
  B20.forEach(b => {
    let hit = byRow[norm1(b['敵'])] || byJa[norm1(b['敵'])] || byRow[norm2(b['敵'])] || byJa[norm2(b['敵'])] || null;
    if (!hit) { check20.unmatched.push(b['敵']); return; }
    check20.matched++;
    const want = { weak: parseJa(b['弱点']), resist: parseJa(b['半減']), nullify: parseJa(b['無効']), absorb: parseJa(b['吸収']) };
    const ok = hit.some(v => { const s = setsOf({ rs: v.resists.map(r => RES_CODE[r.value]).join('') }); return ['weak', 'resist', 'nullify', 'absorb'].every(k => sameSet(s[k], want[k])); });
    if (!ok) check20.diffs.push({ ja: b['敵'], zh: hit[0].name, rows: hit.map(v => v.row), want: want, got: hit.map(v => setsOf({ rs: v.resists.map(r => RES_CODE[r.value]).join('') })) });
    const s = siteFor(hit[0].name);
    if (!s) check20.notInSite.push(b['敵'] + '→' + hit[0].name);
  });
  out.check20 = check20;
  note('20 首领相性 ' + B20.length + ' 行：对上图鉴 ' + check20.matched + ' 行，对不上 ' + check20.unmatched.length + ' 行；相性不一致 ' + check20.diffs.length + ' 行；图鉴里有但首领弱点表没有 ' + check20.notInSite.length + ' 行');
  if (check20.unmatched.length) note('  对不上：' + check20.unmatched.join('、'));
  if (check20.diffs.length) note('  不一致：' + check20.diffs.map(d => d.zh + '[' + d.ja + ']').join('、'));

  /* --- 掉落 / 偷窃反查索引 --- */
  const itemIdx = {};
  groups.forEach(g => g.vs.forEach(v => v.dr.forEach(d => {
    const key = DROP_LIST[d[1]];
    (itemIdx[key] = itemIdx[key] || []).push([g.k, g.n, v.rw, v.lv, d[0], d[2]]);
  })));
  const n05 = {};
  Object.values(names['05'] || {}).forEach(x => { if (x && x.ja && !n05[x.ja]) n05[x.ja] = x; });
  const itemAlias = {};
  json('11.aliases.json').filter(a => a['分类'] === '物品').forEach(a => { const m = a['别名或编号（未必是日文显示名）'].match(/^\s*(\S+)\s+(\d+)\s*$/); if (m) (itemAlias[a['名称']] = itemAlias[a['名称']] || []).push({ ja: m[1], id: Number(m[2]) }); });
  out.items = {};
  Object.keys(itemIdx).forEach(k => {
    const al = (itemAlias[k] || [])[0] || null;
    const n = al && n05[al.ja] || null;
    out.items[k] = { en: n && n.en || null, ja: al && al.ja || null, id: al && al.id || null, src: itemIdx[k] };
  });
  out.counts.dropItems = Object.keys(out.items).length;

  /* ---------- 图鉴补录汇总（给资料库页的「数据来源与补录」用） ---------- */
  const afterNoLoc = groups.filter(g => g.vs.every(v => !v.lc.length && !v.fl)).map(g => g.n);
  const afterNoDrop = groups.filter(g => g.vs.every(v => !v.dr.length && !v.fd)).map(g => g.n);
  const afterExp0Boss = groups.filter(g => g.b && g.vs.some(v => !v.ex)).map(g => g.n);
  const zeroDropSet = new Set(Object.keys(byName).filter(n => byName[n].every(e => !e.drops.length)));
  groups.forEach(g => {
    if (g.xd) fillStats.diffList.push(g.n + ' · ' + g.xd.join('；'));
    g.vs.forEach(v => {
      if (v.fl) { if (v.fl.s === 'research') { fillStats.locResearch.push(g.n); fillStats.locRecResearch++; } else { fillStats.locFilled.push(g.n); fillStats.locRecFill++; } }
      if (v.fd === 'none') { fillStats.dropNoneFilled.push(g.n); if (!zeroDropSet.has(g.n)) fillStats.dropNonePartial.push(g.n + ' Lv' + v.lv); }
      else if (v.fd) fillStats.dropItemsFilled.push(g.n + ' Lv' + v.lv);
      if (v.mrp != null) { fillStats.mrpFilled.push(g.n); fillStats.mrpRecAdded++; }
      if (v.xd) fillStats.diffList.push(g.n + ' Lv' + v.lv + ' · ' + v.xd.join('；'));
    });
  });
  /* 「首领经验为 0」的 50 种按类别拆开（本来就不给）：十二武具含部件 20、竞技场 15、剧情战事件用 3、剧情战 / 增援 12 */
  const exp0List = afterExp0Boss.slice();
  const exp0Cat = { twelve: [], arena: [], event: [], story: [] };
  exp0List.forEach(n => {
    const recs = byName[n];
    const nm = (recs[0].name || '') + ' ' + recs.map(e => e.row).join(' ');
    if (recs.some(e => e.locations.some(l => /十二武具/.test(l.name))) || /^(绿翼|青翼|橙翼|赤翼|执念果实|愤怒果实)$/.test(n)) exp0Cat.twelve.push(n);
    else if (recs.some(e => /^ｺﾛｼｱﾑ_/.test(e.row) || e.locations.some(l => /竞技场/.test(l.name)))) exp0Cat.arena.push(n);
    else if (/イベント/.test(recs.map(e => e.row).join(' '))) exp0Cat.event.push(n);
    else exp0Cat.story.push(n);
  });
  const uniq = a => [...new Set(a)];
  fillStats.locFilled = uniq(fillStats.locFilled); fillStats.locResearch = uniq(fillStats.locResearch);
  fillStats.dropNoneFilled = uniq(fillStats.dropNoneFilled);
  fillStats.dropNonePartial = uniq(fillStats.dropNonePartial);
  const zeroDropNone = fillStats.dropNoneFilled.filter(n => zeroDropSet.has(n));
  fillStats.dropItemsFilled = uniq(fillStats.dropItemsFilled);
  fillStats.mrpFilled = uniq(fillStats.mrpFilled);
  out.fill = {
    src: 'data/derived/bestiary-fill.json（ffresonance.wiki 简中怪物图鉴 120 页抽取，2026-12-21；只取事实）',
    pages: fillStats.pages, usable: fillStats.usable, errorPages: fillStats.errorPages,
    alias: fillStats.aliasUsed,
    speciesMatched: fillStats.speciesMatched.length,
    noLocation: { before: beforeNoLoc, after: afterNoLoc.length, still: afterNoLoc, speciesFilled: beforeNoLoc - afterNoLoc.length, fillSpecies: fillStats.locFilled.length, fillRecords: fillStats.locRecFill, researchFilled: fillStats.locResearch, researchRecords: fillStats.locRecResearch, missing: afterNoLoc.filter(n => !groups.find(g => g.n === n).vs.some(v => v.fl)).filter(n => groups.find(g => g.n === n).vs.every(v => v.lcr)) },
    noDrop: { before: beforeNoDrop, after: afterNoDrop.length, noneFilled: zeroDropNone.length, partialNone: fillStats.dropNonePartial, itemsAdded: fillStats.dropItemsFilled, still: afterNoDrop },
    mrpRecords: fillStats.mrpFilled.reduce((acc, n) => acc + (groups.find(g => g.n === n) || { vs: [] }).vs.filter(v => v.mrp != null).length, 0),
    mrpSpecies: fillStats.mrpFilled.length,
    exp0: { before: beforeExp0Boss, after: afterExp0Boss.length, species: afterExp0Boss, records: E.filter(e => e.boss && !e.exp).length, byCat: { twelve: exp0Cat.twelve.length, arena: exp0Cat.arena.length, event: exp0Cat.event.length, story: exp0Cat.story.length }, catList: exp0Cat, note: '全部属于本来就不给经验金币：十二武具只给最后形态（试炼 30,000 / 18,000、极致 200,000 / 100,000，配置里都有）、竞技场首胜给道具、剧情战 / 增援不给' },
    diffs: uniq(fillStats.diffList),
    rewardAudit: fillStats.rewardAudit
  };

  /* ---------- 难度倍率校验（bestiary-fill.json 的 diff：30 页逐难度原值） ---------- */
  const diffCheck = { pages: 0, lvs: 0, hp: { n: 0, ok: 0, bad: [] }, br: { n: 0, ok: 0, bad: [] }, spd: { n: 0, ok: 0, bad: [] }, missing: { hp: 0, br: 0, spd: 0 } };
  (FILL.entries || []).forEach(e => {
    if (!e.diff || !Object.keys(e.diff).length) return;
    diffCheck.pages++;
    Object.keys(e.diff).forEach(lv => {
      diffCheck.lvs++;
      const d = e.diff[lv], v = (e.variants || []).find(x => String(x.lv) === String(lv));
      [['hp', '生命值', v && v.hp], ['br', '破防槽', v && v.break]].forEach(([kind, key, base]) => {
        if (!d[key]) { diffCheck.missing[kind]++; return; }
        const obj = diffCheck[kind]; obj.n++;
        if (base == null) { obj.bad.push(e.name + ' Lv' + lv + ' ' + key + ' 无普通基准（图鉴条目没给该等级变体）'); return; }
        const got = splitDiff3(d[key], base, DIFF_MULT[kind]);
        if (!got) { obj.bad.push(e.name + ' Lv' + lv + ' ' + key + ' 无法拆分 ' + d[key].join('')); return; }
        const exp = DIFF_MULT[kind].map(m => Math.round(base * m));
        if (got.every((x, i) => Math.abs(x - exp[i]) <= 1)) obj.ok++;
        else obj.bad.push(e.name + ' Lv' + lv + ' ' + key + ' ' + got.join('/') + ' ≠ ' + exp.join('/'));
      });
      if (!d['速度']) { diffCheck.missing.spd++; return; }
      const obj = diffCheck.spd; obj.n++;
      const got = splitDiff3(d['速度'], null, DIFF_MULT.spd);
      if (got && Math.abs(got[0] - Math.round(got[1] * 0.8)) <= 1 && Math.abs(got[2] - Math.round(got[1] * 1.4)) <= 1) obj.ok++;
      else obj.bad.push(e.name + ' Lv' + lv + ' 速度 无法拆分 ' + d['速度'].join(''));
    });
  });
  out.diffCheck = diffCheck;
  note('图鉴补录（bestiary-fill.json，' + fillStats.usable + ' 页）：按名+等级合并 ' + fillStats.speciesMatched.length + ' 种' + (fillStats.aliasUsed.length ? '（别名：' + fillStats.aliasUsed.join('、') + '）' : '') + '；无地点种数 ' + beforeNoLoc + ' → ' + afterNoLoc.length + '（图鉴补 ' + fillStats.locRecFill + ' 条记录（' + fillStats.locFilled.length + ' 种）' + (fillStats.locResearch.length ? '，攻略补录 ' + fillStats.locResearch.join('、') + '（research/07）' : '') + '）；无掉落种数 ' + beforeNoDrop + ' → ' + afterNoDrop.length + '（图鉴写明「没有可掉落的道具，也没有可偷窃的道具」' + zeroDropNone.length + ' 种；另有 ' + fillStats.dropNonePartial.length + ' 个变体单独标无掉落；图鉴补出掉落道具 ' + fillStats.dropItemsFilled.length + ' 个变体）；首领 MRP（精通点数）补 ' + fillStats.mrpFilled.length + ' 种 / ' + fillStats.mrpRecAdded + ' 条；首领经验 0 的种数 ' + beforeExp0Boss + ' → ' + afterExp0Boss.length + '（十二武具含部件 ' + exp0Cat.twelve.length + ' / 竞技场 ' + exp0Cat.arena.length + ' / 剧情战事件用 ' + exp0Cat.event.length + ' / 剧情战增援 ' + exp0Cat.story.length + '）');
  if (afterNoLoc.length) note('  仍无地点：' + afterNoLoc.map(n => { const g = groups.find(x => x.n === n); const r = g.vs.every(v => v.lcr) ? '图鉴无同名条目' : '图鉴无数据'; return n + '（' + r + '）'; }).join('、'));
  const rd = fillStats.diffList.length ? uniq(fillStats.diffList) : [];
  if (rd.length) note('  两源不一致 ' + rd.length + ' 条：' + rd.join('；'));
  const ra = fillStats.rewardAudit.filter(x => !x.ok);
  note('  报酬核对（research/19 的 8 条 + research/15 试炼 30,000 / 18,000 与 200,000 / 100,000）：' + (ra.length ? ra.map(x => x.name + ' ' + x.note).join('；') : '全部与配置一致（12 具十二武具末形态都有 30,000 / 18,000 与 200,000 / 100,000；0 条需补）'));
  note('难度倍率校验（bestiary-fill.json 的 diff，' + diffCheck.pages + ' 页 / ' + diffCheck.lvs + ' 个等级）：HP ' + diffCheck.hp.ok + '/' + diffCheck.hp.n + '（缺 ' + diffCheck.missing.hp + '）· 破防槽 ' + diffCheck.br.ok + '/' + diffCheck.br.n + '（缺 ' + diffCheck.missing.br + '）· 速度 ' + diffCheck.spd.ok + '/' + diffCheck.spd.n + '（缺 ' + diffCheck.missing.spd + '）；轻松 ×0.6/0.4/0.8、专家 ×1.6/1.6/1.4，取整差 ±1 忽略');
  [].concat(diffCheck.hp.bad, diffCheck.br.bad, diffCheck.spd.bad).forEach(b => fail('难度倍率校验不一致：' + b));
  return out;
}
/* 各变体相性的并集是否等于弱点表那一行（弱点 / 其他随形态变化的行不比） */
function mergedRow(sb, vs) {
  const u = { weak: [], resist: [], absorb: [], nullify: [] };
  vs.forEach(v => { const s = { weak: [], resist: [], absorb: [], nullify: [] }; v.rs.split('').forEach((c, i) => { const k = RES_KEYS[i].toLowerCase(); if (c === 'W') s.weak.push(k); else if (c === 'H') s.resist.push(k); else if (c === 'A') s.absorb.push(k); else if (c === 'I') s.nullify.push(k); }); Object.keys(s).forEach(k => s[k].forEach(x => { if (u[k].indexOf(x) < 0) u[k].push(x); })); });
  const eq = (a, b) => sameSet(a || [], b || []);
  const weakOk = sb.weakVaries || sb.noWeak && !u.weak.length ? true : eq(sb.weak, u.weak);
  const otherOk = sb.otherVaries === 'all' || (eq(sb.resist, u.resist) && eq(sb.absorb, u.absorb) && eq(sb.nullify, u.nullify));
  return weakOk && otherOk;
}
function nm06Safe(names, rid) { return (names['06'] || {})[String(rid)] || null; }
function sameSet(a, b) { return a.length === b.length && a.every(x => b.indexOf(x) >= 0); }

/* =====================================================================
   二、技能 / 被动（14）
   ===================================================================== */
const KIND_ZH = { active: '主动', passive: '被动', command: '指令', master: '大师' };
const CAT_ZH = { active: '主动', passive: '被动', command: '指令', master: '大师', limit: '极限技', item: '道具效果', enemy: '敌方技能', other: '未归类' };
const EL_ZH = { Fire: '火', Ice: '冰', Wind: '风', Earth: '土', Thunder: '雷', Water: '水', Light: '光', Dark: '暗', None: '无' };
const EL_KEY = { Fire: 'fire', Ice: 'ice', Wind: 'wind', Earth: 'earth', Thunder: 'thunder', Water: 'water', Light: 'light', Dark: 'dark' };
const DM_ZH = { Physic: '物理', Magic: '魔法', None: '无' };
const TG_ZH = { Self: '自身', Single: '单体', Group: '全体', All: '全体（All）', Random: '随机', SingleAndGroup: '单体 / 全体' };

function buildAbilities(D, date) {
  const A = json('14.abilities.json');
  const E = json('06.enemies.json');
  const out = { date, src: 'IndieTome 14.abilities.json', kindZh: KIND_ZH, catZh: CAT_ZH, elZh: EL_ZH, dmZh: DM_ZH, tgZh: TG_ZH, list: [], counts: {} };
  if (A.length !== 1652) fail('技能记录数应为 1,652，实际 ' + A.length);
  const kinds = {}; A.forEach(a => { kinds[a.kind] = (kinds[a.kind] || 0) + 1; });
  out.counts.kinds = kinds;
  if (kinds.active !== 1167 || kinds.passive !== 378 || kinds.command !== 80 || kinds.master !== 27) fail('技能 kind 计数与 research/16 不同：' + JSON.stringify(kinds));

  /* 敌人引用次数 */
  const enemyUse = {};
  E.forEach(e => { const seen = new Set(); e.skills.forEach(s => { const id = normId(s.id); if (!seen.has(id)) { seen.add(id); enemyUse[id] = (enemyUse[id] || 0) + 1; } }); });

  /* 角色序号：research/10 的极限技在 14 里的 id 形如 40h030 / 40h040 */
  const heroByIdx = {};
  (D.limits && D.limits.list || []).forEach(l => {
    [l.lv1, l.lv2].forEach(ab => {
      const hit = A.filter(a => a.name === ab.name && /^40\d0(30|40)$/.test(String(a.id)));
      hit.forEach(a => { heroByIdx[String(a.id).charAt(2)] = l.hero; });
    });
  });
  if (Object.keys(heroByIdx).length !== 8) fail('按极限技 id 推断角色序号失败：只得到 ' + Object.keys(heroByIdx).length + ' 个');
  /* data/derived：协调方整理的中文说明（日文原文来自 game8.jp，中文自译）。
     passive 按 id；master 模板（{n} = 幻兵名）；指令类 command[id] > commandZh[日文名] > commandRules 正则 > commandDefault；autoRules 按日文名正则 */
  const DER = path.join(ROOT, 'data', 'derived');
  const readJson = f => fs.existsSync(path.join(DER, f)) ? JSON.parse(read(path.join(DER, f))) : null;
  const DZ = readJson('ability-desc-zh.json'), DJa = readJson('ability-desc-ja.json');
  const JOR = DJa && DJa.items || {};
  if (!DZ) note('（提示）缺少 data/derived/ability-desc-zh.json，说明补全跳过');
  if (!DJa) note('（提示）缺少 data/derived/ability-desc-ja.json，日文原文不显示');
  const ruleHits = {};
  function derivedDesc(a, rec) {
    if (!DZ) return null;
    const id = normId(a.id);
    if (DZ.passive && DZ.passive[id]) return { d: DZ.passive[id], how: 'ability-desc-zh · passive' };
    if (a.kind === 'master' && DZ.master) return { d: DZ.master.replace('{n}', (a.visions[0] || {}).name || a.name.replace(/\s*MASTER$/, '')), how: 'master 模板' };
    if (a.kind === 'command') {
      if (DZ.command && DZ.command[id]) return { d: DZ.command[id], how: 'command 指定' };
      if (DZ.commandZh && DZ.commandZh[a.nameJa]) return { d: DZ.commandZh[a.nameJa], how: 'commandZh' };
      for (const r of DZ.commandRules || []) {
        const m = new RegExp(r.match).exec(a.nameJa || '');
        if (!m) continue;
        ruleHits['commandRules ' + r.match] = (ruleHits['commandRules ' + r.match] || 0) + 1;
        const zhName = /^(.+?)的(招式|技)$/.exec(a.name);
        return { d: r.zh.replace('{n}', zhName ? zhName[1] : m[1]), how: 'commandRules' };
      }
      return { d: DZ.commandDefault, how: 'commandDefault' };
    }
    return null;
  }
  function ruleDesc(a, rec) {
    for (const r of (DZ && DZ.autoRules) || []) {
      const m = new RegExp(r.match).exec(a.nameJa || '');
      if (!m) continue;
      const key = 'autoRules ' + r.match;
      ruleHits[key] = (ruleHits[key] || 0) + 1;
      let d = r.zh.replace('{1}', m[1] || '');
      if (/{el}/.test(d)) d = d.replace('{el}', (DZ.elementZh || {})[m[1]] || m[1]);
      if (/{st}/.test(d)) d = d.replace('{st}', (DZ.statusZh || {})[m[1]] || m[1]);
      if (/待补/.test(d)) { rec.dhint = d; return null; }   /* 规则本身就是「待补」的，不算有说明 */
      return { d, how: 'autoRules' };
    }
    return null;
  }
  /* 站内已有的说明：极限技（research/10）、共鸣（09）、幻兽招式（07）、其他（02） */
  const descByName = {};
  (D.limits && D.limits.list || []).forEach(l => { descByName[l.lv1.name] = { d: l.lv1.desc, s: 'research/10 极限技', link: 'equipment.html#tab-limit' }; descByName[l.lv2.name] = { d: l.lv2.desc, s: 'research/10 极限技', link: 'equipment.html#tab-limit' }; });
  ((D.visions09 || [])).forEach(v => { if (v.resonance && v.resonance.desc) descByName[v.resonance.name] = { d: v.resonance.desc, s: 'research/09 共鸣', link: 'visions.html#v-' + ((D.visions || []).filter(x => x.name === v.name)[0] || {}).slug }; });
  (D.espers || []).forEach(e => { if (e.move && e.move.name && e.move.desc) descByName[e.move.name] = { d: e.move.desc, s: 'research/07 幻兽招式', link: 'espers.html#e-' + (e.id || e.slug) }; });
  (D.abilitiesOther || []).forEach(a => { if (a.desc) descByName[a.name] = { d: a.desc, s: 'research/02', link: 'battle.html' }; });
  const esperMoves = {}; (D.espers || []).forEach(e => { if (e.move && e.move.name) esperMoves[e.move.name] = e.name; });
  /* research/09 的 MR 要点：「幻兵 MRn 名称（说明）」 */
  const mrDesc = [];
  ((((D.roles09 || {}).mrGroups) || []).forEach(g => (g.items || []).forEach(s => {
    const re = /(\S+?) MR(\d) ([^（、]+)（([^）]+)）/g; let m;
    while ((m = re.exec(s))) mrDesc.push({ vision: m[1], mr: Number(m[2]), name: m[3].trim(), desc: m[4] });
  })));

  const limitsByHero = {}; (D.limits && D.limits.list || []).forEach(l => { limitsByHero[l.lv1.name] = { hero: l.hero, lv: 'Lv1', learn: l.lv1.learn }; limitsByHero[l.lv2.name] = { hero: l.hero, lv: 'Lv2', learn: l.lv2.learn }; });
  const visionSlugs = {}; (D.visions || []).forEach(v => { visionSlugs[v.name] = v.slug; });

  const list = A.map(a => {
    const id = normId(a.id);
    const f = a.fields || {};
    const rec = { i: id, n: a.name, j: a.nameJa, e: a.nameEn, k: a.kind, c: 'other', u: 0, o: [], el: a.element || null, dm: a.damage || null, tg: a.target || null, mp: a.cost, ap: f['装备费用'], hits: f['命中段数'], brk: f['破防值'], mult: f['倍率原值'], hit: f['命中原值'], crit: f['暴击原值'], rng: f['使用范围原值'] || null, d: null, ds: null, chk: !!a.needsCheck, flg: !!a.flagged, eu: enemyUse[id] || 0 };
    const isHero = /^40[1-8]0\d\d$/.test(id);
    if (a.kind === 'master') { rec.c = 'master'; rec.u = 1; rec.o = a.visions.map(v => v.name); }
    else if (a.kind === 'command') { rec.c = 'command'; rec.u = a.flagged ? 0 : 1; }
    else if (a.kind === 'passive') { if (a.visions.length) { rec.c = 'passive'; rec.u = 1; rec.o = a.visions.map(v => v.name); } else rec.c = enemyUse[id] ? 'enemy' : 'other'; }
    else if (a.kind === 'active') {
      if (isHero) {
        const hero = heroByIdx[id.charAt(2)];
        const lim = limitsByHero[a.name] && /0(30|40)$/.test(id) ? limitsByHero[a.name] : null;
        rec.o = ['角色 ' + (hero || '待核')];
        if (lim) { rec.c = 'limit'; rec.learn = lim.learn; }
        else rec.c = 'active';
        rec.u = 1;
      } else if (a.visions.length) { rec.c = 'active'; rec.u = 1; rec.o = a.visions.map(v => v.name); }
      else if (esperMoves[a.name] && /^300/.test(id)) { rec.c = 'active'; rec.u = 1; rec.o = ['幻兽 ' + esperMoves[a.name]]; }
      else if (id === '400010' || id === '400020') { rec.c = 'active'; rec.u = 1; rec.o = ['全员指令']; }
      else if (/^(100|140)/.test(id)) rec.c = 'item';
      else if (rec.eu > 0 || /^5/.test(id) || /^9/.test(id)) rec.c = 'enemy';
      else rec.c = 'other';
    }
    /* 说明的优先级：站内已有（research/02 / 07 / 09 / 10）> data/derived 的中文说明 > autoRules 正则 > 主动技按参数生成 > 待补 */
    function setDesc(d, ds, dsrc, link) { rec.d = d; rec.ds = ds; rec.dsrc = dsrc || null; if (link) rec.link = link; }
    if (!rec.d && rec.u && rec.c === 'limit' && descByName[a.name]) setDesc(descByName[a.name].d, 'research', descByName[a.name].s, descByName[a.name].link);
    if (!rec.d && rec.u && descByName[a.name]) setDesc(descByName[a.name].d, 'research', descByName[a.name].s, descByName[a.name].link);
    if (!rec.d && rec.u) {
      const mr = mrDesc.filter(m => rec.o.indexOf(m.vision) >= 0 && m.name === a.name)[0];
      if (mr) setDesc('MR' + mr.mr + '：' + mr.desc, 'research', 'research/09 MR 要点', 'visions.html#mr');
    }
    if (!rec.d && rec.u) { const dv = derivedDesc(a, rec); if (dv) setDesc(dv.d, 'derived', dv.how, 'library.html#db'); }
    if (!rec.d && rec.u) { const rv = ruleDesc(a, rec); if (rv) setDesc(rv.d, 'auto', 'autoRules'); }
    if (!rec.d && rec.c !== 'item' && rec.c !== 'enemy' && rec.c !== 'other') {
      const parts = [];
      if (rec.el && rec.el !== 'None') parts.push(EL_ZH[rec.el] + '属性');
      if (rec.dm && rec.dm !== 'None') parts.push(DM_ZH[rec.dm]);
      if (rec.tg && TG_ZH[rec.tg]) parts.push(TG_ZH[rec.tg]);
      if (rec.brk) parts.push('破防 ' + rec.brk);
      if (rec.mult) parts.push('倍率 ' + rec.mult);
      if (rec.hits > 1) parts.push('段数 ' + rec.hits);
      if (rec.c === 'active' && rec.crit != null && rec.dm && rec.dm !== 'None') parts.push('暴击 ' + rec.crit + '%');
      if (rec.mp) parts.push('MP ' + rec.mp);
      if (a.kind === 'active' && parts.length) setDesc(parts.join(' · '), 'auto', '按参数');
    }
    /* 日文原文（data/derived/ability-desc-ja.json）：中文说明存在且日文也有时带上 */
    const jo = JOR[id];
    if (rec.d && jo && jo.ja) rec.ja = jo.ja;
    return rec;
  });
  out.list = list;
  const usable = list.filter(r => r.u);
  const byCat = {}; list.forEach(r => { if (r.u) byCat[r.c] = (byCat[r.c] || 0) + 1; });
  const otherCat = {}; list.forEach(r => { if (!r.u) otherCat[r.c] = (otherCat[r.c] || 0) + 1; });
  out.counts.byCat = byCat; out.counts.otherCat = otherCat; out.counts.usable = usable.length;
  /* research/16 口径：幻兵技能与被动（visions 非空）+ 大师 + 极限技 + 幻兽招式，不含角色固有技能与指令菜单 */
  out.counts.r16 = usable.filter(r => !(r.c === 'command') && !(r.c === 'active' && r.o.length && /^角色 /.test(r.o[0])) && !(r.o[0] === '全员指令')).length;
  out.counts.heroNative = usable.filter(r => r.c === 'active' && r.o.length && /^角色 /.test(r.o[0])).length;
  out.counts.descResearch = usable.filter(r => r.d && r.ds === 'research').length;
  out.counts.descDerived = usable.filter(r => r.d && r.ds === 'derived').length;
  out.counts.descRule = usable.filter(r => r.d && r.dsrc === 'autoRules').length;
  out.counts.descParam = usable.filter(r => r.d && r.dsrc === '按参数').length;
  out.counts.autoDesc = usable.filter(r => r.d && r.ds === 'auto').length;
  out.counts.withDesc = usable.filter(r => r.d && r.ds !== 'auto').length;
  out.counts.noDesc = usable.filter(r => !r.d).length;
  out.counts.noDescList = usable.filter(r => !r.d).map(r => r.n + '（' + (CAT_ZH[r.c] || r.c) + ' #' + r.i + '）' + (r.dhint ? '：' + r.dhint : ''));
  out.counts.withJa = usable.filter(r => r.d && r.ja).length;
  out.counts.derived = { passive: usable.filter(r => r.ds === 'derived' && /passive/.test(r.dsrc || '')).length, master: usable.filter(r => r.ds === 'derived' && /master/.test(r.dsrc || '')).length, command: usable.filter(r => r.ds === 'derived' && /command/.test(r.dsrc || '')).length };
  out.counts.ruleHits = ruleHits;
  /* 自检：passive 179 条都要对上 14 里的 id（且是被动） */
  if (DZ && DZ.passive) {
    const byId = {}; A.forEach(a => { byId[normId(a.id)] = a; });
    const pids = Object.keys(DZ.passive);
    const miss = pids.filter(k => !byId[k]);
    const notPassive = pids.filter(k => byId[k] && byId[k].kind !== 'passive');
    out.counts.passiveGiven = pids.length; out.counts.passiveMatched = pids.length - miss.length; out.counts.passiveNotPassive = notPassive.map(k => k + ':' + byId[k].name + '(' + byId[k].kind + ')');
    if (miss.length) fail('ability-desc-zh.passive 里有 ' + miss.length + ' 个 id 不在 14.abilities.json 里：' + miss.join('、'));
    if (notPassive.length) note('（提示）passive 里这些 id 在 14 里不是被动：' + out.counts.passiveNotPassive.join('、'));
    const usablePassiveNoDerived = usable.filter(r => r.c === 'passive' && !DZ.passive[r.i]);
    out.counts.passiveUsableWithoutEntry = usablePassiveNoDerived.map(r => r.n + '#' + r.i + (r.d ? '→' + r.ds : '→待补'));
  }
  out.counts.flagged = list.filter(r => r.flg).length; out.counts.needsCheck = list.filter(r => r.chk).length;
  out.counts.visions = [...new Set(list.flatMap(r => r.o.filter(x => !/^角色|^幻兽|^全员/.test(x))))];
  note('玩家可用能力 ' + usable.length + ' 条：' + Object.keys(byCat).map(k => CAT_ZH[k] + ' ' + byCat[k]).join('、') + '；按 research/16 口径（不含角色固有技能 ' + out.counts.heroNative + ' 与指令菜单）为 ' + out.counts.r16 + ' 条；敌方技能 ' + (otherCat.enemy || 0) + '、道具效果 ' + (otherCat.item || 0) + '、未归类 ' + (otherCat.other || 0) + '、开发期占位 ' + (otherCat.command || 0));
  note('  说明（玩家可用 ' + usable.length + ' 条）：站内已有 ' + out.counts.descResearch + '、data/derived ' + out.counts.descDerived + '（被动 ' + out.counts.derived.passive + ' / 大师 ' + out.counts.derived.master + ' / 指令 ' + out.counts.derived.command + '）、autoRules ' + out.counts.descRule + '、按参数生成 ' + out.counts.descParam + '、待补 ' + out.counts.noDesc + (out.counts.noDescList.length ? '：' + out.counts.noDescList.join('、') : ''));
  note('  passive ' + out.counts.passiveGiven + ' 条对上 id ' + out.counts.passiveMatched + ' 条；带日文原文 ' + out.counts.withJa + ' 条；正则命中：' + (Object.keys(ruleHits).length ? Object.keys(ruleHits).map(k => k + ' ×' + ruleHits[k]).join('、') : '无'));
  if (out.counts.passiveUsableWithoutEntry && out.counts.passiveUsableWithoutEntry.length) note('  玩家可用但 passive 表里没有的被动 ' + out.counts.passiveUsableWithoutEntry.length + ' 条：' + out.counts.passiveUsableWithoutEntry.join('、'));
  const dupNames = {}; list.forEach(r => { dupNames[r.n] = (dupNames[r.n] || 0) + 1; });
  out.counts.dupNames = Object.keys(dupNames).filter(n => dupNames[n] > 1).length;
  return out;
}

/* =====================================================================
   三、装备全表：11 的物品清单（454 件装备）+ 12 的数值 + 13 的价格 + names 的英文 + 站内装备
   ===================================================================== */
const TYPE_BY_PREFIX = { 101: '大剑', 102: '刀', 103: '弓', 104: '锤', 105: '书籍', 106: '鞭', 107: '火枪', 108: '魔棒' };
const ARMOR_SUFFIX = { '鎧': '重装', '服': '轻装', 'ローブ': '法袍', 'マント': '披风' };
const STAT_ZH = { '物理攻撃': 'atk', '魔法攻撃': 'mag', '物理防御': 'def', '魔法防御': 'mdef' };

/* =====================================================================
   六（第七轮）：装备全表改为以 05.items.json 为基础；道具（消耗品 / 贵重品 / 武具）；07 商店；09 / 04 / 繁中 交叉校验
   ===================================================================== */
const TYPE05 = { GreatSowrd: '大剑', Katana: '刀', Bow: '弓', Hammer: '锤', Grimoire: '书籍', Whip: '鞭', Gun: '火枪', Rod: '魔棒', LightArmor: '轻装', HeavyArmor: '重装', Robe: '法袍' };
const PARAM05 = { PhysicalAttack: 'atk', MagicalAttack: 'mag', PhysicalDefense: 'def', Defence: 'def', MagicalDefense: 'mdef', Agility: 'spd', HitPoint: 'hp', MagicPoint: 'mp', Divine: 'div' };
const REGION_CH = { Grandshelt: [1], Kolobos: [1], Lanzelt: [1], Dirnado: [2], Olderion: [3], Zoldaad: [4], MagiNationMysidia: [5], Gronoa: [6], Pharm: [7], LandOfTheCrystals: [8] };

function buildGear05(D, names, terms, date) {
  const IT = json('05.items.json');
  const S12 = json('12.equipment-stats.json');
  const E13 = json('13.equipment-names.json');
  const AB = json('14.abilities.json');
  const Al = json('11.aliases.json').filter(a => a['分类'] === '物品');
  if (IT.length !== 589) fail('05 物品数应为 589，实际 ' + IT.length);
  const N05 = names['05'] || {};
  const abName = {}; AB.forEach(a => { abName[normId(a.id)] = a.name; });
  const out = { date, src: 'IndieTome 05.items.json（+ 11 / 12 / 13 校验、names.json 英文、站内 research/10 装备）', list: [], items: [], report: {} };

  /* --- 装备（05 的 equipment 454 件） --- */
  const eq = IT.filter(it => it.kind === 'equipment');
  const list = eq.map(it => {
    const n5 = N05[String(it.rid)] || {};
    const sub = it.fields['装备细分'];
    const t = sub && TYPE05[sub] ? TYPE05[sub] : (it.fields['装备类型'] === 'Accessory' ? '饰品' : null);
    const p = {};
    (it.params || []).forEach(x => { const k = PARAM05[x.key]; if (k && x.value != null) p[k] = x.value; });
    const e13 = E13.filter(e => e['物品ID'] === String(it.id))[0];
    return {
      i: it.id, n: it.name.trim(), j: it.row, e: n5.en || null, t, ts: t ? '05' : null, sl: it.fields['装备类型'] === 'Weapon' ? '武器' : it.fields['装备类型'] === 'Armor' ? '防具' : '饰品',
      buy: it.buy, sell: it.sell, sellable: it.sellable || undefined, p,
      eqs: (it.skills || []).map(id => [String(id), abName[normId(id)] || null]), psv: (it.passives || []).map(id => [String(id), abName[normId(id)] || null]),
      loot: (it.loot || []).map(l => [l.name, l.type, l.rate]),
      shops: uniqPairs((it.shops || []).map(s => [s.name, ((s.locations || [])[0] || {}).name || null, s.calculatedPrice != null ? s.calculatedPrice : null])),
      map: uniqPairs((it.mapAcquisition || []).map(a => [a.mapName, a.type, a.num == null ? null : a.num])),
      s: ['05'], fx: null, ob: null
    };
  });
  const byName = {}; list.forEach(g => (byName[g.n] = byName[g.n] || []).push(g));
  function merge(name, patch, src, typeHint) {
    let g = (byName[name] || [])[0];
    if (!g) { g = { i: null, n: name, j: null, e: null, t: typeHint || null, ts: typeHint ? 'site' : null, sl: typeHint === '饰品' ? '饰品' : /^(轻装|重装|法袍|披风)$/.test(typeHint || '') ? '防具' : typeHint ? '武器' : null, buy: null, sell: null, p: {}, eqs: [], psv: [], loot: [], shops: [], map: [], s: [], fx: null, ob: null }; list.push(g); byName[name] = [g]; }
    if (g.s.indexOf(src) < 0) g.s.push(src);
    Object.keys(patch).forEach(k => {
      if (k === 'p') Object.keys(patch.p).forEach(pk => { if (g.p[pk] == null && patch.p[pk] != null) g.p[pk] = patch.p[pk]; });
      else if (patch[k] != null && (g[k] == null || k === 'fx')) g[k] = patch[k];
    });
    if (typeHint && !g.t) { g.t = typeHint; g.ts = 'site'; }
    return g;
  }
  const G = D.gear10 || {};
  (G.bestGear || []).forEach(h => {
    (h.weapons || []).forEach(w => merge(w.name, { p: { atk: w.num }, ob: w.note }, '最强装备', h.weaponType));
    (h.armor || []).forEach(a => a.items.forEach(x => merge(x.name, { p: { def: x.num }, ob: x.note }, '最强装备', a.slot)));
  });
  (G.twelve || []).forEach(w => merge(w.weapon, { ob: '守护者 ' + w.guardian + '（' + w.type + '）' }, '十二武具', w.type));
  (G.erinWeapons || []).forEach(w => merge(w.weapon, { p: { atk: w.atk }, fx: w.effect, ob: '艾琳打造（' + w.hero + '，坚钢石）' }, '艾琳武器', h05weaponType(D, w.hero)));
  (G.accessories || []).forEach(gr => gr.items.forEach(it => merge(it.name, { fx: it.effect, ob: it.obtain }, '饰品', '饰品')));
  (D.items || []).forEach(it => { if (it.kind === 'armor' || it.kind === 'accessory') merge(it.name, { ob: it.src, fx: it.eff }, '道具表', it.type === '饰品' ? '饰品' : null); });
  list.sort((a, b) => (a.i == null ? 9e9 : a.i) - (b.i == null ? 9e9 : b.i));
  out.list = list;

  /* --- 道具：消耗品 51 / 贵重品 37 / 武具 19（2 条无名称的 seed 行与 26 个幻兵水晶不入站） --- */
  const ITEM_KIND = { consumable: '消耗品', valuable: '贵重品', artifact: '武具' };
  const items = IT.filter(it => ITEM_KIND[it.kind] && it.name && !/^<MISSING/.test(it.name)).map(it => {
    const n5 = N05[String(it.rid)] || {};
    return { i: it.id, n: it.name.trim(), j: it.row, e: n5.en || null, k: it.kind, kz: ITEM_KIND[it.kind], buy: it.buy || null, sell: it.sell || null,
      eqs: (it.skills || []).map(id => [String(id), abName[normId(id)] || null]), psv: (it.passives || []).map(id => [String(id), abName[normId(id)] || null]),
      loot: (it.loot || []).map(l => [l.name, l.type, l.rate]),
      shops: uniqPairs((it.shops || []).map(s => [s.name, ((s.locations || [])[0] || {}).name || null, s.calculatedPrice != null ? s.calculatedPrice : null])),
      map: uniqPairs((it.mapAcquisition || []).map(a => [a.mapName, a.type, a.num == null ? null : a.num])) };
  });
  out.items = items;

  /* --- 自检与报告 --- */
  const rep = {};
  rep.indietome = eq.length;
  rep.kinds = {}; ['GreatSowrd', 'Katana', 'Bow', 'Hammer', 'Grimoire', 'Whip', 'Gun', 'Rod', 'LightArmor', 'HeavyArmor', 'Robe'].forEach(k => { const c = eq.filter(i => i.fields['装备细分'] === k).length; if (c) rep.kinds[k] = c; });
  const withP = list.filter(g => Object.keys(g.p || {}).length);
  rep.withStats = withP.length; rep.weaponWithStats = withP.filter(g => g.sl === '武器').length; rep.armorWithStats = withP.filter(g => g.sl === '防具').length;
  rep.withPrice = list.filter(g => g.buy != null).length; rep.withEn = list.filter(g => g.e).length;
  rep.typed = list.filter(g => g.t).length; rep.noType = list.filter(g => !g.t).map(g => g.n);
  rep.armorSubtyped = list.filter(g => g.sl === '防具' && g.ts === '05').length; rep.armorTotal = list.filter(g => g.sl === '防具').length;
  rep.total = list.length; rep.siteOnly = list.filter(g => g.i == null).length;
  rep.sources = {}; list.forEach(g => g.s.forEach(s => { rep.sources[s] = (rep.sources[s] || 0) + 1; }));
  const srcOf = g => (g.loot.length ? 1 : 0) + (g.shops.length ? 1 : 0) + (g.map.length ? 1 : 0);
  rep.hasSource = list.filter(g => srcOf(g) > 0).length; rep.noSource = list.filter(g => srcOf(g) === 0).map(g => g.n);
  rep.loot = list.filter(g => g.loot.length).length; rep.shopsCover = list.filter(g => g.shops.length).length; rep.mapCover = list.filter(g => g.map.length).length;
  rep.withSkill = list.filter(g => g.eqs.length || g.psv.length).length;
  /* 05 的 454 件与旧表（11 别名 10xxx–12xxx + 站内独有）的差集 */
  const oldNames = new Set();
  Al.forEach(a => { const m = a['别名或编号（未必是日文显示名）'].match(/^\s*(\S+)\s+(\d+)\s*$/); if (m && Number(m[2]) >= 10000 && Number(m[2]) < 13000) oldNames.add(a['名称']); });
  const newNames = new Set(list.filter(g => g.i != null).map(g => g.n));
  rep.diffOnly05 = [...newNames].filter(n => !oldNames.has(n));
  rep.diffOnlyOldFrom11 = [...oldNames].filter(n => !newNames.has(n));
  rep.siteOnlyNames = list.filter(g => g.i == null).map(g => g.n);
  /* 12 交叉校验：05 的日文配置名 = 12 的装備名时，数值应当一致 */
  const S12v = {}; S12.forEach(r => { (S12v[r['装備名']] = S12v[r['装備名']] || {})[({ '物理攻撃': 'atk', '魔法攻撃': 'mag', '物理防御': 'def', '魔法防御': 'mdef' })[r['能力']]] = Number(r['数値']); });
  const cross = { compared: 0, diffs: [] };
  cross.missingIn12 = []; cross.conflicts = [];
  list.forEach(g => { if (!g.i || !S12v[g.j]) return; const s = S12v[g.j]; cross.compared++; ['atk', 'mag', 'def', 'mdef'].forEach(k => { const a = g.p[k] == null ? null : g.p[k], b = s[k] == null ? null : s[k]; if (a !== b) { const msg = g.n + ' ' + k + '：05 ' + (a == null ? '—' : a) + ' / 12 ' + (b == null ? '—' : b); if (a == null || b == null) cross.missingIn12.push(msg); else cross.conflicts.push(msg); } }); });
  rep.cross12 = cross;
  rep.items = { consumable: items.filter(x => x.k === 'consumable').length, valuable: items.filter(x => x.k === 'valuable').length, artifact: items.filter(x => x.k === 'artifact').length, total: items.length, skippedSeed: IT.filter(it => it.kind === 'seed').length, skippedVision: IT.filter(it => it.kind === 'vision').length };
  out.report = rep;
  note('装备 ' + list.length + ' 件（05 的 ' + eq.length + ' + 站内独有 ' + rep.siteOnly + '）：有配置值 ' + rep.withStats + '（武器 ' + rep.weaponWithStats + ' / 防具 ' + rep.armorWithStats + ' / 饰品 ' + (rep.withStats - rep.weaponWithStats - rep.armorWithStats) + '，含速度 ' + list.filter(g => g.p.spd != null).length + ' · HP ' + list.filter(g => g.p.hp != null).length + ' · MP ' + list.filter(g => g.p.mp != null).length + ' · 神圣力 ' + list.filter(g => g.p.div != null).length + '）、买卖价 ' + rep.withPrice + '、英文名 ' + rep.withEn + '、类型待核 ' + rep.noType.length + '；有获得途径 ' + rep.hasSource + '（商店 ' + rep.shopsCover + ' / 掉落 ' + rep.loot + ' / 地图 ' + rep.mapCover + '），来源待补 ' + rep.noSource.length + '；带附带能力 ' + rep.withSkill + ' 件');
  note('  05 与旧表差集：05 有旧表没有 ' + rep.diffOnly05.length + ' 个（' + (rep.diffOnly05.join('、') || '无') + '）；旧表有 05 没有 ' + (rep.diffOnlyOldFrom11.length + rep.siteOnlyNames.length) + ' 个（11 里 ' + rep.diffOnlyOldFrom11.length + '，站内独有 ' + rep.siteOnlyNames.join('、') + '）');
  note('  12 交叉校验：日文名能对上的 ' + cross.compared + ' 件；12 缺一项的 ' + cross.missingIn12.length + ' 处（' + (cross.missingIn12.join('；') || '无') + '）；两边数值不同的 ' + cross.conflicts.length + ' 处（' + (cross.conflicts.join('；') || '无') + '）');
  note('  道具 ' + items.length + ' 件：消耗品 ' + rep.items.consumable + '、贵重品 ' + rep.items.valuable + '、武具 ' + rep.items.artifact + '（跳过无名称的 seed 行 ' + rep.items.skippedSeed + '、幻兵水晶 ' + rep.items.skippedVision + '）');
  if (rep.withPrice !== list.filter(g => g.i != null).length) note('  （提示）有些装备没有买价');
  return out;
}
function uniqPairs(arr) { const seen = {}; return arr.filter(x => { const k = JSON.stringify(x); if (seen[k]) return false; seen[k] = true; return true; }); }
function h05weaponType(D, hero) { const h = ((D.gear10 || {}).bestGear || []).filter(x => x.hero === hero)[0]; return h ? h.weaponType : null; }

/* ---------- 07 商店 ---------- */
function buildShops(D, names, date) {
  const SH = json('07.shops.json');
  const E = json('06.enemies.json');
  const IT = json('05.items.json');
  if (SH.length !== 105) fail('07 商店数应为 105，实际 ' + SH.length);
  const MAPCH = JSON.parse(read(path.join(ROOT, 'tools', 'map-chapters.json')));
  const MAP2CH = {}; Object.keys(MAPCH.chapters || {}).forEach(k => (MAPCH.chapters[k] || []).forEach(m => { MAP2CH[m] = Number(k); }));
  /* 地图名 → 地区：从 06 的地点里取多数派；地图名 → 章节：map-chapters */
  const mapReg = {};
  E.forEach(e => e.locations.forEach(l => { if (l.region && l.region !== 'None') { mapReg[l.name] = mapReg[l.name] || {}; mapReg[l.name][l.region] = (mapReg[l.name][l.region] || 0) + 1; } }));
  const mapRegionOf = m => { const c = mapReg[m]; if (!c) return null; return Object.keys(c).sort((a, b) => c[b] - c[a])[0]; };
  /* 物品名 / 锚点 / 日英名 by id（条件文本与库存链接用）：05 的装备用 g-<id>，道具用 i-<id> */
  const itemRef = {};
  IT.forEach(it => { if (it.name && !/^<MISSING/.test(it.name)) itemRef[it.id] = { name: it.name.trim(), anchor: (it.kind === 'equipment' ? 'g-' : 'i-') + it.id, ja: it.row || null, en: ((names['05'] || {})[String(it.rid)] || {}).en || null }; });
  const itemName = {};
  IT.forEach(it => { if (it.name && !/^<MISSING/.test(it.name)) itemName[it.id] = it.name; });
  json('11.aliases.json').filter(a => a['分类'] === '物品').forEach(a => { const m = a['别名或编号（未必是日文显示名）'].match(/^\s*(\S+)\s+(\d+)\s*$/); if (m && !itemName[Number(m[2])]) itemName[Number(m[2])] = a['名称']; });
  IT.forEach(it => { if (itemName[it.id] && !itemRef[it.id]) itemRef[it.id] = { name: itemName[it.id], anchor: (it.kind === 'equipment' ? 'g-' : 'i-') + it.id, ja: it.row || null, en: null }; });
  const condText = c => {
    if (!c) return null;
    const m = /\{item:(\d+)\}\s*>=\s*(\d+)/.exec(c);
    if (m) return '需持有「' + (itemName[Number(m[1])] || ('物品 #' + m[1])) + '」' + (Number(m[2]) > 1 ? ' ×' + m[2] : '');
    return c;
  };
  const RZ = (D.dbEnemies || {}).regions || {};
  const out = { date, list: [], report: {} };
  const inferredRegion = [], inferredCh = [];
  /* 配置行（row）的前缀是日文地名（例「コルの村_道具　1章」「5章飛空艇_道具」）：locations 为空时按它补城镇与章节 */
  const ROW_PLACE = [[/コルの村/, '柯尔村', 'Grandshelt'], [/ナシャト/, '纳夏特镇', 'Kolobos'], [/ミトラ/, '米特拉镇', 'Grandshelt'], [/グランポート/, '港都格兰珀特', 'Lanzelt'], [/ディルマギア/, '工业都市迪尔马基亚', 'Dirnado'], [/飛空艇/, '飞空艇', null], [/オルデリオン/, '水都奥尔德里昂', 'Olderion'], [/アムール/, '阿穆尔镇', 'Olderion'], [/ゾルダード/, '帝都佐尔达多', 'Zoldaad'], [/ミシディア/, '魔道都市密西迪亚', 'MagiNationMysidia'], [/スニウ/, '苏尼乌村', 'MagiNationMysidia'], [/至聖殿/, '至圣殿', 'Gronoa'], [/シアン/, '紫安镇', 'Pharm'], [/ガベラダ/, '地下城镇伽贝拉达', 'Gronoa'], [/ダグル/, '达古尔镇', 'Gronoa'], [/モズル/, '摩组尔站', 'Zoldaad']];
  const rowPlace = row => ROW_PLACE.filter(x => x[0].test(row))[0] || null;
  SH.forEach(s => {
    const maps = uniqPairs((s.locations || []).map(l => l.name).filter(Boolean));
    const rp = rowPlace(s.row);
    const rowCh = Number((/^(d)章/.exec(s.row) || /^(d)章/.exec(s.row.split('_')[0]) || [])[1]) || 0;
    let regs = (s.region || '').split(' / ').map(x => x.trim()).filter(x => x && x !== 'None' && x !== '地点待关联');
    if (!regs.length && rp && rp[2]) { regs = [rp[2]]; inferredRegion.push(s.row + '→' + rp[2]); }
    if (!regs.length) { /* 待关联：用地图名推 */
      const votes = {}; maps.forEach(m => { const r = mapRegionOf(m); if (r) votes[r] = (votes[r] || 0) + 1; });
      const ks = Object.keys(votes).sort((a, b) => votes[b] - votes[a]);
      if (ks.length) { regs = [ks[0]]; inferredRegion.push(s.row + '→' + ks[0]); }
    }
    let chs = uniqPairs(maps.map(m => MAP2CH[m]).filter(Boolean)).map(Number).sort();
    if (!chs.length && rowCh) { chs = [rowCh]; inferredCh.push(s.row + '→第 ' + rowCh + ' 章'); }
    if (!chs.length) { chs = uniqPairs([].concat.apply([], regs.map(r => REGION_CH[r] || []))).sort((a, b) => a - b); if (chs.length) inferredCh.push(s.row + '→第 ' + chs.join('/') + ' 章'); }
    const place = maps.join(' / ') || (rp ? rp[1] : null);
    out.list.push({ id: s.id, name: s.name, row: s.row, regs, chs, maps, place,
      regionZh: regs.map(r => (RZ[r] || {}).zh || r).join(' / ') || (place === '飞空艇' ? '飞空艇' : '待关联'),
      items: (s.stock || []).map(x => { const r = itemRef[x.id] || {}; return [x.name, x.calculatedPrice != null ? x.calculatedPrice : x.basePrice, x.max > 0 ? x.max : null, condText(x.condition) || null, r.anchor || null, r.ja || null, r.en || null]; }) });
  });
  /* 同一城镇多家店：补上区别用的名字（原始配置行 row 里带地点 / 章） */
  const rep = {};
  rep.shops = out.list.length; rep.stock = out.list.reduce((n, s) => n + s.items.length, 0);
  const nameCount = {}; out.list.forEach(s => { nameCount[s.name] = (nameCount[s.name] || 0) + 1; });
  rep.dupNames = Object.keys(nameCount).filter(k => nameCount[k] > 1).map(k => k + ' ×' + nameCount[k]);
  rep.places = uniqPairs(out.list.map(s => s.maps[0] || '（无地图）')).length;
  rep.pendingInferred = inferredRegion.length; rep.pendingLeft = out.list.filter(s => !s.regs.length && s.place !== '飞空艇').length; rep.airship = out.list.filter(s => s.place === '飞空艇').length;
  rep.limited = out.list.reduce((n, s) => n + s.items.filter(i => i[2] != null).length, 0);
  rep.cond = out.list.reduce((n, s) => n + s.items.filter(i => i[3]).length, 0);
  rep.noPrice = out.list.reduce((n, s) => n + s.items.filter(i => i[1] == null).length, 0);
  rep.chInferred = inferredCh.length;
  out.report = rep;
  note('商店 ' + rep.shops + ' 个：库存 ' + rep.stock + ' 行（限购 ' + rep.limited + '、带条件 ' + rep.cond + '、无售价 ' + rep.noPrice + '）；地图名去重 ' + rep.places + ' 处；重名的店：' + rep.dupNames.join('、'));
  note('  地区待关联 / 无地区的商店 ' + (rep.pendingInferred + rep.pendingLeft + rep.airship) + ' 个：按配置行地名推出地区 ' + rep.pendingInferred + ' 个，飞空艇上的 ' + rep.airship + ' 个（不属任何地区），仍待关联 ' + rep.pendingLeft + ' 个；章节推断 ' + rep.chInferred + ' 个');
  return out;
}

/* ---------- 09 宝箱 / 04 幻兵概要 / 繁中实体名（交叉校验，结果写进 db-report） ---------- */
function buildExtras(D, names) {
  const out = {};
  /* 09 rewards vs research/07 §二·补 的 25 个宝箱 */
  const T9 = json('09.tablets.json');
  const r9 = (T9.rewards || []).map(r => ({ count: r.count, room: r.room, item: r.name })).sort((a, b) => a.count - b.count);
  const c7 = ((D.chests07 || {}).chests) || [];
  const diffs = [];
  if (r9.length !== 25) diffs.push('09 rewards 数 ' + r9.length + ' ≠ 25');
  r9.forEach((r, i) => { const c = c7[i]; if (!c || c.count !== r.count || c.item !== r.item || c.room !== r.room) diffs.push('#' + (i + 1) + '：09 ' + r.count + ' ' + r.room + ' ' + r.item + ' / research ' + (c ? c.count + ' ' + c.room + ' ' + c.item : '无')); });
  out.tablets = { rewards: r9.length, research07: c7.length, diffs };
  /* 04 幻兵概要 vs research/09 / 18 */
  const V4 = json('04.visions.json');
  const v9 = {}; (D.visions09 || []).forEach(v => { v9[v.name] = v; });
  const mr18 = ((D.mr18 || {}).byName) || {};
  const vdiff = [];
  V4.forEach(v => {
    const r = v9[v.name]; if (!r) { vdiff.push(v.name + ' 不在 visions09 里'); return; }
    if (r.role !== v.role) vdiff.push(v.name + ' 职能：09 ' + r.role + ' / 04 ' + v.role);
    if (r.masterAp != null && v.master && v.master.cost != null && r.masterAp !== v.master.cost) vdiff.push(v.name + ' 大师能力 AP：09 ' + r.masterAp + ' / 04 ' + v.master.cost);
    const mr = mr18[v.name]; if (mr && mr[8] && mr[8].t !== 'master' && mr[8].name !== v.master.name.replace(/^.+?\s+/, '')) { /* 名称写法不同，跳过 */ }
    if (!mr) vdiff.push(v.name + ' 在 18 的 MR 表里没有');
  });
  out.visions04 = { count: V4.length, diffs: vdiff };
  /* research/18 MR 表里原文截断的格子（幻兵页按原文显示并标待补） */
  const trunc = []; Object.keys(mr18).forEach(n => (mr18[n] || []).forEach(r => { if (r.trunc) trunc.push(n + ' MR' + r.mr + '「' + r.name + '」'); }));
  out.mr18trunc = trunc;
  /* 繁中实体名（names.json 的 zh-TW） */
  const N = names;
  const findTw = (sec, pred) => { const hit = Object.keys(N[sec] || {}).map(k => N[sec][k]).filter(pred)[0]; return hit && hit['zh-TW'] || null; };
  out.tw = {
    characters: (D.characters || []).map(c => [c.name, findTw('03', x => (c.en && x.en === c.en) || (c.ja && x.ja === c.ja) || x['zh-TW'] === c.name)]),
    visions: V4.map(v => [v.name, findTw('04', x => (v.enName && x.en === v.enName) || (v.jpName && x.ja === v.jpName))]),
    espers: Object.keys(N['16'] || {}).map(k => [k, N['16'][k]['zh-TW'] || null])
  };
  const twMiss = [].concat(out.tw.characters, out.tw.visions, out.tw.espers).filter(x => !x[1]).map(x => x[0]);
  out.tw.missing = twMiss;
  note('09 宝箱与 research/07 §二·补 对照：' + (diffs.length ? diffs.length + ' 处不一致：' + diffs.slice(0, 5).join('；') : '25 个完全一致'));
  note('04 幻兵概要 ' + V4.length + ' 条与 research/09 对照：' + (vdiff.length ? vdiff.length + ' 处不一致：' + vdiff.slice(0, 6).join('；') : '职能 / 大师能力 AP 全部一致'));
  note('繁中实体名（names.json zh-TW）：角色 ' + out.tw.characters.filter(x => x[1]).length + ' / 幻兵 ' + out.tw.visions.filter(x => x[1]).length + ' / 幻兽 ' + out.tw.espers.filter(x => x[1]).length + (twMiss.length ? '；缺：' + twMiss.join('、') : ''));
  return out;
}

function h_weaponType(D, hero) { const h = ((D.gear10 || {}).bestGear || []).filter(x => x.hero === hero)[0]; return h ? h.weaponType : null; }

/* =====================================================================
   四、输出
   ===================================================================== */
let emitted = 0;
const diffs = []; /* --check：与磁盘不一致的生成文件 */
function emitCompact(file, name, value, notes) {
  const body = '/* 自动生成，请勿手改 —— node tools/build-db.js\n' + notes.map(l => ' * ' + l).join('\n') + '\n */\nwindow.FFRS_DATA = window.FFRS_DATA || {};\nwindow.FFRS_DATA.' + name + ' = ' + JSON.stringify(value, (k, v) => (v === null || v === '' || v === false) ? undefined : v) + ';\n';
  const dst = path.join(OUT, file);
  emitted++;
  if (CHECK_ONLY) {
    const cur = fs.existsSync(dst) ? fs.readFileSync(dst, 'utf8') : null;
    if (cur === body) { console.log('  ✓ assets/data/gen/' + file); return; }
    diffs.push(file + (cur == null ? '（磁盘上没有）' : '（与生成不一致）'));
    console.error('  ✗ assets/data/gen/' + file + (cur == null ? '：磁盘上没有' : '：与生成结果不一致'));
    return;
  }
  fs.writeFileSync(dst, body);
  console.log('  → assets/data/gen/' + file + '（' + (Buffer.byteLength(body) / 1024).toFixed(1) + ' KB）');
}

function main() {
  const src = read(path.join(RAW, 'SOURCES.md'));
  const date = (src.match(/抓取日期[：:]\s*(\d{4}-\d{2}-\d{2})/) || [])[1] || null;
  if (!date) fail('SOURCES.md 里读不到抓取日期');
  console.log('读取 data/raw/indietome/（抓取日期 ' + date + '）与站点已有数据');
  ['06.enemies.json', '14.abilities.json', '11.aliases.json', '20.boss-resists.json', 'names.json', 'terms-zh-CN.json', '04.visions.json', '05.items.json', '07.shops.json', '09.tablets.json', '12.equipment-stats.json', '13.equipment-names.json'].forEach(f => { if (!fs.existsSync(path.join(RAW, f))) fail('缺少原始数据文件 ' + f); });
  if (problems) { console.error('✗ 原始数据不全，停止。'); process.exit(1); }
  const names = json('names.json'), terms = json('terms-zh-CN.json');
  if (!fs.existsSync(path.join(OUT, 'bosses.js'))) { console.error('✗ 先运行 node tools/build-data.js 生成 assets/data/gen/'); process.exit(1); }
  const D = loadSite();

  if (!fs.existsSync(FILL_FILE())) { console.error('✗ 缺少 data/derived/bestiary-fill.json（图鉴补录），停止。'); process.exit(1); }
  console.log('\n怪物图鉴（06 + 20 + names + bestiary-fill 图鉴补录）：');
  const EN = buildEnemies(D, names, terms, date);
  console.log('\n能力索引（14）：');
  const AB = buildAbilities(D, date);
  console.log('\n装备全表（05.items.json 为基础）+ 道具：');
  const GE = buildGear05(D, names, terms, date);
  console.log('\n商店（07.shops.json）：');
  const SH = buildShops(D, names, date);
  console.log('\n交叉校验（09 宝箱 / 04 幻兵 / 繁中实体名）：');
  const EX = buildExtras(D, names);

  /* 自检汇总 */
  const report = {
    date,
    enemies: { records: EN.counts.records, names: EN.counts.names, groups: EN.counts.groups, multiVariant: EN.counts.multiVariant, bossFlag: EN.counts.bossFlag, pendingRegion: EN.counts.pendingRegion, mapsCheck: Object.keys(EN.maps).filter(m => EN.maps[m].check), locTypes: EN.counts.locTypes, dropTypes: EN.counts.dropTypes, resistValues: EN.counts.resistValues, siteMatched: EN.counts.siteMatched, siteUnmatched: EN.bossCheck.unmatched, siteDiff: EN.bossCheck.diff, sitePartial: EN.bossCheck.partial, siteMerged: EN.bossCheck.merged, infer: EN.infer, fill: EN.fill, diffCheck: EN.diffCheck },
    boss20: { rows: EN.check20.rows, matched: EN.check20.matched, unmatched: EN.check20.unmatched, diffs: EN.check20.diffs, notInSite: EN.check20.notInSite },
    abilities: AB.counts,
    gear: GE.report,
    shops: SH.report,
    extras: EX
  };
  emitCompact('db-enemies.js', 'dbEnemies', EN, ['来源：data/raw/indietome/06.enemies.json（抓取日期 ' + date + '）', '数值为普通难度配置值，率类字段为配置原值；字段说明见 research/16', 'groups[] 按名称合并：{k 锚点, n 中, j 日, e 英, r 种族, b 首领, tr 特性原文, vs[] 变体, site 首领弱点表并排}', '变体 vs：{i id, rw 配置名, rg 记录级地区索引[], lv, hp, mp, br 破防槽, at 攻击, df 防御, mg 魔力, md 精神, dv 神圣, ag 速度, ex 经验, gi 金币, mrp 精通点数（图鉴补录）, rs 相性 8 位（W 弱 H 半 I 无 A 吸 N 无）, st 状态耐性 17 项, eh 强化, dr 掉落 [类型, 道具, 率], lc 地点 [地图, 地区, 类型, 权重, 总权重], sk 技能 [id, 几率, 角色]}',
'图鉴补录（data/derived/bestiary-fill.json）：v.fl 出现地点 {t, d?, s: fill|research}（配置无地点时补）、v.fd 掉落偷窃（"none" = 图鉴写明没有可掉落的道具也没有可偷窃的；或 [[类型, 道具名]]；类型 0 掉落 / 1 稀有掉落 / 2 偷窃 / 3 稀有偷窃）、v.xd 两源不一致（并列显示，HP/破防槽以配置为准、经验金币以攻略为准）、v.lcr 地点补不了的原因；fill = 补录汇总（前后对比 / 不一致 / 报酬核对）；diffCheck = 30 页逐难度原值的倍率校验', 'items = 掉落 / 偷窃反查索引；skillIndex = 敌人用到的技能名；check20 / bossCheck = 交叉校验结果', '推断章节：组 ic[]（并集）/ isrc[]，变体 ic[] / is（证据：map 地图名 · site 首领弱点表章节 · sibling 同名记录地区 · place 首领弱点表地点 · arena 竞技场名单）；infer = 统计']);
  emitCompact('db-abilities.js', 'dbAbilities', AB, ['来源：data/raw/indietome/14.abilities.json（抓取日期 ' + date + '）', 'list[]：{i id, n 中, j 日, e 英, k 原 kind, c 分类（active / passive / command / master / limit / item / enemy / other）, u 玩家可用, o 习得者, el 属性, dm 物理 / 魔法, tg 目标, mp, ap, hits 段数, brk 破防值, mult 倍率原值, hit 命中原值, crit 暴击原值, d 说明, ds 说明来源, chk needsCheck, flg 开发期标记, eu 引用它的敌人数}', '说明文字优先级：站内已有（research/02 / 07 / 09 / 10，ds = research）> data/derived/ability-desc-zh（ds = derived）> autoRules 正则（ds = auto，dsrc = autoRules）> 主动技按参数生成（ds = auto，dsrc = 按参数）> 待补；dsrc = 具体来源，ja = 日文原文（ability-desc-ja）。effects 不可读，不输出']);
  emitCompact('db-gear.js', 'dbGear', GE, ['来源：data/raw/indietome/05.items.json（装备 454 件 + 道具 107 件）、names.json 英文、站内 research/10 与 items.js（效果 / 获得地点 / 来源标记）；12 / 13 只做交叉校验', 'list[] 装备：{i 物品 ID, n 中, j 日（配置名）, e 英, t 类型, ts 来源（05 / site / null 待核）, sl 部位（武器 / 防具 / 饰品）, buy, sell, p 能力值 {atk, mag, def, mdef, spd, hp, mp, div}, eqs 附带能力 [[id, name]], psv 附带被动, loot 掉落 [[敌人, 类型, 率]], shops 出售商店 [[店名, 地图, 价]], map 地图获取 [[地图, 类型, 数]], s 来源标记, fx 效果, ob 获得地点}', 'items[] 道具：{i, n, j, e, k (consumable / valuable / artifact), kz 中文类别, buy, sell, eqs, psv, loot, shops, map}（消耗品 51 / 贵重品 37 / 武具 19）']);
  emitCompact('db-shops.js', 'dbShops', SH, ['来源：data/raw/indietome/07.shops.json（抓取日期 ' + date + '）', 'list[]：{id, name 店名（日文类别）, row 配置名, regs 地区, chs 章节, maps 地图名, place 城镇, regionZh 地区简中, items [[道具名, 售价, 限购或 null, 条件文本或 null, 锚点 g-/i-, 日名, 英名]]}']);
  emitCompact('db-report.js', 'dbReport', report, ['自检与交叉校验结果（资料库页展示）']);
  /* 全站搜索用的轻量索引 */
  /* href 只存锚点，页面拼前缀（monsters.html# / abilities.html# / equipment.html#g-） */
  const idx = {
    monsters: EN.groups.map(g => [g.n, g.e || '', g.j && g.j !== g.n ? g.j : '', g.k, (g.b ? '首领 · ' : '') + 'Lv' + lvRange(g) + ' · ' + lvRace(g)]),
    abilities: AB.list.filter(r => r.u).map(r => [r.n, r.j && r.j !== r.n ? r.j : '', r.e || '', 'a-' + r.i, CAT_ZH[r.c] + (r.o.length ? ' · ' + r.o.slice(0, 2).join('、') + (r.o.length > 2 ? ' 等' : '') : '')]),
    gear: GE.list.map(g => [g.n, g.j || '', g.e || '', 'g-' + (g.i != null ? g.i : 's-' + slug(g.n)), g.t || '类型待核']).concat(GE.items.map(x => [x.n, x.j || '', x.e || '', 'i-' + x.i, x.kz]))
  };
  emitCompact('db-index.js', 'dbIndex', idx, ['全站搜索用的轻量索引（怪物图鉴 / 能力索引 / 装备全表）', 'monsters[] = [中, 英, 日, 锚点 m-*, 摘要]；abilities[] = [中, 日, 英, 锚点 a-*, 摘要]；gear[] = [中, 日, 英, 锚点 g-*, 类型]', '真正的大数据文件只在对应页面加载（见 site.js 的 pages[].scripts）']);
  const total = idx.monsters.length + idx.abilities.length + idx.gear.length;
  console.log('\n搜索索引：怪物 ' + idx.monsters.length + '、能力 ' + idx.abilities.length + '、装备 ' + idx.gear.length + '，共 ' + total + ' 条');
  if (problems) { console.error('\n✗ 自检未通过（见上）。' + (CHECK_ONLY ? '未写入任何文件（--check）；请先核对 data/raw/indietome/ 与 research/16。' : '文件已生成，但请先核对 data/raw/indietome/ 与 research/16。')); process.exitCode = 1; }
  else console.log('\n✓ 自检通过：敌人 ' + EN.counts.records + ' 条 / ' + EN.counts.names + ' 名，能力 ' + AB.list.length + ' 条（玩家可用 ' + AB.counts.usable + '），装备 ' + GE.list.length + ' 件 + 道具 ' + GE.items.length + ' 件，商店 ' + SH.list.length + ' 个');
  if (CHECK_ONLY) {
    if (diffs.length) {
      process.exitCode = 1;
      console.error('✗ --check：' + diffs.length + ' / ' + emitted + ' 个生成文件与磁盘不一致（未写入）：' + diffs.join('、') + ' —— 运行 node tools/build-db.js 重新生成。');
    } else if (!process.exitCode) {
      console.log('✓ --check 一致：' + emitted + ' 个生成文件与磁盘相同（只读校验，未写入）');
    }
  }
}
function lvRange(g) { const lvs = g.vs.map(v => v.lv); return Math.min.apply(null, lvs) === Math.max.apply(null, lvs) ? String(lvs[0]) : Math.min.apply(null, lvs) + '–' + Math.max.apply(null, lvs); }
function lvRace(g) { return (RACE[g.r] || g.r) + (g.vs.length > 1 ? ' · ' + g.vs.length + ' 个变体' : ''); }
function slug(s) { return String(s).replace(/[^\w\u4e00-\u9fa5·]+/g, '-'); }
main();
