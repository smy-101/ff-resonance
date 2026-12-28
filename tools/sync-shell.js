#!/usr/bin/env node
/* =====================================================================
   tools/sync-shell.js —— 同步各页面的「壳」（零依赖，只需要 Node）
   ---------------------------------------------------------------------
   站点本身不需要构建：这个脚本只维护每个 HTML 页面里由标记注释包起来的
   三个壳区块，页面正文（标记之外的部分）始终是手写的、直接改即可。

     <!--ffrs:head--> … <!--/ffrs:head-->        <head> 里的 title / 字体 / 样式 / 脚本
     <!--ffrs:shell--> … <!--/ffrs:shell-->      skip link、图标精灵、侧栏、topbar、<main> 开始
     <!--ffrs:close--> … <!--/ffrs:close-->      </main>、页脚、收尾标签
   页面专属的大数据文件在 site.js 的 pages[].scripts 里声明，只写进该页面的 <head>（按需加载）

   壳的内容来自：
     assets/data/site.js      nav（侧栏）、pages（标题 / 面包屑 / 当前导航项 / 页脚来源）、sources
     tools/shell/*.html       模板（{{title}} {{desc}} {{crumb}} {{nav}} {{sources}} …）

   什么时候运行：
     - 改了 site.js 里的 nav / pages / sources 之后：node tools/sync-shell.js
     - 新增页面：先在 site.js 的 pages 里加一条，运行本脚本会生成只含壳的骨架，
       然后直接编辑那个 HTML 的正文。

   用法：
     node tools/sync-shell.js            写入有变化的页面，并列出校验结果
     node tools/sync-shell.js --check    只校验、不写（CI / 提交前用）
   ===================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const SHELL = path.join(__dirname, 'shell');
const CHECK_ONLY = process.argv.includes('--check');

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
const BLOCK = { head: ['<!--ffrs:head-->', '<!--/ffrs:head-->'], shell: ['<!--ffrs:shell-->', '<!--/ffrs:shell-->'], close: ['<!--ffrs:close-->', '<!--/ffrs:close-->'] };
const BLOCK_RE = {};
Object.keys(BLOCK).forEach(k => { BLOCK_RE[k] = new RegExp(BLOCK[k][0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\s\\S]*?' + BLOCK[k][1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); });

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
${BLOCK.head[0]}
${head.trim()}
${BLOCK.head[1]}
</head>
<body${bodyAttrs}>
${BLOCK.shell[0]}
${shell.trim()}
${BLOCK.shell[1]}
${content.replace(/^\n+|\n+$/g, '')}
${BLOCK.close[0]}
${close.trim()}
${BLOCK.close[1]}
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
  D.pages.forEach(p => { if (!navKeys.has(p.nav)) problems.push(p.file + '：pages.nav="' + p.nav + '" 不在 nav 里'); });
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
  /* 页面专属数据：大数据库的 db-*（db-index 除外）与 research/17–20 的 choices17 / mr18 / tips19 / caves20 / chests07 / tw00，只写进声明了它的页面 */
  const common = files.filter(f => f.startsWith('assets/data/') && !/\/(db-(enemies|abilities|gear|report|shops)|choices17|mr18|tips19|caves20|chests07|tw00)\.js$/.test(f));
  const problems2 = [];
  D.pages.forEach(page => (page.scripts || []).forEach(f => {
    if (!fs.existsSync(path.join(ROOT, f))) problems2.push(page.file + '：pages.scripts 指向不存在的文件 ' + f);
  }));
  problems.push(...problems2);
  const written = [], unchanged = [];
  D.pages.forEach(page => {
    const file = path.join(ROOT, page.file);
    const exists = fs.existsSync(file);
    let content = '';
    if (exists) {
      const old = fs.readFileSync(file, 'utf8');
      if (!Object.keys(BLOCK_RE).every(k => BLOCK_RE[k].test(old))) {
        problems.push(page.file + '：缺少 ffrs 标记注释，跳过（为避免覆盖手写内容）');
        return;
      }
      const a = old.indexOf(BLOCK.shell[1]), b = old.indexOf(BLOCK.close[0]);
      if (a < 0 || b < 0 || b < a) { problems.push(page.file + '：标记顺序不对，跳过'); return; }
      content = old.slice(a + BLOCK.shell[1].length, b);
    }
    const scripts = common.concat(page.scripts || [], ['assets/app.js', 'assets/pages.js']);
    const out = buildPage(D, scripts, page, content);
    if (exists && fs.readFileSync(file, 'utf8') === out) { unchanged.push(page.file); return; }
    if (!CHECK_ONLY) fs.writeFileSync(file, out);
    written.push((exists ? '更新 ' : '生成 ') + page.file);
  });
  written.forEach(w => console.log('  ' + w));
  console.log((CHECK_ONLY ? '校验' : '同步') + '：' + D.pages.length + ' 个页面，' + (CHECK_ONLY ? '需要更新 ' : '已写入 ') + written.length + '，未变化 ' + unchanged.length);
  if (problems.length) {
    problems.forEach(p => console.error('✗ ' + p));
    process.exitCode = 1;
  } else {
    console.log('✓ 校验通过：导航与搜索入口都指向存在的页面，页脚来源 id 齐全。');
  }
}
main();
