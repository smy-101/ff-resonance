/* =====================================================================
   tools/build-data.js —— 从 research/ 的 Markdown 表格生成站点数据
   ---------------------------------------------------------------------
   零依赖，只需要 Node（≥ 22）。这里生成的 assets/data/gen/*.js 会提交进仓库；
   页面由 tools/build-pages.js 生成并同样提交，打开站点不需要构建：主人直接双击 index.html 即可。

   为什么要有这个脚本：
   research 里的表格有数百行（首领 150+、石板 48 处、目标 161 步、幻兵 26 ×
   觉醒 3 阶、饰品 80+、支线 33、奖杯 40），手抄进 JS 容易出错，以后游戏助手
   每补一批资料也要重抄一遍。让脚本直接读 research/ 的表格，数据与资料逐字
   对应，更新时重跑即可。

   输入（全部只读）：
     research/06-首领弱点表.md      → gen/bosses.js、boss-groups.js
     research/07-幻兽与收集.md      → gen/espers.js、slate.js、magicite.js
     research/08-各章目标清单.md     → gen/steps.js（8 章的游戏原文目标）
     research/09-幻兵图鉴与推荐.md   → gen/visions09.js、roles09.js、heroes09.js
     research/10-角色配装与饰品.md   → gen/limits.js、gear10.js
     research/11-支线任务一览.md     → gen/quests11.js
     research/12-奖杯与通关.md       → gen/trophies12.js
     research/13-谜题与祠堂问答.md   → gen/puzzles13.js
     research/14-竞技场偷窃与刷资源.md → gen/arena14.js、steal14.js、farming14.js、stats14.js
     research/15-通关后终盘与状态异常.md → gen/endgame15.js
     research/17–20 与 07 §二·补、00 繁中 → gen/choices17.js、mr18.js、tips19.js、caves20.js、chests07.js、tw00.js
     research/23-收集点位置.md       → gen/slate.js 的 places[].notes（99 个碎片的逐片位置描述；不改 key）
     research/25-宝箱位置.md         → gen/chests25.js（51 处地点 / 219 个宝箱：内容物、数量、位置走法、可错过标记）
     research/26-世界地图野外道具.md → gen/field26.js（9 个地区 / 94 个世界地图闪光拾取点：内容物、数量、是否要飞空艇）
     research/24-收集点位置图片与魔石来源.md → gen/magicite.js 的 items[].note（39 组逐条走法）、gen/endgame15.js 的 radar（雷达 13 处隐藏宝藏）
     assets/data/meta.js / steps-meta.js  手写补充（生成时读取并核对键）

   用法：
     node tools/build-data.js            生成并自检（条数、小计、步数、交叉核对）
     node tools/build-data.js --check    只读校验：不写文件，把要生成的内容与磁盘上的 gen 文件比对，
                                         不一致时列出差异文件并退出码 1（自检不过同样退出码 1）
   ===================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const R06 = path.join(ROOT, 'research', '06-首领弱点表.md');
const R07 = path.join(ROOT, 'research', '07-幻兽与收集.md');
const R08 = path.join(ROOT, 'research', '08-各章目标清单.md');
const R09 = path.join(ROOT, 'research', '09-幻兵图鉴与推荐.md');
const R10 = path.join(ROOT, 'research', '10-角色配装与饰品.md');
const R11 = path.join(ROOT, 'research', '11-支线任务一览.md');
const R12 = path.join('research', '12-奖杯与通关.md');
const R13 = path.join(ROOT, 'research', '13-谜题与祠堂问答.md');
const R14 = path.join(ROOT, 'research', '14-竞技场偷窃与刷资源.md');
const R15 = path.join(ROOT, 'research', '15-通关后终盘与状态异常.md');
const R00 = path.join(ROOT, 'research', '00-来源与术语.md');
const R17 = path.join(ROOT, 'research', '17-对话选项与属性加成.md');
const R18 = path.join(ROOT, 'research', '18-幻兵精通等级表.md');
const R19 = path.join(ROOT, 'research', '19-首领打法要点.md');
const R20 = path.join(ROOT, 'research', '20-洞窟之主.md');
const R23 = path.join(ROOT, 'research', '23-收集点位置.md');
const R24 = path.join(ROOT, 'research', '24-收集点位置图片与魔石来源.md');
const R25 = path.join(ROOT, 'research', '25-宝箱位置.md');
const R26 = path.join(ROOT, 'research', '26-世界地图野外道具.md');
const META = path.join(ROOT, 'assets', 'data', 'meta.js');
const OUT = path.join(ROOT, 'assets', 'data', 'gen');
const CHECK_ONLY = process.argv.includes('--check'); /* 只读：不写文件，只比对生成结果与磁盘 */

