#!/usr/bin/env node
/* =====================================================================
   tools/check/run.js —— 无头 Chrome 自检（零依赖，只需要 Node ≥ 22 与本机 Chrome）
   ---------------------------------------------------------------------
   在 file:// 下逐页打开站点，按几种视口检查：
     - 是否出现横向滚动（documentElement.scrollWidth > clientWidth），并列出溢出元素
     - 控制台报错 / 未捕获异常 / 资源加载失败
     - 关键渲染结果的数量（章节卡、首领卡、表格行、幻兽卡…）
     - 加载性能（无头 Chrome 的加载窗口）：load ≤ 6000 ms、单次最长任务 ≤ 400 ms、长任务合计 ≤ 800 ms（阈值在下面的 OPT）
   可选：
     --shots            每页每个视口截全页图到 tools/check/out/（git 忽略）
     --slices=a,b       另外给这些页面按 1300px 高分段截图（<页>-<宽>-<序号>.png），方便逐段查看
     --light            截图与检查改用浅色主题（数据里的 .is-tbd 等弱化样式在浅色下是否可读）
     --no-interact      跳过交互测试（默认会测：抽屉、搜索、主题切换、勾选存档、标签页、筛选、设为当前章节）
     --slots            从渲染后的 DOM 导出图位清单到 docs/image-slots.md
     --only=a,b,c       只检查这些页面（文件名，不带 .html）
     --width=1280,390   只检查这些宽度
     --root _site       站点文件换成另一个目录（默认本目录；对 _site/ 以 file:// 逐页跑，确认发布产物自包含）
     --url https://用户.github.io/ff-resonance/
                        对线上地址跑（每页 = 该前缀 + 文件名；用于发布后核对）
     --perf=off         关掉加载性能阈值（CI / 线上跑用：阈值是按本机无头 Chrome 定的，见 docs/development.md「自检覆盖了什么」）
   网络请求（第十八轮）：每页记录 CDP Network 的 loadingFailed（非取消）与非 2xx/3xx 响应，出现即判失败；
   另外任何请求都不能落到站点目录（--root 的目录 / --url 的前缀）之外——只放行 data:/blob:/about: 与 Google Fonts 两个域名。

   进程安全：只用一个独立的 --user-data-dir 启动自己的 Chrome 实例，结束时通过
   CDP 的 Browser.close 关闭它；万一关不掉，只按「自己启动的子进程 PID」或
   「命令行里带本次 user-data-dir 的进程 PID」结束，绝不按进程名结束 chrome。

   用法：
     node tools/check/run.js
     FFRS_CHROME=/path/to/chrome node tools/check/run.js --shots --slots
   ===================================================================== */
'use strict';

'use strict';

const fs = require('fs');
const path = require('path');
const LIB = require('../lib/chrome');
const { CDP, sleep } = LIB;

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, 'out');
/* 加载性能阈值（2026-12-28 起单次最长任务 300 → 400 ms：最重的 abilities / library / bosses 正常就在 273–280 ms，300 离太近会抖；口径见 docs/development.md「自检覆盖了什么」） */
const OPT = { shots: false, slots: false, only: null, widths: null, slices: null, light: false, interact: true, perf: true, root: null, url: null, loadMax: 6000, taskMax: 400, taskSumMax: 800 };
/* --root / --url 两种写法都认：--root=_site 或 --root _site */
const RAW = process.argv.slice(2);
const optVal = name => { const i = RAW.indexOf(name); if (i >= 0) { const nx = RAW[i + 1]; return (nx != null && !nx.startsWith('--')) ? nx : null; } const a = RAW.find(x => x.startsWith(name + '=')); return a ? a.slice(name.length + 1) : undefined; };
const RAW_VALUES = new Set();
RAW.forEach((a, i) => { if (a === '--root' || a === '--url') { const nx = RAW[i + 1]; if (nx != null && !nx.startsWith('--')) RAW_VALUES.add(nx); } });
RAW.forEach(a => {
  if (a === '--shots') OPT.shots = true;
  else if (a === '--slots') OPT.slots = true;
  else if (a.startsWith('--only=')) OPT.only = a.slice(7).split(',').map(s => s.trim()).filter(Boolean);
  else if (a.startsWith('--width=')) OPT.widths = a.slice(8).split(',').map(Number);
  else if (a.startsWith('--slices=')) OPT.slices = a.slice(9).split(',').map(x => x.trim()).filter(Boolean);
  else if (a === '--light') OPT.light = true;
  else if (a === '--perf=off') OPT.perf = false;
  else if (RAW_VALUES.has(a)) { /* --root / --url 的值，已在下面读取 */ }
  else if (a === '--root' || a === '--url') { /* 值在下一个参数 */ }
  else if (a.startsWith('--root=') || a.startsWith('--url=')) { /* 已由 optVal 读取 */ }
  else if (a === '--no-interact') OPT.interact = false;
  else if (a === '-h' || a === '--help') { console.log('用法见文件头注释'); process.exit(0); }
  else { console.error('未知参数：' + a); process.exit(2); }
});
/* [宽, 高, 是否手机] */
const VIEWPORTS = (OPT.widths || [1280, 390]).map(w => (w <= 600 ? [w, 844, true] : [w, 900, false]));

/* --root / --url：站点文件所在目录（SITE_ROOT）与每页的地址。静态检查（页面源、禁用来源、图位导出）始终看仓库源（ROOT）。 */
OPT.root = optVal('--root') != null ? optVal('--root') : null;
OPT.url = optVal('--url') != null ? optVal('--url') : null;
if (OPT.root != null && OPT.url != null) { console.error('--root 与 --url 只能给一个'); process.exit(2); }
if (OPT.root != null) {
  OPT.root = path.resolve(OPT.root);
  if (!fs.existsSync(OPT.root) || !fs.statSync(OPT.root).isDirectory()) { console.error('--root 不是目录：' + OPT.root); process.exit(2); }
}
if (OPT.url != null) {
  if (!/^https?:\/\//.test(OPT.url)) { console.error('--url 要以 http:// 或 https:// 开头：' + OPT.url); process.exit(2); }
  if (!OPT.url.endsWith('/')) OPT.url += '/';
}
const SITE_ROOT = OPT.root || ROOT;
/* 每页地址：file://（相对 SITE_ROOT）或 --url 前缀 + 文件名；带 #锚点 的原样接在后面 */
const fileUrl = rel => {
  const i = rel.indexOf('#');
  const f = i > 0 ? rel.slice(0, i) : rel;
  const u = OPT.url ? OPT.url + f : LIB.fileUrl(path.join(SITE_ROOT, f));
  return i > 0 ? u + rel.slice(i) : u;
};
/* 站点根的 URL 前缀（file:// 下是 SITE_ROOT/）：所有 file:/同源 请求都必须落在它下面 */
const ROOT_URL = OPT.url || LIB.fileUrl(path.join(SITE_ROOT, 'x')).replace(/x$/, '');
const SITE_LABEL = OPT.url ? OPT.url : ((path.relative(ROOT, SITE_ROOT) || '.').split(path.sep).join('/') + '/（file://）');
/* 站点允许的唯一站外请求：Google Fonts（字体样式表与字体文件，非阻塞加载）；data:/blob:/about: 不算网络请求 */
const EXTERNAL_OK = [/^https:\/\/fonts\.googleapis\.com\//, /^https:\/\/fonts\.gstatic\.com\//];
const LOCAL_SCHEMES = /^(data|blob|about):/i;
function outsideSite(u) {
  if (LOCAL_SCHEMES.test(u)) return false;
  if (u.startsWith(ROOT_URL)) return false;
  if (EXTERNAL_OK.some(re => re.test(u))) return false;
  return true;
}
function shortUrl(u) { return String(u).replace(ROOT_URL, '').slice(0, 160); }

/* 报错文本里的长路径缩掉，启动器的几帧调用栈去掉，只留页面脚本里的位置 */
function clean(s) {
  return String(s)
    .replace(/file:\/\/wsl\.localhost\/[^/]+\/[^/]+\/[^/]+\/[^/]+\/[^/]+\//g, '')
    .replace(/file:\/\/[^/]+(\/[^/]+)*/g, m => m.length > 40 ? 'file://…/' + m.split('/').pop() : m)
    .replace(/\n\s+at (?:boot|Object\.run|Array\.forEach) \([^)]*\)\n?/g, '\n')
    .replace(/\n\s+at /g, '\n      at ');
}

/* 加载性能探针：开页前注入（收集加载期间的长任务），load 后读取导航计时与首次内容绘制 */
const PERF_INSTALL = `(function () {
  window.__ffrsPerf = { long: [] };
  try { new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { window.__ffrsPerf.long.push(Math.round(e.duration)); }); }).observe({ type: 'longtask', buffered: true }); } catch (e) { /* 不支持 longtask 的旧引擎 */ }
  window.addEventListener('DOMContentLoaded', function () { window.__ffrsPerf.dcl = Math.round(performance.now()); });
  window.addEventListener('load', function () { window.__ffrsPerf.load = Math.round(performance.now()); });
})()`;
const PERF_READ = `(function () {
  var p = window.__ffrsPerf || { long: [] }, n = (performance.getEntriesByType('navigation')[0]) || {};
  var fcp = (performance.getEntriesByType('paint').filter(function (e) { return e.name === 'first-contentful-paint'; })[0] || {}).startTime;
  var long = p.long.filter(function (d) { return d >= 50; });
  return { dcl: p.dcl || Math.round(n.domContentLoadedEventEnd || 0), load: p.load || Math.round(n.loadEventEnd || 0), fcp: fcp == null ? null : Math.round(fcp), longN: long.length, longMax: long.length ? Math.max.apply(null, long) : 0, longSum: long.reduce(function (a, b) { return a + b; }, 0) };
})()`;

/* 侧栏分组折叠的首帧探针（在文档开始时注入）：从首帧起逐帧量「流程攻略」分组的高度 / 类名 / 动画数，
   并用 layout-shift 量化侧栏与正文有没有因为分组后收起而偏移 */
const NAV_PROBE_INSTALL = `(function () {
  var out = { first: null, dcl: null, maxH: 0, anims: 0, animNames: [], navShifts: 0, navShiftVal: 0, mainShifts: 0, mainShiftVal: 0 };
  window.__navProbe = out;
  function m() {
    var g = document.querySelector('.nav__group[data-nav="walkthrough"]'); if (!g) return null;
    var it = g.querySelector('.nav__items');
    var an = document.getAnimations ? document.getAnimations().filter(function (a) { var e = a.effect && a.effect.target; return e && g.contains(e); }) : [];
    return { c: g.classList.contains('is-collapsed') || getComputedStyle(it).visibility === 'hidden', aria: g.querySelector('.nav__toggle').getAttribute('aria-expanded'), h: Math.round(it.getBoundingClientRect().height), an: an.length, names: an.map(function (a) { return a.transitionProperty || a.animationName || '?'; }) };
  }
  function tick() { var x = m(); if (x) { if (!out.first) out.first = x; if (x.h > out.maxH) out.maxH = x.h; if (x.an > out.anims) { out.anims = x.an; out.animNames = x.names; } } if (performance.now() < 4000) requestAnimationFrame(tick); }
  requestAnimationFrame(tick);
  document.addEventListener('DOMContentLoaded', function () { out.dcl = m(); });
  try {
    new PerformanceObserver(function (l) {
      l.getEntries().forEach(function (e) {
        var inNav = false, inMain = false;
        (e.sources || []).forEach(function (s) { var n = s.node; if (!n || !n.closest) return; if (n.closest('.sidebar')) inNav = true; else if (n.closest('#app')) inMain = true; });
        if (inNav) { out.navShifts++; out.navShiftVal += e.value; }
        if (inMain) { out.mainShifts++; out.mainShiftVal += e.value; }
      });
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (e) { out.lsErr = e.message; }
})()`;

/* 难度 UI 首帧探针（文档开始时注入）：逐帧量 #diff / #diff-bar 的存在、高度、显隐、当前难度文字，
   并用 layout-shift 抓「来源在 #diff / #diff-bar / .topbar__actions」的条目（难度 UI 首帧后才注入时会有） */
const DIFF_PROBE = `(function () {
  var out = window.__diffProbe = { first: null, dcl: null, load: null, last: null, maxBarH: 0, ls: [], fontSwap: 0 };
  /* 网页字体（Noto Sans SC 等）在首帧之后才换上时，文字宽度会变（CI 的 Linux 回退字体字宽与 Windows 的不同）：只记下换上的字体数，写进结果说明；
     「控件首帧就在、之后没被重建或改文字」用节点身份与文字判断（same / sameBtns / txtSame），不看宽度 */
  var nodeD = null, nodeBar = null, btns = [], txtD = '', txtBar = '';
  try { document.fonts.addEventListener('loadingdone', function (e) { out.fontSwap += (e.fontfaces && e.fontfaces.length) || 1; }); } catch (err) {}
  function snap(tag) {
    var d = document.getElementById('diff'), bar = document.getElementById('diff-bar');
    if (!d || !bar) return;
    var ct = d.querySelector('.diff__cur-t'), barName = bar.querySelector('.diff-bar__t b'), act = document.querySelector('#diff-switch .diff-switch__btn.is-cur');
    var o = { tag: tag || '', t: Math.round(performance.now()), diffW: Math.round(d.getBoundingClientRect().width), barHidden: !!bar.hidden, barH: Math.round(bar.getBoundingClientRect().height), cur: ct ? ct.textContent : '', barName: barName ? barName.textContent : '', curKey: act ? act.getAttribute('data-diff') : '', attr: document.documentElement.getAttribute('data-diff') };
    o.fo = document.fonts ? document.fonts.status : '?';
    if (!nodeD) { nodeD = d; nodeBar = bar; btns = Array.prototype.slice.call(d.querySelectorAll('.diff-switch__btn')); txtD = d.textContent; txtBar = bar.textContent; }
    o.same = document.getElementById('diff') === nodeD && document.getElementById('diff-bar') === nodeBar && !!(nodeD.isConnected && nodeBar.isConnected);
    var nowBtns = nodeD.querySelectorAll('.diff-switch__btn');
    o.sameBtns = btns.length > 0 && nowBtns.length === btns.length && btns.every(function (b, i) { return nowBtns[i] === b; });
    o.txtSame = d.textContent === txtD && bar.textContent === txtBar;
    if (!out.first) out.first = o;
    if (tag) out[tag] = o;
    out.last = o;
    if (o.barH > out.maxBarH) out.maxBarH = o.barH;
  }
  function tick() { snap(''); if (performance.now() < 4000) requestAnimationFrame(tick); }
  requestAnimationFrame(tick);
  document.addEventListener('DOMContentLoaded', function () { snap('dcl'); });
  window.addEventListener('load', function () { snap('load'); });
  try {
    new PerformanceObserver(function (l) {
      l.getEntries().forEach(function (e) {
        (e.sources || []).forEach(function (s) {
          var n = s.node; if (!n || !n.closest) return;
          if (n.closest('#diff-bar') || n.closest('#diff')) out.ls.push({ v: +e.value.toFixed(4), t: Math.round(e.startTime), n: (n.id ? '#' + n.id : '') + (typeof n.className === 'string' && n.className ? '.' + n.className.trim().split(/\\s+/).join('.') : '') });
        });
      });
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (e) {}
})()`;

/* ---------- 页面里的探针 ---------- */
const PROBE = `(() => {
  const de = document.documentElement, vw = de.clientWidth;
  function clipped(n) {
    for (let p = n.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (/auto|scroll|hidden|clip/.test(cs.overflowX)) { const r = p.getBoundingClientRect(); if (r.right <= vw + 1 && r.left >= -1) return true; }
    }
    return false;
  }
  const offenders = [];
  document.querySelectorAll('body *').forEach(n => {
    const r = n.getBoundingClientRect();
    if (!r.width || r.right <= vw + 1) return;
    if (n.closest('dialog:not([open])')) return;
    if (n.closest('[hidden]')) return;
    if (n.closest('.sidebar') && !de.classList.contains('nav-open')) return;
    if (getComputedStyle(n).visibility === 'hidden') return;
    if (clipped(n)) return;
    const cls = typeof n.className === 'string' ? n.className.trim().split(/\\s+/).slice(0, 3).join('.') : '';
    offenders.push(n.tagName.toLowerCase() + (cls ? '.' + cls : '') + ' right=' + Math.round(r.right) + ' w=' + Math.round(r.width));
  });
  const q = s => document.querySelectorAll(s).length;
  const specs = ((window.FFRS_DATA && window.FFRS_DATA.slotSpecs) || []).map(x => ({ re: new RegExp(x.re), size: x.w + 'x' + x.h }));
  const specOf = k => { const s = specs.filter(x => x.re.test(k))[0]; return s ? s.size : ''; };
  const imagesOfficial = k => !!(window.FFRS_DATA && window.FFRS_DATA.images && window.FFRS_DATA.images[k] && window.FFRS_DATA.images[k].credit);
  return {
    title: document.title, scrollW: de.scrollWidth, clientW: vw, innerW: window.innerWidth, bodyScrollW: document.body.scrollWidth,
    offenderCount: offenders.length, offenders: offenders.slice(0, 6),
      counts: { chCards: q('.ch-card'), bossCards: q('.boss-card'), bossRows: q('tr[data-boss]'), espers: q('.esper-card'), chars: q('.char-card'),
      slateCells: q('.cell'), ck: q('.ck'), steps: q('.step'), ph: q('[data-slot]'), img: q('.ph--img img'), tbd: q('.is-tbd, .tbd') },
      broken: Array.from(document.querySelectorAll('.ph--img img')).filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src')),
      noCredit: Array.from(document.querySelectorAll('.ph--img[data-credit]')).filter(n => !n.querySelector('.ph__credit')).length,
      unmarked: Array.from(document.querySelectorAll('.ph--img:not([data-credit])')).map(n => n.getAttribute('data-slot')).filter(k => imagesOfficial(k)),
      sizeMismatch: Array.from(document.querySelectorAll('[data-slot][data-size]')).filter(n => { const k = n.getAttribute('data-slot'), sp = specOf(k); return sp && sp !== n.getAttribute('data-size'); }).map(n => n.getAttribute('data-slot') + ':' + n.getAttribute('data-size') + '≠' + specOf(n.getAttribute('data-slot')))
  };
})()`;
/* 等页面里的图片全部有结果（最多 15 秒）；折叠区里的图先展开再等；返回加载失败的 src 与图片总数 */
const SETTLE_IMAGES = `(async () => {
  const closed = Array.from(document.querySelectorAll('details:not([open])'));
  closed.forEach(d => { d.open = true; });
  const imgs = Array.from(document.querySelectorAll('.ph--img img'));
  const wait = imgs.map(i => (i.complete && i.naturalWidth) ? null : new Promise(res => {
    const done = () => res();
    i.addEventListener('load', done, { once: true }); i.addEventListener('error', done, { once: true });
    i.loading = 'eager';
    if (i.complete && i.naturalWidth) res();
  }));
  await Promise.race([Promise.all(wait), new Promise(r => setTimeout(r, 15000))]);
  /* 还没加载完的（线上核对时几百张图一起排队、CDN 刚重新部署时尤其慢）：只要每轮都有进展就再等，最多两轮、每轮 15 秒。
     真坏掉的图会立刻触发 error（complete 且 naturalWidth 为 0），不受影响 */
  const pending = () => imgs.filter(i => !i.complete);
  for (let round = 0; round < 2 && pending().length; round++) {
    const before = pending().length;
    await Promise.race([Promise.all(pending().map(i => new Promise(res => { i.addEventListener('load', res, { once: true }); i.addEventListener('error', res, { once: true }); }))), new Promise(r => setTimeout(r, 15000))]);
    if (pending().length >= before) break;
  }
  const broken = imgs.filter(i => i.complete && !i.naturalWidth).map(i => i.getAttribute('src'));
  const still = pending().map(i => i.getAttribute('src'));
  closed.forEach(d => { d.open = false; });
  return { broken, still, count: imgs.length };
})()`;

const SLOTS = `((FILE) => {
  const txt = n => n ? n.textContent.replace(/\\s+/g, ' ').trim() : '';
  function where(n) {
    const sp = n.closest('.slate-place');
    if (sp) return '收集清单 · ' + txt(sp.querySelector('.slate-place__name')) + ' 第 ' + (n.getAttribute('data-slot') || '').split('-').pop() + ' 个';
    const cs = n.closest('.col-slate__place');
    if (cs) return '章节收集 · ' + txt(cs.querySelector('.col-slate__p b') || cs.querySelector('.col-chests__sumt b')) + ' 第 ' + (n.getAttribute('data-slot') || '').split('-').pop() + ' 个';
    if (n.closest('.m-name')) return '怪物图鉴 · ' + txt(n.closest('tr').querySelector('.m-name b'));
    if (n.closest('#char-spoiler')) return '剧透折叠区 · 立绘' + (n.classList.contains('ph--portrait') ? '（角色卡的半身像）' : '（整张）');
    const step = n.closest('.step');
    if (step) return '目标时间线 · 第 ' + txt(step.querySelector('.step__num')) + ' 步 ' + txt(step.querySelector('.step__goal'));
    const art = n.closest('article, .ch-card, .role-card');
    if (art) {
      const bn = art.querySelector('.boss-name');
      const name = bn ? txt(bn.childNodes[0]) + (bn.querySelector('.boss-form') ? ' ' + txt(bn.querySelector('.boss-form')) : '') : (txt(art.querySelector('.vision-card__name, .esper-card__name, .char-card__name, .ch-card__title')) || txt(art.querySelector('.mech-card__title')));
      const sec = n.closest('section:not(.hero)');
      const h = sec ? txt(sec.querySelector(':scope > .section__head h2, :scope > h2, :scope > .sub-h, :scope > h3')) : '';
      return (h ? h + ' · ' : '') + name;
    }
    const sec = n.closest('section:not(.hero)');
    if (sec) {
      const h = txt(sec.querySelector(':scope > .section__head h2, :scope > h2, :scope > .sub-h'));
      const fig = n.closest('figure');
      const cap = txt(fig && fig.querySelector('.shot__cap'));
      return cap && cap !== h ? h + ' · ' + cap : h;
    }
    if (n.closest('.quick-ref__map')) return '本章速查';
    if (n.closest('.hero')) return n.closest('.hero__logo') ? '首页页头 · 游戏标志' : '首页 · 主视觉';
    if (n.closest('.page-head, .char-head')) return '页头 · 立绘';
    if (n.closest('#char-spoiler')) return '剧透折叠区 · 立绘';
    return '页面';
  }
  const images = (window.FFRS_DATA && window.FFRS_DATA.images) || {};
  return Array.from(document.querySelectorAll('[data-slot]')).map((n, i) => {
    const fig = n.closest('figure');
    const im = images[n.getAttribute('data-slot')];
    const isImg = n.classList.contains('ph--img');
    return {
      n: i + 1, key: n.getAttribute('data-slot'), size: (n.getAttribute('data-size') || '').replace('x', '×'), where: where(n),
      type: isImg ? '图片' : (txt(n.querySelector('.ph__type')) || (n.classList.contains('ph--portrait') ? '立绘位' : n.classList.contains('ph--avatar') ? '头像位' : '占位框')),
      cap: fig ? txt(fig.querySelector('.shot__cap')) : '', src: (fig ? txt(fig.querySelector('.shot__src')) : '') || (isImg && im ? [im.credit, im.source].filter(Boolean).join(' · ') : ''),
      img: isImg ? (im ? im.orig : '?') : '', credit: isImg ? (n.getAttribute('data-credit') || '') : '',
      loaded: !isImg || (n.querySelector('img') && n.querySelector('img').complete && n.querySelector('img').naturalWidth > 0)
    };
  });
})(FILE)`;

/* ---------- 主流程 ---------- */
/* 禁用来源检查：manifest / 外部映射 / images/external 文件名里都不能出现 ffresonance.wiki */
function checkForbiddenSource(problems) {
  const hit = [];
  const scan = (rel) => { try { const t = fs.readFileSync(path.join(ROOT, rel), 'utf8'); if (/ffresonance\.wiki/i.test(t)) hit.push(rel); } catch (e) { /* ignore */ } };
  scan('assets/data/gen/images.js'); scan('tools/images.external.json');
  /* 配置表按字段查（注释里会写「ffresonance.wiki 禁用」，不能按文本查） */
  try {
    const cfg2 = require('../images.config');
    const bad = [];
    Object.keys(cfg2.external || {}).forEach(k => { if (/ffresonance\.wiki/i.test((cfg2.external[k] || {}).url || '')) bad.push('external.' + k); });
    Object.keys(cfg2.externalSites || {}).forEach(k => { if (/ffresonance\.wiki/i.test((cfg2.externalSites[k] || {}).url || '')) bad.push('externalSites.' + k); });
    Object.keys(cfg2.official || {}).forEach(k => { if (/ffresonance\.wiki/i.test(JSON.stringify(cfg2.official[k]))) bad.push('official.' + k); });
    if (bad.length) { hit.push('tools/images.config.js（' + bad.join('、') + '）'); }
  } catch (e) { /* ignore */ }
  try {
    const dirs = ['images/external'];
    const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).forEach(e => { const rd = d + '/' + e.name; if (e.isDirectory()) walk(rd); else if (/ffresonance\.wiki/i.test(e.name)) hit.push(rd); });
    if (fs.existsSync(path.join(ROOT, 'images/external'))) walk('images/external');
  } catch (e) { /* ignore */ }
  if (hit.length) { console.log('  出现禁用来源 ffresonance.wiki：' + hit.join('、')); problems.push('禁用来源 ffresonance.wiki 出现在：' + hit.join('、')); }
  else console.log('禁用来源检查：manifest / external 映射 / images/external 文件名均不含 ffresonance.wiki');
}

/* 页面源与产物（第十七轮）：根目录 *.html 由 tools/build-pages.js 生成，不该再有 ffrs 标记注释；
   site.js 的每一页都要有正文片段 tools/shell/pages/<file>（磁盘与生成结果是否一致由 node tools/build-pages.js --check 负责） */
function checkPageSources(problems, site) {
  const bad = [];
  fs.readdirSync(ROOT).filter(f => /\.html?$/i.test(f)).forEach(f => {
    if (/<!--[\/]?ffrs:/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))) bad.push(f + '（仍有 ffrs 标记注释；根目录页面是生成产物，请重跑 node tools/build-pages.js）');
  });
  (site.pages || []).forEach(pg => { if (!fs.existsSync(path.join(ROOT, 'tools', 'shell', 'pages', pg.file))) bad.push(pg.file + '（缺正文片段 tools/shell/pages/' + pg.file + '）'); });
  if (bad.length) { console.log('  页面源检查：' + bad.join('；')); problems.push('页面源 / 产物不一致：' + bad.join('；')); }
  else console.log('页面源检查：' + (site.pages || []).length + ' 页都有正文片段，根目录页面里没有 ffrs 标记注释（生成产物是否最新见 node tools/build-pages.js --check）');
}

async function main() {
  const site = await loadSite();
  let pages = site.pages.map(p => p.file);
  if (OPT.only) pages = pages.filter(f => OPT.only.includes(f.replace(/\.html?$/, '')));
  if (OPT.slots && (OPT.root || OPT.url)) { OPT.slots = false; console.log('（提示）--root / --url 模式下不导出图位清单（docs/ 以仓库源为准），只做页面检查'); }
  if (OPT.slots) fs.mkdirSync(OUT, { recursive: true });
  console.log('站点文件：' + SITE_LABEL + (OPT.perf ? '' : '；加载性能阈值已关（--perf=off）'));

  const browser = await LIB.launch('ffrs-check-');
  const port = browser.port;
  const problems = [];
  const slotData = {};
  console.log('Chrome：' + browser.version + (LIB.WIN ? '（Windows）' : '') + '，调试端口 ' + port + '，独立配置目录 ' + browser.profile);
  try {

    for (const [w, h, mobile] of VIEWPORTS) {
      console.log('\n== 视口 ' + w + '×' + h + (mobile ? '（手机）' : '（桌面）') + ' ==');
      for (const file of pages) {
        const target = await (await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', { method: 'PUT' })).json();
        const cdp = await CDP.connect(target.webSocketDebuggerUrl);
        const errors = [], warns = [], failed = [], badStatus = [];
        const reqUrl = {};
        cdp.on(m => {
          if (m.method === 'Runtime.consoleAPICalled') {
            const text = (m.params.args || []).map(a => a.value !== undefined ? String(a.value) : (a.description || a.type)).join(' ').replace(/\ns+at Array.forEach \(\(<anonymous>\)\)/g, '');
            if (m.params.type === 'error') errors.push('console.error: ' + clean(text));
            else if (m.params.type === 'warning') warns.push('console.warn: ' + text);
          } else if (m.method === 'Runtime.exceptionThrown') {
            const d = m.params.exceptionDetails;
            errors.push('未捕获异常: ' + clean((d.exception && (d.exception.description || d.exception.value) || d.text) + ' @' + (d.url || '') + ':' + d.lineNumber));
          } else if (m.method === 'Log.entryAdded') {
            const e = m.params.entry;
            if (e.level === 'error') errors.push((e.source || 'log') + ': ' + clean(e.text + (e.url ? ' (' + e.url + ')' : '')));
          } else if (m.method === 'Network.requestWillBeSent') {
            reqUrl[m.params.requestId] = m.params.request.url;
          } else if (m.method === 'Network.responseReceived') {
            const rs = m.params.response;
            /* file:// 与 data: 的 status 分别是 200 / 0；3xx 是站点自己的跳转（如 index.html → 目录地址），不算失败 */
            if (rs.status > 0 && (rs.status < 200 || rs.status >= 400) && !LOCAL_SCHEMES.test(rs.url)) badStatus.push({ url: rs.url, status: rs.status });
          } else if (m.method === 'Network.loadingFailed') {
            const u = reqUrl[m.params.requestId] || '';
            failed.push({ url: u, err: m.params.errorText, canceled: !!m.params.canceled });
          }
        });
        await cdp.send('Page.enable');
        await cdp.send('Runtime.enable');
        await cdp.send('Log.enable');
        await cdp.send('Network.enable');
        await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
        await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
        await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: PERF_INSTALL });
        let loaded = false;
        const onLoad = m => { if (m.method === 'Page.loadEventFired') loaded = true; };
        cdp.on(onLoad);
        const url = fileUrl(file);
        await cdp.send('Page.navigate', { url });
        const t0 = Date.now();
        while (!loaded && Date.now() - t0 < 15000) await sleep(100);
        await sleep(350);
        if (OPT.light) await cdp.send('Runtime.evaluate', { expression: "document.documentElement.setAttribute('data-theme','light')" });
        /* 懒加载的图要等：展开所有折叠、把懒加载改成立即加载，等每张图有结果，再合回去 */
        const imgResult = await cdp.send('Runtime.evaluate', { expression: SETTLE_IMAGES, returnByValue: true, awaitPromise: true });
        const imgState = imgResult.result.value || { broken: [], count: 0 };
        const r = await cdp.send('Runtime.evaluate', { expression: PROBE, returnByValue: true });
        const p = r.result.value;
        /* 首屏加载：load 时长 / 首次内容绘制 / 加载期间的长任务（> 50ms 的主线程任务） */
        const perfRes = await cdp.send('Runtime.evaluate', { expression: PERF_READ, returnByValue: true });
        const perf = perfRes.result.value || { dcl: 0, load: 0, fcp: null, longN: 0, longMax: 0, longSum: 0 };
        const slow = OPT.perf && (perf.load > OPT.loadMax || perf.longMax > OPT.taskMax || perf.longSum > OPT.taskSumMax);
        if (slow) { problems.push(file + ' @' + w + '：首屏加载卡顿（load ' + perf.load + ' ms，最长任务 ' + perf.longMax + ' ms，长任务合计 ' + perf.longSum + ' ms）'); }
        console.log('      加载：load ' + perf.load + ' ms · FCP ' + (perf.fcp == null ? '—' : perf.fcp + ' ms') + ' · 长任务 ' + perf.longN + ' 个（最长 ' + perf.longMax + ' ms，合计 ' + perf.longSum + ' ms）' + (slow ? '  ← 超过阈值' : ''));
        /* 网络请求：任何 loadingFailed（取消的除外，那是页面关掉时的正常中止）、任何 ≥400 / <200 的响应、任何落到站点目录之外的请求都算失败 */
        const netFail = failed.filter(f => !f.canceled);
        const outside = Array.from(new Set(Object.values(reqUrl))).filter(outsideSite);
        const overflow = p.scrollW > p.clientW + 1 || p.bodyScrollW > p.clientW + 1;
        const bad = overflow || errors.length || netFail.length || badStatus.length || outside.length;
        const mark = bad ? '✗' : '✓';
        const counts = Object.keys(p.counts).filter(k => p.counts[k]).map(k => k + '=' + p.counts[k]).join(' ') + (imgState.count ? ' imgs=' + imgState.count : '');
        console.log('  ' + mark + ' ' + file.padEnd(16) + ' scrollW ' + p.scrollW + ' / clientW ' + p.clientW + (overflow ? '  ← 横向滚动' : '') + '   ' + counts);
        if (overflow) { problems.push(file + ' @' + w + '：横向滚动（scrollW ' + p.scrollW + ' > ' + p.clientW + '）'); p.offenders.forEach(o => console.log('      溢出元素：' + o)); if (p.offenderCount > p.offenders.length) console.log('      …共 ' + p.offenderCount + ' 个'); }
        errors.forEach(e => { console.log('      ' + e); problems.push(file + ' @' + w + '：' + e); });
        if (imgState.broken && imgState.broken.length) { console.log('      图片没有加载出来：' + imgState.broken.join('、')); problems.push(file + ' @' + w + '：图片没有加载出来 ' + imgState.broken.join('、')); }
        /* 等满了还在加载的：线上（网络）只记一行不判失败，本地 file:// 等于加载不出来 */
        if (imgState.still && imgState.still.length) { console.log('      等满 45 秒仍在加载（未判失败，网络慢）：' + imgState.still.slice(0, 4).join('、') + (imgState.still.length > 4 ? ' …共 ' + imgState.still.length + ' 张' : '')); if (!OPT.url) problems.push(file + ' @' + w + '：图片 45 秒内没有加载完 ' + imgState.still.join('、')); }
        if (p.noCredit) { console.log('      有 ' + p.noCredit + ' 张图缺 © 标注'); problems.push(file + ' @' + w + '：' + p.noCredit + ' 张图缺 © 标注'); }
        if (p.unmarked && p.unmarked.length) { console.log('      官方图没有标注版权：' + p.unmarked.join('、')); problems.push(file + ' @' + w + '：官方图没有标注版权 ' + p.unmarked.join('、')); }
        if (p.sizeMismatch && p.sizeMismatch.length) { console.log('      图位声明的尺寸与 slotSpecs 不一致：' + p.sizeMismatch.join('、')); problems.push(file + ' @' + w + '：图位尺寸与 slotSpecs 不一致 ' + p.sizeMismatch.join('、')); }
        netFail.forEach(f => { console.log('      网络请求失败：' + shortUrl(f.url) + ' ' + f.err); problems.push(file + ' @' + w + '：网络请求失败 ' + f.url + ' ' + f.err); });
        badStatus.forEach(r => { console.log('      响应不是 2xx / 3xx：' + r.status + ' ' + shortUrl(r.url)); problems.push(file + ' @' + w + '：响应 HTTP ' + r.status + ' ' + r.url); });
        outside.forEach(u => { console.log('      请求落到站点目录之外：' + u.slice(0, 200)); problems.push(file + ' @' + w + '：请求落到站点目录之外 ' + u); });
        warns.forEach(e => console.log('      （警告）' + e));
        if (OPT.shots) {
          fs.mkdirSync(OUT, { recursive: true });
          const m = await cdp.send('Page.getLayoutMetrics');
          const full = Math.min(Math.ceil(m.cssContentSize.height), 12000);
          const shot = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: full, scale: 1 } });
          const out = path.join(OUT, file.replace(/\.html?$/, '') + '-' + w + '.png');
          fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
          if (OPT.slices && OPT.slices.includes(file.replace(/\.html?$/, ''))) {
            const H = 1300;
            for (let y = 0, k = 1; y < full; y += H, k++) {
              const part = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y, width: w, height: Math.min(H, full - y), scale: 1 } });
              fs.writeFileSync(path.join(OUT, file.replace(/\.html?$/, '') + '-' + w + '-' + k + '.png'), Buffer.from(part.data, 'base64'));
            }
          }
        }
        if (OPT.slots && w === VIEWPORTS[0][0]) {
          const s = await cdp.send('Runtime.evaluate', { expression: SLOTS.replace(/\)\(FILE\)/, ')(' + JSON.stringify(file) + ')'), returnByValue: true });
          slotData[file] = { title: p.title.replace(/ · 共鸣攻略手记$/, ''), slots: s.result.value };
        }
        cdp.close();
        await fetch('http://127.0.0.1:' + port + '/json/close/' + target.id).catch(() => {});
      }
    }

    if (OPT.interact) {
      console.log('\n== 交互测试 ==');
      const fails = await interactions(port, site);
      fails.forEach(f => problems.push(f));
    }

    if (OPT.slots) {
      const site2 = await loadSite();
      const { md, json, credits } = renderSlots(slotData, site2);
      fs.writeFileSync(path.join(ROOT, 'docs', 'image-slots.md'), md);
      fs.writeFileSync(path.join(ROOT, 'docs', 'image-slots.json'), json);
      fs.writeFileSync(path.join(ROOT, 'docs', 'image-credits.md'), credits);
      const total = Object.values(slotData).reduce((s, d) => s + d.slots.length, 0);
      const withImg = Object.values(slotData).reduce((s, d) => s + d.slots.filter(x => x.img).length, 0);
      console.log('\n图位清单：docs/image-slots.md 与 docs/image-slots.json，共 ' + total + ' 处图位，其中 ' + withImg + ' 处已有图片；来源清单 docs/image-credits.md');
    }
  } finally {
    await browser.close();
  }
  checkForbiddenSource(problems);
  checkPageSources(problems, site);
  console.log('\n' + (problems.length ? '✗ 发现 ' + problems.length + ' 个问题：' : '✓ 全部页面在 ' + VIEWPORTS.map(v => v[0]).join(' / ') + ' 宽度下无横向滚动、无控制台报错、无失败的网络请求、没有请求落到站点目录之外' + (OPT.root || OPT.url ? '（' + SITE_LABEL + '）' : '') + '。'));
  problems.forEach(p => console.log('  - ' + p));
  process.exitCode = problems.length ? 1 : 0;
}

