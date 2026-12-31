#!/usr/bin/env node
/* =====================================================================
   tools/build-pages.js —— 生成根目录的 27 个页面 + 404.html（零依赖，只需要 Node ≥ 22）
   ---------------------------------------------------------------------
   根目录的 *.html 是产物，不要手改。源是三样东西：
     assets/data/site.js            nav（侧栏）、pages（标题 / 面包屑 / 当前导航项 / 页脚来源 / 页面脚本）、sources
     tools/shell/*.html             壳模板：head.html（<head>）、shell-open.html（skip link、图标精灵、侧栏、topbar、<main> 开始）、
                                    shell-close.html（</main>、页脚、收尾标签）；变量 {{title}} {{desc}} {{crumb}} {{nav}} {{sources}} …
     tools/shell/pages/<file>.html  每页的正文片段 = <main> 里面的内容（手写）。正文全由 pages.js 渲染的页，片段就是一份空骨架。
   页面专属的大数据文件在 site.js 的 pages[].scripts 里声明，只写进该页面的 <head>（通用数据之后、app.js 之前）。
   27 页都没有页面专属的 <head> 内容（2026-12-28 迁移时逐页核对：正文区没有 <style> / <script> / <link>，<main> 之外没有元素），
   所以片段只放正文；以后某页真要有专属 head 内容，走 pages[].scripts（脚本）或在本脚本里加显式字段，不要回到标记注释。

   改前的做法：页面里三块壳由 <!--ffrs:head--> / <!--ffrs:shell--> / <!--ffrs:close--> 标记注释包着，由 sync-shell.js 原地替换；
   现在整页由本脚本产出（生成的页面里不再有标记注释），正文挪到 tools/shell/pages/。

   什么时候运行：
     - 改了 tools/shell/pages/<file>.html（正文）、tools/shell/*.html（壳）或 site.js 的 nav / pages / sources 之后：node tools/build-pages.js
     - 新增页面：先在 site.js 的 pages 里加一条，运行本脚本会新建一个空的正文片段并生成只含壳的页面；
       然后编辑 tools/shell/pages/<file>.html，再运行一次。
     - 提交前 / 审查后：node tools/build-pages.js --check（只校验，不写文件）

   用法：
     node tools/build-pages.js                  写入有变化的页面，并列出校验结果
     node tools/build-pages.js --check          只校验：与生成结果不一致 / 缺片段 / 多余页面 → 退出码 1
     node tools/build-pages.js --only=index,chapter-1
                                                只处理这几页（先小样本验证再全量；--check 同样适用）
   迭代上限：按 site.js 的 pages 逐页各生成一次（27 页 + 404.html），没有循环等待。
   ===================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const SHELL = path.join(__dirname, 'shell');
const PAGES_DIR = path.join(SHELL, 'pages');
const CHECK_ONLY = process.argv.includes('--check');
const ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').slice('--only='.length).split(',').map(x => x.trim()).filter(Boolean);
const pageName = file => file.replace(/\.html?$/, '');

/* ---------- 读数据：assets/data 下所有脚本按文件名顺序在沙盒里执行 ---------- */
function loadData() {
  const dir = path.join(ROOT, 'assets', 'data');
  const files = [];
  (function walk(d) {
    fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p); else if (e.name.endsWith('.js')) files.push(p);
    });
  })(dir);
  files.sort();
  const sandbox = { window: {} };
  files.forEach(f => vm.runInNewContext(fs.readFileSync(f, 'utf8'), sandbox, { filename: f }));
  return { data: sandbox.window.FFRS_DATA || {}, files: files.map(f => path.relative(ROOT, f).split(path.sep).join('/')) };
}

/* ---------- 小工具 ---------- */
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const rel = p => path.relative(ROOT, p).split(path.sep).join('/');

