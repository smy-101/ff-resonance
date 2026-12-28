/* =====================================================================
   assets/app.js —— 全站共享：小工具、主题、侧栏抽屉、全局搜索、通用表格 /
   标签页 / 勾选存储。页面各自的渲染在 assets/pages.js（通过
   window.FFRS.addBoot / addIndexBuilder 挂进来）。
   ---------------------------------------------------------------------
   classic script，无模块、无 fetch，file:// 下全功能可用。
   依赖：assets/data/*.js 先加载（defer 顺序）。每个模块先检测元素再初始化。
   localStorage：
     ffrs-theme-v1      dark | light
     ffrs-nav-v1        侧栏分组折叠状态（JSON）
     ffrs-collection-v1    收集勾选状态（JSON map）
     ffrs.currentChapter      首页「当前章节」的章号
   ===================================================================== */
(function () {
  'use strict';

  var D = window.FFRS_DATA || {};
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var THEME_KEY = 'ffrs-theme-v1';
  var NAV_KEY = 'ffrs-nav-v1';
  var CK_KEY = 'ffrs-collection-v1';
  var CUR_KEY = 'ffrs.currentChapter';

  var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reducedMotion() { return !!(mqReduce && mqReduce.matches); }
  var isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || '');
  var collator;
  try { collator = new Intl.Collator('zh-Hans-CN', { numeric: true }); }
  catch (e) { collator = { compare: function (a, b) { return a < b ? -1 : a > b ? 1 : 0; } }; }

  /* ---------------------------------------------------------------------
     0. 小工具
     --------------------------------------------------------------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function byId(id) { return document.getElementById(id); }
  function fmt(n) { return typeof n === 'number' ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''; }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else node.setAttribute(k, v === true ? '' : String(v));
      });
    }
    if (!Array.isArray(children)) children = children ? [children] : [];
    children.forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  /* <svg class="…"><use href="#id"/></svg>，同文档引用在 file:// 下可用 */
  function svg(cls, useId, viewBox) {
    var s = document.createElementNS(SVG_NS, 'svg');
    s.setAttribute('class', cls);
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    if (viewBox) s.setAttribute('viewBox', viewBox);
    if (useId) {
      var u = document.createElementNS(SVG_NS, 'use');
      u.setAttribute('href', '#' + useId);
      s.appendChild(u);
    }
    return s;
  }
  function ico(name, cls) { return svg(cls || 'ico', name); }

  function setText(sel, text, root) {
    $$(sel, root).forEach(function (n) { n.textContent = text; });
  }
  function show(node, visible) { if (node) node.hidden = !visible; }

  /* 本机存储：不可用时静默降级 */
  var store = {
    read: function (key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } },
    write: function (key, val) { try { window.localStorage.setItem(key, val); return true; } catch (e) { return false; } },
    remove: function (key) { try { window.localStorage.removeItem(key); } catch (e) { /* ignore */ } }
  };
  function readJson(key) {
    try { var raw = store.read(key); var v = JSON.parse(raw); return v && typeof v === 'object' ? v : null; }
    catch (e) { return null; }
  }

  /* ---------------------------------------------------------------------
     图位：有图用图，没图显示占位框
     ---------------------------------------------------------------------
     图 = assets/data/gen/images.js 里的清单（tools/build-images.js 生成），
     按图位 key 查。o.key 是图位 key；o.size 是给人看的尺寸（"16:9 · 800×450"）；
     o.type / o.label 是占位框里的文字；o.alt 是图片的替代文字；o.eager = 首屏图不懒加载。
     每个图位（无论有没有图）都带 data-slot 与 data-size，自检脚本据此核对尺寸并导出图位清单。
     --------------------------------------------------------------------- */
  function imageFor(key) { var im = key && D.images && D.images[key]; return im && im.src ? im : null; }
  function sizeOf(size) { var m = /(\d+)×(\d+)/.exec(String(size || '')); return m ? m[1] + 'x' + m[2] : ''; }
  function ratioOf(size) {
    var s = String(size || '');
    var r = /(\d+)\s*[:/]\s*(\d+)/.exec(s);
    if (r) return r[1] + ' / ' + r[2];
    var m = /(\d+)×(\d+)/.exec(s);
    return m ? m[1] + ' / ' + m[2] : '';
  }
  function phEl(o) {
    var im = imageFor(o.key);
    var box = el('div', { class: 'ph' + (o.cls ? ' ' + o.cls : ''), role: 'img', 'aria-label': o.label, 'data-slot': o.key || null, 'data-size': sizeOf(o.size) || null });
    /* 图位比例：o.ratio 优先；否则从 size 里读（"16:9 · 960×540" 取 16:9，"720×1163" 取宽高之比） */
    var ratio = o.ratio || ratioOf(o.size);
    if (ratio) box.style.setProperty('--ph-ratio', ratio);
    if (im) {
      box.classList.add('ph--img');
      if (im.credit) box.setAttribute('data-credit', im.credit);
      var img = el('img', { src: im.src, width: String(im.w), height: String(im.h), alt: o.alt || im.alt || o.label, decoding: 'async' });
      if (!o.eager) img.setAttribute('loading', 'lazy');
      if (im.srcset && im.srcset.length) {
        img.setAttribute('srcset', im.srcset.map(function (v) { return v[0] + ' ' + v[1] + 'w'; }).join(', '));
        img.setAttribute('sizes', o.sizes || '100vw');
      }
      if (im.fit === 'contain') { img.classList.add('img--contain'); box.classList.add('ph--alpha'); }
      box.appendChild(img);
      if (im.credit) box.appendChild(el('span', { class: 'ph__credit' + (o.quietCredit ? ' sr-only' : ''), 'aria-hidden': 'true' }, [im.credit]));
      return box;
    }
    box.appendChild(el('span', { class: 'ph__in', 'aria-hidden': 'true' }, [
      svg('ph__ico', o.icon || 'i-picture'),
      el('span', { class: 'ph__type' }, [o.type]),
      el('span', { class: 'ph__size' }, [o.size])
    ]));
    return box;
  }
  /* 头像位 / 立绘位：衬线字记号 + 水晶底纹 + 右下角尺寸角标 */
  function avatarEl(o) {
    var im = imageFor(o.key);
    var cls = 'ph ' + (o.tall ? 'ph--portrait' : 'ph--avatar');
    if (im) { var o2 = { type: o.glyph, cls: o.tall ? 'ph--portrait' : 'ph--avatar' }; Object.keys(o).forEach(function (k) { o2[k] = o[k]; }); return phEl(o2); }
    var box = el('div', { class: cls, role: 'img', 'aria-label': o.label, 'data-slot': o.key || null, 'data-size': sizeOf(o.size) || null });
    box.appendChild(svg('ph__wm', 'i-crystal', '0 0 14 13'));
    box.appendChild(el('span', { class: 'ph__glyph', 'aria-hidden': 'true' }, [o.glyph]));
    box.appendChild(el('span', { class: 'ph__size', 'aria-hidden': 'true' }, [o.size]));
    return box;
  }
  function shotEl(o) {
    var im = imageFor(o.key);
    /* 图注：官方图「© SQUARE ENIX · 来源页」；攻略站截图用「截图：<站点>」（credit 里已含站点名，不再重复拼 source）。
       页面给了 data-src 就按它写（首页主视觉只写 © SQUARE ENIX，来源页在资料库）；图注已经写了来源，图上那枚 © 小条就只留给 DOM（屏幕上看不见）。 */
    var src = im ? (o.src || (im.credit && im.source && im.credit.indexOf(im.source) >= 0 ? im.credit : [im.credit, im.source].filter(Boolean).join(' · '))) : (o.src || '截图待补');
    if (o.quietCredit == null) o.quietCredit = !o.noCap && !!(im && im.credit && src);
    return el('figure', { class: 'shot' }, [
      phEl(o),
      o.noCap ? null : el('figcaption', null, [
        el('span', { class: 'shot__cap' }, [o.cap]),
        src ? el('span', { class: 'shot__src' }, [src]) : null
      ])
    ]);
  }
  /* 手写页面里的图位：<figure class="shot" data-slot="key" data-slot-static data-cap="…" data-alt="…" data-size="16:9 · 960×540" data-type="…"></figure>
     有 data-slot-static 的空容器由这里填入占位框或图片。data-nocap：不放图注（如首页的游戏标志）；
     data-quiet-credit：图上的 © 小条不显示（来源写在别处） */
  function fillStaticSlots(root) {
    $$('[data-slot-static]', root || document).forEach(function (host) {
      if (host.getAttribute('data-slot-done')) return;
      host.setAttribute('data-slot-done', '1');
      var d = {};
      ['slot', 'type', 'size', 'cap', 'alt', 'src', 'sizes'].forEach(function (k) { d[k] = host.getAttribute('data-' + k); });
      d.eager = host.hasAttribute('data-eager');
      var o = {
        key: d.slot, type: d.type || '截图待补', size: d.size || '', label: d.alt || d.cap || d.slot,
        alt: d.alt || '', cap: d.cap || '', src: d.src || '', eager: 'eager' in d, sizes: d.sizes || null,
        noCap: host.hasAttribute('data-nocap'), quietCredit: host.hasAttribute('data-quiet-credit') ? true : null
      };
      var isFigure = host.tagName === 'FIGURE';
      host.appendChild(isFigure ? shotEl(o) : phEl(o));
      if (isFigure) host.classList.add('shot--host');
      /* 容器自己的 data-slot / data-size 让给里面的图位元素，避免图位被数两遍 */
      host.removeAttribute('data-slot');
      host.removeAttribute('data-size');
    });
  }

  function chapterLabel(v) { return v.chapterLabel || ('第 ' + v.chapter + ' 章'); }
  function chapterById(n) {
    return (D.chapters || []).filter(function (c) { return c.n === Number(n); })[0] || null;
  }
  function chapterTitle(c) { return '第 ' + c.n + ' 章 · ' + c.title; }

  /* ---------------------------------------------------------------------
     启动登记：pages.js 在解析时登记，DOM 就绪后逐个执行，单个出错不影响其它
     --------------------------------------------------------------------- */
  var BOOTS = [], INDEX_BUILDERS = [];
  function addBoot(fn) { BOOTS.push(fn); }
  function addIndexBuilder(fn) { INDEX_BUILDERS.push(fn); }

  /* ---------------------------------------------------------------------
     1. 主题 / 快捷键文案
     --------------------------------------------------------------------- */
  function initTheme() {
    var root = document.documentElement;
    var btn = byId('theme-toggle');
    function apply(t) {
      root.setAttribute('data-theme', t);
      if (btn) {
        var label = t === 'dark' ? '切换为浅色主题' : '切换为深色主题';
        btn.setAttribute('aria-label', label);
        btn.setAttribute('title', label);
      }
    }
    apply(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    if (btn) {
      btn.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        store.write(THEME_KEY, next);
        apply(next);
      });
    }
    var kbdText = isMac ? '⌘ K' : 'Ctrl K';
    $$('[data-kbd]').forEach(function (k) { k.textContent = kbdText; });
    var k = byId('search-kbd');
    if (k) k.textContent = kbdText;
  }

  /* ---------------------------------------------------------------------
     2. 侧栏：分组折叠（状态存 ffrs-nav-v1）+ 移动端抽屉
     --------------------------------------------------------------------- */
  function initNav() {
    var sidebar = byId('sidebar');
    var openBtn = byId('nav-open');
    var closeBtn = byId('nav-close');
    var scrim = byId('nav-scrim');
    var app = byId('app');
    if (!sidebar || !openBtn || !closeBtn || !scrim || !app) return;
    var mq = window.matchMedia('(max-width: 1199.98px)');

    /* 折叠分组：默认全部展开。收起状态在首帧前已由 head + 侧栏后的内联脚本贴好
       （tools/shell/head.html、shell-open.html：html[data-nav-collapsed] + .nav-boot 关过渡），
       这里按存储再对齐一遍、绑事件，然后下一帧撤掉 .nav-boot */
    var state = readJson(NAV_KEY) || {};
    function applyGroup(g, expanded) {
      g.classList.toggle('is-collapsed', !expanded);
      var t = $('.nav__toggle', g);
      if (t) t.setAttribute('aria-expanded', String(expanded));
    }
    $$('.nav__group', sidebar).forEach(function (g) {
      var key = g.getAttribute('data-nav');
      applyGroup(g, state[key] !== false);
      var t = $('.nav__toggle', g);
      if (t) {
        t.addEventListener('click', function () {
          var next = g.classList.contains('is-collapsed');
          applyGroup(g, next);
          state[key] = next;
          store.write(NAV_KEY, JSON.stringify(state));
        });
      }
    });
    (function endNavBoot() {
      var root = document.documentElement;
      function done() { root.classList.remove('nav-boot'); root.removeAttribute('data-nav-collapsed'); }
      if (window.requestAnimationFrame) requestAnimationFrame(function () { requestAnimationFrame(done); });
      else done();
    })();

    /* 抽屉 */
    var isOpen = false;
    var lastFocus = null;
    function syncInert() {
      if ('inert' in sidebar) sidebar.inert = mq.matches && !isOpen;
    }
    function setOpen(open) {
      if (open === isOpen) return;
      isOpen = open;
      sidebar.classList.toggle('is-open', open);
      scrim.hidden = !open;
      document.documentElement.classList.toggle('nav-open', open);
      openBtn.setAttribute('aria-expanded', String(open));
      app.inert = mq.matches ? open : false;
      syncInert();
      syncSkip();
      if (open) {
        lastFocus = document.activeElement && document.activeElement !== document.body ? document.activeElement : openBtn;
        requestAnimationFrame(function () { if (isOpen) closeBtn.focus(); });
      } else {
        app.inert = false;
        if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
        lastFocus = null;
      }
    }
    openBtn.addEventListener('click', function () { setOpen(true); });
    closeBtn.addEventListener('click', function () { setOpen(false); });
    scrim.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) { e.preventDefault(); setOpen(false); }
    });
    function onBreakpoint() {
      if (!mq.matches && isOpen) {
        isOpen = false;
        sidebar.classList.remove('is-open');
        scrim.hidden = true;
        document.documentElement.classList.remove('nav-open');
        openBtn.setAttribute('aria-expanded', 'false');
        lastFocus = null;
      }
      app.inert = false;
      syncInert();
      syncSkip();
    }
    if (mq.addEventListener) mq.addEventListener('change', onBreakpoint);
    else if (mq.addListener) mq.addListener(onBreakpoint);
    onBreakpoint();

    /* 焦点圈在抽屉里：Tab / Shift+Tab 到头就绕回另一端；skip link 打开期间不可达 */
    var skip = $('a.skip');
    function focusables() {
      return $$('a[href], button, [tabindex]:not([tabindex="-1"])', sidebar).filter(function (n) {
        return getComputedStyle(n).visibility !== 'hidden' && !n.closest('.is-collapsed') && !n.disabled;
      });
    }
    sidebar.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !isOpen) return;
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    function syncSkip() { if (skip && 'inert' in skip) skip.inert = mq.matches && isOpen; }
    syncSkip();

    /* 移动端点了链接就收起 */
    $$('a[href]', sidebar).forEach(function (a) {
      a.addEventListener('click', function () { if (isOpen) setOpen(false); });
    });

    /* 指向 <details> 的同页链接：先展开再跳 */
    $$('a[href^="#"]').forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var target = id && byId(id);
      if (!target) return;
      var details = target.tagName === 'DETAILS' ? target : target.closest('details');
      if (details) a.addEventListener('click', function () { details.open = true; });
    });
  }

  /* ---------------------------------------------------------------------
     3. 搜索弹层（Ctrl / ⌘ + K）。索引由 pages.js 的 addIndexBuilder 补充。
     --------------------------------------------------------------------- */
  var TYPE_PRIO = { '页面': 0, '目标': 1, '首领': 2, '幻兵': 3, '幻兽': 4, '角色': 5, '怪物': 6, '装备': 7, '能力': 8, '术语': 9, '支线': 10, '奖杯': 11 };
  var SEARCH = { dialog: null, input: null, list: null, hint: null, index: null, results: [], active: 0, opener: null };

  function buildIndex() {
    var idx = [];
    function add(type, title, alias, href, sum) {
      var al = (alias || []).filter(Boolean).map(String);
      idx.push({
        type: type, title: title, alias: al, href: href, sum: sum || '',
        key: (title + ' ' + al.join(' ')).toLowerCase(),
        prio: TYPE_PRIO[type] === undefined ? 9 : TYPE_PRIO[type]
      });
    }
    /* 页面：来自 site.js 的 pages 与 pageAnchors */
    (D.pages || []).forEach(function (p) {
      if (!p.search) return;
      add('页面', p.title, p.search.concat([p.file.replace(/\.html?$/, '')]), p.file, p.desc);
    });
    (D.pageAnchors || []).forEach(function (a) { add('页面', a.title, a.alias, a.href, a.sum); });
    INDEX_BUILDERS.forEach(function (fn) { try { fn(add); } catch (e) { /* 单个构建器出错不影响搜索 */ } });
    return idx;
  }

  function scoreEntry(entry, q) {
    var t = entry.title.toLowerCase();
    if (t === q) return 100;
    if (t.indexOf(q) === 0) return 80;
    var ti = t.indexOf(q);
    if (ti >= 0) return 60 - Math.min(ti, 20);
    var ai = entry.key.indexOf(q);
    if (ai >= 0) return 40 - Math.min(ai, 30) * 0.5;
    return -1;
  }
  function search(q) {
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return SEARCH.index.map(function (e) {
      var s = 0;
      for (var i = 0; i < words.length; i++) {
        var w = scoreEntry(e, words[i]);
        if (w < 0) return null;
        s += w;
      }
      return { e: e, s: s };
    }).filter(Boolean).sort(function (a, b) {
      return (b.s - a.s) || (a.e.prio - b.e.prio) || collator.compare(a.e.title, b.e.title);
    }).map(function (r) { return r.e; });
  }

  /* 安全高亮：只用文本节点与 <mark>，不拼 innerHTML */
  function highlighted(text, words) {
    var frag = document.createDocumentFragment();
    var lower = text.toLowerCase();
    var ranges = [];
    words.forEach(function (w) {
      var i = lower.indexOf(w);
      if (i >= 0) ranges.push([i, i + w.length]);
    });
    if (!ranges.length) { frag.appendChild(document.createTextNode(text)); return frag; }
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var pos = 0;
    ranges.forEach(function (r) {
      if (r[0] < pos) return;
      if (r[0] > pos) frag.appendChild(document.createTextNode(text.slice(pos, r[0])));
      frag.appendChild(el('mark', null, [text.slice(r[0], r[1])]));
      pos = r[1];
    });
    if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
    return frag;
  }

  function resultItem(entry, i, words) {
    var aliasHit = words.some(function (w) { return entry.alias.some(function (a) { return a.toLowerCase().indexOf(w) >= 0; }); });
    var li = el('li', { class: 'sr', id: 'sr-' + i, role: 'option', 'aria-selected': 'false' });
    var body = el('span', { class: 'sr__body' });
    var title = el('span', { class: 'sr__t' });
    title.appendChild(highlighted(entry.title, words));
    var sub = el('span', { class: 'sr__s' });
    sub.appendChild(highlighted(entry.alias.length ? entry.alias.join(' / ') : entry.sum, words));
    if (aliasHit && entry.sum) sub.appendChild(document.createTextNode(' · ' + entry.sum));
    body.appendChild(title);
    body.appendChild(sub);
    var a = el('a', { class: 'sr__a', href: entry.href, tabindex: '-1' }, [
      el('span', { class: 'tag tag-' + (entry.type === '页面' ? 'page' : 'type') }, [entry.type]),
      body,
      ico('i-chevron-r', 'ico ico--sm sr__go')
    ]);
    a.addEventListener('mousedown', function (e) { e.preventDefault(); });   /* 保持输入框焦点 */
    a.addEventListener('click', function () { closeSearch(false); });
    li.appendChild(a);
    return li;
  }

  function renderResults() {
    var q = SEARCH.input.value.trim();
    var list = SEARCH.list;
    list.textContent = '';
    SEARCH.active = 0;
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    var results;
    if (!q) {
      results = SEARCH.defaults;
      SEARCH.hint.textContent = '输入关键词开始搜索 · ↑ ↓ 选择 · Enter 打开 · Esc 关闭';
    } else {
      results = search(q);
      if (results.length > 12) {
        SEARCH.hint.textContent = '共 ' + results.length + ' 条匹配，显示前 12 条——继续输入可以缩小范围。';
        results = results.slice(0, 12);
      } else if (!results.length) {
        SEARCH.hint.textContent = '没有找到「' + q + '」。试试「塞壬 / 雷因 / ベルモーダー」。';
      } else {
        SEARCH.hint.textContent = '找到 ' + results.length + ' 条 · ↑ ↓ 选择 · Enter 打开 · Esc 关闭';
      }
    }
    SEARCH.results = results;
    if (!results.length) {
      list.appendChild(el('li', { class: 'search__empty' }, [
        el('p', { class: 'empty__t', text: '没有匹配的资料' }),
        el('p', { class: 'empty__d' }, ['试试 ', el('b', null, ['塞壬']), ' / ', el('b', null, ['Siren']), ' / ', el('b', null, ['セイレーン'])])
      ]));
      SEARCH.input.removeAttribute('aria-activedescendant');
      return;
    }
    results.forEach(function (e, i) { list.appendChild(resultItem(e, i, words)); });
    setActive(0);
  }

  function setActive(i) {
    var items = $$('.sr', SEARCH.list);
    if (!items.length) return;
    SEARCH.active = Math.max(0, Math.min(i, items.length - 1));
    items.forEach(function (li, k) {
      var on = k === SEARCH.active;
      li.classList.toggle('is-active', on);
      li.setAttribute('aria-selected', String(on));
    });
    SEARCH.input.setAttribute('aria-activedescendant', items[SEARCH.active].id);
    var cur = items[SEARCH.active];
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
  }

  function ensureDialog() {
    if (SEARCH.dialog) return;
    SEARCH.index = buildIndex();
    var byHref = function (h) { for (var i = 0; i < SEARCH.index.length; i++) if (SEARCH.index[i].href === h) return SEARCH.index[i]; return null; };
    SEARCH.defaults = ['chapter-1.html', 'bosses.html', 'battle.html#loop', 'visions.html#v-cloud', 'espers.html', 'checklist.html#tab-slate'].map(byHref).filter(Boolean);

    var dlg = el('dialog', { class: 'search', id: 'search-dialog', 'aria-label': '搜索资料' });
    SEARCH.input = el('input', {
      id: 'search-input', class: 'search__input', type: 'text', role: 'combobox', 'aria-autocomplete': 'list',
      'aria-expanded': 'true', 'aria-controls': 'search-results', 'aria-label': '搜索资料',
      placeholder: '搜索首领、幻兵、角色、术语…', autocomplete: 'off', spellcheck: 'false'
    });
    SEARCH.list = el('ul', { class: 'search__results', id: 'search-results', role: 'listbox', 'aria-label': '搜索结果' });
    SEARCH.hint = el('p', { class: 'search__hint', id: 'search-status', 'aria-live': 'polite' });
    var closeBtn = el('button', { type: 'button', class: 'icon-btn', id: 'search-close', 'aria-label': '关闭搜索' }, [ico('i-close')]);
    dlg.appendChild(el('div', { class: 'search__field' }, [ico('i-search'), SEARCH.input, closeBtn]));
    dlg.appendChild(SEARCH.list);
    dlg.appendChild(SEARCH.hint);
    document.body.appendChild(dlg);
    SEARCH.dialog = dlg;

    SEARCH.input.addEventListener('input', renderResults);
    SEARCH.input.addEventListener('keydown', function (e) {
      var n = SEARCH.results.length;
      if (e.key === 'ArrowDown') { e.preventDefault(); if (n) setActive(SEARCH.active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (n) setActive(SEARCH.active - 1); }
      else if (e.key === 'Home') { e.preventDefault(); if (n) setActive(0); }
      else if (e.key === 'End') { e.preventDefault(); if (n) setActive(n - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); if (n) { var href = SEARCH.results[SEARCH.active].href; closeSearch(false); window.location.href = href; } }
    });
    /* 鼠标在结果上按下并拖到遮罩松开时不误关闭 */
    var downOnBackdrop = false;
    dlg.addEventListener('mousedown', function (e) { downOnBackdrop = e.target === dlg; });
    dlg.addEventListener('click', function (e) { if (e.target === dlg && downOnBackdrop) closeSearch(); downOnBackdrop = false; });
    closeBtn.addEventListener('click', function () { closeSearch(); });
    dlg.addEventListener('close', function () {
      document.documentElement.classList.remove('search-open');
      var op = SEARCH.opener;
      SEARCH.opener = null;
      if (op && typeof op.focus === 'function' && document.contains(op)) op.focus();
    });
  }

  function openSearch(opener) {
    ensureDialog();
    if (SEARCH.dialog.open) { SEARCH.input.focus(); return; }
    SEARCH.opener = opener || document.activeElement;
    SEARCH.input.value = '';
    renderResults();
    document.documentElement.classList.add('search-open');
    if (typeof SEARCH.dialog.showModal === 'function') SEARCH.dialog.showModal();
    else SEARCH.dialog.setAttribute('open', '');
    SEARCH.input.focus();
  }
  function closeSearch(restore) {
    if (!SEARCH.dialog || !SEARCH.dialog.open) return;
    if (typeof SEARCH.dialog.close === 'function') SEARCH.dialog.close();
    else {
      SEARCH.dialog.removeAttribute('open');
      document.documentElement.classList.remove('search-open');
    }
    if (restore === false) SEARCH.opener = null;
  }

  function initSearch() {
    var trigger = byId('search-open');
    if (trigger) trigger.addEventListener('click', function () { openSearch(trigger); });
    $$('[data-search-open]').forEach(function (b) { b.addEventListener('click', function () { openSearch(b); }); });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (SEARCH.dialog && SEARCH.dialog.open) SEARCH.input.focus();
        else openSearch(document.activeElement);
      }
    });
  }

  /* ---------------------------------------------------------------------
     4. 收集进度存储（key 见 CK_KEY）
        JSON map，例如 {"vision-cloud":true,"esper-siren":true,
        "slate-1-4-2":true}（石板：第 1 章、第 4 处地点、第 2 个）
        读取时忽略未知键与坏数据。
     --------------------------------------------------------------------- */
  var CK = { total: 0, groups: {}, keyGroup: {} };
  function buildCkModel() {
    /* 石板：按地点展开成 99 个勾选键 */
    var slate = [];
    (D.slate ? D.slate.places : []).forEach(function (p, pi) {
      for (var i = 1; i <= p.count; i++) {
        slate.push({ key: p.key + '-' + i, n: i, place: p, name: p.region + ' ' + p.place + ' ' + i });
      }
    });
    var vision = (D.visions || []).map(function (v) { return { key: 'vision-' + v.slug, n: v.name, vision: v }; });
    var esper = (D.espers || []).map(function (e) { return { key: 'esper-' + (e.id || e.slug), n: e.name, esper: e }; });
    /* 成就（research/12：40 个奖杯）计入收集总进度；支线（research/11：33 个）用同一个存储但单独算进度 */
    var ach = (((D.trophies12 || {}).trophies) || []).map(function (t) { return { key: 'ach-' + t.id, n: t.name, ach: t }; });
    var quest = (((D.quests11 || {}).quests) || []).map(function (q) { return { key: 'quest-' + q.n, n: q.name, quest: q }; });
    /* 洞窟之主 15（research/20）计入收集总进度：key = cave-<序号> */
    var cave = (((D.caves20 || {}).list) || []).map(function (c) { return { key: 'cave-' + c.n, n: c.name, cave: c }; });
    CK.groups = { slate: slate, vision: vision, esper: esper, ach: ach, quest: quest, cave: cave };
    CK.total = slate.length + vision.length + esper.length + ach.length + cave.length;
    CK.questTotal = quest.length;
    CK.keyGroup = {};
    ['slate', 'vision', 'esper', 'ach', 'quest', 'cave'].forEach(function (g) {
      CK.groups[g].forEach(function (it) { CK.keyGroup[it.key] = g; });
    });
  }
  function readCollection() {
    var out = {};
    var obj = readJson(CK_KEY);
    if (!obj || Array.isArray(obj)) return out;
    Object.keys(obj).forEach(function (k) {
      if (CK.keyGroup[k] && obj[k] === true) out[k] = true;
    });
    return out;
  }
  function writeCollection(map) { return store.write(CK_KEY, JSON.stringify(map)); }
  function countGroup(map, g) {
    return CK.groups[g].filter(function (it) { return map[it.key] === true; }).length;
  }
  function setBar(node, now, max) {
    if (!node) return 0;
    var pct = max ? Math.round(now / max * 100) : 0;
    node.setAttribute('aria-valuenow', String(now));
    node.setAttribute('aria-valuemax', String(max));
    var fill = $('.bar__fill', node);
    if (fill) fill.style.width = pct + '%';
    return pct;
  }
  /* 勾选行的通用接线：真实 checkbox 是 .vh，样式挂在 label 上 */
  function wireCheck(node, input, key, onChange) {
    function sync() {
      var on = input.checked;
      node.classList.toggle('is-checked', on);
      var map = readCollection();
      if (on) map[key] = true; else delete map[key];
      writeCollection(map);
      if (onChange) onChange(on);
    }
    input.addEventListener('change', sync);
    input.addEventListener('focus', function () { node.classList.add('is-focus'); });
    input.addEventListener('blur', function () { node.classList.remove('is-focus'); });
    return {
      set: function (on) {
        input.checked = on;
        node.classList.toggle('is-checked', on);
      }
    };
  }

  /* ---------------------------------------------------------------------
     5. 「当前章节」（存 ffrs.currentChapter）。变化时通知登记过的监听器。
     --------------------------------------------------------------------- */
  var CUR_LISTENERS = [];
  function getCurrentChapter() {
    var v = Number(store.read(CUR_KEY));
    return chapterById(v) ? Number(v) : 1;
  }
  function setCurrentChapter(n) {
    n = Number(n);
    if (!chapterById(n)) return;
    store.write(CUR_KEY, String(n));
    CUR_LISTENERS.forEach(function (fn) { try { fn(n); } catch (e) { /* ignore */ } });
  }
  function onCurrentChange(fn) { CUR_LISTENERS.push(fn); }

  /* ---------------------------------------------------------------------
     6. 可排序表格（通用）：表头 <th data-key><button class="th-sort">
     --------------------------------------------------------------------- */
  function sortableTable(table, rows) {
    if (!table) return;
    var ths = $$('th[data-key]', table);
    var state = { key: null, dir: 0 };
    function cmp(a, b) {
      var va = a.sort[state.key], vb = b.sort[state.key];
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      var r = (typeof va === 'number' && typeof vb === 'number') ? va - vb : collator.compare(String(va), String(vb));
      return state.dir > 0 ? r : -r;
    }
    function apply() {
      ths.forEach(function (th) {
        var key = th.getAttribute('data-key');
        var active = key === state.key && state.dir !== 0;
        th.setAttribute('aria-sort', active ? (state.dir > 0 ? 'ascending' : 'descending') : 'none');
        var btn = $('.th-sort', th);
        if (btn) btn.setAttribute('aria-label', btn.textContent.replace(/(升序|降序)/g, '').trim() + (active ? (state.dir > 0 ? '（当前升序，点击改降序）' : '（当前降序，点击恢复默认顺序）') : '（点击升序排序）'));
      });
      var sorted = state.dir === 0 ? rows.slice() : rows.slice().sort(cmp);
      var body = table.tBodies[0];
      sorted.forEach(function (r) { body.appendChild(r.el); });
    }
    ths.forEach(function (th) {
      var btn = $('.th-sort', th);
      if (!btn) return;
      btn.addEventListener('click', function () {
        var key = th.getAttribute('data-key');
        if (state.key !== key) state = { key: key, dir: 1 };
        else if (state.dir === 1) state.dir = -1;
        else state = { key: null, dir: 0 };
        apply();
      });
    });
    apply();
    return {
      reset: function () { state = { key: null, dir: 0 }; apply(); }
    };
  }
  /* 可排序表头：名称、排序键、是否右对齐数字 */
  function sortTh(label, key, numeric) {
    return el('th', { scope: 'col', 'data-key': key, 'aria-sort': 'none', class: numeric ? 'num-col' : null }, [
      el('button', { type: 'button', class: 'th-sort' }, [
        label,
        svg('ico ico--sm th-sort__u', 'i-sort-up'),
        svg('ico ico--sm th-sort__d', 'i-sort-down')
      ])
    ]);
  }
  /* 筛选控件状态同步：计数 / 空态 / 清除按钮 */
  function syncFilterUI(opts) {
    var visible = opts.rows.filter(function (r) { return !r.el.hidden; }).length;
    setText(opts.countSel, String(visible), opts.root);
    show(opts.empty, visible === 0 && opts.rows.length > 0);
    if (opts.collection) show(opts.collection, visible !== 0);
    if (opts.clearBtn) show(opts.clearBtn, opts.isFiltered());
  }
  function tableWrap(table, hint) {
    var wrap = el('div', { class: 'table-wrap' }, [table]);
    return { wrap: wrap, hint: hint ? el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']) : null };
  }

  /* ---------------------------------------------------------------------
     7. 通用标签页：.tabs[role="tablist"] 内的 [role="tab"][data-tab] 与
        #tab-<key> 面板。支持 #tab-<key> 直达，以及指向面板内某个 id 的
        锚点（自动切到所在面板）。切标签页用 history.replaceState 更新 hash。
     --------------------------------------------------------------------- */
  function initTabs(tablist, opts) {
    opts = opts || {};
    if (!tablist) return null;
    var keys = $$('[role="tab"]', tablist).map(function (b) { return b.getAttribute('data-tab'); });
    if (!keys.length) return null;
    var tabs = {}, panels = {}, cur = null;
    keys.forEach(function (k) { tabs[k] = $('[role="tab"][data-tab="' + k + '"]', tablist); panels[k] = byId('tab-' + k); });
    var onChange = opts.onChange || null;

    function select(key, updateHash) {
      if (!panels[key]) key = keys[0];
      cur = key;
      keys.forEach(function (k) {
        var on = k === key;
        if (tabs[k]) {
          tabs[k].setAttribute('aria-selected', String(on));
          tabs[k].setAttribute('tabindex', on ? '0' : '-1');
        }
        show(panels[k], on);
      });
      if (updateHash !== false) {
        try { history.replaceState(null, '', '#tab-' + key); }
        catch (e) { try { location.hash = 'tab-' + key; } catch (e2) { /* ignore */ } }
      }
      if (onChange) onChange(key);
    }
    tablist.addEventListener('click', function (e) {
      var t = e.target.closest('[role="tab"]');
      if (t) select(t.getAttribute('data-tab'), true);
    });
    tablist.addEventListener('keydown', function (e) {
      var c = e.target.closest('[role="tab"]');
      if (!c) return;
      var i = keys.indexOf(c.getAttribute('data-tab'));
      var next = null;
      if (e.key === 'ArrowRight') next = (i + 1) % keys.length;
      else if (e.key === 'ArrowLeft') next = (i - 1 + keys.length) % keys.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = keys.length - 1;
      if (next === null) return;
      e.preventDefault();
      select(keys[next], true);
      if (tabs[keys[next]]) tabs[keys[next]].focus();
    });
    /* 页面开了 scroll-behavior: smooth，behavior:'auto' 也会平滑滚动；直达链接的校正必须是瞬时的。 */
    function instantScroll(run) {
      try { run('instant'); return; } catch (e) { /* 老引擎不认 'instant' */ }
      var root = document.documentElement, prev = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      try { run('auto'); } finally { root.style.scrollBehavior = prev; }
    }
    function revealTablist(smooth) {
      var bar = $('.topbar');
      var limit = (bar ? bar.offsetHeight : 56) + 16;
      var y = tablist.getBoundingClientRect().top + window.pageYOffset - limit;
      if (smooth && !reducedMotion()) window.scrollTo({ top: y, behavior: 'smooth' });
      else instantScroll(function (behavior) { window.scrollTo({ top: y, behavior: behavior }); });
    }
    function correctTablistOnce() {
      var bar = $('.topbar');
      var limit = (bar ? bar.offsetHeight : 56) + 8;
      if (tablist.getBoundingClientRect().top < limit) revealTablist(false);
    }
    function scheduleTablistCorrection() {
      requestAnimationFrame(correctTablistOnce);
      var again = function () { correctTablistOnce(); setTimeout(correctTablistOnce, 80); };
      if (document.readyState === 'complete') setTimeout(again, 0);
      else window.addEventListener('load', again, { once: true });
    }
    $$('[data-goto]', document).forEach(function (b) {
      var key = b.getAttribute('data-goto');
      if (!panels[key]) return;
      b.addEventListener('click', function () { select(key, true); revealTablist(true); });
    });
    function handleHash(initial) {
      var h = location.hash.replace('#', '');
      if (!h) return false;
      if (h.indexOf('tab-') === 0 && panels[h.slice(4)]) {
        select(h.slice(4), false);
        scheduleTablistCorrection();
        return true;
      }
      var target = byId(h);
      if (!target) return false;
      var panel = target.closest('[role="tabpanel"]');
      if (panel && panels[panel.id.replace('tab-', '')]) {
        select(panel.id.replace('tab-', ''), false);
        requestAnimationFrame(function () {
          if (initial) instantScroll(function (behavior) { target.scrollIntoView({ block: 'center', behavior: behavior }); });
          else target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' });
        });
        return true;
      }
      return false;
    }
    window.addEventListener('hashchange', function () { handleHash(false); });
    handleHash(true);
    if (!cur) select(opts.initial || keys[0], false);
    return { select: select, current: function () { return cur; } };
  }

  /* ---------------------------------------------------------------------
     7c. 难度切换（全站通用；倍率表在 assets/data/core.js 的 F.difficulty，
         research/22 §一）：默认普通，选择记在 localStorage；切换时
         HP / 破防槽 / 速度按倍率换算（页面自己注册 diffOn 刷新）。
         界面：
           顶栏  桌面 = 分段控件（轻松 / 普通 / 专家）+「换算说明」；
                 手机（<640）= 一个「普通 ▾」按钮，点开是难度列表 +「换算说明」
           弹层  #diff-help 换算说明（默认收起）
           提示  #diff-bar 只在难度不是普通时出现的一行短提示（可关闭）；
                 普通难度是基准，不再常驻说明
     --------------------------------------------------------------------- */
  var DIFF_LISTENERS = [];
  var DIFF_CUR = 'normal';
  function diffCfg() { return D.difficulty || null; }
  function diffKey() { return DIFF_CUR; }
  function diffDef() { var c = diffCfg(); return (c && c.def) || 'normal'; }
  function diffName(k) { var c = diffCfg(); return ((c && c.names) || {})[k || DIFF_CUR] || (k || DIFF_CUR); }
  function diffMult(kind, k) {
    var c = diffCfg();
    var m = c && c.mult && c.mult[kind];
    if (!m) return 1;
    var v = m[k || DIFF_CUR];
    return typeof v === 'number' ? v : 1;
  }
  function diffConv(kind, n, k) {
    if (n == null || isNaN(n)) return n;
    return Math.round(Number(n) * diffMult(kind, k));
  }
  function diffIsNormal(k) { return (k || DIFF_CUR) === diffDef(); }
  function diffOn(fn) { if (typeof fn === 'function') DIFF_LISTENERS.push(fn); }
  function diffTag(k) {
    if (diffIsNormal(k)) return null;
    return el('small', { class: 'diff-tag', title: '按当前难度（' + diffName(k) + '）换算：普通难度的基准值 ×倍率，四舍五入取整' }, ['换算值']);
  }
  /* 换算说明弹层里的行：倍率表的键 → 玩家看得懂的名称（经验 / 金币并作一行） */
  var DIFF_ROWS = [['hp', '敌人 HP'], ['br', '破防槽'], ['spd', '速度'], ['taken', '我方受到的伤害'], ['dealt', '我方造成的伤害'], ['mrp', '精通点数 MRP'], [['exp', 'gil'], '经验值 / 金币']];
  function initDifficulty() {
    var cfg = diffCfg();
    if (!cfg) return;
    var keys = cfg.order || ['easy', 'normal', 'hard'];
    var key = cfg.key || 'ffrs-difficulty';
    var saved = store.read(key);
    DIFF_CUR = keys.indexOf(saved) >= 0 ? saved : diffDef();
    var root = document.documentElement;
    root.setAttribute('data-diff', DIFF_CUR);

    var btns = {};
    var box = null, curBtn = null, curText = null, sheet = null, helpBtn = null, help = null, helpCloser = null;
    var bar = null, dismissed = false;

    /* ---------- 顶栏 ---------- */
    var actions = $('.topbar__actions');
    if (actions) {
      box = el('div', { class: 'diff', id: 'diff' });
      curText = el('span', { class: 'diff__cur-t' }, [diffName()]);
      curBtn = el('button', { type: 'button', class: 'diff__cur', id: 'diff-cur', 'aria-haspopup': 'true', 'aria-expanded': 'false', 'aria-controls': 'diff-sheet' }, [
        el('span', { class: 'diff__cur-lbl', 'aria-hidden': 'true' }, ['难度']),
        curText,
        ico('i-chevron', 'ico ico--sm diff__chev')
      ]);
      box.appendChild(curBtn);
      sheet = el('div', { class: 'diff__sheet', id: 'diff-sheet' });
      var sw = el('div', { class: 'diff-switch', role: 'group', 'aria-label': '难度切换', id: 'diff-switch' });
      sw.appendChild(el('span', { class: 'diff-switch__lbl', 'aria-hidden': 'true' }, ['难度']));
      keys.forEach(function (k) {
        var b = el('button', { type: 'button', class: 'diff-switch__btn', 'data-diff': k, 'aria-pressed': 'false', title: (cfg.names || {})[k] || k }, [diffName(k)]);
        b.addEventListener('click', function () { setDifficulty(k); setSheet(false); });
        btns[k] = b; sw.appendChild(b);
      });
      sheet.appendChild(sw);
      helpBtn = el('button', { type: 'button', class: 'diff__help-btn', id: 'diff-help-btn', 'aria-expanded': 'false', 'aria-controls': 'diff-help' }, [ico('i-info', 'ico ico--sm'), '换算说明']);
      sheet.appendChild(helpBtn);
      box.appendChild(sheet);
      actions.insertBefore(box, actions.firstChild);

      /* ---------- 换算说明弹层（挂在 body 下，避开 topbar 的 backdrop-filter；默认收起） ---------- */
      help = el('div', { class: 'diff-help', id: 'diff-help', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'diff-help-title', hidden: true });
      helpCloser = el('button', { type: 'button', class: 'icon-btn diff-help__close', id: 'diff-help-close', 'aria-label': '关闭换算说明' }, [ico('i-close')]);
      help.appendChild(el('div', { class: 'diff-help__head' }, [el('h2', { class: 'diff-help__title', id: 'diff-help-title' }, ['难度换算说明']), helpCloser]));
      help.appendChild(el('p', { class: 'diff-help__lead' }, ['普通难度是基准（×1）。切到轻松或专家后，表里的敌人 HP、破防槽、速度按下面的倍率换算，并标「换算值」（四舍五入取整）。']));
      var tbl = el('table', { class: 'table table--mini diff-help__table' });
      var hr = el('tr');
      hr.appendChild(el('th', { scope: 'col' }, ['项目']));
      keys.forEach(function (k) { hr.appendChild(el('th', { scope: 'col', class: 'tn' }, [diffName(k)])); });
      tbl.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      DIFF_ROWS.forEach(function (row) {
        var kinds = Array.isArray(row[0]) ? row[0] : [row[0]];
        var tr = el('tr');
        tr.appendChild(el('th', { scope: 'row' }, [row[1]]));
        keys.forEach(function (k) {
          var vals = kinds.map(function (kind) { return diffMult(kind, k); });
          /* 经验值 / 金币并作一行：两列倍率相同时只写一个 */
          var shown = vals.every(function (v) { return v === vals[0]; }) ? '×' + String(vals[0]) : vals.map(function (v) { return '×' + String(v); }).join(' / ');
          tr.appendChild(el('td', { class: 'tn' }, [shown]));
        });
        tb.appendChild(tr);
      });
      tbl.appendChild(tb);
      help.appendChild(el('div', { class: 'diff-help__table-wrap' }, [tbl]));
      help.appendChild(el('p', { class: 'diff-help__note' }, ['只改数值，不改招式、掉落、属性相性和出现地点。' + (cfg.note || '')]));
      document.body.appendChild(help);
      helpBtn.addEventListener('click', function () { setHelp(help.hidden); });
      helpCloser.addEventListener('click', function () { setHelp(false); if (helpBtn) helpBtn.focus(); });
      /* 点外面 / Esc 收起；打开抽屉或搜索时也收起 */
      document.addEventListener('mousedown', function (e) {
        if (!box) return;
        if (e.target.closest && e.target.closest('#diff, #diff-help')) return;
        setSheet(false); setHelp(false);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        var changed = false;
        if (box && box.classList.contains('is-open')) { setSheet(false); changed = true; if (curBtn) curBtn.focus(); }
        if (help && !help.hidden) { setHelp(false); changed = true; if (helpBtn) helpBtn.focus(); }
        if (changed) e.stopPropagation();
      }, true);
      if (window.MutationObserver) {
        new MutationObserver(function () { if (root.classList.contains('nav-open') || root.classList.contains('search-open')) { setSheet(false); setHelp(false); } })
          .observe(root, { attributes: true, attributeFilter: ['class'] });
      }
    }
    function setSheet(open) {
      if (!box || !curBtn) return;
      box.classList.toggle('is-open', !!open);
      curBtn.setAttribute('aria-expanded', String(!!open));
      if (open) setHelp(false);
    }
    function setHelp(open) {
      if (!help) return;
      open = !!open;
      if (open) setSheet(false);
      if (help.hidden === !open) return;
      help.hidden = !open;
      if (helpBtn) helpBtn.setAttribute('aria-expanded', String(open));
      if (open) { var c = $('.diff-help__close', help); if (c) c.focus(); }
    }
    if (curBtn) curBtn.addEventListener('click', function () { setSheet(!box.classList.contains('is-open')); });

    /* ---------- 页面顶部的一行短提示：只在难度不是普通时出现，可关闭 ---------- */
    var main = byId('main');
    if (main) {
      bar = el('div', { class: 'diff-bar', id: 'diff-bar', role: 'status', 'aria-live': 'polite', 'aria-label': '当前难度', hidden: true });
      main.insertBefore(bar, main.firstChild);
    }
    function paint(flash) {
      Object.keys(btns).forEach(function (k) {
        btns[k].setAttribute('aria-pressed', String(k === DIFF_CUR));
        btns[k].classList.toggle('is-cur', k === DIFF_CUR);
      });
      if (curText) { curText.textContent = diffName(); }
      if (curBtn) curBtn.setAttribute('aria-label', '难度：' + diffName() + '，点开切换');
      if (!bar) return;
      var show = !diffIsNormal() && !dismissed;
      bar.hidden = !show;
      if (!show) return;
      bar.textContent = '';
      bar.appendChild(ico('i-info', 'ico ico--sm diff-bar__ico'));
      bar.appendChild(el('p', { class: 'diff-bar__t' }, [
        el('b', null, [diffName() + '难度']),
        el('span', { class: 'diff-bar__long' }, ['：表里的敌人 HP / 破防槽 / 速度已按倍率换算，并标「换算值」。']),
        el('span', { class: 'diff-bar__short' }, ['：HP / 破防槽 / 速度已换算。']),
        el('span', { class: 'diff-bar__tiny' }, ['：数值已换算。'])
      ]));
      var hb = el('button', { type: 'button', class: 'diff-bar__link', id: 'diff-bar-help' }, ['换算说明']);
      hb.addEventListener('click', function () { setHelp(true); });
      bar.appendChild(hb);
      var cb = el('button', { type: 'button', class: 'icon-btn diff-bar__close', id: 'diff-bar-close', 'aria-label': '关闭这条提示' }, [ico('i-close')]);
      cb.addEventListener('click', function () { dismissed = true; paint(false); });
      bar.appendChild(cb);
      if (flash && !reducedMotion()) { bar.classList.remove('is-flash'); void bar.offsetWidth; bar.classList.add('is-flash'); }
    }
    function setDifficulty(k) {
      if (keys.indexOf(k) < 0) return;
      if (k === DIFF_CUR) { paint(false); return; }
      DIFF_CUR = k;
      dismissed = false;
      store.write(key, k);
      root.setAttribute('data-diff', k);
      paint(true);
      DIFF_LISTENERS.forEach(function (fn) { try { fn(k); } catch (e) { if (window.console && console.error) console.error('[ffrs] diff refresh failed:', e); } });
    }
    paint(false);
    window.__ffrsSetDifficulty = setDifficulty;
  }

  /* ---------------------------------------------------------------------
     8. 启动：逐个模块检测元素后初始化，单个模块出错不影响其它
     --------------------------------------------------------------------- */
  /* 只跑一次。由 pages.js（最后一个脚本）在登记完页面模块后调用 FFRS.run()；
     兜底：DOMContentLoaded 时也会跑，防止有人漏掉 run()。 */
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    [initTheme, initNav, initSearch, initDifficulty].concat(BOOTS).forEach(function (fn) {
      try { fn(); }
      catch (e) { if (window.console && console.error) console.error('[ffrs] init failed:', fn.name || '(anonymous)', e && e.stack ? e.stack : e); }
    });
    try { fillStaticSlots(); }
    catch (e) { if (window.console && console.error) console.error('[ffrs] init failed: fillStaticSlots', e); }
    /* 行数很多的大表（≥ 40 行）：给滚动容器加 .table-wrap--sticky，宽屏下限高 + 表头吸顶（样式见 styles.css） */
    try {
      $$('.table-wrap > table').forEach(function (t) {
        var rows = t.tBodies && t.tBodies[0] ? t.tBodies[0].rows.length : 0;
        if (rows >= 40 && !t.classList.contains('table--mini')) t.parentElement.classList.add('table-wrap--sticky');
      });
    }
    catch (e) { if (window.console && console.error) console.error('[ffrs] init failed: sticky tables', e); }
  }
  function run() {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
    else boot();
  }

  window.FFRS = {
    D: D, KEYS: { theme: THEME_KEY, nav: NAV_KEY, ck: CK_KEY, current: CUR_KEY },
    $: $, $$: $$, el: el, svg: svg, ico: ico, byId: byId, pad2: pad2, fmt: fmt, collator: collator,
    setText: setText, show: show, store: store, readJson: readJson,
    phEl: phEl, avatarEl: avatarEl, shotEl: shotEl, imageFor: imageFor, fillStaticSlots: fillStaticSlots,
    chapterLabel: chapterLabel, chapterById: chapterById, chapterTitle: chapterTitle,
    addBoot: addBoot, addIndexBuilder: addIndexBuilder, openSearch: openSearch,
    CK: CK, buildCkModel: buildCkModel, readCollection: readCollection, writeCollection: writeCollection, countGroup: countGroup,
    setBar: setBar, wireCheck: wireCheck,
    getCurrentChapter: getCurrentChapter, setCurrentChapter: setCurrentChapter, onCurrentChange: onCurrentChange,
    sortableTable: sortableTable, sortTh: sortTh, syncFilterUI: syncFilterUI, tableWrap: tableWrap,
    initTabs: initTabs, reducedMotion: reducedMotion, run: run,
    diffKey: diffKey, diffName: diffName, diffMult: diffMult, diffConv: diffConv, diffIsNormal: diffIsNormal, diffOn: diffOn, diffTag: diffTag, diffDef: diffDef,
    /* 全局搜索的完整索引（自检脚本用来核对每个 href 指向的页面与锚点都存在） */
    searchIndex: function () { ensureDialog(); return SEARCH.index.map(function (e) { return { type: e.type, title: e.title, href: e.href }; }); }
  };
  document.addEventListener('DOMContentLoaded', boot, { once: true });
})();
