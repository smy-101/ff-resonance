#!/usr/bin/env node
/* tools/fetch-images.js —— 从官方与攻略站采集配图（第十轮）
 *
 * 读 docs/image-slots.json（图位 key 清单）与 tools/image-match.json（手写匹配规则），
 * 下载原图到 images/external/<site>/，按规则配到图位，写 tools/images.external.json
 * （tools/build-images.js 会读它生成 images/dist 与 manifest）。
 * PS Store 官方截图另生成编号总览 images/external/ps/contact-sheet-*.png（供人工挑选图位）。
 *
 * 用法：node tools/fetch-images.js [--only=chars,fextra,visions,steps,bosses,espers,ps,pslots,g8extra,gamersky,round13,slateshots,chestshots,enemies,fieldshots] [--fresh]
 *   --fresh  忽略 HTML 缓存（/tmp/ffrs-imgcache）重新抓页面
 * 依赖：Node ≥ 22（fetch）、tools/lib/chrome.js（截图总览）。需要联网。
 * 来源与许可：research/00-来源与术语.md §一（2026-12-21 更新）；ffresonance.wiki 图片禁用。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const EXT = path.join(ROOT, 'images/external');
const CACHE = '/tmp/ffrs-imgcache';
const OUT = path.join(__dirname, 'images.external.json');
const MATCH = JSON.parse(fs.readFileSync(path.join(__dirname, 'image-match.json'), 'utf8'));

const ARGS = process.argv.slice(2);
const ONLY = (ARGS.find(a => a.startsWith('--only=')) || '').replace('--only=', '').split(',').filter(Boolean);
const FRESH = ARGS.includes('--fresh');
const want = name => !ONLY.length || ONLY.includes(name);

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const G8 = 'https://game8.jp';
const FORBIDDEN = /ffresonance\.wiki/i;

function log(...a) { console.log(...a); }
function imgDims(file) {
  const b = fs.readFileSync(file);
  if (b.length > 30 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const t = b.toString('ascii', 12, 16);
    if (t === 'VP8 ') return [b.readUInt16LE(26), b.readUInt16LE(28)];
    if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (t === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  }
  if (b.length > 24 && b.toString('ascii', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b[0] === 0xff && b[1] === 0xd8) { let i = 2; while (i < b.length - 9) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } }
  return [0, 0];
}
const BOSS_INSET = 0.022; // game8 首领节/列表截图四边带装饰白框，按宽度 2.2% 裁掉
function mkdir(p) { fs.mkdirSync(p, { recursive: true }); }

/* ---------- HTTP ---------- */
async function getText(url, referer, forceFresh) {
  mkdir(CACHE);
  const key = path.join(CACHE, url.replace(/[^a-z0-9]+/gi, '_').slice(-150) + '.html');
  if (!forceFresh && !FRESH && fs.existsSync(key) && fs.statSync(key).size > 500) return fs.readFileSync(key, 'utf8');
  let err;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept': 'text/html,*/*', 'Accept-Language': 'ja,en;q=0.8', ...(referer ? { Referer: referer } : {}) }, redirect: 'follow' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const t = await r.text();
      fs.writeFileSync(key, t);
      return t;
    } catch (e) { err = e; await new Promise(r => setTimeout(r, 800 * (i + 1))); }
  }
  throw new Error('getText failed ' + url + ': ' + err.message);
}
function curl(url, referer, out) {
  mkdir(path.dirname(out));
  const args = ['-sS', '-L', '--fail', '-m', '90', '-A', UA, '-o', out];
  if (referer) args.push('-e', referer);
  args.push(url);
  execFileSync('curl', args, { stdio: ['ignore', 'ignore', 'pipe'] });
}
/** 下载到 images/external/<rel>（已存在且非空则跳过） */
function saveFile(rel, url, referer) {
  const out = path.join(EXT, rel);
  if (fs.existsSync(out) && fs.statSync(out).size > 500 && !FRESH) return out;
  if (FORBIDDEN.test(url)) throw new Error('禁用来源 ffresonance.wiki: ' + url);
  mkdir(path.dirname(out));
  let err;
  for (let i = 0; i < 3; i++) {
    try { curl(url, referer, out); if (fs.statSync(out).size > 500) return out; } catch (e) { err = e; }
    try { fs.unlinkSync(out); } catch (_) {}
    execFileSync('sleep', ['1']);
  }
  throw new Error('download failed ' + url + ': ' + (err && err.message));
}

/* ---------- 站点数据（只读） ---------- */
function loadData() {
  const sb = { window: {} };
  for (const f of ['bosses', 'espers', 'visions09']) vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/data/gen', f + '.js'), 'utf8'), sb);
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/data/visions.js'), 'utf8'), sb);
  return sb.window.FFRS_DATA;
}
const D = loadData();
const SLOTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/image-slots.json'), 'utf8')).slots;
const SLOT_KEYS = new Set(SLOTS.map(s => s.key));
/* 怪物图鉴的 enemy-icon-* / enemy-shot-* 图位由页面运行时按图决定（没图时页面上没有 data-slot），不在 docs/image-slots.json 里，按格式放行 */
const ENEMY_SLOT = /^enemy-(icon|shot)-m-\d+$/;
/* 世界地图野外道具的 field-shot-<章>-<地区序>-<#> 同样由页面运行时按图决定（没图时页面上没有 data-slot） */
const FIELD_SLOT = /^field-shot-\d+-\d+-\d+$/;
const slotWhere = k => (SLOTS.find(s => s.key === k) || {}).where || '';
const NAMES = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/raw/indietome/names.json'), 'utf8'));
const V4 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/raw/indietome/04.visions.json'), 'utf8'));
const ENEMIES = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/raw/indietome/06.enemies.json'), 'utf8'));
const JA2ZH = {};
ENEMIES.forEach(e => { const n = (NAMES['06'] || {})[String(e.rid)]; if (n && n.ja) JA2ZH[n.ja] = e.name; JA2ZH[e.row] = e.name; });

const norm = s => String(s || '').replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, '').replace(/の/g, '').replace(/\s+/g, '').toLowerCase().replace(/[・·]/g, '');
function jaToZh(ja) {
  if (!ja) return null;
  const raw = String(ja).replace(/画像$/, '').replace(/[戦戦闘]$/, '').replace(/\s*第[0-9０-９]+形態/g, '').replace(/\s*（?第?\d戦目）?/g, '').trim();
  // 先查 names.json 的 ja→zh，再查手写别名（只补对不上的）
  if (JA2ZH[raw]) return JA2ZH[raw];
  if (MATCH.bossAlias[raw]) return MATCH.bossAlias[raw];
  const n = norm(raw);
  if (MATCH.bossAlias[Object.keys(MATCH.bossAlias).find(k => norm(k) === n)]) return MATCH.bossAlias[Object.keys(MATCH.bossAlias).find(k => norm(k) === n)];
  const k = Object.keys(JA2ZH).find(k => norm(k) === n);
  return k ? JA2ZH[k] : null;
}