/* ---------- 壳的各个片段 ---------- */
function navHtml(D, current) {
  return D.nav.map(g => {
    const items = g.items.map(it => {
      const cur = it.key === current ? ' aria-current="page"' : '';
      const cls = 'nav__link' + (it.num ? ' nav__link--num' : '');
      const label = it.num ? '<b class="num" aria-hidden="true">' + esc(it.num) + '</b><span>' + esc(it.label) + '</span>' : esc(it.label);
      return '      <li><a class="' + cls + '" href="' + esc(it.href) + '"' + cur + '>' + label + '</a></li>';
    }).join('\n');
    return `  <div class="nav__group" data-nav="${esc(g.key)}">
    <div class="nav__h"><button type="button" class="nav__toggle" aria-expanded="true" aria-controls="nav-${esc(g.key)}">${esc(g.label)}<svg class="ico nav__chev" aria-hidden="true"><use href="#i-chevron"/></svg></button></div>
    <div class="nav__items" id="nav-${esc(g.key)}"><ul class="nav__list${g.key === 'walkthrough' ? ' nav__list--chapters' : ''}">
${items}
    </ul></div>
  </div>`;
  }).join('\n');
}
/* ---------- 难度切换 UI：静态输出（首帧前就在 DOM 里，app.js 的 initDifficulty 只绑事件与同步状态） ----------
   research/22 §一：轻松 / 普通 / 专家；倍率与名称来自 core.js 的 F.difficulty。
   选中状态由 head / 侧栏后的内联脚本按本机存储（F.difficulty.key）在首帧前同步到 html[data-diff]、#diff-bar、#diff 上；
   之前这些节点由 app.js 启动时创建，顶栏控件与 #diff-bar 会让顶栏与正文在首帧后再挪一次（layout-shift）。 */
function diffHtml(D) {
  const c = D.difficulty || {};
  const order = c.order || ['easy', 'normal', 'hard'];
  const names = c.names || {};
  const def = c.def || 'normal';
  const btns = order.map(k => `        <button type="button" class="diff-switch__btn${k === def ? ' is-cur' : ''}" data-diff="${esc(k)}" aria-pressed="${k === def}" title="${esc(names[k] || k)}">${esc(names[k] || k)}</button>`).join('\n');
  return `      <div class="diff" id="diff">
        <button type="button" class="diff__cur" id="diff-cur" aria-haspopup="true" aria-expanded="false" aria-controls="diff-sheet" aria-label="难度：${esc(names[def] || def)}，点开切换"><span class="diff__cur-lbl" aria-hidden="true">难度</span><span class="diff__cur-t">${esc(names[def] || def)}</span><svg class="ico ico--sm diff__chev" aria-hidden="true" focusable="false"><use href="#i-chevron"/></svg></button>
        <div class="diff__sheet" id="diff-sheet">
          <div class="diff-switch" role="group" aria-label="难度切换" id="diff-switch"><span class="diff-switch__lbl" aria-hidden="true">难度</span>
${btns}
          </div>
          <button type="button" class="diff__help-btn" id="diff-help-btn" aria-expanded="false" aria-controls="diff-help"><svg class="ico ico--sm" aria-hidden="true" focusable="false"><use href="#i-info"/></svg>换算说明</button>
        </div>
      </div>`;
}
function diffBarHtml(D) {
  const c = D.difficulty || {};
  const names = c.names || {};
  const def = c.def || 'normal';
  const nm = esc(names[def] || def);
  const namesJson = JSON.stringify(Object.assign({}, names));
  const defJson = JSON.stringify(def);
  return `  <div class="diff-bar" id="diff-bar" role="status" aria-live="polite" aria-label="当前难度" hidden>
    <svg class="ico ico--sm diff-bar__ico" aria-hidden="true" focusable="false"><use href="#i-info"/></svg>
    <p class="diff-bar__t"><b>${nm}难度</b><span class="diff-bar__long">：表里的敌人 HP / 破防槽 / 速度已按倍率换算，并标「换算值」。</span><span class="diff-bar__short">：HP / 破防槽 / 速度已换算。</span><span class="diff-bar__tiny">：数值已换算。</span></p>
    <button type="button" class="diff-bar__link" id="diff-bar-help">换算说明</button>
    <button type="button" class="icon-btn diff-bar__close" id="diff-bar-close" aria-label="关闭这条提示"><svg class="ico" aria-hidden="true" focusable="false"><use href="#i-close"/></svg></button>
  </div>
  <script>
  /* 首帧前同步难度 UI：head 里的脚本已按本机存储写好 html[data-diff]（键见 core.js 的 difficulty.key）；这里把选中状态贴到 #diff 与 #diff-bar 上（普通时提示条保持 hidden），不等 defer 的 app.js */
  (function(){try{var N=${namesJson},D=${defJson},r=document.documentElement,d=r.getAttribute("data-diff");if(!N[d])d=D;r.setAttribute("data-diff",d);var b=document.getElementById("diff-bar");if(b)b.hidden=(d===D);var t=b&&b.querySelector(".diff-bar__t b");if(t)t.textContent=N[d]+"难度";var c=document.getElementById("diff-cur");if(c){var x=c.querySelector(".diff__cur-t");if(x)x.textContent=N[d];c.setAttribute("aria-label","难度："+N[d]+"，点开切换")}var s=document.querySelectorAll("#diff-switch [data-diff]");for(var i=0;i<s.length;i++){var k=s[i].getAttribute("data-diff"),on=k===d;s[i].classList.toggle("is-cur",on);s[i].setAttribute("aria-pressed",String(on))}}catch(e){}})();
  </script>`;
}
/* 侧栏「收起」分组的首帧样式：head 里的内联脚本把收起的 key 写到 html[data-nav-collapsed="a b"]，
   这里按 nav 的 key 生成对应 CSS——即使解析器在导航标记和紧随的内联脚本之间让出一帧（先绘制一次），
   首帧也已经是收起的（不依赖脚本先跑）。内联脚本随后仍补 is-collapsed / aria-expanded，initNav 对齐后撤掉该属性。 */
