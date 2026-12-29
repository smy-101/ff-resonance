#!/usr/bin/env node
/* =====================================================================
   tools/readme-shots.js —— README 用的页面截图（零依赖，只需要 Node ≥ 22 与本机 Chrome）
   ---------------------------------------------------------------------
   用无头 Chrome 对线上地址（默认）或本地目录截 4 张 1280 宽的视口截图，写到 docs/screenshots/，
   README.md 用相对路径引用（GitHub 上直接显示；webp，每张几十 KB）。
     home.webp             首页（顶部）
     bosses.webp           首领弱点表（停在「主线」表头，露出前几行）
     checklist-slate.webp  收集清单的「石板碎片」页签（页签条贴在顶栏下面）
     monsters.webp         怪物图鉴（筛选栏 + 列表前几行）

   - 用 tools/lib/chrome.js 启动自己的无头 Chrome：每次都是独立的临时配置目录，没有主人浏览器里的进度；
     截之前再把该源的本机存储清一遍（Storage.clearDataForOrigin），所以图里进度都是 0、默认深色主题、普通难度。
   - 逐屏滚到底让懒加载的图片都发请求、等 document.fonts.ready，再回到目标位置截。
   - docs/screenshots/ 只给 README 用，不在发布产物里（publish-prepare 只带页面、assets 与 images）。

   用法：node tools/readme-shots.js                       对线上地址截（https://smy-101.github.io/ff-resonance/）
         node tools/readme-shots.js --root _site          对本地发布目录以 file:// 截（离线时可换它）
         node tools/readme-shots.js --out docs/screenshots 输出目录（默认就是它）
   ===================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const LIB = require('./lib/chrome.js');

const ROOT = path.resolve(__dirname, '..');
const OPT = { url: 'https://smy-101.github.io/ff-resonance/', root: null, out: path.join(ROOT, 'docs', 'screenshots') };
let pending = null; /* 上一个不带 = 的选项名（--root / --url / --out），下一个参数是它的值 */
for (const a of process.argv.slice(2)) {
  const m = /^(--root|--url|--out)(?:=(.*))?$/.exec(a);
  if (m && m[2] !== undefined) OPT[m[1].slice(2)] = m[2];
  else if (m) pending = m[1].slice(2);
  else if (pending) { OPT[pending] = a; pending = null; }
  else { console.error('不认识的参数：' + a); process.exit(2); }
}
if (pending) { console.error('--' + pending + ' 后面要跟一个值'); process.exit(2); }
/* --root：站点根 = 该目录（file://），地址以分隔符结尾，下面直接拼页面文件名 */
if (OPT.root) OPT.url = LIB.fileUrl(path.resolve(OPT.root).replace(/[\\/]+$/, '') + path.sep);
if (!/[\\/]$/.test(OPT.url)) OPT.url += '/';

const W = 1280, H = 800;
const PAGES = [
  { file: 'index.html', out: 'home.webp', note: '首页' },
  { file: 'bosses.html', out: 'bosses.webp', note: '首领弱点表', anchor: 'table.table--boss', at: 150 },
  { file: 'checklist.html', out: 'checklist-slate.webp', note: '收集清单 · 石板碎片', tab: 'slate', anchor: '[role=tablist]', at: 68 },
  { file: 'monsters.html', out: 'monsters.webp', note: '怪物图鉴', anchor: '#m-table', at: 330 }
];

