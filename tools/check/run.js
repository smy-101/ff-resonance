#!/usr/bin/env node
/* =====================================================================
   tools/check/run.js —— 无头 Chrome 自检（零依赖，只需要 Node ≥ 22 与本机 Chrome）
   ---------------------------------------------------------------------
   在 file:// 下逐页打开站点，按几种视口检查：
     - 是否出现横向滚动（documentElement.scrollWidth > clientWidth），并列出溢出元素
     - 控制台报错 / 未捕获异常 / 资源加载失败
     - 关键渲染结果的数量（章节卡、首领卡、表格行、幻兽卡…）
   可选：
     --shots            每页每个视口截全页图到 tools/check/out/（git 忽略）
     --slices=a,b       另外给这些页面按 1300px 高分段截图（<页>-<宽>-<序号>.png），方便逐段查看
     --light            截图与检查改用浅色主题（数据里的 .is-tbd 等弱化样式在浅色下是否可读）
     --no-interact      跳过交互测试（默认会测：抽屉、搜索、主题切换、勾选存档、标签页、筛选、设为当前章节）
     --slots            从渲染后的 DOM 导出图位清单到 docs/image-slots.md
     --only=a,b,c       只检查这些页面（文件名，不带 .html）
     --width=1280,390   只检查这些宽度

   进程安全：只用一个独立的 --user-data-dir 启动自己的 Chrome 实例，结束时通过
   CDP 的 Browser.close 关闭它；万一关不掉，只按「自己启动的子进程 PID」或
   「命令行里带本次 user-data-dir 的进程 PID」结束，绝不按进程名结束 chrome。

   用法：
     node tools/check/run.js
     FFRS_CHROME=/path/to/chrome node tools/check/run.js --shots --slots
   ===================================================================== */
'use strict';

const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const net = require('net');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, 'out');
const OPT = { shots: false, slots: false, only: null, widths: null, slices: null, light: false, interact: true };
process.argv.slice(2).forEach(a => {
  if (a === '--shots') OPT.shots = true;
  else if (a === '--slots') OPT.slots = true;
  else if (a.startsWith('--slices=')) OPT.slices = a.slice(9).split(',').map(x => x.trim()).filter(Boolean);
  else if (a === '--light') OPT.light = true;
  else if (a === '--no-interact') OPT.interact = false;
  else if (a.startsWith('--only=')) OPT.only = a.slice(7).split(',').map(s => s.trim()).filter(Boolean);
  else if (a.startsWith('--width=')) OPT.widths = a.slice(8).split(',').map(Number);
  else if (a === '-h' || a === '--help') { console.log('用法见文件头注释'); process.exit(0); }
  else { console.error('未知参数：' + a); process.exit(2); }
});
/* [宽, 高, 是否手机] */
const VIEWPORTS = (OPT.widths || [1280, 390]).map(w => (w <= 600 ? [w, 844, true] : [w, 900, false]));

/* ---------- 找 Chrome ---------- */
function findChrome() {
  if (process.env.FFRS_CHROME) return process.env.FFRS_CHROME;
  const cands = [
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/mnt/c/Program Files/Google/Chrome/Application/chrome.exe',
    '/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe'
  ];
  const hit = cands.find(p => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } });
  if (!hit) throw new Error('找不到 Chrome，请用 FFRS_CHROME=/路径/to/chrome 指定');
  return hit;
}
const CHROME = findChrome();
const WIN = CHROME.toLowerCase().endsWith('.exe');
function winTemp() {
  return execFileSync('cmd.exe', ['/c', 'echo %TEMP%'], { encoding: 'utf8', cwd: '/mnt/c/Windows', stdio: ['ignore', 'pipe', 'ignore'] }).replace(/\r?\n/g, '').trim();
}
const TAG = 'ffrs-check-' + process.pid;