function navCollapseCss(D) {
  return (D.nav || []).map(g => {
    const k = esc(g.key);
    return `html[data-nav-collapsed~="${k}"] .nav__group[data-nav="${k}"]>.nav__items{grid-template-rows:0fr;visibility:hidden}html[data-nav-collapsed~="${k}"] .nav__group[data-nav="${k}"] .nav__chev{transform:rotate(-90deg)}`;
  }).join('');
}
function sourcesHtml(D, ids) {
  return (ids || []).map(id => {
    const s = D.sources.filter(x => x.id === id)[0];
    if (!s) throw new Error('页脚来源 id 不存在：' + id);
    return `          <li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}<svg class="ico ico--sm" aria-hidden="true"><use href="#i-external"/></svg><span class="sr-only">（新窗口打开）</span></a></li>`;
  }).join('\n');
}
function render(tpl, vars) {
  return tpl.replace(/\{\{(\w+)\}\}/g, (m, k) => {
    if (!(k in vars)) throw new Error('模板变量缺失：' + k);
    return vars[k];
  });
}
function buildPage(D, scripts, page, content) {
  const dc = D.difficulty || {};
  const diffKey = JSON.stringify(dc.key || 'ffrs-difficulty');
  const diffKeys = JSON.stringify(dc.order || ['easy', 'normal', 'hard']);
  const head = render(fs.readFileSync(path.join(SHELL, 'head.html'), 'utf8'), {
    title: esc(page.title), desc: esc(page.desc), scripts: scripts.map(s => `<script src="${s}" defer></script>`).join('\n'),
    diffKey, diffKeys, navCollapseCss: navCollapseCss(D)
  });
  const crumb = page.crumb.join(' › ');
  const shell = render(fs.readFileSync(path.join(SHELL, 'shell-open.html'), 'utf8'), {
    nav: navHtml(D, page.nav), diff: diffHtml(D), diffBar: diffBarHtml(D), crumb: esc(crumb), updated: esc(D.site.updated)
  });
  const close = render(fs.readFileSync(path.join(SHELL, 'shell-close.html'), 'utf8'), {
    sources: sourcesHtml(D, page.sources), updated: esc(D.site.updated), version: esc(D.site.version)
  });
  const pageId = page.file.replace(/\.html?$/, '');
  const bodyAttrs = ' data-page="' + esc(pageId) + '"' + (page.chapter ? ' data-chapter="' + Number(page.chapter) + '"' : '');
  return `<!DOCTYPE html>
<html lang="zh-CN" data-theme="dark">
<head>
${head.trim()}
</head>
<body${bodyAttrs}>
${shell.trim()}
${content}
${close.trim()}
</body>
</html>
`;
}