(async () => {
  fs.mkdirSync(OPT.out, { recursive: true });
  const b = await LIB.launch('ffrs-readme-shots-');
  try {
    for (const pg of PAGES) {
      const t = await (await fetch('http://127.0.0.1:' + b.port + '/json/new?about:blank', { method: 'PUT' })).json();
      const c = await LIB.CDP.connect(t.webSocketDebuggerUrl);
      try {
        const failed = [];
        c.on(m => { if (m.method === 'Network.loadingFailed' && !m.params.canceled) failed.push(m.params.errorText); });
        await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Network.enable');
        await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
        /* 双保险：清掉这个源的全部存储（进度 / 主题 / 难度） */
        let origin; try { origin = new URL(OPT.url).origin; } catch (e) { origin = null; }
        if (origin && origin !== 'null') await c.send('Storage.clearDataForOrigin', { origin, storageTypes: 'all' });
        let loaded = false; c.on(m => { if (m.method === 'Page.loadEventFired') loaded = true; });
        const t0 = Date.now();
        await c.send('Page.navigate', { url: OPT.url + pg.file });
        while (!loaded && Date.now() - t0 < 30000) await LIB.sleep(50);
        const ev = async e => { const r = await c.send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error('页面内执行出错：' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text)); return r.result.value; };
        await ev('document.fonts.ready.then(() => 1)');
        if (pg.tab) await ev("(function(){ var t=document.querySelector('[role=tab][data-tab=" + pg.tab + "]'); if (t) t.click(); return !!t; })()");
        /* 逐屏滚到底，让懒加载的图片都发请求；没发请求的懒加载图不会触发 load，所以等的时候加上限 */
        const full = await ev('document.documentElement.scrollHeight');
        for (let y = 0; y < full; y += H - 80) { await ev('window.scrollTo(0,' + y + ')'); await LIB.sleep(120); }
        await ev("(function(){ var ps=Array.from(document.images).filter(function (i) { return !i.complete; }).map(function (i) { return new Promise(function (r) { i.addEventListener('load', function () { r(1); }); i.addEventListener('error', function () { r(0); }); }); }); return Promise.race([Promise.all(ps), new Promise(function (r) { setTimeout(function () { r('timeout'); }, 6000); })]).then(function () { return 1; }); })()");
        await ev('document.fonts.ready.then(() => 1)');
        /* 回到目标位置：有 anchor 的页把它停在顶栏下面 at 像素处，其它页停在顶部 */
        const pos = pg.anchor ? await ev("(function(){ var t=document.querySelector(" + JSON.stringify(pg.anchor) + "); if (!t) return 0; return Math.max(0, Math.round(window.scrollY + t.getBoundingClientRect().top - " + pg.at + ")); })()") : 0;
        await ev('window.scrollTo(0,' + pos + ')');
        await LIB.sleep(700);
        const state = JSON.parse(await ev("JSON.stringify({ y: Math.round(window.scrollY), ls: localStorage.length, broken: Array.from(document.images).filter(function (i) { return i.complete && i.naturalWidth === 0; }).length, fonts: document.fonts.status })"));
        const shot = await c.send('Page.captureScreenshot', { format: 'webp', quality: 82, captureBeyondViewport: false });
        const buf = Buffer.from(shot.data, 'base64');
        const file = path.join(OPT.out, pg.out);
        fs.writeFileSync(file, buf);
        console.log('✓ ' + pg.out + '（' + pg.note + '）' + Math.round(buf.length / 1024) + ' KB · 滚动位置 ' + state.y + ' · 本机存储键 ' + state.ls + ' 个 · 坏图 ' + state.broken + ' · 字体 ' + state.fonts + (failed.length ? ' · 失败的请求 ' + failed.length : ''));
        if (failed.length || state.broken || state.ls || state.fonts !== 'loaded') process.exitCode = 1;
      } finally { c.close(); await fetch('http://127.0.0.1:' + b.port + '/json/close/' + t.id).catch(() => {}); }
    }
    console.log((process.exitCode ? '✗ 有问题，见上\n' : '') + '已写入 ' + path.relative(process.cwd(), OPT.out) + '/：' + PAGES.length + ' 张，' + W + '×' + H + '（对 ' + OPT.url + '）');
  } finally { await b.close(); }
})().catch(e => { console.error('✗ 截图失败：' + (e && e.stack || e)); process.exit(1); });
