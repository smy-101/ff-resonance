/* =====================================================================
   tools/build-data.js —— 从 research/ 的 Markdown 表格生成站点数据
   ---------------------------------------------------------------------
   零依赖，只需要 Node（≥ 18）。站点本身不需要构建：这里生成的
   assets/data/gen/*.js 会提交进仓库，主人直接双击 index.html 即可。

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
     assets/data/meta.js / steps-meta.js  手写补充（生成时读取并核对键）

   用法：
     node tools/build-data.js            生成并自检（条数、小计、步数、交叉核对）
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
const R12 = path.join(ROOT, 'research', '12-奖杯与通关.md');
const META = path.join(ROOT, 'assets', 'data', 'meta.js');
const OUT = path.join(ROOT, 'assets', 'data', 'gen');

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
  const total = places.reduce((s, p) => s + p.count, 0);
  if (total !== 99) fail('石板碎片总数应为 99，实际 ' + total);
  if (places.length !== 48) fail('石板碎片地点数应为 48，实际 ' + places.length);
  return { total, placeCount: places.length, places, byChapter };
}

function buildMagicite() {
  const md = read(R07);
  const t = parseTables(md).find(x => x.header[0] === '章' && x.header[1] === '来源');
  if (!t) throw new Error('research/07 里找不到魔石表');
  return t.rows.map(row => {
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
    return { chapter, chapterText: row[0], items };
  });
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
  [['可错过要素', missable.length, 5], ['三次无法回头', oneWay.length, 3], ['需特殊回去方法', returnMethods.length, 6], ['掉落补救', dropRemedies.length, 8]].forEach(([label, got, want]) => {
    if (got !== want) fail(label + '预期 ' + want + ' 行，实际 ' + got + ' 行');
  });
  return { date, trophies, platRoute, missableNote, missable, oneWayNote, oneWay, returnMethods, dropRemedies, remedyNotes, postgame };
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
function emit(file, name, value, lines) {
  const body = 'window.FFRS_DATA = window.FFRS_DATA || {};\nwindow.FFRS_DATA.' + name + ' = ' + js(value, 0) + ';\n';
  fs.writeFileSync(path.join(OUT, file), banner(...lines) + '\n(function () {\n  \'use strict\';\n' + body.trimEnd() + '\n})();\n');
  console.log('  → assets/data/gen/' + file + '（' + (Buffer.byteLength(body) / 1024).toFixed(1) + ' KB）');
}

const main = () => {
  const meta = loadSiteScript(META);
  const core = loadSiteScript(path.join(ROOT, 'assets', 'data', 'core.js'));
  const stepsMeta = (loadSiteScript(path.join(ROOT, 'assets', 'data', 'steps-meta.js')) || {}).stepsMeta;
  const visionsMeta = (loadSiteScript(path.join(ROOT, 'assets', 'data', 'visions.js')) || {}).visionsMeta;
  const ds = {};
  [R06, R07, R08, R09, R10, R11, R12].forEach(f => { ds[path.basename(f)] = dated(fs.existsSync(f) ? read(f) : ''); });
  console.log('读取 research/' + Object.keys(ds).map(k => k.slice(0, 2) + '（' + ds[k] + '）').join('、') + '、assets/data/meta.js');
  if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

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
    '来源：research/07-幻兽与收集.md §二（整理日期 ' + ds['07-幻兽与收集.md'] + '）',
    '每处地点一条：chapter / region / place / count；key 是收集清单的勾选键前缀（第 n 个碎片为 key + \'-\' + n）'
  ]);
  emit('magicite.js', 'magicite', magicite, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/07-幻兽与收集.md §三（整理日期 ' + ds['07-幻兽与收集.md'] + '）',
    '按章列出魔石来源：items[].label 为 宝箱 / 事件 / 支线 / BOSS / 击倒报酬 / 采集点 / 竞技场首胜'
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

  if (process.exitCode) console.error('\n✗ 自检未通过（见上）。文件已生成，但请先核对 research/ 与本脚本。');
  else console.log('\n✓ 自检通过：首领 ' + B.bosses.length + ' 条，幻兽 ' + espers.length + ' 只，石板 ' + slate.placeCount + ' 处地点 / ' + slate.total + ' 个，魔石 ' + magicite.length + ' 组，瓮 ' + urns.length + ' 个，目标 ' + ST.total + ' 步，幻兵 ' + V9.visions.length + ' 具，极限技 ' + L10.limits.length * 2 + ' 个，饰品 ' + G10.accCount + ' 件，支线 ' + Q11.quests.length + ' 个，奖杯 ' + T12.trophies.length + ' 个');
};
main();