/* ---------- 图位条目（tools/images.external.json 的 entries） ---------- */
let EXT_JSON = { _note: '', generated: '', entries: {} };
if (fs.existsSync(OUT)) { try { EXT_JSON = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch (_) {} }
EXT_JSON.entries = EXT_JSON.entries || {};
const entries = EXT_JSON.entries;
const stats = { kept: new Set() };
const KEEP_OFFICIAL = new Set(['boss-gilgamesh']); // 已有官方过的图位保留官方图（Steam 过场）
function put(slot, e) {
  if (!(SLOT_KEYS.has(slot) || ENEMY_SLOT.test(slot) || FIELD_SLOT.test(slot))) { log('  ! 不是图位 key，跳过：' + slot); return; }
  if (KEEP_OFFICIAL.has(slot)) { delete entries[slot]; return; }
  entries[slot] = e;
  stats.kept.add(slot);
}
function putSite(slots, e) { slots.forEach(k => put(k, { ...e })); }

/* ================= 1. SE 官方角色立绘（日文官网 character 页） ================= */
async function doChars() {
  if (!want('chars')) return;
  log('\n== SE 官方角色立绘 ==');
  const urls = [];
  for (let i = 1; i <= 9; i++) {
    const n = String(i).padStart(2, '0');
    const url = `https://www.jp.square-enix.com/FFRS/assets/img/character/${n}/archive.webp`;
    saveFile(`se-char/char-${n}.webp`, url, 'https://www.jp.square-enix.com/FFRS/character/');
    urls.push(url);
  }
  // 3:4 上半身裁切：388×846 原图 → 取顶部 388×517（比值 3:4）
  const map = { 'char-rain': 1, 'char-lasswell': 2, 'char-fina': 3, 'char-dark-fina': 5, 'char-lid': 6, 'char-nichol': 7, 'char-jake': 8, 'char-sakura': 9 };
  for (const [slot, i] of Object.entries(map)) {
    const n = String(i).padStart(2, '0');
    put(slot, { from: `se-char/char-${n}.webp`, site: 'se-char', alt: '', crop: [0, 0, 388, 517], url: urls[i - 1] });
  }
  log('  9 张 archive.webp 已存 images/external/se-char/；8 个 char-* 立绘位（3:4 裁上半身）；04 常暗之维利亚斯（char-04.webp）留作备用，未占图位');
}

/* ================= 2. Fextralife 章节场景 ================= */
async function doFextra() {
  if (!want('fextra')) return;
  log('\n== Fextralife 章节场景 ==');
  const walk = 'https://finalfantasyresonance.wiki.fextralife.com/Walkthrough';
  const html = await getText(walk);
  // 页面里的章节场景图（scene-chapter-N 缩略图）；去掉 /thumb 与像素前缀取原图
  const map = {};
  for (const m of html.matchAll(/finalfantasyresonance\/(?:thumb\/)?([0-9a-f]\/[0-9a-f]{2})\/([A-Za-z]+-scene-chapter-(\d)[^"'\/\s)]*\.(?:jpg|jpeg|png|webp))/gi)) map[m[3]] = `https://static0.fextralifeimages.com/file/finalfantasyresonance/${m[1]}/${m[2]}`;
  for (let ch = 1; ch <= 8; ch++) {
    let url = map[ch];
    if (!url) { // 旧式 hash 目录兜底（见 /tmp/r10/fextra-chapters.json）
      const dirs = ['', 'e/ea', '2/2a', 'd/d8', '1/13', '4/4d', 'c/c7', 'b/bb', '3/37'];
      url = `https://static0.fextralifeimages.com/file/finalfantasyresonance/${dirs[ch]}/Finalfantasyresonance-scene-chapter-${ch}.jpg`;
    }
    url = url.replace(/\?.*$/, '');
    saveFile(`fextralife/chapter-${ch}.jpg`, url, walk);
    const alt = `第 ${ch} 章 · 章节场景（Fextralife Walkthrough）`;
    put(`chapter-${ch}`, { from: `fextralife/chapter-${ch}.jpg`, site: 'fextralife', alt, url, title: `第 ${ch} 章章节缩略图 / 章节页头图` });
    put(`chapter-${ch}-route`, { from: `fextralife/chapter-${ch}.jpg`, site: 'fextralife', alt, url, title: `第 ${ch} 章流程页图（1200×675）` });
  }
  log('  8 张场景图已存 images/external/fextralife/；8 个章节缩略图 + 8 个章节页头图');
}

/* ================= game8 公共 ================= */
const G8_PAGES = {
  chapter: { 1: '821548', 2: '833750', 3: '833834', 4: '833928', 5: '834242', 6: '834422', 7: '834861', 8: '835817' },
  visionList: '821714', bossList: '821514', esperList: '833716', storyIndex: '821513',
};
const g8url = id => `https://game8.jp/ffrs/${id}`;

/** 解析 game8 文章：按 h2/h3 分节，抽 <img> 的 alt / data-src / width */
function parseArticle(html) {
  // 先按标题切段：找 <h2 / <h3 位置，标题文本去标签
  function strip(s) { return s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim(); }
  const marks = [];
  for (const m of html.matchAll(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/g)) marks.push({ i: m.index, lvl: +m[1], title: strip(m[2]) });
  const items = [];
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = m[0];
    const get = re => { const x = tag.match(re); return x ? x[1].replace(/&amp;/g, '&') : ''; };
    const alt = get(/\balt="([^"]*)"/);
    const src = get(/\bdata-src="([^"]*)"/) || get(/\bsrc="([^"]*)"/);
    const w = +(get(/\bwidth="(\d+)"/) || 0);
    if (!/img\.game8\.jp/.test(src) || !alt) continue;
    let sec = '', sub = '';
    for (const mk of marks) { if (mk.i < m.index) { if (mk.lvl === 2) { sec = mk.title; sub = ''; } else sub = mk.title; } else break; }
    items.push({ i: m.index, alt, src, w, h2: sec, h3: sub });
  }
  return items;
}

/* ================= 3. game8 幻兵头像（26 个） ================= */
async function doVisions() {
  if (!want('visions')) return;
  log('\n== game8 幻兵头像 ==');
  const listHtml = await getText(g8url(G8_PAGES.visionList));
  // 列表里每张头像链接到各自页面：<a href="/ffrs/NNNNNN" ...><img alt="XX画像" ...>
  const links = {};
  for (const m of listHtml.matchAll(/<a\b[^>]*href="([^"]*\/ffrs\/(\d+))[^"]*"[^>]*>([\s\S]{0,600}?)<\/a>/g)) {
    const im = m[3].match(/<img\b[^>]*\balt="([^"]+?)画像"/);
    if (im && !links[im[1]]) links[im[1]] = m[2];
  }
  const jp = Object.fromEntries(V4.map(v => [v.jpName, v.name]));
  const slugOf = Object.fromEntries(D.visionsMeta.map(m => [m.name, m.slug]));
  const found = [], missing = [];
  for (const [ja, name] of Object.entries(jp)) {
    const zh = V4.find(v => v.jpName === ja).name;
    const slug = slugOf[zh]; const key = 'vision-' + slug;
    if (!slug || !SLOT_KEYS.has(key)) { missing.push(ja + '(无图位)'); continue; }
    const pid = links[ja];
    if (!pid) { missing.push(ja + '(列表无链接)'); continue; }
    const page = await getText(g8url(pid));
    const imgs = parseArticle(page).filter(x => x.alt === ja + '画像');
    // 取显示宽 80 的角色方图（50 是表格小图，页头 632/1200 不是头像）
    imgs.sort((a, b) => Math.abs((a.w || 80) - 80) - Math.abs((b.w || 80) - 80));
    const img = imgs[0];
    if (!img) { missing.push(ja + '(页面无图)'); continue; }
    const url = img.src.replace(/^\/\//, 'https://');
    const rel = `game8/vision-${slug}.webp`;
    saveFile(rel, url, g8url(pid));
    put(key, { from: rel, site: 'game8', alt: img.alt, url, title: `${zh} · 幻兵头像（${ja}）`, page: g8url(pid) });
    found.push(zh);
  }
  log(`  已配 ${found.length} / 26：${found.join('、')}`);
  if (missing.length) log('  ✗ 未配上：' + missing.join('、'));
}

/* ================= 4/5. game8 首领 / 章节页 ================= */
const bossCards = D.bosses.filter(b => SLOT_KEYS.has('boss-' + b.id)).map(b => ({ id: b.id, slot: 'boss-' + b.id, name: b.name, base: b.base || b.name, ch: b.chapter }));
function matchBossCard(zh, ch) {
  if (!zh) return null;
  const zn = norm(zh), zr = norm(String(zh).replace(/(Ver\d+)/i, '$1'));
  const hits = bossCards.filter(c => {
    const cn = norm(String(c.name).replace(/（.*?）/g, '')), cb = norm(c.base);
    return cn === zn || cb === zn || norm(c.name) === norm(zh) || cb === zr || cn === zr || (zn.length > 2 && (cb === zn || cn === zn));
  });
  if (!hits.length) return null;
  if (ch) { const byCh = hits.filter(c => c.ch === ch); if (byCh.length) return byCh.length === 1 ? byCh[0] : null; return hits.length === 1 ? hits[0] : null; }
  return hits.length === 1 ? hits[0] : null;
}
const BOSS_DONE = {}; // slot → { from, alt, url }

async function doBosses() {
  if (!want('bosses')) return;
  log('\n== game8 首领列表（821514） ==');
  Object.keys(entries).forEach(k => { if (/^boss-/.test(k) && entries[k].site === 'game8') delete entries[k]; });
  Object.keys(BOSS_DONE).forEach(k => delete BOSS_DONE[k]);
  const html = await getText(g8url(G8_PAGES.bossList));
  // 表格行：<tr ...> ... <img alt="XX画像" data-src=...> ... </tr>
  let n = 0, miss = [];
  const rows = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(m => m[1]).filter(r => /img\.game8\.jp/.test(r) && /alt="[^"]+画像"/.test(r));
  for (const r of rows) {
    const im = r.match(/<img\b[^>]*\balt="([^"]+?)画像"[^>]*>/);
    if (!im) continue;
    const ja = im[1];
    const src = (im[0].match(/\bdata-src="([^"]+)"/) || im[0].match(/\bsrc="([^"]+)"/) || [])[1];
    if (!src) continue;
    const text = r.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const chm = text.match(/（\s*(\d)\s*章\s*）/);
    const ch = chm ? +chm[1] : null;
    const zh = jaToZh(ja);
    const card = matchBossCard(zh, ch);
    if (!card) { miss.push(`${ja}（${zh || '?'}${ch ? ' ' + ch + '章' : ''}）`); continue; }
    if (BOSS_DONE[card.slot]) continue;
    const url = src.replace(/^\/\//, 'https://');
    const rel = `game8/boss-${card.id}.webp`;
    const abs = saveFile(rel, url, g8url(G8_PAGES.bossList));
    const dim = imgDims(abs);
    if (dim[0] < 300) { miss.push(`${ja}（${card.name}，原图仅 ${dim[0]}×${dim[1]} 太小未用）`); continue; }
    BOSS_DONE[card.slot] = { from: rel, site: 'game8', alt: ja + '画像', inset: BOSS_INSET, url, title: `${card.name}（${ja}）· 首领页`, page: g8url(G8_PAGES.bossList) };
    n++;
  }
  log(`  首领列表：${rows.length} 行 → 配上 ${n} 张`);
  if (miss.length) log('  列表未配上（可能不是站点首领卡或同名多形态）：' + miss.slice(0, 40).join('、') + (miss.length > 40 ? ' …' : ''));
  EXT_JSON._bossDone = Object.assign(EXT_JSON._bossDone || {}, BOSS_DONE);
}

const CH_STATE = {}; // ch → { items: [{idx, alt, src, w}], steps: [] }
async function loadChapter(ch) {
  if (CH_STATE[ch]) return CH_STATE[ch];
  const id = G8_PAGES.chapter[ch];
  const pageUrl = g8url(id);
  const html = await getText(pageUrl);
  const all = parseArticle(html);
  const chart = all.filter(x => /チャート/.test(x.h2) && !/^\s*$/.test(x.alt));
  const boss = all.filter(x => /ボス/.test(x.h2) || /ボス/.test(x.h3 || ''));
  CH_STATE[ch] = { pageUrl, all, chart, boss };
  return CH_STATE[ch];
}

/** 章节页的 BOSS 图（ボス节 + チャート里的「XX画像」）补充 BOSS 卡 */
async function doBossesFromChapters() {
  if (!want('bosses')) return;
  log('\n== 章节页 BOSS 图补充 ==');
  for (let ch = 1; ch <= 8; ch++) {
    const { all, pageUrl } = await loadChapter(ch);
    // 候选：章节页里所有 alt 能按 names.json 对到同章首领卡的图（画像 / 战斗截图 / 名字直写）
    const cands = all.filter(x => x.alt && x.alt.length <= 24 && /img\.game8\.jp/.test(x.src));
    for (const c of cands) {
      if (/^(火|氷|雷|水|風|土|光|闇)$/.test(c.alt) || /マップ|マップ|石版|かけら|宝箱|ポット|選択肢|スイッチ|セーブ|エレベータ|はしご|分かれ道|侵入|会話|部屋/.test(c.alt)) continue;
      const ja = c.alt.replace(/画像$/, '');
      const zh = jaToZh(ja);
      const card = matchBossCard(zh, ch);
      if (!card || BOSS_DONE[card.slot]) continue;
      const url = c.src.replace(/^\/\//, 'https://');
      const rel = `game8/boss-${card.id}.webp`;
      const abs2 = saveFile(rel, url, pageUrl);
      const dim2 = imgDims(abs2);
      if (dim2[0] < 300) continue;
      const inBossSec = /ボス/.test(c.h2 || '') || /ボス/.test(c.h3 || '');
      BOSS_DONE[card.slot] = { from: rel, site: 'game8', alt: c.alt, inset: inBossSec ? BOSS_INSET : 0, url, title: `${card.name}（${ja}）· 第 ${ch} 章攻略页`, page: pageUrl };
    }
  }
  const slots = Object.keys(BOSS_DONE).filter(k => SLOT_KEYS.has(k));
  slots.forEach(k => put(k, BOSS_DONE[k]));
  const left = bossCards.filter(c => !BOSS_DONE[c.slot]);
  log(`  首领图位已配 ${slots.length} / ${bossCards.length}；仍缺（用官方/占位）：${left.map(c => c.name).join('、')}`);
}

/* ================= 4. game8 步骤截图（章节页 チャート） ================= */
function stepSlotsOf(ch) {
  return SLOTS.filter(s => new RegExp(`^step-${ch}-\\d+$`).test(s.key)).map(s => {
    // where 形如「目标时间线 · 第 03 步 前往米特拉镇」
    const rest = s.where.split('·').slice(1).join('·') || s.where;
    const goal = rest.replace(/^\s*第\s*\d+\s*步\s*/, '').replace(/\s*(\d)\/\d$/, '').trim();
    return { key: s.key, goal, where: s.where };
  });
}

function matchSteps(ch, chart) {
  const steps = stepSlotsOf(ch);
  // 给每张图打标签：地图/石版（仅作兜底）与 BOSS 图（不配步骤）
  const infos = chart.map((x, i) => {
    const alt = x.alt;
    const map = /マップ|マップ|見た目/.test(alt) || /石版のカケラ|かけら|石碑/.test(alt);
    const zh = !map ? jaToZh(alt) : null;
    const boss = /画像$/.test(alt) || (zh && matchBossCard(zh, null));
    return { i, alt, src: x.src, map, boss, stone: /石版のカケラ|かけら|石碑|見た目/.test(alt) };
  }).filter(x => !x.stone && !x.boss);
  const used = {};
  let last = -1;
  const res = [];
  for (const st of steps) {
    const goal = st.goal;
    if (!goal) { res.push({ ...st, pick: null }); continue; }
    const placeTerms = [];
    MATCH.places.forEach(p => { if (p.zh.some(z => goal.includes(z))) placeTerms.push(...p.ja); });
    const actionTerms = [];
    MATCH.actions.forEach(a => { if (new RegExp(a.zh).test(goal)) actionTerms.push(...a.ja); });
    const scored = [];
    infos.forEach(it => {
      let sc = 0;
      for (const t of placeTerms) if (it.alt.includes(t)) sc = Math.max(sc, it.map ? 1 : 3);
      for (const t of actionTerms) if (it.alt.includes(t)) sc = Math.max(sc, it.map ? 1 : 4);
      if (sc > 0) scored.push({ it, sc });
    });
    if (!scored.length) { res.push({ ...st, pick: null, why: 'no-keyword' }); continue; }
    scored.sort((a, b) => b.sc - a.sc || a.it.i - b.it.i);
    const top = scored.filter(x => x.sc === scored[0].sc);
    // 先挑没用过的、位置在上次之后的；再退而求其次
    let pick = top.find(x => !used[x.it.i] && x.it.i > last)
      || top.find(x => !used[x.it.i])
      || top.find(x => x.it.i >= last)
      || top[0];
    used[pick.it.i] = (used[pick.it.i] || 0) + 1;
    last = pick.it.i;
    res.push({ ...st, pick: pick.it, sc: pick.sc });
  }
  return res;
}

async function doSteps() {
  if (!want('steps')) return;
  log('\n== game8 步骤截图（章节页 チャート） ==');
  Object.keys(entries).forEach(k => { if (/^step-/.test(k) && entries[k].site === 'game8') delete entries[k]; });
  for (let ch = 1; ch <= 8; ch++) {
    const { chart, pageUrl } = await loadChapter(ch);
    const matched = matchSteps(ch, chart);
    let ok = 0; const files = new Map();
    for (const m of matched) {
      if (!m.pick) continue;
      const rel = files.get(m.pick.i);
      if (rel) { put(m.key, { ...entriesForRel.get(rel), alt: m.pick.alt, url: entriesForRel.get(rel).url }); ok++; continue; }
      const url = m.pick.src.replace(/^\/\//, 'https://');
      const hash = (url.match(/\/([0-9a-f]{12})[0-9a-f]*\.webp/) || url.match(/\/([0-9a-f]{12})/) || [0, '', 'x' + m.pick.i])[1].slice(0, 8);
      const fn = `game8/ch${ch}-${String(m.pick.i).padStart(2, '0')}-${hash}.webp`;
      saveFile(fn, url, pageUrl);
      const ent = { from: fn, site: 'game8', alt: m.pick.alt, url, title: `第 ${ch} 章 步骤截图${m.pick.map ? '（区域地图）' : ''}`, page: pageUrl };
      files.set(m.pick.i, fn);
      entriesForRel.set(fn, ent);
      put(m.key, { ...ent });
      ok++;
    }
    log(`  第 ${ch} 章：步骤 ${matched.length} 个，配上 ${ok} 个 / 使用源图 ${files.size} 张`);
    if (process.env.DUMP) matched.forEach(m => log(`    ${m.key} 「${m.goal}」 → ${m.pick ? m.pick.alt + (m.pick.map ? ' [地图]' : '') : '—（无）'}`));
  }
}
const entriesForRel = new Map();

/* ================= 5b. game8 幻兽头像 ================= */
async function doEspers() {
  if (!want('espers')) return;
  log('\n== game8 幻兽头像（833716） ==');
  const listHtml = await getText(g8url(G8_PAGES.esperList));
  const links = {};
  for (const m of listHtml.matchAll(/<a\b[^>]*href="([^"]*\/ffrs\/(\d+))[^"]*"[^>]*>([\s\S]{0,600}?)<\/a>/g)) {
    const im = m[3].match(/<img\b[^>]*\balt="([^"]+?)画像"/);
    if (im && !links[im[1]]) links[im[1]] = m[2];
  }
  const jaOf = Object.fromEntries(D.espers.map(e => [e.id, ((NAMES['16'] || {})[e.name] || {}).ja]));
  let ok = 0; const miss = [];
  for (const e of D.espers) {
    const ja = jaOf[e.id], key = 'esper-' + e.id;
    if (!ja || !SLOT_KEYS.has(key)) { miss.push(e.name); continue; }
    const pid = links[ja];
    if (!pid) { miss.push(e.name + '(无链接)'); continue; }
    const pageUrl = g8url(pid);
    const imgs = parseArticle(await getText(pageUrl)).filter(x => x.alt === ja + '画像');
    imgs.sort((a, b) => Math.abs((a.w || 80) - 80) - Math.abs((b.w || 80) - 80));
    const img = imgs[0];
    if (!img) { miss.push(e.name + '(无图)'); continue; }
    const url = img.src.replace(/^\/\//, 'https://');
    const rel = `game8/esper-${e.id}.webp`;
    saveFile(rel, url, pageUrl);
    put(key, { from: rel, site: 'game8', alt: img.alt, url, title: `${e.name}（${ja}）· 幻兽页`, page: pageUrl });
    ok++;
  }
  log(`  已配 ${ok} / ${D.espers.length}；未配：${miss.join('、') || '无'}`);
}

/* ================= 6. PS Store HK 官方截图 + 编号总览 ================= */
async function doPS() {
  if (!want('ps') && !ARGS.includes('--sheets-only')) return;
  log('\n== PS Store 官方截图（各区域页面 SCREENSHOT 角色 URL 并集） ==');
  const locs = ['zh-hans-hk', 'zh-hant-hk', 'en-us', 'ja-jp', 'en-gb', 'de-de', 'fr-fr', 'es-es', 'it-it', 'pt-br', 'ko-kr', 'en-ca', 'en-au'];
  const all = new Map();
  for (const loc of locs) {
    let h;
    try { h = await getText(`https://www.playstation.com/${loc}/games/final-fantasy-resonance/`); } catch (e) { log('  ! ' + loc + ' 抓取失败：' + e.message); continue; }
    for (const m of h.matchAll(/"role":"SCREENSHOT","type":"IMAGE","url":"([^"]+)"/g)) if (!all.has(m[1])) all.set(m[1], loc);
  }
  const urls = [...all.keys()];
  mkdir(path.join(EXT, 'ps'));
  const files = fs.readdirSync(path.join(EXT, 'ps')).filter(f => /^ps-\d+\.jpg$/.test(f)).sort().map(f => 'ps/' + f);
  if (!ARGS.includes('--sheets-only')) {
    log(`  唯一截图 URL ${urls.length} 条（HK 简中页本身 17 条；并集含各区域页）`);
    files.length = 0;
    for (let i = 0; i < urls.length; i++) {
      const rel = `ps/ps-${String(i + 1).padStart(2, '0')}.jpg`;
      saveFile(rel, urls[i], 'https://www.playstation.com/zh-hans-hk/games/final-fantasy-resonance/');
      files.push(rel);
    }
    fs.writeFileSync(path.join(EXT, 'ps/ps-urls.json'), JSON.stringify({ note: 'PS 官方截图原 URL（顺序同 ps-NN.jpg）；来源页见下', page: 'https://www.playstation.com/zh-hans-hk/games/final-fantasy-resonance/', license: '© SQUARE ENIX 官方公开截图；私人本地使用', urls }, null, 1));
  }
  // 编号总览：每张 18 个，320×180 缩略 + 编号
  const per = 18, sheets = Math.ceil(files.length / per);
  const htmlFiles = [];
  for (let s = 0; s < sheets; s++) {
    const part = files.slice(s * per, s * per + per);
    const cells = part.map((f, j) => {
      const n = s * per + j + 1, nn = String(n).padStart(2, '0');
      return `<figure><img src="${path.basename(f)}" alt="PS 截图 ${nn}"><figcaption><b>${nn}</b><span>ps-${nn}.jpg</span></figcaption></figure>`;
    }).join('\n');
    const html = `<!doctype html><meta charset="utf-8"><title>PS 官方截图总览 ${s + 1}/${sheets}</title>
<style>body{margin:0;background:#111;color:#eee;font:14px/1.4 system-ui,sans-serif;padding:14px}
h1{font-size:16px;margin:0 0 10px;font-weight:600}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
figure{margin:0;background:#1c1c1c;border:1px solid #333}
figure img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#000}
figcaption{display:flex;gap:8px;align-items:baseline;padding:4px 8px;font-size:13px}
figcaption b{color:#ffd24a;font-size:15px}figcaption span{color:#9aa}
</style><h1>PS Store 官方截图总览 · 第 ${s + 1}/${sheets} 张（${s * per + 1}–${s * per + part.length}，共 ${files.length} 张）</h1><div class="grid">${cells}</div>`;
    const hp = path.join(EXT, `ps/contact-sheet-${s + 1}.html`);
    fs.writeFileSync(hp, html);
    htmlFiles.push(hp);
  }
  // 用 tools/lib/chrome.js（CDP）逐张截图
  try {
    const { launch, sleep, fileUrl } = require('./lib/chrome');
    const b = await launch('ffrs-sheet-');
    try {
      for (let s = 0; s < htmlFiles.length; s++) {
        const page = await b.newPage();
        const cdp = page.cdp;
        await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
        let loaded = false;
        cdp.on(m => { if (m.method === 'Page.loadEventFired') loaded = true; });
        await cdp.send('Page.navigate', { url: fileUrl(htmlFiles[s]) });
        const t0 = Date.now();
        while (!loaded && Date.now() - t0 < 20000) await sleep(100);
        await sleep(400);
        // 等所有图加载完
        for (let k = 0; k < 40; k++) {
          const r = await cdp.send('Runtime.evaluate', { expression: 'Array.from(document.images).every(i => i.complete && i.naturalWidth > 0)', returnByValue: true });
          if (r.result && r.result.value) break;
          await sleep(250);
        }
        const m = await cdp.send('Page.getLayoutMetrics');
        const full = Math.ceil(m.cssContentSize.height);
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1280, height: full, scale: 1 } });
        const out = path.join(EXT, 'ps/contact-sheet-' + (s + 1) + '.png');
        fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
        await page.close();
        log('  ' + path.relative(ROOT, out));
      }
    } finally { await b.close(); }
  } catch (e) { log('  ! contact sheet 截图失败：' + e.message); }
  log(`  已下载 ${files.length} 张 → images/external/ps/，总览 ${sheets} 张 contact-sheet-*.png`);
}