/* ---------- 校验 ---------- */
function validate(D) {
  const problems = [];
  if (!D.difficulty || !Array.isArray(D.difficulty.order) || !D.difficulty.names || !D.difficulty.def) problems.push('core.js 缺少 F.difficulty（难度倍率与名称，静态难度 UI 需要）');
  const files = new Set(D.pages.map(p => p.file));
  const navKeys = new Set();
  D.nav.forEach(g => g.items.forEach(it => { if (!it.soft) navKeys.add(it.key); }));
  D.pages.forEach(p => { if (p.nav != null && !navKeys.has(p.nav)) problems.push(p.file + '：pages.nav="' + p.nav + '" 不在 nav 里'); }); /* nav: null = 不进导航的页（404） */
  const walkNav = (items, where) => items.forEach(it => {
    const f = it.href.split('#')[0];
    if (f && !files.has(f)) problems.push('导航「' + it.label + '」指向不存在的页面 ' + f);
  });
  D.nav.forEach(g => walkNav(g.items));
  (D.pageAnchors || []).forEach(a => { const f = a.href.split('#')[0]; if (!files.has(f)) problems.push('搜索入口「' + a.title + '」指向不存在的页面 ' + f); });
  const srcIds = new Set(D.sources.map(s => s.id));
  D.sources.forEach(s => { if (!D.sourceGroups.some(g => g.id === s.group)) problems.push('来源 ' + s.id + ' 的分组不存在：' + s.group); });
  D.pages.forEach(p => (p.sources || []).forEach(id => { if (!srcIds.has(id)) problems.push(p.file + '：页脚来源 id 不存在 ' + id); }));
  const navHrefs = new Set();
  D.nav.forEach(g => g.items.forEach(it => navHrefs.add(it.key)));
  const unused = [...navKeys].filter(k => !D.pages.some(p => p.nav === k));
  if (unused.length) problems.push('这些导航项没有任何页面标记为当前页（链接会永远不高亮）：' + unused.join('、'));
  return problems;
}

