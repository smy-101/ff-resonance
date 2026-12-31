/* =====================================================================
   tools/lib/chrome.js —— 启动并连接一个「自己的」无头 Chrome（零依赖）
   ---------------------------------------------------------------------
   给 tools/check/run.js（自检）与 tools/build-images.js（缩放图片）共用。
   需要 Node ≥ 22（自带 WebSocket）与本机 Chrome / Chromium；在 WSL 下会直接
   调用 Windows 的 chrome.exe，并通过 file://wsl.localhost/<发行版>/... 打开文件。

   进程安全（务必读完）：
   - 每次启动都用一个独立的 --user-data-dir，绝不复用主人正在用的 Chrome 配置，
     所以不会往主人的浏览器里开标签页。
   - 结束时先 Browser.close；之后无论关没关掉，都按 PID 清一遍「命令行里带本次
     TAG」的 chrome 进程（Windows 侧的 chrome.exe 不一定随 WSL 侧的启动器退出）。
   - 绝不按进程名结束 chrome：只按 PID，而且只结束命令行里带本次 TAG 的那些。
   - 被 timeout / Ctrl+C 这类信号打断时，进程退出事件不会触发，所以在 SIGINT / SIGTERM / SIGHUP 里
     也走一遍同样的清理；被 SIGKILL 这类拦不住的方式结束的，下一次 launch() 会先清掉上一次留下的、
     属主进程已经不在的 ffrs-*-<pid> 无头 Chrome（TAG 里带着启动它的 node 进程号；属主还活着的可能是
     正在跑的另一个自检 / 建图，不碰）。
   - 找不到 Chrome 时用环境变量 FFRS_CHROME=/路径/to/chrome 指定；需要额外启动参数时用
     FFRS_CHROME_ARGS="--no-sandbox --disable-dev-shm-usage"（空格分隔；GitHub Actions 的 ubuntu runner 上
     无头 Chrome 常因 AppArmor 限制起不来，需要 --no-sandbox）。以 root 身份运行时自动加 --no-sandbox。
   ===================================================================== */
'use strict';

const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const net = require('net');

const sleep = ms => new Promise(r => setTimeout(r, ms));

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
function winTemp() {
  return execFileSync('cmd.exe', ['/c', 'echo %TEMP%'], { encoding: 'utf8', cwd: '/mnt/c/Windows', stdio: ['ignore', 'pipe', 'ignore'] }).replace(/\r?\n/g, '').trim();
}
/* 随机高位端口。不在本机先 bind 探测：WSL 镜像网络下，刚释放的端口 Windows 侧可能仍视为占用 */
function freePort() { return 20000 + Math.floor(Math.random() * 40000); }

/* ---------- 最小 CDP 客户端 ---------- */
class CDP {
  static connect(wsUrl) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      const c = new CDP(ws);
      ws.onopen = () => resolve(c);
      ws.onerror = () => reject(new Error('CDP 连接失败：' + wsUrl));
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
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error('CDP 超时：' + method)); }, 60000);
      this.pending.set(id, { resolve: v => { clearTimeout(timer); resolve(v); }, reject: e => { clearTimeout(timer); reject(e); } });
    });
  }
  on(fn) { this.listeners.push(fn); }
  close() { try { this.ws.close(); } catch (e) { /* ignore */ } }
  /* 在页面里执行一段（可异步的）表达式，取回按值序列化的结果；出错时抛出页面里的错误 */
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) {
      const d = r.exceptionDetails;
      throw new Error('页面内执行出错：' + ((d.exception && (d.exception.description || d.exception.value)) || d.text));
    }
    return r.result.value;
  }
}

async function waitHttp(url, ms) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try { const r = await fetch(url); if (r.ok) return true; } catch (e) { /* 还没起来 */ }
    await sleep(250);
  }
  return false;
}
/* 探一次调试端点：0 = 还没起来，1 = 是 Chrome，-1 = 端口上是别的程序 */
async function waitDevtoolsOnce(port) {
  try {
    const r = await fetch('http://127.0.0.1:' + port + '/json/version');
    if (r.ok) { const j = await r.json(); return j && j.Browser && /Chrome/.test(j.Browser) ? 1 : -1; }
    return -1;
  } catch (e) { return 0; }
}
/* 只结束「命令行里带 tag」的 chrome 进程，按 PID，一个一个 Stop-Process。返回结束掉的进程数。 */
function sweepWin(tag) {
  if (!WIN) return 0;
  const ps = '$p = Get-CimInstance Win32_Process -Filter "Name=\'chrome.exe\'" | Where-Object { $_.CommandLine -like \'*' + tag + '*\' }; ' +
    '$n = ($p | Measure-Object).Count; $p | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; Write-Output $n';
  try { return Number(execFileSync('powershell.exe', ['-NoProfile', '-Command', ps], { encoding: 'utf8', cwd: '/mnt/c/Windows', stdio: ['ignore', 'pipe', 'ignore'] }).trim()) || 0; }
  catch (e) { return 0; }
}

