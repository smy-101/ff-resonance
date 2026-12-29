#!/usr/bin/env node
/* =====================================================================
   tools/publish-prepare.js —— 把站点运行时需要的文件整理到发布目录（GitHub Pages 用；零依赖，Node ≥ 22）
   ---------------------------------------------------------------------
   站点本身不挑目录：全部相对路径，放在哪个子路径下都能用。发布时只需要运行时会请求的文件，
   research/ data/ design/ docs/ tools/ 与图片原图都不带。本脚本把它们复制到一个输出目录：

     *.html                          根目录的 27 个页面 + 404.html（tools/build-pages.js 的产物，必须是最新：先跑 --check）
     assets/**                       styles.css、app.js、pages.js、assets/data/**（含 gen/ 的大数据库与图片清单）
     images/dist/**                  页面实际用的压缩版图片
     images/own/**                   自己截的图（README.md 不带）
     images/external/game8/<被引用>  弹层「原图」会请求的原图：从根目录 HTML、assets/**、tools/shell/** 的文本里扫
                                     images/external/… 引用，只收 game8/ 目录下确实存在的文件（宁多勿少；整目录 76 MB 的 external 不带）
     .nojekyll                       空文件（GitHub Pages 关掉 Jekyll，别让下划线开头的目录被忽略）
     404.html                        除照常复制外，注入两段小脚本（见 --base）

   404.html 为什么要特殊处理：GitHub Pages 对任何丢错的地址都返回这一页的内容，页面里的相对路径
   （assets/styles.css、index.html、搜索结果链接…）会相对「丢错的那个目录」解析——比如 /ff-resonance/a/b/ 下就全断。
   发布版在 <head> 最前面注入一段小脚本：线上（http / https）且当前地址不是本页自己的地址（--base + 404.html）时，
   location.replace 到本页自己的地址——样式 / 脚本 / 链接于是都相对站点根路径解析，也不会先对错误地址发一串 404 请求；
   file:// 双击预览不跳转（_site/404.html 仍可本地打开）。不用 <base>：预加载扫描器跑在内联脚本前面，
   脚本插入的 <base> 拦不住它先按错误地址去取资源（实测每个资源都会先 404 一次再重取）。

   用法：
     node tools/publish-prepare.js                       复制到 _site/（先清空再复制，幂等）
     node tools/publish-prepare.js --out _site --base /ff-resonance/
     node tools/publish-prepare.js --check               只校验不写：输出目录里每个文件与源逐字节一致、没有多余文件；不一致退出码 1
   参数：
     --out <dir>      输出目录，默认 _site（相对本目录；已加进 .gitignore）
     --base <path>    站点的根路径（首尾都带斜杠），默认 /ff-resonance/（GitHub 项目页 https://<用户>.github.io/ff-resonance/）；
                      用户页 / 自定义域名用 --base /；--base "" 不注入（404.html 原样复制，丢错地址下样式会断）
     --force          输出目录已存在、非空、且没有 .nojekyll 标记（不像上一次的发布产物）时，仍清空它

   输出目录的安全闸：拒绝仓库根目录、仓库的上级目录、含 .git 的目录、源目录（assets/ images/ tools/ research/ data/ design/ docs/ 及其子目录）——这些带 --force 也不清空；
   其它非空又没有 .nojekyll 标记的目录默认不清空（加 --force 才清）。
   迭代上限：按文件清单逐个复制一次，没有循环等待。
   ===================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const ARGS = process.argv.slice(2);
const CHECK = ARGS.includes('--check');
const FORCE = ARGS.includes('--force');
/* 参数写法：--out=_site 或 --out _site；--base=/ff/ 或 --base /ff/；--base（不带值）= 不注入 */
function opt(name, def) {
  const i = ARGS.indexOf(name);
  if (i >= 0) { const nx = ARGS[i + 1]; return (nx != null && !nx.startsWith('--')) ? nx : ''; }
  const a = ARGS.find(x => x.startsWith(name + '='));
  return a ? a.slice(name.length + 1) : def;
}
const VALUES = new Set();
ARGS.forEach((a, i) => { if (a === '--out' || a === '--base') { const nx = ARGS[i + 1]; if (nx != null && !nx.startsWith('--')) VALUES.add(nx); } });
ARGS.forEach(a => {
  if (VALUES.has(a) || a === '--check' || a === '--force' || a === '--out' || a === '--base' || a.startsWith('--out=') || a.startsWith('--base=')) return;
  console.error('未知参数：' + a + '\n用法：node tools/publish-prepare.js [--out _site] [--base /ff-resonance/] [--check] [--force]');
  process.exit(2);
});
const OUT = path.resolve(ROOT, opt('--out', '_site'));
const BASE_RAW = opt('--base', '/ff-resonance/');
const problems = [];
const fail = msg => { console.error('✗ ' + msg); problems.push(msg); };