/* ---------- 小工具 ---------- */
function read(file) { return fs.readFileSync(file, 'utf8'); }
function fail(msg) { console.error('✗ ' + msg); process.exitCode = 1; }
function dated(md) {
  const m = md.match(/整理日期：(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : '日期未知';
}
const stripBold = s => String(s).replace(/\*\*/g, '').trim();
/* 在全文里找一行：去掉列表符号与粗体后匹配 */
function findLine(md, re) {
  const l = md.split(/\r?\n/).map(x => stripBold(x.replace(/^\s*[-*]\s+/, '').replace(/^\d+\.\s+/, ''))).find(x => re.test(x));
  return l || '';
}

/* 把站点里的 classic script 读进来执行，取 window.FFRS_DATA（meta.js 用） */
function loadSiteScript(file) {
  if (!fs.existsSync(file)) return {};
  const sandbox = { window: {} };
  vm.runInNewContext(read(file), sandbox, { filename: file });
  return sandbox.window.FFRS_DATA || {};
}

/* ---------- Markdown 表格解析 ---------- */
function splitRow(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(s => s.trim());
}
/* 返回 [{ line, header, rows }] */
function parseTables(md) {
  const lines = md.split(/\r?\n/);
  const tables = [];
  for (let i = 0; i < lines.length; i++) {
    if (!/^\s*\|/.test(lines[i])) continue;
    if (i + 1 >= lines.length || !/^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) continue;
    const header = splitRow(lines[i]);
    const rows = [];
    let j = i + 2;
    while (j < lines.length && /^\s*\|/.test(lines[j])) { rows.push(splitRow(lines[j])); j++; }
    tables.push({ line: i + 1, header, rows });
    i = j - 1;
  }
  return tables;
}
/* 按 ## 分节：[{ heading, body: [line] }] */
function parseSections(md) {
  const out = [];
  let cur = null;
  md.split(/\r?\n/).forEach(line => {
    const h = line.match(/^## +(.+?)\s*$/);
    if (h) { cur = { heading: h[1], body: [] }; out.push(cur); }
    else if (cur) cur.body.push(line);
  });
  return out;
}
/* 按 ### 分小节 */
function parseSubsections(bodyLines) {
  const out = [];
  let cur = null;
  bodyLines.forEach(line => {
    const h = line.match(/^### +(.+?)\s*$/);
    if (h) { cur = { heading: h[1], body: [] }; out.push(cur); }
    else if (cur) cur.body.push(line);
  });
  return out;
}
/* 全文的 ### 小节（跨所有 ## 分节里找） */
function allSubsections(md) {
  const out = [];
  parseSections(md).forEach(sec => parseSubsections(sec.body).forEach(sub => out.push(sub)));
  return out;
}
/* 按顶层分隔符切分（括号里的不切） */
function splitTop(str, sep) {
  const out = []; let depth = 0, cur = '';
  for (const ch of str) {
    if (ch === '（') depth++;
    else if (ch === '）') depth = Math.max(0, depth - 1);
    if (!depth && ch === sep) { out.push(cur); cur = ''; } else cur += ch;
  }
  if (cur) out.push(cur);
  return out.map(x => x.trim()).filter(Boolean);
}
const bulletLines = lines => lines.filter(l => /^- +/.test(l)).map(l => l.replace(/^- +/, '').trim());
const numberedLines = lines => lines.filter(l => /^\d+\.\s/.test(l)).map(l => l.replace(/^\d+\.\s+/, '').trim());

/* ---------- 属性 ---------- */
const ATTR = { '火': 'fire', '冰': 'ice', '雷': 'thunder', '水': 'water', '风': 'wind', '土': 'earth', '光': 'light', '暗': 'dark' };
function attrRun(s) {
  const out = [];
  for (const ch of s) { if (ATTR[ch]) out.push(ATTR[ch]); }
  return out;
}
function attrList(cell) {
  if (!cell || cell === '—' || cell === '无') return [];
  return attrRun(cell);
}
const ATTR_NAME = Object.fromEntries(Object.entries(ATTR).map(([k, v]) => [v, k]));

/* 弱点列：「—」/「无」/「火 暗」/「水（随形态变化）」/「每形态变化」 */
function parseWeak(cell) {
  const res = { weak: [], weakText: cell, weakVaries: false, noWeak: false };
  if (cell === '—' || cell === '无') { res.noWeak = true; return res; }
  let s = cell;
  if (/（随形态变化）$/.test(s)) { res.weakVaries = 'set'; s = s.replace('（随形态变化）', ''); }
  if (s === '每形态变化') { res.weakVaries = 'all'; return res; }
  res.weak = attrRun(s);
  if (!res.weak.length) throw new Error('无法解析弱点列：「' + cell + '」');
  return res;
}
/* 其他列：「—」/「耐性 雷」/「耐性 火 / 吸收 火」/「耐性 火冰风雷 / 吸收 水」/「每形态变化」 */
function parseOther(cell) {
  const res = { resist: [], absorb: [], nullify: [], otherText: cell, otherVaries: false };
  if (cell === '—') return res;
  if (cell === '每形态变化') { res.otherVaries = 'all'; return res; }
  cell.split('/').map(s => s.trim()).filter(Boolean).forEach(part => {
    const m = part.match(/^(耐性|吸收|无效)\s*(.+)$/);
    if (!m) throw new Error('无法解析「其他」列：「' + cell + '」');
    const list = attrRun(m[2]);
    if (!list.length) throw new Error('「其他」列里有不认识的属性：「' + cell + '」');
    const key = m[1] === '耐性' ? 'resist' : m[1] === '吸收' ? 'absorb' : 'nullify';
    res[key].push(...list);
  });
  return res;
}
function firstNum(s) {
  const m = String(s).match(/\d[\d,]*/);
  return m ? Number(m[0].replace(/,/g, '')) : null;
}

/* =====================================================================
   06 首领弱点表
   ===================================================================== */
const BOSS_CAT = {
  story: { label: '主线', short: 'ch' },
  'esper-trial': { label: '幻兽试炼', short: 'trial' },
  arena: { label: '竞技场', short: 'arena' },
  endgame: { label: '终盘 BOSS', short: 'end' },
  twelve: { label: '十二武具的守护者', short: 'twelve' },
  cave: { label: '洞窟之主', short: 'cave' },
  field: { label: '原野稀有 BOSS', short: 'field' },
  side: { label: '支线故事 BOSS', short: 'side' },
  urn: { label: '瓮', short: 'urn' }
};
function catOf(heading) {
  const m = heading.match(/^主线 · 第 (\d) 章/);
  if (m) return { cat: 'story', chapter: Number(m[1]) };
  if (/幻兽试炼/.test(heading)) return { cat: 'esper-trial' };
  if (/竞技场/.test(heading)) return { cat: 'arena' };
  if (/终盘/.test(heading)) return { cat: 'endgame' };
  if (/十二武具/.test(heading)) return { cat: 'twelve' };
  if (/洞窟之主/.test(heading)) return { cat: 'cave' };
  if (/原野稀有/.test(heading)) return { cat: 'field' };
  if (/支线故事/.test(heading)) return { cat: 'side' };
  if (/瓮/.test(heading)) return { cat: 'urn' };
  return null;
}

function buildBosses(meta) {
  const md = read(R06);
  const date = dated(md);
  const sections = parseSections(md);
  const bosses = [];
  const groups = [];
  let problems = 0;

  sections.forEach(sec => {
    const c = catOf(sec.heading);
    if (!c) return;
    const tables = parseTables(sec.body.join('\n')).filter(t => t.header[0] === '首领' || t.header[0] === '守护者');
    if (!tables.length) return;               /* 瓮：没有表格，数据在 meta.js */
    if (tables.length !== 1) { fail(sec.heading + '：预期 1 张首领表，实际 ' + tables.length); problems++; }
    const notes = bulletLines(sec.body);
    const start = bosses.length;
    tables[0].rows.forEach((row, i) => {
      if (row.length !== 6) { fail(sec.heading + ' 第 ' + (i + 1) + ' 行有 ' + row.length + ' 列'); problems++; }
      const [name, lv, weakCell, otherCell, gauge, danger] = row;
      const key = c.cat === 'story' ? c.chapter + '|' + name : name;
      const m = meta[key] || meta[name] || {};
      const pm = name.match(/^(.+?)（(.+?)）$/);
      const weak = parseWeak(weakCell);
      const other = parseOther(otherCell);
      bosses.push({
        id: m.slug || (c.cat === 'story' ? 'ch' + c.chapter + '-' + (i + 1) : BOSS_CAT[c.cat].short + '-' + (i + 1)),
        cat: c.cat,
        chapter: c.cat === 'story' ? c.chapter : null,
        name,
        base: pm ? pm[1] : name,
        form: pm ? pm[2] : null,
        lv,
        lvNum: firstNum(lv),
        weak: weak.weak,
        weakText: weakCell,
        weakVaries: weak.weakVaries,
        noWeak: weak.noWeak,
        resist: other.resist,
        absorb: other.absorb,
        nullify: other.nullify,
        otherText: otherCell,
        otherVaries: other.otherVaries,
        gauge,
        gaugeNum: firstNum(gauge),
        danger: danger === '—' ? [] : danger.split('、').map(s => s.trim()).filter(Boolean),
        dangerText: danger
      });
    });
    groups.push({ cat: c.cat, chapter: c.cat === 'story' ? c.chapter : null, heading: sec.heading, start, count: bosses.length - start, notes });
  });

  /* 自检：逐类条数（预期值来自 2026-12-20 版 research/06；资料更新后按实际行数同步这里） */
  groups.forEach(g => {
    console.log('  ' + g.heading.padEnd(30, ' ') + g.count + ' 行' + (g.notes.length ? '，备注 ' + g.notes.length + ' 条' : ''));
  });
  const expect = { 1: 11, 2: 7, 3: 4, 4: 7, 5: 8, 6: 11, 7: 5, 8: 8, 'esper-trial': 4, arena: 10, endgame: 8, twelve: 12, cave: 14, field: 9, side: 1 };
  const gotOf = key => groups.filter(g => (g.cat === 'story' ? g.chapter : g.cat) === key).reduce((s, g) => s + g.count, 0);
  Object.keys(expect).forEach(key => {
    const k = /^\d+$/.test(key) ? Number(key) : key;
    if (gotOf(k) !== expect[key]) {
      fail('「' + (typeof k === 'number' ? '第 ' + k + ' 章' : BOSS_CAT[k].label) + '」首领预期 ' + expect[key] + ' 行，实际 ' + gotOf(k) + ' 行——research/06 可能更新了，请核对后同步本脚本的 expect。');
      problems++;
    }
  });
  const dup = {};
  bosses.forEach(b => {
    if (dup[b.id]) { fail('首领 id 重复：' + b.id); problems++; }
    dup[b.id] = 1;
  });
  /* 手写补充的键必须对应到表里的行（防止名字打错、或 research 改名后补充失效） */
  Object.keys(meta).forEach(k => {
    const hit = bosses.some(b => (b.cat === 'story' ? b.chapter + '|' + b.name : b.name) === k || b.name === k);
    if (!hit) { fail('meta.js 里的 bossesMeta 键「' + k + '」没有对应的首领行'); problems++; }
  });
  return { date, bosses, groups, problems };
}

/* =====================================================================
   07 幻兽、石板碎片、魔石
   ===================================================================== */
function buildEspers(meta, date) {
  const md = read(R07);
  const espersMeta = meta || {};
  const t = parseTables(md).find(x => x.header[0] === '幻兽');
  if (!t) throw new Error('research/07 里找不到幻兽表');
  const espers = [];
  t.rows.forEach((row, i) => {
    const [nameCell, attr, placeText, how, battle, moves] = row;
    const nm = nameCell.match(/^(.+?)\s+([A-Za-z][A-Za-z'· ]*)$/);
    const pm = placeText.match(/^(.+?)(?:（(.+?)）)?$/);
    const rp = pm[1].split(' · ').map(s => s.trim());
    let b = null;
    if (/^Lv\d+/.test(battle)) {
      const bm = battle.match(/^Lv(\d+)，HP ([\d,]+)(?:，(.+))?$/);
      if (!bm) throw new Error('无法解析幻兽战斗列：「' + battle + '」');
      b = { lv: Number(bm[1]), hp: Number(bm[2].replace(/,/g, '')), note: bm[3] || null };
    } else if (battle === '无战斗') {
      b = { lv: null, hp: null, note: '无战斗' };
    }
    const mm = moves.match(/^(.+?)：(.+)$/);
    espers.push({
      id: (espersMeta[nameCell] && espersMeta[nameCell].slug) || 'esper-' + (i + 1),
      name: nm ? nm[1] : nameCell,
      en: nm ? nm[2].trim() : null,
      attr: attr === '—' ? null : (ATTR[attr] || null),
      region: rp.length > 1 ? rp[0] : null,
      place: rp.length > 1 ? rp[1] : rp[0],
      placeNote: pm[2] || null,
      placeText,
      how,
      battle: b,
      battleText: battle,
      move: mm ? { name: mm[1], desc: mm[2] } : { name: null, desc: moves },
      movesText: moves,
      order: i + 1
    });
  });
  if (espers.length !== 9) fail('幻兽预期 9 只，实际 ' + espers.length);
  return espers;
}

function buildSlate() {
  const md = read(R07);
  const t = parseTables(md).find(x => x.header[0] === '章' && x.header[1] === '地区 · 地点（个数）');
  if (!t) throw new Error('research/07 里找不到石板碎片表');
  const places = [];
  const byChapter = [];
  t.rows.forEach(row => {
    const chapter = Number(row[0]);
    const sub = Number(row[2]);
    const cum = Number(row[3]);
    let region = null;
    row[1].split('；').map(s => s.trim()).filter(Boolean).forEach(group => {
      group.split('、').map(s => s.trim()).filter(Boolean).forEach((item, k) => {
        const tok = item.split(/\s+/);
        let place, count;
        if (k === 0 && tok.length >= 3) { region = tok[0]; place = tok[1]; count = Number(tok[tok.length - 1]); }
        else if (k === 0) { region = tok[0]; place = tok[0]; count = Number(tok[tok.length - 1]); }
        else { place = tok[0]; count = Number(tok[tok.length - 1]); }
        if (!count) throw new Error('无法解析石板地点：「' + item + '」');
        places.push({ chapter, region, place, count, key: 'slate-' + chapter + '-' + (places.filter(p => p.chapter === chapter).length + 1) });
      });
    });
    byChapter.push({ chapter, sub, cum });
  });
  /* 自检：每章小计、累计、总数 99 */
  byChapter.forEach(c => {
    const got = places.filter(p => p.chapter === c.chapter).reduce((s, p) => s + p.count, 0);
    if (got !== c.sub) { fail('第 ' + c.chapter + ' 章石板小计应为 ' + c.sub + '，逐项相加为 ' + got); }
    const cum = places.filter(p => p.chapter <= c.chapter).reduce((s, p) => s + p.count, 0);
    if (cum !== c.cum) { fail('第 ' + c.chapter + ' 章石板累计应为 ' + c.cum + '，逐项相加为 ' + cum); }
    console.log('  第 ' + c.chapter + ' 章：' + places.filter(p => p.chapter === c.chapter).length + ' 处地点，小计 ' + got + '，累计 ' + cum);
  });
  /* 逐片位置（research/23）：按 章 / 地区 / 地点 / # 配到每处地点，notes[n-1] 对应勾选键 key + '-' + n */
  const md23 = read(R23);
  const t23 = parseTables(md23).find(x => x.header[0] === '章' && x.header[1] === '地区' && x.header[2] === '地点' && x.header[3] === '#');
  if (!t23) throw new Error('research/23 里找不到石板碎片逐片位置表');
  const placeBy = {};
  places.forEach(p => { placeBy[p.chapter + '|' + p.region + '|' + p.place] = p; p.notes = []; });
  t23.rows.forEach((row, ri) => {
    const chapter = Number(row[0]);
    const key = chapter + '|' + row[1] + '|' + row[2];
    const p = placeBy[key];
    if (!p) { fail('research/23 第 ' + (ri + 1) + ' 行地点对不上 research/07 的石板地点：' + key); return; }
    const n = Number(row[3]);
    if (!Number.isInteger(n) || n < 1 || n > p.count) { fail('research/23 第 ' + (ri + 1) + ' 行片序 # 越界：' + key + ' #' + row[3] + '（该地点 ' + p.count + ' 个）'); return; }
    if (p.notes[n - 1]) { fail('research/23 第 ' + (ri + 1) + ' 行片序重复：' + key + ' #' + n); return; }
    const desc = row[4];
    if (!desc || desc.length < 4) { fail('research/23 第 ' + (ri + 1) + ' 行位置描述为空或过短：' + key + ' #' + n); return; }
    p.notes[n - 1] = desc;
  });
  places.forEach(p => {
    for (let i = 0; i < p.count; i++) {
      if (!p.notes[i]) fail('research/23 缺 ' + p.place + '（第 ' + p.chapter + ' 章）第 ' + (i + 1) + ' 个碎片的位置描述（' + p.key + '-' + (i + 1) + '）');
    }
  });
  const noted = places.reduce((s, p) => s + p.notes.filter(Boolean).length, 0);
  const notedExpect = places.reduce((s, p) => s + p.count, 0);
  if (noted !== notedExpect) fail('石板逐片位置应有 ' + notedExpect + ' 条，实际 ' + noted);
  console.log('  逐片位置：' + places.length + ' 处地点 / ' + noted + ' 条（research/23）');
  const total = places.reduce((s, p) => s + p.count, 0);
  if (total !== 99) fail('石板碎片总数应为 99，实际 ' + total);
  if (places.length !== 48) fail('石板碎片地点数应为 48，实际 ' + places.length);
  return { total, placeCount: places.length, places, byChapter };
}

/* 宝箱（research/25）：地点总表给章 / 地区 / 地点 / 个数 / 说明，逐宝箱表给每个箱的内容物与走法；
   地点序 = 该地点在所在章里的顺序，勾选键 chest-<章>-<地点序>-<#>，定位图图位 chest-shot-<章>-<地点序>-<#> */
function buildChests() {
  const tables = parseTables(read(R25));
  const tPlace = tables.find(x => x.header[0] === '章' && x.header[1] === '地区' && x.header[2] === '地点' && x.header[3] === '宝箱数');
  if (!tPlace) throw new Error('research/25 里找不到宝箱地点总表');
  const places = [];
  tPlace.rows.forEach((row, ri) => {
    const chapter = Number(row[0]); if (!CHAPTERS_N.has(chapter)) fail('research/25 地点总表第 ' + (ri + 1) + ' 行的章不对：' + row[0]);
    places.push({ chapter, region: row[1], place: row[2], count: Number(row[3]), miss: Number(row[4] || 0), shots: Number(row[5] || 0), note: row[6] || '', key: 'chest-' + chapter + '-' + (places.filter(p => p.chapter === chapter).length + 1), chests: [] });
  });
  const byKey = {}; places.forEach(p => { if (byKey[p.chapter + '|' + p.place]) fail('research/25 地点总表里地点重复：第 ' + p.chapter + ' 章 ' + p.place); byKey[p.chapter + '|' + p.place] = p; });
  const tChests = tables.filter(x => x.header[0] === '章' && x.header[1] === '地点' && x.header[2] === '地点序' && x.header[3] === '#');
  if (!tChests.length) throw new Error('research/25 里找不到逐宝箱位置表');
  tChests.forEach(t => t.rows.forEach(row => {
    const chapter = Number(row[0]); const p = byKey[chapter + '|' + row[1]];
    if (!p) { fail('research/25 逐宝箱表里的地点不在地点总表里：第 ' + chapter + ' 章 ' + row[1]); return; }
    if (Number(row[2]) !== Number(p.key.split('-')[2])) fail('research/25 第 ' + chapter + ' 章 ' + p.place + ' 的地点序写成 ' + row[2] + '，应为 ' + p.key.split('-')[2]);
    const n = Number(row[3]);
    if (p.chests.some(c => c.n === n)) { fail('research/25 第 ' + chapter + ' 章 ' + p.place + ' 的 # ' + n + ' 重复'); return; }
    const qty = Number(row[5]); if (!(qty >= 1)) fail('research/25 第 ' + chapter + ' 章 ' + p.place + ' #' + n + ' 的数量不对：' + row[5]);
    if (!row[4] || row[4].length < 2) fail('research/25 第 ' + chapter + ' 章 ' + p.place + ' #' + n + ' 没写内容物');
    if (!row[6] || row[6].length < 4) fail('research/25 第 ' + chapter + ' 章 ' + p.place + ' #' + n + ' 没写位置走法');
    const flag = row[7] || '';
    p.chests.push({ n, item: row[4], qty, note: row[6], miss: /可错过/.test(flag), once: /一次性/.test(flag), tbd: /走法待补/.test(flag), src: row[8] || '' });
  }));
  let miss = 0, once = 0, tbd = 0;
  places.forEach(p => {
    p.chests.sort((a, b) => a.n - b.n);
    for (let i = 0; i < p.count; i++) if (!p.chests[i] || p.chests[i].n !== i + 1) fail('research/25 第 ' + p.chapter + ' 章 ' + p.place + ' 缺第 ' + (i + 1) + ' 个宝箱（地点总表写 ' + p.count + ' 个，逐宝箱表 ' + p.chests.length + ' 行）');
    if (p.chests.length !== p.count) fail('research/25 第 ' + p.chapter + ' 章 ' + p.place + ' 的宝箱数：地点总表 ' + p.count + '，逐宝箱表 ' + p.chests.length);
    const m = p.chests.filter(c => c.miss).length; if (m !== p.miss) fail('research/25 第 ' + p.chapter + ' 章 ' + p.place + ' 的可错过数：地点总表 ' + p.miss + '，逐宝箱表 ' + m);
    miss += m; once += p.chests.filter(c => c.once).length; tbd += p.chests.filter(c => c.tbd).length;
  });
  const total = places.reduce((s, p) => s + p.chests.length, 0);
  if (total !== 219) fail('宝箱总数应为 219，实际 ' + total);
  if (places.length !== 51) fail('宝箱地点数应为 51，实际 ' + places.length);
  if (miss !== 7) fail('可错过的宝箱应为 7 个，实际 ' + miss);
  const byChapter = [];
  places.forEach(p => { let c = byChapter.filter(x => x.chapter === p.chapter)[0]; if (!c) { c = { chapter: p.chapter, places: 0, count: 0, miss: 0 }; byChapter.push(c); } c.places++; c.count += p.chests.length; c.miss += p.chests.filter(x => x.miss).length; });
  console.log('  宝箱：' + places.length + ' 处地点 / ' + total + ' 个，可错过 ' + miss + '，走法待补 ' + tbd + '（research/25）');
  return { total, placeCount: places.length, missCount: miss, onceCount: once, byChapter, places };
}
const CHAPTERS_N = new Set([1, 2, 3, 4, 5, 6, 7, 8]);
/* 世界地图野外道具（research/26）：地区总表给 章 / 地区 / 个数 / 配图 / 需要飞空艇，逐条表给每个的内容物、数量与条件；
   地区序 = 该地区在所在章里的顺序（总表行序），勾选键 field-<章>-<地区序>-<#>，定位图图位 field-shot-<章>-<地区序>-<#> */
function buildField() {
  const tables = parseTables(read(R26));
  const tReg = tables.find(x => x.header[0] === '章' && x.header[1] === '地区' && x.header[2] === '个数' && x.header[3] === '配图');
  if (!tReg) throw new Error('research/26 里找不到野外道具地区总表');
  const regions = [];
  tReg.rows.forEach((row, ri) => {
    const chapter = Number(row[0]); if (!CHAPTERS_N.has(chapter)) fail('research/26 地区总表第 ' + (ri + 1) + ' 行的章不对：' + row[0]);
    const index = regions.filter(r => r.chapter === chapter).length + 1;
    regions.push({ chapter, region: row[1], index, key: 'field-' + chapter + '-' + index, count: Number(row[2]), shots: Number(row[3] || 0), airship: Number(row[4] || 0), note: row[5] || '', items: [] });
  });
  const byKey = {}; regions.forEach(r => { const k = r.chapter + '|' + r.region; if (byKey[k]) fail('research/26 地区总表里地区重复：' + k); byKey[k] = r; });
  const tItems = tables.filter(x => x.header[0] === '章' && x.header[1] === '地区' && x.header[2] === '地区序' && x.header[3] === '#');
  if (!tItems.length) throw new Error('research/26 里找不到逐条表');
  tItems.forEach(t => t.rows.forEach(row => {
    const chapter = Number(row[0]); const r = byKey[chapter + '|' + row[1]];
    if (!r) { fail('research/26 逐条表里的地区不在地点总表里：第 ' + chapter + ' 章 ' + row[1]); return; }
    if (Number(row[2]) !== r.index) fail('research/26 第 ' + chapter + ' 章 ' + r.region + ' 的地区序写成 ' + row[2] + '，应为 ' + r.index);
    const n = Number(row[3]); if (r.items.some(x => x.n === n)) { fail('research/26 ' + r.region + ' #' + n + ' 重复'); return; }
    const qty = Number(row[5]); if (!(qty >= 1)) fail('research/26 ' + r.region + ' #' + n + ' 数量不对：' + row[5]);
    if (!row[4] || row[4].length < 2) fail('research/26 ' + r.region + ' #' + n + ' 没写内容物');
    const cond = row[6] || ''; if (!/^(—|-|需要飞空艇)$/.test(cond)) fail('research/26 ' + r.region + ' #' + n + ' 条件列只认「—」或「需要飞空艇」：' + cond);
    r.items.push({ n, item: row[4], qty, airship: cond === '需要飞空艇', shot: /g8/.test(row[7] || '') && !/g8 未列/.test(row[7] || '') });
  }));
  let shotN = 0, airN = 0;
  regions.forEach(r => {
    r.items.sort((a, b) => a.n - b.n);
    for (let i = 0; i < r.count; i++) if (!r.items[i] || r.items[i].n !== i + 1) fail('research/26 ' + r.region + ' 缺第 ' + (i + 1) + ' 个（总表 ' + r.count + ' 个，逐条 ' + r.items.length + ' 行）');
    if (r.items.length !== r.count) fail('research/26 ' + r.region + ' 个数：总表 ' + r.count + '，逐条 ' + r.items.length);
    const sh = r.items.filter(x => x.shot).length, ai = r.items.filter(x => x.airship).length;
    if (sh !== r.shots) fail('research/26 ' + r.region + ' 配图数：总表 ' + r.shots + '，逐条 ' + sh);
    if (ai !== r.airship) fail('research/26 ' + r.region + ' 需要飞空艇的数：总表 ' + r.airship + '，逐条 ' + ai);
    shotN += sh; airN += ai;
  });
  const total = regions.reduce((a, r) => a + r.items.length, 0);
  if (total !== 94) fail('野外道具总数应为 94，实际 ' + total);
  if (regions.length !== 9) fail('野外道具地区数应为 9，实际 ' + regions.length);
  if (shotN !== 93) fail('野外道具定位图应为 93，实际 ' + shotN);
  if (airN !== 12) fail('需要飞空艇的野外道具应为 12，实际 ' + airN);
  const byChapter = [];
  regions.forEach(r => { let c = byChapter.filter(x => x.chapter === r.chapter)[0]; if (!c) { c = { chapter: r.chapter, regions: 0, count: 0, shots: 0, airship: 0 }; byChapter.push(c); } c.regions++; c.count += r.items.length; c.shots += r.shots; c.airship += r.airship; });
  console.log('  野外道具：' + regions.length + ' 个地区 / ' + total + ' 个，有定位图 ' + shotN + '，需要飞空艇 ' + airN + '（research/26）');
  return { total, regionCount: regions.length, shotCount: shotN, airshipCount: airN, byChapter, regions };
}
function buildMagicite() {
  const md = read(R07);
  const t = parseTables(md).find(x => x.header[0] === '章' && x.header[1] === '来源');
  if (!t) throw new Error('research/07 里找不到魔石表');
  /* 逐条走法（research/24 §二）：按 章 / 序 配到每组 item，类别需一致；39 组缺一即失败 */
  const md24 = read(R24);
  const t24 = parseTables(md24).find(x => x.header[0] === '章' && x.header[1] === '序' && x.header[2] === '类别' && x.header[3] === '走法说明');
  if (!t24) throw new Error('research/24 里找不到魔石来源走法表');
  const noteBy = {};
  t24.rows.forEach((row, i) => {
    const k = row[0] + '|' + row[1];
    if (noteBy[k]) fail('research/24 魔石走法表第 ' + (i + 1) + ' 行重复：' + k);
    if (!row[3] || row[3].length < 6) fail('research/24 魔石走法表第 ' + (i + 1) + ' 行走法为空：' + k);
    noteBy[k] = { label: row[2], note: row[3] };
  });
  const out = t.rows.map(row => {
    const chapter = /^\d+$/.test(row[0]) ? Number(row[0]) : null;
    const items = [];
    let label = null;
    splitClauses(row[1]).forEach(clause => {
      let m = clause.match(/^(宝箱|事件|支线|采集点|竞技场首胜)：(.+)$/);
      if (m) { label = m[1]; items.push({ label, text: m[2] }); return; }
      m = clause.match(/^(BOSS|击倒报酬)\s+(.+)$/);
      if (m) { label = m[1]; items.push({ label, text: m[2] }); return; }
      if (!label) throw new Error('魔石来源缺少类别：「' + clause + '」');
      items.push({ label, text: clause });
    });
    items.forEach((it, idx) => {
      const k = row[0] + '|' + (idx + 1);
      const hit = noteBy[k];
      if (!hit) { fail('research/24 缺魔石走法：第 ' + row[0] + ' 章第 ' + (idx + 1) + ' 条（' + it.label + '「' + it.text + '」）'); return; }
      if (hit.label !== it.label) { fail('research/24 魔石走法类别对不上：' + k + '（表 ' + hit.label + ' / research/07 ' + it.label + '）'); return; }
      it.note = hit.note;
      delete noteBy[k];
    });
    return { chapter, chapterText: row[0], items };
  });
  const left = Object.keys(noteBy);
  if (left.length) fail('research/24 魔石走法多出 ' + left.length + ' 条对不上 research/07：' + left.slice(0, 5).join('、'));
  console.log('  魔石走法：' + t24.rows.length + ' 组逐条说明（research/24 §二）');
  return out;
}
/* 按句号 / 分号切分，但括号里的分隔符不算（research/07 的备注写在括号里） */
function splitClauses(s) {
  const out = [];
  let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '（') depth++;
    else if (ch === '）') depth = Math.max(0, depth - 1);
    if (!depth && (ch === '。' || ch === '；')) { if (cur.trim()) out.push(cur.trim()); cur = ''; }
    else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/* =====================================================================
   08 各章目标清单（游戏原文）
   ===================================================================== */
/* 「前往水晶塔的顶端（连续 6 步）」= 同一条目标连续显示 6 步，展开成 6 步并标 k/N */
function parseGoal(text) {
  const m = /^(.*?)（连续 (\d+) 步）$/.exec(text);
  return m ? { goal: m[1], repeat: Number(m[2]) } : { goal: text, repeat: 1 };
}
function buildSteps(core, stepsMeta) {
  const md = read(R08);
  const date = dated(md);
  const chapters = [];
  let total = 0;
  parseSections(md).forEach(sec => {
    const h = /^第 (\d) 章[\u3000\s]+(.+?)（(\d+) 步）$/.exec(sec.heading);
    if (!h) return;
    const n = Number(h[1]), title = h[2], expect = Number(h[3]);
    const lines = sec.body.map(l => l.trim()).filter(Boolean);
    const summary = lines.find(l => !/^\d+\.\s/.test(l)) || '';
    const steps = [];
    lines.forEach(l => {
      const m = /^\d+\.\s+(.+)$/.exec(l);
      if (!m) return;
      const g = parseGoal(m[1]);
      for (let k = 1; k <= g.repeat; k++) steps.push({ goal: g.goal, part: g.repeat > 1 ? k + '/' + g.repeat : null });
    });
    console.log('  第 ' + n + ' 章 ' + title.padEnd(12, ' ') + steps.length + ' 步（清单标 ' + expect + ' 步）');
    if (steps.length !== expect) { fail('第 ' + n + ' 章展开后 ' + steps.length + ' 步，与标题的 ' + expect + ' 步不符'); }
    total += steps.length;
    chapters.push({ n, title, summary, steps });
  });
  if (chapters.length !== 8) fail('research/08 应有 8 章，实际 ' + chapters.length);
  if (total !== 161) fail('research/08 共应为 161 步，实际 ' + total);
  /* 手写补充（steps-meta.js）的键「章|目标」必须对得上 08 里的某一步，防止目标改字后补充失效 */
  const meta = stepsMeta || {};
  const bare = g => g.replace(/（.*$/, '');
  const keys = Object.keys(meta);
  let orphan = 0;
  keys.forEach(k => {
    const i = k.indexOf('|');
    const ch = chapters.filter(c => c.n === Number(k.slice(0, i)))[0];
    if (!ch || !ch.steps.some(st => bare(st.goal) === k.slice(i + 1))) { fail('steps-meta.js 的键「' + k + '」在 research/08 里找不到对应的目标'); orphan++; }
  });
  const placed = {};
  chapters.forEach(c => { placed[c.n] = c.steps.filter(st => (meta[c.n + '|' + bare(st.goal)] || {}).place).length; });
  console.log('  steps-meta.js：' + keys.length + ' 条补充，' + (keys.length - orphan) + ' 条对上了目标；各章写了地点的步数 ' + chapters.map(c => c.n + ':' + placed[c.n] + '/' + c.steps.length).join(' '));
  return { date, chapters, total };
}

/* =====================================================================
   09 幻兵图鉴与推荐（职能、26 具总表、初始属性、推荐、觉醒、MR/AP）
   ===================================================================== */
function buildVisions09() {
  const md = read(R09);
  const date = dated(md);
  const tables = parseTables(md);
  const tV = tables.find(t => t.header[0] === '幻兵' && t.header[1] === '原作');
  const tA = tables.find(t => t.header[0] === '幻兵' && /^觉醒 1/.test(t.header[1] || ''));
  const tD = tables.find(t => t.header[0] === '职能' && t.header[1] === '幻兵数');
  const tAttr = tables.find(t => t.header[0] === '属性' && t.header[1] === '数量');
  const tRec = tables.find(t => t.header[0] === '职能' && t.header[1] === '推荐');
  const tHero = tables.find(t => t.header[0] === '英雄' && t.header[2] && /武器/.test(t.header[2]) && /推荐幻兵/.test(t.header[4] || ''));
  for (const [name, t] of [['幻兵总表', tV], ['觉醒表', tA], ['职能分布表', tD], ['初始属性分布表', tAttr], ['职能推荐表', tRec], ['英雄推荐表', tHero]]) {
    if (!t) throw new Error('research/09 里找不到' + name);
  }

  /* 职能定义（原文，> 引用行）、推荐理由、其他要点 */
  const sections09 = parseSections(md);
  const sec1 = sections09.find(s => /职能/.test(s.heading));
  const defLine = (sec1 ? sec1.body : []).find(l => /^>\s*/.test(l)) || '';
  const roleDefs = {};
  defLine.replace(/^>\s*/, '').split('。').map(s => s.trim()).filter(Boolean).forEach(part => {
    const m = /^(.+?)：(.+)$/.exec(part);
    if (m) roleDefs[m[1]] = m[2];
  });
  if (Object.keys(roleDefs).length !== 6) fail('职能定义应有 6 条，解析到 ' + Object.keys(roleDefs).length + ' 条：' + Object.keys(roleDefs).join('、'));

  /* 26 具总表 + 觉醒 + 大师能力 AP */
  const awakeByName = {};
  tA.rows.forEach(row => {
    if (row.length !== 4) { fail('觉醒表有一行不是 4 列：' + row.join(' | ').slice(0, 40)); return; }
    awakeByName[row[0]] = row.slice(1).map(cell => cell.split('、').map(s => s.trim()).filter(Boolean));
  });
  if (tA.rows.length !== 26) fail('觉醒表预期 26 行，实际 ' + tA.rows.length);
  const apMap = {};
  md.split(/\r?\n/).filter(l => /^\s*-\s*AP\d+：/.test(l) || /｜AP\d+：/.test(l)).forEach(line => {
    line.trim().replace(/^-\s*/, '').split('｜').forEach(chunk => {
      const m = /^AP(\d+)：(.+)$/.exec(chunk.trim());
      if (!m) { fail('AP 行无法解析：' + chunk.slice(0, 40)); return; }
      m[2].split('、').map(x => x.trim()).filter(Boolean).forEach(n => { apMap[n] = Number(m[1]); });
    });
  });
  const visions = tV.rows.map((row, i) => {
    if (row.length !== 7) { fail('幻兵总表第 ' + (i + 1) + ' 行不是 7 列'); return null; }
    const [name, origin, role, attrsCell, resoName, resoDesc, acq] = row;
    const am = acq.match(/^(.+?)\s*·\s*(.+)$/);
    const kindRaw = am ? am[1] : acq;
    const kind = /^光之祠堂/.test(kindRaw) ? 'sanctum' : /^剧情/.test(kindRaw) ? 'story' : /^支线/.test(kindRaw) ? 'side' : /^战斗/.test(kindRaw) ? 'battle' : null;
    if (!kind) fail('幻兵「' + name + '」的获取列无法识别：' + acq);
    const quest = (kindRaw.match(/^支线「(.+?)」/) || [])[1] || null;
    const awake = awakeByName[name];
    if (!awake) fail('幻兵「' + name + '」在觉醒表里找不到');
    if (!apMap[name]) fail('幻兵「' + name + '」在大师能力 AP 表里找不到');
    return {
      name, origin, role,
      attrs: attrList(attrsCell), attrsText: attrsCell,
      resonance: { name: resoName, desc: resoDesc },
      acquire: { kind, raw: kindRaw, detail: am ? am[2] : acq, quest },
      awake: awake || [[], [], []],
      masterAp: apMap[name] || null
    };
  }).filter(Boolean);
  if (visions.length !== 26) fail('幻兵预期 26 具，实际 ' + visions.length);
  const vNames = new Set(visions.map(v => v.name));
  Object.keys(awakeByName).forEach(n => { if (!vNames.has(n)) fail('觉醒表里的「' + n + '」不在幻兵总表里'); });
  Object.keys(apMap).forEach(n => { if (!vNames.has(n)) fail('AP 表里的「' + n + '」不在幻兵总表里'); });

  /* 初始属性分布：用 §三 核对 §二 的初始属性 */
  const attrCount = {};
  const attrNames = {};
  tAttr.rows.forEach(row => {
    const key = ATTR[row[0]];
    if (!key) { fail('初始属性分布表有无法识别的属性：' + row[0]); return; }
    attrCount[key] = Number(row[1]);
    attrNames[key] = row[2].split('、').map(s => s.trim()).filter(Boolean);
  });
  /* §三 的名单与 §二 的初始属性逐项核对；对不上的（research 自身不一致）记下来，页面标待核，不阻断生成 */
  const attrIssues = [];
  Object.values(ATTR).forEach(k => {
    const declared = (attrNames[k] || []).slice().sort();
    const derived = visions.filter(v => v.attrs.includes(k)).map(v => v.name).sort();
    const onlyDeclared = declared.filter(n => !derived.includes(n));
    const onlyDerived = derived.filter(n => !declared.includes(n));
    if (attrCount[k] !== derived.length || onlyDeclared.length || onlyDerived.length) {
      attrIssues.push({ attr: k, declaredCount: attrCount[k], derivedCount: derived.length, onlyDeclared, onlyDerived });
      console.log('  ！初始属性分布待核：' + ATTR_NAME[k] + ' §三 标 ' + attrCount[k] + ' 具（名单 ' + declared.join('、') + '），§二 总表是 ' + derived.length + ' 具（' + derived.join('、') + '）'
        + (onlyDeclared.length ? '；只在分布表：' + onlyDeclared.join('、') : '') + (onlyDerived.length ? '；只在总表：' + onlyDerived.join('、') : ''));
    }
  });
  const attrDist = Object.values(ATTR).map(k => ({ attr: k, count: attrCount[k], names: attrNames[k] || [], derivedCount: visions.filter(v => v.attrs.includes(k)).length }));
  /* 对不上的具体幻兵：在卡片上挂一句待核说明 */
  visions.forEach(v => {
    const notes = [];
    attrIssues.forEach(i => {
      if (i.onlyDeclared.includes(v.name)) notes.push(ATTR_NAME[i.attr] + '：属性分布表列在' + ATTR_NAME[i.attr] + '里，但总表没有写这一属，待核');
      if (i.onlyDerived.includes(v.name)) notes.push(ATTR_NAME[i.attr] + '：总表写了' + ATTR_NAME[i.attr] + '，但属性分布表的' + ATTR_NAME[i.attr] + '名单没有它，待核');
    });
    if (notes.length) v.attrNote = notes.join('；');
  });
  /* §三 的规则行（「初始属性只算能力、不含共鸣」）与英雄自身属性说明 */
  const secAttr = sections09.find(s => /三、初始属性分布/.test(s.heading)) || { body: [] };
  const attrRule = secAttr.body.map(l => stripBold(l.replace(/^>\s*/, ''))).filter(l => /^「初始属性」/.test(l)).join(' ');
  const resoAttrNote = secAttr.body.map(stripBold).find(l => /^- 终极共鸣/.test(l)) || '';
  const heroAttrNote = secAttr.body.map(stripBold).find(l => /^- 8 位英雄/.test(l)) || '';
  const attrDistNote = attrIssues.length
    ? '属性分布表（§三）与 26 具总表（§二）有 ' + attrIssues.length + ' 处对不上，已标待核：' + attrIssues.map(i => ATTR_NAME[i.attr] + '（分布表 ' + i.declaredCount + ' 具 / 总表 ' + i.derivedCount + ' 具'
      + (i.onlyDeclared.length ? '，' + i.onlyDeclared.join('、') + ' 只在分布表里' : '') + (i.onlyDerived.length ? '，' + i.onlyDerived.join('、') + ' 只在总表里' : '') + '）').join('；')
    : '';

  /* 职能分布：用 §一 表核对 §二 总表 */
  const roleDist = tD.rows.map(row => ({
    role: row[0], count: Number(row[1]),
    visions: row[2] === '无' ? [] : row[2].split('、').map(s => s.trim()).filter(Boolean),
    heroes: row[3].replace(/（.*?）/g, '').split('、').map(s => s.trim()).filter(Boolean),
    heroesRaw: row[3]
  }));
  roleDist.forEach(r => {
    const fromV = visions.filter(v => v.role === r.role).map(v => v.name).sort().join('、');
    if (r.visions.slice().sort().join('、') !== fromV) fail('职能分布：' + r.role + ' 的幻兵名单与总表不一致');
    if (r.count !== r.visions.length) fail('职能分布：' + r.role + ' 计数 ' + r.count + ' 与名单 ' + r.visions.length + ' 不符');
    if (roleDefs[r.role] === undefined) fail('职能「' + r.role + '」没有定义');
  });

  const roleRec = tRec.rows.map(row => ({ role: row[0], pick: row[1], reason: row[2] }));
  const otherNotesLine = findLine(md, /^其他要点：/);
  const roleBullets = (sec1 ? bulletLines(sec1.body) : []).map(stripBold);
  const patternNote = findLine(md, /^规律：/);

  /* 英雄推荐幻兵（§五） */
  const heroes = tHero.rows.map(row => {
    const [hero, role, weaponCell, attrsCell, recCell] = row;
    const w = weaponCell.split(' · ').map(s => s.trim());
    const recs = recCell.split('、').map(s => s.trim()).filter(Boolean).map(part => {
      const m = /^(.+?)\s+([火冰雷水风土光暗])(?:\((\d+)\))?$/.exec(part);
      if (!m) { fail('英雄推荐幻兵「' + hero + '」无法解析：' + part); return null; }
      if (!vNames.has(m[1])) fail('英雄推荐幻兵「' + hero + '」里的「' + m[1] + '」不在幻兵总表里');
      return { name: m[1], attr: ATTR[m[2]], brk: m[3] ? Number(m[3]) : null };
    }).filter(Boolean);
    return { hero, role, weapon: w[0], attackType: w[1] || null, attrs: attrList(attrsCell), recs };
  });
  if (heroes.length !== 8) fail('英雄推荐表预期 8 位，实际 ' + heroes.length);
  const heroBuildNote = findLine(md, /^思路：/);

  /* 觉醒推荐（编辑部观点）+ MR 与 AP 要点 */
  const sec6 = sections09.find(s => /六、觉醒/.test(s.heading));
  const adviceSub = sec6 ? parseSubsections(sec6.body).find(s => /觉醒推荐/.test(s.heading)) : null;
  const awakeAdvice = adviceSub ? numberedLines(adviceSub.body).map(stripBold) : [];
  const sec7 = sections09.find(s => /精通等级|MR/.test(s.heading));
  const l7 = sec7 ? sec7.body : [];
  /* §七 的三种行：顶层要点（^- ）、AP 表（^- AP90：…｜AP95：…，单独解析）、分类子项（^  - 极限技槽：…） */
  const isApLine = l => /^\s*-\s*AP\d+：/.test(l) || /｜AP\d+：/.test(l);
  const mrRules = l7.filter(l => /^- /.test(l) && !isApLine(l)).map(stripBold).map(l => l.replace(/^- /, '')).filter(l => !/：$/.test(l));
  const mrGroups = l7.filter(l => /^\s+- /.test(l) && !/^- /.test(l) && !isApLine(l)).map(l => stripBold(l.replace(/^\s+- /, ''))).map(line => {
    const m = /^(.+?)：(.+)$/.exec(line);
    if (!m) return { label: '', items: [line] };
    return { label: m[1], items: m[2].split('；').map(s => s.trim()).filter(Boolean) };
  });
  if (Object.keys(apMap).length !== 26) fail('大师能力 AP 表应覆盖 26 具幻兵，实际解析到 ' + Object.keys(apMap).length + ' 具');

  return { date, visions, roleDefs, roleDist, roleRec, roleNotes: roleBullets, otherNotes: otherNotesLine ? [otherNotesLine] : [], patternNote, heroes, heroBuildNote, attrDist, attrDistNote, attrRule, resoAttrNote, heroAttrNote, awakeAdvice, mrRules, mrGroups };
}

/* =====================================================================
   10 角色配装、极限技与饰品
   ===================================================================== */
function parseLimitCell(cell) {
  const i = cell.indexOf('：');
  if (i < 0) throw new Error('无法解析极限技：「' + cell + '」');
  const head = cell.slice(0, i), desc = cell.slice(i + 1);
  const parts = head.split(' · ').map(s => s.trim());
  const res = { name: parts[0], attr: null, learn: null, learnGroup: null, brk: null, desc };
  parts.slice(1).forEach(p => {
    const b = /^破防\s*(\d+)$/.exec(p);
    if (b) { res.brk = Number(b[1]); return; }
    const lv = /^Lv(\d+)$/.exec(p);
    if (lv) { res.learn = 'Lv' + lv[1]; return; }
    const story = /^第 (\d) 章剧情(?:（(.+)）)?$/.exec(p);
    if (story) { res.learnGroup = '第 ' + story[1] + ' 章剧情'; res.learn = '第 ' + story[1] + ' 章剧情'; res.learnNote = story[2] || null; return; }
    if (p === '无') { res.attr = 'none'; return; }
    if (ATTR[p]) { res.attr = ATTR[p]; return; }
    res.learnNote = (res.learnNote ? res.learnNote + ' · ' : '') + p;
  });
  return res;
}
function parseNumItem(s) {
  /* 「诸神黄昏·改 202（阿尔菲戈）」→ { name, num, note }；「同上」之类不匹配返回 null */
  const m = /^(.+?)\s+(\d+)(?:（(.+)）)?$/.exec(s.trim());
  if (!m) return null;
  return { name: m[1], num: Number(m[2]), note: m[3] || null };
}
function parseItemList(cell) {
  const out = [];
  cell.split(' / ').map(s => s.trim()).filter(Boolean).forEach(part => {
    const subs = part.split('、').map(s => s.trim()).filter(Boolean);
    const parsed = subs.map(parseNumItem);
    if (parsed.every(Boolean)) parsed.forEach(p => out.push(p));
    else out.push({ name: part, num: null, note: null });
  });
  return out;
}

function buildLimits10() {
  const md = read(R10);
  const date = dated(md);
  const sec = parseSections(md).find(s => /一、极限技/.test(s.heading));
  const t = parseTables(sec.body.join('\n')).find(x => x.header[0] === '英雄' && /Lv1/.test(x.header[1] || ''));
  if (!t) throw new Error('research/10 里找不到极限技表');
  const limits = t.rows.map(row => ({
    hero: row[0],
    lv1: parseLimitCell(row[1]),
    lv2: parseLimitCell(row[2])
  }));
  if (limits.length !== 8) fail('极限技预期 8 位英雄，实际 ' + limits.length);
  limits.forEach(l => {
    ['lv1', 'lv2'].forEach(k => { if (!l[k].name || !l[k].desc) fail('极限技 ' + l.hero + ' ' + k + ' 解析不完整'); });
  });
  const notes = sec.body.map(stripBold).filter(l => /^(- |槽规则：|学会等级：|加速蓄槽|数字豪华版)/.test(l)).map(l => l.replace(/^- /, ''));
  return { date, limits, notes };
}

function buildGear10() {
  const md = read(R10);
  const tables = parseTables(md);
  const tBest = tables.find(t => t.header[0] === '英雄' && /最强/.test(t.header[2] || ''));
  const tTwelve = tables.find(t => /^守护者/.test(t.header[0] || '') && t.header[1] === '武具');
  const tErin = tables.find(t => t.header[0] === '英雄' && t.header[1] === '武器' && t.header[2] === '攻击力');
  const tAcc = tables.find(t => t.header[0] === '用途' && /饰品/.test(t.header[1] || ''));
  for (const [name, t] of [['最强武器防具表', tBest], ['十二武具表', tTwelve], ['艾琳武器表', tErin], ['饰品表', tAcc]]) {
    if (!t) throw new Error('research/10 里找不到' + name);
  }

  /* 最强武器与防具：先解析所有明确写出的部位，再解析「同上」引用 */
  const slotDefs = {};
  const bestGear = tBest.rows.map(row => {
    const [hero, wtype, wcell, acell] = row;
    const w = wtype.split(' · ').map(s => s.trim());
    const list = parseItemList(wcell);
    const armor = [];
    const refs = [];
    acell.split('；').map(s => s.trim()).filter(Boolean).forEach(part => {
      const m = /^(.+?)：(.+)$/.exec(part);
      if (m) {
        if (/同上$/.test(m[1]) && m[2] === '同上') refs.push(...m[1].replace(/同上$/, '').split('/').map(s => s.trim()).filter(Boolean));
        else { const items = parseItemList(m[2]); armor.push({ slot: m[1], items }); slotDefs[m[1]] = items; }
        return;
      }
      if (part === '同上') { refs.push('重装', '轻装'); return; }
      const r = /^(.+?)\s*\/\s*(.+?)同上$/.exec(part);
      if (r) { r[1].split('/').map(s => s.trim()).filter(Boolean).concat(r[2].split('/').map(s => s.trim()).filter(Boolean)).forEach(x => refs.push(x)); return; }
      const r2 = /^(.+?)同上$/.exec(part);
      if (r2) { r2[1].split('/').map(s => s.trim()).filter(Boolean).forEach(x => refs.push(x)); return; }
      fail('最强防具「' + hero + '」有无法解析的段：' + part);
    });
    return { hero, weaponType: w[0], attackType: w[1] || null, weapons: list, armor, armorRefs: refs, armorText: acell };
  });
  bestGear.forEach(g => {
    g.armorRefs.forEach(slot => {
      if (!slotDefs[slot]) { fail('最强防具「' + g.hero + '」引用了未定义的部位：' + slot); return; }
      if (!g.armor.some(a => a.slot === slot)) g.armor.push({ slot, items: slotDefs[slot] });
    });
    delete g.armorRefs;
    if (!g.weapons.length || g.weapons.some(x => x.num === null)) fail('最强武器「' + g.hero + '」解析不完整');
    if (!g.armor.length) fail('最强防具「' + g.hero + '」没有解析到任何部位');
  });
  if (bestGear.length !== 8) fail('最强武器防具表预期 8 位英雄，实际 ' + bestGear.length);

  const sec2 = parseSections(md).find(s => /二、各英雄最强武器与防具/.test(s.heading)) || { body: [] };
  const gearNotes = sec2.body.map(stripBold).filter(l => /^- /.test(l)).map(l => l.replace(/^- /, ''));

  /* 十二武具 */
  const subT = allSubsections(md).find(s => /^十二武具/.test(s.heading)) || { body: [] };
  const twelveIntro = subT.body.map(l => stripBold(l.trim())).filter(l => l && !/^\|/.test(l) && !/^!\[/.test(l)).map(l => l.replace(/、\s+/g, '、'));
  const twelve = tTwelve.rows.map(row => {
    const [guardian, weapon, ht] = row;
    const parts = ht.split(' · ').map(s => s.trim());
    return { guardian: guardian.replace(/（.*?）/g, '').trim(), weapon, hero: parts.length > 1 ? parts[0] : null, type: parts.length > 1 ? parts[1] : parts[0] };
  });
  if (twelve.length !== 12) fail('十二武具预期 12 件，实际 ' + twelve.length);

  /* 艾琳打造武器 + 坚钢石 */
  const erinWeapons = tErin.rows.map(row => {
    const m = /^(物攻|魔攻)\s*(\d+)$/.exec(row[2]);
    if (!m) fail('艾琳武器「' + row[1] + '」攻击力无法解析：' + row[2]);
    return { hero: row[0], weapon: row[1], atkKind: m ? m[1] : null, atk: m ? Number(m[2]) : null, effect: row[3] };
  });
  if (erinWeapons.length !== 8) fail('艾琳武器预期 8 把，实际 ' + erinWeapons.length);
  const adaLine = parseSections(md).map(s => s.body).reduce((a, b) => a.concat(b), []).map(stripBold).find(l => /^坚钢石 8 处/.test(l)) || '';
  const adamantite = adaLine.replace(/^坚钢石 8 处：/, '').split('；').map(s => s.trim().replace(/。$/, '')).filter(Boolean);

  /* 推荐饰品（按用途） */
  const accessories = tAcc.rows.map(row => {
    const useRaw = row[0];
    const um = /^(.+?)（(.+?)）$/.exec(useRaw);
    const use = um ? um[1] : useRaw;
    const useNote = um ? um[2] : null;
    const items = [];
    const notes = [];
    row[1].split('；').map(s => s.trim()).filter(Boolean).forEach(chunk => {
      /* 「A、B、C —— 说明」这种写法：拆成多个饰品的名称 + 统一获得方式 */
      const dash = chunk.split('——');
      if (dash.length === 2) {
        const right = dash[1].trim();
        const rm = /^(.+?)（(.+?)）$/.exec(right);
        dash[0].split('、').map(s => s.trim()).filter(Boolean).forEach(name => items.push({ name, effect: null, obtain: rm ? rm[1] : right, note: rm && rm[2] ? rm[2] : null }));
        return;
      }
      splitTop(chunk, '、').forEach(piece => {
        const m = /^(.+?)（(.+?)）$/.exec(piece);
        if (!m) { notes.push(piece); return; }
        const eff = m[2].split(' · ');
        items.push({ name: m[1], effect: eff[0] || null, obtain: eff.length > 1 ? eff.slice(1).join(' · ') : null });
      });
    });
    return { use, useNote, items, notes };
  });
  const accCount = accessories.reduce((s, g) => s + g.items.length, 0);

  return { bestGear, gearNotes, twelve, twelveIntro, erinWeapons, adamantite, accessories, accCount };
}

/* =====================================================================
   11 支线任务一览
   ===================================================================== */
function buildQuests11() {
  const md = read(R11);
  const date = dated(md);
  const t = parseTables(md).find(x => x.header[0] === '#' && x.header[1] === '支线');
  if (!t) throw new Error('research/11 里找不到支线表');
  const sec = parseSections(md);
  const notes = (() => { const s = sec.find(x => /要点/.test(x.heading)); return s ? bulletLines(s.body).map(stripBold) : []; })();
  const CHARACTER_QUESTS = ['尼科尔的工作', '遗留的硬币', '飞向那片天空的另一端', '她最后的假日', '密西迪亚之花', '闪耀的理由', '两名最强之人', '全新的花朵'];
  const quests = t.rows.map(row => {
    const [num, name, cp, ch, reward] = row;
    const cpParts = cp.split(' / ').map(s => s.trim());
    const client = cpParts.length > 1 ? cpParts[0] : null;
    const place = cpParts.length > 1 ? cpParts.slice(1).join(' / ') : cpParts[0];
    let chapter = null, unlock = null, chapterText = ch, note = null, spoiler = false;
    const mStory = /^第 (\d) 章(?:（(.+)）)?$/.exec(ch);
    const mPost = /^通关后(?:（(.+)）)?$/.exec(ch);
    const mNone = /^未标章节(?:（(.+)）)?$/.exec(ch);
    if (mStory) {
      chapter = Number(mStory[1]);
      note = mStory[2] || null;
      if (note && /剧透/.test(note)) { spoiler = true; note = note.replace(/部分步骤含剧透，?站内折叠/, '').replace(/^，|，$/g, '') || null; }
    } else if (mPost) {
      chapter = 'post';
      unlock = (mPost[1] || '').replace(/^需\s*/, '') || null;
    } else if (mNone) {
      chapter = null;
      note = mNone[1] || null;
    } else fail('支线「' + name + '」的章节列无法识别：' + ch);
    return {
      n: Number(num), name, client, place, chapter, chapterText: ch, unlock, note, spoiler,
      character: CHARACTER_QUESTS.includes(name), reward
    };
  });
  if (quests.length !== 33) fail('支线预期 33 个，实际 ' + quests.length);
  const charCount = quests.filter(q => q.character).length;
  if (charCount !== 8) fail('角色支线预期 8 个，实际 ' + charCount);
  if (quests.some(q => q.chapter === 4)) fail('research/11 说第 4 章无支线，但解析出了第 4 章的支线');
  const counts = {};
  quests.forEach(q => { const k = String(q.chapter); counts[k] = (counts[k] || 0) + 1; });
  console.log('  按章：' + Object.keys(counts).sort().map(k => k + '→' + counts[k]).join(' ') + '；角色支线 ' + charCount + '；剧透折叠 ' + quests.filter(q => q.spoiler).length);
  return { date, quests, notes };
}

/* =====================================================================
   12 奖杯、通关与可错过要素
   ===================================================================== */
function buildTrophies12() {
  const md = read(R12);
  const date = dated(md);
  const tables = parseTables(md);
  const tChapter = tables.find(t => t.header[0] === '章' && t.header[1] === '奖杯');
  const tOther = tables.find(t => t.header[0] === '奖杯' && t.header[1] === '条件');
  const tMiss = tables.find(t => t.header[0] === '内容' && t.header[1] === '会不会错过');
  const tOneWay = tables.find(t => t.header[0] === '地点' && t.header[1] === '时机');
  const tReturn = tables.find(t => t.header[0] === '地点' && t.header[1] === '走法');
  const tDrop = tables.find(t => t.header[0] === '掉落来源' && t.header[1] === '补救来源');
  for (const [name, t] of [['章节奖杯表', tChapter], ['其余奖杯表', tOther], ['可错过表', tMiss], ['无法回头表', tOneWay], ['回去方法表', tReturn], ['掉落补救表', tDrop]]) {
    if (!t) throw new Error('research/12 里找不到' + name);
  }
  const trophies = [];
  tChapter.rows.forEach(row => trophies.push({ id: 'ch' + row[0], group: 'chapter', chapter: Number(row[0]), name: row[1], cond: '通关第 ' + row[0] + ' 章', ref: null, spoiler: true }));

  /* 剧情自然到手（3 个）：咕哎（租陆行鸟，第 1 章）、飞吧，企业号（得到飞空艇）、反抗命运的人们（第 5 章第 8 位同伴加入） */
  const storyLine = md.split(/\r?\n/).find(l => /^剧情自然到手/.test(l)) || '';
  const storyItems = (storyLine.replace(/^剧情自然到手（\d+ 个）：/, '').match(/[^、]+（[^）]+）/g) || []).map(s => {
    const m = /^(.+?)（(.+?)）$/.exec(s.trim());
    return m ? { name: m[1], cond: m[2] } : { name: s.trim(), cond: '' };
  });
  storyItems.forEach((it, i) => trophies.push({ id: 'story' + (i + 1), group: 'story', chapter: null, name: it.name, cond: it.cond, ref: null, spoiler: false }));
  if (storyItems.length !== 3) fail('剧情奖杯预期 3 个，实际 ' + storyItems.length);

  const REF_NAMES = tOther.header;
  tOther.rows.forEach((row, ri) => {
    const [namesCell, condCell, refCell] = row;
    const names = namesCell.split('/').map(s => s.trim()).filter(Boolean);
    const condParts = condCell.split('/').map(s => s.trim()).filter(Boolean);
    const ref = refCell && refCell !== '—' ? refCell : null;
    if (names.length > 1 && condParts.length === names.length) {
      names.forEach((nm, i) => trophies.push({ id: 't' + (ri + 1) + (i ? String.fromCharCode(97 + i) : ''), group: 'other', chapter: null, name: nm, cond: condParts[i], condFull: condCell, ref, spoiler: false }));
    } else {
      names.forEach((nm, i) => trophies.push({ id: 't' + (ri + 1) + (i ? String.fromCharCode(97 + i) : ''), group: 'other', chapter: null, name: nm, cond: condCell, ref, spoiler: false }));
    }
  });
  const counts = { chapter: trophies.filter(t => t.group === 'chapter').length, story: 3, other: trophies.filter(t => t.group === 'other').length };
  console.log('  奖杯：章节 ' + counts.chapter + ' + 剧情 ' + counts.story + ' + 其它 ' + counts.other + ' = ' + trophies.length + ' 个');
  if (trophies.length !== 40) fail('奖杯应为 40 个（8 + 3 + 29），实际 ' + trophies.length + ' 个');
  const nameSet = {};
  trophies.forEach(t => { if (nameSet[t.name]) fail('奖杯名重复：' + t.name); nameSet[t.name] = 1; });

  /* 其余内容（按小节） */
  const secs = parseSections(md);
  const secRoute = secs.find(s => /白金路线/.test(s.heading));
  const platRoute = secRoute ? bulletLines(secRoute.body).map(stripBold) : [];
  const secMiss = secs.find(s => /可错过/.test(s.heading));
  const missableNote = secMiss ? (secMiss.body.map(stripBold).find(l => l.trim() && !/^\|/.test(l) && !l.startsWith('#')) || '') : '';
  const missable = tMiss.rows.map(r => ({ item: r[0], missable: r[1], note: r[2] }));
  const oneWay = tOneWay.rows.map(r => ({ place: r[0], when: r[1], prep: r[2] }));
  const secOne = secs.find(s => /无法回头/.test(s.heading));
  const oneWayNote = secOne ? (secOne.body.map(stripBold).find(l => /真正无法折返/.test(l)) || '') : '';
  const returnMethods = tReturn.rows.map(r => ({ place: r[0], how: r[1] }));
  const dropRemedies = tDrop.rows.map(r => ({ drop: r[0], remedy: r[1] }));
  const secDrop = secs.find(s => /掉落补救/.test(s.heading));
  const remedyNotes = secDrop ? bulletLines(secDrop.body).map(stripBold) : [];
  const secPost = secs.find(s => /通关后/.test(s.heading));
  const postgame = secPost ? bulletLines(secPost.body).map(stripBold) : [];
  [['可错过要素', missable.length, 6], ['三次无法回头', oneWay.length, 3], ['需特殊回去方法', returnMethods.length, 6], ['掉落补救', dropRemedies.length, 8]].forEach(([label, got, want]) => {
    if (got !== want) fail(label + '预期 ' + want + ' 行，实际 ' + got + ' 行');
  });
  return { date, trophies, platRoute, missableNote, missable, oneWayNote, oneWay, returnMethods, dropRemedies, remedyNotes, postgame };
}

/* =====================================================================
   13 迷宫谜题与光之祠堂问答
   ===================================================================== */
function buildPuzzles13() {
  const md = read(R13);
  const date = dated(md);
  const tables = parseTables(md);
  const tPz = tables.find(t => t.header[0] === '谜题' && t.header[1] === '地点 / 章节');
  const tStele = tables.find(t => t.header[0] === '#' && t.header[1] === '谜语');
  if (!tPz || !tStele) throw new Error('research/13 里找不到谜题表或石碑表');
  const secs = parseSections(md);
  const subs = allSubsections(md);
  const chapterOf = cell => { const m = /第 (\d) 章(?:起)?/.exec(cell); return m ? Number(m[1]) : null; };
  const puzzles = tPz.rows.map((row, i) => {
    const [name, placeCell, solution, reward] = row;
    const pm = /^(.+?)（(.+?)）$/.exec(placeCell);
    const where = pm ? pm[1] : placeCell;
    const when = pm ? pm[2] : null;
    const bold = (solution.match(/\*\*(.+?)\*\*/g) || []).map(s => s.replace(/\*\*/g, ''));
    return { id: 'pz-' + (i + 1), n: i + 1, name, place: where, when, chapter: chapterOf(placeCell), solution: stripBold(solution), key: bold, reward: stripBold(reward),
      rewardItem: (stripBold(reward).match(/\*\*(.+?)\*\*/) || [])[1] || null, rewardOnly: /只能在此获得/.test(reward) };
  });
  if (puzzles.length !== 9) fail('research/13 谜题预期 9 个，实际 ' + puzzles.length);
  const steles = tStele.rows.map(row => {
    const m = /^(.+?)\s+Lv(\d+)$/.exec(row[2]);
    return { n: Number(row[0]), riddle: row[1], boss: m ? m[1] : row[2], lv: m ? Number(m[2]) : null, tip: row[3] };
  });
  if (steles.length !== 6) fail('至圣殿石碑预期 6 块，实际 ' + steles.length);
  /* 石碑的战斗名必须能在首领表里找到（由调用方核对） */
  const sub = re => subs.find(s => re.test(s.heading)) || { body: [] };
  const hid = sub(/^水晶塔隐形道路/);
  const hidLines = hid.body.map(l => l.trim()).filter(Boolean);
  const steps = numberedLines(hid.body).map(stripBold);
  const extra = [];
  const deadEnds = (() => {
    const i = hidLines.findIndex(l => /^死路/.test(l));
    if (i < 0) return [];
    const line = hidLines[i];
    const head = /^(死路[^：]*：)(.*)$/.exec(line);
    if (!head) return [];
    /* 4 条死路用「；」分隔，每条形如「位置「走法」报酬」 */
    const roads = head[2].split('；').map(x => x.trim()).filter(Boolean).map(x => {
      const m = /^(.+?)「(.+?)」(.+)$/.exec(x);
      return m ? { where: m[1], route: m[2], loot: m[3].replace(/。.*$/, '') } : { where: x, route: null, loot: null };
    });
    const tail = line.slice(line.indexOf('宝箱龙须') + 4);
    tail.split('。').map(x => x.trim()).filter(Boolean).forEach(x => extra.push(x));
    return roads;
  })();
  const hiddenExtra = extra;
  const carbuncle = { intro: (sub(/^卡邦库尔/).body.filter(l => l.trim() && !/^#/.test(l) && !/^\d+\.\s/.test(l.trim())).map(l => stripBold(l.trim()))), steps: numberedLines(sub(/^卡邦库尔/).body).map(stripBold) };
  const titan = sub(/^泰坦/).body.map(l => stripBold(l.trim())).filter(Boolean);
  const factory = sub(/^莫布里兹/).body.map(l => stripBold(l.trim())).filter(Boolean);
  const shrine = (secs.find(s => /光之祠堂问答/.test(s.heading)) || { body: [] }).body.map(l => stripBold(l.replace(/^- /, ''))).filter(l => l && !/^#/.test(l));
  const shrineIntro = (secs.find(s => /光之祠堂问答/.test(s.heading)) || { body: [] }).body.map(l => stripBold(l.trim())).find(l => /^没有错误答案|^祠堂原话/.test(l)) || '';
  const shrineRules = shrine.map(l => l.replace(/^\*\*/, '').replace(/\*\*$/, ''));
  if (deadEnds.length !== 4) fail('水晶塔隐形道路的死路预期 4 条，实际 ' + deadEnds.length);
  if (steps.length !== 8) fail('水晶塔隐形道路的走法预期 8 步，实际 ' + steps.length);
  return { date, puzzles, steles, hidden: { steps, deadEnds, extra: hiddenExtra }, carbuncle, titan, factory, shrineRules, shrineIntro };
}

/* =====================================================================
   14 竞技场、偷窃与刷资源、能力值
   ===================================================================== */
function buildArena14() {
  const md = read(R14);
  const date = dated(md);
  const tables = parseTables(md);
  const tRank = tables.find(t => t.header[0] === '位阶' && t.header[1] === '推荐等级');
  const tBattle = tables.find(t => t.header[0] === '战斗' && /初次通关报酬/.test(t.header[2]));
  const tShop = tables.find(t => t.header[0] === '道具' && t.header[1] === '价格');
  const tMagicite = tables.find(t => t.header[0] === '道具' && t.header[1] === '对象（稀有）');
  const tStealBoss = tables.find(t => t.header[0] === 'BOSS' && t.header[1] === '普通');
  const tSpot = tables.find(t => t.header[0] === '章' && t.header[1] === '经验值');
  const tStat = tables.find(t => t.header[0] === '能力值' && /作用/.test(t.header[1]));
  for (const [n, t] of [['位阶表', tRank], ['20 场战斗表', tBattle], ['道具交换处表', tShop], ['偷魔石表', tMagicite], ['BOSS 偷窃表', tStealBoss], ['各章最佳地点表', tSpot], ['能力值表', tStat]]) {
    if (!t) throw new Error('research/14 里找不到' + n);
  }
  const sub = re => allSubsections(md).find(s => re.test(s.heading)) || { body: [] };
  const sec = re => parseSections(md).find(s => re.test(s.heading)) || { body: [] };
  const ranks = tRank.rows.map(r => ({ rank: r[0], lv: r[1], perWin: r[2], trophy: r[3] === '无' ? null : r[3] }));
  if (ranks.length !== 4) fail('竞技场位阶预期 4 个，实际 ' + ranks.length);
  const battles = tBattle.rows.map(r => {
    const m = /^(初级|中级|上级|超上级)\s*(\d+)$/.exec(r[0]);
    if (!m) { fail('竞技场战斗名无法解析：' + r[0]); return null; }
    return { rank: m[1], no: Number(m[2]), name: r[0], lv: Number(r[1]), reward: r[2], enemies: r[3] };
  }).filter(Boolean);
  if (battles.length !== 20) fail('竞技场战斗预期 20 场，实际 ' + battles.length);
  ['初级', '中级', '上级', '超上级'].forEach(k => { if (battles.filter(b => b.rank === k).length !== 5) fail('竞技场「' + k + '」应有 5 场'); });
  const arenaIntro = sec(/一、竞技场/).body.map(stripBold).find(l => /^4 个位阶/.test(l)) || '';
  const arenaTips = bulletLines(sub(/^20 场战斗/).body).map(stripBold);
  const shopRows = tShop.rows.map(r => ({ items: r[0].split(/[、/]/).map(s => s.trim()).filter(Boolean).map(s => { const m = /^(.+?)\s*([\d,]+)$/.exec(s); return m ? { name: m[1].trim(), price: Number(m[2].replace(/,/g, '')) } : { name: s, price: null }; }), cert: r[2] === '无需证书' ? null : r[2] }));
  const shopItems = [];
  shopRows.forEach(g => g.items.forEach(it => shopItems.push({ name: it.name, price: it.price, cert: g.cert })));
  const gearCounter = stripBold(sec(/一、竞技场/).body.find(l => /^装备柜台/.test(l)) || '').replace(/^装备柜台：/, '');
  const magiciteDeal = stripBold(sec(/一、竞技场/).body.find(l => /^魔石账/.test(l)) || '').replace(/^魔石账：/, '');
  const magiciteSteal = tMagicite.rows.map(r => ({ item: r[0], target: r[1], place: r[2] }));
  /* 只能偷到的装备：三种列表行。标题形如「武器 21 行（去重 20 件）：」——行 = 来源行数，件 = 去重后的装备数 */
  const gearLines = sub(/^只能偷到的装备/).body.map(l => stripBold(l.replace(/^- /, ''))).filter(Boolean);
  const stealGear = [];
  const gearRowsByKind = {}, gearItemsByKind = {};
  /* 括号里的来源：「对象 · 地点」是一处来源；「A / B」多段都是「对象 · 地点」才是多处来源（符文射手）；
     「飞龙 · 佐尔达多世界地图 / 竞技场」只有第一段带对象 → 一处来源、两个地点；没有「·」的段落照原样当来源（对象或地点混写） */
  const parseSources = raw => {
    if (!raw) return [];
    const body = raw.replace(/，[^）]*$/, '').trim();
    const parts = splitTop(body, '/').map(s => s.trim()).filter(Boolean);
    const pair = p => { const sm = /^(.+?)\s*·\s*(.+)$/.exec(p); return sm ? { enemy: sm[1].trim(), place: sm[2].trim() } : null; };
    if (parts.length > 1 && parts.every(p => pair(p))) return parts.map(pair);
    const one = pair(body);
    if (one) return [one];
    return parts.map(p => ({ enemy: p, place: null }));
  };
  gearLines.forEach(line => {
    const m = /^(饰品|武器|防具)\s*(\d+)(?:\s*行)?(?:（[^）]*去重\s*(\d+)\s*件[^）]*）)?\s*：(.+)$/.exec(line);
    if (!m) { fail('只能偷到的装备行无法解析：' + line.slice(0, 30)); return; }
    const kind = m[1], declaredRows = Number(m[2]), declaredItems = m[3] ? Number(m[3]) : declaredRows;
    gearRowsByKind[kind] = declaredRows;
    let count = 0;
    splitTop(m[4], '、').forEach(piece => {
      const pm = /^(.+?)（(.+)）$/.exec(piece.trim());
      const names = pm ? splitTop(pm[1], '/').map(s => s.trim()).filter(Boolean) : [piece.trim()];
      const raw = pm ? pm[2] : null;
      const sources = parseSources(raw);
      names.forEach((nm, i) => {
        /* 「护盾长杖 / 疾风鞭（奥伯龙 / 研究所废墟）」：件数与来源数相同 → 逐一对应；否则每件都拥有全部来源 */
        const own = (names.length > 1 && sources.length === names.length) ? [sources[i]] : sources;
        stealGear.push({ kind, name: nm, sources: own, raw });
        count++;
      });
    });
    gearItemsByKind[kind] = count;
    if (count !== declaredItems) fail('只能偷到的' + kind + '：research 标题写去重后 ' + declaredItems + ' 件，解析到 ' + count + ' 件');
  });
  const gearRows = Object.keys(gearRowsByKind).reduce((s, k) => s + gearRowsByKind[k], 0);
  if (stealGear.length !== 40 || gearRows !== 41) fail('只能偷到的装备合计应为 41 行 / 40 件，实际 ' + gearRows + ' 行 / ' + stealGear.length + ' 件');
  const gearCount = { rows: gearRows, items: stealGear.length, rowsByKind: gearRowsByKind, itemsByKind: gearItemsByKind };
  const consumables = sub(/^值得偷的消耗品/).body.map(l => stripBold(l.replace(/^- /, ''))).filter(Boolean);
  const stealIntro = bulletLines(sec(/二、偷窃/).body).map(stripBold).filter(l => /^来源：|^配件：|^游戏不显示/.test(l));
  const stealBoss = tStealBoss.rows.map(r => ({ boss: r[0], normal: r[1] === '—' ? [] : r[1].split('、').map(s => s.trim()), rare: r[2] === '—' ? [] : r[2].split('、').map(s => s.trim()) }));
  const goldLine = sub(/偷金币/).body.map(l => stripBold(l.trim())).filter(Boolean).join(' ');
  const farmRules = bulletLines(sec(/三、刷/).body).filter(l => /^规则：/.test(l)).length ? [] : [];
  const ruleLines = sec(/三、刷/).body.filter(l => /^- /.test(l)).slice(0, 3).map(l => stripBold(l.replace(/^- /, '')));
  const mrLine = ruleLines.find(l => /MR 表/.test(l)) || '';
  const mrPairs = (mrLine.match(/MR(\d)\s*([\d,–\-]+)(?:（([^）]*)）)?/g) || []).map(s => { const m = /^MR(\d)\s*([\d,–\-]+)(?:（([^）]*)）)?$/.exec(s); return { mr: Number(m[1]), mrp: m[2], note: m[3] || null }; });
  if (mrPairs.length !== 9) fail('MR 表预期 9 阶，实际 ' + mrPairs.length);
  const spots = tSpot.rows.map(r => ({ chapter: r[0], exp: r[1], gold: r[2], mrp: r[3] }));
  const farmNotes = sub(/各章最佳地点/).body.map(l => stripBold(l.replace(/^- /, ''))).filter(l => l && !/^\|/.test(l) && !/^#/.test(l));
  const stats = tStat.rows.map(r => ({ name: r[0], effect: r[1], combat: r[2] === '' || r[2] === '—' ? null : r[2], source: r[3] || null }));
  const growthLine = sec(/四、能力值/).body.map(stripBold).find(l => /^Lv1/.test(l)) || '';
  if (!growthLine) fail('research/14 §四 里找不到 Lv1 → Lv99 的能力值行');
  /* 一行 8 位英雄：「雷因 HP 200→7,030 / MP … / 速 7→300；拉斯韦尔 …」：先按「；」切，再按 7 项切 */
  const KEYS = ['hp', 'mp', 'str', 'vit', 'mag', 'spr', 'spd'];
  const growth = growthLine.replace(/^Lv1\s*→\s*Lv99：/, '').split('；').map(part => part.trim()).filter(Boolean).map(part => {
    const m = /^([\u4e00-\u9fa5·]+)\s+(.+)$/.exec(part);
    if (!m) { fail('能力值行无法解析：' + part.slice(0, 30)); return null; }
    const pairs = splitTop(m[2], '/').map(x => x.trim().replace(/。$/, '')).map(x => { const mm = /^[^\d]*([\d,]+)→([\d,]+)$/.exec(x); return mm ? [Number(mm[1].replace(/,/g, '')), Number(mm[2].replace(/,/g, ''))] : null; });
    if (pairs.length !== 7 || pairs.some(p => !p)) { fail('能力值「' + m[1] + '」应有 7 项，实际 ' + pairs.length); return null; }
    const lv1 = {}, lv99 = {};
    pairs.forEach((p, i) => { lv1[KEYS[i]] = p[0]; lv99[KEYS[i]] = p[1]; });
    return { hero: m[1], lv1, lv99 };
  }).filter(Boolean);
  if (growth.length !== 8) fail('能力值 Lv1→Lv99 预期 8 位英雄，实际 ' + growth.length);
  const typeLine = sec(/四、能力值/).body.map(stripBold).find(l => /^物理型：/.test(l)) || '';
  return { date, ranks, arenaIntro, arenaTips, battles, shopItems, gearCounter, magiciteDeal, magiciteSteal, stealGear, consumables, stealIntro, stealBoss, goldLine, gearCount,
    rules: ruleLines, mrTable: mrPairs, spots, farmNotes, stats, growth, typeLine };
}

/* =====================================================================
   15 通关后、终盘 BOSS、状态异常
   ===================================================================== */
function buildEndgame15(knownBosses) {
  /* knownBosses：首领弱点表里的名字（含 base），用来把「蚁狮沙尘风暴 30%」切成 首领 / 招式 / 几率 */
  const md = read(R15);
  const date = dated(md);
  const tables = parseTables(md);
  const tBoss = tables.find(t => t.header[0] === 'BOSS' && /等级 \/ HP/.test(t.header[1]));
  const tOld = tables.find(t => t.header[0] === '古老武具' && t.header[1] === '位置');
  const tChest = tables.find(t => t.header[0] === '碎片' && t.header[1] === '宝箱');
  const tShip = tables.find(t => t.header[0] === '商品' && t.header[1] === '价格');
  const tStatus = tables.find(t => t.header[0] === '状态异常' && t.header[1] === '效果');
  for (const [n, t] of [['终盘 BOSS 表', tBoss], ['古老武具位置表', tOld], ['石板宝箱表', tChest], ['商船表', tShip], ['状态异常表', tStatus]]) {
    if (!t) throw new Error('research/15 里找不到' + n);
  }
  const sec = re => parseSections(md).find(s => re.test(s.heading)) || { body: [] };
  const bosses = tBoss.rows.map(r => {
    const m = /Lv(\d+)(?:\s*→\s*Lv(\d+))?；HP\s*([\d,]+)(?:\s*→\s*([\d,]+))?/.exec(r[1]);
    if (!m) { fail('终盘 BOSS「' + r[0] + '」等级 / HP 无法解析：' + r[1]); return null; }
    const n = x => x ? Number(x.replace(/,/g, '')) : null;
    return { boss: r[0], lv: n(m[1]), lv2: n(m[2]), hp: n(m[3]), hp2: n(m[4]), place: r[2], note: r[3] };
  }).filter(Boolean);
  if (bosses.length !== 8) fail('终盘 BOSS 预期 8 场，实际 ' + bosses.length);
  const ngPlus = bulletLines(sec(/通关数据/).body).map(stripBold).concat(sec(/通关数据/).body.map(stripBold).filter(l => /^没有 New Game\+/.test(l)));
  const others = stripBold(sec(/终盘 BOSS/).body.find(l => /^可选 BOSS 另有/.test(l)) || '').replace(/^可选 BOSS 另有：/, '');
  const oldGear = tOld.rows.map(r => ({ name: r[0], place: r[1] }));
  if (oldGear.length !== 12) fail('古老武具位置预期 12 件，实际 ' + oldGear.length);
  const twelveNotes = bulletLines(sec(/十二武具的古老武具位置/).body).map(stripBold);
  const caveIntro = sec(/洞窟之主/).body.map(stripBold).filter(l => l && !/^#/.test(l) && !/^\|/.test(l));
  const chests = tChest.rows.map(r => ({ count: Number(r[0]), item: stripBold(r[1]) }));
  const chestNote = sec(/最后的石板碎片宝箱/).body.map(stripBold).find(l => /^最后 3 个碎片/.test(l)) || '';
  const ships = tShip.rows.map(r => { const m = /^([\d,]+)/.exec(r[1]); return { item: r[0], price: m ? Number(m[0].replace(/,/g, '')) : null, note: r[1].replace(/^[\d,]+\s*/, '').replace(/^（|）$/g, '') || null }; });
  if (ships.length !== 5) fail('商船商品预期 5 件，实际 ' + ships.length);
  const shipNote = sec(/艘商船/).body.map(stripBold).find(l => /密西迪亚雷达共/.test(l)) || '';
  /* 雷达 13 处隐藏宝藏（research/24 §三） */
  const tRadar = parseTables(read(R24)).find(t => t.header[0] === '序' && t.header[1] === '宝藏' && t.header[2] === '扫描地点');
  if (!tRadar) throw new Error('research/24 里找不到雷达 13 处隐藏宝藏表');
  const radar = tRadar.rows.map(r => ({ n: Number(r[0]), item: r[1], place: r[2], tier: r[3], note: r[4] }));
  if (radar.length !== 13) fail('雷达隐藏宝藏应为 13 处，实际 ' + radar.length);
  radar.forEach((r, i) => {
    if (r.n !== i + 1) fail('雷达隐藏宝藏序号应为 ' + (i + 1) + '，实际 ' + r.n);
    const want = i < 5 ? '魔导天线' : i < 9 ? '共鸣石' : '高输出发电机';
    if (r.tier.indexOf(want) < 0) fail('雷达第 ' + r.n + ' 处素材应为 ' + want + '，实际「' + r.tier + '」');
  });
  const status = tStatus.rows.map(r => ({ name: r[0], effect: r[1], cure: r[2], prevent: r[3] }));
  if (status.length !== 10) fail('状态异常预期 10 种，实际 ' + status.length);
  const statusNotes = bulletLines(sec(/状态异常速查/).body).map(stripBold);
  const who = sec(/状态异常速查/).body.map(l => stripBold(l.replace(/^\s*-\s*/, ''))).find(l => /^谁会施加/.test(l)) || '';
  /* 谁会施加：按「异常 N 种敌（…）」切 */
  const casters = who.replace(/^[\s\S]*?谁会施加（最早出现的 BOSS）：/, '').replace(/。\s*$/, '').split('；').map(part => part.trim()).filter(Boolean).map(part => {
    /* 「麻痹 135 种敌（…）」「中毒 87（…）」 */
    const m = /^(麻痹|中毒|失明|混乱|沉默|睡眠|即死|石化|魅惑|狂暴)\s*(\d+)(?:\s*种敌)?（(.+)）$/.exec(part);
    if (!m) { fail('「谁会施加」有一段无法解析：' + part.slice(0, 30)); return null; }
    /* 括号里按顿号切成几个来源：「首领 招式 几率%」「首领 几率%」或只有「首领」；
       「修格斯 / 拉扎罗夫睡眠瓦斯 30%」「实验体 9 号 / 莎乐美诱惑 100%」这种是多位首领共用同一招。
       首领名必须与首领弱点表（research/06）一致，对不上时直接报错（2026-12-21 已把 research/15 的「萨达鲁士德」「魔列车」改成「萨达鲁丝德」「魔列车的本体」） */
    const known = (knownBosses || []).slice();
    const names = known.slice().sort((a, b) => b.length - a.length);
    const sources = m[3].split('、').map(x => x.trim()).filter(Boolean).map(x => {
      const rateM = /\s(\d+)%$/.exec(x);
      const rate = rateM ? Number(rateM[1]) : null;
      let body = rateM ? x.slice(0, rateM.index) : x;
      /* 开头的首领名（可能用「 / 」并列多位） */
      const bosses = [];
      let rest = body;
      /* 研究原文里首领名和招式之间没有空格（「劫掠者冲撞 100%」= 劫掠者 + 冲撞）：
         按最长优先找「开头是已知首领名」的那一个；其余当作招式。「A / B招式」是两位首领共用一招 */
      for (;;) {
        let hit = null;
        for (const nm of names) {
          if (rest === nm || rest.startsWith(nm)) { hit = nm; break; }
        }
        if (!hit) break;
        bosses.push(hit);
        rest = rest.slice(hit.length).replace(/^\s*\/\s*/, '');
      }
      if (!bosses.length) { bosses.push(body); rest = ''; }
      bosses.forEach(b => { if (known.indexOf(b) < 0) fail('research/15「谁会施加」里的「' + b + '」不在首领弱点表里（' + m[1] + '：「' + x + '」）——请核对 research/15 与 research/06 的首领译名'); });
      return { bosses, move: (rest || '').trim() || null, rate };
    });
    return { status: m[1], kinds: Number(m[2]), detail: m[3], sources };
  }).filter(Boolean);
  if (casters.length !== 10) fail('谁会施加预期 10 种异常，实际 ' + casters.length);
  return { date, ngPlus, bosses, others, oldGear, twelveNotes, caveIntro, chests, chestNote, ships, shipNote, radar, status, statusNotes, who, casters };
}

/* =====================================================================
   17 对话选项 / 18 幻兵精通等级 / 19 首领打法要点 / 20 洞窟之主
   07 §二·补 忘却之宫宝箱 / 00 繁中
   ===================================================================== */
const STAT_ORDER = ['生命值', '法力值', '力量', '体力', '魔力', '精神', '速度'];

function buildChoices17() {
  const md = read(R17);
  const date = dated(md);
  const tables = parseTables(md);
  const optTs = tables.filter(t => t.header[0] === '章' && t.header[1] === '角色' && t.header[3] === '选项 → 加成');
  if (optTs.length !== 2) throw new Error('research/17 的对话选项表应有 2 张，实际 ' + optTs.length);
  const tQ = tables.find(t => t.header[0] === '角色' && /支线/.test(t.header[1]));
  if (!tQ) throw new Error('research/17 找不到支线奖励表');
  const statRe = /^(生命值|法力值|力量|体力|魔力|精神|速度)\s*\+(\d+)$/;
  const choices = [];
  optTs.forEach((t, ti) => t.rows.forEach(row => {
    const [ch, hero, place, cell] = row;
    const spoiler = ti === 1;
    const options = splitTop(cell, '／').map(part => {
      if (spoiler) { const m = /^(\d+)\s*(.+)$/.exec(part); if (!m) throw new Error('剧透选项无法解析：' + part); const sm = statRe.exec(m[2].trim()); if (!sm) throw new Error('加成无法解析：' + part); return { idx: Number(m[1]), text: null, stat: sm[1], amount: Number(sm[2]) }; }
      const m = /^(.+?)\s*→\s*(.+)$/.exec(part); if (!m) throw new Error('选项无法解析：' + part);
      const sm = statRe.exec(m[2].trim()); if (!sm) throw new Error('加成无法解析：' + part);
      return { idx: null, text: m[1].trim(), stat: sm[1], amount: Number(sm[2]) };
    });
    if (options.length !== 3) throw new Error('「' + hero + '」的选项应为 3 个，实际 ' + options.length);
    options.forEach(o => { if (STAT_ORDER.indexOf(o.stat) < 0) throw new Error('未知能力值：' + o.stat); });
    choices.push({ n: choices.length + 1, ch: Number(ch), hero, place, spoiler, options });
  }));
  const quests = tQ.rows.map(row => {
    const [hero, qcell, bonus] = row;
    const qm = /^(.+?)（(.+?)）$/.exec(qcell);
    const bonusList = splitTop(bonus, '、').map(x => { const m = statRe.exec(x.trim()); if (!m) throw new Error('支线加成无法解析：' + x); return { stat: m[1], amount: Number(m[2]) }; });
    return { hero, quest: qm ? qm[1] : qcell, ch: qm ? Number((/第 (\d) 章/.exec(qm[2]) || [])[1] || 0) || null : null, bonus: bonusList };
  });
  const advice = parseSections(md).filter(s => /选择建议/.test(s.heading)).flatMap(s => bulletLines(s.body)).map(stripBold);
  if (choices.length !== 8) fail('research/17 对话选项应为 8 处，实际 ' + choices.length);
  if (choices.filter(c => c.spoiler).length !== 3) fail('research/17 剧透选项应为 3 处');
  if (quests.length !== 8) fail('research/17 支线奖励应为 8 条，实际 ' + quests.length);
  return { date, stats: STAT_ORDER, choices, quests, advice };
}

function buildMr18() {
  const md = read(R18);
  const date = dated(md);
  const byName = {};
  let rowsTotal = 0;
  parseSections(md).forEach(sec => {
    const name = sec.heading.trim();
    const tables = parseTables(sec.body.join('\n'));
    const t = tables.find(x => x.header[0] === 'MR' && x.header[1] === 'MRP');
    if (!t || t.rows.length !== 9) { fail('research/18「' + name + '」的 MR 表不是 9 行'); return; }
    byName[name] = t.rows.map(r => {
      const mr = Number(r[0]), mrp = Number(r[1].replace(/,/g, '')), g = stripBold(r[2]);
      let m;
      if (/^AP\+8$/.test(g) || (mr === 4 && !g)) return { mr, mrp, t: 'ap' };
      if ((m = /^(生命值|法力值|力量|体力|魔力|精神|速度)\+(\d+)$/.exec(g))) return { mr, mrp, t: 'stat', stat: m[1], n: Number(m[2]) };
      if ((m = /^(.+?)\s+(\d+)AP\s*(.*)$/.exec(g))) {
        let rest = m[3].trim(); let brk = null;
        for (let k = 0; k < 2; k++) {
          const bm = /^(\d+)破防伤害\s*(.*)$/.exec(rest); if (bm) { brk = Number(bm[1]); rest = bm[2].trim(); continue; }
          const lm = /^(\d+)法力值\s*(.*)$/.exec(rest); if (lm) { rest = lm[2].trim(); continue; }
        }
        const trunc = /[，、]$/.test(rest) || (rest.length < 10 && /(中|对象)$/.test(rest));
        return { mr, mrp, t: 'ability', name: m[1].trim(), ap: Number(m[2]), brk, desc: rest || null, trunc: trunc || null };
      }
      return { mr, mrp, t: 'master', name: g };
    });
    rowsTotal += 9;
  });
  const names = Object.keys(byName);
  if (names.length !== 26) fail('research/18 应有 26 具幻兵，实际 ' + names.length);
  if (rowsTotal !== 26 * 9) fail('research/18 行数应为 234，实际 ' + rowsTotal);
  /* 自检：MR1 = 10、MR2 = 35、MR4 = 195 对所有幻兵相同 */
  const mr4 = {};
  names.forEach(n => { const r = byName[n]; if (r[0].mrp !== 10 || r[1].mrp !== 35) fail('「' + n + '」的 MR1 / MR2 门槛不是 10 / 35'); if (r[3].t !== 'ap') fail('「' + n + '」MR4 应是 AP+8'); mr4[r[3].mrp] = (mr4[r[3].mrp] || 0) + 1; if (r[8].t !== 'ability') fail('「' + n + '」MR9 应是能力（名称 + N AP + 说明），实际 ' + JSON.stringify(r[8]).slice(0, 80)); });
  const trunc = []; names.forEach(n => byName[n].forEach(r => { if (r.trunc) trunc.push(n + ' MR' + r.mr + '「' + r.name + '」'); }));
  const mr9ap = {}; names.forEach(n => { const r = byName[n][8]; if (r.ap != null) mr9ap[r.ap] = (mr9ap[r.ap] || 0) + 1; });
  const mr9noap = names.filter(n => byName[n][8].ap == null);
  if (mr9noap.length) fail('MR9 能力缺 AP 的幻兵：' + mr9noap.join('、'));
  console.log('  MR4 门槛分布：' + Object.keys(mr4).map(k => k + ' ×' + mr4[k]).join('、') + '；MR9 能力 AP 分布：' + Object.keys(mr9ap).map(k => Number(k)).sort((a, b) => a - b).map(k => k + ' ×' + mr9ap[k]).join('、') + '；原文截断待补：' + (trunc.join('、') || '无'));
  return { date, byName, mr4, trunc, mr9ap };
}

function buildTips19(B) {
  const md = read(R19);
  const date = dated(md);
  const lines = md.split(/\r?\n/);
  const dline = lines.find(l => /普通难度数值；/.test(l)) || '';
  const di = dline.indexOf('普通难度数值；');
  const difficulty = di >= 0 ? dline.slice(di).trim() : '';
  if (!difficulty) fail('research/19 文首找不到难度倍率说明');
  const secs = parseSections(md);
  const groups = [];
  const unresolved = [];
  const byBoss = {};
  function targets(rawName, secCh) {
    const clean = rawName.replace(/（[^）]*）/g, '').trim();
    let parts = clean.split(/→|\//).map(x => x.trim()).filter(Boolean);
    if (/五维利亚斯再战/.test(rawName)) parts = B.bosses.filter(b => b.chapter === 7 && /维利亚斯/.test(b.name)).map(b => b.name);
    else if (/常暗之维利亚斯再战/.test(rawName)) parts = ['常暗之维利亚斯'];
    else if (/拉斯韦尔/.test(rawName)) parts = ['拉斯韦尔（剧情战）'];
    const out = [];
    parts.forEach(p => {
      let hits = B.bosses.filter(b => b.name === p || b.base === p);
      if (hits.length > 1 && /再战/.test(rawName) && !/五维利亚斯/.test(rawName)) { const q = hits.filter(b => b.chapter === 7); if (q.length) hits = q; }
      if (hits.length > 1 && /第 1 章/.test(rawName)) { const q = hits.filter(b => b.chapter === 1); if (q.length) hits = q; }
      if (hits.length > 1 && secCh) { const q = hits.filter(b => b.chapter === secCh); if (q.length) hits = q; }
      if (hits.length > 1) { const q = hits.filter(b => b.cat === 'story'); if (q.length) hits = q; }
      if (!hits.length) { unresolved.push(p); return; }
      if (out.indexOf(hits[0]) < 0) out.push(hits[0]);
    });
    return out;
  }
  const splitSent = s => s.split(/(?<=。)/).map(x => x.trim()).filter(Boolean);
  secs.forEach(sec => {
    const h = sec.heading.trim();
    if (/整理日期/.test(h)) return;
    const chm = /^第 (\d) 章/.exec(h);
    const secCh = chm ? Number(chm[1]) : null;
    const entries = [];
    let cur = null;
    const pushEntry = (rawName, meta, tips) => {
      if (!rawName) return;
      const ids = targets(rawName, secCh);
      const e = { raw: rawName, meta: meta || null, tips, group: h, ids: ids.map(b => b.id) };
      entries.push(e);
      ids.forEach(b => { if (!byBoss[b.id]) byBoss[b.id] = { raw: rawName, meta: meta || null, group: h, tips }; });
    };
    sec.body.forEach(line => {
      const t = line.trim();
      if (!t || /^整理日期/.test(t)) return;
      const isBullet = /^- /.test(t);
      if (!isBullet && !/^\*\*/.test(t)) return;
      const body = isBullet ? t.replace(/^- +/, '') : t;
      if (!/^\*\*/.test(body)) { if (cur) cur.tips.push(stripBold(body)); return; }
      /* 一行的形态：
         「**A**（meta）」表头式；「**A**（meta）/ **B**（meta）」合并表头；「**A**（meta）：要点」行内式；
         同一行里也可以有多个行内条目（幻兽试炼的拉姆 / 泰坦写在同一行）：按 **名字** 切段，每段后面的文字归它 */
      const re = /\*\*(.+?)\*\*\s*(?:（([^）]*)）)?\s*[：:]?\s*/g; let m; const toks = [];
      while ((m = re.exec(body))) toks.push({ name: m[1], meta: m[2] != null ? m[2] : null, start: m.index, end: re.lastIndex });
      if (!toks.length) return;
      toks.forEach((tk, i) => { tk.text = body.slice(tk.end, i + 1 < toks.length ? toks[i + 1].start : body.length).trim(); });
      const isSep = x => /^[/／、→。；;，,\s]*$/.test(x);
      if (toks.length > 1 && toks.slice(0, -1).every(tk => isSep(tk.text))) {
        /* 合并表头：**A**（meta）/ **B**（meta） */
        cur = { raw: toks.map(x => x.name).join(' / '), meta: toks.map(x => x.meta).filter(Boolean).join('；') || null, tips: [], isHeader: true };
        entries.push(cur);
        return;
      }
      toks.forEach(tk => {
        const text = tk.text.replace(/^[/／、]+\s*/, '').trim();
        if (text && !isSep(text)) { cur = null; pushEntry(tk.name, tk.meta, splitSent(stripBold(text))); }
        else { cur = { raw: tk.name, meta: tk.meta, tips: [], isHeader: true }; entries.push(cur); }
      });
    });
    entries.forEach(e => { if (e.isHeader) { delete e.isHeader; e.ids = targets(e.raw, secCh).map(b => b.id); e.ids.forEach(id => { if (!byBoss[id]) byBoss[id] = { raw: e.raw, meta: e.meta, group: h, tips: e.tips }; }); } });
    if (entries.length) groups.push({ title: h, entries });
  });
  const bossCount = B.bosses.filter(b => !b.noData).length;
  const withTips = Object.keys(byBoss).length;
  if (unresolved.length) console.log('  （提示）research/19 里这些名字没有对上首领弱点表的条目：' + unresolved.join('、'));
  const noTips = B.bosses.filter(b => /^ch\d/.test(b.id) || b.cat === 'esper-trial' || b.cat === 'arena' || b.cat === 'endgame').filter(b => !byBoss[b.id]).map(b => b.name + '(' + b.cat + ')');
  return { date, difficulty, groups, byBoss, unresolved, withTips, noTips };
}

function buildCaves20(B) {
  const md = read(R20);
  const date = dated(md);
  const tables = parseTables(md);
  const t = tables.find(x => /洞窟之主/.test(x.header[1]) && x.header[3] === '等级');
  if (!t) throw new Error('research/20 找不到洞窟之主表');
  const list = t.rows.map(r => {
    const [no, name, caveCell, lv, hp, gauge, weak, danger, mag, tips] = r;
    const cm = /^(.+?)\s*·\s*(.+?)（第 (\d) 章）$/.exec(caveCell);
    return { n: Number(no), name, cave: cm ? cm[1] : caveCell, region: cm ? cm[2] : null, ch: cm ? Number(cm[3]) : null, lv: Number(lv), hp: Number(hp.replace(/,/g, '')), gauge: Number(gauge.replace(/,/g, '')), weak: weak, danger: danger, magicite: mag, tips: stripBold(tips) };
  });
  if (list.length !== 15) fail('research/20 洞窟之主应为 15 个，实际 ' + list.length);
  const body = md.split(/\r?\n/);
  const general = body.filter(l => /^- /.test(l)).map(l => stripBold(l.replace(/^- +/, '')));
  list.forEach(c => { if (!B.bosses.some(b => b.name === c.name || b.base === c.name)) fail('research/20 的洞窟之主「' + c.name + '」不在首领弱点表里'); });
  const caveAvg = list.map(c => c.name);
  const catCave = B.bosses.filter(b => b.cat === 'cave').map(b => b.name);
  return { date, list, general, notInCatCave: caveAvg.filter(n => catCave.indexOf(n) < 0), extraInCatCave: catCave.filter(n => caveAvg.indexOf(n) < 0) };
}

/* 07 §二·补：忘却之宫 25 个宝箱（碎片数 → 房间 → 道具） */
function buildChests07() {
  const md = read(R07);
  const tables = parseTables(md);
  const t = tables.find(x => x.header.join(',') === '碎片,房间,道具,碎片,房间,道具');
  if (!t) throw new Error('research/07 找不到「忘却之宫 25 个宝箱」表（§二·补）');
  const out = [];
  t.rows.forEach(r => {
    [[0, 1, 2], [3, 4, 5]].forEach(([a, b, c]) => {
      if (r[a] === '' || r[a] == null) return;
      out.push({ count: Number(r[a]), room: r[b], item: stripBold(r[c]) });
    });
  });
  out.sort((x, y) => x.count - y.count);
  if (out.length !== 25) fail('research/07 §二·补 宝箱应为 25 个，实际 ' + out.length);
  out.forEach((x, i) => { if (x.count !== [3, 6, 9, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 89, 94, 99][i]) fail('宝箱第 ' + (i + 1) + ' 个的碎片数应为 ' + [3, 6, 9, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 89, 94, 99][i] + '，实际 ' + x.count); });
  return { date: dated(md), chests: out };
}

/* 00 §二 繁中（官方已确认的几项） */
function buildTw00() {
  const md = read(R00);
  const sec = parseSections(md).find(s => /术语/.test(s.heading)) || { body: [] };
  const sub = parseSubsections(sec.body).find(s => /^繁中/.test(s.heading));
  if (!sub) throw new Error('research/00 里找不到「繁中（官方…）」小节');
  const line = sub.body.map(stripBold).find(l => /=/.test(l) && /；/.test(l));
  if (!line) throw new Error('research/00 繁中小节找不到对照行');
  const pairs = [];
  splitTop(line, '；').forEach(cl => {
    const m = /^(.+?)\s*=\s*(.+)$/.exec(cl);
    if (!m) return;
    const zhs = m[1].replace(/（.*?）/g, '').split('/').map(x => x.trim()).filter(Boolean);
    const tws = m[2].split('/').map(x => x.trim()).filter(Boolean);
    zhs.forEach((z, i) => pairs.push({ zh: z, tw: tws[Math.min(i, tws.length - 1)] }));
  });
  const note = sub.body.map(l => stripBold(l.trim())).find(l => /其余繁中译名未核对/.test(l)) || null;
  if (!pairs.length) fail('research/00 繁中对照一条都没解析出来');
  return { date: dated(md), pairs, note };
}

/* ---------- 输出 ---------- */
function banner(...lines) {
  return ['/* ---------------------------------------------------------------------',
    ...lines.map(l => '   ' + l),
    '   --------------------------------------------------------------------- */'].join('\n');
}
/* 紧凑而可读的序列化：字符串 / 数字数组写成一行，对象数组逐行展开 */
function js(value, indent) {
  const pad = '  '.repeat(indent);
  const padIn = '  '.repeat(indent + 1);
  if (Array.isArray(value)) {
    if (!value.length) return '[]';
    const flat = value.every(v => v === null || typeof v !== 'object');
    if (flat) return '[' + value.map(v => JSON.stringify(v)).join(', ') + ']';
    return '[\n' + value.map(v => padIn + js(v, indent + 1)).join(',\n') + '\n' + pad + ']';
  }
  if (value && typeof value === 'object') {
    const keys = Object.keys(value);
    if (!keys.length) return '{}';
    return '{\n' + keys.map(k => padIn + JSON.stringify(k) + ': ' + js(value[k], indent + 1)).join(',\n') + '\n' + pad + '}';
  }
  return JSON.stringify(value);
}
let emitted = 0;
const diffs = []; /* --check：与磁盘不一致的生成文件 */
function emit(file, name, value, lines) {
  const body = 'window.FFRS_DATA = window.FFRS_DATA || {};\nwindow.FFRS_DATA.' + name + ' = ' + js(value, 0) + ';\n';
  const text = banner(...lines) + '\n(function () {\n  \'use strict\';\n' + body.trimEnd() + '\n})();\n';
  const dst = path.join(OUT, file);
  emitted++;
  if (CHECK_ONLY) {
    const cur = fs.existsSync(dst) ? fs.readFileSync(dst, 'utf8') : null;
    if (cur === text) { console.log('  ✓ assets/data/gen/' + file); return; }
    diffs.push(file + (cur == null ? '（磁盘上没有）' : '（与生成不一致）'));
    console.error('  ✗ assets/data/gen/' + file + (cur == null ? '：磁盘上没有' : '：与生成结果不一致'));
    return;
  }
  fs.writeFileSync(dst, text);
  console.log('  → assets/data/gen/' + file + '（' + (Buffer.byteLength(body) / 1024).toFixed(1) + ' KB）');
}

const main = () => {
  const meta = loadSiteScript(META);
  const core = loadSiteScript(path.join(ROOT, 'assets', 'data', 'core.js'));
  const stepsMeta = (loadSiteScript(path.join(ROOT, 'assets', 'data', 'steps-meta.js')) || {}).stepsMeta;
  const visionsMeta = (loadSiteScript(path.join(ROOT, 'assets', 'data', 'visions.js')) || {}).visionsMeta;
  const ds = {};
  [R06, R07, R08, R09, R10, R11, R12, R13, R14, R15, R17, R18, R19, R20, R23, R24, R25, R26].forEach(f => { ds[path.basename(f)] = dated(fs.existsSync(f) ? read(f) : ''); });
  console.log('读取 research/' + Object.keys(ds).map(k => k.slice(0, 2) + '（' + ds[k] + '）').join('、') + '、assets/data/meta.js');
  if (!CHECK_ONLY && !fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

  console.log('首领：');
  const B = buildBosses(meta.bossesMeta || {});
  console.log('幻兽 / 石板 / 魔石：');
  const espers = buildEspers(meta.espersMeta || {}, ds['07-幻兽与收集.md']);
  Object.keys(meta.espersMeta || {}).forEach(k => {
    const b = meta.espersMeta[k].boss;
    if (b && !B.bosses.some(x => x.id === b)) fail('幻兽「' + k + '」指向的首领 id 不存在：' + b);
  });
  const slate = buildSlate();
  const magicite = buildMagicite();
  console.log('宝箱（25）：');
  const chests25 = buildChests();
  console.log('野外道具（26）：');
  const field26 = buildField();
  const urns = meta.urns || [];
  console.log('各章目标：');
  const ST = buildSteps(core, stepsMeta);
  console.log('幻兵（09）：');
  const V9 = buildVisions09();
  console.log('  26 具；职能 ' + V9.roleDist.map(r => r.role + ' ' + r.count).join(' / ') + '；英雄推荐 ' + V9.heroes.length + ' 位；觉醒推荐 ' + V9.awakeAdvice.length + ' 条；MR 要点 ' + V9.mrGroups.map(g => g.label + ' ' + g.items.length).join('、'));
  /* 手写补充（visions.js 的 visionsMeta）与 09 总表逐个对名字：缺 / 多都算错 */
  const vNames = V9.visions.map(v => v.name);
  (visionsMeta || []).forEach(m => { if (!vNames.includes(m.name)) fail('visions.js 的 visionsMeta 里的「' + m.name + '」不在 research/09 的 26 具幻兵总表里'); });
  vNames.forEach(n => { if (!(visionsMeta || []).some(m => m.name === n)) fail('幻兵「' + n + '」在 visions.js 的 visionsMeta 里没有手写补充（slug / 英文名 / 头像记号）'); });
  const slugs = (visionsMeta || []).map(m => m.slug);
  if (new Set(slugs).size !== slugs.length) fail('visions.js 里有重复的 slug');
  console.log('极限技与配装（10）：');
  const L10 = buildLimits10();
  const G10 = buildGear10();
  console.log('  极限技 ' + L10.limits.length + ' 人 × 2；最强武器防具 ' + G10.bestGear.length + ' 人；十二武具 ' + G10.twelve.length + ' 件；艾琳武器 ' + G10.erinWeapons.length + ' 把；饰品 ' + G10.accessories.length + ' 类 ' + G10.accCount + ' 件');
  /* 十二武具的守护者名必须都在首领表「十二武具的守护者」里 */
  G10.twelve.forEach(w => {
    if (!B.bosses.some(b => b.cat === 'twelve' && b.name === w.guardian)) fail('十二武具「' + w.weapon + '」的守护者「' + w.guardian + '」不在首领弱点表的十二武具分组里');
  });
  console.log('支线（11）：');
  const Q11 = buildQuests11();
  console.log('奖杯与通关（12）：');
  const T12 = buildTrophies12();
  console.log('谜题与祠堂（13）：');
  const P13 = buildPuzzles13();
  console.log('  谜题 ' + P13.puzzles.length + ' 个；至圣殿石碑 ' + P13.steles.length + ' 块；隐形道路 ' + P13.hidden.steps.length + ' 步、死路 ' + P13.hidden.deadEnds.length + ' 条；祠堂问答说明 ' + P13.shrineRules.length + ' 条');
  P13.steles.forEach(st => { if (!B.bosses.some(b => b.name === st.boss.replace(/^\d+\s*只\s*/, ''))) fail('至圣殿石碑的战斗「' + st.boss + '」不在首领弱点表里'); });
  console.log('竞技场 / 偷窃 / 刷资源 / 能力值（14）：');
  const A14 = buildArena14();
  console.log('  位阶 ' + A14.ranks.length + '，战斗 ' + A14.battles.length + ' 场，道具交换处 ' + A14.shopItems.length + ' 件，只能偷到的装备 ' + A14.gearCount.rows + ' 行 / ' + A14.gearCount.items + ' 件（饰品 ' + A14.gearCount.itemsByKind['饰品'] + ' / 武器 ' + A14.gearCount.itemsByKind['武器'] + ' / 防具 ' + A14.gearCount.itemsByKind['防具'] + '），BOSS 偷窃 ' + A14.stealBoss.length + ' 条，MR ' + A14.mrTable.length + ' 阶，各章地点 ' + A14.spots.length + ' 行，能力值 Lv1→Lv99 ' + A14.growth.length + ' 人');
  console.log('对话选项（17）：');
  const C17 = buildChoices17();
  console.log('  对话选项 ' + C17.choices.length + ' 处（剧透 ' + C17.choices.filter(c => c.spoiler).length + ' 处），支线奖励 ' + C17.quests.length + ' 条，建议 ' + C17.advice.length + ' 条');
  console.log('幻兵精通等级（18）：');
  const MR18 = buildMr18();
  console.log('  幻兵 ' + Object.keys(MR18.byName).length + ' 具 × 9 级；MR1/2 门槛统一 10/35；MR4 均为 AP+8（' + Object.keys(MR18.mr4).map(k => k + ' ×' + MR18.mr4[k]).join('、') + '）');
  console.log('首领打法要点（19）：');
  const T19 = buildTips19(B);
  console.log('  分组 ' + T19.groups.length + '，条目 ' + T19.groups.reduce((n, g) => n + g.entries.length, 0) + '，对上首领 ' + T19.withTips + ' 个，对不上 ' + T19.unresolved.length);
  console.log('洞窟之主（20）：');
  const CV20 = buildCaves20(B);
  console.log('  洞窟之主 ' + CV20.list.length + ' 个；不在 06 洞窟之主分组的：' + (CV20.notInCatCave.join('、') || '无') + '；06 有而 20 没有的：' + (CV20.extraInCatCave.join('、') || "无"));
  console.log('忘却之宫宝箱（07 §二·补）与繁中（00）：');
  const CH07 = buildChests07();
  const TW00 = buildTw00();
  console.log('  宝箱 ' + CH07.chests.length + ' 个（' + CH07.chests[0].count + ' → ' + CH07.chests[24].count + '）；繁中已确认 ' + TW00.pairs.length + ' 项');
  console.log('通关后与状态异常（15）：');
  const E15 = buildEndgame15(B.bosses.filter(b => !b.noData).map(b => b.name).concat(B.bosses.map(b => b.base)));
  console.log('  终盘 BOSS ' + E15.bosses.length + ' 场，古老武具 ' + E15.oldGear.length + ' 处，商船 ' + E15.ships.length + ' 件，雷达隐藏宝藏 ' + E15.radar.length + ' 处，状态异常 ' + E15.status.length + ' 种 / 施加者 ' + E15.casters.length + ' 条');
  E15.bosses.forEach(x => { const hit = B.bosses.filter(b => b.name === x.boss || b.base === x.boss); if (!hit.length) fail('终盘 BOSS「' + x.boss + '」不在首领弱点表里'); });
  /* 十二武具表：8 件英雄武器按「英雄 / 类型」对应古老武具的类型，4 件防具饰品按类型文字对应 */
  E15.oldGear.forEach(g => {
    const kind = g.name.replace('古老的', '');
    const TYPE_OF = { '大剑': '大剑', '重装': '重装', '披风': '披风', '书籍': '书籍', '火枪': '火枪', '鞭': '鞭', '轻装': '轻装', '锤': '锤', '刀': '刀', '魔棒': '魔棒', '金饰': '饰品', '弓': '弓' };
    const ok = (G10.twelve || []).some(w => w.type === TYPE_OF[kind] || w.type.indexOf(TYPE_OF[kind]) === 0)
      || (kind === '披风' && (G10.twelve || []).some(w => w.guardian === '温德米亚特里克斯'));
    if (!ok) fail('古老武具「' + g.name + '」对不上十二武具表里的任何一件');
  });
  A14.stealBoss.forEach(x => { const nm = x.boss.replace(/ Ver\d+$/, ''); if (!B.bosses.some(b => b.name === x.boss || b.base === nm || b.base === x.boss || x.boss.indexOf(b.base) === 0)) console.log('  （提示）BOSS 偷窃表里的「' + x.boss + '」不在首领弱点表里（可能是竞技场 / 洞窟之主以外的名字）'); });
  A14.battles.forEach(b2 => { const names = b2.enemies; ['大口花', '小口花', '吞空巨虫', '希登', '堂大口花', '死亡机器', '巨无霸仙人掌巨怪', '魔界花皇后', '圣龙', '终焉魔兽', '欧米茄', '混沌龙', '熔龙', '野生冰原蚁狮', '黑牙'].forEach(nm => { if (names.indexOf(nm) >= 0 && !B.bosses.some(b => b.name === nm)) fail('竞技场战斗「' + b2.name + '」的敌人「' + nm + '」不在首领弱点表里'); }); });
  console.log('  白金路线 ' + T12.platRoute.length + ' 条；不可回头 ' + T12.oneWay.length + ' 处；回去方法 ' + T12.returnMethods.length + ' 处；掉落补救 ' + T12.dropRemedies.length + ' 条；通关后 ' + T12.postgame.length + ' 条');

  emit('bosses.js', 'bosses', B.bosses, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/06-首领弱点表.md（整理日期 ' + ds['06-首领弱点表.md'] + '，普通难度数值）',
    '字段：id / cat / chapter / name / base / form / lv / weak / resist / absorb / nullify /',
    '      weakVaries（set = 列出的属性随形态变化，all = 每形态变化）/ noWeak / gauge / danger',
    '手写补充（别名、地点、打法、HP、击倒报酬）在 assets/data/meta.js，站点运行时按 name 合并'
  ]);
  emit('boss-groups.js', 'bossGroups', B.groups, ['自动生成，请勿手改 —— 首领分组与各表下的备注，来源同 bosses.js']);
  emit('espers.js', 'espers', espers, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/07-幻兽与收集.md §一（整理日期 ' + ds['07-幻兽与收集.md'] + '）',
    '手写补充（slug、可获得章节、战斗对应的弱点表条目等）在 assets/data/meta.js'
  ]);
  emit('slate.js', 'slate', { total: slate.total, placeCount: slate.placeCount, byChapter: slate.byChapter, places: slate.places }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/07-幻兽与收集.md §二（整理日期 ' + ds['07-幻兽与收集.md'] + '）与 research/23-收集点位置.md（逐片位置，' + ds['23-收集点位置.md'] + '）',
    '每处地点一条：chapter / region / place / count / notes[]；key 是收集清单的勾选键前缀（第 n 个碎片为 key + \'-\' + n）；notes[n-1] 是该碎片的位置描述（按 research/23 的 # 列配对，顺序按巴哈姆特编号升序）'
  ]);
  emit('chests25.js', 'chests25', { total: chests25.total, placeCount: chests25.placeCount, missCount: chests25.missCount, onceCount: chests25.onceCount, byChapter: chests25.byChapter, places: chests25.places }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/25-宝箱位置.md（整理日期 ' + ds['25-宝箱位置.md'] + '）：game8.jp 区域页的标注地图 / 攻略チャート / 截图，IndieTome 17.rows.json，ffresonance.wiki 宝箱清单（只核事实）',
    'places[] = { chapter, region, place, count, key, note, chests[] }；key 是收集清单的勾选键前缀（第 n 个为 key + \'-\' + n），也是定位图图位 chest-shot-<章>-<地点序>-<n>',
    'chests[] = { n, item, qty, note 位置走法, miss 可错过, once 一次性区域, tbd 走法待补, src 来源 }'
  ]);
  emit('field26.js', 'field26', { total: field26.total, regionCount: field26.regionCount, shotCount: field26.shotCount, airshipCount: field26.airshipCount, byChapter: field26.byChapter, regions: field26.regions }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/26-世界地图野外道具.md（整理日期 ' + ds['26-世界地图野外道具.md'] + '）：game8.jp「フィールドのアイテムの場所一覧」831448（93 条 + 世界地图截图）与 wiki / IndieTome / NiaMeowDB 核对',
    'regions[] = { chapter, region, index, key, count, shots, airship, note, items[] }；key 是收集清单的勾选键前缀（第 n 个为 key + \'-\' + n），也是定位图图位 field-shot-<章>-<地区序>-<n>',
    'items[] = { n, item, qty, airship 需要飞空艇, shot 有定位图 }'
  ]);
  emit('magicite.js', 'magicite', magicite, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/07-幻兽与收集.md §三（整理日期 ' + ds['07-幻兽与收集.md'] + '）与 research/24-收集点位置图片与魔石来源.md §二（走法，' + ds['24-收集点位置图片与魔石来源.md'] + '）',
    '按章列出魔石来源：items[].label 为 宝箱 / 事件 / 支线 / BOSS / 击倒报酬 / 采集点 / 竞技场首胜；items[].note 为逐条走法（research/24 §二）'
  ]);
  emit('urns.js', 'urns', urns, ['瓮没有表格，数据由 meta.js 提供，这里原样转存以便页面统一读取']);
  emit('steps.js', 'goalLists', ST.chapters, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/08-各章目标清单.md（整理日期 ' + ST.date + '；目标文字为游戏画面左上角显示的原文，按出现顺序）',
    '「连续 N 步」的同一条目标已展开为 N 步，part 为 k/N；手写的地点 / 备注 / 相关卡片在 assets/data/steps-meta.js'
  ]);
  emit('visions09.js', 'visions09', V9.visions, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/09-幻兵图鉴与推荐.md §二（总表）、§六（觉醒）、§七（大师能力 AP）（整理日期 ' + V9.date + '）',
    '每具：name / origin 原作 / role / attrs 初始属性 / resonance{name,desc} / acquire{kind,raw,detail,quest} / awake[觉醒1,2,3 能力数组] / masterAp',
    '手写补充（slug、英文 / 日文名、头像记号）在 assets/data/visions.js，站点运行时按 name 合并'
  ]);
  emit('roles09.js', 'roles09', {
    defs: V9.roleDefs, dist: V9.roleDist, recommend: V9.roleRec, roleNotes: V9.roleNotes, notes: V9.otherNotes, patternNote: V9.patternNote,
    attrDist: V9.attrDist, attrDistNote: V9.attrDistNote, attrRule: V9.attrRule, resoAttrNote: V9.resoAttrNote, heroAttrNote: V9.heroAttrNote, awakeAdvice: V9.awakeAdvice, mrRules: V9.mrRules, mrGroups: V9.mrGroups
  }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/09-幻兵图鉴与推荐.md §一（职能定义与分布）、§三（初始属性分布）、§四（各职能推荐）、§六（觉醒规律与推荐）、§七（MR 与 AP）（整理日期 ' + V9.date + '）'
  ]);
  emit('heroes09.js', 'heroBuilds', { heroes: V9.heroes, note: V9.heroBuildNote }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/09-幻兵图鉴与推荐.md §五（每位英雄推荐幻兵：职能、武器 · 攻击类型、自身属性、推荐幻兵与破防值）（整理日期 ' + V9.date + '）',
    '字段：hero / role / weapon / attackType / attrs / recs[{name, attr, brk}]'
  ]);
  emit('limits.js', 'limits', { list: L10.limits, notes: L10.notes }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/10-角色配装与饰品.md §一（极限技 Lv1 / Lv2 全表与槽规则）（整理日期 ' + L10.date + '）',
    '每项：name / attr（none = 无属性，null = 未标）/ learn / learnGroup / learnNote / brk 破防值 / desc'
  ]);
  emit('gear10.js', 'gear10', {
    bestGear: G10.bestGear, notes: G10.gearNotes, twelve: G10.twelve, twelveIntro: G10.twelveIntro,
    erinWeapons: G10.erinWeapons, adamantite: G10.adamantite, accessories: G10.accessories
  }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/10-角色配装与饰品.md §二（最强武器与防具、十二武具、艾琳的武器与坚钢石）与 §三（推荐饰品）（整理日期 ' + L10.date + '）',
    'bestGear[].weapons[] = {name, num, note}（第 1 项为最强「改」形态）；armor[] = {slot, items[]}；twelve[] = {guardian, weapon, hero, type}；',
    'accessories[] = {use, useNote, items[{name, effect, obtain}], notes[]}'
  ]);
  emit('quests11.js', 'quests11', { quests: Q11.quests, notes: Q11.notes }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/11-支线任务一览.md（整理日期 ' + Q11.date + '；33 个）',
    '字段：n / name / client 委托人 / place 承接地点 / chapter（1–7 章、post 通关后、null 未标章节）/ unlock 前置 / note / spoiler / character 角色支线 / reward'
  ]);
  emit('puzzles13.js', 'puzzles13', {
    puzzles: P13.puzzles, steles: P13.steles, hidden: P13.hidden, carbuncle: P13.carbuncle, titan: P13.titan, factory: P13.factory,
    shrineRules: P13.shrineRules, shrineIntro: P13.shrineIntro
  }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/13-谜题与祠堂问答.md（整理日期 ' + P13.date + '）',
    'puzzles[] = {id, n, name, place, when, chapter, solution, key, reward, rewardItem, rewardOnly}；steles[] 至圣殿 6 块石碑；',
    'hidden = {steps 水晶塔隐形道路 8 步, deadEnds 4 条死路}；carbuncle / titan / factory 为说明与步骤；shrineRules 祠堂问答说明'
  ]);
  emit('arena14.js', 'arena14', {
    ranks: A14.ranks, intro: A14.arenaIntro, tips: A14.arenaTips, battles: A14.battles, shop: A14.shopItems, gearCounter: A14.gearCounter,
    magiciteDeal: A14.magiciteDeal, superRewards: (A14.arenaTips.find(t => /超上级报酬效果/.test(t)) || '')
  }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/14-竞技场偷窃与刷资源.md §一（整理日期 ' + A14.date + '）',
    'ranks 位阶表（含奖杯）；battles 20 场（rank / no / lv / reward / enemies）；shop 道具交换处（cert = 所需通关证书，null 无需）'
  ]);
  emit('steal14.js', 'steal14', {
    intro: A14.stealIntro, magicite: A14.magiciteSteal, gear: A14.stealGear, consumables: A14.consumables, bosses: A14.stealBoss, gold: A14.goldLine, gearCount: A14.gearCount
  }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/14-竞技场偷窃与刷资源.md §二（整理日期 ' + A14.date + '）',
    'gear 只能偷到的装备 40 件（kind 饰品 / 武器 / 防具，name，sources[] 每处来源 {enemy, place}，raw 括号原文）；gearCount 行数 / 件数（41 行 / 40 件，符文射手两处来源）；bosses BOSS 偷窃（normal / rare）'
  ]);
  emit('farming14.js', 'farming14', {
    rules: A14.rules, mrTable: A14.mrTable, spots: A14.spots, notes: A14.farmNotes
  }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/14-竞技场偷窃与刷资源.md §三（整理日期 ' + A14.date + '）',
    'rules 三条规则 + MR 表原文；mrTable MR1–9 的 MRP 与 AP；spots 各章最佳地点；notes 金属系 / 金币龟系 / 仙人掌系 / 高出现率 / 加速 / 第 1 章购物清单'
  ]);
  emit('stats14.js', 'stats14', { stats: A14.stats, growth: A14.growth, typeLine: A14.typeLine }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/14-竞技场偷窃与刷资源.md §四 能力值（整理日期 ' + A14.date + '）',
    'stats 7 项能力值与 5 项战斗数值；growth 8 位英雄 Lv1 → Lv99（hp / mp / str / vit / mag / spr / spd）'
  ]);
  emit('endgame15.js', 'endgame15', {
    ngPlus: E15.ngPlus, bosses: E15.bosses, others: E15.others, oldGear: E15.oldGear, twelveNotes: E15.twelveNotes, caveIntro: E15.caveIntro,
    chests: E15.chests, chestNote: E15.chestNote, ships: E15.ships, shipNote: E15.shipNote, radar: E15.radar, status: E15.status, statusNotes: E15.statusNotes, casters: E15.casters
  }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/15-通关后终盘与状态异常.md（整理日期 ' + E15.date + '）与 research/24 §三（雷达 13 处隐藏宝藏，' + ds['24-收集点位置图片与魔石来源.md'] + '）',
    'bosses 终盘 8 场（等级 / HP / 地点）；oldGear 十二武具的古老武具 12 处；ships 商船 5 件；status 状态异常 10 种；casters 谁会施加（status / kinds / detail）'
  ]);
  emit('trophies12.js', 'trophies12', {
    trophies: T12.trophies, platRoute: T12.platRoute, missableNote: T12.missableNote, missable: T12.missable,
    oneWayNote: T12.oneWayNote, oneWay: T12.oneWay, returnMethods: T12.returnMethods, dropRemedies: T12.dropRemedies,
    remedyNotes: T12.remedyNotes, postgame: T12.postgame
  }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/12-奖杯与通关.md（整理日期 ' + T12.date + '）',
    'trophies[] = {id, group: chapter / story / other, chapter, name, cond, ref, spoiler}，共 40 个（章节 8 + 剧情 3 + 其它 29）；',
    '另含白金路线、可错过要素、三次无法回头、6 个需特殊回去方法、掉落补救、通关后内容'
  ]);

  emit('choices17.js', 'choices17', { date: C17.date, stats: C17.stats, choices: C17.choices, quests: C17.quests, advice: C17.advice }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/17-对话选项与属性加成.md（整理日期 ' + C17.date + '）',
    'choices[] = {n, ch, hero, place, spoiler, options[{idx, text, stat, amount}]} 8 处（spoiler 3 处只有编号与加成）；quests[] = {hero, quest, ch, bonus[{stat, amount}]} 8 条；advice[] 选择建议'
  ]);
  emit('mr18.js', 'mr18', { date: MR18.date, byName: MR18.byName }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/18-幻兵精通等级表.md（整理日期 ' + MR18.date + '；2026-12-21 修订补全截断）',
    'byName[幻兵名] = [{mr, mrp, t: ability / stat / ap / master, name, ap, brk, desc, stat, n}] 9 级；MR4 是 ap（AP+8）；MR9 一律是 ability（名称 + N AP + 说明，AP 与 09 §七 的 MASTER 行一致）',
    'MR9 能力 AP 分布：' + Object.keys(MR18.mr9ap).map(k => Number(k)).sort((a, b) => a - b).map(k => k + ' ×' + MR18.mr9ap[k]).join('、')
  ]);
  emit('tips19.js', 'tips19', { date: T19.date, difficulty: T19.difficulty, groups: T19.groups, byBoss: T19.byBoss, unresolved: T19.unresolved, noTips: T19.noTips }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/19-首领打法要点.md（整理日期 ' + T19.date + '）',
    'difficulty 文首难度倍率说明；groups[] = {title, entries[{raw, meta, tips[], ids[]}]}（按文中写法分组）；byBoss[首领 id] = {raw, meta, group, tips[]}'
  ]);
  emit('caves20.js', 'caves20', { date: CV20.date, list: CV20.list, general: CV20.general, notInCatCave: CV20.notInCatCave, extraInCatCave: CV20.extraInCatCave }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/20-洞窟之主.md（整理日期 ' + CV20.date + '）',
    'list[] = {n, name, cave, region, ch, lv, hp, gauge, weak, danger, magicite, tips} 15 个；general 通用对策与顺序建议'
  ]);
  emit('chests07.js', 'chests07', { date: CH07.date, chests: CH07.chests }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/07-幻兽与收集.md §二·补（忘却之宫 25 个宝箱；整理日期 ' + CH07.date + '）',
    'chests[] = {count 需要的碎片数, room 房间, item 道具} 25 个，按碎片数升序'
  ]);
  emit('tw00.js', 'tw00', { date: TW00.date, pairs: TW00.pairs, note: TW00.note }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/00-来源与术语.md 繁中（官方，SE 亚洲繁中页已确认）小节',
    'pairs[] = {zh, tw}：官方已确认的繁中术语；其余未核对，站内标「—」'
  ]);
  if (process.exitCode) console.error('\n✗ 自检未通过（见上）。' + (CHECK_ONLY ? '未写入任何文件（--check）；请先核对 research/ 与本脚本。' : '文件已生成，但请先核对 research/ 与本脚本。'));
  else console.log('\n✓ 自检通过：首领 ' + B.bosses.length + ' 条，幻兽 ' + espers.length + ' 只，石板 ' + slate.placeCount + ' 处地点 / ' + slate.total + ' 个，宝箱 ' + chests25.placeCount + ' 处地点 / ' + chests25.total + ' 个，野外道具 ' + field26.regionCount + ' 个地区 / ' + field26.total + ' 个，魔石 ' + magicite.length + ' 组，瓮 ' + urns.length + ' 个，目标 ' + ST.total + ' 步，幻兵 ' + V9.visions.length + ' 具，极限技 ' + L10.limits.length * 2 + ' 个，饰品 ' + G10.accCount + ' 件，支线 ' + Q11.quests.length + ' 个，奖杯 ' + T12.trophies.length + ' 个，谜题 ' + P13.puzzles.length + ' 个，竞技场 ' + A14.battles.length + ' 场，只能偷到的装备 ' + A14.gearCount.rows + ' 行 / ' + A14.gearCount.items + ' 件，终盘 BOSS ' + E15.bosses.length + ' 场，状态异常 ' + E15.status.length + ' 种');
  if (CHECK_ONLY) {
    if (diffs.length) {
      process.exitCode = 1;
      console.error('✗ --check：' + diffs.length + ' / ' + emitted + ' 个生成文件与磁盘不一致（未写入）：' + diffs.join('、') + ' —— 运行 node tools/build-data.js 重新生成。');
    } else if (!process.exitCode) {
      console.log('✓ --check 一致：' + emitted + ' 个生成文件与磁盘相同（只读校验，未写入）');
    }
  }
};
main();