/* 属主进程（TAG 里的那个 Linux 进程号）还在不在：在 = 可能是正在跑的另一个工具，不能动 */
function ownerAlive(pid) {
  if (!pid || pid === process.pid) return true;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}
/* 上一次运行留下的无头 Chrome：命令行里 --user-data-dir 带 ffrs-<前缀>-<数字>（TAG = 前缀 + 启动它的 node 进程号），
   而那个进程号已经不在了（被 timeout / SIGKILL 结束、WSL 重启过等，来不及走 close()）。只按 PID 结束这些，
   绝不碰主人自己的 Chrome（命令行里没有 ffrs-）、也不碰属主还活着的。返回结束掉的进程数；只在 Windows 下有用。 */
function sweepOrphansWin() {
  if (!WIN) return 0;
  const ps = '$p = Get-CimInstance Win32_Process -Filter "Name=\'chrome.exe\'" | Where-Object { $_.CommandLine -like \'*--user-data-dir=*ffrs-*\' }; ' +
    '$p | ForEach-Object { "{0}|{1}" -f $_.ProcessId, $_.CommandLine }';
  let lines = [];
  try {
    lines = execFileSync('powershell.exe', ['-NoProfile', '-Command', ps], { encoding: 'utf8', cwd: '/mnt/c/Windows', stdio: ['ignore', 'pipe', 'ignore'] }).split(/\r?\n/).filter(Boolean);
  } catch (e) { return 0; }
  const dead = new Set();
  lines.forEach(l => {
    const i = l.indexOf('|'); if (i < 1) return;
    const m = l.slice(i + 1).match(/--user-data-dir=.{0,300}?(ffrs-[A-Za-z0-9]+-(\d+))/); /* 路径可能带引号、用户名里可能有空格，所以不用 \S */
    if (!m || ownerAlive(Number(m[2]))) return;
    const winPid = Number(l.slice(0, i)); if (winPid) dead.add(winPid);
  });
  if (!dead.size) return 0;
  const kill = '$ids = @(' + Array.from(dead).join(',') + '); $ids | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }; Write-Output $ids.Count';
  try { return Number(execFileSync('powershell.exe', ['-NoProfile', '-Command', kill], { encoding: 'utf8', cwd: '/mnt/c/Windows', stdio: ['ignore', 'pipe', 'ignore'] }).trim()) || 0; }
  catch (e) { return 0; }
}

const CHROME = findChrome();
const WIN = CHROME.toLowerCase().endsWith('.exe');