/* ---------- 主流程 ---------- */
function main() {
  const { data: D, files } = loadData();
  if (!D.nav || !D.pages || !D.sources) { console.error('✗ site.js 里缺少 nav / pages / sources'); process.exit(1); }
  const problems = validate(D);
  /* 页面专属数据（pages[].scripts，如大数据库的 gen/db-*.js）只在该页面的 <head> 里引入，放在通用数据之后、app.js 之前 */
  /* 页面专属数据：大数据库的 db-*（db-index 除外）与 research/17–20 的 choices17 / mr18 / tips19 / caves20 / chests07 / chests25 / tw00，只写进声明了它的页面 */
  const common = files.filter(f => f.startsWith('assets/data/') && !/\/(db-(enemies|abilities|gear|report|shops)|choices17|mr18|tips19|caves20|chests07|chests25|tw00)\.js$/.test(f));
  D.pages.forEach(page => (page.scripts || []).forEach(f => {
    if (!fs.existsSync(path.join(ROOT, f))) problems.push(page.file + '：pages.scripts 指向不存在的文件 ' + f);
  }));
  /* --only：只处理列出的页面（先小样本验证再全量）；名字必须是 site.js 里的页面 */
  ONLY.forEach(n => { if (!D.pages.some(p => pageName(p.file) === n)) problems.push('--only 里的页面不在 site.js 的 pages 里：' + n); });
  const pages = D.pages.filter(p => !ONLY.length || ONLY.includes(pageName(p.file)));
  const written = [], same = [], stale = [], created = [];
  pages.forEach(page => {
    const file = path.join(ROOT, page.file);
    const frag = path.join(PAGES_DIR, page.file);
    const onDisk = fs.existsSync(file);
    let content = '';
    if (fs.existsSync(frag)) {
      content = fs.readFileSync(frag, 'utf8').replace(/^\n+|\n+$/g, '');
    } else if (!onDisk && !CHECK_ONLY) {
      /* 新增页面：先建一个空片段，页面只含壳；正文去 tools/shell/pages/<file>.html 里写，再运行一次 */
      fs.mkdirSync(PAGES_DIR, { recursive: true });
      fs.writeFileSync(frag, '');
      created.push(page.file);
    } else {
      /* 磁盘上已有页面却缺片段：多半是片段被误删。为避免把正文清空，这里不覆盖，报错让人先补回片段 */
      problems.push(page.file + '：缺正文片段 tools/shell/pages/' + page.file + (onDisk ? '（磁盘上已有页面，为避免清空正文不覆盖）' : ''));
      return;
    }
    const scripts = common.concat(page.scripts || [], ['assets/app.js', 'assets/pages.js']);
    const out = buildPage(D, scripts, page, content);
    const disk = onDisk ? fs.readFileSync(file, 'utf8') : null;
    if (disk === out) { same.push(page.file); return; }
    if (CHECK_ONLY) { stale.push(page.file); return; }
    fs.writeFileSync(file, out);
    written.push((disk == null ? '生成 ' : '更新 ') + page.file);
  });
  written.forEach(w => console.log('  ' + w));
  created.forEach(c => console.log('  新建空片段 tools/shell/pages/' + c + '（正文请写在这里，然后重新运行）'));
  if (!ONLY.length) {
    /* 多余的产物 / 片段：不在 site.js 的 pages 里 */
    const known = new Set(D.pages.map(p => p.file));
    fs.readdirSync(ROOT).filter(f => /\.html?$/i.test(f) && !known.has(f)).forEach(f => problems.push('多余的页面（不在 site.js 的 pages 里）：' + f));
    if (fs.existsSync(PAGES_DIR)) fs.readdirSync(PAGES_DIR).filter(f => /\.html?$/i.test(f) && !known.has(f)).forEach(f => problems.push('多余的正文片段（site.js 的 pages 里没有这一页）：tools/shell/pages/' + f));
  }
  console.log((CHECK_ONLY ? '校验' : '生成') + '：' + pages.length + ' 个页面' + (ONLY.length ? '（--only ' + ONLY.join(',') + '）' : '') + '，' + (CHECK_ONLY ? '不一致 ' + stale.length + '，' : '') + (CHECK_ONLY ? '' : '已写入 ' + written.length + '，') + '未变化 ' + same.length);
  if (CHECK_ONLY) stale.forEach(f => console.error('✗ 与生成结果不一致：' + f + '（请重跑 node tools/build-pages.js）'));
  problems.forEach(p => console.error('✗ ' + p));
  if (problems.length || (CHECK_ONLY && stale.length)) process.exitCode = 1;
  else console.log('✓ 校验通过：导航与搜索入口都指向存在的页面，页脚来源 id 齐全' + (CHECK_ONLY ? '，磁盘上的页面与生成结果一致。' : '。'));
}
main();