let BASE = '';
if (BASE_RAW) {
  BASE = BASE_RAW.startsWith('/') ? BASE_RAW : '/' + BASE_RAW;
  if (!BASE.endsWith('/')) BASE += '/';
}
const HERE = (BASE + '404.html').toLowerCase();
const INJECT_HEAD = BASE ? `<script>/* GitHub Pages serves this file for any missing path, where relative URLs would resolve against the wrong directory: on http(s) move to this page's own address first (file:// preview untouched) */if((location.protocol==='http:'||location.protocol==='https:')&&decodeURIComponent(location.pathname).toLowerCase()!=='${HERE}'){location.replace('${BASE}404.html')}</script>` : '';

/* ---------- 小工具 ---------- */
const rel = p => path.relative(ROOT, p).split(path.sep).join('/');
/* 列出目录下所有文件（相对 base 的 posix 路径）；默认相对仓库根目录 */
function walk(dir, base) {
  base = base || ROOT;
  const out = [];
  if (!fs.existsSync(dir)) return out;
  fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base).forEach(x => out.push(x));
    else if (e.isFile()) out.push(path.relative(base, p).split(path.sep).join('/'));
  });
  return out;
}
function loadPages() {
  const sb = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets', 'data', 'site.js'), 'utf8'), sb, { filename: 'assets/data/site.js' });
  return ((sb.window.FFRS_DATA || {}).pages || []).map(p => p.file);
}