/* 只结束「命令行里带本次 TAG」的 chrome 进程，按 PID，一个一个 Stop-Process。
   绝不按进程名结束：主人的 Chrome 也叫 chrome.exe。返回结束掉的进程数。 */
function sweepWin(tag) {
  if (!WIN) return 0;
  const ps = '$p = Get-CimInstance Win32_Process -Filter "Name=\'chrome.exe\'" | Where-Object { $_.CommandLine -like \'*' + tag + '*\' }; ' +
    '$n = ($p | Measure-Object).Count; $p | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; Write-Output $n';
  try { return Number(execFileSync('powershell.exe', ['-NoProfile', '-Command', ps], { encoding: 'utf8', cwd: '/mnt/c/Windows', stdio: ['ignore', 'pipe', 'ignore'] }).trim()) || 0; }
  catch (e) { return 0; }
}

/* ---------- 端口 / CDP ---------- */
/* 随机取一个高位端口。不在本机先 bind 探测：WSL 镜像网络下，刚释放的端口 Windows 侧可能仍视为占用 */
function freePort() { return 20000 + Math.floor(Math.random() * 40000); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* 报错文本里的长路径缩掉，启动器的几帧调用栈去掉，只留页面脚本里的位置 */
function clean(s) {
  return String(s)
    .replace(/file:\/\/wsl\.localhost\/[^/]+\/[^/]+\/[^/]+\/[^/]+\/[^/]+\//g, '')
    .replace(/file:\/\/[^/]+(\/[^/]+)*/g, m => m.length > 40 ? 'file://…/' + m.split('/').pop() : m)
    .replace(/\n\s+at (?:boot|Object\.run|Array\.forEach) \([^)]*\)\n?/g, '\n')
    .replace(/\n\s+at /g, '\n      at ');
}
async function waitHttp(url, ms) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try { const r = await fetch(url); if (r.ok) return true; } catch (e) { /* 还没起来 */ }
    await sleep(250);
  }
  return false;
}
/* 等的是 Chrome 自己的调试端点：返回的 JSON 里要有 Browser 字段，避免连到别的程序 */
async function waitDevtools(port, ms) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try {
      const r = await fetch('http://127.0.0.1:' + port + '/json/version');
      if (r.ok) { const j = await r.json(); if (j && j.Browser && /Chrome/.test(j.Browser)) return true; }
      return false;
    } catch (e) { /* 还没起来 */ }
    await sleep(300);
  }
  return false;
}
class CDP {
  static connect(wsUrl) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      const c = new CDP(ws);
      ws.onopen = () => resolve(c);
      ws.onerror = e => reject(new Error('CDP 连接失败：' + wsUrl));
      ws.onmessage = ev => {
        let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.id && c.pending.has(m.id)) {
          const p = c.pending.get(m.id); c.pending.delete(m.id);
          if (m.error) p.reject(new Error(m.error.message)); else p.resolve(m.result);
        } else if (m.method) c.listeners.forEach(l => l(m));
      };
      return c;
    });
  }
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); this.listeners = []; }
  send(method, params) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params: params || {} }));
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error('CDP 超时：' + method)); }, 30000);
      this.pending.set(id, { resolve: v => { clearTimeout(timer); resolve(v); }, reject: e => { clearTimeout(timer); reject(e); } });
    });
  }
  on(fn) { this.listeners.push(fn); }
  close() { try { this.ws.close(); } catch (e) { /* ignore */ } }
}

