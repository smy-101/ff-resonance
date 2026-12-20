/* =====================================================================
   design/assets/app.js —— 全站交互（classic script，无模块、无 fetch）
   依赖：assets/data.js（先加载）。每个模块都先检测元素是否存在再初始化，
   在 5 个页面上均可安全运行。
   localStorage keys：
     ffrs-theme-v1   dark | light
     ffrs-nav-v1     导航分组折叠状态（JSON）
     ffrs-collection-v1 收集勾选状态（JSON map）
   ===================================================================== */
(function () {
  'use strict';

  var D = window.FFRS_DATA || {};
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var THEME_KEY = 'ffrs-theme-v1';
  var NAV_KEY = 'ffrs-nav-v1';
  var CK_KEY = 'ffrs-collection-v1';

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
  /* 同 $$ 的别名：供手写补丁脚本使用，避免在模板字符串里把 $$ 写丢 */
  function qsa(sel, root) { return $$(sel, root); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function byId(id) { return document.getElementById(id); }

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
    (children || []).forEach(function (c) {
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

  /* 图位占位 */
  function phEl(o) {
    var box = el('div', { class: 'ph', role: 'img', 'aria-label': o.label });
    if (o.ratio) box.style.setProperty('--ph-ratio', o.ratio);
    box.appendChild(el('span', { class: 'ph__in', 'aria-hidden': 'true' }, [
      svg('ph__ico', o.icon || 'i-picture'),
      el('span', { class: 'ph__type' }, [o.type]),
      el('span', { class: 'ph__size' }, [o.size])
    ]));
    return box;
  }
  function avatarEl(o) {
    var box = el('div', { class: 'ph ph--avatar', role: 'img', 'aria-label': o.label });
    box.appendChild(svg('ph__wm', 'i-crystal', '0 0 14 13'));
    box.appendChild(el('span', { class: 'ph__glyph', 'aria-hidden': 'true' }, [o.glyph]));
    box.appendChild(el('span', { class: 'ph__size', 'aria-hidden': 'true' }, [o.size]));
    return box;
  }
  function shotEl(o) {
    return el('figure', { class: 'shot' }, [
      phEl(o),
      el('figcaption', null, [
        el('span', { class: 'shot__cap' }, [o.cap]),
        el('span', { class: 'shot__src' }, [o.src || '来源：官方截图（待置入）'])
      ])
    ]);
  }

  function chapterLabel(v) { return v.chapterLabel || ('第 ' + v.chapter + ' 章'); }

  /* ---------------------------------------------------------------------
     1. 主题 / 快捷键文案 / 区块标题像素菱形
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

    /* 折叠分组：默认全部展开 */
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
        /* 记住触发元素：触屏点按不一定聚焦按钮，所以优先记汉堡按钮本身 */
        lastFocus = document.activeElement && document.activeElement !== document.body ? document.activeElement : openBtn;
        /* 侧栏刚从 visibility:hidden 切换过来，等一帧再移入焦点 */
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
      return qsa('a[href], button, [tabindex]:not([tabindex="-1"])', sidebar).filter(function (n) {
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
     3. 搜索弹层（Ctrl / ⌘ + K）
     --------------------------------------------------------------------- */
  var TYPE_PRIO = { '页面': 0, '目标': 1, '首领': 2, '幻兵': 3, '幻兽': 4, '术语': 5 };
  var SEARCH = { dialog: null, input: null, list: null, hint: null, index: null, results: [], active: 0, opener: null };

  function buildIndex() {
    var idx = [];
    function add(type, title, alias, href, sum) {
      var al = (alias || []).filter(Boolean);
      idx.push({
        type: type, title: title, alias: al, href: href, sum: sum || '',
        key: (title + ' ' + al.join(' ')).toLowerCase(),
        prio: TYPE_PRIO[type] === undefined ? 9 : TYPE_PRIO[type]
      });
    }
    add('页面', '首页', ['概览', '数字速览', '游戏概览', '快速入口'], 'index.html', '数字速览、快速入口与游戏概览');
    add('页面', '第 1 章 · 探究的开端', ['Tailing the Truth', '探求のはじまり', '第1章', '流程', '攻略', 'walkthrough'], 'chapter-1.html', '目标时间线、首领卡与收集触发点');
    add('页面', '章节一览', ['八章', '全章节', 'chapter list'], 'chapter-1.html#chapter-list', '8 章标题、推荐等级、路线与首领');
    add('页面', '战斗系统', ['战斗循环', '职能', '系统', 'battle'], 'battle.html', '六步战斗循环图解、职能六宫格、敌人特性表');
    add('页面', '幻兵图鉴', ['Vision', 'ビジョン', '图鉴', '26 具'], 'visions.html', '26 具幻兵：职能、获取方式、共鸣技');
    add('页面', '收集清单', ['进度', '勾选', '收集', 'checklist'], 'checklist.html', '石板碎片 99、幻兵 26、幻兽 9，本机保存');
    add('页面', '石板碎片清单', ['石板', '99 格'], 'checklist.html#tab-slate', '99 格收集格子');
    add('页面', '幻兵清单', ['幻兵进度'], 'checklist.html#tab-vision', '按获取方式分组的 26 条勾选');
    add('页面', '幻兽清单', ['幻兽进度'], 'checklist.html#tab-esper', '9 只幻兽勾选');
    add('页面', '成就', ['奖杯', 'trophy'], 'checklist.html#tab-ach', '成就清单待采集');
    (D.steps || []).forEach(function (s) {
      add('目标', s.goal, ['第 1 章', '目标 ' + pad2(s.n), 'STEP ' + pad2(s.n)], 'chapter-1.html#step-' + pad2(s.n),
        s.place + (s.part ? ' · ' + s.part : ''));
    });
    (D.bosses || []).forEach(function (b) {
      add('首领', b.name, (b.alias || []).concat(['第 1 章', 'BOSS', 'boss']), 'chapter-1.html#boss-' + b.id,
        (b.place || '地点待采') + (b.lv ? ' · ' + b.lv : ''));
    });
    (D.visions || []).forEach(function (v) {
      add('幻兵', v.name, [v.en, v.ja, v.role, '幻兵'].concat(v.method === 'side' ? ['支线「' + v.quest + '」', v.place] : []),
        'visions.html#v-' + v.slug,
        [[v.en, v.ja].filter(Boolean).join(' / '), v.role, chapterLabel(v)].filter(Boolean).join(' · '));
    });
    (D.espers || []).forEach(function (e) {
      add('幻兽', e.name, [e.en, e.ja, '幻兽', 'Esper'], 'checklist.html#esper-' + e.slug, e.how || '待采');
    });
    (D.terms || []).forEach(function (t) { add('术语', t.t, t.alias, t.href, t.sum); });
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
        SEARCH.hint.textContent = '没有找到「' + q + '」。试试「克劳德 / Cloud / セイレーン」。';
      } else {
        SEARCH.hint.textContent = '找到 ' + results.length + ' 条 · ↑ ↓ 选择 · Enter 打开 · Esc 关闭';
      }
    }
    SEARCH.results = results;
    if (!results.length) {
      list.appendChild(el('li', { class: 'search__empty' }, [
        el('p', { class: 'empty__t', text: '没有匹配的资料' }),
        el('p', { class: 'empty__d' }, ['试试 ', el('b', null, ['克劳德']), ' / ', el('b', null, ['Cloud']), ' / ', el('b', null, ['セイレーン'])])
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
    SEARCH.defaults = ['chapter-1.html', 'battle.html#loop', 'visions.html#v-cloud', 'chapter-1.html#boss-siren', 'checklist.html#tab-slate', 'battle.html#tips'].map(byHref).filter(Boolean);

    var dlg = el('dialog', { class: 'search', id: 'search-dialog', 'aria-label': '搜索资料' });
    SEARCH.input = el('input', {
      id: 'search-input', class: 'search__input', type: 'text', role: 'combobox', 'aria-autocomplete': 'list',
      'aria-expanded': 'true', 'aria-controls': 'search-results', 'aria-label': '搜索资料',
      placeholder: '搜索目标、首领、幻兵、术语…', autocomplete: 'off', spellcheck: 'false'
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
        JSON map，例如 {"slate-01":true,"vision-cloud":true,"esper-siren":true}
        读取时忽略未知键与坏数据。
     --------------------------------------------------------------------- */
  var CK = { total: 0, keys: {}, groups: {} };
  function buildCkModel() {
    var slate = [];
    for (var i = 1; i <= 99; i++) slate.push({ key: 'slate-' + pad2(i), n: pad2(i), name: '石板碎片 ' + pad2(i) });
    var vision = (D.visions || []).map(function (v) {
      return { key: 'vision-' + v.slug, n: v.name, vision: v };
    });
    var esper = (D.espers || []).map(function (e) {
      return { key: 'esper-' + e.slug, n: e.name, esper: e };
    });
    CK.groups = { slate: slate, vision: vision, esper: esper };
    CK.total = slate.length + vision.length + esper.length;
    CK.keys = {};
    ['slate', 'vision', 'esper'].forEach(function (g) {
      CK.groups[g].forEach(function (it) { CK.keys[it.key] = g; });
    });
  }
  function readCollection() {
    var out = {};
    var obj = readJson(CK_KEY);
    if (!obj || Array.isArray(obj)) return out;
    Object.keys(obj).forEach(function (k) {
      if (CK.keys[k] && obj[k] === true) out[k] = true;
    });
    return out;
  }
  function writeCollection(map) { return store.write(CK_KEY, JSON.stringify(map)); }
  function countGroup(map, g) {
    return CK.groups[g].filter(function (it) { return map[it.key] === true; }).length;
  }
  function setBar(node, now, max) {
    if (!node) return;
    var pct = max ? Math.round(now / max * 100) : 0;
    node.setAttribute('aria-valuenow', String(now));
    node.setAttribute('aria-valuemax', String(max));
    var fill = $('.bar__fill', node);
    if (fill) fill.style.width = pct + '%';
    return pct;
  }

  /* ---------------------------------------------------------------------
     5. 首页：收集进度卡（每次显示页面都刷新）
     --------------------------------------------------------------------- */
  function initHomeProgress() {
    var root = $('[data-cp-total]');
    if (!root) return;
    buildCkModel();
    function render() {
      var map = readCollection();
      var slate = countGroup(map, 'slate'), vision = countGroup(map, 'vision'), esper = countGroup(map, 'esper');
      var done = slate + vision + esper;
      var pct = setBar($('[data-cp-bar]'), done, CK.total);
      setText('[data-cp-total]', String(CK.total));
      setText('[data-cp-done]', String(done));
      setText('[data-cp-pct]', String(pct));
      setText('[data-cp-slate]', slate + ' / ' + CK.groups.slate.length);
      setText('[data-cp-vision]', vision + ' / ' + CK.groups.vision.length);
      setText('[data-cp-esper]', esper + ' / ' + CK.groups.esper.length);
      show($('[data-cp-empty]'), done === 0);
    }
    render();
    window.addEventListener('pageshow', render);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) render(); });
    window.addEventListener('storage', render);
  }

  /* ---------------------------------------------------------------------
     6. 章节页：章节一览 / 目标时间线 / 首领卡 / 页内导航高亮
     --------------------------------------------------------------------- */
  function renderChapterList() {
    var list = byId('chapter-list-items');
    if (!list || !D.chapters) return;
    D.chapters.forEach(function (c) {
      var item = el('li', { class: 'chapters__item ' + (c.current ? 'is-current' : 'is-planned'), id: 'chapter-' + pad2(c.n) });
      var main = el('div', { class: 'chapters__main' });
      var alias = [c.en, c.ja].filter(Boolean).join(' / ');
      main.appendChild(el('p', { class: 'chapters__title' }, [
        '第 ' + c.n + ' 章 · ' + c.title,
        el('span', { class: 'tag ' + (c.current ? 'tag-gold' : 'tag-planned') }, [c.current ? '当前' : '待设计'])
      ]));
      if (alias) main.appendChild(el('p', { class: 'chapters__alias' }, [alias]));
      main.appendChild(el('p', { class: 'chapters__route' }, [c.route]));
      var meta = el('dl', { class: 'chapters__meta' }, [
        el('div', null, [el('dt', null, ['推荐等级']), el('dd', null, [c.lv])]),
        el('div', null, [el('dt', null, ['首领']), el('dd', { class: c.bosses.indexOf('待核') === 0 ? 'is-tbd' : null }, [c.bosses])]),
        el('div', null, [el('dt', null, ['收集品']), el('dd', { class: 'is-tbd' }, ['待补'])])
      ]);
      item.appendChild(el('div', { class: 'chapters__no' }, [el('b', { class: 'num', 'aria-hidden': 'true' }, [pad2(c.n)])]));
      item.appendChild(main);
      item.appendChild(meta);
      list.appendChild(item);
    });
  }

  function renderTimeline() {
    var list = byId('timeline-list');
    if (!list || !D.steps) return;
    var bossById = {};
    (D.bosses || []).forEach(function (b) { bossById[b.id] = b; });
    var visionBySlug = {};
    (D.visions || []).forEach(function (v) { visionBySlug[v.slug] = v; });
    var CHIP_CLASS = { '首领': 'tag-gold', '关键战': 'tag-gold', '幻兵': 'tag-cyan', '对话选项': 'tag-cyan', '图位': 'tag-planned' };
    D.steps.forEach(function (s) {
      var num = pad2(s.n);
      var det = el('details', { class: 'step__body' });
      if (s.open) det.open = true;
      var goal = el('span', { class: 'step__goal' }, [s.goal]);
      if (s.part) goal.appendChild(el('em', { class: 'step__part' }, [s.part]));
      var summary = el('summary', { class: 'step__row' }, [
        el('span', { class: 'step__num', 'aria-hidden': 'true' }, [num]),
        el('span', { class: 'step__main' }, [
          goal,
          el('span', { class: 'step__meta' }, [ico('i-pin', 'ico ico--sm step__pin'), el('span', null, [s.place])])
        ]),
        el('span', { class: 'step__chips' }, (s.chips || []).map(function (c) {
          return el('span', { class: 'tag ' + (CHIP_CLASS[c] || '') }, [c]);
        })),
        ico('i-chevron', 'ico step__chev')
      ]);
      det.appendChild(summary);

      var detail = el('div', { class: 'step__detail' });
      if (s.note) detail.appendChild(el('p', { class: 'step__note' }, [s.note]));
      if (s.extra) detail.appendChild(el('p', { class: 'step__note' }, [s.extra]));
      var links = [];
      (s.bosses || []).forEach(function (id) {
        if (bossById[id]) links.push(el('a', { class: 'tag tag-gold', href: '#boss-' + id }, [bossById[id].name]));
      });
      (s.visions || []).forEach(function (slug) {
        if (visionBySlug[slug]) links.push(el('a', { class: 'tag tag-cyan', href: 'visions.html#v-' + slug }, [visionBySlug[slug].name]));
      });
      if (links.length) {
        var row = el('p', { class: 'step__links' }, [el('span', { class: 'step__lbl' }, ['相关卡片'])]);
        links.forEach(function (a) { row.appendChild(a); });
        detail.appendChild(row);
      }
      detail.appendChild(shotEl({
        type: s.shot || '步骤截图位', size: '16:9 · 960×540',
        label: '第 ' + s.n + ' 步截图占位图，比例 16:9，尺寸 960×540',
        cap: '第 ' + num + ' 步 · ' + s.goal + (s.part ? '（' + s.part + '）' : '')
      }));
      det.appendChild(detail);
      list.appendChild(el('li', { class: 'step', id: 'step-' + num }, [det]));
    });
  }

  function renderBosses() {
    var grid = byId('boss-grid');
    if (!grid || !D.bosses) return;
    var TAG_CLASS = { '首领': 'tag-gold', '关键战': 'tag-cyan', '剧情战': 'tag-spoil' };
    D.bosses.forEach(function (b) {
      var card = el('article', { class: 'boss-card corner', id: 'boss-' + b.id, 'aria-labelledby': 'boss-' + b.id + '-title' });
      card.appendChild(el('figure', { class: 'boss-card__fig' }, [
        phEl({ type: '首领头图位', size: '16:9 · 800×450', label: b.name + '头图占位图，比例 16:9，尺寸 800×450' })
      ]));
      var body = el('div', { class: 'boss-card__body' });
      var alias = (b.alias || []).join(' / ');
      var aliasLine = [alias, b.aliasNote].filter(Boolean).join(' · ') || '别名待补';
      body.appendChild(el('header', { class: 'boss-card__head' }, [
        el('h3', { class: 'boss-card__name', id: 'boss-' + b.id + '-title' }, [b.name]),
        el('p', { class: 'boss-card__alias' }, [aliasLine]),
        el('p', { class: 'boss-card__where' }, [ico('i-pin', 'ico ico--sm'), el('span', { class: b.place ? null : 'is-tbd' }, [b.place || '地点待采'])])
      ]));
      var tbd = function () { return el('dd', { class: 'is-tbd' }, ['待采集']); };
      var weak = el('dd');
      weak.appendChild(el('span', { class: 'attr-chip is-unknown' }, ['?']));
      weak.appendChild(el('span', { class: 'attr-chip is-unknown' }, ['弱点待采集']));
      var dim = el('span', { class: 'attr-set is-dim', 'aria-hidden': 'true' });
      (D.attrs || []).forEach(function (a) { dim.appendChild(svg('aico a-' + a.key, 'a-' + a.key, '0 0 8 8')); });
      weak.appendChild(dim);
      body.appendChild(el('dl', { class: 'boss-card__stats' }, [
        el('div', { class: 'boss-card__stat' }, [el('dt', null, ['等级']), b.lv ? el('dd', null, [b.lv]) : tbd()]),
        el('div', { class: 'boss-card__stat' }, [el('dt', null, ['HP']), tbd()]),
        el('div', { class: 'boss-card__stat boss-card__stat--wide' }, [el('dt', null, ['弱点']), weak]),
        el('div', { class: 'boss-card__stat boss-card__stat--wide' }, [el('dt', null, ['耐性']), tbd()])
      ]));
      body.appendChild(el('ul', { class: 'boss-card__tips' }, (b.tips || []).map(function (t) { return el('li', null, [t]); })));
      body.appendChild(el('p', { class: 'boss-card__tags' }, (b.tags || []).map(function (t) {
        return el('span', { class: 'tag ' + (TAG_CLASS[t] || '') }, [t]);
      })));
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function initSpy() {
    var nav = $('[data-spy]');
    if (!nav || !('IntersectionObserver' in window)) return;
    var links = {};
    $$('a[href^="#"]', nav).forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      if (id.indexOf('boss-') === 0) return;
      links[id] = a;
    });
    var sections = Object.keys(links).map(byId).filter(Boolean);
    function mark(id) {
      Object.keys(links).forEach(function (k) { links[k].classList.toggle('is-active', k === id); });
    }
    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var first = sections.filter(function (s) { return visible[s.id]; })[0];
      if (first) mark(first.id);
    }, { rootMargin: '-15% 0px -60% 0px', threshold: 0 });
    sections.forEach(function (s) { io.observe(s); });
  }

  function initChapterPage() {
    renderChapterList();
    renderTimeline();
    renderBosses();
    initSpy();
    /* 从别处用 #chapter-list 跳进来时自动展开 */
    if (location.hash === '#chapter-list') {
      var d = byId('chapter-list');
      if (d) d.open = true;
    }
  }

  /* ---------------------------------------------------------------------
     6b. 战斗循环：步骤箭头的方向随断点变化（三列蛇形 / 两列蛇形 / 单列）
     --------------------------------------------------------------------- */
  function initLoopArrows() {
    var steps = $$('.loop > .loop__step');
    if (!steps.length) return;
    var one = window.matchMedia('(max-width: 899.98px)');
    var two = window.matchMedia('(min-width: 900px) and (max-width: 1199.98px)');
    var DIRS = {
      one: ['d', 'd', 'd', 'd', 'd', ''],
      two: ['r', 'd', 'l', 'd', 'r', ''],
      three: ['r', 'r', 'd', 'l', 'l', '']
    };
    function apply() {
      var dirs = one.matches ? DIRS.one : two.matches ? DIRS.two : DIRS.three;
      steps.forEach(function (li, i) {
        li.classList.remove('is-r', 'is-l', 'is-d');
        if (dirs[i]) li.classList.add('is-' + dirs[i]);
      });
    }
    [one, two].forEach(function (mq) {
      if (mq.addEventListener) mq.addEventListener('change', apply);
      else if (mq.addListener) mq.addListener(apply);
    });
    apply();
  }

  /* ---------------------------------------------------------------------
     7. 可排序表格（通用）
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
  }

  /* 筛选控件状态同步：计数 / 空态 / 清除按钮 */
  function syncFilterUI(opts) {
    var visible = opts.rows.filter(function (r) { return !r.el.hidden; }).length;
    setText(opts.countSel, String(visible));
    show(opts.empty, visible === 0 && opts.rows.length > 0);
    show(opts.collection, visible !== 0);
    if (opts.clearBtn) show(opts.clearBtn, opts.isFiltered());
  }

  function initTraits() {
    var table = byId('trait-table');
    if (!table || !D.traits) return;
    var body = table.tBodies[0];
    var catLabel = {};
    (D.traitCats || []).forEach(function (c) { catLabel[c.id] = c.label; });
    var rows = D.traits.map(function (t) {
      var tr = el('tr');
      tr.appendChild(el('td', null, [t.trait, t.also ? el('small', null, [t.also]) : null]));
      tr.appendChild(el('td', null, [t.enemy]));
      tr.appendChild(el('td', null, [t.counter]));
      tr.appendChild(el('td', null, [el('span', { class: 'tag tag-cyan' }, [catLabel[t.cat] || t.cat])]));
      body.appendChild(tr);
      return { el: tr, sort: { trait: t.trait, enemy: t.enemy, counter: t.counter, cat: catLabel[t.cat] || t.cat }, data: t };
    });
    var q = byId('t-q'), cat = byId('t-cat'), clear = byId('t-clear');
    var empty = byId('t-empty');
    function isFiltered() { return !!((q && q.value.trim()) || (cat && cat.value)); }
    function apply() {
      var needle = (q ? q.value : '').trim().toLowerCase();
      rows.forEach(function (r) {
        var okCat = !cat || !cat.value || r.data.cat === cat.value;
        var hay = (r.data.trait + ' ' + r.data.enemy + ' ' + r.data.counter + ' ' + (r.data.also || '')).toLowerCase();
        r.el.hidden = !(okCat && (!needle || hay.indexOf(needle) >= 0));
      });
      syncFilterUI({ rows: rows, countSel: '[data-t-count]', empty: empty, collection: table.parentElement, clearBtn: clear, isFiltered: isFiltered });
      setText('[data-t-total]', String(rows.length));
    }
    function reset() { if (q) q.value = ''; if (cat) cat.value = ''; apply(); }
    if (q) q.addEventListener('input', apply);
    if (cat) cat.addEventListener('change', apply);
    if (clear) clear.addEventListener('click', reset);
    $$('[data-clear="traits"]').forEach(function (b) { b.addEventListener('click', reset); });
    sortableTable(table, rows);
    apply();
  }

  /* ---------------------------------------------------------------------
     8. 幻兵图鉴：卡片 / 表格双视图 + 共享筛选
     --------------------------------------------------------------------- */
  function visionAlias(v) {
    var known = [v.en, v.ja].filter(Boolean).join(' / ');
    return [known, v.aliasNote].filter(Boolean).join(' · ') || '英 / 日名待补';
  }
  function visionWhere(v) {
    if (v.method === 'sanctum') return '光之祠堂 · ' + v.place;
    if (v.method === 'story') return '剧情加入 · ' + v.place;
    if (v.method === 'side') return '支线「' + v.quest + '」· ' + v.place;
    return '战斗获得 · ' + v.place;
  }
  function visionMethodLabel(v) {
    if (v.method === 'side') return '支线「' + v.quest + '」';
    return (D.methods && D.methods[v.method]) || v.method;
  }
  function visionHaystack(v) {
    return [v.name, v.en, v.ja, v.role, visionMethodLabel(v), v.place, v.quest, v.prereq, v.note, chapterLabel(v), v.resonance && v.resonance.name]
      .filter(Boolean).join(' ').toLowerCase();
  }

  function initVisions() {
    var grid = byId('vision-grid');
    if (!grid || !D.visions) return;
    var tableWrap = byId('vision-table-wrap'), table = byId('vision-table'), hint = byId('table-hint') || $('[data-table-hint]');
    var q = byId('v-q'), role = byId('v-role'), method = byId('v-method'), chapter = byId('v-chapter');
    var clear = byId('v-clear'), empty = byId('v-empty');
    var body = table ? table.tBodies[0] : null;

    /* 职能排序（按图鉴六职能的顺序） */
    var ROLE_ORDER_INDEX = {};
    (D.roles || []).forEach(function (r, i) { ROLE_ORDER_INDEX[r] = i; });
    function collatorSorted(arr, rank) {
      return arr.slice().sort(function (a, b) {
        var ra = rank(a), rb = rank(b);
        if (ra !== rb) return ra - rb;
        return collator.compare(a, b);
      });
    }
    function ROLE_ORDER(r) { return ROLE_ORDER_INDEX[r] === undefined ? 99 : ROLE_ORDER_INDEX[r]; }

    /* 职能下拉：带计数；只列有数据的职能 */
    if (role) {
      var counts = {};
      D.visions.forEach(function (v) { counts[v.role] = (counts[v.role] || 0) + 1; });
      collatorSorted(Object.keys(counts), ROLE_ORDER).forEach(function (r) {
        role.appendChild(el('option', { value: r }, [r + '（' + counts[r] + '）']));
      });
    }

    var items = D.visions.map(function (v, i) {
      var alias = visionAlias(v);
      var card = el('article', { class: 'vision-card', id: 'v-' + v.slug, role: 'listitem', 'aria-labelledby': 'v-' + v.slug + '-title' });
      card.appendChild(el('div', { class: 'vision-card__ava' }, [
        avatarEl({ glyph: v.glyph, size: '1:1 · 240×240', label: v.name + '头像占位图，比例 1:1，尺寸 240×240' })
      ]));
      var reso = v.resonance
        ? el('p', { class: 'vision-card__reso' }, [el('span', { class: 'vision-card__lbl' }, ['共鸣技']),
          el('span', null, [v.resonance.name, v.resonance.desc ? el('small', null, [v.resonance.desc]) : null])])
        : el('p', { class: 'vision-card__reso' }, [el('span', { class: 'vision-card__lbl' }, ['共鸣技']), el('span', { class: 'is-tbd' }, ['待采集'])]);
      card.appendChild(el('div', { class: 'vision-card__body' }, [
        el('h3', { class: 'vision-card__name', id: 'v-' + v.slug + '-title' }, [v.name]),
        el('p', { class: 'vision-card__alias' }, [alias]),
        el('p', { class: 'vision-card__chips' }, [
          el('span', { class: 'tag' }, [v.role]),
          el('span', { class: 'tag tag-cyan' }, [visionMethodLabel(v)]),
          el('span', { class: 'tag' }, [chapterLabel(v)])
        ]),
        el('p', { class: 'vision-card__where' }, [visionWhere(v), (v.prereq || v.note) ? el('small', null, [v.prereq || v.note]) : null]),
        reso,
        el('p', { class: 'vision-card__awake' }, [el('span', { class: 'vision-card__lbl' }, ['觉醒']),
          el('span', null, [D.awake || '魔石碎片 / 魔石 / 魔石结晶', el('small', null, ['数量待补'])])])
      ]));
      grid.appendChild(card);

      var tr = null;
      if (body) {
        tr = el('tr');
        tr.appendChild(el('td', null, [v.name, el('small', null, [alias])]));
        tr.appendChild(el('td', null, [v.role]));
        tr.appendChild(el('td', null, [(D.methods && D.methods[v.method]) || v.method]));
        tr.appendChild(el('td', { class: 'tn' }, [chapterLabel(v)]));
        tr.appendChild(el('td', null, [visionWhere(v), (v.prereq || v.note) ? el('small', null, [v.prereq || v.note]) : null]));
        tr.appendChild(el('td', null, [v.resonance
          ? el('span', null, [v.resonance.name, v.resonance.desc ? el('small', null, [v.resonance.desc]) : null])
          : el('span', { class: 'is-tbd' }, ['待采集'])]));
        tr.appendChild(el('td', null, [D.awake || '魔石碎片 / 魔石 / 魔石结晶', el('small', null, ['数量待补'])]));
        body.appendChild(tr);
      }
      return { v: v, card: card, el: card, row: tr, order: i,
        sort: { name: v.name, role: v.role, method: (D.methods && D.methods[v.method]) || v.method, chapter: v.chapter, place: visionWhere(v), reso: v.resonance ? v.resonance.name : '' } };
    });

    function isFiltered() {
      return !!((q && q.value.trim()) || (role && role.value) || (method && method.value) || (chapter && chapter.value));
    }
    function apply() {
      var needle = (q ? q.value : '').trim().toLowerCase();
      items.forEach(function (it) {
        var v = it.v;
        var ok = (!needle || visionHaystack(v).indexOf(needle) >= 0)
          && (!role || !role.value || v.role === role.value)
          && (!method || !method.value || v.method === method.value)
          && (!chapter || !chapter.value || String(v.chapter) === chapter.value);
        it.card.hidden = !ok;
        if (it.row) it.row.hidden = !ok;
      });
      syncFilterUI({ rows: items, countSel: '[data-v-count]', empty: empty, collection: null, clearBtn: clear, isFiltered: isFiltered });
    }
    function setView(view) {
      var isTable = view === 'table';
      grid.hidden = isTable;
      show(tableWrap, isTable);
      show(hint, isTable);
      $$('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-view') === 'table') === isTable)); });
    }
    function reset() {
      if (q) q.value = '';
      if (role) role.value = '';
      if (method) method.value = '';
      if (chapter) chapter.value = '';
      apply();
    }
    if (q) q.addEventListener('input', apply);
    [role, method, chapter].forEach(function (s) { if (s) s.addEventListener('change', apply); });
    if (clear) clear.addEventListener('click', reset);
    $$('[data-clear="visions"]').forEach(function (b) { b.addEventListener('click', reset); });
    $$('[data-view]').forEach(function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-view')); }); });
    /* 表格排序作用于 tr；筛选显示状态由 card 承担 */
    if (body) sortableTable(table, items.map(function (it) { return { el: it.row, sort: it.sort }; }));
    setView('grid');
    apply();

    /* #v-<slug>：被筛掉就清筛选；表格视图下切回卡片 */
    function onHash() {
      var h = location.hash.replace('#', '');
      if (h.indexOf('v-') !== 0) return;
      var it = items.filter(function (x) { return x.v.slug === h.slice(2); })[0];
      if (!it) return;
      if (it.card.hidden) reset();
      if (grid.hidden) setView('grid');
    }
    window.addEventListener('hashchange', onHash);
    onHash();
  }

  /* ---------------------------------------------------------------------
     9. 收集清单：标签页 + 勾选 + 本机保存 + hash
     --------------------------------------------------------------------- */
  var TABS = ['slate', 'vision', 'esper', 'ach'];

  function initChecklist() {
    var tablist = $('[role="tablist"][aria-label="收集类别"]');
    var slateGrid = byId('slate-grid');
    if (!tablist || !slateGrid) return;
    buildCkModel();

    var inputs = {};
    var onlyOpen = {};

    function makeCk(item, bodyNodes) {
      var input = el('input', { type: 'checkbox', class: 'vh', id: 'ck-' + item.key, 'data-key': item.key });
      var box = el('span', { class: 'ck__box', 'aria-hidden': 'true' }, [ico('i-check', 'ico ico--sm')]);
      var label = el('label', { class: 'ck', 'data-key': item.key }, [input, box, el('span', { class: 'ck__body' }, bodyNodes)]);
      wire(label, input, item.key);
      return label;
    }
    function wire(node, input, key) {
      inputs[key] = input;
      input.addEventListener('change', function () {
        var map = readCollection();
        if (input.checked) map[key] = true; else delete map[key];
        writeCollection(map);
        node.classList.toggle('is-checked', input.checked);
        refresh();
      });
      input.addEventListener('focus', function () { node.classList.add('is-focus'); });
      input.addEventListener('blur', function () { node.classList.remove('is-focus'); });
    }
    function setChecked(map) {
      Object.keys(inputs).forEach(function (k) {
        var on = map[k] === true;
        inputs[k].checked = on;
        var node = inputs[k].closest('.ck, .cell');
        if (node) node.classList.toggle('is-checked', on);
      });
    }

    /* 石板碎片 99 格 */
    CK.groups.slate.forEach(function (it) {
      var input = el('input', { type: 'checkbox', class: 'vh', id: 'slate-' + it.n, 'data-key': it.key });
      var label = el('label', { class: 'cell', 'data-key': it.key }, [
        input,
        el('span', { class: 'cell__box', 'aria-hidden': 'true' }),
        el('span', { class: 'cell__n', 'aria-hidden': 'true' }, [it.n]),
        el('span', { class: 'sr-only' }, ['石板碎片 ' + it.n]),
        ico('i-check', 'ico ico--sm')
      ]);
      wire(label, input, it.key);
      slateGrid.appendChild(label);
    });

    /* 幻兵 26：按获取方式分组 */
    var visionWrap = byId('vision-check');
    var groups = ['sanctum', 'story', 'side', 'battle'];
    groups.forEach(function (g) {
      var list = CK.groups.vision.filter(function (it) { return it.vision.method === g; });
      if (!list.length) return;
      var sec = el('section', { class: 'ck-group', 'data-group': g, 'aria-labelledby': 'ckg-' + g });
      sec.appendChild(el('h3', { class: 'ck-group__h', id: 'ckg-' + g }, [
        el('span', null, [(D.methods && D.methods[g]) || g]),
        el('span', { 'data-ckg': g }, ['0 / ' + list.length])
      ]));
      var wrap = el('div', { class: 'ck-list' + (g === 'battle' ? ' ck-list--one' : '') });
      list.forEach(function (it) {
        var v = it.vision;
        wrap.appendChild(makeCk(it, [
          el('span', { class: 'ck__name' }, [v.name, el('small', null, [' ' + visionAlias(v)])]),
          el('span', { class: 'ck__meta' }, [
            el('span', { class: 'tag' }, [v.role]),
            el('span', null, [chapterLabel(v) + ' · ' + visionWhere(v)]),
            v.prereq ? el('span', null, [v.prereq]) : null
          ])
        ]));
      });
      sec.appendChild(wrap);
      if (visionWrap) visionWrap.appendChild(sec);
    });

    /* 幻兽 9 */
    var esperList = byId('esper-check');
    CK.groups.esper.forEach(function (it) {
      var e = it.esper;
      var li = el('li', { class: 'esper', id: 'esper-' + e.slug });
      li.appendChild(makeCk(it, [
        el('span', { class: 'ck__name' }, [e.name, el('small', null, [' ' + [e.en, e.ja].filter(Boolean).join(' / ')])]),
        el('span', { class: 'ck__meta' }, [
          el('span', { class: e.how ? null : 'is-tbd' }, [e.how || '待采']),
          el('span', null, [e.note])
        ])
      ]));
      if (esperList) esperList.appendChild(li);
    });

    /* 「只看未完成」 */
    $$('[data-only-open]').forEach(function (cb) {
      var list = $('[data-only-list="' + cb.getAttribute('data-only-open') + '"]');
      var lab = cb.closest('.switch');
      if (!list) { cb.disabled = true; return; }
      onlyOpen[cb.getAttribute('data-only-open')] = { cb: cb, list: list, label: lab };
      cb.addEventListener('change', function () {
        list.classList.toggle('only-open', cb.checked);
        if (lab) lab.classList.toggle('is-checked', cb.checked);
        refresh();
      });
      cb.addEventListener('focus', function () { if (lab) lab.classList.add('is-focus'); });
      cb.addEventListener('blur', function () { if (lab) lab.classList.remove('is-focus'); });
    });

    /* 标签页 */
    var tabs = {}, panels = {};
    TABS.forEach(function (k) {
      tabs[k] = byId('tabbtn-' + k);
      panels[k] = byId('tab-' + k);
    });
    function select(key, updateHash) {
      TABS.forEach(function (k) {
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
    }
    tablist.addEventListener('click', function (e) {
      var t = e.target.closest('[role="tab"]');
      if (t) select(t.getAttribute('data-tab'), true);
    });
    tablist.addEventListener('keydown', function (e) {
      var cur = e.target.closest('[role="tab"]');
      if (!cur) return;
      var i = TABS.indexOf(cur.getAttribute('data-tab'));
      var next = null;
      if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
      else if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = TABS.length - 1;
      if (next === null) return;
      e.preventDefault();
      select(TABS[next], true);
      if (tabs[TABS[next]]) tabs[TABS[next]].focus();
    });
    /* 页面开了 scroll-behavior: smooth，behavior:'auto' 也会平滑滚动；直达链接的校正必须是瞬时的。 */
    function instantScroll(run) {
      try { run('instant'); return; } catch (e) { /* 老引擎不认 'instant' */ }
      var root = document.documentElement, prev = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      try { run('auto'); } finally { root.style.scrollBehavior = prev; }
    }
    /* 把标签栏滚到 topbar 正下方。面板顶对齐时标签栏会被吸顶的 topbar 遮住半截，所以以标签栏为准。 */
    function revealTablist(smooth) {
      if (!tablist) return;
      var bar = document.querySelector('.topbar');
      var limit = (bar ? bar.offsetHeight : 56) + 16;
      var y = tablist.getBoundingClientRect().top + window.pageYOffset - limit;
      if (smooth && !reducedMotion()) window.scrollTo({ top: y, behavior: 'smooth' });
      else instantScroll(function (behavior) { window.scrollTo({ top: y, behavior: behavior }); });
    }
    /* 直达链接 / 刷新 / 同页切换 hash 后的校正：浏览器自己会把面板顶滚到 topbar 下（面板刚显示出来时会补滚一次），
       等它滚完再校一次；标签栏已经完整露出来就不动，避免和锚点滚动打架、也不产生多余跳动。 */
    function correctTablistOnce() {
      if (!tablist) return;
      var bar = document.querySelector('.topbar');
      var limit = (bar ? bar.offsetHeight : 56) + 8;
      if (tablist.getBoundingClientRect().top < limit) revealTablist(false);
    }
    function scheduleTablistCorrection() {
      requestAnimationFrame(correctTablistOnce);
      var again = function () { correctTablistOnce(); setTimeout(correctTablistOnce, 80); };
      if (document.readyState === 'complete') setTimeout(again, 0);
      else window.addEventListener('load', again, { once: true });
    }
    $$('[data-goto]').forEach(function (b) {
      b.addEventListener('click', function () {
        select(b.getAttribute('data-goto'), true);
        revealTablist(true);
      });
    });

    /* hash：#tab-xxx 直接切；其他 hash（如 #esper-siren）找到所在面板再切。
       initial = 页面刚打开或刷新（滚动用瞬时，不做平滑动画）；否则是同页 hashchange。 */
    function handleHash(initial) {
      var h = location.hash.replace('#', '');
      if (!h) return;
      if (h.indexOf('tab-') === 0 && panels[h.slice(4)]) {
        select(h.slice(4), false);
        scheduleTablistCorrection();
      } else {
        var target = byId(h);
        if (!target) return;
        var panel = target.closest('[role="tabpanel"]');
        if (panel) {
          select(panel.id.replace('tab-', ''), false);
          requestAnimationFrame(function () {
            if (initial) instantScroll(function (behavior) { target.scrollIntoView({ block: 'center', behavior: behavior }); });
            else target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' });
          });
        }
      }
    }

    /* 汇总刷新 */
    var statusTimer = null;
    function refresh(saved) {
      var map = readCollection();
      var c = { slate: countGroup(map, 'slate'), vision: countGroup(map, 'vision'), esper: countGroup(map, 'esper') };
      var done = c.slate + c.vision + c.esper;
      var pct = setBar($('[data-sum-bar]'), done, CK.total);
      setText('[data-sum-pct]', String(pct));
      setText('[data-sum-done]', String(done));
      setText('[data-sum-total]', String(CK.total));
      ['slate', 'vision', 'esper'].forEach(function (g) {
        var n = CK.groups[g].length;
        var p = setBar($('[data-ckb="' + g + '"]'), c[g], n);
        setText('[data-sum-' + g + ']', c[g] + ' / ' + n);
        setText('[data-ck="' + g + '"]', String(c[g]));
        setText('[data-ckp="' + g + '"]', String(p));
        setText('[data-tabn="' + g + '"]', c[g] + '/' + n);
      });
      CK.groups.vision.forEach(function (it) {
        var g = it.vision.method;
        var total = CK.groups.vision.filter(function (x) { return x.vision.method === g; }).length;
        var got = CK.groups.vision.filter(function (x) { return x.vision.method === g && map[x.key] === true; }).length;
        setText('[data-ckg="' + g + '"]', got + ' / ' + total);
      });
      /* 只看未完成：整组完成就隐藏该组 */
      $$('.ck-group', visionWrap || document).forEach(function (sec) {
        var all = $$('.ck', sec).every(function (n) { return n.classList.contains('is-checked'); });
        sec.classList.toggle('is-hidden', !!onlyOpen.vision && onlyOpen.vision.cb.checked && all);
      });
      if (saved) {
        var st = $('[data-save-status]');
        if (st) {
          st.textContent = '已保存到本机';
          clearTimeout(statusTimer);
          statusTimer = setTimeout(function () { st.textContent = ''; }, 2400);
        }
      }
    }
    document.addEventListener('change', function (e) {
      if (e.target && e.target.matches && e.target.matches('input[data-key]')) refresh(true);
    });

    /* 重置 */
    var resetBtn = byId('ck-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!window.confirm('确定要清空这台设备上保存的全部收集进度吗？此操作不可撤销。')) return;
        store.remove(CK_KEY);
        setChecked({});
        refresh();
      });
    }

    setChecked(readCollection());
    select('slate', false);
    handleHash(true);
    window.addEventListener('hashchange', function () { handleHash(false); });
    refresh();
  }

  /* ---------------------------------------------------------------------
     10. 启动：逐个模块检测元素后初始化，单个模块出错不影响其它
     --------------------------------------------------------------------- */
  function boot() {
    [initTheme, initNav, initSearch, initHomeProgress, initChapterPage, initLoopArrows, initTraits, initVisions, initChecklist].forEach(function (fn) {
      try { fn(); }
      catch (e) { if (window.console && console.error) console.error('[ffrs] init failed:', fn.name, e); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