/* ---------- 交互测试：在真实页面里点一遍关键操作，读回状态 ---------- */
async function interactions(port, site) {
  const fails = [];
  const NET_ISSUES = []; /* 交互过程中出现的网络请求失败 / 非 2xx、3xx 响应 / 落到站点目录之外的请求（节流与离线模拟的那次不计） */
  /* pre：在文档开始前执行的脚本（预置 localStorage、装首帧探针），通过 addScriptToEvaluateOnNewDocument 注入 */
  async function open(file, w, h, mobile, pre, net) {
    const target = await (await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', { method: 'PUT' })).json();
    const cdp = await CDP.connect(target.webSocketDebuggerUrl);
    const errors = [];
    const reqUrl = {};
    cdp.on(m => {
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push((m.params.args || []).map(a => a.value !== undefined ? String(a.value) : (a.description || '')).join(' '));
      if (m.method === 'Runtime.exceptionThrown') errors.push('未捕获异常: ' + (m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text));
      if (net) return; /* 人为节流 / 断网的那次：字体等请求失败是预期 */
      if (m.method === 'Network.requestWillBeSent') {
        reqUrl[m.params.requestId] = m.params.request.url;
        if (outsideSite(m.params.request.url)) NET_ISSUES.push(file + '：请求落到站点目录之外 ' + m.params.request.url);
      } else if (m.method === 'Network.loadingFailed' && !m.params.canceled) NET_ISSUES.push(file + '：网络请求失败 ' + (reqUrl[m.params.requestId] || '?') + ' ' + m.params.errorText);
      else if (m.method === 'Network.responseReceived') { const rs = m.params.response; if (rs.status > 0 && (rs.status < 200 || rs.status >= 400) && !LOCAL_SCHEMES.test(rs.url)) NET_ISSUES.push(file + '：响应 HTTP ' + rs.status + ' ' + rs.url); }
    });
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
    if (pre) await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: pre });
    await cdp.send('Network.enable');
    if (net) { await cdp.send('Network.setCacheDisabled', { cacheDisabled: true }); await cdp.send('Network.emulateNetworkConditions', net); }
    let loaded = false;
    cdp.on(m => { if (m.method === 'Page.loadEventFired') loaded = true; });
    await cdp.send('Page.navigate', { url: fileUrl(file) });
    const t0 = Date.now();
    while (!loaded && Date.now() - t0 < 15000) await sleep(100);
    await sleep(300);
    const ev = async expr => {
      const r = await cdp.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('页面内执行出错：' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
      return r.result.value;
    };
    const close = async () => { cdp.close(); await fetch('http://127.0.0.1:' + port + '/json/close/' + target.id).catch(() => {}); };
    return { ev, close, errors, cdp };
  }
  async function test(name, fn) {
    try { const note = await fn(); console.log('  ✓ ' + name + (note ? '　' + note : '')); }
    catch (e) { console.log('  ✗ ' + name + '　' + e.message); fails.push('交互：' + name + ' — ' + e.message); }
  }
  /* 等一次本机存储的写入真正落到浏览器进程再往下走。写是同步的 setItem，但渲染进程到浏览器进程的提交是异步的：
     重页（收集清单）的主线程忙着建行 / 加载图时这一步会晚；紧接着重载或关掉这个标签页，新文档启动时读到的就是空的
     （CI 上 Pages run 52943610243 / 52953515053 / 52972005295 / 52973848113 四次都败在这里，本机读得到）。
     做法是另开一个轻页面（404.html，同一个 file:// 源，渲染进程里没有缓存）反复读 localStorage，读到 needle 为止（上限 8 秒）；
     读不到返回 false，由调用方判失败——那才是真的没写进去。 */
  async function waitStored(needle, ms) {
    const probe = await open('404.html', 640, 480, false);
    try {
      const expr = "(function(){ var n = " + JSON.stringify(needle) + "; return Object.keys(localStorage).some(function (k) { return (localStorage.getItem(k) || '').indexOf(n) >= 0; }); })()";
      const t0 = Date.now();
      while (Date.now() - t0 < (ms || 8000)) {
        const ok = await probe.ev(expr).catch(() => false);
        if (ok) return true;
        await sleep(100);
      }
      return false;
    } finally { await probe.close(); }
  }
  const CK = 'JSON.parse(localStorage.getItem(Object.keys(localStorage).filter(k => /check|collect|ck/i.test(k))[0] || "") || "{}")';

  /* 手机抽屉 */
  await test('手机：汉堡打开侧栏抽屉，Esc 关闭', async () => {
    const p = await open('index.html', 390, 844, true);
    try {
      await p.ev("document.getElementById('nav-open').click()");
      const openState = await p.ev("document.getElementById('sidebar').classList.contains('is-open') && document.getElementById('nav-open').getAttribute('aria-expanded') === 'true'");
      if (!openState) throw new Error('抽屉没有打开');
      const inert = await p.ev("document.getElementById('app').inert === true");
      if (!inert) throw new Error('打开抽屉后正文没有 inert');
      await p.ev("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))");
      await sleep(50);
      const closed = await p.ev("!document.getElementById('sidebar').classList.contains('is-open') && document.getElementById('app').inert === false");
      if (!closed) throw new Error('Esc 后抽屉没有关闭');
      if (p.errors.length) throw new Error(p.errors.join('; '));
      return '焦点圈与 inert 正常';
    } finally { await p.close(); }
  });

  /* 全局搜索 */
  await test('全局搜索：Ctrl+K 打开，输入「塞壬」有结果，Esc 关闭', async () => {
    const p = await open('index.html', 1280, 900, false);
    try {
      await p.ev("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))");
      const opened = await p.ev("!!document.getElementById('search-dialog') && document.getElementById('search-dialog').open");
      if (!opened) throw new Error('搜索弹层没有打开');
      const n = await p.ev("(() => { const i = document.getElementById('search-input'); i.value = '塞壬'; i.dispatchEvent(new Event('input', { bubbles: true })); return document.querySelectorAll('#search-results .sr').length; })()");
      if (n < 2) throw new Error('「塞壬」只匹配到 ' + n + ' 条');
      const n2 = await p.ev("(() => { const i = document.getElementById('search-input'); i.value = '凌空破'; i.dispatchEvent(new Event('input', { bubbles: true })); return document.querySelectorAll('#search-results .sr').length; })()");
      if (n2 < 1) throw new Error('共鸣名「凌空破」搜不到');
      const n3 = await p.ev("(() => { const i = document.getElementById('search-input'); i.value = 'セイレーン'; i.dispatchEvent(new Event('input', { bubbles: true })); return document.querySelectorAll('#search-results .sr').length; })()");
      if (n3 < 1) throw new Error('日文名「セイレーン」搜不到');
      const hrefs = await p.ev("Array.from(document.querySelectorAll('#search-results .sr a')).map(a => a.getAttribute('href'))");
      await p.ev("document.getElementById('search-dialog').close()");
      if (p.errors.length) throw new Error(p.errors.join('; '));
      return '塞壬 ' + n + ' 条，日文名命中 → ' + hrefs[0];
    } finally { await p.close(); }
  });

  /* 搜索索引里的每一个 href 都指向存在的页面与锚点（按页分组，每页只开一次） */
  await test('搜索索引：全部条目的 href 都指向真实存在的页面与 id', async () => {
    const p = await open('index.html', 1280, 900, false);
    let index;
    try { index = await p.ev('window.FFRS.searchIndex()'); } finally { await p.close(); }
    const files = new Set(site.pages.map(x => x.file));
    const noIndex = site.pages.filter(x => !x.search).map(x => x.file);
    const byFile = {};
    index.forEach(e => {
      const f = e.href.split('#')[0], id = e.href.split('#')[1];
      if (!files.has(f)) throw new Error('搜索条目「' + e.title + '」指向不存在的页面 ' + f);
      if (noIndex.includes(f)) throw new Error('搜索条目「' + e.title + '」指向不进搜索索引的页面 ' + f);
      (byFile[f] = byFile[f] || []).push(id);
    });
    const bad = [];
    for (const f of Object.keys(byFile)) {
      const ids = byFile[f].filter(Boolean);
      const q = await open(f, 1280, 900, false);
      try {
        const missing = await q.ev(JSON.stringify(ids) + ".filter(function (id) { return !document.getElementById(id); })");
        missing.forEach(id => bad.push(f + '#' + id));
      } finally { await q.close(); }
    }
    if (bad.length) throw new Error('指向不存在的锚点：' + bad.join('、'));
    const types = {};
    index.forEach(e => { types[e.type] = (types[e.type] || 0) + 1; });
    return index.length + ' 条（' + Object.keys(types).map(k => k + ' ' + types[k]).join('，') + '），锚点全部存在';
  });

  /* 主题切换 */
  await test('主题切换：默认深色，点击后变浅色并写入本机', async () => {
    const p = await open('battle.html', 1280, 900, false);
    try {
      const before = await p.ev("document.documentElement.getAttribute('data-theme')");
      await p.ev("document.getElementById('theme-toggle').click()");
      const after = await p.ev("document.documentElement.getAttribute('data-theme')");
      const stored = await p.ev("Object.keys(localStorage).some(function (k) { return localStorage.getItem(k) === 'light'; })");
      if (!(before === 'dark' && after === 'light' && stored)) throw new Error('切换前后：' + before + ' → ' + after + '，已存本机：' + stored);
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
  });

  /* 侧栏分组折叠必须在首帧前生效：状态存在 localStorage，若等 app.js（defer）在 DOMContentLoaded 才贴 is-collapsed，
     加上 .nav__items 的 grid-template-rows 过渡，每次整页跳转都会「先展开再动画收起」 */
  await test('侧栏分组折叠首帧生效：无存储状态默认展开不变；预置「流程攻略」收起 → 跳到另一页，首帧 / DOMContentLoaded 已收起、高度从未展开、无折叠动画、侧栏无布局偏移；切换仍持久化', async () => {
    const kp = await open('index.html', 1280, 900, false);
    let key = '';
    try { key = await kp.ev('window.FFRS && window.FFRS.KEYS && window.FFRS.KEYS.nav'); } finally { await kp.close(); }
    if (!key) throw new Error('读不到侧栏折叠的存储键（window.FFRS.KEYS.nav）');
    const K = JSON.stringify(key);
    const SET_COLLAPSED = 'try{localStorage.setItem(' + K + ',JSON.stringify({walkthrough:false}))}catch(e){}';
    const CLEAR = 'try{localStorage.removeItem(' + K + ')}catch(e){}';
    const READ = 'JSON.stringify(window.__navProbe)';
    const TOGGLE = "document.querySelector('.nav__group[data-nav=\"walkthrough\"] .nav__toggle').click()";
    const fmt = r => '首帧 ' + (r.first ? (r.first.c ? '收起' : '展开') + ' h=' + r.first.h : '—') + ' · DCL ' + (r.dcl ? (r.dcl.c ? '收起' : '展开') + ' h=' + r.dcl.h + ' aria=' + r.dcl.aria : '—') + ' · 最高 h=' + r.maxH + ' · 动画峰值 ' + r.anims + (r.animNames.length ? '(' + r.animNames.join(',') + ')' : '') + ' · 侧栏偏移 ' + r.navShifts + ' 次 / ' + r.navShiftVal.toFixed(4) + ' · 正文偏移 ' + r.mainShifts + ' 次 / ' + r.mainShiftVal.toFixed(4);
    /* 无存储状态：默认全部展开，首帧就是展开、不播动画、无偏移
       （本站没有「默认收起的分组」：site.js 的 5 个导航分组没有折叠默认值，壳把它们都渲染成展开） */
    let defNote = '';
    const d0 = await open('bosses.html', 1280, 900, false, CLEAR + NAV_PROBE_INSTALL);
    try {
      await sleep(700);
      const r0 = JSON.parse(await d0.ev(READ));
      if (!r0.first || r0.first.c || !r0.dcl || r0.dcl.c || r0.dcl.aria !== 'true' || r0.anims || r0.navShifts) throw new Error('无存储状态时应默认展开、首帧展开且无动画 / 偏移：' + fmt(r0));
      if (d0.errors.length) throw new Error(d0.errors.join('; '));
      defNote = '无存储状态：' + fmt(r0);
    } finally { await d0.close(); }
    const p = await open('bosses.html', 1280, 900, false, CLEAR + SET_COLLAPSED + NAV_PROBE_INSTALL);
    try {
      await sleep(900);
      const r = JSON.parse(await p.ev(READ));
      const bad = [];
      if (!r.first || !r.first.c) bad.push('首帧不是收起状态');
      if (!r.dcl || !r.dcl.c || r.dcl.aria !== 'false') bad.push('DOMContentLoaded 时未收起 / aria-expanded 不对');
      if (r.maxH > (r.dcl ? r.dcl.h : 4) + 1) bad.push('分组高度曾到 ' + r.maxH + 'px（先展开过）');
      if (r.anims) bad.push('有 ' + r.anims + ' 个折叠动画在跑');
      if (r.navShifts) bad.push('侧栏布局偏移 ' + r.navShifts + ' 次');
      if (p.errors.length) bad.push(p.errors.join('; '));
      if (bad.length) throw new Error(bad.join('；') + '　' + fmt(r));
      /* 切换持久化：点开 → 存 true；再开一页首帧应是展开且无动画 */
      await p.ev(TOGGLE);
      const stored = await p.ev('localStorage.getItem(' + K + ')');
      if (!/"walkthrough":true/.test(stored || '')) throw new Error('点开后没有写回本机：' + stored);
      await p.close();
      const p2 = await open('battle.html', 1280, 900, false, NAV_PROBE_INSTALL);
      try {
        await sleep(700);
        const r2 = JSON.parse(await p2.ev(READ));
        if (!r2.first || r2.first.c || !r2.dcl || r2.dcl.c || r2.anims) throw new Error('展开状态持久化 / 首帧不对：' + fmt(r2));
        /* 再收起 → 另一页首帧收起 */
        await p2.ev(TOGGLE);
      } finally { await p2.close(); }
      const p3 = await open('library.html', 1280, 900, false, NAV_PROBE_INSTALL);
      try {
        await sleep(700);
        const r3 = JSON.parse(await p3.ev(READ));
        if (!r3.first || !r3.first.c || r3.anims) throw new Error('收起后另开一页首帧应收起且无动画：' + fmt(r3));
      } finally { await p3.close(); }
      /* 手机端：抽屉里同样是收起，aria 同步 */
      const m = await open('index.html', 390, 844, true, NAV_PROBE_INSTALL);
      try {
        await m.ev("document.getElementById('nav-open').click()");
        const mob = await m.ev("(function(){ var g=document.querySelector('.nav__group[data-nav=\"walkthrough\"]'); return { open: document.getElementById('sidebar').classList.contains('is-open'), c: g.classList.contains('is-collapsed'), aria: g.querySelector('.nav__toggle').getAttribute('aria-expanded'), vis: getComputedStyle(g.querySelector('.nav__items')).visibility }; })()");
        if (!mob.open || !mob.c || mob.aria !== 'false') throw new Error('手机抽屉里分组状态不对：' + JSON.stringify(mob));
        if (m.errors.length) throw new Error(m.errors.join('; '));
        await m.ev(CLEAR);
        const left = await m.ev('localStorage.getItem(' + K + ')');
        if (left !== null) throw new Error('清理后存储键仍在：' + left);
      } finally { await m.close(); }
      return defNote + '；预置收起：' + fmt(r) + '；展开 / 收起都持久化，手机抽屉同步';
    } finally { try { await p.ev(CLEAR); } catch (e) { /* 页面已关 */ } await p.close(); }
  });

  /* 难度切换 UI 首帧静态就位（第十三轮后续）：壳静态输出 #diff / #diff-bar，内联脚本首帧前按本机存储同步；
     之前由 app.js 启动时注入（顶栏控件 + #diff-bar 撑开正文），首帧后再挪一次 → layout-shift */
  await test('难度 UI 首帧静态就位：无存 / 预置「专家」首帧都在 DOM、选中与提示条正确、高度稳定、无难度来源的 layout-shift；切换仍持久化', async () => {
    const kp = await open('index.html', 1280, 900, false);
    let dk = '';
    try { dk = await kp.ev('window.FFRS && window.FFRS.D && window.FFRS.D.difficulty && window.FFRS.D.difficulty.key'); } finally { await kp.close(); }
    if (!dk) throw new Error('读不到难度存储键（FFRS.D.difficulty.key）');
    const K = JSON.stringify(dk);
    const CLEAR = 'try{localStorage.removeItem(' + K + ')}catch(e){}';
    const fmt = r => '首帧 ' + (r.first ? 'attr=' + r.first.attr + ' 当前=' + r.first.cur + ' 选中=' + r.first.curKey + ' 提示条' + (r.first.barHidden ? '隐藏' : '显示 h=' + r.first.barH) + '「' + r.first.barName + '」' : '—') + ' · DCL 提示条' + (r.dcl && r.dcl.barHidden ? '隐藏' : '显示 h=' + (r.dcl ? r.dcl.barH : '?')) + ' · 提示条最高 h=' + r.maxBarH + ' · 难度/顶栏 layout-shift ' + r.ls.length + (r.ls.length ? '(' + JSON.stringify(r.ls) + ')' : '') + (r.first && r.last && r.first.diffW !== r.last.diffW ? ' · 控件宽 ' + r.first.diffW + '→' + r.last.diffW + '（节点与文字未变；' + (r.fontSwap ? '期间换上网页字体 ' + r.fontSwap + ' 个' : '字体回退变化') + '，不计）' : '');
    /* 控件在首帧就在（first.diffW ≥ 100）是硬要求；「之后没被重建、没改文字」看节点身份与文字（same / sameBtns / txtSame）。
       宽度首尾不同不判失败：那来自字体（网页字体在首帧后换上，或系统回退字体变化），与控件是否静态就位无关 */
    const sameCtl = r => !!r.last && r.last.same && r.last.sameBtns && r.last.txtSame;
    /* A. 无存（普通）：提示条首帧隐藏、控件在 DOM、无难度来源的偏移 */
    const pa = await open('bosses.html', 1280, 900, false, CLEAR + DIFF_PROBE);
    try {
      await sleep(800);
      const a = JSON.parse(await pa.ev('JSON.stringify(window.__diffProbe)'));
      if (!a.first || a.first.attr !== 'normal' || a.first.cur !== '普通' || a.first.curKey !== 'normal' || !a.first.barHidden || a.first.barH !== 0 || a.first.diffW < 100) throw new Error('普通首帧不对：' + fmt(a));
      if (!a.dcl || !a.dcl.barHidden || a.maxBarH !== 0) throw new Error('普通加载期提示条不应出现：' + fmt(a));
      if (a.ls.length) throw new Error('难度 UI 自己有 layout-shift：' + JSON.stringify(a.ls));
      if (!sameCtl(a)) throw new Error('顶栏难度控件在加载中被重建或改了文字：' + fmt(a));
      if (pa.errors.length) throw new Error(pa.errors.join('; '));
    } finally { await pa.close(); }
    /* B. 预置「专家」：提示条首帧就在、高度稳定、文字 / 选中首帧正确、无难度来源偏移；切换持久化 */
    let note = '';
    const pb = await open('battle.html', 1280, 900, false, 'try{localStorage.setItem(' + K + ',"hard")}catch(e){}' + DIFF_PROBE);
    try {
      await sleep(800);
      const b = JSON.parse(await pb.ev('JSON.stringify(window.__diffProbe)'));
      if (!b.first || b.first.attr !== 'hard' || b.first.cur !== '专家' || b.first.curKey !== 'hard' || b.first.barHidden || b.first.barH < 20 || b.first.barName !== '专家难度') throw new Error('专家首帧不对：' + fmt(b));
      if (!b.dcl || b.dcl.barH !== b.first.barH || b.maxBarH !== b.first.barH) throw new Error('提示条高度不稳定：' + fmt(b));
      if (b.ls.length) throw new Error('难度 UI 自己有 layout-shift：' + JSON.stringify(b.ls));
      if (!sameCtl(b)) throw new Error('顶栏难度控件在加载中被重建或改了文字：' + fmt(b));
      if (pb.errors.length) throw new Error(pb.errors.join('; '));
      /* 切换：点「普通」→ 提示条收起、写本机 normal；点「轻松」→ 提示条显示「轻松难度」、写 easy；再回「专家」→ 写 hard */
      await pb.ev("document.querySelector('#diff-switch .diff-switch__btn[data-diff=\"normal\"]').click()");
      const n0 = await pb.ev("({ hidden: document.getElementById('diff-bar').hidden, attr: document.documentElement.getAttribute('data-diff'), ls: localStorage.getItem(" + K + "), cur: document.querySelector('#diff-cur .diff__cur-t').textContent, pressed: document.querySelector('#diff-switch .diff-switch__btn[data-diff=\"normal\"]').getAttribute('aria-pressed') })");
      if (!n0.hidden || n0.attr !== 'normal' || n0.ls !== 'normal' || n0.cur !== '普通' || n0.pressed !== 'true') throw new Error('切普通后状态不对：' + JSON.stringify(n0));
      await pb.ev("document.querySelector('#diff-switch .diff-switch__btn[data-diff=\"easy\"]').click()");
      const n1 = await pb.ev("({ hidden: document.getElementById('diff-bar').hidden, name: document.querySelector('#diff-bar .diff-bar__t b').textContent, cur: document.querySelector('#diff-cur .diff__cur-t').textContent, ls: localStorage.getItem(" + K + "), h: Math.round(document.getElementById('diff-bar').getBoundingClientRect().height) })");
      if (n1.hidden || n1.name !== '轻松难度' || n1.cur !== '轻松' || n1.ls !== 'easy' || n1.h < 20) throw new Error('切轻松后状态不对：' + JSON.stringify(n1));
      /* 换算表里的「换算值」随切换更新（轻松：贝尔摩达 HP 2,000 → 1,200；见前一条测试） */
      await pb.ev("document.querySelector('#diff-switch .diff-switch__btn[data-diff=\"hard\"]').click()");
      if ((await pb.ev('localStorage.getItem(' + K + ')')) !== 'hard') throw new Error('切回专家没有写本机');
      note = fmt(b);
      await pb.ev(CLEAR);
    } finally { await pb.close(); }
    /* C. 静态核对全部页面（壳生成）：#diff / #diff-bar 在 HTML 源码里（不是 app.js 启动后才建），
       字体样式表非阻塞（media="print" + onload 切 all + noscript 兜底 + display=swap） */
    const files = site.pages.map(x => x.file);
    const missing = files.filter(f => {
      const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      return !/id="diff"/.test(src) || !/id="diff-bar"/.test(src) || !/id="diff-switch"/.test(src) || !/id="diff-cur"/.test(src);
    });
    if (missing.length) throw new Error('这些页面的 HTML 源码里没有静态难度 UI：' + missing.join('、'));
    const badFont = files.filter(f => {
      const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const fm = src.match(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2[^>]*>/);
      return !fm || !/media="print"/.test(fm[0]) || !/onload="this\.media='all'"/.test(fm[0]) || !/display=swap/.test(fm[0]) || !/<noscript><link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2[^>]*"><\/noscript>/.test(src);
    });
    if (badFont.length) throw new Error('这些页面的字体样式表不是非阻塞写法（media=print + onload + noscript）：' + badFont.join('、'));
    return note + '；' + files.length + ' 页静态源码都有难度 UI，字体样式表非阻塞';
  });

  /* 字体非阻塞：节流 400ms / 40KB/s 下首帧不再被 Google Fonts CSS 阻塞；离线时用系统字体栈、不报错 */
  await test('字体非阻塞：节流 400ms/40KB/s 下 FCP 仍 < 1.5s（修前 5.0–6.2s）；离线模拟时页面可用、字体回退系统栈、无 JS 报错', async () => {
    const THROTTLE = { offline: false, latency: 400, downloadThroughput: 40 * 1024, uploadThroughput: 40 * 1024 };
    const pt = await open('battle.html', 1280, 900, false, null, THROTTLE);
    let fcp = 0;
    try {
      const paint = await pt.ev("(function(){ var e=performance.getEntriesByType('paint').filter(function(x){ return x.name==='first-contentful-paint'; })[0]; return { fcp: e ? Math.round(e.startTime) : -1, css: (performance.getEntriesByType('resource').filter(function(r){ return /fonts\\.googleapis\\.com/.test(r.name); })[0] || {}).responseEnd }; })()");
      fcp = paint.fcp;
      if (!(fcp > 0 && fcp < 1500)) throw new Error('节流下 FCP 应 < 1500 ms，实际 ' + fcp + ' ms');
      if (pt.errors.length) throw new Error(pt.errors.join('; '));
    } finally { await pt.close(); }
    const OFF = { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 };
    const po = await open('monsters.html', 1280, 900, false, null, OFF);
    try {
      await sleep(500);
      const o = await po.ev("(function(){ var e=performance.getEntriesByType('paint').filter(function(x){ return x.name==='first-contentful-paint'; })[0]; return { fcp: e ? Math.round(e.startTime) : -1, font: getComputedStyle(document.body).fontFamily, h1: (document.querySelector('h1') || document.body).textContent.slice(0, 12), rows: document.querySelectorAll('#m-table tbody tr[data-m]').length }; })()");
      if (!(o.fcp > 0 && o.fcp < 2000)) throw new Error('离线时 FCP 应 < 2000 ms，实际 ' + o.fcp + ' ms');
      if (!/Noto Sans SC/.test(o.font)) throw new Error('离线时正文字体栈被改坏：' + o.font);
      if (o.rows < 400) throw new Error('离线时页面 JS 没正常渲染：怪物行 ' + o.rows);
      if (po.errors.length) throw new Error('离线时有 JS 报错：' + po.errors.join('; '));
      return '节流 FCP ' + fcp + ' ms（修前约 5000–6200 ms）；离线 FCP ' + o.fcp + ' ms、怪物 ' + o.rows + ' 行、字体栈保留';
    } finally { await po.close(); }
  });

  /* 收集清单：勾选写入本机，汇总更新，标签页直达，重置 */
  await test('收集清单：勾一个石板与一只幻兽 → 写入本机并更新汇总；#tab-esper 直达；重置', async () => {
    const p = await open('checklist.html', 1280, 900, false);
    try {
      await p.ev("document.querySelector('#slate-groups .cell input').click()");
      await p.ev("document.querySelector('#tab-esper .ck input').click()");
      await sleep(100);
      const state = await p.ev("(function () { var keys = Object.keys(localStorage); var k = keys.filter(function (x) { return /slate-1-1-1/.test(localStorage.getItem(x)); })[0]; var m = k ? JSON.parse(localStorage.getItem(k)) : {}; return { n: Object.keys(m).length, keys: Object.keys(m).sort(), done: document.querySelector('[data-sum-done]').textContent, pct: document.querySelector('[data-sum-pct]').textContent, slate: document.querySelector('[data-ck=\"slate\"]').textContent, esper: document.querySelector('[data-ck=\"esper\"]').textContent, ch1: document.querySelector('[data-slate-ch=\"1\"]').textContent, tabn: document.querySelector('[data-tabn=\"esper\"]').textContent }; })()");
      if (state.n !== 2) throw new Error('本机存储里应有 2 个勾选，实际 ' + state.n + '：' + state.keys.join(','));
      if (state.done !== '2' || state.esper !== '1' || state.slate !== '1' || state.ch1 !== '1 / 12') throw new Error('汇总没有更新：' + JSON.stringify(state));
      await p.ev("window.location.hash = '#tab-esper'");
      await sleep(200);
      const vis = await p.ev("!document.getElementById('tab-esper').hidden && document.getElementById('tab-slate').hidden");
      if (!vis) throw new Error('#tab-esper 没有切到幻兽面板');
      await p.ev("window.location.hash = '#esper-ramuh'");
      await sleep(300);
      const vis2 = await p.ev("!document.getElementById('tab-esper').hidden && !document.getElementById('tab-magicite').hidden === false");
      if (!vis2) throw new Error('#esper-ramuh 直达失败');
      /* 换设备视角：重新打开后勾选仍在 */
      await p.ev("window.confirm = function () { return true; }; document.getElementById('ck-reset').click()");
      await sleep(100);
      const after = await p.ev("document.querySelector('[data-sum-done]').textContent");
      if (after !== '0') throw new Error('重置后应回到 0，实际 ' + after);
      if (p.errors.length) throw new Error(p.errors.join('; '));
      return '存了 ' + state.keys.join(', ') + '，重置后回到 0';
    } finally { await p.close(); }
  });

  /* 石板碎片逐片位置（research/23）：99 条说明进清单与章节页卡；格子 title / 读屏文字带位置；390 宽不撑破 */
  await test('石板碎片逐片位置：清单 48 处 99 条说明（格子 title 带位置）+ 章节页卡逐片列出，390 宽单列不溢出', async () => {
    const p = await open('checklist.html', 1280, 900, false);
    try {
      const s = await p.ev("(function () { var li = document.querySelectorAll('#slate-groups .slate-place__notes li'); var empty = 0; li.forEach(function (x) { if (!x.textContent.trim()) empty++; }); var cells = document.querySelectorAll('#slate-groups .slate-place .cell'); var t = cells[0] ? (cells[0].getAttribute('title') || '') : ''; var sr = cells[0] ? (cells[0].querySelector('.sr-only') || {}).textContent || '' : ''; var bad = 0; cells.forEach(function (c) { if (!/第 \\d 个：/.test(c.getAttribute('title') || '')) bad++; }); var inRow = 0, side = 0, square = 0; li.forEach(function (n) { var c = n.querySelector('.cell'), tx = n.querySelector('.slate-place__txt'), th = n.querySelector('.slate-thumb'); if (!c || !tx || !th) return; inRow++; var cr = c.getBoundingClientRect(), tr = tx.getBoundingClientRect(), hr = th.getBoundingClientRect(); if (cr.width >= 40 && cr.height >= 40 && Math.abs(cr.width - cr.height) < 1) square++; if (hr.left >= tr.right - 1 && hr.width >= 168 && Math.abs(hr.width / hr.height - 16 / 9) < 0.02 && Math.abs(hr.top - cr.top) < 2) side++; }); var idx = document.querySelectorAll('#slate-groups .slate-place__idx').length; var fs = li[0] ? parseFloat(getComputedStyle(li[0].querySelector('.slate-place__txt')).fontSize) : 0; var cellFs = li[0] ? parseFloat(getComputedStyle(li[0].querySelector('.cell__n')).fontSize) : 0; return JSON.stringify({ li: li.length, places: document.querySelectorAll('#slate-groups .slate-place').length, cells: cells.length, empty: empty, badTitle: bad, t: /商业区下层/.test(t), sr: /商业区下层/.test(sr), inRow: inRow, side: side, square: square, idx: idx, fs: fs, cellFs: cellFs }); })()");
      const v = JSON.parse(s);
      if (v.li !== 99 || v.places !== 48 || v.cells !== 99) throw new Error('数量不对：' + s);
      if (v.empty || v.badTitle) throw new Error('位置说明缺失 / 格子标题没带说明：' + s);
      if (!v.t || !v.sr) throw new Error('格子 title / 读屏文字没有位置：' + s);
      /* 第十六轮：每片一行 = 编号格子 + 说明 + 右侧 16:9 缩略图；不再另加一层编号；说明 14px */
      if (v.inRow !== 99 || v.side !== 99 || v.square !== 99) throw new Error('1280 宽每片应为「格子 + 说明 + 右侧 ≥168px 的 16:9 缩略图」一行，格子 ≥40px：' + s);
      if (v.idx !== 0) throw new Error('不应再有单独的编号角标（格子就是编号）：' + s);
      if (v.fs < 14 || v.cellFs < 12) throw new Error('说明应 ≥14px、格子编号 ≥12px：' + s);
      await p.ev("document.querySelector('#slate-groups .cell input').click()");
      await sleep(120);
      const ck = await p.ev("document.querySelector('[data-slate-ch=\"1\"]').textContent");
      if (ck !== '1 / 12') throw new Error('勾选后进度没变：' + ck);
      await p.ev("window.confirm = function () { return true; }; document.getElementById('ck-reset').click()");
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    const p2 = await open('chapter-4.html', 1280, 900, false);
    try {
      const c = await p2.ev("(function () { var li = document.querySelectorAll('.col-card--slate .col-slate__notes li'); var places = document.querySelectorAll('.col-card--slate .col-slate__place').length; var first = li[0] ? li[0].textContent : ''; var side = 0; li.forEach(function (n) { var t = n.querySelector('.col-slate__txt').getBoundingClientRect(), b = n.querySelector('.slate-thumb').getBoundingClientRect(); if (b.left >= t.right - 1 && b.width >= 108 && b.width <= 140 && Math.abs(b.width / b.height - 16 / 9) < 0.02 && Math.abs(b.top - n.querySelector('.col-slate__n').getBoundingClientRect().top) < 4) side++; }); var idx = li[0] ? parseFloat(getComputedStyle(li[0].querySelector('.col-slate__n')).fontSize) : 0; var fs = li[0] ? parseFloat(getComputedStyle(li[0].querySelector('.col-slate__txt')).fontSize) : 0; var badges = document.querySelectorAll('.col-card--slate .col-slate__n').length; return JSON.stringify({ li: li.length, places: places, first: /竞技场/.test(first), side: side, idx: idx, fs: fs, badges: badges }); })()");
      const cv = JSON.parse(c);
      if (cv.li !== 16 || cv.places !== 11 || !cv.first) throw new Error('第 4 章石板卡不对：' + c);
      /* 第十六轮：单列，每片「编号 + 说明 + 右侧 108–140px 的 16:9 缩略图」一行；编号是元素（≥12px），不再是 10px 的计数器 */
      if (cv.side !== 16 || cv.badges !== 16) throw new Error('1280 宽每片应为「编号 + 说明 + 右侧缩略图」一行：' + c);
      if (cv.idx < 12 || cv.fs < 14) throw new Error('编号应 ≥12px、说明应 ≥14px：' + c);
      if (p2.errors.length) throw new Error(p2.errors.join('; '));
    } finally { await p2.close(); }
    const p3 = await open('chapter-4.html', 390, 844, true);
    try {
      const m = await p3.ev("(function () { var li = document.querySelectorAll('.col-card--slate .col-slate__notes li'); var places = Array.from(document.querySelectorAll('.col-card--slate .col-slate__place')).map(function (n) { return Math.round(n.getBoundingClientRect().left); }); var single = places.every(function (x) { return x === places[0]; }); var stacked = 0; li.forEach(function (n) { var t = n.querySelector('.col-slate__txt').getBoundingClientRect(), b = n.querySelector('.slate-thumb').getBoundingClientRect(); if (b.top >= t.bottom - 1 && b.width >= 108 && b.width <= 160 && t.width >= 200) stacked++; }); var fs = parseFloat(getComputedStyle(li[0].querySelector('.col-slate__txt')).fontSize); return JSON.stringify({ li: li.length, sw: document.documentElement.scrollWidth, single: single, stacked: stacked, fs: fs }); })()");
      const mv = JSON.parse(m);
      if (mv.li !== 16 || mv.sw > 390) throw new Error('390 宽章节页石板卡异常：' + m);
      if (!mv.single) throw new Error('390 宽应单列（各地点左缘对齐）：' + m);
      if (mv.stacked !== 16) throw new Error('390 宽缩略图应落到说明下方、说明不被挤窄（≥200px）：' + m);
      if (mv.fs < 14) throw new Error('390 宽说明应 ≥14px：' + m);
      if (p3.errors.length) throw new Error(p3.errors.join('; '));
      return '清单 48 处 99 条（每片 = 格子 + 说明 + 右侧 16:9 缩略图一行，title/读屏同步）；第 4 章卡 16 条单列；390 宽单列、缩略图落说明下方、scrollWidth ' + mv.sw + '；勾选仍正常';
    } finally { await p3.close(); }
  });

  /* 第十四轮：石板定位图（懒加载 / 点开 dialog 放大）、魔石逐条走法、雷达 13 处隐藏宝藏 */
  await test('石板定位图：清单 99 张 + 章节页 12 张缩略图（loading=lazy、320 变体）；点开 dialog 先 640 再换原图；魔石 39 条走法；雷达 13 行', async () => {
    const p = await open('checklist.html', 1280, 900, false);
    try {
      await p.ev("(function(){ var t=document.querySelector('[role=tab][data-tab=slate]'); if (t) t.click(); })()");
      await sleep(300);
      const s = await p.ev("(function(){ var th=Array.from(document.querySelectorAll('#slate-groups .slate-thumb')); var imgs=th.map(function(b){return b.querySelector('img');}).filter(Boolean); var loaded=imgs.filter(function(i){return i.complete&&i.naturalWidth>0;}).length; var lazy=imgs.filter(function(i){return i.getAttribute('loading')==='lazy';}).length; var small=imgs.filter(function(i){return /-320x180\\./.test(i.getAttribute('src')||'');}).length; return JSON.stringify({th:th.length, imgs:imgs.length, loaded:loaded, lazy:lazy, small:small}); })()");
      const v = JSON.parse(s);
      if (v.th !== 99 || v.imgs !== 99) throw new Error('缩略图数量不对：' + s);
      if (v.lazy !== 99 || v.small !== 99) throw new Error('应全部 lazy + 320 变体：' + s);
      if (v.loaded >= 99) throw new Error('首屏不应把 99 张缩略图全部加载：' + s);
      const d = await p.ev("(function(){ document.querySelector('#slate-groups .slate-thumb').click(); var dl=document.getElementById('shot-lb'); var im=dl.querySelector('.shot-lb__img'); var initial=im.getAttribute('src'); return new Promise(function(res){ var t0=Date.now(); function ok(){ return dl.getAttribute('data-hires')==='1' && im.complete && im.naturalWidth>0; } function done(){ res(JSON.stringify({open:dl.open, initial:initial, w:im.naturalWidth, src:im.getAttribute('src'), cap:dl.querySelector('.shot-lb__cap').textContent, srcTxt:dl.querySelector('.shot-lb__src').textContent})); } if(ok()) return done(); var t=setInterval(function(){ if(ok()||Date.now()-t0>5000){ clearInterval(t); done(); } },50); }); })()");
      const dv = JSON.parse(d);
      if (!dv.open) throw new Error('点缩略图没打开放大 dialog：' + d);
      if (!/-640x360\./.test(dv.initial || '')) throw new Error('打开时首图不是 640 变体：' + d);
      if (!/images\/external\/game8\/slate-1-1-1\.webp/.test(dv.src) || dv.w < 1000) throw new Error('放大图没有换成原图：' + d);
      if (!/石板碎片/.test(dv.cap) || !/game8\.jp（日文界面）/.test(dv.srcTxt)) throw new Error('图注 / 来源不对：' + d);
      await p.ev("document.querySelector('#shot-lb .shot-lb__x').click()");
      await sleep(150);
      const closed = await p.ev("!document.getElementById('shot-lb').open");
      if (!closed) throw new Error('关闭按钮没有关掉 dialog');
      await p.ev("document.querySelector('[role=tab][data-tab=magicite]').click()");
      await sleep(200);
      const m = await p.ev("(function(){ var notes=Array.from(document.querySelectorAll('#tab-magicite .mag-item__note')); var all=notes.map(function(x){return x.textContent;}).join(' '); return JSON.stringify({n: notes.length, it: document.querySelectorAll('#tab-magicite .mag-item').length, hasOld: /忘却之宫/.test(all), hasDragon: /巨龙/.test(all), hasRadar: /雷达/.test(all)}); })()");
      const mv = JSON.parse(m);
      if (mv.n !== 39 || mv.it !== 39 || !mv.hasOld || !mv.hasDragon) throw new Error('魔石走法不对：' + m);
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    const p2 = await open('chapter-1.html', 1280, 900, false);
    try {
      const c = await p2.ev("JSON.stringify({th: document.querySelectorAll('.col-card--slate .slate-thumb').length, lazy: document.querySelectorAll('.col-card--slate .slate-thumb img[loading=lazy]').length, loaded: Array.from(document.querySelectorAll('.col-card--slate .slate-thumb img')).filter(function(i){return i.complete&&i.naturalWidth>0;}).length})");
      const cv = JSON.parse(c);
      if (cv.th !== 12 || cv.lazy !== 12) throw new Error('章节页缩略图不对：' + c);
      if (p2.errors.length) throw new Error(p2.errors.join('; '));
    } finally { await p2.close(); }
    const p3 = await open('endgame.html', 1280, 900, false);
    try {
      const r = await p3.ev("(function(){ var tr=document.querySelectorAll('#radar-table tbody tr'); var last=tr[tr.length-1]; return JSON.stringify({n:tr.length, first:tr[0]?tr[0].textContent:'', last:last?last.textContent:''}); })()");
      const rv = JSON.parse(r);
      if (rv.n !== 13) throw new Error('雷达表行数：' + r);
      if (!/坚钢石/.test(rv.first) || !/精通坠饰/.test(rv.last) || !/魔导天线/.test(rv.first) || !/高输出发电机/.test(rv.last)) throw new Error('雷达表内容不对：' + r);
      if (p3.errors.length) throw new Error(p3.errors.join('; '));
      return '清单 99 张 lazy（首屏只加载可见几张）+ dialog 先 640 再原图 1920 与来源；章节页 12 张；魔石 39 条走法；雷达 13 行';
    } finally { await p3.close(); }
  });

  /* 第十五轮：定位图弹层缩放（按钮 / 滚轮 / 双击 / 双指 / 拖动 clamp / 键盘 / Esc 重置 / 遮罩 / 390） */
  await test('定位图弹层缩放：原图 1920 加载、＋/－/还原、滚轮、双击切 1×↔2×、双指捏合、拖动 clamp、键盘 +/−/0、Esc 重置、遮罩关闭、390 不溢出', async () => {
    const p = await open('checklist.html', 1280, 900, false);
    try {
      await p.ev("(function(){ var t=document.querySelector('[role=tab][data-tab=slate]'); if (t) t.click(); var d=document.querySelector('.slate-ch[data-ch=\"1\"]'); if (d) d.open=true; document.querySelector('#slate-groups .slate-thumb').click(); return 1; })()");
      const hiOk = await p.ev("new Promise(function(res){ var t0=Date.now(); var dl=document.getElementById('shot-lb'); function ok(){ var im=dl.querySelector('.shot-lb__img'); return dl.open && dl.getAttribute('data-hires')==='1' && im.complete && im.naturalWidth>0; } if(ok()) return res(1); var t=setInterval(function(){ if(ok()||Date.now()-t0>5000){ clearInterval(t); res(ok()?1:0); } },50); })");
      if (!hiOk) throw new Error('弹层原图没有加载（data-hires）');
      const st1 = JSON.parse(await p.ev("(function(){var dl=document.getElementById('shot-lb'); var im=dl.querySelector('.shot-lb__img'); return JSON.stringify({open:dl.open, scale:dl.getAttribute('data-scale'), pct:dl.querySelector('.shot-lb__pct').textContent, w:im.naturalWidth, h:im.naturalHeight, src:im.getAttribute('src'), ov:getComputedStyle(document.documentElement).overflow, outDis:dl.querySelector('[data-zoom=\"out\"]').disabled, resetDis:dl.querySelector('[data-zoom=\"reset\"]').disabled, cap:dl.querySelector('.shot-lb__cap').textContent, note:dl.querySelector('.shot-lb__note').textContent, meta:dl.querySelector('.shot-lb__src').textContent});})()"));
      if (!/images\/external\/game8\/slate-1-1-1\.webp/.test(st1.src)) throw new Error('原图路径不对：' + st1.src);
      if (st1.w < 1000 || st1.h < 500) throw new Error('原图尺寸不对：' + st1.w + 'x' + st1.h);
      if (st1.scale !== '1.00' || st1.pct !== '100%') throw new Error('初始缩放不对：' + JSON.stringify(st1));
      if (!st1.outDis || !st1.resetDis) throw new Error('fit 时 − / 还原应禁用');
      if (st1.ov !== 'hidden') throw new Error('打开时背景未锁滚动：' + st1.ov);
      if (!/石板碎片/.test(st1.cap) || !/商业区/.test(st1.note) || !/game8\.jp（日文界面）/.test(st1.meta)) throw new Error('图注 / 走法 / 来源缺失');
      await p.ev("document.querySelector('.shot-lb__zoom[data-zoom=\"in\"]').click(); document.querySelector('.shot-lb__zoom[data-zoom=\"in\"]').click(); 1");
      let st = JSON.parse(await p.ev("(function(){var dl=document.getElementById('shot-lb'); return JSON.stringify({s:dl.getAttribute('data-scale'), pct:dl.querySelector('.shot-lb__pct').textContent, pan:dl.getAttribute('data-pan')});})()"));
      if (st.s !== '2.00' || st.pct !== '200%') throw new Error('＋ 按钮没有到 200%：' + JSON.stringify(st));
      const dragRes = JSON.parse(await p.ev("(function(){ var st=document.querySelector('.shot-lb__stage'); var r=st.getBoundingClientRect(); var x=r.left+r.width/2, y=r.top+r.height/2; function pe(t,px,py){ return new PointerEvent(t,{bubbles:true,pointerId:1,pointerType:'mouse',button:0,clientX:px,clientY:py}); } st.dispatchEvent(pe('pointerdown',x,y)); st.dispatchEvent(pe('pointermove',x-99999,y-99999)); st.dispatchEvent(pe('pointerup',x-99999,y-99999)); var dl=document.getElementById('shot-lb'); var p1=dl.getAttribute('data-pan').split(',').map(Number); st.dispatchEvent(pe('pointerdown',x,y)); st.dispatchEvent(pe('pointermove',x+99999,y+99999)); st.dispatchEvent(pe('pointerup',x+99999,y+99999)); var p2=dl.getAttribute('data-pan').split(',').map(Number); return JSON.stringify({w:st.clientWidth, h:st.clientHeight, p1:p1, p2:p2, open:dl.open}); })()"));
      if (!dragRes.open) throw new Error('拖动后弹层意外关闭');
      if (dragRes.p1[0] !== -dragRes.w || dragRes.p1[1] !== -dragRes.h) throw new Error('拖到左上界未 clamp：' + JSON.stringify(dragRes));
      if (dragRes.p2[0] !== 0 || dragRes.p2[1] !== 0) throw new Error('拖到右下界未 clamp：' + JSON.stringify(dragRes));
      await p.ev("document.querySelector('.shot-lb__zoom[data-zoom=\"reset\"]').click(); 1");
      st = JSON.parse(await p.ev("(function(){var dl=document.getElementById('shot-lb'); return JSON.stringify({s:dl.getAttribute('data-scale'), pan:dl.getAttribute('data-pan')});})()"));
      if (st.s !== '1.00' || st.pan !== '0,0') throw new Error('还原按钮无效：' + JSON.stringify(st));
      const rc = JSON.parse(await p.ev("(function(){var r=document.querySelector('.shot-lb__stage').getBoundingClientRect(); return JSON.stringify({x:Math.round(r.left+r.width/2), y:Math.round(r.top+r.height/2)});})()"));
      await p.cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: rc.x, y: rc.y, deltaX: 0, deltaY: -240 });
      await sleep(150);
      st = JSON.parse(await p.ev("(function(){var dl=document.getElementById('shot-lb'); return JSON.stringify({s:dl.getAttribute('data-scale'), pct:dl.querySelector('.shot-lb__pct').textContent});})()"));
      if (!(parseFloat(st.s) > 1.3)) throw new Error('滚轮放大无效：' + JSON.stringify(st));
      await p.ev("(function(){var st=document.querySelector('.shot-lb__stage'); var r=st.getBoundingClientRect(); st.dispatchEvent(new MouseEvent('dblclick',{bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2})); return 1;})()");
      let sc = await p.ev("document.getElementById('shot-lb').getAttribute('data-scale')");
      if (sc !== '1.00') throw new Error('双击未恢复适应 1×：' + sc);
      await p.ev("(function(){var st=document.querySelector('.shot-lb__stage'); var r=st.getBoundingClientRect(); st.dispatchEvent(new MouseEvent('dblclick',{bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2})); return 1;})()");
      sc = await p.ev("document.getElementById('shot-lb').getAttribute('data-scale')");
      if (sc !== '2.00') throw new Error('双击未放大到 2×：' + sc);
      await p.ev("(function(){var st=document.querySelector('.shot-lb__stage'); var r=st.getBoundingClientRect(); var cx=r.left+r.width/2, cy=r.top+r.height/2; function pe(t,id,x,y){ return new PointerEvent(t,{bubbles:true,pointerId:id,pointerType:'touch',clientX:x,clientY:y}); } st.dispatchEvent(pe('pointerdown',11,cx-40,cy)); st.dispatchEvent(pe('pointerdown',12,cx+40,cy)); st.dispatchEvent(pe('pointermove',11,cx-200,cy)); st.dispatchEvent(pe('pointermove',12,cx+200,cy)); st.dispatchEvent(pe('pointerup',11,cx-200,cy)); st.dispatchEvent(pe('pointerup',12,cx+200,cy)); return 1;})()");
      sc = await p.ev("document.getElementById('shot-lb').getAttribute('data-scale')");
      if (!(parseFloat(sc) > 2.1) || parseFloat(sc) > 4.0001) throw new Error('双指捏合缩放不对：' + sc);
      await p.ev("(function(){var dl=document.getElementById('shot-lb'); dl.dispatchEvent(new KeyboardEvent('keydown',{key:'0',bubbles:true})); dl.dispatchEvent(new KeyboardEvent('keydown',{key:'+',bubbles:true})); dl.dispatchEvent(new KeyboardEvent('keydown',{key:'+',bubbles:true})); return 1;})()");
      sc = await p.ev("document.getElementById('shot-lb').getAttribute('data-scale')");
      if (sc !== '2.00') throw new Error('键盘 + 放大不对：' + sc);
      await p.ev("document.getElementById('shot-lb').dispatchEvent(new KeyboardEvent('keydown',{key:'-',bubbles:true}))");
      sc = await p.ev("document.getElementById('shot-lb').getAttribute('data-scale')");
      if (sc !== '1.50') throw new Error('键盘 - 缩小不对：' + sc);
      await p.cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
      await p.cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
      await sleep(200);
      const closed = JSON.parse(await p.ev("(function(){var dl=document.getElementById('shot-lb'); return JSON.stringify({open:dl.open, s:dl.getAttribute('data-scale'), ov:getComputedStyle(document.documentElement).overflow});})()"));
      if (closed.open) throw new Error('Esc 未关闭弹层');
      if (closed.s !== '1.00' || closed.ov === 'hidden') throw new Error('关闭后未重置 / 背景锁未解除：' + JSON.stringify(closed));
      await p.ev("document.querySelector('#slate-groups .slate-thumb').click(); 1");
      await sleep(200);
      st = JSON.parse(await p.ev("(function(){var dl=document.getElementById('shot-lb'); return JSON.stringify({open:dl.open, s:dl.getAttribute('data-scale'), pan:dl.getAttribute('data-pan')});})()"));
      if (!st.open || st.s !== '1.00' || st.pan !== '0,0') throw new Error('重新打开未重置适应大小：' + JSON.stringify(st));
      await p.ev("document.querySelector('.shot-lb__zoom[data-zoom=\"in\"]').click(); (function(){var st=document.querySelector('.shot-lb__stage'); var r=st.getBoundingClientRect(); var x=r.left+r.width/2, y=r.top+r.height/2; function pe(t,px,py){ return new PointerEvent(t,{bubbles:true,pointerId:2,pointerType:'mouse',button:0,clientX:px,clientY:py}); } st.dispatchEvent(pe('pointerdown',x,y)); st.dispatchEvent(pe('pointermove',x-80,y-40)); st.dispatchEvent(pe('pointerup',x-80,y-40)); })(); 1");
      if (!(await p.ev("document.getElementById('shot-lb').open"))) throw new Error('拖动把弹层误关了');
      await p.ev("document.getElementById('shot-lb').dispatchEvent(new MouseEvent('click',{bubbles:true})); 1");
      await sleep(150);
      if (await p.ev("document.getElementById('shot-lb').open")) throw new Error('点遮罩未关闭');
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    const pm = await open('checklist.html', 390, 844, true);
    try {
      await pm.ev("(function(){ var t=document.querySelector('[role=tab][data-tab=slate]'); if (t) t.click(); var d=document.querySelector('.slate-ch[data-ch=\"1\"]'); if (d) d.open=true; document.querySelector('#slate-groups .slate-thumb').click(); return 1; })()");
      await sleep(600);
      const m = JSON.parse(await pm.ev("(function(){var dl=document.getElementById('shot-lb'); var r=dl.getBoundingClientRect(); var st=dl.querySelector('.shot-lb__stage').getBoundingClientRect(); var inB=dl.querySelector('.shot-lb__zoom[data-zoom=\"in\"]').getBoundingClientRect(); return JSON.stringify({open:dl.open, sw:document.documentElement.scrollWidth, l:Math.round(r.left), r:Math.round(r.right), w:Math.round(r.width), s:Math.round(st.width), btnR:Math.round(inB.right), out:dl.querySelector('.shot-lb__zoom[data-zoom=\"out\"]').getBoundingClientRect().left>=0});})()"));
      if (!m.open) throw new Error('390 未打开弹层');
      if (m.sw > 390 || m.l < 0 || m.r > 390 || m.btnR > 390) throw new Error('390 弹层横向溢出：' + JSON.stringify(m));
      if (!m.out) throw new Error('390 缩放按钮不可见：' + JSON.stringify(m));
      if (pm.errors.length) throw new Error(pm.errors.join('; '));
      return '原图 1920×1080 加载（先 640）；按钮 / 滚轮 / 双击 / 双指 / 拖动 clamp / 键盘 / Esc 重置 / 遮罩关闭；390 弹层 ' + m.w + 'px 不溢出';
    } finally { await pm.close(); }
  });

  /* 第十六轮：定位图弹层可用性（按钮尺寸 / 提示按输入方式 / 焦点回到缩略图 / 原图链接 / 还原禁用态 / 矮视口工具栏常驻 / 390 清单行） */
  await test('定位图弹层可用性：桌面按钮 ≥40px、鼠标提示、原图链接、还原 100% 禁用且放大后可用、关闭后焦点回到缩略图；1280×520 工具栏与说明都在视口内、图居中；390：按钮 ≥44px、触屏提示、弹层不超出视口、清单格子 ≥44px、缩略图落在说明下方；魔石走法对齐与层级；雷达表 390 容器横滚 + 提示', async () => {
    const openThumb = "(function(){ var t=document.querySelector('[role=tab][data-tab=slate]'); if (t) t.click(); var th=document.querySelector('#slate-groups .slate-thumb'); th.focus(); th.click(); return 1; })()";
    const p = await open('checklist.html', 1280, 900, false);
    try {
      await p.ev(openThumb);
      await sleep(500);
      const d = JSON.parse(await p.ev("(function(){ var dl=document.getElementById('shot-lb'); function box(s){ var n=dl.querySelector(s); if(!n) return null; var r=n.getBoundingClientRect(); return [Math.round(r.width),Math.round(r.height)]; } var hints={m:getComputedStyle(dl.querySelector('.shot-lb__hint-m')).display, t:getComputedStyle(dl.querySelector('.shot-lb__hint-t')).display}; var mq=window.matchMedia('(pointer: coarse), (hover: none)').matches; var orig=dl.querySelector('[data-zoom=\"orig\"]'); var pct=dl.querySelector('.shot-lb__pct'); return JSON.stringify({ mq:mq, open:dl.open, out:box('[data-zoom=\"out\"]'), in:box('[data-zoom=\"in\"]'), reset:box('[data-zoom=\"reset\"]'), x:box('.shot-lb__x'), hints:hints, origHref:orig.getAttribute('href'), origTarget:orig.getAttribute('target'), resetDis:dl.querySelector('[data-zoom=\"reset\"]').disabled, labels:Array.from(dl.querySelectorAll('button, a[aria-label]')).map(function(b){return b.getAttribute('aria-label')}).join('|'), focus:document.activeElement.className, pctFs:parseFloat(getComputedStyle(pct).fontSize), pctFw:getComputedStyle(pct).fontWeight, pctTxt:pct.textContent }); })()"));
      if (!d.open) throw new Error('没打开');
      if ([d.out, d.in, d.reset, d.x].some(b => !b || b[0] < 40 || b[1] < 40)) throw new Error('桌面按钮应 ≥40px：' + JSON.stringify(d));
      /* 该显示哪条提示由页面的媒体查询决定：有鼠标的机器显示鼠标提示；(pointer: coarse) / (hover: none) 的机器（触屏，或 CI 的无头 Linux）显示触屏提示 */
      if (d.mq ? (d.hints.t === 'none' || d.hints.m !== 'none') : (d.hints.m === 'none' || d.hints.t !== 'none')) throw new Error((d.mq ? '本机媒体查询判为触屏 / 无悬停（pointer: coarse 或 hover: none），应显示触屏提示、隐藏鼠标提示' : '桌面应显示鼠标提示、隐藏触屏提示') + '：' + JSON.stringify(d.hints) + ' mq=' + d.mq);
      if (!/images\/external\/game8\/slate-1-1-1\.webp/.test(d.origHref || '') || d.origTarget !== '_blank') throw new Error('原图链接不对：' + d.origHref + ' ' + d.origTarget);
      if (!d.resetDis) throw new Error('100% 时还原应禁用');
      ['缩小', '放大', '还原缩放', '关闭', '查看原图'].forEach(l => { if (d.labels.indexOf(l) < 0) throw new Error('按钮 aria-label 缺「' + l + '」：' + d.labels); });
      if (d.pctFs < 12 || d.pctTxt !== '100%') throw new Error('百分比字号 / 文案不对：' + d.pctFs + ' ' + d.pctTxt);
      if (!/shot-lb__stage/.test(d.focus)) throw new Error('打开后焦点应在舞台（键盘可缩放）：' + d.focus);
      await p.ev("document.querySelector('#shot-lb [data-zoom=\"in\"]').click(); 1");
      const rdv = JSON.parse(await p.ev("(function(){ var dl=document.getElementById('shot-lb'); return JSON.stringify({s:dl.getAttribute('data-scale'), resetDis:dl.querySelector('[data-zoom=\"reset\"]').disabled, outDis:dl.querySelector('[data-zoom=\"out\"]').disabled}); })()"));
      if (rdv.s !== '1.50' || rdv.resetDis || rdv.outDis) throw new Error('放大后还原 / 缩小应可用：' + JSON.stringify(rdv));
      await p.ev("document.querySelector('#shot-lb .shot-lb__x').click(); 1");
      await sleep(150);
      const fkv = JSON.parse(await p.ev("(function(){ var a=document.activeElement; return JSON.stringify({open:document.getElementById('shot-lb').open, isThumb:!!a && !!a.classList && a.classList.contains('slate-thumb'), slot:a && a.getAttribute ? a.getAttribute('data-slot') : null}); })()"));
      if (fkv.open || !fkv.isThumb || fkv.slot !== 'slate-shot-1-1-1') throw new Error('关闭后焦点应回到点开的缩略图：' + JSON.stringify(fkv));
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    /* 矮视口：弹层不超出视口；工具栏在上、说明完整可见、弹层不滚动；舞台让出高度后图居中留边 */
    const ps = await open('checklist.html', 1280, 520, false);
    try {
      await ps.ev(openThumb);
      await sleep(500);
      const s = JSON.parse(await ps.ev("(function(){ var dl=document.getElementById('shot-lb'); var r=dl.getBoundingClientRect(), bar=dl.querySelector('.shot-lb__bar').getBoundingClientRect(), hint=dl.querySelector('.shot-lb__hint').getBoundingClientRect(), st=dl.querySelector('.shot-lb__stage').getBoundingClientRect(), im=dl.querySelector('.shot-lb__img').getBoundingClientRect(); return JSON.stringify({top:Math.round(r.top),bottom:Math.round(r.bottom),barTop:Math.round(bar.top),barBottom:Math.round(bar.bottom),hintBottom:Math.round(hint.bottom),stage:[Math.round(st.width),Math.round(st.height)],img:[Math.round(im.width),Math.round(im.height)],dlgScroll:dl.scrollHeight>dl.clientHeight+1}); })()"));
      if (s.top < 0 || s.bottom > 520) throw new Error('矮视口弹层超出视口：' + JSON.stringify(s));
      if (s.barTop - s.top > 16 || s.hintBottom > s.bottom + 1 || s.dlgScroll) throw new Error('矮视口应工具栏在上、说明完整可见、弹层不滚动：' + JSON.stringify(s));
      if (s.stage[0] !== 730 || s.stage[1] >= 380 || s.stage[1] < 200) throw new Error('矮视口舞台应宽不变、高度让到 200–380px：' + JSON.stringify(s));
      /* 留边状态下放大拖到四边：图的边正好贴到舞台边——既不越过图边露出空白，也不把图拖出舞台 */
      const cl = JSON.parse(await ps.ev("(function(){ var dl=document.getElementById('shot-lb'); dl.querySelector('[data-zoom=\"in\"]').click(); dl.querySelector('[data-zoom=\"in\"]').click(); var st=dl.querySelector('.shot-lb__stage'), r=st.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2; function pe(t,px,py){ return new PointerEvent(t,{bubbles:true,pointerId:3,pointerType:'mouse',button:0,clientX:px,clientY:py}); } st.dispatchEvent(pe('pointerdown',x,y)); st.dispatchEvent(pe('pointermove',x-99999,y-99999)); st.dispatchEvent(pe('pointerup',x-99999,y-99999)); var p1=dl.getAttribute('data-pan').split(',').map(Number); st.dispatchEvent(pe('pointerdown',x,y)); st.dispatchEvent(pe('pointermove',x+99999,y+99999)); st.dispatchEvent(pe('pointerup',x+99999,y+99999)); var p2=dl.getAttribute('data-pan').split(',').map(Number); return JSON.stringify({w:r.width-2,h:r.height-2,p1:p1,p2:p2}); })()"));
      /* 图在舞台里的位置：fw × fh 居中（ox, oy），平移 p、缩放 sc 后 = p + sc·(ox, oy)，尺寸 sc·(fw, fh) */
      const pic = (p, sc, sw, sh) => { const fw = Math.min(sw, sh * 16 / 9), fh = fw * 9 / 16, ox = (sw - fw) / 2, oy = (sh - fh) / 2; return { l: p[0] + sc * ox, t: p[1] + sc * oy, r: p[0] + sc * ox + sc * fw, b: p[1] + sc * oy + sc * fh }; };
      const q1 = pic(cl.p1, 2, cl.w, cl.h), q2 = pic(cl.p2, 2, cl.w, cl.h);
      if (Math.abs(q1.r - cl.w) > 1 || Math.abs(q1.b - cl.h) > 1 || q1.l > 1 || q1.t > 1) throw new Error('拖到左上：图的上 / 左边不该越过舞台，右 / 下边该正好贴到舞台边：' + JSON.stringify({ cl, q1 }));
      if (Math.abs(q2.l) > 1 || Math.abs(q2.t) > 1 || q2.r < cl.w - 1 || q2.b < cl.h - 1) throw new Error('拖到右下：图的左 / 上边该正好贴到舞台边：' + JSON.stringify({ cl, q2 }));
      if (ps.errors.length) throw new Error(ps.errors.join('; '));
    } finally { await ps.close(); }
    /* 390：按钮 ≥44px、触屏提示、弹层不超出视口；清单每片：格子 ≥44px、缩略图落在说明下方且说明不被挤窄 */
    const pm = await open('checklist.html', 390, 844, true);
    try {
      await pm.ev("(function(){ var t=document.querySelector('[role=tab][data-tab=slate]'); if (t) t.click(); var li=Array.from(document.querySelectorAll('#slate-groups .slate-place__notes li')); var ok=0, big=0; li.forEach(function(n){ var c=n.querySelector('.cell').getBoundingClientRect(), tx=n.querySelector('.slate-place__txt').getBoundingClientRect(), th=n.querySelector('.slate-thumb').getBoundingClientRect(); if (c.width>=44 && c.height>=44) big++; if (th.top>=tx.bottom-1 && th.width>=200 && tx.width>=200 && Math.abs(th.width/th.height-16/9)<0.02) ok++; }); window.__m390 = JSON.stringify({li: li.length, ok: ok, big: big}); document.querySelector('#slate-groups .slate-thumb').click(); return 1; })()");
      await sleep(500);
      const m3 = JSON.parse(await pm.ev("(function(){ var dl=document.getElementById('shot-lb'); var r=dl.getBoundingClientRect(); function box(s){ var n=dl.querySelector(s); var b=n.getBoundingClientRect(); return [Math.round(b.width),Math.round(b.height)]; } var hints={m:getComputedStyle(dl.querySelector('.shot-lb__hint-m')).display, t:getComputedStyle(dl.querySelector('.shot-lb__hint-t')).display}; var mq=window.matchMedia('(pointer: coarse), (hover: none)').matches; var rows=JSON.parse(window.__m390); return JSON.stringify({open:dl.open, l:Math.round(r.left), rt:Math.round(r.right), top:Math.round(r.top), bottom:Math.round(r.bottom), out:box('[data-zoom=\"out\"]'), in:box('[data-zoom=\"in\"]'), reset:box('[data-zoom=\"reset\"]'), x:box('.shot-lb__x'), hints:hints, sw:document.documentElement.scrollWidth, rows:rows}); })()"));
      if (!m3.open) throw new Error('390 未打开弹层');
      if (m3.sw > 390 || m3.l < 0 || m3.rt > 390 || m3.top < 0 || m3.bottom > 844) throw new Error('390 弹层超出视口：' + JSON.stringify(m3));
      if ([m3.out, m3.in, m3.reset, m3.x].some(b => b[0] < 44 || b[1] < 44)) throw new Error('390 按钮应 ≥44px：' + JSON.stringify(m3));
      if (m3.hints.t === 'none' || m3.hints.m !== 'none') throw new Error('390 应显示触屏提示：' + JSON.stringify(m3.hints) + ' mq=' + m3.mq);
      if (m3.rows.li !== 99 || m3.rows.ok !== 99 || m3.rows.big !== 99) throw new Error('390 清单每片应为「格子 ≥44px + 说明（≥200px 宽）+ 下方整宽 16:9 缩略图」：' + JSON.stringify(m3.rows));
      if (pm.errors.length) throw new Error(pm.errors.join('; '));
      return '桌面按钮 40px、焦点回缩略图、原图链接、还原禁用态；1280×520 不超出视口且图居中、拖动仍 clamp；390 按钮 44px、触屏提示、弹层 ' + (m3.rt - m3.l) + 'px、99 片格子 44px + 缩略图落说明下方';
    } finally { await pm.close(); }
    /* 魔石走法：标签列定宽（来源行左缘对齐）、走法 14px 且与来源行不同色；雷达表：390 在容器里横滚、有滑动提示、序号列居中 */
    const pg = await open('checklist.html', 1280, 900, false);
    try {
      await pg.ev("document.querySelector('[role=tab][data-tab=magicite]').click(); 1");
      await sleep(200);
      const g = JSON.parse(await pg.ev("(function(){ var items=Array.from(document.querySelectorAll('#tab-magicite .mag-item')); var lefts=items.map(function(x){return Math.round(x.querySelector('.mag-item__text').getBoundingClientRect().left)}); var n=document.querySelector('#tab-magicite .mag-item__note'); var cs=getComputedStyle(n); var gap=n.getBoundingClientRect().top-n.previousElementSibling.getBoundingClientRect().bottom; return JSON.stringify({n:items.length, aligned:lefts.every(function(x){return x===lefts[0]}), fs:parseFloat(cs.fontSize), color:cs.color, txtColor:getComputedStyle(document.querySelector('#tab-magicite .mag-item__text')).color, style:cs.fontStyle, lh:cs.lineHeight, gap:Math.round(gap*10)/10}); })()"));
      if (g.n !== 39 || !g.aligned) throw new Error('魔石来源行左缘应全部对齐：' + JSON.stringify(g));
      if (g.fs < 13 || g.color === g.txtColor || g.style !== 'normal' || g.gap < 3 || g.gap > 8) throw new Error('走法应为 ≥13px、与来源行不同色、不斜体、留 3–8px：' + JSON.stringify(g));
      if (pg.errors.length) throw new Error(pg.errors.join('; '));
    } finally { await pg.close(); }
    const pr = await open('endgame.html', 390, 844, true);
    try {
      const r = JSON.parse(await pr.ev("(function(){ var wrap=document.querySelector('#radar .table-wrap'), hint=document.querySelector('#radar .table-hint'); var th=document.querySelector('#radar thead th'); var rows=document.querySelectorAll('#radar-table tbody tr').length; var sec=document.getElementById('radar').getBoundingClientRect(); return JSON.stringify({rows:rows, sw:document.documentElement.scrollWidth, wrapScroll:wrap.scrollWidth>wrap.clientWidth+1, hintShown:!!hint && getComputedStyle(hint).display!=='none', hintTxt:hint?hint.textContent:'', thAlign:getComputedStyle(th).textAlign, thFs:parseFloat(getComputedStyle(th).fontSize), tdFs:parseFloat(getComputedStyle(document.querySelector('#radar-table tbody td:nth-child(3)')).fontSize)}); })()"));
      if (r.rows !== 13 || r.sw > 390) throw new Error('雷达表 390：' + JSON.stringify(r));
      if (!r.wrapScroll || !r.hintShown || !/左右滑动/.test(r.hintTxt)) throw new Error('390 雷达表应在容器里横滚并显示滑动提示：' + JSON.stringify(r));
      if (r.thAlign !== 'center' || r.thFs < 12 || r.tdFs < 14) throw new Error('雷达表序号列应居中、表头 ≥12px、单元格 ≥14px：' + JSON.stringify(r));
      if (pr.errors.length) throw new Error(pr.errors.join('; '));
      return '；魔石 39 条走法左缘对齐、14px 次级色；雷达 390 容器横滚 + 提示';
    } finally { await pr.close(); }
  });

  /* 收尾：收集清单 / 通关 / 章节页的可见文案不带维护者出处（research/NN，2026-12-31 起也不带来源名 wiki / game8 / g8 / IndieTome / 游民 / 巴哈…）：
     石板提示与魔石规则是玩家话；来源名只允许出现在署名处（缩略图与截图的「截图：××」、页脚资料来源、石板提示里那句「三家交叉核对」） */
  await test('可见文案不带 research/NN 与来源名：收集清单（全部页签）+ 通关 + 八张章节页的正文、title / aria-label / alt 里都没有 research/数字，也没有 wiki / game8 / g8 / IndieTome / 游民 / 巴哈 等来源名（署名处除外）；石板提示与魔石补录规则是玩家话', async () => {
    const SCAN = "(function(){ document.querySelectorAll('details').forEach(function (d) { d.open = true; }); document.querySelectorAll('[role=tabpanel]').forEach(function (n) { n.hidden = false; }); var re = /research\\/\\d+/, src = /wiki|game8|\\bg8\\b|indietome|游民|巴哈姆特哈啦|fextralife|gamersky|juyev|questnotes|vaagame|原站|原表/i; var allow = '#slate-notes li:last-child', skip = 'script,style,noscript,#search-index,.footer,.ph__credit,.col-slate__src,#shot-lb,.shot__src,.m-fig__cap'; function clean(s) { return String(s).replace(/定位截图[：:][^。]*。?/g, '').replace(/[（(]?截图[：:]\\s*game8\\.jp[^）)]*[）)]?/g, ''); } var hits = []; var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { var el = n.parentElement; if (!el || el.closest(skip + ',' + allow)) continue; var v = clean(n.nodeValue), m = v.search(re) >= 0 ? v.search(re) : v.search(src); if (m < 0) continue; hits.push((el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\\s+/)[0] : '')) + ' …' + v.replace(/\\s+/g, ' ').slice(Math.max(0, m - 16), m + 26)); } document.querySelectorAll('body [title], body [aria-label], body [alt]').forEach(function (x) { if (x.closest(skip) || x.matches('img, [data-slot], .shot, .ph') || x.closest('img, [data-slot], .shot, .ph, figure')) return; ['title', 'aria-label', 'alt'].forEach(function (a) { var v = clean(x.getAttribute(a) || ''); var m = v.search(re) >= 0 ? v.search(re) : v.search(src); if (m >= 0) hits.push('ATTR ' + a + ' …' + v.replace(/\\s+/g, ' ').slice(Math.max(0, m - 16), m + 26)); }); }); return JSON.stringify({ hits: hits, slateNote: (document.querySelector('#slate-notes li:last-child') || {}).textContent || '', rules: Array.from(document.querySelectorAll('#magicite-rules li')).map(function (x) { return x.textContent; }), notes: Array.from(document.querySelectorAll('#tab-magicite .mag-item__note')).map(function (x) { return x.textContent; }).join(' ') }); })()";
    const files = ['checklist.html', 'endgame.html', 'chapter-1.html', 'chapter-2.html', 'chapter-3.html', 'chapter-4.html', 'chapter-5.html', 'chapter-6.html', 'chapter-7.html', 'chapter-8.html'];
    const bad = [];
    let first = null;
    for (const file of files) {
      const p = await open(file, 1280, 900, false);
      try {
        const v = JSON.parse(await p.ev(SCAN));
        if (file === 'checklist.html') first = v;
        v.hits.forEach(h => bad.push(file + '：' + h));
        if (p.errors.length) throw new Error(p.errors.join('; '));
      } finally { await p.close(); }
    }
    if (bad.length) throw new Error('可见文案里有 research/NN 或来源名：' + bad.slice(0, 6).join(' | '));
    if (!first || !/三家交叉核对/.test(first.slateNote) || /原表|搬运/.test(first.slateNote)) throw new Error('石板提示应是玩家话（保留来源名、不带出处）：' + (first && first.slateNote));
    const rule = first.rules.find(x => /补录/.test(x)) || '';
    if (!/另有 10 条/.test(rule) || !/18 条事件赠礼/.test(rule) || /原表|game8|wiki/.test(rule)) throw new Error('魔石补录规则应保留 10 条 / 18 条的事实且不带出处与来源名：' + rule);
    if (/原表/.test(first.notes)) throw new Error('魔石走法里不该再有「原表」：' + first.notes.match(/.{0,20}原表.{0,20}/)[0]);
    return '10 个页面 0 处（research/NN 与来源名都查；署名处除外）；石板提示「…三家交叉核对」、补录规则「另有 10 条 … 18 条」保留事实';
  });

  /* 幻兵图鉴：筛选与视图切换 */
  await test('幻兵图鉴：职能筛选、表格视图、#v-cloud 直达', async () => {
    const p = await open('visions.html', 1280, 900, false);
    try {
      const all = await p.ev("document.querySelectorAll('#vision-grid .vision-card:not([hidden])').length");
      await p.ev("(function () { var s = document.getElementById('v-role'); s.value = '破坏者'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const n = await p.ev("document.querySelectorAll('#vision-grid .vision-card:not([hidden])').length");
      if (all !== 26 || n !== 10) throw new Error('全部 ' + all + '，破坏者 ' + n + '（应为 26 / 10）');
      await p.ev("document.querySelector('[data-view=\"table\"]').click()");
      const rows = await p.ev("!document.getElementById('vision-table-wrap').hidden && document.querySelectorAll('#vision-table tbody tr:not([hidden])').length");
      if (rows !== 10) throw new Error('表格视图行数 ' + rows);
      await p.ev("window.location.hash = '#v-cloud'");
      await sleep(200);
      const back = await p.ev("!document.getElementById('vision-grid').hidden && document.querySelectorAll('#vision-grid .vision-card:not([hidden])').length");
      if (!back) throw new Error('#v-cloud 直达后没有切回卡片视图');
      if (p.errors.length) throw new Error(p.errors.join('; '));
      return '26 → 破坏者 10，表格切换与直达正常';
    } finally { await p.close(); }
  });

  /* 设为当前章节 → 首页卡片 */
  await test('设为当前章节：第 3 章页点按钮 → 首页「当前章节」卡跟着变', async () => {
    const p = await open('chapter-3.html', 1280, 900, false);
    try {
      await p.ev("document.querySelector('[data-set-current]').click()");
      const label = await p.ev("document.querySelector('[data-set-current] .btn-label').textContent");
      if (!/已是当前章节/.test(label)) throw new Error('按钮状态没有变：' + label);
      const tag = await p.ev("!!document.querySelector('[data-cur-tag]:not([hidden])') && document.querySelector('[data-cur-tag]:not([hidden])').getAttribute('data-cur-tag') === '3'");
      if (!tag) throw new Error('章节一览的「当前」标签没有落到第 3 章');
      await p.ev("document.querySelector('[data-set-current]').click()");
      const label2 = await p.ev("document.querySelector('[data-set-current] .btn-label').textContent");
      if (!/设为当前章节/.test(label2)) throw new Error('再点一次没有取消');
      await p.ev("document.querySelector('[data-set-current]').click()");
    } finally { await p.close(); }
    const h = await open('index.html', 1280, 900, false);
    try {
      const title = await h.ev("document.querySelector('[data-cur-title]').textContent.trim()");
      if (!/第 3 章/.test(title)) throw new Error('首页当前章节卡显示：' + title);
      const cur = await h.ev("document.querySelectorAll('.ch-card.is-current').length");
      if (cur !== 1) throw new Error('首页八章卡片里应有 1 个当前，实际 ' + cur);
      await h.ev("var s = document.getElementById('cur-chapter'); s.value = '1'; s.dispatchEvent(new Event('change', { bubbles: true }));");
      const title2 = await h.ev("document.querySelector('[data-cur-title]').textContent.trim()");
      if (!/第 1 章/.test(title2)) throw new Error('下拉切回第 1 章失败：' + title2);
      if (h.errors.length) throw new Error(h.errors.join('; '));
      return '首页卡片、八章卡片、下拉联动正常';
    } finally { await h.close(); }
  });

  /* BOSS 页：搜索与筛选 */
  await test('BOSS 与怪物：搜索「维利亚斯」、类别筛选、只看随形态变化', async () => {
    const p = await open('bosses.html', 1280, 900, false);
    try {
      const n = await p.ev("(function () { var q = document.getElementById('b-q'); q.value = '维利亚斯'; q.dispatchEvent(new Event('input', { bubbles: true })); return document.querySelectorAll('tr[data-boss]:not([hidden])').length; })()");
      if (n !== 12) throw new Error('「维利亚斯」应命中主线 12 行，实际 ' + n);
      await p.ev("document.getElementById('b-clear').click()");
      const v = await p.ev("(function () { var c = document.getElementById('b-varies'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); return document.querySelectorAll('tr[data-boss]:not([hidden])').length; })()");
      if (v < 10) throw new Error('随形态变化的行数 ' + v);
      await p.ev("document.getElementById('b-clear').click()");
      const c = await p.ev("(function () { var s = document.getElementById('b-cat'); s.value = 'arena'; s.dispatchEvent(new Event('change', { bubbles: true })); return document.querySelectorAll('tr[data-boss]:not([hidden])').length; })()");
      if (c !== 10) throw new Error('竞技场应有 10 行，实际 ' + c);
      if (p.errors.length) throw new Error(p.errors.join('; '));
      return '维利亚斯 ' + n + ' 行，随形态变化 ' + v + ' 行，竞技场 ' + c + ' 行';
    } finally { await p.close(); }
  });

  /* 首领卡直达 + 剧透名 */
  await test('第 5 章：#b-dark-fina 直达首领卡，剧透名默认模糊', async () => {
    const p = await open('chapter-5.html', 1280, 900, false);
    try {
      const blurred = await p.ev("(function () { var n = document.querySelector('#b-dark-fina .boss-name'); return n.classList.contains('spoil-name') && !n.classList.contains('is-revealed'); })()");
      if (!blurred) throw new Error('剧透名没有模糊');
      await p.ev("document.querySelector('#b-dark-fina .boss-name').dispatchEvent(new MouseEvent('mouseenter'))");
      const shown = await p.ev("document.querySelector('#b-dark-fina .boss-name').classList.contains('is-revealed')");
      if (!shown) throw new Error('悬停后没有显示');
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
  });

  /* 图片：魔人菲娜的立绘只在折叠区；首屏主视觉带 srcset；官方图都有版权标注 */
  await test('图片：剧透立绘只在角色页折叠区内，主视觉带 srcset，官方图都标注 © SQUARE ENIX', async () => {
    const p = await open('characters.html', 1280, 900, false);
    try {
      const inFold = await p.ev("['characters-dark', 'char-dark-fina'].every(function (k) { var n = document.querySelector('[data-slot=\"' + k + '\"]'); return !!n && !!n.closest('#char-spoiler'); })");
      if (!inFold) throw new Error('剧透立绘出现在折叠区之外');
      const closed = await p.ev("!document.getElementById('char-spoiler').open");
      if (!closed) throw new Error('角色页的剧透折叠区默认没有收起');
      const outside = await p.ev("Array.from(document.querySelectorAll('img')).filter(function (i) { return /characters-dark|char-dark-fina/.test(i.getAttribute('src') || '') && !i.closest('#char-spoiler'); }).length");
      if (outside) throw new Error('折叠区外有 ' + outside + ' 张剧透立绘');
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    const h = await open('index.html', 1280, 900, false);
    try {
      const hero = await h.ev("(function () { var i = document.querySelector('[data-slot=\"home-hero\"] img'); return i ? { srcset: !!i.getAttribute('srcset'), eager: i.getAttribute('loading') !== 'lazy', credit: !!document.querySelector('[data-slot=\"home-hero\"] .ph__credit') } : null; })()");
      if (!hero || !hero.srcset || !hero.eager || !hero.credit) throw new Error('首页主视觉：' + JSON.stringify(hero));
      const n = await h.ev("document.querySelectorAll('.ph--img[data-credit] .ph__credit').length + '/' + document.querySelectorAll('.ph--img[data-credit]').length");
      if (h.errors.length) throw new Error(h.errors.join('; '));
      return '首页版权标注 ' + n;
    } finally { await h.close(); }
  });

  /* 幻兵页：初始属性筛选、按职能排序、觉醒展开、觉醒表搜索 */
  await test('幻兵图鉴：属性筛选（光 4 具，含光之战士）、按职能排序（首个是蒂娜）、觉醒展开与觉醒表搜索（究极 2 具）', async () => {
    const p = await open('visions.html', 1280, 900, false);
    try {
      const n0 = await p.ev("document.querySelectorAll('#vision-grid .vision-card:not([hidden])').length");
      if (n0 !== 26) throw new Error('初始应显示 26 具，实际 ' + n0);
      await p.ev("(function(){ var s = document.getElementById('v-attr'); s.value = 'light'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const nL = await p.ev("document.querySelectorAll('#vision-grid .vision-card:not([hidden])').length");
      if (nL !== 4) throw new Error('初始属性「光」应命中 4 具（2026-12-20 核对后的总表：莉亚、光之战士、塞西尔、弗利奥尼尔），实际 ' + nL);
      const lightNames = await p.ev("Array.from(document.querySelectorAll('#vision-grid .vision-card:not([hidden]) .vision-card__name')).map(function (n) { return n.textContent; }).join(',')");
      if (lightNames !== '莉亚,光之战士,弗利奥尼尔,塞西尔') throw new Error('初始属性「光」的名单不对：' + lightNames);
      await p.ev("document.getElementById('v-clear').click()");
      await p.ev("(function(){ var s = document.getElementById('v-sort'); s.value = 'role'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const first = await p.ev("document.querySelector('#vision-grid .vision-card:not([hidden]) .vision-card__name').textContent");
      if (first !== '蒂娜') throw new Error('按职能排序后第一张应是蒂娜（攻击者），实际 ' + first);
      await p.ev("document.getElementById('v-sort').value = ''; document.getElementById('v-sort').dispatchEvent(new Event('change', { bubbles: true }));");
      const awake = await p.ev("(function(){ var d = document.querySelector('#vision-grid .vision-card details.fold--mini'); d.open = true; return { ps: d.querySelectorAll('.awake-p').length, t: d.textContent.indexOf('觉醒 1') >= 0, sum: d.querySelector('summary').textContent }; })()");
      if (awake.ps !== 4 || !awake.t) throw new Error('觉醒展开不完整：' + JSON.stringify(awake));
      const ap = await p.ev("document.querySelectorAll('#mr-ap tbody tr').length");
      if (ap !== 7) throw new Error('大师 AP 表应有 7 档，实际 ' + ap);
      await p.ev("(function(){ var i = document.getElementById('aw-q'); i.value = '究极'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const aw = await p.ev("document.querySelectorAll('#awake-table tbody tr:not([hidden])').length");
      if (aw !== 2) throw new Error('觉醒表搜「究极」应命中 2 具（蒂娜 究极 / 克劳德 究极奥义），实际 ' + aw);
      if (p.errors.length) throw new Error(p.errors.join('; '));
      return '光 ' + nL + ' 具（' + lightNames + '），排序首张 ' + first + '，觉醒表 ' + aw + ' 行';
    } finally { await p.close(); }
  });

  /* 角色页：极限技两招、推荐幻兵破防值、支援者；战斗页六职能 */
  await test('角色与战斗页：极限技 Lv1 / Lv2、推荐幻兵破防值、支援者与六职能已确认', async () => {
    const p = await open('characters.html', 1280, 900, false);
    try {
      const rain = await p.ev("document.getElementById('c-rain').textContent");
      ['无尽驱动', '深红突袭', '破防 25', '破防 35', '诸神黄昏·改', '特伦'].forEach(function (k) { if (rain.indexOf(k) < 0) throw new Error('雷因卡片缺少「' + k + '」'); });
      const nichol = await p.ev("document.querySelector('#c-nichol .char-card__chips .tag').textContent");
      if (nichol !== '支援者') throw new Error('尼科尔职能应为支援者，实际 ' + nichol);
      const rows = await p.ev("document.querySelectorAll('#char-table tbody tr').length");
      if (rows !== 8) throw new Error('对比表应 8 行，实际 ' + rows);
      const limNotes = await p.ev("document.querySelectorAll('#limit-notes li').length");
      if (limNotes < 3) throw new Error('极限技槽规则条目太少：' + limNotes);
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    const b = await open('battle.html', 1280, 900, false);
    try {
      const roles = await b.ev("Array.from(document.querySelectorAll('#roles-grid .role-card')).map(function (c) { return c.querySelector('.role-card__name').textContent; }).join(',')");
      if (roles !== '攻击者,治疗者,防御者,破坏者,支援者,阻碍者') throw new Error('战斗页六职能顺序不对：' + roles);
      const txt = await b.ev("document.querySelector('#roles-grid').textContent");
      if (txt.indexOf('强化者') < 0 || txt.indexOf('游戏内定义') < 0) throw new Error('职能卡缺少媒体译法或定义');
      if (b.errors.length) throw new Error(b.errors.join('; '));
      return '六职能：' + roles;
    } finally { await b.close(); }
  });

  /* 装备页：饰品搜索 / 用途筛选、最强武器搜索、极限技与能力表 */
  await test('装备与能力：饰品搜「缎带」2 件、用途「属性赋予」8 件、能力表 54 条、最强武器搜「诸神黄昏」1 行', async () => {
    const p = await open('equipment.html', 1280, 900, false);
    try {
      await p.ev("document.querySelector('[data-tab=\"acc\"]').click()");
      await p.ev("(function(){ var i = document.getElementById('ac-q'); i.value = '缎带'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const a1 = await p.ev("Array.from(document.querySelectorAll('#acc-table-host tbody tr:not([hidden])')).map(function (r) { return r.cells[0].textContent; }).join(',')");
      if (a1 !== '超级缎带,缎带') throw new Error('搜「缎带」应命中 超级缎带、缎带，实际 ' + a1);
      await p.ev("document.getElementById('ac-clear').click()");
      await p.ev("(function(){ var s = document.getElementById('ac-use'); s.value = '属性赋予'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const a2 = await p.ev("document.querySelectorAll('#acc-table-host tbody tr:not([hidden])').length");
      if (a2 !== 8) throw new Error('用途「属性赋予」应 8 件，实际 ' + a2);
      await p.ev("document.getElementById('ac-clear').click()");
      await p.ev("(function(){ var i = document.getElementById('ac-q'); i.value = '竞技场'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const a3 = await p.ev("document.querySelectorAll('#acc-table-host tbody tr:not([hidden])').length");
      if (a3 < 5) throw new Error('饰品搜「竞技场」命中太少：' + a3);
      await p.ev("document.getElementById('ac-clear').click()");
      await p.ev("document.querySelector('[data-tab=\"limit\"]').click()");
      const lim = await p.ev("document.querySelectorAll('#limit-table-host tbody tr').length");
      if (lim !== 8) throw new Error('极限技表应 8 行，实际 ' + lim);
      await p.ev("document.querySelector('[data-tab=\"ability\"]').click()");
      const ab = await p.ev("document.querySelectorAll('#ability-table tbody tr').length");
      if (ab !== 54) throw new Error('能力表应 54 行（极限技 16 + 共鸣 26 + 幻兽 9 + 其他 3），实际 ' + ab);
      await p.ev("document.querySelector('[data-tab=\"gear\"]').click()");
      const gear = await p.ev("document.querySelectorAll('#best-gear tbody tr').length");
      if (gear !== 8) throw new Error('最强武器表应 8 行，实际 ' + gear);
      await p.ev("(function(){ var i = document.getElementById('g-q'); i.value = '诸神黄昏'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const g1 = await p.ev("document.querySelectorAll('#best-gear tbody tr:not([hidden])').length");
      if (g1 !== 1) throw new Error('最强武器搜「诸神黄昏」应 1 行，实际 ' + g1);
      const twelve = await p.ev("document.querySelectorAll('#twelve-host tbody tr').length");
      if (twelve !== 12) throw new Error('十二武具表应 12 行，实际 ' + twelve);
      if (p.errors.length) throw new Error(p.errors.join('; '));
      return '饰品 缎带 2 / 属性赋予 8 / 竞技场 ' + a3 + '，能力 ' + ab + '，极限技 ' + lim + '，最强武器 ' + gear + '，十二武具 ' + twelve;
    } finally { await p.close(); }
  });

  /* 支线任务页：筛选、勾选写入本机并与收集清单共用存储、重置 */
  await test('支线任务：第 1 章 4 个、搜「机械鸟」3 个；勾选写入本机并在收集清单显示 1 / 33；重置', async () => {
    const p = await open('quests.html', 1280, 900, false);
    try {
      const all = await p.ev("document.querySelectorAll('#quest-list .quest').length");
      if (all !== 33) throw new Error('支线应 33 个，实际 ' + all);
      await p.ev("(function(){ var s = document.getElementById('q-ch'); s.value = '1'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const c1 = await p.ev("document.querySelectorAll('#quest-list .quest:not([hidden])').length");
      if (c1 !== 4) throw new Error('第 1 章支线应 4 个，实际 ' + c1);
      await p.ev("document.getElementById('q-clear').click()");
      await p.ev("(function(){ var i = document.getElementById('q-q'); i.value = '机械鸟'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const c2 = await p.ev("document.querySelectorAll('#quest-list .quest:not([hidden])').length");
      if (c2 !== 3) throw new Error('搜「机械鸟」应 3 个，实际 ' + c2);
      await p.ev("document.getElementById('q-clear').click()");
      await p.ev("document.querySelector('#quest-list .quest .ck input').click()");
      await sleep(120);
      const st = await p.ev("(function(){ var m = {}; Object.keys(localStorage).forEach(function (k) { try { var v = JSON.parse(localStorage.getItem(k)); if (v && typeof v === 'object') Object.keys(v).forEach(function (x) { if (/^quest-/.test(x)) m[x] = 1; }); } catch (e) {} }); return { keys: Object.keys(m).join(','), done: document.querySelector('[data-q-done]').textContent, g1: document.querySelector('[data-qg=\"1\"]').textContent }; })()");
      if (st.keys !== 'quest-1' || st.done !== '1' || st.g1 !== '1 / 4') throw new Error('勾选状态不对：' + JSON.stringify(st));
      /* 关掉这个标签页之前，等勾选真正落到浏览器进程（见 waitStored），否则下一个页面启动时可能读到空的 */
      if (!(await waitStored('"quest-1"'))) throw new Error('支线勾选没有写进本机存储');
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    const h = await open('checklist.html', 1280, 900, false);
    try {
      const q = await h.ev("document.querySelector('[data-sum-quest]').textContent");
      if (q !== '1 / 33') throw new Error('收集清单应显示支线 1 / 33，实际 ' + q);
    } finally { await h.close(); }
    const q = await open('quests.html', 1280, 900, false);
    try {
      await q.ev("window.confirm = function () { return true; }; document.getElementById('q-reset').click()");
      await sleep(100);
      const after = await q.ev("document.querySelector('[data-q-done]').textContent");
      if (after !== '0') throw new Error('重置后支线应为 0，实际 ' + after);
    } finally { await q.close(); }
    return '筛选与勾选、跨页读取、重置都正常';
  });

  /* 成就：章节奖杯默认折叠、勾选计入总进度 189（含洞窟之主 15）、只看未完成、重置 */
  await test('成就：章节奖杯默认折叠；勾选 1 个 → 总进度 1 / 189；只看未完成隐藏已勾选；重置', async () => {
    const p = await open('checklist.html', 1280, 900, false);
    try {
      await p.ev("document.querySelector('[data-tab=\"ach\"]').click()");
      const fold = await p.ev("(function(){ var d = document.getElementById('ach-chapter-fold'); return { open: d.open, n: d.querySelectorAll('.ck').length }; })()");
      if (fold.open || fold.n !== 8) throw new Error('章节奖杯应默认折叠且 8 个：' + JSON.stringify(fold));
      const total = await p.ev("document.querySelectorAll('#tab-ach .ck').length");
      if (total !== 40) throw new Error('成就应 40 项，实际 ' + total);
      await p.ev("document.querySelector('#ach-other-list .ck input').click()");
      await sleep(100);
      const st = await p.ev("({ ach: document.querySelector('[data-sum-ach]').textContent, done: document.querySelector('[data-sum-done]').textContent, total: document.querySelector('[data-sum-total]').textContent, ck: document.querySelector('[data-ck=\"ach\"]').textContent })");
      if (st.ach !== '1 / 40' || st.done !== '1' || st.total !== '189' || st.ck !== '1') throw new Error('总进度不对：' + JSON.stringify(st));
      await p.ev("(function(){ var cb = document.querySelector('[data-only-open=\"ach\"]'); cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const hidden = await p.ev("getComputedStyle(document.querySelector('#ach-other-list .ck.is-checked')).display");
      if (hidden !== 'none') throw new Error('只看未完成没有隐藏已勾选的成就（display=' + hidden + '）');
      await p.ev("window.confirm = function () { return true; }; document.getElementById('ck-reset').click()");
      await sleep(100);
      const after = await p.ev("document.querySelector('[data-sum-done]').textContent");
      if (after !== '0') throw new Error('重置后总进度应为 0，实际 ' + after);
      if (p.errors.length) throw new Error(p.errors.join('; '));
      return '折叠 8 项、总 40 项、总进度 189';
    } finally { await p.close(); }
  });

  await test('第四轮 · 迷宫谜题：9 个谜题、展开第 2 个有步骤、隐形道路勾 2 步写入本机（独立键）、4 条死路、6 块石碑、#pz-9 直达', async () => {
    const p = await open('puzzles.html', 1280, 900, false);
    try {
      const n = await p.ev("document.querySelectorAll('#pz-list details.pz').length");
      if (n !== 9) throw new Error('谜题应 9 个，实际 ' + n);
      await p.ev("document.querySelector('#pz-2 summary').click()");
      const opened = await p.ev("document.getElementById('pz-2').open && document.querySelectorAll('#pz-2 .pz__body p').length");
      if (!opened) throw new Error('展开第 2 个谜题后没有步骤');
      const routeN = await p.ev("document.querySelectorAll('#pz-route .route-step').length");
      const deadN = await p.ev("document.querySelectorAll('#pz-dead .deadend').length");
      if (routeN !== 8 || deadN !== 4) throw new Error('隐形道路应 8 步 / 4 条死路，实际 ' + routeN + ' / ' + deadN);
      await p.ev("document.querySelectorAll('#pz-route .route-step input')[1].click()");
      await sleep(80);
      const st = await p.ev("(function(){ var v = {}; Object.keys(localStorage).forEach(function (k) { try { var x = JSON.parse(localStorage.getItem(k)); if (x && x['route-2'] === true) v.key = k; } catch (e) {} }); return { key: v.key || '', done: document.querySelector('[data-route-done]').textContent, checked: document.querySelectorAll('#pz-route .route-step.is-checked').length }; })()");
      if (!st.key || st.done !== '1' || st.checked !== 1) throw new Error('勾选第 2 步后状态不对：' + JSON.stringify(st));
      const steles = await p.ev("document.querySelectorAll('#pz-steles tbody tr').length");
      if (steles !== 6) throw new Error('石碑应 6 块，实际 ' + steles);
      await p.ev("localStorage.removeItem(" + JSON.stringify(st.key) + "); document.getElementById('pz-route-reset').click()");
      if (p.errors.length) throw new Error(p.errors.join('; '));
      return '9 个谜题、8 步 / 4 死路、6 块石碑';
    } finally { await p.close(); }
    const c = await open('chapter-2.html', 1280, 900, false);
    try {
      const has = await p0(c);
      if (!has) throw new Error('第 2 章页没有谜题提醒卡');
      const txt = await c.ev("document.querySelector('#puzzle-reminder .col-list li b a').textContent");
      if (txt !== '电梯的操纵杆') throw new Error('第 2 章的谜题应是电梯的操纵杆，实际 ' + txt);
    } finally { await c.close(); }
    async function p0(pg) { return pg.ev("!!document.getElementById('puzzle-reminder')"); }
  });

  await test('第四轮 · 竞技场：4 位阶卡、20 场 4 张表、购物清单勾选写入本机（独立键）、只看未买、重置', async () => {
    const p = await open('arena.html', 1280, 900, false);
    try {
      const ranks = await p.ev("document.querySelectorAll('#ar-ranks .rank-card').length");
      const tables = await p.ev("document.querySelectorAll('#ar-battles table').length");
      const rows = await p.ev("document.querySelectorAll('#ar-battles tbody tr').length");
      if (ranks !== 4 || tables !== 4 || rows !== 20) throw new Error('应 4 位阶 / 4 张表 / 20 场，实际 ' + ranks + ' / ' + tables + ' / ' + rows);
      const shopTotal = await p.ev("document.querySelectorAll('#ar-shop .ck').length");
      if (shopTotal !== 14) throw new Error('道具交换处应 14 件，实际 ' + shopTotal);
      const hammer = await p.ev("document.querySelector('#battle-初级-5 td:nth-child(3) b').textContent");
      if (hammer !== '大地之锤') throw new Error('初级 5 首胜报酬应是大地之锤，实际 ' + hammer);
      await p.ev("document.querySelector('#ar-shop .ck input').click()");
      await sleep(80);
      const st = await p.ev("(function(){ var v = {}; Object.keys(localStorage).forEach(function (k) { try { var x = JSON.parse(localStorage.getItem(k)); if (x && x['shop-不死鸟之尾'] === true) v.key = k; } catch (e) {} }); return { key: v.key || '', done: document.querySelector('[data-ar-done]').textContent, pct: document.querySelector('[data-ar-pct]').textContent }; })()");
      if (!st.key || st.done !== '1' || st.pct !== '7') throw new Error('勾选后购物清单状态不对：' + JSON.stringify(st));
      await p.ev("(function(){ var cb = document.getElementById('ar-only'); cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const hidden = await p.ev("getComputedStyle(document.querySelector('#ar-shop .ck.is-checked').closest('li')).display");
      if (hidden !== 'none') throw new Error('只看未买没有隐藏已勾选商品（display=' + hidden + '）');
      await p.ev("(function(){ var cb = document.getElementById('ar-only'); cb.checked = false; cb.dispatchEvent(new Event('change', { bubbles: true })); })()");
      await p.ev("(function(){ var s = document.getElementById('ar-cert'); s.value = '中级证书'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const mid = await p.ev("document.querySelectorAll('#ar-shop .ck-list li:not([hidden])').length");
      if (mid !== 3) throw new Error('中级证书应 3 件，实际 ' + mid);
      await p.ev("window.confirm = function () { return true; }; document.getElementById('ar-reset').click()");
      await sleep(80);
      const after = await p.ev("document.querySelector('[data-ar-done]').textContent");
      if (after !== '0') throw new Error('重置后应为 0，实际 ' + after);
      await p.ev("localStorage.removeItem(" + JSON.stringify(st.key) + ")");
      if (p.errors.length) throw new Error(p.errors.join('; '));
      return '4 位阶 / 20 场 / 14 件商品';
    } finally { await p.close(); }
  });

  await test('第四轮 · 偷窃：只能偷到 40 件 / 41 行（饰品 9 / 武器 20 / 防具 11）、符文射手两处来源、符文鳞甲在、搜「金刚珠」1 行、搜「林间道路」1 行、种类「防具」11 行、BOSS 偷窃 14 行', async () => {
    const p = await open('steal.html', 1280, 900, false);
    try {
      const total = await p.ev("document.querySelector('[data-st-total]').textContent");
      const rows = await p.ev("document.querySelectorAll('#st-gear tbody tr').length");
      const kinds = await p.ev("Array.from(document.querySelectorAll('#st-gear .ck-group')).map(function (g) { return g.getAttribute('data-kind') + ':' + g.querySelectorAll('tbody tr').length; }).join(',')");
      if (total !== '40' || rows !== 40 || kinds !== '饰品:9,武器:20,防具:11') throw new Error('只能偷到的装备数量不对：' + total + ' / ' + rows + ' / ' + kinds);
      const rune = await p.ev("(function(){ var trs = Array.from(document.querySelectorAll('#st-gear tbody tr')).filter(function (tr) { return tr.firstChild.textContent === '符文射手'; }); return trs.length === 1 ? trs[0].children[1].textContent + ' | ' + trs[0].children[2].textContent : 'rows=' + trs.length; })()");
      if (rune !== '恐鹤（林间道路） / 迷失搜寻者（龙之颚） | 林间道路 / 龙之颚') throw new Error('符文射手应一行两处来源：' + rune);
      const scale = await p.ev("(function(){ var trs = Array.from(document.querySelectorAll('#st-gear tbody tr')).filter(function (tr) { return tr.firstChild.textContent === '符文鳞甲'; }); return trs.length === 1 ? trs[0].children[1].textContent + ' | ' + trs[0].children[2].textContent : 'rows=' + trs.length; })()");
      if (scale !== '飞龙 | 佐尔达多世界地图 / 竞技场') throw new Error('符文鳞甲应是 飞龙 · 佐尔达多世界地图 / 竞技场：' + scale);
      const wh = await p.ev("document.querySelector('[data-sg=\"武器\"]').textContent");
      if (wh !== '20 件 · 21 行来源') throw new Error('武器组标题应为「20 件 · 21 行来源」，实际「' + wh + '」');
      await p.ev("(function(){ var i = document.getElementById('st-q'); i.value = '金刚珠'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const c1 = await p.ev("document.querySelectorAll('#st-gear tbody tr:not([hidden])').length");
      if (c1 !== 1) throw new Error('搜「金刚珠」应 1 行，实际 ' + c1);
      await p.ev("document.getElementById('st-clear').click()");
      await p.ev("(function(){ var s = document.getElementById('st-kind'); s.value = '防具'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const c2 = await p.ev("document.querySelectorAll('#st-gear tbody tr:not([hidden])').length");
      if (c2 !== 11) throw new Error('种类「防具」应 11 行，实际 ' + c2);
      await p.ev("document.getElementById('st-clear').click()");
      await p.ev("(function(){ var i = document.getElementById('st-q'); i.value = '林间道路'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const c3 = await p.ev("document.querySelectorAll('#st-gear tbody tr:not([hidden])').length");
      if (c3 !== 1) throw new Error('搜「林间道路」应 1 行（符文射手），实际 ' + c3);
      await p.ev("document.getElementById('st-clear').click()");
      const bossRows = await p.ev("document.querySelectorAll('#st-bosses tbody tr').length");
      if (bossRows !== 14) throw new Error('BOSS 偷窃应 14 行，实际 ' + bossRows);
      if (p.errors.length) throw new Error(p.errors.join('; '));
      return '40 件 / 41 行、BOSS 14 行';
    } finally { await p.close(); }
  });

  await test('第四轮 · 刷资源与能力值：各章 6 行、MR 表 9 行、Lv1→Lv99 8 人、状态异常 10 行', async () => {
    const p = await open('farming.html', 1280, 900, false);
    try {
      const spots = await p.ev("document.querySelectorAll('#fa-spots tbody tr').length");
      const mr = await p.ev("document.querySelectorAll('#fa-mr tbody tr').length");
      const mr9 = await p.ev("document.querySelector('#fa-mr tbody tr:last-child td:nth-child(2)').textContent");
      if (spots !== 6 || mr !== 9 || mr9 !== '4,195–5,245') throw new Error('刷资源页表格不对：' + spots + ' / ' + mr + ' / ' + mr9);
    } finally { await p.close(); }
    const b = await open('battle.html', 1280, 900, false);
    try {
      const stats = await p0(b);
      if (stats.defs !== 8 || stats.growth !== 8 || stats.status !== 10) throw new Error('战斗页表格不对（7 项能力值 + AP = 8 行）：' + JSON.stringify(stats));
      const rain = await b.ev("document.querySelector('#stats-growth tbody tr:first-child td:nth-child(2)').textContent");
      if (rain !== '200→7,030') throw new Error('雷因 Lv1→Lv99 HP 应为 200→7,030，实际 ' + rain);
      const who = await b.ev("document.querySelector('#status-麻痹 .sq-who small').textContent");
      if (who.indexOf('劫掠者') < 0) throw new Error('麻痹的施加者应包含劫掠者，实际 ' + who);
      if (b.errors.length) throw new Error(b.errors.join('; '));
      return '7 项能力值 + AP / 8 人成长 / 10 种异常';
    } finally { await b.close(); }
    async function p0(pg) { return pg.ev("({ defs: document.querySelectorAll('#stats-defs tbody tr').length, growth: document.querySelectorAll('#stats-growth tbody tr').length, status: document.querySelectorAll('#sq-table tbody tr').length })"); }
  });

  await test('第四轮 · 终盘与装备：终盘 BOSS 8 行（欧米茄 HP 9,999,999）、古老武具 12 行、商船 5 行、装备页十二武具表 5 列、首领卡「会施加的异常」标签', async () => {
    const p = await open('endgame.html', 1280, 900, false);
    try {
      const eb = await p.ev("document.querySelectorAll('#eb-table tbody tr').length");
      const og = await p.ev("document.querySelectorAll('#og-table tbody tr').length");
      const sh = await p.ev("document.querySelectorAll('#sh-table tbody tr').length");
      const om = await p.ev("document.querySelector('#eb-table tbody tr:last-child td:nth-child(3)').textContent");
      if (eb !== 8 || og !== 12 || sh !== 5 || om !== '9,999,999') throw new Error('终盘页表格不对：' + eb + ' / ' + og + ' / ' + sh + ' / ' + om);
    } finally { await p.close(); }
    const e = await open('equipment.html', 1280, 900, false);
    try {
      const cols = await e.ev("document.querySelectorAll('#twelve-host thead th').length");
      const cells = await e.ev("document.querySelectorAll('#twelve-host tbody td.twelve-where').length");
      const where = await e.ev("document.querySelector('#twelve-host tbody td.twelve-where').textContent");
      if (cols !== 5 || cells !== 12) throw new Error('十二武具表应 5 列 / 12 行位置，实际 ' + cols + ' / ' + cells);
      if (where.indexOf('竞技场初级战斗 3') < 0) throw new Error('古老的大剑位置不对：' + where);
    } finally { await e.close(); }
    const c = await open('chapter-1.html', 1280, 900, false);
    try {
      const tag = await c.ev("(function(){ var card = document.getElementById('b-antlion'); var t = card && card.querySelector('.tag-status'); return t ? t.textContent : ''; })()");
      if (tag.indexOf('失明') < 0) throw new Error('蚁狮首领卡应有「失明」标签，实际「' + tag + '」');
      if (c.errors.length) throw new Error(c.errors.join('; '));
    } finally { await c.close(); }
    const bs = await open('bosses.html', 1280, 900, false);
    try {
      const st2 = await bs.ev("(function(){ var row = document.getElementById('b-antlion'); var t = row && row.querySelector('.boss-status'); return t ? t.textContent : ''; })()");
      if (st2.indexOf('失明') < 0) throw new Error('弱点总表里蚁狮应有「会施加：失明」，实际「' + st2 + '」');
      const g1 = await bs.ev("(function(){ var row = document.getElementById('b-ch4-6'); var t = row && row.querySelector('.boss-status'); return t ? t.textContent : ''; })()");
      ['即死', '石化', '魅惑'].forEach(function (k) { if (g1.indexOf(k) < 0) throw new Error('实验体 9 号应会施加「' + k + '」，实际「' + g1 + '」'); });
      if (bs.errors.length) throw new Error(bs.errors.join('; '));
      return '终盘 8 / 古老武具 12 / 商船 5 / 标签 / HP';
    } finally { await bs.close(); }
  });


  await test('第五轮 · 怪物图鉴：413 行、118 种首领、种族 / 弱点 / 地区筛选、搜索、展开详情（8 格相性 + 并排对照 + 变体切换）、反查、#m-448 直达', async () => {
    const p = await open('monsters.html', 1280, 900, false);
    try {
      const n = await p.ev("document.querySelectorAll('#m-table tbody tr[data-m]').length");
      if (n !== 413) throw new Error('图鉴应 413 行，实际 ' + n);
      const st = await p.ev("({ boss: document.querySelector('[data-m-boss]').textContent, pend: document.querySelector('[data-m-pending]').textContent, regions: document.querySelectorAll('#m-region option').length, races: document.querySelectorAll('#m-race option').length - 1, weak: document.querySelectorAll('#m-weak option').length - 2 })");
      if (st.boss !== '118' || st.pend !== '205' || st.races !== 12 || st.weak !== 8 || st.regions !== 10) throw new Error('页头统计不对：' + JSON.stringify(st));
      await p.ev("(function(){ var s = document.getElementById('m-race'); s.value = 'Dragon'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const dragon = await p.ev("document.querySelectorAll('#m-table tbody tr[data-m]:not([hidden])').length");
      if (dragon !== 29) throw new Error('种族「龙」应为 29 种，实际 ' + dragon);
      await p.ev("(function(){ var s = document.getElementById('m-weak'); s.value = 'fire'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const df = await p.ev("Array.from(document.querySelectorAll('#m-table tbody tr[data-m]:not([hidden]) .m-weak')).filter(function (c) { return c.querySelector('.a-fire'); }).length");
      const dfAll = await p.ev("document.querySelectorAll('#m-table tbody tr[data-m]:not([hidden])').length");
      if (df !== dfAll) throw new Error('弱点「火」筛选后仍有 ' + (dfAll - df) + ' 行不带火');
      await p.ev("document.getElementById('m-clear').click()");
      await p.ev("(function(){ var s = document.getElementById('m-region'); s.value = '地点待关联'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const pend = await p.ev("document.querySelectorAll('#m-table tbody tr[data-m]:not([hidden])').length");
      if (pend !== 96) throw new Error('地区「待关联」应为 96 种（205 条记录），实际 ' + pend);
      const infTxt = await p.ev("document.querySelector('[data-m-infer]').textContent");
      if (!/68 种已按其他证据推出章节/.test(infTxt) || !/28 种仍待关联/.test(infTxt)) throw new Error('章节推断的统计文字不对：' + infTxt);
      const queen = await p.ev("(function(){ var tr = document.getElementById('m-58') ? null : null; var rows = Array.from(document.querySelectorAll('#m-table tbody tr[data-m]')); var r = rows.filter(function (x) { return x.querySelector('.m-name b').textContent === '魔界花皇后'; })[0]; if (!r) return null; return { ch: r.querySelector('.m-region span').textContent, inf: (r.querySelector('.m-region small.is-tbd') || {}).textContent }; })()");
      if (!queen || !/第 4 章/.test(queen.ch) || !/按(竞技场名单|首领弱点表的地点)/.test(queen.inf || '')) throw new Error('魔界花皇后应按竞技场名单 / 首领弱点表地点推断为第 4 章：' + JSON.stringify(queen));
      await p.ev("document.getElementById('m-clear').click()");
      await p.ev("(function(){ var s = document.getElementById('m-region'); s.value = '4'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const ch4 = await p.ev("document.querySelectorAll('#m-table tbody tr[data-m]:not([hidden])').length");
      if (ch4 !== 66) throw new Error('第 4 章（含推断）应为 66 种，实际 ' + ch4);
      await p.ev("document.getElementById('m-clear').click()");
      await p.ev("(function(){ var i = document.getElementById('m-q'); i.value = '吉尔伽美什'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const g1 = await p.ev("document.querySelectorAll('#m-table tbody tr[data-m]:not([hidden])').length");
      if (g1 !== 1) throw new Error('搜「吉尔伽美什」应 1 行，实际 ' + g1);
      await p.ev("document.querySelector('#m-table tbody tr[data-m]:not([hidden])').click()");
      const det = await p.ev("(function(){ var d = document.getElementById('m-58-d') || document.querySelector('tr.m-detail:not([hidden])'); return d ? { rs: d.querySelectorAll('.rs-cell').length, chips: d.querySelectorAll('.m-variant').length, cmp: !!d.querySelector('.m-cmp'), tag: (d.querySelector('.m-cmp .tag') || {}).textContent, skills: d.querySelectorAll('.m-skills__list li').length, exp: document.querySelector('tr[data-m][aria-expanded=\"true\"]') ? 1 : 0 } : null; })()");
      if (!det || det.rs !== 8 || det.chips !== 3 || !det.cmp || det.exp !== 1) throw new Error('吉尔伽美什详情不对：' + JSON.stringify(det));
      await p.ev("document.querySelector('tr.m-detail:not([hidden]) .m-variant:nth-child(2)').click()");
      const v2 = await p.ev("document.querySelector('tr.m-detail:not([hidden]) .m-variant.is-cur').textContent");
      if (!/Lv40/.test(v2)) throw new Error('切换第 2 个变体后应显示 Lv40，实际 ' + v2);
      await p.ev("document.getElementById('m-clear').click()");
      const closed = await p.ev("document.querySelectorAll('tr.m-detail:not([hidden])').length");
      if (closed !== 1) throw new Error('清除筛选后该行仍可见，详情应保持展开，实际 ' + closed);
      await p.ev("document.querySelector('tr[data-m][aria-expanded=true]').click()");
      const closed2 = await p.ev("document.querySelectorAll('tr.m-detail:not([hidden])').length");
      if (closed2 !== 0) throw new Error('再点一次应收起详情，实际 ' + closed2);
      /* 反查 */
      await p.ev("(function(){ var r = document.getElementById('r-q'); r.value = '魔石结晶'; r.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const rv = await p.ev("({ items: document.querySelectorAll('.rev-item').length, li: document.querySelectorAll('.rev-item li').length, name: (document.querySelector('.rev-item__name') || {}).textContent })");
      if (rv.items !== 1 || rv.li < 10 || !/魔石结晶/.test(rv.name || '')) throw new Error('反查「魔石结晶」结果不对：' + JSON.stringify(rv));
      await p.ev("(function(){ var r = document.getElementById('r-q'); r.value = 'Potion'; r.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const rv2 = await p.ev("({ items: document.querySelectorAll('.rev-item').length, names: Array.from(document.querySelectorAll('.rev-item__name')).map(function (n) { return n.firstChild.textContent; }).join(',') })");
      if (rv2.items < 2 || rv2.names.split(',').indexOf('恢复药') < 0) throw new Error('反查英文名 Potion 应包含恢复药（以及 Mist Potion 等）：' + JSON.stringify(rv2));
      await p.ev("document.getElementById('r-clear').click()");
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    const d = await open('monsters.html#m-448', 1280, 900, false);
    try {
      await sleep(150);
      const open = await d.ev("({ hidden: document.getElementById('m-448-d').hidden, exp: document.getElementById('m-448').getAttribute('aria-expanded'), merged: !!document.querySelector('#m-448-d .m-cmp') })");
      if (open.hidden || open.exp !== 'true') throw new Error('#m-448 直达后应展开详情：' + JSON.stringify(open));
      if (d.errors.length) throw new Error(d.errors.join('; '));
      return '413 行 / 118 首领 / 反查';
    } finally { await d.close(); }
  });

  await test('第五轮 · 能力索引：玩家可用 689 行、种类 / 属性 / 幻兵筛选、只看说明待补 1（医者本心）、自译说明与日文原文、极限技说明来自 research/10、敌方技能折叠视图 963 行、#a-500040 直达', async () => {
    const p = await open('abilities.html', 1280, 900, false);
    try {
      const n = await p.ev("document.querySelectorAll('#ab-table tbody tr').length");
      if (n !== 689) throw new Error('玩家可用应 689 行，实际 ' + n);
      await p.ev("(function(){ var s = document.getElementById('ab-kind'); s.value = 'limit'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const lim = await p.ev("({ n: document.querySelectorAll('#ab-table tbody tr:not([hidden])').length, src: Array.from(document.querySelectorAll('#ab-table tbody tr:not([hidden]) .ab-desc .tag')).map(function (t) { return t.textContent; }).filter(function (t, i, a) { return a.indexOf(t) === i; }).join(',') })");
      if (lim.n !== 16 || lim.src !== 'research/10 极限技') throw new Error('极限技应 16 条且说明都来自 research/10：' + JSON.stringify(lim));
      await p.ev("document.getElementById('ab-clear').click()");
      await p.ev("(function(){ var s = document.getElementById('ab-owner'); s.value = '蒂娜'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const tn = await p.ev("({ n: document.querySelectorAll('#ab-table tbody tr:not([hidden])').length, all: Array.from(document.querySelectorAll('#ab-table tbody tr:not([hidden]) .ab-own')).every(function (c) { return /蒂娜/.test(c.textContent); }) })");
      if (!tn.n || !tn.all) throw new Error('按幻兵「蒂娜」筛选不对：' + JSON.stringify(tn));
      await p.ev("document.getElementById('ab-clear').click()");
      await p.ev("(function(){ var c = document.getElementById('ab-nodesc'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const nd = await p.ev("document.querySelectorAll('#ab-table tbody tr:not([hidden])').length");
      if (nd !== 1) throw new Error('只看说明待补应 1 条（医者本心），实际 ' + nd);
      const ndName = await p.ev("document.querySelector('#ab-table tbody tr:not([hidden]) .ab-name b').textContent");
      if (ndName !== '医者本心') throw new Error('待补的那条应是医者本心，实际 ' + ndName);
      await p.ev("document.getElementById('ab-clear').click()");
      /* 自译说明 + 日文原文可展开（data/derived） */
      await p.ev("(function(){ var i = document.getElementById('ab-q'); i.value = '火耐性'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const dv = await p.ev("(function(){ var trs = Array.from(document.querySelectorAll('#ab-table tbody tr:not([hidden])')); var tr = trs.filter(function (x) { return x.querySelector('.ab-name b').textContent === '火耐性'; })[0]; if (!tr) return null; var d = tr.querySelector('.ab-desc'); var ja = d.querySelector('.ab-ja'); return { n: trs.length, d: d.querySelector('span').textContent, tag: d.querySelector('.tag').textContent, ja: ja ? ja.querySelector('p').textContent : null, sum: ja ? ja.querySelector('summary').textContent : null }; })()");
      if (!dv || dv.d !== '受到的火属性伤害减半' || dv.tag !== '自译说明' || !/半減/.test(dv.ja || '') || dv.sum !== '日文原文') throw new Error('「火耐性」应是自译说明且带日文原文：' + JSON.stringify(dv));
      await p.ev("document.getElementById('ab-clear').click()");
      const stats = await p.ev("document.getElementById('ab-scope').textContent");
      if (!/data\/derived 的中文说明 284 条/.test(stats) || !/待补 1 条|其余 1 条标/.test(stats) || !/日文原文/.test(stats)) throw new Error('口径说明里的数字不对：' + stats.slice(0, 300));
      await p.ev("(function(){ var i = document.getElementById('ab-q'); i.value = '艾美利亚'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const ma = await p.ev("(function(){ var trs = Array.from(document.querySelectorAll('#ab-table tbody tr:not([hidden])')); var tr = trs.filter(function (x) { return /MASTER/.test(x.querySelector('.ab-name b').textContent); })[0]; return tr ? tr.querySelector('.ab-desc span').textContent : null; })()");
      if (!/艾美利亚通过精通等级解锁的全部能力/.test(ma || '')) throw new Error('大师能力应套模板：' + ma);
      await p.ev("document.getElementById('ab-clear').click()");
      await p.ev("(function(){ var i = document.getElementById('ab-q'); i.value = '无尽驱动'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const inf = await p.ev("({ n: document.querySelectorAll('#ab-table tbody tr:not([hidden])').length, d: (document.querySelector('#ab-table tbody tr:not([hidden]) .ab-desc') || {}).textContent, kind: (document.querySelector('#ab-table tbody tr:not([hidden]) td:nth-child(2)') || {}).textContent })");
      if (inf.n !== 1 || !/对破防中敌人伤害 \+50%/.test(inf.d || '') || !/极限技/.test(inf.kind || '')) throw new Error('「无尽驱动」应 1 条、极限技、说明来自 research/10：' + JSON.stringify(inf));
      await p.ev("document.getElementById('ab-clear').click()");
      const fold0 = await p.ev("({ open: document.getElementById('enemy').open, rows: document.querySelectorAll('#ab-other-table tbody tr').length })");
      if (fold0.open) throw new Error('敌方技能视图应默认折叠');
      await p.ev("document.getElementById('enemy').open = true");
      await sleep(150);
      const fo = await p.ev("({ rows: document.querySelectorAll('#ab-other-table tbody tr').length, shown: document.querySelector('[data-ab-ocount]').textContent, total: document.querySelector('[data-ab-ototal]').textContent, n: document.querySelector('[data-ab-enemy]').textContent })");
      if (fo.rows !== 963 || fo.shown !== '963' || fo.n !== '613') throw new Error('折叠视图应 963 行（敌方 613）：' + JSON.stringify(fo));
      await p.ev("(function(){ var s = document.getElementById('ab-ocat'); s.value = 'item'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const it = await p.ev("document.querySelectorAll('#ab-other-table tbody tr:not([hidden])').length");
      if (it !== 65) throw new Error('道具效果应 65 条，实际 ' + it);
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    const e = await open('abilities.html#a-500040', 1280, 900, false);
    try {
      await sleep(150);
      const t = await e.ev("({ open: document.getElementById('enemy').open, id: (document.getElementById('a-500040') || {}).id, hidden: (document.getElementById('a-500040') || {}).hidden, name: (document.querySelector('#a-500040 .ab-name b') || {}).textContent })");
      if (!t.open || t.hidden || t.name !== '斩击') throw new Error('#a-500040 直达应打开折叠视图并显示斩击：' + JSON.stringify(t));
      if (e.errors.length) throw new Error(e.errors.join('; '));
      return '689 行 / 折叠 963 行';
    } finally { await e.close(); }
  });

  await test('第五轮 · 装备全表：全部装备页签 456 行、部位筛选、按物攻排序、搜「诸神黄昏」2 行、类型待核 1 行、资料库数据口径 5 块', async () => {
    const p = await open('equipment.html', 1280, 900, false);
    try {
      const n = await p.ev("document.querySelectorAll('#g-table tbody tr').length");
      if (n !== 456) throw new Error('全部装备应 456 行，实际 ' + n);
      const hidden0 = await p.ev("document.getElementById('tab-all').hidden");
      if (!hidden0) throw new Error('「全部装备」页签不应是默认页签');
      await p.ev("document.querySelector('[role=tab][data-tab=all]').click()");
      const vis = await p.ev("({ hidden: document.getElementById('tab-all').hidden, hash: location.hash, sel: document.querySelector('[role=tab][data-tab=all]').getAttribute('aria-selected') })");
      if (vis.hidden || !vis.sel || vis.sel !== 'true') throw new Error('切到全部装备页签失败：' + JSON.stringify(vis));
      await p.ev("(function(){ var s = document.getElementById('g-slot'); s.value = '防具'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const ar = await p.ev("document.querySelectorAll('#g-table tbody tr:not([hidden])').length");
      if (ar !== 108) throw new Error('防具应 108 件，实际 ' + ar);
      await p.ev("document.getElementById('g-clear').click()");
      await p.ev("document.querySelector('#g-table th[data-key=atk] .th-sort').click()");
      await p.ev("document.querySelector('#g-table th[data-key=atk] .th-sort').click()");
      const top = await p.ev("({ name: document.querySelector('#g-table tbody tr:first-child .g-name b').textContent, atk: document.querySelector('#g-table tbody tr:first-child td:nth-child(4)').textContent, sort: document.querySelector('#g-table th[data-key=atk]').getAttribute('aria-sort') })");
      if (top.sort !== 'descending' || top.atk !== '288') throw new Error('按物攻降序第一行应是物攻 288 的最高武器，实际 ' + top.name + ' ' + top.atk + ' ' + top.sort);
      await p.ev("(function(){ var i = document.getElementById('g-q'); i.value = '诸神黄昏'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const rg = await p.ev("({ n: document.querySelectorAll('#g-table tbody tr:not([hidden])').length, src: Array.from(document.querySelectorAll('#g-table tbody tr:not([hidden]) .g-src')).map(function (c) { return c.textContent; }).join(' | ') })");
      if (rg.n !== 2 || !/最强装备|十二武具/.test(rg.src)) throw new Error('搜「诸神黄昏」应 2 行且带站内来源标记：' + JSON.stringify(rg));
      await p.ev("document.getElementById('g-clear').click()");
      await p.ev("(function(){ var s = document.getElementById('g-type'); s.value = 'none'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const tk = await p.ev("document.querySelector('#g-table tbody tr:not([hidden]) .g-name b').textContent");
      if (tk !== '深红烈焰皮甲') throw new Error('类型待核应只有深红烈焰皮甲，实际 ' + tk);
      await p.ev("document.getElementById('g-clear').click()");
      const acc = await p.ev("(function(){ var s = document.getElementById('g-src'); s.value = '饰品'; s.dispatchEvent(new Event('change', { bubbles: true })); return document.querySelectorAll('#g-table tbody tr:not([hidden])').length; })()");
      if (acc !== 78) throw new Error('来源「饰品表」应 78 件，实际 ' + acc);
      await p.ev("document.getElementById('g-clear').click()");
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    const l = await open('library.html', 1280, 900, false);
    try {
      const r = await l.ev("({ cards: document.querySelectorAll('#db-report .db-card').length, x: document.querySelectorAll('#db-report .db-x').length, ok: document.querySelectorAll('#db-report .table--db .tag-cyan').length, txt: document.querySelector('#db-report .db-x p').textContent, rows: document.querySelectorAll('#db-report .table--db tbody tr').length })");
      if (r.cards !== 3 || r.x !== 13 || r.rows < 25) throw new Error('资料库数据口径区块不对：' + JSON.stringify(r));
      if (!/完全对不上的名字 0 个/.test(r.txt) || !/完全不一致的 BOSS 0 个/.test(r.txt)) throw new Error('交叉校验结论文字不对：' + r.txt);
      if (l.errors.length) throw new Error(l.errors.join('; '));
      return '456 行 / 资料库 5 块';
    } finally { await l.close(); }
  });

  await test('第五轮 · 全站搜索新增三类：怪物 / 能力 / 装备都能搜到并指向存在的锚点', async () => {
    const p = await open('index.html', 1280, 900, false);
    try {
      const idx = await p.ev("window.FFRS.searchIndex()");
      const pick = t => idx.filter(e => e.type === t);
      const m = pick('怪物'), a = pick('能力'), g = pick('装备');
      if (m.length !== 413 || a.length !== 689 || g.length !== 563) throw new Error('索引数量不对：怪物 ' + m.length + ' 能力 ' + a.length + ' 装备 ' + g.length);
      const gil = m.filter(e => e.title === '吉尔伽美什')[0];
      if (!gil || !/^monsters\.html#m-\d+$/.test(gil.href)) throw new Error('怪物索引里的吉尔伽美什不对：' + JSON.stringify(gil));
      const en = a.filter(e => e.title === '无尽驱动')[0];
      if (!en || en.href !== 'abilities.html#a-401040') throw new Error('能力索引里的无尽驱动不对：' + JSON.stringify(en));
      const rg = g.filter(e => e.title === '诸神黄昏')[0];
      if (!rg || rg.href !== 'equipment.html#g-10199') throw new Error('装备索引里的诸神黄昏不对：' + JSON.stringify(rg));
      /* 真的搜一下：输入「吉尔伽美什」应出现怪物条目 */
      await p.ev("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))");
      await sleep(120);
      const typed = await p.ev("(function(){ var i = document.querySelector('dialog[open] input, #search-input, input[type=search]'); if (!i) return null; i.value = '吉尔伽美什'; i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()");
      await sleep(120);
      const shown = await p.ev("Array.from(document.querySelectorAll('dialog[open] [role=option], dialog[open] li, dialog[open] a')).map(function (n) { return n.textContent; }).filter(function (t) { return /吉尔伽美什/.test(t); }).slice(0, 6).join(' | ')");
      if (!/怪物/.test(shown)) throw new Error('搜索「吉尔伽美什」的结果里应有怪物图鉴条目：' + shown);
      if (p.errors.length) throw new Error(p.errors.join('; '));
      return '怪物 413 / 能力 689 / 装备 563（456 + 道具 107）';
    } finally { await p.close(); }
  });


  /* 第二十一轮：宝箱全清单（research/25 → gen/chests25.js）——章节页「宝箱」卡 + 收集清单「宝箱」页签 + 定位图 + 可错过表 */
  await test('第二十一轮 · 宝箱：章节页宝箱卡（通栏、单列，逐个走法 + 定位图 + 三种标记分得开 + 没截图的地点不挂占位框）、收集清单宝箱页签（219 / 51 / 8 章，勾选持久化且不进总进度；页签条 1280 与 1440 都是四列两排，不随字体换排）、可错过表 7 个、320 宽弹层工具栏两排且关闭按钮在弹层内', async () => {
    const CLEAR = 'try{localStorage.removeItem(FFRS.KEYS.ck)}catch(e){}';
    /* 站内数据：条数、分章、可错过、定位图 */
    const pc = await open('checklist.html', 1280, 900, false);
    let data = null;
    try { await sleep(600); data = JSON.parse(await pc.ev("JSON.stringify((function(){ var C = FFRS.D.chests25; var im = FFRS.D.images || {}; var shots = 0, miss = 0, tbd = 0, once = 0; C.places.forEach(function (p) { p.chests.forEach(function (x) { if (im['chest-shot-' + p.key.replace('chest-', '') + '-' + x.n]) shots++; if (x.miss) miss++; if (x.once) once++; if (x.tbd) tbd++; }); }); return { total: C.total, places: C.placeCount, byCh: C.byChapter.map(function (c) { return c.chapter + ':' + c.count + '/' + c.places; }), miss: miss, once: once, tbd: tbd, shots: shots, keys: Object.keys(im).filter(function (k) { return k.indexOf('chest-shot-') === 0; }).length, allHaveNote: C.places.every(function (p) { return p.chests.every(function (x) { return x.note && x.note.length >= 4; }); }), noImgSrc: C.places.some(function (p) { return p.chests.some(function (x) { return /ffresonance\.wiki/.test(JSON.stringify(x)); }); }) }; })())")); }
    finally { await pc.close(); }
    if (data.total !== 219 || data.places !== 51) throw new Error('宝箱条数 / 地点数不对：' + JSON.stringify(data));
    if (data.byCh.join(' ') !== '1:71/11 2:22/7 3:25/6 4:22/7 5:28/7 6:20/6 7:20/6 8:11/1') throw new Error('分章条数不对：' + data.byCh.join(' '));
    if (data.miss !== 7 || data.once !== 5 || data.tbd !== 0) throw new Error('可错过 / 一次性 / 待补的个数不对：' + data.miss + ' / ' + data.once + ' / ' + data.tbd);
    if (data.shots !== 186 || data.keys !== 186) throw new Error('定位图应为 186 张：清单 ' + data.keys + '，能对上宝箱的 ' + data.shots);
    if (!data.allHaveNote) throw new Error('有宝箱没写位置走法');
    if (data.noImgSrc) throw new Error('宝箱数据里有禁用来源');
    /* 章节页：第 1 章的宝箱卡 */
    const p1 = await open('chapter-1.html', 1280, 900, false, CLEAR);
    try {
      await sleep(600);
      const a = JSON.parse(await p1.ev("(function(){ var card = document.getElementById('ch-chests'); if (!card) return JSON.stringify({ card: false }); var r = card.getBoundingClientRect(), g = card.parentElement.getBoundingClientRect(); var miss = Array.from(card.querySelectorAll('li.is-miss')); return JSON.stringify({ card: true, first: card.parentElement.firstElementChild === card, full: Math.abs(r.width - g.width) < 2, rows: card.querySelectorAll('li.has-thumb').length, imgs: card.querySelectorAll('.slate-thumb.ph--img').length, ph: card.querySelectorAll('.slate-thumb:not(.ph--img)').length, miss: miss.length, missTags: miss.map(function (li) { return li.querySelector('.tag').textContent; }).join(','), tbd: Array.from(card.querySelectorAll('.col-chests__txt .tag')).filter(function (t) { return t.textContent === '走法待补'; }).length, fold: !!card.querySelector('details.fold'), cols: getComputedStyle(card.querySelector('.col-slate')).columnCount, tagCls: { miss: card.querySelectorAll('.tag--miss').length, once: card.querySelectorAll('.tag--once').length, tbd: card.querySelectorAll('.tag--tbd').length, hint: card.querySelectorAll('.col-chests__txt .tag--hint, .col-chests__txt .tag:not(.tag--miss):not(.tag--once):not(.tag--tbd)').length }, phBtn: card.querySelectorAll('button.slate-thumb--ph').length, phSpan: card.querySelectorAll('span.slate-thumb--ph').length, noshot: card.querySelectorAll('.is-noshot').length, noshotShown: Array.from(card.querySelectorAll('.is-noshot .slate-thumb--ph')).filter(function (x) { return getComputedStyle(x).display !== 'none'; }).length, noshotTxt: Array.from(card.querySelectorAll('.col-chests__noshot')).map(function (x) { return x.textContent; }).join('|'), missNum: (function(){ var ms = Array.from(card.querySelectorAll('li.is-miss .col-slate__n')), ok = card.querySelector('li:not(.is-miss) .col-slate__n'), tag = card.querySelector('.tag--miss'); if (!ms.length || !ok || !tag) return -1; var c = getComputedStyle(ms[0]).color; return ms.every(function (x) { return getComputedStyle(x).color === c; }) && c === getComputedStyle(tag).color && c !== getComputedStyle(ok).color ? ms.length : 0; })(), sum: (card.querySelector('.col-chests__fold summary') || { textContent: '' }).textContent, foldNoteInBody: !!card.querySelector('.col-chests__fold .spoil__body .col-chests__note'), title: card.querySelector('.col-card__title').textContent, link: card.querySelector('a.btn').getAttribute('href'), src: card.querySelector('.col-slate__src').textContent.slice(0, 30) }); })()"));
      if (!a.card || !a.first || !a.full) throw new Error('第 1 章没有宝箱卡，或没通栏 / 不在收集区最前：' + JSON.stringify(a));
      if (a.rows !== 71 || a.imgs !== 41 || a.ph !== 30) throw new Error('第 1 章宝箱卡行数 / 定位图数不对：' + JSON.stringify(a));
      if (a.miss !== 2 || a.missTags !== '可错过,可错过' || a.tbd !== 0 || !a.fold || a.cols !== 'auto') throw new Error('第 1 章宝箱卡的可错过 / 待补 / 折叠 / 单列不对：' + JSON.stringify(a));
      /* 第二十二轮审查：三种标记各自的类名与颜色不同、可错过的编号格子用警示色；没图的定位图位是不进 Tab 顺序的小标（不是按钮）；忘却之宫整个地点没图 → 不逐行挂小标，只写一句 */
      if (a.tagCls.miss !== 2 || a.tagCls.tbd !== 0 || a.tagCls.once !== 0 || a.tagCls.hint !== 0) throw new Error('宝箱卡的标记类名不对（可错过 / 一次性 / 待补应各有自己的类名）：' + JSON.stringify(a.tagCls));
      if (a.ph !== 30 || a.phSpan !== 30 || a.phBtn !== 0) throw new Error('没截图的宝箱应是 30 个不可点的小标（span），不是按钮：' + JSON.stringify({ ph: a.ph, span: a.phSpan, btn: a.phBtn }));
      if (a.noshot !== 1 || a.noshotShown !== 0 || !/没有定位截图/.test(a.noshotTxt) || !/25 个宝箱/.test(a.sum) || !/失忆公主/.test(a.sum) || a.foldNoteInBody) throw new Error('忘却之宫折叠：摘要应带「25 个宝箱」与地点说明，地点内不逐行挂小标、只写一句「没有定位截图」：' + JSON.stringify({ noshot: a.noshot, shown: a.noshotShown, txt: a.noshotTxt, sum: a.sum, body: a.foldNoteInBody }));
      if (a.missNum !== 2) throw new Error('可错过的宝箱行编号格子应带警示色：' + a.missNum);
      if (a.link !== 'checklist.html#tab-chest') throw new Error('宝箱卡的链接不对：' + a.link);
      /* 点开第一张定位图：同一套弹层，图注是宝箱 */
      await p1.ev("document.querySelector('#ch-chests .slate-thumb.ph--img').click()");
      await sleep(600);
      const lb = JSON.parse(await p1.ev("(function(){ var d = document.getElementById('shot-lb'); var im = d.querySelector('.shot-lb__img'); return JSON.stringify({ open: d.open, cap: d.querySelector('.shot-lb__cap').textContent, note: d.querySelector('.shot-lb__note').textContent, src: d.querySelector('.shot-lb__src').textContent, orig: d.querySelector('[data-zoom=orig]').getAttribute('href'), w: im.getAttribute('width') || String(im.naturalWidth), alt: im.alt }); })()"));
      if (!lb.open || lb.cap !== '第 1 章 格兰谢尔特 · 格兰谢尔特城 第 1 个宝箱（火遁卷轴·壹×2）' || lb.orig !== 'images/external/game8/chest-1-1-1.webp' || +lb.w < 1000) throw new Error('宝箱定位图弹层不对：' + JSON.stringify(lb));
      if (!/2 楼长廊的西端/.test(lb.note) || !/game8\.jp/.test(lb.src) || !/宝箱（火遁卷轴/.test(lb.alt)) throw new Error('弹层里的走法 / 来源 / 替代文字不对：' + JSON.stringify(lb));
      await p1.ev("document.getElementById('shot-lb').close()");
      await sleep(200);
      const foc = await p1.ev("JSON.stringify({ open: document.getElementById('shot-lb').open, back: document.activeElement && document.activeElement.classList.contains('slate-thumb') })");
      if (foc !== '{"open":false,"back":true}') throw new Error('关闭弹层后焦点没回到缩略图：' + foc);
      if (p1.errors.length) throw new Error(p1.errors.join('; '));
    } finally { await p1.close(); }
    /* 收集清单：宝箱页签 */
    const p = await open('checklist.html#tab-chest', 1280, 900, false, CLEAR);
    try {
      await sleep(600);
      const c = JSON.parse(await p.ev("(function(){ var t = document.getElementById('tab-chest'); var tabs = document.querySelector('[role=tablist]'); return JSON.stringify({ sel: document.getElementById('tabbtn-chest').getAttribute('aria-selected'), shown: !t.hidden, groups: t.querySelectorAll('.slate-ch').length, rows: t.querySelectorAll('li.has-thumb').length, imgs: t.querySelectorAll('.slate-thumb.ph--img').length, cells: t.querySelectorAll('label.cell').length, tabn: document.querySelector('[data-tabn=chest]').textContent, sum: document.querySelector('[data-sum-chest]').textContent, max: document.querySelector('[data-ckb=chest]').getAttribute('aria-valuemax'), ch1: document.querySelector('[data-chest-chn=\"1\"]').textContent, tabsWrap: tabs.classList.contains('tabs--wrap'), barH: tabs.offsetHeight, barDisp: getComputedStyle(tabs).display, barCols: getComputedStyle(tabs).gridTemplateColumns.split(' ').length, barOverflow: tabs.scrollWidth > tabs.clientWidth + 1, tabsRows: Math.round(Array.from(tabs.querySelectorAll('[role=tab]')).reduce(function (m, b) { return Math.max(m, b.getBoundingClientRect().top); }, 0) - Math.round(tabs.querySelector('[role=tab]').getBoundingClientRect().top)), lastVisible: tabs.lastElementChild.getBoundingClientRect().right <= innerWidth }); })()"));
      if (c.sel !== 'true' || !c.shown) throw new Error('带 #tab-chest 打开时宝箱页签没选中：' + JSON.stringify(c));
      if (c.groups !== 8 || c.rows !== 219 || c.imgs !== 186 || c.cells !== 219) throw new Error('宝箱页签的分组 / 行数 / 定位图数不对：' + JSON.stringify(c));
      if (c.tabn !== '0/219' || c.sum !== '0 / 219' || c.max !== '219' || c.ch1 !== '0 / 71') throw new Error('宝箱页签的计数不对：' + JSON.stringify(c));
      if (!c.tabsWrap || !c.lastVisible) throw new Error('收集清单的页签条没有换行 / 最后一个页签被挤出可视区：' + JSON.stringify(c));
      /* 页签条 1280：4 列格子两排（8 个页签 = 4 + 4，第二十六轮加了野外道具），不横向滚动；不随字体换排（格子里宽度与字体无关） */
      if (c.barDisp !== 'grid' || c.barCols !== 4 || c.barH < 100 || c.barH > 108 || c.barOverflow) throw new Error('1280 下页签条应是 4 列格子的两排（约 104px 高）、不横向滚动：' + JSON.stringify({ disp: c.barDisp, cols: c.barCols, h: c.barH, ov: c.barOverflow }));
      /* 勾选一个：页签计数、摘要、按章按地点都跟着变；总进度不动 */
      await p.ev("document.querySelector('#chest-groups details').open = true; document.querySelector('#chest-groups li.has-thumb label.cell').click()");
      await sleep(250);
      const k = JSON.parse(await p.ev("JSON.stringify({ tabn: document.querySelector('[data-tabn=chest]').textContent, sum: document.querySelector('[data-sum-chest]').textContent, ch1: document.querySelector('[data-chest-chn=\"1\"]').textContent, place: document.querySelector('[data-chest-place=\"chest-1-1\"]').textContent, pct: document.querySelector('[data-ckp=chest]').textContent, total: document.querySelector('[data-sum-done]').textContent + '/' + document.querySelector('[data-sum-total]').textContent, slate: document.querySelector('[data-tabn=slate]').textContent })"));
      if (k.tabn !== '1/219' || k.sum !== '1 / 219' || k.ch1 !== '1 / 71' || k.place !== '1 / 9' || k.pct !== '0' || k.total !== '0/189' || k.slate !== '0/99') throw new Error('勾选一个宝箱后的计数不对：' + JSON.stringify(k));
      /* 刷新后还在：同一标签页里重载后核对（2026-12-31 改。原来另开一个标签页读本机存储——CI 的无头 Chrome 上跨标签页
         读 file:// 的本机存储偶尔读到空的，本机读得到；第二十六轮那一项也是为此改的），等 219 个勾选框渲染出来再读；
         重载前先等这次勾选真正落到浏览器进程（见 waitStored），否则重页上刚写完就重载会读到空的 */
      if (!(await waitStored('"chest-1-1-1"'))) throw new Error('勾选的宝箱没有写进本机存储');
      await p.cdp.send('Page.reload', {});
      await sleep(400);
      for (let i = 0; i < 60 && (await p.ev("document.querySelectorAll('#chest-groups input[type=checkbox]').length")) !== 219; i++) await sleep(100);
      await sleep(200);
      const k2 = JSON.parse(await p.ev("JSON.stringify({ tabn: document.querySelector('[data-tabn=chest]').textContent, checked: document.querySelectorAll('#chest-groups input:checked').length, sum: document.querySelector('[data-sum-chest]').textContent })"));
      if (k2.tabn !== '1/219' || k2.checked !== 1 || k2.sum !== '1 / 219') throw new Error('刷新后宝箱勾选没保住：' + JSON.stringify(k2));
      /* 汇总里的「宝箱（单独计）」跳到页签：先切去石板碎片页签，再点宝箱回来 */
      await p.ev("document.querySelector('[data-goto=slate]').click()"); await sleep(200);
      await p.ev("document.querySelector('[data-goto=chest]').click()"); await sleep(200);
      const h = await p.ev("JSON.stringify({ sel: document.getElementById('tabbtn-chest').getAttribute('aria-selected'), hash: location.hash })");
      if (h !== '{"sel":"true","hash":"#tab-chest"}') throw new Error('摘要里的宝箱按钮没切到页签：' + h);
      await p.ev("try{localStorage.removeItem(FFRS.KEYS.ck)}catch(e){}");
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    /* 1440：栏宽到顶（772px），8 个页签也是 4 列格子两排（与 1280 一样约 104px；不随字体换排，首帧不跳） */
    const pw = await open('checklist.html#tab-chest', 1440, 900, false);
    try {
      await sleep(500);
      const w = JSON.parse(await pw.ev("JSON.stringify({ h: (function(){ var t = document.querySelector('[role=tablist]'); return t.offsetHeight; })(), disp: getComputedStyle(document.querySelector('[role=tablist]')).display, cols: getComputedStyle(document.querySelector('[role=tablist]')).gridTemplateColumns.split(' ').length, rows: (function(){ var ts = Array.from(document.querySelectorAll('[role=tablist] [role=tab]')); return Array.from(new Set(ts.map(function (b) { return Math.round(b.getBoundingClientRect().top); }))).length; })(), right: document.querySelector('[role=tablist]').lastElementChild.getBoundingClientRect().right <= innerWidth })"));
      if (w.disp !== 'grid' || w.cols !== 4 || w.rows !== 2 || w.h < 100 || w.h > 108 || !w.right) throw new Error('1440 下页签条应是 4 列格子两排（约 104px 高）：' + JSON.stringify(w));
    } finally { await pw.close(); }
    /* 320：弹层工具栏两排（缩放 … 关闭 / 还原 原图），关闭按钮完整落在弹层里、按钮 ≥44px；没被 overflow 切掉 */
    const p320 = await open('chapter-1.html', 320, 568, true);
    try {
      await sleep(500);
      await p320.ev("document.querySelector('#ch-chests .slate-thumb.ph--img').click(); 1");
      await sleep(500);
      const t = JSON.parse(await p320.ev("JSON.stringify((function(){ var dl = document.getElementById('shot-lb'); var r = dl.getBoundingClientRect(); function box(s){ var n = dl.querySelector(s); var b = n.getBoundingClientRect(); return { l: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height), txt: n.textContent }; } var tools = box('.shot-lb__tools'), aux = box('.shot-lb__aux'), x = box('.shot-lb__x'); return { open: dl.open, dl: { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom) }, tools: tools, aux: aux, x: x, inRow: Math.abs(x.t - tools.t) < 2, auxBelow: aux.t >= x.b - 1, sw: document.documentElement.scrollWidth }; })())"));
      if (!t.open || t.sw > 320 || t.dl.l < 0 || t.dl.r > 320) throw new Error('320 下弹层横向溢出：' + JSON.stringify(t));
      if (t.x.r > t.dl.r || t.x.l < t.dl.l || t.x.w < 44 || t.x.h < 44) throw new Error('320 下关闭按钮应完整落在弹层里且 ≥44px：' + JSON.stringify(t));
      if (!t.inRow || !t.auxBelow) throw new Error('320 下工具栏应是两排：缩放与关闭同一排、「还原 / 原图」在下一排：' + JSON.stringify(t));
      if (p320.errors.length) throw new Error(p320.errors.join('; '));
    } finally { await p320.close(); }
    /* 390：章节页宝箱卡一栏、页签页不横向滚动 */
    const m1 = await open('chapter-3.html', 390, 844, true);
    try {
      await sleep(500);
      const m = JSON.parse(await m1.ev("(function(){ var card = document.getElementById('ch-chests'); return JSON.stringify({ sw: document.documentElement.scrollWidth, cols: getComputedStyle(card.querySelector('.col-slate')).columnCount, rows: card.querySelectorAll('li.has-thumb').length, miss: card.querySelectorAll('li.is-miss').length, once: Array.from(card.querySelectorAll('.col-chests__txt .tag')).filter(function (t) { return t.textContent === '一次性区域'; }).length, out: Array.from(card.querySelectorAll('*')).filter(function (n) { return n.getBoundingClientRect().right > innerWidth + 1; }).length }); })()"));
      if (m.sw !== 390 || m.cols !== 'auto' || m.rows !== 25 || m.miss !== 3 || m.once !== 3 || m.out !== 0) throw new Error('390 下第 3 章宝箱卡不对：' + JSON.stringify(m));
      if (m1.errors.length) throw new Error(m1.errors.join('; '));
    } finally { await m1.close(); }
    const m2 = await open('checklist.html#tab-chest', 390, 844, true);
    try {
      await sleep(500);
      const m = JSON.parse(await m2.ev("JSON.stringify({ sw: document.documentElement.scrollWidth, out: Array.from(document.querySelectorAll('#tab-chest *')).filter(function (n) { return n.getBoundingClientRect().right > innerWidth + 1; }).length, cell: Math.round(document.querySelector('#chest-groups label.cell').getBoundingClientRect().width) })"));
      if (m.sw !== 390 || m.out !== 0 || m.cell < 44) throw new Error('390 下宝箱页签不对：' + JSON.stringify(m));
    } finally { await m2.close(); }
    /* 通关与奖杯页：可错过表写的是 7 个，带海滩 */
    const e = await open('endgame.html', 1280, 900, false);
    try {
      await sleep(500);
      const t = JSON.parse(await e.ev("JSON.stringify({ h: document.getElementById('missable-title').textContent, host: (document.getElementById('missable-host') || document.body).textContent.replace(/\\s+/g, ' ') })"));
      if (!/7 个宝箱/.test(t.h) || !/第 2 章开头的海滩/.test(t.host) || !/旧市区/.test(t.host) || !/燃烧中的格兰谢尔特城/.test(t.host)) throw new Error('可错过表不对：' + t.h + ' / ' + t.host.slice(0, 200));
      if (e.errors.length) throw new Error(e.errors.join('; '));
    } finally { await e.close(); }
    return '219 个 / 51 处 / 8 章，定位图 186，可错过 7（城堡 2 + 旧市区 3 + 海滩 2），走法待补 0（5 个已在第二十七轮补上走法）；第 1 章卡 71 行 41 图，390 一栏不横滚；勾选 1 → 1/219，总进度仍 0/189，刷新后仍在';
  });

  /* 第二十四轮：怪物图鉴配图——每种怪物要么有图（图标 / 首领截图 / 复用首领头图），要么标「图待补」，没有第三种状态 */
  await test('第二十四轮 · 怪物图鉴配图：413 行每行要么有图（378）要么标「图待补」（35）；列表 40px 小图落在格子里、无 alt，「图待补」小标 12px 与名字第一行同高；详情标题行里图在名字左边（图标 128px 原尺寸 / 战斗截图点开弹层看原图，无障碍名称说「战斗截图」/ 没图写图待补）；没图标的 boss 复用首领头图；390 图标并排 / 截图整宽不横滚，320 整块换行', async () => {
    const p = await open('monsters.html', 1280, 900, false);
    try {
      await sleep(900);
      const st = JSON.parse(await p.ev("(function(){ var rows = Array.from(document.querySelectorAll('#m-table tbody tr[data-m]')); var withImg = 0, tbd = 0, other = 0, altBad = [], kinds = { icon: 0, shot: 0, tbd: 0 }, outOfSlot = 0, tbdOff = 0, tbdFs = ''; var near = function (a, b) { return Math.abs(a - b) <= 1; }; rows.forEach(function (tr) { var ic = tr.querySelector('.m-ico'); if (!ic) { other++; return; } if (ic.classList.contains('ph--img')) { withImg++; kinds[ic.classList.contains('m-ico--icon') ? 'icon' : 'shot']++; var img = ic.querySelector('img'); if (!img || img.getAttribute('alt') !== '') altBad.push(tr.id); if (img) { var a = ic.getBoundingClientRect(), b = img.getBoundingClientRect(); if (!near(a.left, b.left) || !near(a.top, b.top) || !near(a.width, b.width) || !near(a.height, b.height)) outOfSlot++; } } else if (ic.classList.contains('m-ico--tbd') && ic.querySelector('.tag--none') && ic.querySelector('.tag--none').textContent === '图待补') { tbd++; kinds.tbd++; var tag = ic.querySelector('.tag--none'); var r = ic.getBoundingClientRect(), t = tag.getBoundingClientRect(); if (!near(r.top, t.top) || t.height > 22) tbdOff++; if (!tbdFs) tbdFs = getComputedStyle(tag).fontSize; } else other++; }); return JSON.stringify({ rows: rows.length, withImg: withImg, tbd: tbd, other: other, kinds: kinds, altBad: altBad.length, chipImg: document.querySelector('[data-m-img]').textContent, chipTbd: document.querySelector('[data-m-tbd]').textContent, slots: document.querySelectorAll('#m-table .m-ico[data-slot]').length, creditOk: document.querySelectorAll('#m-table .m-ico[data-credit]').length === document.querySelectorAll('#m-table .m-ico[data-credit] .ph__credit').length, outOfSlot: outOfSlot, tbdOff: tbdOff, tbdFs: tbdFs }); })()"));
      if (st.rows !== 413 || st.withImg + st.tbd !== 413 || st.other !== 0) throw new Error('每行应是「有图」或「图待补」两种之一，没有第三种：' + JSON.stringify(st));
      if (st.withImg !== 378 || st.tbd !== 35 || st.kinds.icon !== 332 || st.kinds.shot !== 46) throw new Error('有图 / 图待补 / 图标 / 截图的数目不对：' + JSON.stringify(st));
      if (st.chipImg !== '378' || st.chipTbd !== '35') throw new Error('页头「有图 / 图待补」计数不对：' + JSON.stringify(st));
      if (st.slots !== 378 || !st.creditOk) throw new Error('有图的行应带 data-slot 与署名：' + JSON.stringify(st));
      if (st.altBad) throw new Error('有图的行图不应带 alt（装饰性小图）：' + st.altBad + ' 行');
      /* 第二十五轮审查：40px 小图必须落在自己的格子里（第二十四轮的 bug：img 是 absolute 却没有定位的父级，贴到了名称格左上角、压到上一行）；
         「图待补」小标与名字第一行同高、12px 站内标签字号（原 10px） */
      if (st.outOfSlot) throw new Error('有 ' + st.outOfSlot + ' 行的小图没有落在 40px 格子里：' + JSON.stringify(st));
      if (st.tbdOff || st.tbdFs !== '12px') throw new Error('「图待补」小标应与格子顶边对齐、12px：' + JSON.stringify(st));
      /* 详情（第二十五轮审查后配图并进标题行：图是标题行的第一项、在名字左边；署名 / 图待补说明是名字块的第三行）：
         只有图标的（士兵 m-1）128px 图标、不是弹层按钮；有截图的（暗黑巴哈姆特 m-460）16:9 缩略图 + 弹层看原图；图待补的（灵魂 m-45）写「图待补」无图 */
      await p.ev("document.getElementById('m-1').click()"); await sleep(250);
      const d1 = JSON.parse(await p.ev("(function(){ var f = document.querySelector('#m-1-d .m-fig'); var head = document.querySelector('#m-1-d .m-detail__head'); var id = document.querySelector('#m-1-d .m-detail__id'); var a = f && f.getBoundingClientRect(), b = id && id.getBoundingClientRect(); return JSON.stringify({ ico: !!f && f.classList.contains('m-fig--ico'), img: !!(f && f.querySelector('img[width=\"128\"]')), cap: (document.querySelector('#m-1-d .m-fig__cap') || {}).textContent, btn: !!(f && f.querySelector('button.slate-thumb')), first: !!head && head.firstElementChild === f, idNext: !!id && id.previousElementSibling === f, sameLine: !!a && !!b && Math.abs(a.top - b.top) <= 1 && b.left > a.right, box: f ? getComputedStyle(f).borderTopWidth + '/' + getComputedStyle(f).boxShadow : '' }); })()"));
      if (!d1.ico || !d1.img || !/游戏内敌人图标/.test(d1.cap || '') || d1.btn) throw new Error('只有图标的怪物详情不对：' + JSON.stringify(d1));
      if (!d1.first || !d1.idNext || !d1.sameLine || d1.box !== '0px/none') throw new Error('详情里的图标应是标题行第一项、与名字块同一行、没有占位框描边 / 阴影：' + JSON.stringify(d1));
      await p.ev("document.getElementById('m-1').click(); document.getElementById('m-460').scrollIntoView(); document.getElementById('m-460').click()"); await sleep(600);
      const d2 = JSON.parse(await p.ev("(function(){ var f = document.querySelector('#m-460-d .m-fig'); var head = document.querySelector('#m-460-d .m-detail__head'); var b = f && f.querySelector('button.slate-thumb.ph--img'); return JSON.stringify({ shot: !!f && f.classList.contains('m-fig--shot'), btn: !!b, slot: b && b.getAttribute('data-slot'), cap: (document.querySelector('#m-460-d .m-fig__cap') || {}).textContent, first: !!head && head.firstElementChild === f, aria: b && b.getAttribute('aria-label'), alt: b && b.querySelector('img') && b.querySelector('img').getAttribute('alt') }); })()"));
      if (!d2.shot || !d2.btn || d2.slot !== 'enemy-shot-m-460' || !/game8\.jp/.test(d2.cap || '') || !d2.first) throw new Error('有战斗截图的怪物详情不对：' + JSON.stringify(d2));
      if (d2.aria !== '放大战斗截图：暗黑巴哈姆特（ダークバハムート）' || d2.alt !== '暗黑巴哈姆特（ダークバハムート）的战斗截图缩略图（日文界面）') throw new Error('战斗截图缩略图的无障碍名称应说「战斗截图」而不是「定位图」：' + JSON.stringify(d2));
      await p.ev("document.querySelector('#m-460-d .m-fig button.slate-thumb').click()"); await sleep(900);
      const lb = JSON.parse(await p.ev("(function(){ var d = document.getElementById('shot-lb'); var im = d.querySelector('.shot-lb__img'); return JSON.stringify({ open: d.open, cap: d.querySelector('.shot-lb__cap').textContent, src: d.querySelector('.shot-lb__src').textContent, orig: d.querySelector('[data-zoom=orig]').getAttribute('href'), w: (+(im.getAttribute('width') || 0)) || im.naturalWidth, alt: im.alt, label: d.getAttribute('aria-label'), stage: d.querySelector('.shot-lb__stage').getAttribute('aria-label') }); })()"));
      if (!lb.open || !/暗黑巴哈姆特.*战斗截图/.test(lb.cap) || !/images\/external\/game8\/enemy-shot-m-460\.webp/.test(lb.orig || '') || lb.w < 800) throw new Error('怪物截图弹层不对：' + JSON.stringify(lb));
      if (lb.alt !== '暗黑巴哈姆特（ダークバハムート）的战斗截图（日文界面）' || lb.label !== '战斗截图放大' || lb.stage !== '战斗截图，可缩放查看') throw new Error('弹层里的无障碍名称应说「战斗截图」：' + JSON.stringify(lb));
      await p.ev("document.getElementById('shot-lb').close(); document.getElementById('m-460').click(); document.getElementById('m-45').scrollIntoView(); document.getElementById('m-45').click()"); await sleep(400);
      const d3 = JSON.parse(await p.ev("(function(){ var f = document.querySelector('#m-45-d .m-fig--tbd'); var d = document.getElementById('m-45-d'); return JSON.stringify({ tbd: !!f, txt: f ? f.textContent : '', imgs: d.querySelectorAll('.m-fig img').length, inId: !!f && f.parentElement.classList.contains('m-detail__id'), figs: d.querySelectorAll('.m-detail__head > .m-fig').length }); })()"));
      if (!d3.tbd || !/图待补/.test(d3.txt) || d3.imgs !== 0) throw new Error('图待补的怪物详情不对：' + JSON.stringify(d3));
      if (!d3.inId || d3.figs !== 0) throw new Error('图待补的说明应在名字块里、标题行里没有图：' + JSON.stringify(d3));
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    /* 复用：常暗之维利亚斯（m-400）没有图标，行里与详情里都用首领头图 boss-veritas-dark */
    const p2 = await open('monsters.html', 1280, 900, false);
    try {
      await sleep(600);
      await p2.ev("document.getElementById('m-400').scrollIntoView(); document.getElementById('m-400').click()"); await sleep(400);
      const r = JSON.parse(await p2.ev("(function(){ var f = document.querySelector('#m-400-d .m-fig button.slate-thumb'); return JSON.stringify({ slot: f && f.getAttribute('data-slot'), row: document.querySelector('#m-400 .m-ico').getAttribute('data-slot') }); })()"));
      if (r.slot !== 'boss-veritas-dark' || r.row !== 'boss-veritas-dark') throw new Error('没有图标的 boss 应复用首领头图 boss-veritas-dark：' + JSON.stringify(r));
    } finally { await p2.close(); }
    /* 390：一行一图不撑破；详情里 128px 图标与名字块并排、截图整宽在名字上方、名字块与其他块左缘对齐 */
    const m = await open('monsters.html', 390, 844, true);
    try {
      await sleep(700);
      const x = JSON.parse(await m.ev("(function(){ var r = document.querySelector('#m-table .m-ico').getBoundingClientRect(); var i = document.querySelector('#m-table .m-ico img').getBoundingClientRect(); return JSON.stringify({ sw: document.documentElement.scrollWidth, ico: [Math.round(r.width), Math.round(r.height)], imgIn: Math.abs(r.left - i.left) <= 1 && Math.abs(r.top - i.top) <= 1 }); })()"));
      if (x.sw !== 390 || x.ico[0] !== 40 || x.ico[1] !== 40 || !x.imgIn) throw new Error('390 下怪物图鉴配图不对：' + JSON.stringify(x));
      const geo = JSON.parse(await m.ev("(async function(){ var out = {}; function open(id) { return new Promise(function (res) { var tr = document.getElementById(id); tr.click(); setTimeout(function () { res(document.getElementById(id + '-d')); }, 250); }); } function rect(el) { var r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; } var d1 = await open('m-1'); var f = d1.querySelector('.m-fig'), id = d1.querySelector('.m-detail__id'), st = d1.querySelector('.m-stats'); out.icon = { fig: rect(f), id: rect(id), stats: rect(st) }; out.iconSameLine = Math.abs(f.getBoundingClientRect().top - id.getBoundingClientRect().top) <= 1 && Math.abs(f.getBoundingClientRect().left - st.getBoundingClientRect().left) <= 1 && id.getBoundingClientRect().left > f.getBoundingClientRect().right; document.getElementById('m-1').click(); var d2 = await open('m-460'); var f2 = d2.querySelector('.m-fig'), id2 = d2.querySelector('.m-detail__id'), st2 = d2.querySelector('.m-stats'); out.shot = { fig: rect(f2), id: rect(id2), stats: rect(st2) }; out.shotStacked = f2.getBoundingClientRect().bottom <= id2.getBoundingClientRect().top + 1 && Math.abs(f2.getBoundingClientRect().width - st2.getBoundingClientRect().width) <= 2 && Math.abs(f2.getBoundingClientRect().left - st2.getBoundingClientRect().left) <= 1; document.getElementById('m-460').click(); return JSON.stringify(out); })()"));
      if (!geo.iconSameLine) throw new Error('390 下 128px 图标应与名字块并排、左缘与下面的数值块对齐：' + JSON.stringify(geo));
      if (!geo.shotStacked) throw new Error('390 下战斗截图应整宽在名字上方、左缘与下面的数值块对齐：' + JSON.stringify(geo));
      if (m.errors.length) throw new Error(m.errors.join('; '));
    } finally { await m.close(); }
    /* 320：图标放不下 → 整块换到名字上方；页头 chip 一行放不下就换行，不横滚 */
    const n = await open('monsters.html', 320, 700, true);
    try {
      await sleep(700);
      const y = JSON.parse(await n.ev("(async function(){ var tr = document.getElementById('m-1'); tr.click(); await new Promise(function (r) { setTimeout(r, 250); }); var d = document.getElementById('m-1-d'); var f = d.querySelector('.m-fig'), id = d.querySelector('.m-detail__id'); return JSON.stringify({ sw: document.documentElement.scrollWidth, figBottom: Math.round(f.getBoundingClientRect().bottom), idTop: Math.round(id.getBoundingClientRect().top), chips: Array.from(document.querySelectorAll('.page-head__meta .chip')).map(function (c) { return Math.round(c.getBoundingClientRect().height); }).join(','), chipWrap: document.querySelector('.page-head__meta').getBoundingClientRect().height > 40 }); })()"));
      if (y.sw !== 320 || y.figBottom > y.idTop + 1 || !y.chipWrap || y.chips.split(',').some(function (h) { return h !== '32'; })) throw new Error('320 下怪物图鉴配图不对：' + JSON.stringify(y));
      if (n.errors.length) throw new Error(n.errors.join('; '));
    } finally { await n.close(); }
    return '413 行 = 有图 378（图标 332 + 首领截图 46，其中 30 张是新增战斗截图、16 种复用首领头图）+ 图待补 35；小图都在 40px 格子里、小标 12px 顶边对齐；详情图标 128px / 截图弹层看原图 / 图待补 都在标题行里（图在名字左边、说明是第三行）；缩略图与弹层无障碍名称说「战斗截图」；复用 boss-veritas-dark；390 图标并排 / 截图整宽不横滚，320 整块换行、chip 换行不横滚';
  });

  await test('第八轮 · 对话选项：8 处（5 + 折叠 3）、勾选写入本机、合计与角色页永久加成同步', async () => {
    const p = await open('choices.html', 1280, 900, false);
    let c = null;
    try {
      const n = await p.ev("({ a: document.querySelectorAll('#choice-list .choice-card').length, b: document.querySelectorAll('#choice-spoiler .choice-card').length, open: document.getElementById('spoiler-choices').open, opts: document.querySelectorAll('#choice-1 .choice-opt').length, q: document.querySelectorAll('#quest-bonus tbody tr').length, ttl: document.querySelectorAll('#bonus-summary tbody tr').length })");
      if (n.a !== 5 || n.b !== 3 || n.open || n.opts !== 3 || n.q !== 8 || n.ttl !== 8) throw new Error('对话选项页结构不对：' + JSON.stringify(n));
      await p.ev("localStorage.removeItem('ffrs-choices'); document.querySelector('#choice-1 .choice-opt input').click()");
      await sleep(80);
      const st = await p.ev("(function(){ var v = JSON.parse(localStorage.getItem('ffrs-choices') || '{}'); var row = Array.from(document.querySelectorAll('#bonus-summary tbody tr')).filter(function (tr) { return /雷因/.test(tr.textContent); })[0]; return { c1: v['choice-1'], str: row ? row.children[3].textContent : '', lif: row ? row.children[1].textContent : '', checked: document.querySelectorAll('#choice-1 .choice-opt.is-checked').length }; })()");
      if (st.c1 !== 0 || st.checked !== 1 || st.str !== '+3' || st.lif !== '—') throw new Error('勾选雷因第 1 项后合计不对：' + JSON.stringify(st));
      await p.ev("document.querySelector('#quest-bonus tbody tr .ck--mini input').click()");
      await sleep(80);
      const st2 = await p.ev("(function(){ var v = JSON.parse(localStorage.getItem('ffrs-choices') || '{}'); var row = Array.from(document.querySelectorAll('#bonus-summary tbody tr')).filter(function (tr) { return /莉德/.test(tr.textContent); })[0]; return { q1: v['quest-1'], hp: row ? row.children[1].textContent : '', str: row ? row.children[3].textContent : '' }; })()");
      if (st2.q1 !== true || st2.hp !== '+100' || st2.str !== '+25') throw new Error('勾选莉德支线后合计不对：' + JSON.stringify(st2));
      if (p.errors.length) throw new Error(p.errors.join('; '));
      /* 角色页在对话选项页还开着的时候另开一个标签页读。原先先关掉对话选项页、再立刻开角色页，CI 上偶发角色页启动时读到的存储里没有勾选
         （run 52432470534：表格出来了、8 行都在，但雷因力量是「—」），像是刚写过的那个标签页一关，file:// 的存储区还在收尾。
         两个标签页同时开着就不经过那一步。
         角色页是重页，「永久加成合计」在页面启动时算一次，CI 上启动可能晚于 load + 300ms：轮询到表格出来为止（上限 5s）；
         表格出来但数值仍是「—」而本机存储里确有勾选时重载一次再读；仍不对才判失败，并把存储内容一起报出来。 */
      c = await open('characters.html', 1280, 900, false);
      const readPerm = "(function(){ var rows = Array.from(document.querySelectorAll('#char-permanent tbody tr')); var rain = rows.filter(function (tr) { return /雷因/.test(tr.textContent); })[0]; return { n: rows.length, str: rain ? rain.children[3].textContent : '', ls: localStorage.getItem('ffrs-choices') }; })()";
      const readSettled = async () => { let r = await c.ev(readPerm); for (let i = 0; r.n === 0 && i < 50; i++) { await sleep(100); r = await c.ev(readPerm); } return r; };
      let r = await readSettled();
      if ((r.n !== 8 || r.str !== '+3') && /"choice-1":0/.test(r.ls || '')) {
        let reloaded = false; c.cdp.on(m => { if (m.method === 'Page.loadEventFired') reloaded = true; });
        await c.cdp.send('Page.reload');
        const t0 = Date.now(); while (!reloaded && Date.now() - t0 < 15000) await sleep(100);
        await sleep(300);
        r = await readSettled(); r.reloaded = true;
      }
      if (r.n !== 8 || r.str !== '+3') throw new Error('角色页永久加成合计不对：' + JSON.stringify(r));
      if (c.errors.length) throw new Error(c.errors.join('; '));
      await c.ev("localStorage.removeItem('ffrs-choices')");
      return '5 + 3、8 条支线、合计同步';
    } finally { if (c) await c.close(); await p.close(); }
  });

  await test('第八轮 · 幻兵 MR 表：展开区 MR1–9 九行（含 MR4 AP+8、MR9 大师能力）、按 MR4 排序把 275 的两具排到最后', async () => {
    const p = await open('visions.html', 1280, 900, false);
    try {
      await p.ev("document.querySelector('#vision-grid details.fold summary').click()");
      const r = await p.ev("(function(){ var d = document.querySelector('#vision-grid details.fold[open] .table--mr9'); if (!d) return null; return { rows: d.querySelectorAll('tbody tr').length, ap: d.querySelectorAll('tr.mr9--ap').length, master: d.querySelectorAll('tr.mr9--master').length, first: d.querySelector('tbody tr td:last-child').textContent.slice(0, 30) }; })()");
      if (!r || r.rows !== 9 || r.ap !== 1 || r.master !== 0) throw new Error('MR 表结构不对（MR4 是 AP+8、MR9 是带 AP 的能力）：' + JSON.stringify(r));
      const mrTxt = await p.ev("(function(){ var d=document.querySelector('#vision-grid details.fold[open] .table--mr9'); var last=d.querySelector('tbody tr:last-child'); return { cut: d.textContent.indexOf('截断') >= 0, lastAp: (last.querySelector('.tag') || {}).textContent || '', lastDesc: ((last.querySelector('small') || {}).textContent || '').length }; })()");
      if (mrTxt.cut) throw new Error('MR 表里还有「截断」字样');
      if (!/AP$/.test(mrTxt.lastAp) || mrTxt.lastDesc < 3) throw new Error('MR9 行应显示能力 AP 与说明：' + JSON.stringify(mrTxt));
      await p.ev("(function(){ var s = document.getElementById('v-sort'); s.value = 'mr4'; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      await sleep(80);
      const last = await p.ev("Array.from(document.querySelectorAll('#vision-grid .vision-card:not([hidden])')).slice(-2).map(function (c) { return c.querySelector('.vision-card__name').textContent; }).sort().join(',')");
      if (last !== '萨菲罗斯,诺克提斯' && last !== '诺克提斯,萨菲罗斯') throw new Error('按 MR4 排序时 275 门槛的两具应排最后，实际最后两具：' + last);
      await p.ev("(function(){ var s = document.getElementById('v-sort'); s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true })); })()");
      if (p.errors.length) throw new Error(p.errors.join('; '));
      return 'MR1–9 九行、MR4 排序';
    } finally { await p.close(); }
  });

  await test('第八轮 · 首领打法要点与洞窟之主 15：首领卡带要点、难度说明、15 行表、竞技场 / 幻兽 / 终盘都有要点链接', async () => {
    const p = await open('bosses.html', 1280, 900, false);
    try {
      const r = await p.ev("({ tip: document.querySelectorAll('#b-belmodar-tips li').length, note: document.getElementById('tips-note-p').textContent, cv: document.querySelectorAll('#caves15-host tbody tr').length, gen: document.querySelectorAll('#caves15-general li').length, hp: (document.querySelector('#cave2 td:nth-child(4)') || {}).textContent })");
      if (r.tip < 2 || !/普通难度数值；轻松难度 HP 与破防槽约为 60%/.test(r.note)) throw new Error('首领页要点或难度说明不对：' + JSON.stringify(r).slice(0, 200));
      if (r.cv !== 15 || r.gen < 2) throw new Error('洞窟之主 15 表不对：' + JSON.stringify(r));
      if (!/45,500/.test(r.hp || '')) throw new Error('修格斯的 HP 应来自 research/20（45,500），实际 ' + r.hp);
      const tipsPage = await p.ev("window.FFRS.D.tips19.byBoss['end-8'] ? 1 : 0");
      if (!tipsPage) throw new Error('tips19 里没有欧米茄');
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    const c = await open('chapter-1.html', 1280, 900, false);
    try {
      const t = await c.ev("({ tip: document.querySelectorAll('#b-belmodar .boss-tips li').length, siren: document.querySelectorAll('#b-siren .boss-tips li').length, raider: document.querySelectorAll('#b-raider .boss-tips li').length })");
      if (t.tip < 2 || t.siren < 2 || t.raider < 2) throw new Error('章节页首领卡的要点不对：' + JSON.stringify(t));
      if (c.errors.length) throw new Error(c.errors.join('; '));
    } finally { await c.close(); }
    const a = await open('arena.html', 1280, 900, false);
    try {
      const l = await a.ev("({ rows: Array.from(document.querySelectorAll('tr[id^=\"battle-超上级-\"]')).filter(function (tr) { return tr.querySelector('a[href$=\"-tips\"]'); }).length, five: document.querySelectorAll('#battle-超上级-5 a[href$=\"-tips\"]').length })");
      if (l.rows !== 5) throw new Error('竞技场超上级 5 场应各有要点链接，实际 ' + JSON.stringify(l));
    } finally { await a.close(); }
    const e = await open('espers.html', 1280, 900, false);
    try {
      const l = await e.ev("({ rows: document.querySelectorAll('#esper-trials tbody tr[data-boss]').length, links: document.querySelectorAll('#esper-trials tbody tr[data-boss] a[href$=\"-tips\"]').length })");
      if (l.rows < 4 || l.links !== l.rows) throw new Error('幻兽试炼表应每行有要点链接：' + JSON.stringify(l));
    } finally { await e.close(); }
    const g = await open('endgame.html', 1280, 900, false);
    try {
      const l = await g.ev("({ rows: document.querySelectorAll('#eb-table tbody tr').length, links: document.querySelectorAll('#eb-table tbody tr a[href$=\"-tips\"]').length })");
      if (l.rows !== 8 || l.links !== 8) throw new Error('终盘 BOSS 8 行应各有要点链接：' + JSON.stringify(l));
      if (g.errors.length) throw new Error(g.errors.join('; '));
      return '要点 60 个首领、洞窟之主 15';
    } finally { await g.close(); }
  });

  await test('第八轮 · 洞窟之主勾选与奖杯进度、忘却之宫 25 宝箱高亮、术语繁中与实体名', async () => {
    const p = await open('checklist.html', 1280, 900, false);
    try {
      await p.ev("document.querySelector('[role=tab][data-tab=cave]').click()");
      const c = await p.ev("({ ck: document.querySelectorAll('#cave-list .ck').length, total: document.querySelector('[data-sum-total]').textContent, tr: document.querySelectorAll('#slate-chests25 tbody tr').length, next: document.querySelectorAll('#slate-chests25 tr.is-next').length, nxtCount: (document.querySelector('#slate-chests25 tr.is-next') || {}).getAttribute ? document.querySelector('#slate-chests25 tr.is-next').getAttribute('data-count') : null })");
      if (c.ck !== 15 || c.total !== '189' || c.tr !== 25 || c.next !== 1 || c.nxtCount !== '3') throw new Error('洞窟之主 / 宝箱结构不对：' + JSON.stringify(c));
      await p.ev("document.querySelector('#cave-list .ck input').click()");
      await sleep(100);
      const st = await p.ev("(function(){ var v = JSON.parse(localStorage.getItem(Object.keys(localStorage).filter(function (k) { return /ck|collect|ffrs/i.test(k); })[0] || 'x') || '{}'); var badge = document.querySelector('[data-cave-trophy=\"1\"]'); return { cave: document.querySelector('[data-sum-cave]').textContent, done: document.querySelector('[data-sum-done]').textContent, badge: badge ? badge.textContent : '' }; })()");
      if (st.cave !== '1 / 15' || st.done !== '1' || !/洞窟之主进度 1 \/ 15/.test(st.badge)) throw new Error('勾选后洞窟之主进度或奖杯旁进度不对：' + JSON.stringify(st));
      await p.ev("window.confirm = function () { return true; }; document.getElementById('ck-reset').click()");
      await sleep(100);
      /* 宝箱：勾 1 个石板后第一个宝箱（3 个）还没开，下一个仍是 3 */
      await p.ev("document.querySelector('[role=tab][data-tab=slate]').click(); document.querySelector('#slate-groups .cell input').click()");
      await sleep(100);
      const b2 = await p.ev("({ next: document.querySelectorAll('#slate-chests25 tr.is-next').length, count: (document.querySelector('#slate-chests25 tr.is-next') || {}).getAttribute ? document.querySelector('#slate-chests25 tr.is-next').getAttribute('data-count') : null, st: (document.querySelector('#slate-chests25 tr.is-next .chest25-st') || {}).textContent })");
      if (b2.next !== 1 || b2.count !== '3' || b2.st !== '下一个') throw new Error('1 个石板时下一个宝箱应仍是 3：' + JSON.stringify(b2));
      await p.ev("window.confirm = function () { return true; }; document.getElementById('ck-reset').click()");
      await sleep(100);
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    const l = await open('library.html', 1280, 900, false);
    try {
      const r = await l.ev("(function(){ var rows = Array.from(document.querySelectorAll('#glossary-table tbody tr')); var pd = rows.filter(function (tr) { return tr.firstChild.textContent === '破防'; })[0]; var ents = document.querySelectorAll('#tw-entities-host .tw-ent__list li').length; return { tw: pd ? pd.children[1].textContent : '', ents: ents, note: !!document.querySelector('#tw-entities-host .table-notes') }; })()");
      if (r.tw !== '擊潰' || r.ents !== 43 || !r.note) throw new Error('术语繁中或实体名不对：' + JSON.stringify(r));
      if (l.errors.length) throw new Error(l.errors.join('; '));
      return '洞窟之主 15、宝箱 25、繁中 43 个实体';
    } finally { await l.close(); }
  });

  await test('第八轮 · 装备全表（05）与道具页签、商店页 105 家与「哪里能买」', async () => {
    const p = await open('equipment.html', 1280, 900, false);
    try {
      const g = await p.ev("(function(){ var tr = document.getElementById('g-10100'); return { cells: tr ? tr.children.length : 0, txt: tr ? tr.textContent.slice(0, 120) : '', items: document.querySelectorAll('#items-host tbody tr').length, i1: !!document.getElementById('i-1') }; })()");
      if (g.cells !== 17 || !/21/.test(g.txt) || !/9/.test(g.txt) || g.items !== 107 || !g.i1) throw new Error('装备全表 / 道具行不对：' + JSON.stringify(g));
      await p.ev("document.querySelector('[role=tab][data-tab=items]').click()");
      await p.ev("(function(){ var i = document.getElementById('i-q'); i.value = 'Potion'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const it = await p.ev("({ n: document.querySelectorAll('#items-host tbody tr:not([hidden])').length, first: (document.querySelector('#items-host tbody tr:not([hidden]) .g-name b') || {}).textContent })");
      if (it.n < 1 || it.first !== '恢复药') throw new Error('道具按英文名搜 Potion 应命中恢复药：' + JSON.stringify(it));
      await p.ev("document.getElementById('i-clear').click()");
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    /* 手机 390 / 320：装备页 7 个页签两列四排（200px），带 #tab-xxx 直达时面板的落点应是 topbar 56 + 16 + 200 = 272
       （2026-12-31：原 190，首帧页签第一排被顶栏吃掉，再靠 JS 往下跳 82px） */
    for (const w of [390, 320]) {
      const m = await open('equipment.html#tab-ability', w, 844, true);
      try {
        await sleep(500);
        const r = JSON.parse(await m.ev("(function(){ document.documentElement.style.scrollBehavior = 'auto'; var pn = document.getElementById('tab-ability'); var tl = document.querySelector('[role=tablist]'); var bar = document.querySelector('.topbar'); pn.scrollIntoView({ block: 'start' }); var tb = tl.getBoundingClientRect(); return JSON.stringify({ sm: getComputedStyle(pn).scrollMarginTop, tlH: Math.round(tb.height), cols: getComputedStyle(tl).gridTemplateColumns.split(' ').length, tlTop: Math.round(tb.top), barB: Math.round(bar.getBoundingClientRect().bottom), pnTop: Math.round(pn.getBoundingClientRect().top) }); })()"));
        if (r.sm !== '272px' || r.tlH !== 200 || r.cols !== 2 || r.pnTop !== 272 || r.tlTop < r.barB + 15) throw new Error(w + ' 下装备页面板的落点应是 272（页签四排 200 + 顶栏 56 + 16）：' + JSON.stringify(r));
        if (m.errors.length) throw new Error(m.errors.join('; '));
      } finally { await m.close(); }
    }
    const s = await open('shops.html', 1280, 900, false);
    try {
      const n = await s.ev("({ cards: document.querySelectorAll('.shop-card').length, total: document.querySelector('[data-sh-total]').textContent, list: document.querySelectorAll('#sh-find-out .mute').length })");
      if (n.cards !== 105 || n.total !== '105') throw new Error('商店数量不对：' + JSON.stringify(n));
      await s.ev("(function(){ var i = document.getElementById('sh-q'); i.value = '恢复药'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
      const f = await s.ev("({ items: document.querySelectorAll('#sh-find-out .rev-item').length, first: (document.querySelector('#sh-find-out .rev-item__name') || {}).textContent, sh: document.querySelectorAll('#sh-find-out .rev-item:first-child li').length })");
      if (f.items < 1 || !/恢复药/.test(f.first || '') || f.sh < 5) throw new Error('哪里能买「恢复药」结果不对：' + JSON.stringify(f));
      await s.ev("document.getElementById('sh-q-clear').click()");
      await s.ev("(function(){ var c = document.getElementById('sh-ch'); c.value = '5'; c.dispatchEvent(new Event('change', { bubbles: true })); })()");
      const c5 = await s.ev("({ n: document.querySelector('[data-sh-count]').textContent, shown: Array.from(document.querySelectorAll('.shop-card:not([hidden])')).length })");
      if (Number(c5.n) < 5 || Number(c5.n) !== c5.shown) throw new Error('按第 5 章筛商店不对：' + JSON.stringify(c5));
      await s.ev("document.getElementById('sh-clear').click()");
      if (s.errors.length) throw new Error(s.errors.join('; '));
      return '456 + 道具 107、商店 105；手机装备页 7 个页签四排时面板落点 272';
    } finally { await s.close(); }
  });

  await test('第十二轮 · 难度切换（默认普通、记住选择；普通不显示提示条，换算说明收起可查；手机顶栏折叠成菜单）与怪物图鉴补录：倍率换算、换算值标注、图鉴补录与来源', async () => {
    const p = await open('monsters.html', 1280, 900, false);
    try {
      const d0 = await p.ev("({ cur: document.querySelector('.diff-switch__btn.is-cur').textContent, barHidden: document.getElementById('diff-bar').hidden, helpHidden: document.getElementById('diff-help').hidden, hpHead: document.querySelector('#m-table th[data-key=hp]').textContent, desk: getComputedStyle(document.getElementById('diff-cur')).display, seg: getComputedStyle(document.getElementById('diff-switch')).display })");
      if (d0.cur !== '普通' || !d0.barHidden || !d0.helpHidden || /换算值/.test(d0.hpHead)) throw new Error('默认应是普通难度：不标换算值、不显示提示条、换算说明收起：' + JSON.stringify(d0));
      if (d0.desk !== 'none' || d0.seg === 'none') throw new Error('1280 宽应显示分段控件、不显示折叠按钮：' + JSON.stringify(d0));
      /* 换算说明：点「换算说明」打开，三档倍率齐全；Esc 收起 */
      await p.ev("document.getElementById('diff-help-btn').click()");
      const h1 = await p.ev("(function(){ var h=document.getElementById('diff-help'); var r=h.getBoundingClientRect(); return { hidden: h.hidden, exp: document.getElementById('diff-help-btn').getAttribute('aria-expanded'), txt: h.textContent, right: r.right, vw: document.documentElement.clientWidth }; })()");
      if (h1.hidden || h1.exp !== 'true' || h1.right > h1.vw) throw new Error('换算说明没有打开或超出视口：' + JSON.stringify(h1).slice(0, 200));
      if (!/敌人 HP×0\.6×1×1\.6/.test(h1.txt) || !/破防槽×0\.4×1×1\.6/.test(h1.txt) || !/速度×0\.8×1×1\.4/.test(h1.txt) || !/我方受到的伤害×0\.6×1×1\.4/.test(h1.txt) || !/我方造成的伤害×1\.1×1×0\.8/.test(h1.txt) || !/精通点数 MRP×1×1×1\.5/.test(h1.txt) || !/经验值 \/ 金币×1×1×1/.test(h1.txt) || !/普通难度是基准/.test(h1.txt)) throw new Error('换算说明里的倍率表不对：' + h1.txt.slice(0, 260));
      await p.ev("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))");
      await sleep(60);
      const h2 = await p.ev("({ hidden: document.getElementById('diff-help').hidden, exp: document.getElementById('diff-help-btn').getAttribute('aria-expanded') })");
      if (!h2.hidden || h2.exp !== 'false') throw new Error('Esc 后换算说明应收起：' + JSON.stringify(h2));
      const bm = await p.ev("(function(){ var q=document.getElementById('m-q'); q.value='贝尔摩达'; q.dispatchEvent(new Event('input',{bubbles:true})); var tr=document.querySelector('#m-table tbody tr[data-m]:not([hidden])'); return { hp: tr.children[2].textContent, br: tr.children[3].textContent, n: document.querySelectorAll('#m-table tbody tr[data-m]:not([hidden])').length }; })()");
      if (bm.n !== 1 || bm.hp !== '2,000' || bm.br !== '145') throw new Error('普通难度贝尔摩达应 HP 2,000 / 破防槽 145：' + JSON.stringify(bm));
      await p.ev("document.querySelector('.diff-switch__btn[data-diff=hard]').click()");
      const d1 = await p.ev("(function(){ var tr=document.querySelector('#m-table tbody tr[data-m]:not([hidden])'); var bar=document.getElementById('diff-bar').textContent; return { barHidden: document.getElementById('diff-bar').hidden, barLines: Math.round(document.querySelector('#diff-bar .diff-bar__t').getBoundingClientRect().height), hp: tr.children[2].textContent, br: tr.children[3].textContent, bar: bar, cur: document.querySelector('.diff-switch__btn.is-cur').textContent, ls: localStorage.getItem('ffrs-difficulty'), head: document.querySelector('#m-table th[data-key=hp]').textContent, dataDiff: document.documentElement.getAttribute('data-diff') }; })()");
      if (d1.cur !== '专家' || d1.ls !== 'hard' || d1.dataDiff !== 'hard') throw new Error('切专家后选择没写本机：' + JSON.stringify(d1));
      if (d1.hp !== '3,200（换算值）' || d1.br !== '232（换算值）' || d1.head !== 'HP（换算值）') throw new Error('专家难度换算应 3,200 / 232 并标换算值：' + JSON.stringify(d1));
      if (d1.barHidden || !/专家难度/.test(d1.bar) || !/换算/.test(d1.bar) || d1.barLines > 30) throw new Error('专家难度应在顶部显示一行短提示（不超过一行）：' + JSON.stringify(d1).slice(0, 200));
      await p.ev("document.querySelector('#m-table tbody tr[data-m]:not([hidden])').click()");
      const dt = await p.ev("(function(){ var d=document.querySelector('tr.m-detail:not([hidden])'); var dd=Array.from(d.querySelectorAll('.m-stats div')).map(function(x){return x.textContent;}); return { stats: dd.join(' | '), xd: d.textContent.indexOf('两源不一致')>=0 }; })()");
      if (!/HP3,200换算值/.test(dt.stats.replace(/\s+/g,'')) || !/破防槽232换算值/.test(dt.stats.replace(/\s+/g,'')) || !/速度\d+换算值/.test(dt.stats.replace(/\s+/g,''))) throw new Error('详情数值没换算：' + dt.stats.slice(0, 260));
      await p.ev("document.querySelector('.diff-switch__btn[data-diff=easy]').click()");
      const d2 = await p.ev("(function(){ var tr=document.querySelector('#m-table tbody tr[data-m]:not([hidden])'); return { hp: tr.children[2].textContent, br: tr.children[3].textContent, bar: document.getElementById('diff-bar').textContent, barHidden: document.getElementById('diff-bar').hidden }; })()");
      if (d2.hp !== '1,200（换算值）' || d2.br !== '58（换算值）' || d2.barHidden || !/轻松难度/.test(d2.bar)) throw new Error('轻松难度换算应 1,200 / 58 并显示短提示：' + JSON.stringify(d2));
      await p.ev("document.querySelector('.diff-switch__btn[data-diff=normal]').click()");
      const d3 = await p.ev("(function(){ var tr=document.querySelector('#m-table tbody tr[data-m]:not([hidden])'); return { hp: tr.children[2].textContent, br: tr.children[3].textContent, barHidden: document.getElementById('diff-bar').hidden }; })()");
      if (d3.hp !== '2,000' || d3.br !== '145' || /换算值/.test(d3.hp) || !d3.barHidden) throw new Error('切回普通应恢复原值并收起提示条：' + JSON.stringify(d3));
      /* 提示条里的「换算说明」与「关闭」 */
      await p.ev("document.querySelector('.diff-switch__btn[data-diff=hard]').click()");
      await p.ev("document.getElementById('diff-bar-help').click()");
      const hb = await p.ev("document.getElementById('diff-help').hidden");
      if (hb) throw new Error('提示条里的「换算说明」没有打开说明');
      await p.ev("document.getElementById('diff-help-close').click()");
      await p.ev("document.getElementById('diff-bar-close').click()");
      const bc = await p.ev("({ barHidden: document.getElementById('diff-bar').hidden, hp: document.querySelector('#m-table tbody tr[data-m]:not([hidden])').children[2].textContent, helpHidden: document.getElementById('diff-help').hidden })");
      if (!bc.barHidden || !bc.helpHidden || !/换算值/.test(bc.hp)) throw new Error('关闭提示条后应只收起提示，换算继续：' + JSON.stringify(bc));
      await p.ev("document.querySelector('.diff-switch__btn[data-diff=normal]').click()");
      const bn = await p.ev("({ hp: document.querySelector('#m-table tbody tr[data-m]:not([hidden])').children[2].textContent, barHidden: document.getElementById('diff-bar').hidden })");
      if (bn.hp !== '2,000' || !bn.barHidden) throw new Error('再切回普通应恢复原值：' + JSON.stringify(bn));
      /* 图鉴补录：希瓦地点（攻略补录）、赫斯精锐士兵待补（图鉴无同名条目）、萨菲罗斯两源不一致、无掉落补「无」 */
      const openDetail = name => p.ev("(function(){ var q=document.getElementById('m-q'); q.value=" + JSON.stringify(name) + "; q.dispatchEvent(new Event('input',{bubbles:true})); var r=document.querySelector('#m-table tbody tr[data-m]:not([hidden])'); r.click(); var d=r.nextElementSibling && r.nextElementSibling.classList.contains('m-detail') ? r.nextElementSibling : document.getElementById(r.getAttribute('data-m')+'-d'); return d ? d.textContent : ''; })()");
      const fx = await openDetail('希瓦');
      if (!/密西迪亚（西南方冰封小岛）/.test(fx) || !/攻略补录/.test(fx) || !/幻兽试炼/.test(fx)) throw new Error('希瓦地点（攻略补录）显示不对：' + fx.slice(-300));
      const sd = await openDetail('士兵');
      if (!/没有可掉落的道具，也没有可偷窃的道具/.test(sd) || !/图鉴补录/.test(sd)) throw new Error('士兵无掉落补录显示不对：' + sd.slice(-400));
      const hs = await openDetail('赫斯精锐士兵');
      if (!/图鉴无同名条目/.test(hs)) throw new Error('赫斯精锐士兵应显示待补原因：' + hs.slice(-300));
      const nu = await openDetail('努奇');
      if (!/两源不一致/.test(nu) || !/掉落 \/ 偷窃：配置 魔雾特级以太、圣灵药 \/ 图鉴 魔雾特级以太/.test(nu)) throw new Error('努奇应显示掉落两源不一致：' + nu.slice(-400));
      await openDetail('萨菲罗斯');
      const sf = await p.ev("(function(){ var d=document.querySelector('tr.m-detail:not([hidden])'); var all=d.textContent; d.querySelectorAll('.m-variant').forEach(function(b){ b.click(); all += d.textContent; }); return all; })()");
      if (!/两源不一致/.test(sf) || !/破防槽：配置 1,350 \/ 图鉴 3,500/.test(sf)) throw new Error('萨菲罗斯某个变体应显示破防槽两源不一致');
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    /* 记住选择：设专家后新开页面仍是专家；首领表 / 首领卡 / 幻兽 / 终盘 / 洞窟之主都换算 */
    const p2 = await open('bosses.html', 1280, 900, false);
    try {
      const b0 = await p2.ev("({ cur: document.querySelector('.diff-switch__btn.is-cur').textContent, diff: document.documentElement.getAttribute('data-diff') })");
      if (b0.diff !== 'normal') throw new Error('上一页已切回普通，本页默认应普通：' + JSON.stringify(b0));
      await p2.ev("localStorage.setItem('ffrs-difficulty','hard')");
    } finally { await p2.close(); }
    const p3 = await open('bosses.html', 1280, 900, false);
    try {
      const r = await p3.ev("(function(){ var tr=document.getElementById('b-siren'); var cv=document.getElementById('cave1'); return { cur: document.querySelector('.diff-switch__btn.is-cur').textContent, gauge: tr ? tr.children[4].textContent : '', hp: tr ? tr.children[6].textContent : '', caveHp: cv ? cv.children[3].textContent : '', caveGauge: cv ? cv.children[4].textContent : '' }; })()");
      if (r.cur !== '专家' || r.gauge !== '880换算值' || r.hp !== '32,000换算值') throw new Error('开页读到专家且首领表应换算（塞壬 20,000 / 550 → 32,000 / 880）：' + JSON.stringify(r));
      if (r.caveHp !== '48,000换算值' || r.caveGauge !== '960换算值') throw new Error('洞窟之主表应换算：' + JSON.stringify(r));
      if (p3.errors.length) throw new Error(p3.errors.join('; '));
    } finally { await p3.close(); }
    const p4 = await open('chapter-1.html', 1280, 900, false);
    try {
      const c = await p4.ev("(function(){ var s=document.querySelector('#b-siren .boss-card__stats'); return s ? s.textContent : ''; })()");
      if (!/HP32,000换算值/.test(c.replace(/\s+/g, '')) || !/破防槽880换算值/.test(c.replace(/\s+/g, ''))) throw new Error('首领卡应换算（塞壬 20,000 / 550 → 32,000 / 880）：' + c.slice(0, 200));
      if (p4.errors.length) throw new Error(p4.errors.join('; '));
    } finally { await p4.close(); }
    const p5 = await open('espers.html', 1280, 900, false);
    try {
      const e = await p5.ev("(function(){ var c=document.getElementById('e-siren'); var b=c ? c.querySelector('.esper-card__battle').textContent : ''; var trs=Array.from(document.querySelectorAll('#esper-trials tr')).map(function(x){return x.textContent;}); return { b: b, trials: trs.join(' | ').slice(0, 200) }; })()");
      if (!/32,000/.test(e.b) || !/换算值/.test(e.b)) throw new Error('幻兽塞壬 HP 应换算为 32,000：' + JSON.stringify(e));
      if (p5.errors.length) throw new Error(p5.errors.join('; '));
    } finally { await p5.close(); }
    const p6 = await open('endgame.html', 1280, 900, false);
    try {
      const e = await p6.ev("(function(){ var tr=Array.from(document.querySelectorAll('#eb-table tbody tr')).filter(function(x){return /欧米茄/.test(x.textContent);})[0]; return tr ? tr.children[2].textContent : ''; })()");
      if (!/15,999,998/.test(e) || !/换算值/.test(e)) throw new Error('终盘 BOSS 表 HP 应换算：' + e);
      if (p6.errors.length) throw new Error(p6.errors.join('; '));
    } finally { await p6.close(); }
    const p7 = await open('library.html', 1280, 900, false);
    try {
      const l = await p7.ev("({ anchor: !!document.getElementById('db-diff'), txt: document.getElementById('db-report').textContent })");
      if (!l.anchor || !/难度倍率（research\/22 §一）/.test(l.txt) || !/HP 一致 57\/57/.test(l.txt) || !/缺地点的种 54 → 6/.test(l.txt) || !/图鉴补录（data\/derived\/bestiary-fill\.json）/.test(l.txt) || !/首领 MRP（精通点数）：图鉴变体值补 65 种 \/ 95 条/.test(l.txt)) throw new Error('资料库难度倍率 / 补录区块文字不对：' + l.txt.slice(-400));
      if (p7.errors.length) throw new Error(p7.errors.join('; '));
    } finally { await p7.close(); }
    /* 手机（390）：分段控件收进弹层，顶栏只留「难度 普通 ▾」；选档、关闭提示条、弹层里的换算说明 */
    const pm = await open('monsters.html', 390, 844, true);
    try {
      const v0 = await pm.ev("(function(){ var c=document.getElementById('diff-cur'); return { cur: getComputedStyle(c).display, sheet: getComputedStyle(document.getElementById('diff-sheet')).display, t: document.querySelector('.diff__cur-t').textContent, bar: document.getElementById('diff-bar').hidden, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, topH: document.querySelector('.topbar').getBoundingClientRect().height }; })()");
      /* 上一页（终盘 / 资料库那段）把本机难度留在了专家：折叠按钮应显示「专家」并有提示条 */
      if (v0.cur === 'none' || v0.sheet !== 'none' || v0.t !== '专家' || v0.bar) throw new Error('手机顶栏的难度折叠态不对（应显示上一页留下的专家）：' + JSON.stringify(v0));
      if (v0.sw > v0.cw + 1 || v0.topH > 60) throw new Error('手机顶栏横向溢出或被撑高：' + JSON.stringify(v0));
      await pm.ev("document.getElementById('diff-cur').click()");
      const v1 = await pm.ev("(function(){ var sh=document.getElementById('diff-sheet').getBoundingClientRect(); return { open: document.getElementById('diff').classList.contains('is-open'), exp: document.getElementById('diff-cur').getAttribute('aria-expanded'), sheet: getComputedStyle(document.getElementById('diff-sheet')).display, right: sh.right, left: sh.left, top: sh.top, btns: document.querySelectorAll('#diff-switch .diff-switch__btn').length }; })()");
      if (!v1.open || v1.exp !== 'true' || v1.sheet === 'none' || v1.btns !== 3 || v1.right > 390 || v1.left < 0) throw new Error('点开难度菜单后弹层应出现且在视口内：' + JSON.stringify(v1));
      /* 选「普通」：菜单收起、提示条消失、原值恢复 */
      await pm.ev("document.querySelector('.diff-switch__btn[data-diff=normal]').click()");
      await sleep(60);
      const vN = await pm.ev("(function(){ var tr=document.querySelector('#m-table tbody tr[data-m]:not([hidden])'); return { open: document.getElementById('diff').classList.contains('is-open'), sheet: getComputedStyle(document.getElementById('diff-sheet')).display, t: document.querySelector('.diff__cur-t').textContent, cur: document.querySelector('.diff-switch__btn.is-cur').textContent, bar: document.getElementById('diff-bar').hidden, ls: localStorage.getItem('ffrs-difficulty'), diff: document.documentElement.getAttribute('data-diff') }; })()");
      if (vN.open || vN.sheet !== 'none' || vN.t !== '普通' || vN.cur !== '普通' || !vN.bar || vN.ls !== 'normal' || vN.diff !== 'normal') throw new Error('手机选「普通」后菜单应收起、提示条消失：' + JSON.stringify(vN));
      /* 再点开 → 选「专家」 */
      await pm.ev("document.getElementById('diff-cur').click()");
      await pm.ev("document.querySelector('.diff-switch__btn[data-diff=hard]').click()");
      await sleep(60);
      const v2 = await pm.ev("(function(){ var bar=document.getElementById('diff-bar'); var r=bar.querySelector('.diff-bar__t').getBoundingClientRect(); return { open: document.getElementById('diff').classList.contains('is-open'), exp: document.getElementById('diff-cur').getAttribute('aria-expanded'), sheet: getComputedStyle(document.getElementById('diff-sheet')).display, t: document.querySelector('.diff__cur-t').textContent, cur: document.querySelector('.diff-switch__btn.is-cur').textContent, bar: bar.hidden, barText: bar.textContent, barH: r.height, ls: localStorage.getItem('ffrs-difficulty'), diff: document.documentElement.getAttribute('data-diff'), hp: (function(){ var q=document.getElementById('m-q'); q.value='贝尔摩达'; q.dispatchEvent(new Event('input',{bubbles:true})); return document.querySelector('#m-table tbody tr[data-m]:not([hidden])').children[2].textContent; })(), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }; })()");
      if (v2.open || v2.exp !== 'false' || v2.sheet !== 'none' || v2.t !== '专家' || v2.cur !== '专家' || v2.ls !== 'hard' || v2.diff !== 'hard') throw new Error('手机选「专家」后菜单应收起、状态写本机：' + JSON.stringify(v2).slice(0, 220));
      if (v2.bar || !/专家难度/.test(v2.barText) || !/换算/.test(v2.barText) || v2.barH > 30) throw new Error('手机下专家难度应显示一行短提示：' + JSON.stringify(v2).slice(0, 220));
      if (v2.hp !== '3,200（换算值）') throw new Error('手机下表格也应换算（贝尔摩达 3,200）：' + v2.hp);
      if (v2.sw > v2.cw + 1) throw new Error('手机下页面横向溢出：' + v2.sw + '/' + v2.cw);
      await pm.ev("document.getElementById('diff-bar-close').click()");
      const v3 = await pm.ev("document.getElementById('diff-bar').hidden");
      if (!v3) throw new Error('关闭后提示条应隐藏');
      await pm.ev("document.getElementById('diff-cur').click()");
      await pm.ev("document.getElementById('diff-help-btn').click()");
      const v4 = await pm.ev("(function(){ var h=document.getElementById('diff-help').getBoundingClientRect(); return { sheet: getComputedStyle(document.getElementById('diff-sheet')).display, help: !document.getElementById('diff-help').hidden, left: h.left, right: h.right, top: h.top, txt: document.getElementById('diff-help').textContent }; })()");
      if (v4.sheet !== 'none' || !v4.help || v4.left < 0 || v4.right > 390 || v4.top < 50 || !/×1\.6/.test(v4.txt)) throw new Error('手机弹层里的「换算说明」应全宽打开：' + JSON.stringify(v4).slice(0, 200));
      await pm.ev("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))");
      await sleep(60);
      const v5 = await pm.ev("({ helpHidden: document.getElementById('diff-help').hidden, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })");
      if (!v5.helpHidden || v5.sw > v5.cw + 1) throw new Error('Esc 后说明应收起且无横向溢出：' + JSON.stringify(v5));
      if (pm.errors.length) throw new Error(pm.errors.join('; '));
    } finally { await pm.close(); }
    /* 复位本机选择，别影响后面的测试 */
    const pr = await open('index.html', 1280, 900, false);
    try { await pr.ev("localStorage.setItem('ffrs-difficulty','normal')"); } finally { await pr.close(); }
    return '普通→专家 3,200/232→轻松 1,200/58；普通无提示条、换算说明按需展开；手机折叠菜单；首领表 / 首领卡 / 幻兽 / 终盘 / 洞窟之主换算；补录与两源不一致显示';
  });

  /* 排查（2b）：页内折叠（<details>）不记状态；锚点直达触发展开不写 localStorage（本站没有「带记忆的页内折叠」） */
  await test('页内折叠不写记忆：chapter-1.html#chapter-list 锚点直达会展开但不写 localStorage；无 hash 时保持收起', async () => {
    const CLR = 'try{localStorage.clear()}catch(e){}';
    const p = await open('chapter-1.html#chapter-list', 1280, 900, false, CLR);
    try {
      const st = await p.ev("(function(){ var d=document.getElementById('chapter-list'); return { open: d && d.open, keys: Object.keys(localStorage), n: localStorage.length }; })()");
      if (!st.open) throw new Error('#chapter-list 锚点直达没有展开 details');
      if (st.n !== 0) throw new Error('锚点展开 details 写了 localStorage：' + JSON.stringify(st.keys));
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    const p2 = await open('chapter-1.html', 1280, 900, false, CLR);
    try {
      const st2 = await p2.ev("(function(){ var d=document.getElementById('chapter-list'); return { open: d && d.open, n: localStorage.length }; })()");
      if (st2.open || st2.n !== 0) throw new Error('无 hash 时 chapter-list 应保持收起且不写存储：' + JSON.stringify(st2));
      if (p2.errors.length) throw new Error(p2.errors.join('; '));
    } finally { await p2.close(); }
    return '锚点展开 details 不写本机；无 hash 保持收起；全站 localStorage 只有主题 / 侧栏折叠 / 收集勾选 / 当前章节 / 难度 / 对话选项 / 谜题隐形道路 / 竞技场购物清单 8 个键，没有页内折叠记忆';
  });

  /* 第二十六轮：世界地图野外道具 94 个（9 个地区）——收集清单「野外道具」页签 + 章节页单独一张可折叠的「野外道具」卡；单独计、不进总进度 */
  await test('第二十六轮 · 野外道具 94 个：收集清单「野外道具」页签（7 章 9 地区 94 行、93 张定位图、1 个定位图待补靠左、12 个需要飞空艇含读屏文字；8 个页签 4 列两排；1280 / 1440 / 390 直达落点 = topbar + 16 + 页签条；1440 页头 chip 5 + 2 不随字体换排；1280×768 摘要完整可见）、勾选单独计不进总进度且刷新后仍在；第 1 章页单独的野外道具卡折叠 22 个（3 地区，需要飞空艇的弹层图注 / 说明写到飞空艇），390 / 320 折叠摘要两行、不横滚', async () => {
    const CLR = 'try{localStorage.removeItem(FFRS.KEYS.ck)}catch(e){}';
    /* 清单页的 219 + 94 行建得慢一点：等 #field-groups 的格子真的渲染出来再读（CI 机器上别靠固定等待） */
    async function ready(pg) {
      for (let i = 0; i < 60; i++) {
        const n = await pg.ev("document.querySelectorAll('#field-groups input[type=checkbox]').length");
        if (n === 94) return;
        await sleep(100);
      }
      throw new Error('野外道具页签的 94 个勾选框迟迟没渲染出来');
    }
    /* 直达链接的落点是一段平滑滚动（页面开了 scroll-behavior: smooth，约半秒）：等 scrollY 连续两次读数相同再量（第二十六轮审查） */
    async function settleScroll(pg) {
      let prev = -1;
      for (let i = 0; i < 30; i++) {
        const y = await pg.ev('window.pageYOffset');
        if (y === prev) return y;
        prev = y;
        await sleep(120);
      }
      return prev;
    }
    const p = await open('checklist.html#tab-field', 1280, 900, false, CLR);
    try {
      await ready(p); await settleScroll(p); await sleep(150);
      const c = JSON.parse(await p.ev("(function(){ var t = document.getElementById('tab-field'); var tabs = document.querySelector('[role=tablist]'); var ts = Array.from(tabs.querySelectorAll('[role=tab]')); var tops = ts.map(function (b) { return Math.round(b.getBoundingClientRect().top); }); var last = ts[ts.length - 1].getBoundingClientRect(); return JSON.stringify({ sel: document.getElementById('tabbtn-field').getAttribute('aria-selected'), shown: !t.hidden, tabs: ts.length, groups: t.querySelectorAll('.slate-ch').length, places: t.querySelectorAll('.slate-place').length, rows: t.querySelectorAll('li.has-thumb').length, imgs: t.querySelectorAll('.slate-thumb.ph--img').length, ph: t.querySelectorAll('.slate-thumb--ph').length, cells: t.querySelectorAll('label.cell').length, airT: t.querySelectorAll('.col-chests__txt .tag--once').length, tabn: document.querySelector('[data-tabn=field]').textContent, sum: document.querySelector('[data-sum-field]').textContent, ch1: document.querySelector('[data-field-chn=\\\"1\\\"]').textContent, g11: document.querySelector('[data-field-place=\\\"field-1-1\\\"]').textContent, g61: document.querySelector('[data-field-place=\\\"field-6-1\\\"]').textContent, disp: getComputedStyle(tabs).display, cols: getComputedStyle(tabs).gridTemplateColumns.split(' ').length, h: tabs.offsetHeight, tr: tops.filter(function (y, i) { return tops.indexOf(y) === i; }).length, lastOk: last.right <= innerWidth && last.bottom <= innerHeight + 10 }); })()"));
      if (c.sel !== 'true' || !c.shown) throw new Error('带 #tab-field 打开时野外道具页签没选中：' + JSON.stringify(c).slice(0, 300));
      if (c.tabs !== 8 || c.groups !== 7 || c.places !== 9 || c.rows !== 94 || c.imgs !== 93 || c.ph !== 1 || c.cells !== 94) throw new Error('野外道具页签的分组 / 地区 / 行数 / 定位图数不对：' + JSON.stringify(c).slice(0, 400));
      if (c.airT !== 12) throw new Error('「需要飞空艇」标记应为 12 个：' + c.airT);
      /* 勾选格的读屏文字里也写「需要飞空艇」（金色小标在格子外面，读屏只读得到格子自己的文字） */
      const airSr = await p.ev("Array.from(document.querySelectorAll('#tab-field label.cell .sr-only')).filter(function (s) { return /需要飞空艇/.test(s.textContent); }).length");
      if (airSr !== 12) throw new Error('需要飞空艇的 12 个勾选格，读屏文字里应都写到「需要飞空艇」：' + airSr);
      if (c.tabn !== '0/94' || c.sum !== '0 / 94' || c.ch1 !== '0 / 22' || c.g11 !== '0 / 11' || c.g61 !== '0 / 14') throw new Error('野外道具页签的计数不对：' + JSON.stringify(c).slice(0, 400));
      if (c.disp !== 'grid' || c.cols !== 4 || c.tr !== 2 || c.h < 100 || c.h > 108 || !c.lastOk) throw new Error('1280 下 8 个页签应是 4 列格子两排（约 104px 高）：' + JSON.stringify({ disp: c.disp, cols: c.cols, tr: c.tr, h: c.h, ok: c.lastOk }));
      /* 直达落点（第二十六轮审查）：面板按 scroll-margin-top 对齐时标签条正好在 topbar + 16 处，与 JS 校正一致；
         曾因 304 写在 @media 之后盖掉 176，落点离顶 304px、上方露出半句导语 */
      const land = JSON.parse(await p.ev("(function(){ var t = document.getElementById('tab-field'), tabs = document.querySelector('[role=tablist]'), bar = document.querySelector('.topbar'); return JSON.stringify({ smt: getComputedStyle(t).scrollMarginTop, tabsTop: Math.round(tabs.getBoundingClientRect().top), panelTop: Math.round(t.getBoundingClientRect().top), barH: bar.offsetHeight, tabsH: tabs.offsetHeight }); })()"));
      if (land.smt !== '176px' || Math.abs(land.tabsTop - (land.barH + 16)) > 1 || Math.abs(land.panelTop - (land.barH + 16 + land.tabsH)) > 1) throw new Error('1280 直达 #tab-field 的落点不对（标签条应在 topbar + 16、面板紧贴其下）：' + JSON.stringify(land));
      /* 勾选第 1 个：页签计数、摘要、按章按地区都跟着变；总进度不动 */
      await p.ev("document.querySelector('#field-groups details').open = true; document.querySelector('#field-groups li.has-thumb label.cell').click()");
      await sleep(250);
      const k = JSON.parse(await p.ev("(function(){ return JSON.stringify({ tabn: document.querySelector('[data-tabn=field]').textContent, sum: document.querySelector('[data-sum-field]').textContent, ch1: document.querySelector('[data-field-chn=\\\"1\\\"]').textContent, place: document.querySelector('[data-field-place=\\\"field-1-1\\\"]').textContent, pct: document.querySelector('[data-ckp=field]').textContent, total: document.querySelector('[data-sum-done]').textContent + '/' + document.querySelector('[data-sum-total]').textContent, slate: document.querySelector('[data-sum-slate]').textContent, chest: document.querySelector('[data-sum-chest]').textContent }); })()"));
      if (k.tabn !== '1/94' || k.sum !== '1 / 94' || k.ch1 !== '1 / 22' || k.place !== '1 / 11' || k.pct !== '1' || k.total !== '0/189' || k.slate !== '0 / 99' || k.chest !== '0 / 219') throw new Error('勾选一个野外道具后的计数不对：' + JSON.stringify(k));
      /* 刷新后还在：同一标签页里重载后计数应仍是 1/94；重载前先等这次勾选真正落到浏览器进程（见 waitStored） */
      if (!(await waitStored('"field-1-1-1"'))) throw new Error('勾选的野外道具没有写进本机存储');
      await p.cdp.send('Page.reload', {});
      await sleep(400);
      await ready(p);
      await sleep(200);
      const k2 = JSON.parse(await p.ev("(function(){ return JSON.stringify({ tabn: document.querySelector('[data-tabn=field]').textContent, checked: document.querySelectorAll('#field-groups input:checked').length, sum: document.querySelector('[data-sum-field]').textContent, sel: document.getElementById('tabbtn-field').getAttribute('aria-selected'), total: document.querySelector('[data-sum-done]').textContent + '/' + document.querySelector('[data-sum-total]').textContent }); })()"));
      if (k2.tabn !== '1/94' || k2.checked !== 1 || k2.sum !== '1 / 94' || k2.sel !== 'true' || k2.total !== '0/189') throw new Error('刷新后野外道具勾选没保住：' + JSON.stringify(k2));
      /* 摘要里的「野外道具（单独计）」按钮切到页签：先切去宝箱页签，再点它回来 */
      await p.ev("document.querySelector('[data-goto=chest]').click()"); await sleep(200);
      const s1 = await p.ev("document.getElementById('tabbtn-chest').getAttribute('aria-selected')");
      if (s1 !== 'true') throw new Error('摘要里的宝箱按钮没切到宝箱页签：' + s1);
      await p.ev("document.querySelector('[data-goto=field]').click()"); await sleep(250);
      const s2 = JSON.parse(await p.ev("(function(){ return JSON.stringify({ sel: document.getElementById('tabbtn-field').getAttribute('aria-selected'), hash: location.hash, sum: document.querySelector('[data-sum-field]').textContent }); })()"));
      if (s2.sel !== 'true' || s2.hash !== '#tab-field' || s2.sum !== '1 / 94') throw new Error('摘要里的野外道具按钮没切到页签：' + JSON.stringify(s2));
      await p.ev("try{localStorage.removeItem(FFRS.KEYS.ck)}catch(e){}");
      if (p.errors.length) throw new Error(p.errors.join('; '));
    } finally { await p.close(); }
    /* 1440（第二十六轮审查）：栏宽到顶 772px，直达 #tab-field 的落点同 1280（标签条在 topbar + 16、面板紧贴其下）；页头 7 个 chip 限宽 940 → 两种字体状态下都是 5 + 2 两排
       （曾落在栏宽 1096 的边上：网页字体换进来时先挤成一排、再换回两排，页头跳 40px、落点差 40px）。字体就绪前后各读一次，行数不变 */
    const CHIPS = "(function(){ var chips = Array.from(document.querySelectorAll('.page-head__meta .chip')); var first = chips[0].getBoundingClientRect().top; return JSON.stringify({ rows: new Set(chips.map(function (c) { return Math.round(c.getBoundingClientRect().top); })).size, row1: chips.filter(function (c) { return Math.abs(c.getBoundingClientRect().top - first) < 2; }).length }); })()";
    const pw = await open('checklist.html#tab-field', 1440, 900, false);
    try {
      await ready(pw);
      const chips0 = JSON.parse(await pw.ev(CHIPS));
      await settleScroll(pw); await sleep(150);
      await pw.ev('document.fonts && document.fonts.ready ? document.fonts.ready.then(function () { return 1; }) : 0');
      await sleep(200);
      const w = JSON.parse(await pw.ev("(function(){ var tabs = document.querySelector('[role=tablist]'), t = document.getElementById('tab-field'), bar = document.querySelector('.topbar'), meta = document.querySelector('.page-head__meta'); var ts = Array.from(tabs.querySelectorAll('[role=tab]')); return JSON.stringify({ disp: getComputedStyle(tabs).display, cols: getComputedStyle(tabs).gridTemplateColumns.split(' ').length, rows: Array.from(new Set(ts.map(function (b) { return Math.round(b.getBoundingClientRect().top); }))).length, h: tabs.offsetHeight, tabsTop: Math.round(tabs.getBoundingClientRect().top), panelTop: Math.round(t.getBoundingClientRect().top), barH: bar.offsetHeight, smt: getComputedStyle(t).scrollMarginTop, metaW: Math.round(meta.getBoundingClientRect().width), fonts: document.fonts ? document.fonts.status : 'none' }); })()"));
      const chips1 = JSON.parse(await pw.ev(CHIPS));
      if (w.disp !== 'grid' || w.cols !== 4 || w.rows !== 2 || w.h < 100 || w.h > 108) throw new Error('1440 下页签条应是 4 列格子两排（约 104px 高）：' + JSON.stringify(w));
      if (w.smt !== '176px' || Math.abs(w.tabsTop - (w.barH + 16)) > 1 || Math.abs(w.panelTop - (w.barH + 16 + w.h)) > 1) throw new Error('1440 直达 #tab-field 的落点不对（标签条应在 topbar + 16、面板紧贴其下）：' + JSON.stringify(w));
      if (w.metaW > 940 || [chips0, chips1].some(function (x) { return x.rows !== 2 || x.row1 !== 5; })) throw new Error('1440 下页头 7 个 chip 应限宽 940、字体就绪前后都是 5 + 2 两排：' + JSON.stringify({ metaW: w.metaW, fonts: w.fonts, before: chips0, after: chips1 }));
      if (pw.errors.length) throw new Error(pw.errors.join('; '));
    } finally { await pw.close(); }
    /* 1280×768（矮视口，第二十六轮审查）：侧栏摘要 8 行收紧（行高 36 / 行距 4）后整卡约 652px，粘住时底部的「重置全部进度」仍在可视区内 */
    const ph = await open('checklist.html', 1280, 768, false);
    try {
      await ready(ph);
      await ph.ev("document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 4000)"); await sleep(250);
      const s = JSON.parse(await ph.ev("(function(){ var card = document.querySelector('.check-summary .summary'), btn = document.getElementById('ck-reset'); return JSON.stringify({ rows: document.querySelectorAll('.summary__rows > li').length, cardH: Math.round(card.getBoundingClientRect().height), cardBottom: Math.round(card.getBoundingClientRect().bottom), btnBottom: Math.round(btn.getBoundingClientRect().bottom), vh: innerHeight, scrollY: Math.round(window.pageYOffset) }); })()"));
      if (s.scrollY < 1000) throw new Error('1280×768 下页面应已滚到摘要粘住的位置：' + JSON.stringify(s));
      if (s.rows !== 8 || s.cardH > 680 || s.btnBottom > s.vh) throw new Error('1280×768 下侧栏摘要（8 行）应完整落在可视区内、重置按钮可点：' + JSON.stringify(s));
    } finally { await ph.close(); }
    /* 第 1 章页：单独一张「野外道具」卡（通栏），默认折起来，摘要写 22 个 / 3 地区 / 需要飞空艇 3；展开后 22 行 22 张缩略图，点开是弹层；宝箱卡仍是 71 行 */
    const p1 = await open('chapter-1.html', 1280, 900, false);
    try {
      await sleep(600);
      const a = JSON.parse(await p1.ev("(function(){ var card = document.getElementById('ch-fields'); var cc = document.getElementById('ch-chests'); if (!card) return JSON.stringify({ d: false }); var d = card.querySelector('details.fold'); var sum = d ? d.querySelector('summary').textContent.replace(/\\s+/g, ' ') : ''; return JSON.stringify({ d: true, id: card.id, title: card.querySelector('.col-card__title').textContent.replace(/\\s+/g, ' '), open: d ? d.open : null, sum: sum, regs: card.querySelectorAll('.col-slate__region').length, rows: card.querySelectorAll('li.has-thumb').length, imgs: card.querySelectorAll('.slate-thumb.ph--img').length, ph: card.querySelectorAll('.slate-thumb--ph').length, air: card.querySelectorAll('.col-chests__txt .tag--once').length, places: card.querySelectorAll('.col-slate__notes').length, chestRows: cc ? cc.querySelectorAll('.col-chests li.has-thumb').length : -1, full: Math.round(card.getBoundingClientRect().width) }); })()"));
      if (!a.d || a.open !== false || a.regs !== 3 || a.rows !== 22 || a.imgs !== 21 || a.ph !== 1 || a.air !== 3 || a.places !== 3) throw new Error('第 1 章页的野外道具卡不对：' + JSON.stringify(a).slice(0, 400));
      if (!/野外道具/.test(a.title) || !/22 个/.test(a.title) || !/3 个地区/.test(a.title) || !/需要飞空艇 3/.test(a.title) || !/22 个/.test(a.sum)) throw new Error('第 1 章野外道具卡的标题 / 折叠摘要不对：' + a.title + ' | ' + a.sum.slice(0, 120));
      if (a.chestRows !== 71) throw new Error('宝箱卡行数应仍是 71（野外道具另起一张卡）：' + a.chestRows);
      /* 点开一个「需要飞空艇」的（第 1 章第 2 个：魔雾高级恢复药×2）：弹层图注与说明都写到飞空艇（第二十六轮审查：图注 / 读屏名称补上需要飞空艇，弹层多一句怎么捡） */
      await p1.ev("document.querySelector('#ch-fields details.fold').open = true; document.querySelector('#ch-fields li.is-air .slate-thumb.ph--img').click()");
      await sleep(500);
      const lb = JSON.parse(await p1.ev("(function(){ var dl = document.getElementById('shot-lb'); if (!dl || dl.hidden) return JSON.stringify({ open: false }); return JSON.stringify({ open: true, cap: dl.querySelector('.shot-lb__cap').textContent, note: dl.querySelector('.shot-lb__note').textContent, alt: dl.querySelector('.shot-lb__img').getAttribute('alt'), label: dl.getAttribute('aria-label') }); })()"));
      if (!lb.open) throw new Error('第 1 章野外道具定位图点了没开弹层');
      if (!/野外道具（魔雾高级恢复药×2），需要飞空艇$/.test(lb.cap) || !/闪光拾取点/.test(lb.note) || !/飞空艇/.test(lb.note) || !/需要飞空艇/.test(lb.alt) || lb.label !== '定位图放大') throw new Error('需要飞空艇的野外道具定位图弹层：图注 / 说明 / 无障碍名称不对：' + JSON.stringify(lb));
      if (p1.errors.length) throw new Error(p1.errors.join('; '));
    } finally { await p1.close(); }
    const p8 = await open('chapter-8.html', 1280, 900, false);
    try {
      await sleep(500);
      const n8 = await p8.ev("document.querySelectorAll('#ch-fields, .col-card--fields').length");
      if (n8 !== 0) throw new Error('第 8 章不应有野外道具卡：' + n8);
    } finally { await p8.close(); }
    /* 390：章节页展开野外道具卡不横滚；收集清单野外道具页签不横向滚动、编号格子 ≥44px */
    /* 手机上两种折叠摘要（第二十六轮审查）：第一行 = 标题 + 右侧的折叠箭头、第二行整宽说明；标题不撑出摘要（320 下曾因为 nowrap 撑出右缘 18px、箭头单独掉到最后一行） */
    const FOLD = "(function (sel) { var s = document.querySelector(sel + ' > summary'); if (!s) return JSON.stringify({ none: true }); var t = s.querySelector('.col-chests__sumt'), c = s.querySelector('.spoil__chev'), d = s.querySelector('.col-chests__sumd'); var tr = t.getBoundingClientRect(), cr = c.getBoundingClientRect(), sr = s.getBoundingClientRect(), dr = d.getBoundingClientRect(); return JSON.stringify({ sumW: Math.round(sr.width), titleRight: Math.round(tr.right), sumRight: Math.round(sr.right), titleTop: Math.round(tr.top), titleBottom: Math.round(tr.bottom), chevTop: Math.round(cr.top), descTop: Math.round(dr.top), disp: getComputedStyle(s).display }); })";
    function checkFold(label, f) {
      if (f.none || f.disp !== 'grid' || f.titleRight > f.sumRight || f.chevTop < f.titleTop - 1 || f.chevTop >= f.titleBottom || f.descTop < f.titleBottom) throw new Error(label + ' 的折叠摘要不对（第一行标题 + 箭头、第二行说明，标题不撑出摘要）：' + JSON.stringify(f));
    }
    const m1 = await open('chapter-1.html', 390, 844, true);
    try {
      await sleep(600);
      await m1.ev("document.getElementById('ch-fields').querySelector('details.fold').open = true"); await sleep(200);
      const m = JSON.parse(await m1.ev("(function(){ var card = document.getElementById('ch-fields'); return JSON.stringify({ sw: document.documentElement.scrollWidth, cols: getComputedStyle(card.querySelector('.col-slate')).columnCount, rows: card.querySelectorAll('li.has-thumb').length, out: Array.from(card.querySelectorAll('*')).filter(function (n) { return n.getBoundingClientRect().right > innerWidth + 1; }).length }); })()"));
      if (m.sw !== 390 || m.cols !== 'auto' || m.rows !== 22 || m.out !== 0) throw new Error('390 下第 1 章野外道具卡不对：' + JSON.stringify(m));
      checkFold('390 野外道具卡', JSON.parse(await m1.ev(FOLD + '(' + JSON.stringify('#ch-fields .col-fields__fold') + ')')));
      checkFold('390 宝箱卡（忘却之宫）', JSON.parse(await m1.ev(FOLD + '(' + JSON.stringify('#ch-chests .col-chests__fold') + ')')));
      if (m1.errors.length) throw new Error(m1.errors.join('; '));
    } finally { await m1.close(); }
    /* 320：同上两张折叠摘要不横滚、标题折行而不撑出 */
    const n1 = await open('chapter-1.html', 320, 568, true);
    try {
      await sleep(600);
      const sw = await n1.ev('document.documentElement.scrollWidth');
      if (sw !== 320) throw new Error('320 下第 1 章页出现横向滚动：scrollW ' + sw);
      checkFold('320 野外道具卡', JSON.parse(await n1.ev(FOLD + '(' + JSON.stringify('#ch-fields .col-fields__fold') + ')')));
      checkFold('320 宝箱卡（忘却之宫）', JSON.parse(await n1.ev(FOLD + '(' + JSON.stringify('#ch-chests .col-chests__fold') + ')')));
      if (n1.errors.length) throw new Error(n1.errors.join('; '));
    } finally { await n1.close(); }
    const m2 = await open('checklist.html#tab-field', 390, 844, true);
    try {
      await sleep(600); await ready(m2); await settleScroll(m2); await sleep(150);
      await m2.ev("document.querySelector('#field-groups details').open = true"); await sleep(150);
      const m = JSON.parse(await m2.ev("(function(){ var tabs = document.querySelector('[role=tablist]'), t = document.getElementById('tab-field'), bar = document.querySelector('.topbar'); var ts = Array.from(tabs.querySelectorAll('[role=tab]')); var ph = document.querySelector('#field-groups .slate-thumb--ph'); var pr = ph ? ph.getBoundingClientRect() : null, pl = ph ? ph.closest('li').getBoundingClientRect() : null; return JSON.stringify({ sw: document.documentElement.scrollWidth, out: Array.from(document.querySelectorAll('#tab-field *')).filter(function (n) { return n.getBoundingClientRect().right > innerWidth + 1; }).length, cell: Math.round(document.querySelector('#field-groups label.cell').getBoundingClientRect().width), smt: getComputedStyle(t).scrollMarginTop, tabsTop: Math.round(tabs.getBoundingClientRect().top), panelTop: Math.round(t.getBoundingClientRect().top), barH: bar.offsetHeight, tabsH: tabs.offsetHeight, rows: Array.from(new Set(ts.map(function (b) { return Math.round(b.getBoundingClientRect().top); }))).length, phW: pr ? Math.round(pr.width) : -1, phRight: pr ? Math.round(pr.right) : -1, liLeft: pl ? Math.round(pl.left) : -1, phTxt: ph ? ph.textContent : '' }); })()"));
      if (m.sw !== 390 || m.out !== 0 || m.cell < 44) throw new Error('390 下野外道具页签不对：' + JSON.stringify(m));
      if (m.rows !== 4 || m.smt !== '272px' || Math.abs(m.tabsTop - (m.barH + 16)) > 1 || Math.abs(m.panelTop - (m.barH + 16 + m.tabsH)) > 1) throw new Error('390 直达 #tab-field 的落点不对（两列四排的页签条应在 topbar + 16、面板紧贴其下，scroll-margin-top 272）：' + JSON.stringify(m));
      if (m.phW < 60 || m.phW > 140 || m.phRight > m.liLeft + 160 || m.phTxt !== '定位图待补') throw new Error('390 下「定位图待补」应是靠左、按内容宽的小标，不撑成一整条：' + JSON.stringify(m));
      if (m2.errors.length) throw new Error(m2.errors.join('; '));
    } finally { await m2.close(); }
    return '9 地区 94 个（93 图 + 1 待补），12 个需要飞空艇（小标 + 读屏文字都有）；勾选 1 → 1/94，总进度仍 0/189，刷新后仍在；第 1 章页单独野外道具卡 22 个 / 3 地区，宝箱卡仍 71 行，需要飞空艇的弹层图注 / 说明写到飞空艇；8 个页签 4 列两排，1280 / 1440 直达落点 = topbar + 16 + 两排（176）、390 = 272；1440 页头 chip 5 + 2 两排不随字体换排；1280×768 摘要完整可见；390 / 320 折叠摘要两行、定位图待补小标靠左；390 / 320 不横滚';
  });

  if (NET_ISSUES.length) {
    const uniq = Array.from(new Set(NET_ISSUES));
    uniq.slice(0, 20).forEach(x => console.log('  ✗ 网络请求：' + x));
    if (uniq.length > 20) console.log('  ✗ 网络请求：…另有 ' + (uniq.length - 20) + ' 处');
    fails.push('交互：网络请求（loadingFailed / 非 2xx、3xx / 落到站点目录之外）—— 共 ' + uniq.length + ' 处，例如 ' + uniq[0]);
  }
  return fails;
}

/* 读 assets/data/site.js 拿页面清单（沙盒执行，不依赖浏览器） */
function loadSite() {
  const vm = require('vm');
  const sb = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets', 'data', 'site.js'), 'utf8'), sb);
  return sb.window.FFRS_DATA;
}

/* 图位清单：docs/image-slots.md（给人看）与 docs/image-slots.json（给 tools/build-images.js 核对 key 用） */
function renderSlots(data, site) {
  const bySize = {}, keys = {};
  const lines = [];
  Object.keys(data).forEach(file => {
    const d = data[file];
    lines.push('## ' + d.title + '（`' + file + '`，' + d.slots.length + ' 处' + (d.slots.some(x => x.img) ? '，' + d.slots.filter(x => x.img).length + ' 处已有图' : '') + '）\n');
    lines.push('| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |');
    lines.push('| --- | --- | --- | --- | --- | --- | --- |');
    d.slots.forEach(x => {
      bySize[x.size] = (bySize[x.size] || 0) + 1;
      const k = keys[x.key] = keys[x.key] || { key: x.key, size: x.size, pages: [], img: x.img || '', credit: x.credit || '', where: x.where };
      if (!k.pages.includes(file)) k.pages.push(file);
      const used = x.img ? (x.img.indexOf('images/own/') === 0 ? '自己截的图' : x.img.indexOf('images/external/') === 0 && (x.credit || '').indexOf('©') !== 0 ? '攻略站图（' + x.credit + '）' : '官方图（' + x.credit + (x.src && x.src.indexOf('·') > 0 ? ' · ' + x.src.split('·').slice(1).join('·').trim() : '') + '）') : '**待补**';
      const name = x.key + (x.img ? '' : '.jpg（.png / .webp 也行）');
      lines.push('| ' + x.n + ' | ' + x.type + ' | ' + x.size + ' | ' + x.where + ' | ' + (x.cap || '—') + ' | ' + used + (x.img ? ' `' + x.img + '`' : '') + ' | `' + name + '` |');
    });
    lines.push('');
  });
  const sizes = Object.keys(bySize).sort((a, b) => bySize[b] - bySize[a]);
  const total = Object.values(bySize).reduce((a, b) => a + b, 0);
  const withImg = Object.values(keys).filter(k => k.img).length;
  const head = [
    '# 图位清单',
    '',
    '> 由 `node tools/check/run.js --slots` 从渲染后的页面导出，不要手改；页面或图片改动后重跑即可。同名的 `image-slots.json` 给 `tools/build-images.js` 核对图位 key 用。',
    '',
    '## 怎么放图',
    '',
    '1. 在下表找到图位的「放图用的文件名」（就是图位 key，加扩展名），把图片放进 `images/own/`。JPG、PNG、WebP 都行，子文件夹也可以，只认文件名。',
    '2. 运行 `node tools/build-images.js`：它会按图位尺寸生成压缩版到 `images/dist/`，并更新页面用的清单。原图不动。',
    '3. 刷新页面。没有放图的图位继续显示占位框；自己截的图优先于官方图。',
    '',
    '官方公开素材在 `images/official/`（清单见其中的 SOURCES.md），对应关系写在 `tools/images.config.js`；页面使用时标注 © SQUARE ENIX，来源页见资料库的「图片来源」。',
    '',
    '共 **' + total + '** 处图位（' + Object.keys(keys).length + ' 个不同的 key），其中 **' + withImg + '** 个 key 已有图片。占位框上写的比例与像素尺寸就是压缩版的尺寸。按尺寸汇总：',
    '',
    '| 尺寸 | 数量 |',
    '| --- | --- |'
  ];
  sizes.forEach(sz => head.push('| ' + sz + ' | ' + bySize[sz] + ' |'));
  head.push('');
  const json = JSON.stringify({ note: '由 tools/check/run.js --slots 导出：页面上全部图位 key、尺寸与当前使用的图', exported: new Date().toISOString().slice(0, 10), slots: Object.values(keys).sort((a, b) => a.key.localeCompare(b.key, 'en', { numeric: true })) }, null, 2) + '\n';
  return { md: head.join('\n') + '\n' + lines.join('\n'), json, credits: renderCredits(keys) };
}

/* 图片来源与许可清单：docs/image-credits.md（每个有图的图位一行：来源站 / 原始 URL / 用在哪页 / 许可） */
function renderCredits(keys) {
  let man = {};
  try {
    const vm = require('vm');
    const sb = { window: {} };
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets', 'data', 'gen', 'images.js'), 'utf8'), sb);
    man = (sb.window.FFRS_DATA && sb.window.FFRS_DATA.images) || {};
  } catch (e) { /* 没有清单就只写标题 */ }
  const cfg = require('../images.config');
  const sites = cfg.externalSites || {};
  const list = Object.keys(keys).map(k => ({ k, slot: keys[k], im: man[k] })).filter(x => x.im);
  const byCat = { official: [], external: [], own: [] };
  /* 攻略站截图 = external 且 credit 为「截图：…」；credit 以 © 开头的（SE 角色页立绘、PS 官方截图）都算官方公开素材 */
  const isGuide = im => (im.credit || '').indexOf('©') !== 0;
  list.forEach(x => { const o = x.im.origin === 'own' ? 'own' : x.im.origin === 'external' && isGuide(x.im) ? 'external' : 'official'; (byCat[o] = byCat[o] || []).push(x); });
  const L = [];
  L.push('# 图片来源与许可（image-credits）');
  L.push('');
  L.push('> 由 `node tools/check/run.js --slots` 自动生成，不要手改。逐张记录：图位 key → 原图 → 来源站 / 原始 URL → 用在哪些页面。');
  L.push('> 许可口径见 research/00-来源与术语.md §一（2026-12-28 更新）：官方公开素材 © SQUARE ENIX，版权归原作者所有；攻略站截图随站点公开上线、按原样公开，署名 + 侵删（如有侵权请联系删除：https://github.com/smy-101/ff-resonance/issues），逐张注明来源；ffresonance.wiki 图片禁用（站内不含该站图片）。');
  L.push('> 原图在 `images/official/`、`images/external/`（PS Store 官方截图 54 张的原始 URL 见 `images/external/ps/ps-urls.json`，编号总览 `images/external/ps/contact-sheet-*.png`）；页面用的是 `images/dist/` 压缩版。');
  L.push('');
  L.push('## 汇总');
  L.push('');
  L.push('| 分类 | 来源站 | 图位数 | 许可 / 使用范围 | 来源页 |');
  L.push('| --- | --- | --- | --- | --- |');
  const groups = {};
  list.forEach(x => { const cat = x.im.origin === 'own' ? '自己截的图' : x.im.origin === 'external' && isGuide(x.im) ? '攻略站截图' : '官方公开素材'; const gk = cat + '|' + (cat === '攻略站截图' ? x.im.site : cat === '自己截的图' ? 'own' : (x.im.source || '')); (groups[gk] = groups[gk] || []).push(x); });
  Object.keys(groups).sort().forEach(gk => {
    const [cat, site] = gk.split('|');
    const one = groups[gk][0].im;
    const st = site && sites[site] ? sites[site] : null;
    const lic = one.license || (cat === '自己截的图' ? '主人自己截的图' : 'Square Enix 官方公开素材 © SQUARE ENIX；版权归原作者所有');
    const url = (st && st.url) || one.sourceUrl || '';
    L.push('| ' + cat + ' | ' + (cat === '官方公开素材' ? (one.source || '官方公开素材') : st ? st.label : cat === '自己截的图' ? '—' : site) + ' | ' + groups[gk].length + ' | ' + lic + ' | ' + (url ? '<' + url + '>' : '—') + ' |');
  });
  L.push('');
  const table = arr => {
    const out = ['| 图位 | 页面 | 位置 | 原图 | 原始 URL / 来源页 | 备注（alt / 标题） |', '| --- | --- | --- | --- | --- | --- |'];
    arr.sort((a, b) => a.k.localeCompare(b.k)).forEach(x => {
      const im = x.im;
      const pages = (x.slot.pages || []).join('、');
      const urls = [];
      if (im.imgUrl) urls.push('<' + im.imgUrl + '>');
      if (im.page && im.page !== im.imgUrl) urls.push('页：<' + im.page + '>');
      if (!im.imgUrl && im.sourceUrl) urls.push('<' + im.sourceUrl + '>');
      const note = [im.title || '', im.alt || ''].filter(Boolean).join(' · ');
      out.push('| `' + x.k + '` | ' + pages + ' | ' + String(x.slot.where || '').replace(/\|/g, '\\|') + ' | `' + String(im.orig || '').replace(/^images\//, '') + '` | ' + (urls.join(' ') || '—') + ' | ' + note.replace(/\|/g, '\\|') + ' |');
    });
    return out;
  };
  L.push('## 官方公开素材（© SQUARE ENIX）');
  L.push('');
  L.push(...table(byCat.official || []));
  L.push('');
  L.push('## 攻略站截图（公开站含各攻略站截图，版权归原作者所有，如有侵权请联系删除）');
  Object.keys(sites).forEach(sk => {
    const arr = (byCat.external || []).filter(x => x.im.site === sk);
    if (!arr.length) return;
    const st = sites[sk];
    L.push('');
    L.push('### ' + st.label + '（' + (arr.length) + ' 个图位）');
    L.push('');
    L.push('- 来源页：<' + st.url + '>');
    L.push('- 许可 / 使用范围：' + st.license + '；页面图注「' + st.credit + '」');
    L.push('- 原图目录：`images/external/' + sk + '/`');
    L.push('');
    L.push(...table(arr));
  });
  if ((byCat.own || []).length) {
    L.push('');
    L.push('## 自己截的图（images/own/）');
    L.push('');
    L.push(...table(byCat.own));
  }
  L.push('');
  return L.join('\n');
}

main().catch(e => { console.error('✗ ' + e.message); process.exit(1); });