/* ---------- 扫 images/external/… 的引用（文本：根目录 HTML、assets/**、tools/shell/**） ---------- */
const TEXT_RE = /\.(html?|js|css|json)$/i;
function scanExternalRefs(textFiles) {
  const refs = new Map(); /* 引用路径 → 出现次数 */
  textFiles.forEach(f => {
    let s;
    try { s = fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { return; }
    for (const m of s.matchAll(/images\/external\/[A-Za-z0-9._\-/]+?\.(?:webp|jpe?g|png|gif|svg)(?![A-Za-z0-9])/gi)) {
      const r = m[0].replace(/\/+$/, '');
      refs.set(r, (refs.get(r) || 0) + 1);
    }
  });
  return refs;
}

/* ---------- 404.html 的发布版改写：只在 <head> 开头加一段跳转脚本，其余与根目录产物逐字节相同 ---------- */
function patch404(html) {
  if (!BASE) return html;
  if (/<head>\n/.test(html)) html = html.replace('<head>\n', () => '<head>\n' + INJECT_HEAD + '\n');
  else if (/<head>/.test(html)) html = html.replace('<head>', () => '<head>' + INJECT_HEAD);
  else fail('404.html 里找不到 <head>，无法注入跳转脚本');
  return html;
}

/* ---------- 清单 ---------- */
function collect() {
  const pages = loadPages();
  const html = fs.readdirSync(ROOT).filter(f => /\.html?$/i.test(f)).sort();
  if (!html.length) throw new Error('根目录没有 HTML');
  pages.forEach(f => { if (!html.includes(f)) fail('site.js 的 pages 里有 ' + f + '，根目录却没有这个文件'); });
  html.forEach(f => { if (!pages.includes(f)) console.log('  （提示）根目录的 ' + f + ' 不在 site.js 的 pages 里，照常发布'); });
  if (!html.includes('404.html')) fail('根目录缺 404.html（GitHub Pages 的自定义 404 页）');

  const entries = []; /* { rel, note } */
  const add = (r, note) => { if (!entries.some(e => e.rel === r)) entries.push({ rel: r, note: note || '' }); };
  add('.nojekyll', '.nojekyll'); /* 先写标记：复制中途被打断，下一次仍能认出这是发布产物目录 */
  html.forEach(f => add(f, f === '404.html' ? '404（发布版）' : '页面'));
  walk(path.join(ROOT, 'assets')).sort().forEach(f => add(f, 'assets'));
  walk(path.join(ROOT, 'images', 'dist')).sort().forEach(f => add(f, 'images/dist'));
  walk(path.join(ROOT, 'images', 'own')).filter(f => !/\.md$/i.test(f)).sort().forEach(f => add(f, 'images/own'));

  const textFiles = html.concat(walk(path.join(ROOT, 'assets')), walk(path.join(ROOT, 'tools', 'shell'))).filter(f => TEXT_RE.test(f)).sort();
  const refs = scanExternalRefs(textFiles);
  const byDir = {};
  let kept = 0;
  Array.from(refs.keys()).sort().forEach(r => {
    const dir = r.split('/')[2] || '';
    const abs = path.join(ROOT, r);
    const exists = fs.existsSync(abs) && fs.statSync(abs).isFile();
    byDir[dir] = byDir[dir] || { refs: 0, exist: 0 };
    byDir[dir].refs++; if (exists) byDir[dir].exist++;
    if (dir === 'game8') {
      if (!exists) { fail('被引用的原图不存在：' + r); return; }
      add(r, 'images/external/game8（被引用）'); kept++;
    }
  });
  return { pages, html, entries, refs, byDir, kept };
}

function contentOf(entry) {
  if (entry.rel === '404.html') return Buffer.from(patch404(fs.readFileSync(path.join(ROOT, '404.html'), 'utf8')), 'utf8');
  if (entry.rel === '.nojekyll') return Buffer.alloc(0);
  return fs.readFileSync(path.join(ROOT, entry.rel));
}

/* ---------- 输出目录安全闸 ---------- */
function guardOut() {
  if (OUT === ROOT) fail('--out 不能是仓库根目录');
  const r = path.relative(OUT, ROOT);
  if (r && !r.startsWith('..') && !path.isAbsolute(r)) fail('--out 不能是仓库的上级目录');
  if (fs.existsSync(path.join(OUT, '.git'))) fail('--out 里有 .git，拒绝清空');
  /* 源目录无论带不带 --force 都拒绝：清空它们等于毁掉站点源文件 */
  const SRC_DIRS = ['assets', 'images', 'images/dist', 'images/own', 'images/external', 'tools', 'research', 'data', 'design', 'docs'];
  const hitDir = SRC_DIRS.find(d => OUT === path.join(ROOT, d));
  if (hitDir) fail('--out 不能是源目录 ' + hitDir + '/（即使带 --force 也不清空）');
  if (!CHECK && fs.existsSync(OUT) && fs.statSync(OUT).isDirectory()) {
    const inside = (() => { const q = path.relative(ROOT, OUT); return q && !q.startsWith('..') && !path.isAbsolute(q); })();
    if (!inside) fail('--out 应在仓库目录内（默认 _site/）');
    const has = fs.readdirSync(OUT);
    if (has.length && !has.includes('.nojekyll') && !FORCE) fail('--out 已存在、非空、且没有 .nojekyll 标记（不像上一次的发布产物）：请换目录或加 --force');
  }
}

function fmt(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : (n / 1024).toFixed(0) + ' KB'; }

function main() {
  guardOut();
  if (problems.length) { process.exitCode = 1; return; }
  const { entries, refs, byDir, kept } = collect();
  if (problems.length) { process.exitCode = 1; return; }
  console.log('发布清单：' + entries.length + ' 个文件' + (BASE ? '，404.html 在丢错地址下先跳到 ' + BASE + '404.html' : '，不改 404.html'));
  const groups = {};
  entries.forEach(e => { (groups[e.note] = groups[e.note] || []).push(e); });
  let total = 0;
  const sizes = new Map();
  entries.forEach(e => { const b = contentOf(e); sizes.set(e.rel, b.length); total += b.length; });
  Object.keys(groups).forEach(g => console.log('  ' + g.padEnd(26) + String(groups[g].length).padStart(4) + ' 个  ' + fmt(groups[g].reduce((s, e) => s + sizes.get(e.rel), 0))));
  console.log('  ' + '合计'.padEnd(26) + String(entries.length).padStart(4) + ' 个  ' + fmt(total));
  console.log('images/external 引用扫描（' + refs.size + ' 条路径）：' + Object.keys(byDir).map(d => d + ' ' + byDir[d].refs + ' 条（磁盘上有 ' + byDir[d].exist + '）').join('、') + '；只带 game8/ 下被引用的 ' + kept + ' 个（其余目录运行时不请求：页面用的是 images/dist 压缩版）');

  if (CHECK) {
    const missing = [], differ = [];
    entries.forEach(e => {
      const p = path.join(OUT, e.rel);
      if (!fs.existsSync(p)) { missing.push(e.rel); return; }
      const disk = fs.readFileSync(p);
      if (!disk.equals(contentOf(e))) differ.push(e.rel + '（磁盘 ' + fmt(disk.length) + ' / 应为 ' + fmt(sizes.get(e.rel)) + '）');
    });
    const known = new Set(entries.map(e => e.rel));
    const extra = walk(OUT, OUT).filter(f => !known.has(f)).sort();
    const LIST_MAX = 30; /* 每类最多列 30 条，避免刷屏；总数在汇总行里 */
    const show = (label, arr) => {
      arr.slice(0, LIST_MAX).forEach(f => console.error('  ✗ ' + label + '：' + f));
      if (arr.length > LIST_MAX) console.error('  ✗ ' + label + '：…另有 ' + (arr.length - LIST_MAX) + ' 个');
    };
    show('缺文件', missing); show('内容不一致', differ); show('多余文件', extra);
    if (missing.length || differ.length || extra.length) {
      console.error('\n✗ --check：' + rel(OUT) + '/ 与源不一致（缺 ' + missing.length + '、不同 ' + differ.length + '、多余 ' + extra.length + '）——重跑 node tools/publish-prepare.js');
      process.exitCode = 1;
    } else {
      console.log('\n✓ --check 一致：' + rel(OUT) + '/ 里 ' + entries.length + ' 个文件与源逐字节相同，没有多余文件（未写入）');
    }
    return;
  }

  fs.rmSync(OUT, { recursive: true, force: true });
  let n = 0;
  entries.forEach(e => {
    const p = path.join(OUT, e.rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, contentOf(e));
    n++;
  });
  console.log('\n✓ 已写入 ' + rel(OUT) + '/：' + n + ' 个文件，' + fmt(total) + '（先清空再复制；--check 可复核）');
}
main();
