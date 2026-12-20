#!/usr/bin/env node
/* =====================================================================
   tools/build-data.js —— 从 research/ 的 Markdown 表格生成站点数据
   ---------------------------------------------------------------------
   零依赖，只需要 Node（≥ 18）。站点本身不需要构建：这里生成的
   assets/data/gen/*.js 会提交进仓库，主人直接双击 index.html 即可。

   为什么要有这个脚本：
   research/06 的首领表有 150 多行、07 的石板清单有 48 处地点，
   手抄进 JS 容易出错，以后游戏助手每补一批资料也要重抄一遍。
   让脚本直接读 research/ 的表格，数据与资料逐字对应，更新时重跑即可。

   输入（全部只读）：
     research/06-首领弱点表.md      → assets/data/gen/bosses.js
     research/07-幻兽与收集.md      → assets/data/gen/espers.js
                                      assets/data/gen/slate.js
                                      assets/data/gen/magicite.js
     research/08-各章目标清单.md     → assets/data/gen/steps.js（8 章的游戏原文目标）
     assets/data/meta.js            手写补充（固定锚点 slug 等），生成时读取
     assets/data/steps-meta.js     目标时间线的手写补充，生成时核对键是否都对得上目标

   用法：
     node tools/build-data.js            生成并自检（条数、小计、累计）
   ===================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const R06 = path.join(ROOT, 'research', '06-首领弱点表.md');
const R07 = path.join(ROOT, 'research', '07-幻兽与收集.md');
const R08 = path.join(ROOT, 'research', '08-各章目标清单.md');
const META = path.join(ROOT, 'assets', 'data', 'meta.js');
const OUT = path.join(ROOT, 'assets', 'data', 'gen');

/* ---------- 小工具 ---------- */
function read(file) { return fs.readFileSync(file, 'utf8'); }
function fail(msg) { console.error('✗ ' + msg); process.exitCode = 1; }
function dated(md) {
  const m = md.match(/整理日期：(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : '日期未知';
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

/* ---------- 属性 ---------- */
const ATTR = { '火': 'fire', '冰': 'ice', '雷': 'thunder', '水': 'water', '风': 'wind', '土': 'earth', '光': 'light', '暗': 'dark' };
function attrRun(s) {
  const out = [];
  for (const ch of s) { if (ATTR[ch]) out.push(ATTR[ch]); }
  return out;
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
    const notes = sec.body.filter(l => /^- +/.test(l)).map(l => l.replace(/^- +/, '').trim());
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
  let orphan = 0, withPlace = 0;
  keys.forEach(k => {
    const i = k.indexOf('|');
    const ch = chapters.filter(c => c.n === Number(k.slice(0, i)))[0];
    if (!ch || !ch.steps.some(st => bare(st.goal) === k.slice(i + 1))) { fail('steps-meta.js 的键「' + k + '」在 research/08 里找不到对应的目标'); orphan++; }
    else if (meta[k].place) withPlace++;
  });
  const placed = {};
  chapters.forEach(c => { placed[c.n] = c.steps.filter(st => (meta[c.n + '|' + bare(st.goal)] || {}).place).length; });
  console.log('  steps-meta.js：' + keys.length + ' 条补充，' + (keys.length - orphan) + ' 条对上了目标；各章写了地点的步数 ' + chapters.map(c => c.n + ':' + placed[c.n] + '/' + c.steps.length).join(' '));
  return { date, chapters, total };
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
  const d06 = dated(fs.existsSync(R06) ? read(R06) : ''), d07 = dated(fs.existsSync(R07) ? read(R07) : ''), d08 = dated(fs.existsSync(R08) ? read(R08) : '');
  console.log('读取 research/06（' + d06 + '）、research/07（' + d07 + '）、research/08（' + d08 + '）、assets/data/meta.js');
  if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

  console.log('首领：');
  const B = buildBosses(meta.bossesMeta || {});
  console.log('幻兽 / 石板 / 魔石：');
  const espers = buildEspers(meta.espersMeta || {}, d07);
  Object.keys(meta.espersMeta || {}).forEach(k => {
    const b = meta.espersMeta[k].boss;
    if (b && !B.bosses.some(x => x.id === b)) fail('幻兽「' + k + '」指向的首领 id 不存在：' + b);
  });
  const slate = buildSlate();
  const magicite = buildMagicite();
  const urns = meta.urns || [];
  console.log('各章目标：');
  const ST = buildSteps(core, stepsMeta);

  emit('bosses.js', 'bosses', B.bosses, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/06-首领弱点表.md（整理日期 ' + d06 + '，普通难度数值）',
    '字段：id / cat / chapter / name / base / form / lv / weak / resist / absorb / nullify /',
    '      weakVaries（set = 列出的属性随形态变化，all = 每形态变化）/ noWeak / gauge / danger',
    '手写补充（别名、地点、打法、HP、击倒报酬）在 assets/data/meta.js，站点运行时按 name 合并'
  ]);
  emit('boss-groups.js', 'bossGroups', B.groups, ['自动生成，请勿手改 —— 首领分组与各表下的备注，来源同 bosses.js']);
  emit('espers.js', 'espers', espers, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/07-幻兽与收集.md §一（整理日期 ' + d07 + '）',
    '手写补充（slug、可获得章节、战斗对应的弱点表条目等）在 assets/data/meta.js'
  ]);
  emit('slate.js', 'slate', { total: slate.total, placeCount: slate.placeCount, byChapter: slate.byChapter, places: slate.places }, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/07-幻兽与收集.md §二（整理日期 ' + d07 + '）',
    '每处地点一条：chapter / region / place / count；key 是收集清单的勾选键前缀（第 n 个碎片为 key + \'-\' + n）'
  ]);
  emit('magicite.js', 'magicite', magicite, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/07-幻兽与收集.md §三（整理日期 ' + d07 + '）',
    '按章列出魔石来源：items[].label 为 宝箱 / 事件 / 支线 / BOSS / 击倒报酬 / 采集点 / 竞技场首胜'
  ]);
  emit('urns.js', 'urns', urns, ['瓮没有表格，数据由 meta.js 提供，这里原样转存以便页面统一读取']);
  emit('steps.js', 'goalLists', ST.chapters, [
    '自动生成，请勿手改 —— node tools/build-data.js',
    '来源：research/08-各章目标清单.md（整理日期 ' + ST.date + '；目标文字为游戏画面左上角显示的原文，按出现顺序）',
    '「连续 N 步」的同一条目标已展开为 N 步，part 为 k/N；手写的地点 / 备注 / 相关卡片在 assets/data/steps-meta.js'
  ]);

  if (process.exitCode) console.error('\n✗ 自检未通过（见上）。文件已生成，但请先核对 research/ 与本脚本。');
  else console.log('\n✓ 自检通过：首领 ' + B.bosses.length + ' 条，幻兽 ' + espers.length + ' 只，石板 ' + slate.placeCount + ' 处地点 / ' + slate.total + ' 个，魔石 ' + magicite.length + ' 组，瓮 ' + urns.length + ' 个，目标 ' + ST.total + ' 步');
};
main();