/* ================= 7. PS Store 官方截图 → 图位（第十一轮：总览分类后的手写映射） ================= */
async function doPSslots() {
  if (!want('pslots')) return;
  log('\n== PS Store 官方截图 → 图位（tools/image-match.json 的 psSlots） ==');
  const list = MATCH.psSlots || [];
  Object.keys(entries).forEach(k => { if (entries[k] && entries[k].site === 'ps') delete entries[k]; });
  let urls = [];
  try { urls = JSON.parse(fs.readFileSync(path.join(EXT, 'ps/ps-urls.json'), 'utf8')).urls || []; } catch (e) { /* ignore */ }
  let n = 0;
  for (const it of list) {
    const rel = 'ps/' + it.file;
    if (!fs.existsSync(path.join(EXT, rel))) { log('  ✗ 原图不存在：images/external/' + rel); continue; }
    const idx = parseInt(String(it.file).replace(/\D/g, ''), 10) - 1;
    put(it.slot, { from: rel, site: 'ps', alt: it.alt || '', title: it.title || '', url: urls[idx] || 'https://www.playstation.com/zh-hans-hk/games/final-fantasy-resonance/' });
    n++;
  }
  log(`  配入 ${n} 个图位：${list.map(x => x.slot + '←' + x.file).join('、')}`);
}