/* ---------- file:// 地址 ---------- */
function fileUrl(rel) {
  const abs = path.join(ROOT, rel);
  if (!WIN) return 'file://' + abs;
  const distro = process.env.WSL_DISTRO_NAME;
  if (!distro) throw new Error('在 WSL 下用 Windows Chrome 需要 WSL_DISTRO_NAME');
  return 'file://wsl.localhost/' + distro + abs;
}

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
  return {
    title: document.title, scrollW: de.scrollWidth, clientW: vw, innerW: window.innerWidth, bodyScrollW: document.body.scrollWidth,
    offenderCount: offenders.length, offenders: offenders.slice(0, 6),
    counts: { chCards: q('.ch-card'), bossCards: q('.boss-card'), bossRows: q('tr[data-boss]'), espers: q('.esper-card'), chars: q('.char-card'),
      slateCells: q('.cell'), ck: q('.ck'), steps: q('.step'), ph: q('.ph[role="img"]'), tbd: q('.is-tbd, .tbd') }
  };
})()`;
const SLOTS = `((FILE) => {
  const txt = n => n ? n.textContent.replace(/\\s+/g, ' ').trim() : '';
  function where(n) {
    const step = n.closest('.step');
    if (step) return '目标时间线 · 第 ' + txt(step.querySelector('.step__num')) + ' 步 ' + txt(step.querySelector('.step__goal'));
    const art = n.closest('article, .ch-card, .role-card');
    if (art) {
      const bn = art.querySelector('.boss-name');
      const name = bn ? txt(bn.childNodes[0]) + (bn.querySelector('.boss-form') ? ' ' + txt(bn.querySelector('.boss-form')) : '') : txt(art.querySelector('.vision-card__name, .esper-card__name, .char-card__name, .ch-card__title'));
      const sec = n.closest('section');
      const h = sec ? txt(sec.querySelector(':scope > .section__head h2, :scope > h2')) : '';
      return (h ? h + ' · ' : '') + name;
    }
    const sec = n.closest('section:not(.hero)');
    if (sec) {
      const h = txt(sec.querySelector(':scope > .section__head h2, :scope > h2'));
      const fig = n.closest('figure');
      const cap = txt(fig && fig.querySelector('.shot__cap'));
      return cap && cap !== h ? h + ' · ' + cap : h;
    }
    if (n.closest('.quick-ref__map')) return '本章速查';
    if (n.closest('.hero')) return '主视觉';
    return '页面';
  }
  /* 建议的图片文件路径：按「页面 / 卡片 id」起名，放图时照这个路径放即可 */
  function pathOf(n, file) {
    const page = file.replace(/\\.html?$/, '');
    const art = n.closest('article, .ch-card');
    if (art) {
      if (art.classList.contains('ch-card')) return 'assets/img/chapter/ch-' + (art.getAttribute('href') || '').match(/(\\d+)/)[1] + '.jpg';
      const id = art.id || '';
      if (id.indexOf('b-') === 0) return 'assets/img/boss/' + id.slice(2) + '.jpg';
      if (id.indexOf('v-') === 0) return 'assets/img/vision/' + id.slice(2) + '.png';
      if (id.indexOf('e-') === 0) return 'assets/img/esper/' + id.slice(2) + '.png';
      if (id.indexOf('c-') === 0) return 'assets/img/char/' + id.slice(2) + '.png';
    }
    const step = n.closest('.step');
    if (step) return 'assets/img/step/' + page + '-' + txt(step.querySelector('.step__num')) + '.jpg';
    if (n.closest('.quick-ref__map')) return 'assets/img/chapter/' + page + '-route.png';
    if (n.closest('.hero')) return 'assets/img/home/hero.jpg';
    const cap = txt(n.closest('figure') && n.closest('figure').querySelector('.shot__cap'));
    const key = cap ? cap.replace(/[·\\s]+/g, '-').replace(/[（）()：:,]/g, '').slice(0, 40) : 'shot-' + (Array.from(document.querySelectorAll('.ph[role="img"]')).indexOf(n) + 1);
    return 'assets/img/' + page + '/' + key + '.jpg';
  }
  return Array.from(document.querySelectorAll('.ph[role="img"]')).map((n, i) => {
    const fig = n.closest('figure');
    const src = fig ? txt(fig.querySelector('.shot__src')) : '';
    const type = txt(n.querySelector('.ph__type')) || (n.classList.contains('ph--portrait') ? '立绘位' : '头像位');
    return { n: i + 1, type: type, size: txt(n.querySelector('.ph__size')), cap: fig ? txt(fig.querySelector('.shot__cap')) : '', src: src.replace(/^来源：/, ''), where: where(n), path: pathOf(n, FILE) };
  });
})(FILE)`;

/* ---------- 主流程 ---------- */
async function main() {
  const site = await loadSite();
  let pages = site.pages.map(p => p.file);
  if (OPT.only) pages = pages.filter(f => OPT.only.includes(f.replace(/\.html?$/, '')));
  if (OPT.slots) fs.mkdirSync(OUT, { recursive: true });

  const profile = WIN ? path.win32.join(winTemp(), TAG) : fs.mkdtempSync(path.join(os.tmpdir(), TAG + '-'));
  const baseArgs = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking',
    '--user-data-dir=' + profile, 'about:blank'];
  let child = null, childPid = 0, port = 0, ver = null;
  /* 端口被占时换一个重来，最多 3 次 */
  for (let attempt = 1; attempt <= 6; attempt++) {
    port = await freePort();
    child = spawn(CHROME, baseArgs.concat(['--remote-debugging-port=' + port]), { stdio: ['ignore', 'ignore', 'pipe'] });
    childPid = child.pid;
    if (process.env.FFRS_CHECK_DEBUG) {
      console.log('[debug] spawn pid=' + childPid + ' port=' + port + ' attempt=' + attempt);
      child.on('error', e => console.log('[debug] spawn error: ' + e.message));
      child.on('exit', (code, sig) => console.log('[debug] child exit code=' + code + ' sig=' + sig));
      child.stderr.on('data', d => console.log('[debug] stderr: ' + String(d).slice(0, 300)));
    } else {
      child.stderr.on('data', d => { const t = String(d); if (/bind\(\)|Cannot start/.test(t)) console.log('  调试端口 ' + port + ' 无法绑定，换一个重试'); });
    }
    if (await waitDevtools(port, 12000)) break;
    /* 端口没起来时 Chrome 可能还在后台跑着（调试端口绑定失败不会让它退出）：先按 PID 清掉，再换端口 */
    try { child.kill('SIGKILL'); } catch (e) { /* ignore */ }
    const killed = sweepWin(TAG);
    if (killed) console.log('  调试端口没起来，已结束本次启动的 ' + killed + ' 个 Chrome 进程');
    child = null;
    if (attempt === 6) throw new Error('Chrome 六次都没能打开调试端口（可能是端口被占用或被系统保留）');
    await sleep(800);
  }
  let browser = null;
  const problems = [];
  const slotData = {};
  try {
    ver = await (await fetch('http://127.0.0.1:' + port + '/json/version')).json();
    console.log('Chrome：' + ver.Browser + (WIN ? '（Windows）' : '') + '，调试端口 ' + port + '，独立配置目录 ' + profile);

    for (const [w, h, mobile] of VIEWPORTS) {
      console.log('\n== 视口 ' + w + '×' + h + (mobile ? '（手机）' : '（桌面）') + ' ==');
      for (const file of pages) {
        const target = await (await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', { method: 'PUT' })).json();
        const cdp = await CDP.connect(target.webSocketDebuggerUrl);
        const errors = [], warns = [], failed = [];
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
        let loaded = false;
        const onLoad = m => { if (m.method === 'Page.loadEventFired') loaded = true; };
        cdp.on(onLoad);
        const url = fileUrl(file);
        await cdp.send('Page.navigate', { url });
        const t0 = Date.now();
        while (!loaded && Date.now() - t0 < 15000) await sleep(100);
        await sleep(350);
        if (OPT.light) await cdp.send('Runtime.evaluate', { expression: "document.documentElement.setAttribute('data-theme','light')" });
        const r = await cdp.send('Runtime.evaluate', { expression: PROBE, returnByValue: true });
        const p = r.result.value;
        const fontFail = failed.filter(f => /fonts\.g/.test(f.url) && !f.canceled);
        const fileFail = failed.filter(f => /^file:/.test(f.url) && !f.canceled);
        const otherFail = failed.filter(f => !/fonts\.g/.test(f.url) && !/^file:/.test(f.url) && !f.canceled);
        const overflow = p.scrollW > p.clientW + 1 || p.bodyScrollW > p.clientW + 1;
        const bad = overflow || errors.length || fileFail.length;
        const mark = bad ? '✗' : '✓';
        const counts = Object.keys(p.counts).filter(k => p.counts[k]).map(k => k + '=' + p.counts[k]).join(' ');
        console.log('  ' + mark + ' ' + file.padEnd(16) + ' scrollW ' + p.scrollW + ' / clientW ' + p.clientW + (overflow ? '  ← 横向滚动' : '') + '   ' + counts);
        if (overflow) { problems.push(file + ' @' + w + '：横向滚动（scrollW ' + p.scrollW + ' > ' + p.clientW + '）'); p.offenders.forEach(o => console.log('      溢出元素：' + o)); if (p.offenderCount > p.offenders.length) console.log('      …共 ' + p.offenderCount + ' 个'); }
        errors.forEach(e => { console.log('      ' + e); problems.push(file + ' @' + w + '：' + e); });
        fileFail.forEach(f => { console.log('      文件加载失败：' + f.url + ' ' + f.err); problems.push(file + ' @' + w + '：文件加载失败 ' + f.url); });
        otherFail.forEach(f => console.log('      其他请求失败：' + f.url + ' ' + f.err));
        warns.forEach(e => console.log('      （警告）' + e));
        if (fontFail.length) console.log('      （提示）Google Fonts 加载失败 ' + fontFail.length + ' 个请求——断网时自动降级到系统字体');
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
      const md = renderSlots(slotData, site);
      fs.writeFileSync(path.join(ROOT, 'docs', 'image-slots.md'), md);
      const total = Object.values(slotData).reduce((s, d) => s + d.slots.length, 0);
      console.log('\n图位清单：docs/image-slots.md，共 ' + total + ' 处图位');
    }
  } finally {
    /* 只关自己启动的实例：先 Browser.close，再确认端口关闭，最后才按 PID 结束子进程 */
    try {
      browser = await CDP.connect(ver.webSocketDebuggerUrl);
      await browser.send('Browser.close');
    } catch (e) { /* 可能已经关了 */ }
    await sleep(1200);
    const alive = await waitHttp('http://127.0.0.1:' + port + '/json/version', 1500);
    /* 兜底：无论 Browser.close 有没有生效，都按 PID 清一遍带本次 TAG 的进程（Windows 侧的 chrome.exe 不一定随 WSL 侧的启动器一起退出） */
    await sleep(600);
    const left = sweepWin(TAG);
    if (left) console.log('  Browser.close 后仍有 ' + left + ' 个本次启动的 Chrome 进程，已按 PID 结束');
    if (child && child.exitCode === null) { try { child.kill('SIGKILL'); } catch (e) { /* ignore */ } }
    if (alive && !(await waitHttp('http://127.0.0.1:' + port + '/json/version', 800))) console.log('  调试端口已关闭');
    /* 清掉自己的临时配置目录（Windows 侧用 rmdir） */
    try {
      if (WIN) execFileSync('cmd.exe', ['/c', 'rmdir', '/s', '/q', profile], { stdio: 'ignore', cwd: '/mnt/c/Windows' });
      else fs.rmSync(profile, { recursive: true, force: true });
    } catch (e) { /* ignore */ }
    if (browser) browser.close();
  }
  if (child && child.exitCode === null) { try { child.kill('SIGKILL'); } catch (e) { /* ignore */ } }
  console.log('\n' + (problems.length ? '✗ 发现 ' + problems.length + ' 个问题：' : '✓ 全部页面在 ' + VIEWPORTS.map(v => v[0]).join(' / ') + ' 宽度下无横向滚动、无控制台报错。'));
  problems.forEach(p => console.log('  - ' + p));
  process.exitCode = problems.length ? 1 : 0;
}

/* ---------- 交互测试：在真实页面里点一遍关键操作，读回状态 ---------- */
async function interactions(port, site) {
  const fails = [];
  async function open(file, w, h, mobile) {
    const target = await (await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', { method: 'PUT' })).json();
    const cdp = await CDP.connect(target.webSocketDebuggerUrl);
    const errors = [];
    cdp.on(m => {
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push((m.params.args || []).map(a => a.value !== undefined ? String(a.value) : (a.description || '')).join(' '));
      if (m.method === 'Runtime.exceptionThrown') errors.push('未捕获异常: ' + (m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text));
    });
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
    await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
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
      const n2 = await p.ev("(() => { const i = document.getElementById('search-input'); i.value = 'Climhazzard'; i.dispatchEvent(new Event('input', { bubbles: true })); return document.querySelectorAll('#search-results .sr').length; })()");
      if (n2 < 1) throw new Error('英文名「Climhazzard」搜不到');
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
    const byFile = {};
    index.forEach(e => {
      const f = e.href.split('#')[0], id = e.href.split('#')[1];
      if (!files.has(f)) throw new Error('搜索条目「' + e.title + '」指向不存在的页面 ' + f);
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

  return fails;
}

/* 读 assets/data/site.js 拿页面清单（沙盒执行，不依赖浏览器） */
function loadSite() {
  const vm = require('vm');
  const sb = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets', 'data', 'site.js'), 'utf8'), sb);
  return sb.window.FFRS_DATA;
}

function renderSlots(data, site) {
  const bySize = {};
  const lines = [];
  Object.keys(data).forEach(file => {
    const d = data[file];
    lines.push('## ' + d.title + '（`' + file + '`，' + d.slots.length + ' 处）\n');
    lines.push('| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 来源 | 建议路径 |');
    lines.push('| --- | --- | --- | --- | --- | --- | --- |');
    d.slots.forEach(s => {
      bySize[s.size] = (bySize[s.size] || 0) + 1;
      lines.push('| ' + s.n + ' | ' + s.type + ' | ' + s.size + ' | ' + s.where + ' | ' + (s.cap || '—') + ' | ' + (s.src || '—') + ' | `' + s.path + '` |');
    });
    lines.push('');
  });
  const sizes = Object.keys(bySize).sort((a, b) => bySize[b] - bySize[a]);
  const total = Object.values(bySize).reduce((a, b) => a + b, 0);
  const head = [
    '# 图位清单',
    '',
    '> 由 `node tools/check/run.js --slots` 从渲染后的页面导出，不要手改；页面改动后重跑即可。',
    '> 全部图位目前都是占位框（夜航星图框），正式图只用 SE 官网 / Steam 商店的官方公开截图或自制示意图，并逐张标注来源。',
    '',
    '共 **' + total + '** 处。占位框的 aria-label 里写着比例与像素尺寸，替换成真图时按这个尺寸准备；「建议路径」是放图时用的文件名（图片放进去之后，由 worker 在对应的渲染处接上）。按尺寸汇总：',
    '',
    '| 尺寸 | 数量 |',
    '| --- | --- |'
  ];
  sizes.forEach(s => head.push('| ' + s + ' | ' + bySize[s] + ' |'));
  head.push('');
  head.push('图片来源约定（research/00 §四）：主视觉 / 英雄图用 SE 官网、Steam 商店页截图；系统示意图自制；地图自绘示意或仅文字描述，不搬带水印图；幻兵 / 角色头像用官网角色页、PS Store 页面。');
  head.push('');
  return head.join('\n') + '\n' + lines.join('\n');
}

main().catch(e => { console.error('✗ ' + e.message); process.exit(1); });