/* ---------- 启动 ---------- */
async function launch(tagPrefix) {
  const TAG = (tagPrefix || 'ffrs-tool-') + process.pid;
  const profile = WIN ? path.win32.join(winTemp(), TAG) : fs.mkdtempSync(path.join(os.tmpdir(), TAG + '-'));
  let baseArgs = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking',
    '--user-data-dir=' + profile, 'about:blank'];
  const extra = String(process.env.FFRS_CHROME_ARGS || '').trim();
  if (extra) baseArgs = baseArgs.concat(extra.split(/\s+/).filter(Boolean));
  if (!WIN && typeof process.getuid === 'function' && process.getuid() === 0 && !baseArgs.includes('--no-sandbox')) baseArgs.push('--no-sandbox'); /* root 下 Chrome 沙箱起不来 */
  let child = null, port = 0, ver = null;
  const orphans = sweepOrphansWin();
  if (orphans) console.log('  清掉上一次运行留下的 ' + orphans + ' 个无头 Chrome 进程（属主进程已结束）');
  /* 端口被占时换一个重来，最多 6 次。镜像网络下 Windows 侧有不少端口绑不上，
     所以一看到 Chrome 报 bind() 失败就立刻换端口，不干等。 */
  for (let attempt = 1; attempt <= 6; attempt++) {
    port = freePort();
    child = spawn(CHROME, baseArgs.concat(['--remote-debugging-port=' + port]), { stdio: ['ignore', 'ignore', 'pipe'] });
    let bindFailed = false;
    child.stderr.on('data', d => {
      const t = String(d);
      if (/bind\(\)|Cannot start/.test(t)) {
        bindFailed = true;
        console.log('  调试端口 ' + port + ' 无法绑定，换一个重试');
      }
      if (process.env.FFRS_CHECK_DEBUG) console.log('[debug] stderr: ' + t.slice(0, 300));
    });
    if (process.env.FFRS_CHECK_DEBUG) {
      console.log('[debug] spawn pid=' + child.pid + ' port=' + port + ' attempt=' + attempt);
      child.on('error', e => console.log('[debug] spawn error: ' + e.message));
      child.on('exit', (code, sig) => console.log('[debug] child exit code=' + code + ' sig=' + sig));
    }
    const t0 = Date.now();
    let up = false;
    while (Date.now() - t0 < 12000) {
      if (bindFailed) break;
      if (await waitDevtoolsOnce(port)) { up = true; break; }
      await sleep(250);
    }
    if (up) break;
    /* 端口没起来时 Chrome 可能还在后台跑着（调试端口绑定失败不会让它退出）：先按 PID 清掉，再换端口 */
    try { child.kill('SIGKILL'); } catch (e) { /* ignore */ }
    const killed = sweepWin(TAG);
    if (killed) console.log('  调试端口没起来，已结束本次启动的 ' + killed + ' 个 Chrome 进程');
    child = null;
    if (attempt === 6) throw new Error('Chrome 六次都没能打开调试端口（可能是端口被占用或被系统保留）');
    await sleep(800);
  }
  ver = await (await fetch('http://127.0.0.1:' + port + '/json/version')).json();

  const api = {
    port, version: ver.Browser, tag: TAG, profile,
    /* 新开一个标签页并连上；返回 { cdp, close } */
    async newPage() {
      const target = await (await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', { method: 'PUT' })).json();
      const cdp = await CDP.connect(target.webSocketDebuggerUrl);
      await cdp.send('Page.enable');
      await cdp.send('Runtime.enable');
      return {
        cdp,
        /* 打开本地文件（相对当前游戏目录 ff-resonance/ 或给定 root），等 load 事件（最多 15 秒） */
        async goto(file, root) {
          const abs = path.resolve(root || process.cwd(), file);
          const url = fileUrl(abs);
          let loaded = false;
          const onLoad = m => { if (m.method === 'Page.loadEventFired') loaded = true; };
          cdp.on(onLoad);
          await cdp.send('Page.navigate', { url });
          const t0 = Date.now();
          while (!loaded && Date.now() - t0 < 15000) await sleep(100);
          await sleep(200);
          return url;
        },
        async close() {
          cdp.close();
          await fetch('http://127.0.0.1:' + port + '/json/close/' + target.id).catch(() => {});
        }
      };
    },
    /* 关闭：Browser.close → 等 → 按 PID 清理带本次 TAG 的进程 → 删临时配置目录 */
    async close() {
      let browser = null;
      try {
        browser = await CDP.connect(ver.webSocketDebuggerUrl);
        await browser.send('Browser.close');
      } catch (e) { /* 可能已经关了 */ }
      if (browser) browser.close();
      await sleep(600);
      const left = sweepWin(TAG);
      if (left) console.log('  Browser.close 后仍有 ' + left + ' 个本次启动的 Chrome 进程，已按 PID 结束');
      if (child && child.exitCode === null) { try { child.kill('SIGKILL'); } catch (e) { /* ignore */ } }
      try {
        if (WIN) execFileSync('cmd.exe', ['/c', 'rmdir', '/s', '/q', profile], { stdio: 'ignore', cwd: '/mnt/c/Windows' });
        else fs.rmSync(profile, { recursive: true, force: true });
      } catch (e) { /* ignore */ }
      if (onExitHook) { process.off('exit', onExitHook); onExitHook = null; }
    }
  };
  /* 兜底：调用方忘了 close()（报错退出、被 timeout 杀掉）时，在进程退出前按本次 TAG 的 PID 清理，
     避免留下无头实例。只碰命令行里带本次 TAG 的进程，绝不按进程名结束 chrome。 */
  let closed = false;
  const realClose = api.close;
  /* close() 在下面再包一层（顺带摘掉信号处理） */
  let onExitHook = () => {
    if (closed) return;
    try { if (child && child.exitCode === null) child.kill('SIGKILL'); } catch (e) { /* ignore */ }
    try { sweepWin(TAG); } catch (e) { /* ignore */ }
    try {
      if (WIN) execFileSync('cmd.exe', ['/c', 'rmdir', '/s', '/q', profile], { stdio: 'ignore', cwd: '/mnt/c/Windows' });
      else fs.rmSync(profile, { recursive: true, force: true });
    } catch (e) { /* ignore */ }
  };
  process.on('exit', onExitHook);
  /* 被 timeout / Ctrl+C 打断：Node 收到信号直接退出，不会触发 exit 事件，这里补同一套清理（同步，清完再退） */
  const onSignal = function () { onExitHook(); process.exit(130); };
  ['SIGINT', 'SIGTERM', 'SIGHUP'].forEach(sig => process.on(sig, onSignal));
  api.close = async function () { closed = true; ['SIGINT', 'SIGTERM', 'SIGHUP'].forEach(sig => process.off(sig, onSignal)); await realClose(); };
  return api;
}

/* file:// 地址：Linux Chrome 直接用绝对路径；Windows Chrome 走 \\wsl.localhost\<发行版> */
function fileUrl(abs) {
  if (!WIN) return 'file://' + abs;
  const distro = process.env.WSL_DISTRO_NAME;
  if (!distro) throw new Error('在 WSL 下用 Windows Chrome 需要 WSL_DISTRO_NAME');
  return 'file://wsl.localhost/' + distro + abs;
}

module.exports = { launch, CDP, sleep, fileUrl, findChrome, WIN };