/* ================= 8. 游民星空全流程图文攻略（第 1–5 章；手写清单见 image-match.json 的 gamersky） ================= */
function parseGamersky(html) {
  const strip = x => x.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
  let start = html.indexOf('class="GsWeTxt2"'); if (start < 0) start = html.indexOf('class="GsWeTxt3"'); if (start < 0) start = html.indexOf('GsImageLabel');
  let end = html.indexOf('<!--{pe.begin.pagination}-->'); if (end < 0) end = html.indexOf('更多相关内容请关注'); if (end < 0) end = html.length;
  const titleM = html.match(/<title>([^<]*)<\/title>/);
  const title = titleM ? strip(titleM[1]).replace(/《最终幻想共鸣》全流程图文攻略_?/, '').replace(/-游民星空.*/, '').trim() : '';
  const images = [];
  if (start >= 0 && end > start) {
    const body = html.slice(start, end);
    for (const m of body.matchAll(/<p class="GsImageLabel"[\s\S]*?<\/p>/g)) {
      const blk = m[0];
      const hrefM = blk.match(/href="([^"]+)"/);
      const srcM = blk.match(/data-src="([^"]+)"/);
      let url = srcM ? srcM[1] : '';
      if (hrefM) { const o = hrefM[1].replace(/&amp;/g, '&').match(/id_gamersky\.shtml\?([^"]+)$/); if (o) url = o[1]; }
      if (url && /^https?:/.test(url)) images.push({ url, thumb: srcM ? srcM[1] : '' });
    }
  }
  return { title, images };
}
async function doGamersky() {
  if (!want('gamersky')) return;
  const list = (MATCH.gamersky || {}).entries || [];
  const base = 'https://www.gamersky.com/handbook/202610/2234220.shtml';
  const pageUrl = n => n === 1 ? base : base.replace(/\.shtml$/, '_' + n + '.shtml');
  log('\n== 游民星空全流程图文攻略（手写清单 ' + list.length + ' 条） ==');
  Object.keys(entries).forEach(k => { if (entries[k] && entries[k].site === 'gamersky') delete entries[k]; });
  const pages = {};
  async function getPage(n) {
    if (!pages[n]) pages[n] = parseGamersky(await getText(pageUrl(n), base, false));
    return pages[n];
  }
  const files = {};
  let ok = 0; const miss = [];
  for (const it of list) {
    const pg = await getPage(it.page);
    const im = pg.images[it.img - 1];
    if (!im) { miss.push(it.slot + '(p' + it.page + ' 第 ' + it.img + ' 张没有，共 ' + pg.images.length + ' 张)'); continue; }
    const key = it.page + '#' + it.img;
    if (files[key]) { put(it.slot, { ...files[key] }); ok++; continue; }
    if (FORBIDDEN.test(im.url)) throw new Error('禁用来源：' + im.url);
    const num = (im.url.match(/(\d+)\.\w+(?:\?.*)?$/) || [])[1] || String(it.img);
    const rel = 'gamersky/gk-p' + String(it.page).padStart(2, '0') + '-' + String(it.img).padStart(2, '0') + '-' + num + '.jpg';
    let abs;
    try { abs = saveFile(rel, im.url, pageUrl(it.page)); } catch (e) { miss.push(it.slot + '(' + e.message + ')'); continue; }
    const dim = imgDims(abs);
    if (dim[0] && dim[0] < 500) { miss.push(it.slot + '(原图太小 ' + dim[0] + '×' + dim[1] + ')'); continue; }
    const ent = { from: rel, site: 'gamersky', alt: '', title: '游民星空全流程攻略 · 第 ' + it.page + ' 页「' + pg.title + '」', url: im.url, page: pageUrl(it.page) };
    files[key] = ent;
    put(it.slot, { ...ent });
    ok++;
  }
  log('  配入 ' + ok + ' / ' + list.length + ' 个图位（源图 ' + Object.keys(files).length + ' 张 → images/external/gamersky/）');
  if (miss.length) log('  ✗ 未配：' + miss.join('；'));
}

/* ================= 9. game8 第二轮补图：支线页首领图 + 章节页步骤指定图 ================= */
async function doGame8Extra() {
  if (!want('g8extra')) return;
  log('\n== game8 第二轮补图（支线页首领 / 章节页指定步骤图） ==');
  for (const it of (MATCH.game8ExtraBosses || []).concat(MATCH.game8ExtraSlots || [])) {
    delete entries[it.slot];
    const pageUrl = g8url(it.page);
    const items = parseArticle(await getText(pageUrl)).filter(x => x.alt === it.alt || x.alt === it.alt + '画像');
    items.sort((a, b) => (b.w || 0) - (a.w || 0));
    const img = items[0];
    if (!img) { log('  ✗ ' + it.slot + '：' + pageUrl + ' 没有「' + it.alt + '」图'); continue; }
    const url = img.src.replace(/^\/\//, 'https://');
    const rel = it.file || ('game8/boss-' + it.slot.replace(/^boss-/, '') + '.webp');
    let abs; try { abs = saveFile(rel, url, pageUrl); } catch (e) { log('  ✗ ' + it.slot + '：' + e.message); continue; }
    const dim = imgDims(abs);
    if (dim[0] && dim[0] < 300) { log('  ✗ ' + it.slot + '：原图太小 ' + dim[0] + '×' + dim[1]); continue; }
    const ent = { from: rel, site: 'game8', alt: img.alt, url, title: it.title || it.alt, page: pageUrl };
    if (it.fit) ent.fit = it.fit;
    put(it.slot, ent);
    log('  ✓ ' + it.slot + ' ← ' + it.page + '「' + img.alt + '」' + dim[0] + '×' + dim[1]);
  }
  for (const it of (MATCH.game8StepOverrides || [])) {
    delete entries[it.slot];
    const ch = it.chapter;
    const { pageUrl, all } = await loadChapter(ch);
    const items = all.filter(x => x.alt === it.alt);
    items.sort((a, b) => (b.w || 0) - (a.w || 0));
    const img = items[0];
    if (!img) { log('  ✗ ' + it.slot + '：第 ' + ch + ' 章页没有「' + it.alt + '」'); continue; }
    const url = img.src.replace(/^\/\//, 'https://');
    const hash = (url.match(/\/([0-9a-f]{12})[0-9a-f]*\.webp/) || url.match(/\/([0-9a-f]{12})/) || [0, '', 'ov' + ch])[1].slice(0, 8);
    const rel = 'game8/ch' + ch + '-ov-' + hash + '.webp';
    let abs; try { abs = saveFile(rel, url, pageUrl); } catch (e) { log('  ✗ ' + it.slot + '：' + e.message); continue; }
    const dim = imgDims(abs);
    if (dim[0] && dim[0] < 300) { log('  ✗ ' + it.slot + '：原图太小 ' + dim[0] + '×' + dim[1]); continue; }
    put(it.slot, { from: rel, site: 'game8', alt: img.alt, url, title: '第 ' + ch + ' 章 · game8 章节攻略页截图（' + it.alt + '）', page: pageUrl });
    log('  ✓ ' + it.slot + ' ← 第 ' + ch + ' 章「' + it.alt + '」' + dim[0] + '×' + dim[1]);
  }
}

/* ================= 10. 第十三轮：人工看图后定的直链清单（tools/image-match.json 的 round13） ================= */
async function doRound13() {
  if (!want('round13')) return;
  const list = (MATCH.round13 || {}).items || [];
  log('\n== 第十三轮直链清单（' + list.length + ' 条） ==');
  const seenSlot = {};
  let ok = 0;
  for (const it of list) {
    if (seenSlot[it.slot]) { log('  ! ' + it.slot + ' 在清单里出现两次，只用第一条'); continue; }
    seenSlot[it.slot] = 1;
    if (!SLOT_KEYS.has(it.slot)) { log('  ✗ ' + it.slot + ' 不是图位 key'); continue; }
    if (FORBIDDEN.test(it.src || '') || FORBIDDEN.test(it.page || '')) { log('  ✗ ' + it.slot + ' 指向禁用来源'); continue; }
    delete entries[it.slot];
    const site = extSitesOf(it.site);
    let abs;
    try { abs = saveFile(it.file, it.src, it.page || ''); } catch (e) { log('  ✗ ' + it.slot + '：' + e.message); continue; }
    const dim = imgDims(abs);
    if (dim[0] < (it.minW || 300)) { log('  ✗ ' + it.slot + '：原图 ' + dim[0] + '×' + dim[1] + ' 小于 ' + (it.minW || 300)); continue; }
    const ent = { from: it.file, site: it.site, alt: it.alt || '', url: it.src, title: it.title || '', page: it.page || '' };
    if (it.inset !== undefined) ent.inset = it.inset;
    if (it.crop) ent.crop = it.crop;
    put(it.slot, ent);
    log('  ✓ ' + it.slot + ' ← ' + it.file + ' ' + dim[0] + '×' + dim[1] + (it.inset !== undefined ? '（inset ' + it.inset + '）' : '') + (it.crop ? '（crop ' + it.crop.join(',') + '）' : ''));
    ok++;
  }
  log('  配入 ' + ok + ' / ' + list.length);
}
/* ================= 11. 第十四轮：石板碎片 99 张定位截图（tools/image-match.json 的 slateShots；配对见 research/24） ================= */
async function doSlateShots() {
  if (!want('slateshots')) return;
  const list = (MATCH.slateShots || {}).items || [];
  log('\n== 第十四轮 石板碎片定位图（' + list.length + ' 条） ==');
  const seenSlot = {};
  let ok = 0;
  for (const it of list) {
    if (seenSlot[it.slot]) { log('  ! ' + it.slot + ' 在清单里出现两次，只用第一条'); continue; }
    seenSlot[it.slot] = 1;
    if (!SLOT_KEYS.has(it.slot)) { log('  ✗ ' + it.slot + ' 不是图位 key'); continue; }
    if (FORBIDDEN.test(it.src || '') || FORBIDDEN.test(it.page || '')) { log('  ✗ ' + it.slot + ' 指向禁用来源'); continue; }
    delete entries[it.slot];
    let abs;
    try { abs = saveFile(it.file, it.src, it.page || ''); } catch (e) { log('  ✗ ' + it.slot + '：' + e.message); continue; }
    const dim = imgDims(abs);
    if (dim[0] < (it.minW || 600)) { log('  ✗ ' + it.slot + '：原图 ' + dim[0] + '×' + dim[1] + ' 小于 ' + (it.minW || 600)); continue; }
    put(it.slot, { from: it.file, site: it.site, alt: it.alt || '', url: it.src, title: it.title || '', page: it.page || '' });
    ok++;
  }
  log('  配入 ' + ok + ' / ' + list.length);
}
/* ================= 12. 第二十一轮：宝箱 186 张定位截图（tools/image-match.json 的 chestShots；编号见 research/25） ================= */
async function doChestShots() {
  if (!want('chestshots')) return;
  const list = (MATCH.chestShots || {}).items || [];
  log('\n== 第二十一轮 宝箱定位图（' + list.length + ' 条） ==');
  const seenSlot = {};
  let ok = 0;
  for (const it of list) {
    if (seenSlot[it.slot]) { log('  ! ' + it.slot + ' 在清单里出现两次，只用第一条'); continue; }
    seenSlot[it.slot] = 1;
    if (!SLOT_KEYS.has(it.slot)) { log('  ✗ ' + it.slot + ' 不是图位 key'); continue; }
    if (FORBIDDEN.test(it.src || '') || FORBIDDEN.test(it.page || '')) { log('  ✗ ' + it.slot + ' 指向禁用来源'); continue; }
    delete entries[it.slot];
    let abs;
    try { abs = saveFile(it.file, it.src, it.page || ''); } catch (e) { log('  ✗ ' + it.slot + '：' + e.message); continue; }
    const dim = imgDims(abs);
    if (dim[0] < (it.minW || 600)) { log('  ✗ ' + it.slot + '：原图 ' + dim[0] + '×' + dim[1] + ' 小于 ' + (it.minW || 600)); continue; }
    put(it.slot, { from: it.file, site: it.site, alt: it.alt || '', url: it.src, title: it.title || '', page: it.page || '' });
    ok++;
  }
  log('  配入 ' + ok + ' / ' + list.length);
}
/* ================= 13. 第二十四轮：怪物图鉴的敌人图标与首领截图（tools/image-match.json 的 enemyIcons / enemyShots） =================
   图标（enemy-icon-m-*）与截图（enemy-shot-m-*）的图位由怪物图鉴在运行时按图决定要不要渲染（没有图就没有 data-slot），
   所以不查 docs/image-slots.json 的 SLOT_KEYS，改查 slot 格式与怪物组 key 是否在 gen/db-enemies.js 的 groups 里。 */
function enemyGroupKeys() {
  const sb = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/data/gen/db-enemies.js'), 'utf8'), sb);
  return new Set(((sb.window.FFRS_DATA || {}).dbEnemies.groups || []).map(g => g.k));
}
async function doEnemyImages(kind) {
  const step = kind === 'icon' ? 'enemyicons' : 'enemyshots', name = kind === 'icon' ? 'enemyicons' : 'enemyshots';
  if (!want(step)) return;
  const list = (MATCH[kind === 'icon' ? 'enemyIcons' : 'enemyShots'] || {}).items || [];
  log('\n== 第二十四轮 怪物图鉴' + (kind === 'icon' ? '图标' : '首领截图') + '（' + list.length + ' 条） ==');
  const keys = enemyGroupKeys(); const re = new RegExp('^enemy-' + kind + '-m-\\d+$');
  const seen = {}; let ok = 0;
  for (const it of list) {
    if (seen[it.slot]) { log('  ! ' + it.slot + ' 在清单里出现两次，只用第一条'); continue; }
    seen[it.slot] = 1;
    if (!re.test(it.slot) || !keys.has(it.slot.replace(/^enemy-(icon|shot)-/, ''))) { log('  ✗ ' + it.slot + ' 不是图鉴怪物的图位 key（或怪物组不存在）'); continue; }
    if (FORBIDDEN.test(it.src || '') || FORBIDDEN.test(it.page || '')) { log('  ✗ ' + it.slot + ' 指向禁用来源'); continue; }
    delete entries[it.slot];
    let abs;
    try { abs = saveFile(it.file, it.src, it.page || ''); } catch (e) { log('  ✗ ' + it.slot + '：' + e.message); continue; }
    const dim = imgDims(abs);
    if (dim[0] < (it.minW || 600)) { log('  ✗ ' + it.slot + '：原图 ' + dim[0] + '×' + dim[1] + ' 小于 ' + (it.minW || 600)); continue; }
    put(it.slot, { from: it.file, site: it.site, alt: it.alt || '', url: it.src, title: it.title || '', page: it.page || '', fit: it.fit });
    ok++;
  }
  log('  配入 ' + ok + ' / ' + list.length);
}
/* ================= 14. 第二十六轮：世界地图野外道具 93 张定位截图（tools/image-match.json 的 fieldShots；编号见 research/26） ================= */
async function doFieldShots() {
  if (!want('fieldshots')) return;
  const list = (MATCH.fieldShots || {}).items || [];
  log('\n== 第二十六轮 野外道具定位图（' + list.length + ' 条） ==');
  const seen = {}; let ok = 0;
  for (const it of list) {
    if (seen[it.slot]) { log('  ! ' + it.slot + ' 在清单里出现两次，只用第一条'); continue; }
    seen[it.slot] = 1;
    if (!FIELD_SLOT.test(it.slot)) { log('  ✗ ' + it.slot + ' 不是图位 key'); continue; }
    if (FORBIDDEN.test(it.src || '') || FORBIDDEN.test(it.page || '')) { log('  ✗ ' + it.slot + ' 指向禁用来源'); continue; }
    delete entries[it.slot];
    let abs;
    try { abs = saveFile(it.file, it.src, it.page || ''); } catch (e) { log('  ✗ ' + it.slot + '：' + e.message); continue; }
    const dim = imgDims(abs);
    if (dim[0] < (it.minW || 600)) { log('  ✗ ' + it.slot + '：原图 ' + dim[0] + '×' + dim[1] + ' 小于 ' + (it.minW || 600)); continue; }
    put(it.slot, { from: it.file, site: it.site, alt: it.alt || '', url: it.src, title: it.title || '', page: it.page || '' });
    ok++;
  }
  log('  配入 ' + ok + ' / ' + list.length);
}
function extSitesOf(key) { return (require('./images.config').externalSites || {})[key] || null; }

/* ================= 主流程 ================= */
(async () => {
  const t0 = Date.now();
  if (ARGS.includes('--sheets-only')) { await doPS(); return; }
  const order = ['chars', 'fextra', 'visions', 'bosses', 'steps', 'espers', 'ps', 'pslots', 'g8extra', 'gamersky', 'round13', 'slateshots', 'chestshots', 'enemyicons', 'enemyshots', 'fieldshots'];
  for (const step of order) {
    if (step === 'chars') await doChars();
    else if (step === 'fextra') await doFextra();
    else if (step === 'visions') await doVisions();
    else if (step === 'bosses') { await doBosses(); await doBossesFromChapters(); }
    else if (step === 'steps') await doSteps();
    else if (step === 'espers') await doEspers();
    else if (step === 'ps') await doPS();
    else if (step === 'pslots') await doPSslots();
    else if (step === 'g8extra') await doGame8Extra();
    else if (step === 'gamersky') await doGamersky();
    else if (step === 'round13') await doRound13();
    else if (step === 'slateshots') await doSlateShots();
    else if (step === 'chestshots') await doChestShots();
    else if (step === 'enemyicons') await doEnemyImages('icon');
    else if (step === 'enemyshots') await doEnemyImages('shot');
    else if (step === 'fieldshots') await doFieldShots();
  }
  // 落盘：只保留仍是图位的条目，按 key 排序；保留上一轮 _bossDone 以免 --only=steps 时丢 BOSS 配图
  if (EXT_JSON._bossDone) for (const [k, v] of Object.entries(EXT_JSON._bossDone)) if (!entries[k] && SLOT_KEYS.has(k)) entries[k] = v;
  const outEntries = {};
  /* 怪物图鉴的 enemy-icon-* / enemy-shot-* 图位由页面运行时按图决定（没图时页面上没有 data-slot），不在 docs/image-slots.json 里，这里按格式放行 */
  Object.keys(entries).sort().forEach(k => { if (SLOT_KEYS.has(k) || ENEMY_SLOT.test(k) || FIELD_SLOT.test(k)) outEntries[k] = entries[k]; });
  const res = {
    _note: '由 tools/fetch-images.js 生成（外部配图 → 图位映射）。from 相对 images/external/；url 为原图 URL；alt 为来源页 alt 原文。规则见 tools/image-match.json。不要手改本文件。',
    generated: new Date().toISOString().slice(0, 10),
    entries: outEntries,
  };
  delete res._bossDone;
  fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
  const bySite = {};
  Object.values(outEntries).forEach(e => { bySite[e.site] = (bySite[e.site] || 0) + 1; });
  log(`\n写 ${path.relative(ROOT, OUT)}：${Object.keys(outEntries).length} 个图位（${Object.entries(bySite).map(([k, v]) => k + ' ' + v).join(' / ')}），用时 ${((Date.now() - t0) / 1000).toFixed(1)}s`);
})().catch(e => { console.error('✗ ' + (e && e.stack || e)); process.exit(1); });
