/* =====================================================================
   assets/pages.js —— 各页面的渲染（classic script，依赖 assets/app.js）
   ---------------------------------------------------------------------
   每个模块通过 FFRS.addBoot 登记，启动时逐个执行、先检测元素再初始化；
   单个模块出错只在控制台报一条，不影响其它页面模块。
   数据里的 null 一律渲染成「待采集 / 待补 / 待核」的弱化样式。
   ===================================================================== */
(function () {
  'use strict';

  var A = window.FFRS;
  if (!A) return;
  var D = A.D;
  var $ = A.$, $$ = A.$$, el = A.el, svg = A.svg, ico = A.ico, byId = A.byId, pad2 = A.pad2, fmt = A.fmt;
  var collator = A.collator;

  /* =====================================================================
     0. 数据整理：把手写补充（meta.js）并入自动生成的首领 / 幻兽
     ===================================================================== */
  var BOSSES = [], BOSS = {};
  (D.bosses || []).concat(D.extraBosses || []).forEach(function (b) {
    var key = b.cat === 'story' ? b.chapter + '|' + b.name : b.name;
    var m = (D.bossesMeta || {})[key] || (D.bossesMeta || {})[b.name] || {};
    var row = {};
    Object.keys(b).forEach(function (k) { row[k] = b[k]; });
    Object.keys(m).forEach(function (k) { row[k] = m[k]; });
    row.noData = !!b.noData;
    BOSSES.push(row);
    BOSS[row.id] = row;
  });
  var ESPERS = (D.espers || []).map(function (e) {
    var m = (D.espersMeta || {})[e.name + ' ' + e.en] || {};
    var row = {};
    Object.keys(e).forEach(function (k) { row[k] = e[k]; });
    Object.keys(m).forEach(function (k) { row[k] = m[k]; });
    row.slug = m.slug || e.id;
    row.ja = e.ja || null;
    return row;
  });
  var ESPER = {};
  ESPERS.forEach(function (e) { ESPER[e.slug] = e; });
  D.espers = ESPERS;   /* 之后一律用并入补充字段后的幻兽（收集清单、搜索索引都读 D.espers） */
  var VISION = {};
  (D.visions || []).forEach(function (v) { VISION[v.slug] = v; });
  var CHAR = {};
  (D.characters || []).forEach(function (c) {
    var m = /^第 (\d) 章/.exec(c.join || '');
    c.joinChapter = m ? Number(m[1]) : null;
    CHAR[c.slug] = c;
  });
  var CHAPTERS = D.chapters || [];
  var CHAPTER = {};
  CHAPTERS.forEach(function (c) { CHAPTER[c.n] = c; });
  var SLATE_SUB = {}, SLATE_TOTAL = 0, MAG_COUNT = {};
  ((D.slate || {}).places || []).forEach(function (p) { SLATE_SUB[p.chapter] = (SLATE_SUB[p.chapter] || 0) + p.count; SLATE_TOTAL += p.count; });
  (D.magicite || []).forEach(function (g) { if (g.chapter) MAG_COUNT[g.chapter] = g.items.length; });
  var BOSS_CAT = {};
  (D.bossCats || []).forEach(function (c) { BOSS_CAT[c.id] = c; });

  function stepCount(n) { return ((((D.goalLists || []).filter(function (g) { return g.n === Number(n); })[0] || {}).steps) || []).length; }
  function bossOfChapter(n) { return BOSSES.filter(function (b) { return b.cat === 'story' && b.chapter === Number(n); }); }
  function bossHref(b) {
    if (b.cat === 'story') return CHAPTER[b.chapter].page + '#b-' + b.id;
    return 'bosses.html#b-' + b.id;
  }
  function thisPage() {
    var id = document.body.getAttribute('data-page');
    return (D.pages || []).filter(function (p) { return p.file.replace(/\.html?$/, '') === id; })[0] || null;
  }

  /* =====================================================================
     1. 共用小件：弱点心、首领行 / 卡、折叠的剧透名
     ===================================================================== */
  var ATTR_NAME = {};
  (D.attrs || []).forEach(function (a) { ATTR_NAME[a.key] = a.name; });
  var KIND = { resist: ['耐', '耐性', '该属性伤害减半'], absorb: ['吸', '吸收', '会给 BOSS 回血'], null: ['无', '无效', '完全无效'] };
  var KIND_ORDER = ['resist', 'absorb', 'null'];

  function tbd(text) { return el('span', { class: 'is-tbd' }, [text || '待采集']); }
  function mute() { return el('span', { class: 'mute' }, ['—']); }
  function variesTag(text) { return el('span', { class: 'tag tag-gold tag--varies' }, [text || '随形态变化']); }
  function attrChip(kind, key) {
    var children = [];
    if (kind !== 'weak') {
      var k = KIND[kind];
      children.push(el('span', { class: 'k', title: k[1] + '：' + k[2] }, [k[0]]));
    }
    children.push(svg('aico a-' + key, 'a-' + key, '0 0 8 8'));
    children.push(ATTR_NAME[key]);
    return el('span', { class: 'attr-chip a-' + key + (kind === 'weak' ? '' : ' is-' + kind) }, children);
  }
  function weakCell(b) {
    var cell = el('span', { class: 'weak-cell' });
    if (b.noData) { cell.appendChild(tbd('待采集')); return cell; }
    if (b.weakVaries === 'all') {
      cell.appendChild(variesTag('每形态变化'));
      return cell;
    }
    b.weak.forEach(function (k) { cell.appendChild(attrChip('weak', k)); });
    if (b.noWeak) cell.appendChild(el('span', { class: 'tag tag--none' }, ['无弱点']));
    if (b.weakVaries === 'set') cell.appendChild(variesTag());
    return cell;
  }
  function otherCell(b) {
    if (b.noData) return tbd('待采集');
    if (b.otherVaries === 'all') return variesTag('每形态变化');
    var cell = el('span', { class: 'weak-cell' });
    var n = 0;
    KIND_ORDER.forEach(function (kind) {
      var list = kind === 'resist' ? b.resist : kind === 'absorb' ? b.absorb : b.nullify;
      list.forEach(function (k) { cell.appendChild(attrChip(kind, k)); n++; });
    });
    return n ? cell : mute();
  }
  function isSpoiler(b) { return b.name === '魔人菲娜'; }
  /* 剧透名：默认模糊，悬停 / 聚焦 / 点击后显示 */
  function spoilName(node) {
    node.classList.add('spoil-name');
    node.setAttribute('tabindex', '0');
    node.setAttribute('title', '剧透：悬停或点击显示');
    function reveal() { node.classList.add('is-revealed'); }
    node.addEventListener('click', reveal);
    node.addEventListener('mouseenter', reveal);
    node.addEventListener('focus', reveal);
    return node;
  }
  function bossName(b, cls) {
    var n = el('span', { class: cls || 'boss-name' }, [b.base]);
    if (b.form) n.appendChild(el('small', { class: 'boss-form' }, [b.form]));
    if (isSpoiler(b)) spoilName(n);
    return n;
  }
  function bossAlias(b) {
    var parts = [];
    if (b.prefix) {
      parts.push([b.prefix.en ? b.prefix.en + '（待核）' : '英文名待核', b.prefix.ja || '日文名待补'].join(' / '));
    }
    if (b.alias && b.alias.length) parts.push(b.alias.join(' / '));
    if (b.aliasNote) parts.push(b.aliasNote);
    return parts.join(' · ') || '别名待补';
  }
  function bossKind(b) {
    if (b.form && /再战/.test(b.form)) return { label: '再战', cls: 'tag-gold' };
    if (b.form && /剧情战/.test(b.form)) return { label: '剧情战', cls: 'tag-spoil' };
    if (b.form && /序章/.test(b.form)) return { label: '序章', cls: 'tag-planned' };
    if (b.form && /幻兽试炼/.test(b.form)) return { label: '幻兽试炼', cls: 'tag-cyan' };
    if (b.cat === 'story') return { label: b.tag || '首领', cls: b.tag === '关键战' ? 'tag-cyan' : 'tag-gold' };
    return { label: (BOSS_CAT[b.cat] || {}).label || b.cat, cls: '' };
  }
  function legendEl() {
    var ul = el('ul', { class: 'attr-legend boss-legend', 'aria-label': '图例' });
    ul.appendChild(el('li', { class: 'attr-legend__t' }, ['读法']));
    ul.appendChild(el('li', null, [attrChip('weak', 'fire'), el('span', { class: 'legend-t' }, ['弱点：伤害 ×1.5，破防 ×3'])]));
    ul.appendChild(el('li', null, [attrChip('resist', 'ice'), el('span', { class: 'legend-t' }, ['耐性：伤害减半'])]));
    ul.appendChild(el('li', null, [attrChip('absorb', 'thunder'), el('span', { class: 'legend-t' }, ['吸收：给 BOSS 回血'])]));
    ul.appendChild(el('li', null, [attrChip('null', 'wind'), el('span', { class: 'legend-t' }, ['无效：完全无效'])]));
    ul.appendChild(el('li', null, [variesTag(), el('span', { class: 'legend-t' }, ['随形态变化'])]));
    return ul;
  }
  function multipliersTable() {
    var t = el('table', { class: 'table table--mini' });
    t.appendChild(el('caption', { class: 'sr-only' }, ['伤害与破防倍率']));
    var hr = el('tr');
    ['命中', '伤害', '破防槽削减'].forEach(function (h) { hr.appendChild(el('th', { scope: 'col' }, [h])); });
    t.appendChild(el('thead', null, [hr]));
    var tb = el('tbody');
    (D.multipliers || []).forEach(function (m) {
      tb.appendChild(el('tr', null, [el('td', null, [m.hit]), el('td', { class: 'tn' }, [m.dmg]), el('td', { class: 'tn' }, [m.gauge])]));
    });
    t.appendChild(tb);
    return t;
  }

  /* 首领表的一行 */
  function bossTr(b, opts) {
    opts = opts || {};
    var attrs = { 'data-boss': b.id };
    if (opts.rowId) attrs.id = 'b-' + b.id;
    var tr = el('tr', attrs);
    var nameTd = el('td');
    var nameNode = bossName(b);
    if (opts.nameHref) nameTd.appendChild(el('a', { href: opts.nameHref(b), class: 'lnk' }, [nameNode]));
    else nameTd.appendChild(nameNode);
    if (opts.showCat && b.cat === 'story') nameTd.appendChild(el('small', null, ['第 ' + b.chapter + ' 章']));
    if (opts.trial && b.trial) nameTd.appendChild(el('small', null, ['试炼类型：' + b.trial]));
    var aliasNode = el('small', { class: 'boss-alias' }, [bossAlias(b)]);
    if (isSpoiler(b)) spoilName(aliasNode);
    nameTd.appendChild(aliasNode);
    if (opts.placeInline) nameTd.appendChild(el('small', { class: 'boss-place' + (b.place ? '' : ' is-tbd') }, [b.place || '地点待采']));
    tr.appendChild(nameTd);
    tr.appendChild(el('td', { class: 'tn' }, [b.noData ? tbd() : b.lv]));
    var w = el('td'); w.appendChild(weakCell(b)); tr.appendChild(w);
    var o = el('td'); o.appendChild(otherCell(b)); tr.appendChild(o);
    tr.appendChild(el('td', { class: 'tn' }, [b.noData || !b.gauge ? tbd() : b.gauge]));
    tr.appendChild(el('td', null, [b.noData ? tbd() : (b.danger.length ? b.danger.join('、') : mute())]));
    if (opts.place) tr.appendChild(el('td', null, [b.place ? el('span', null, [b.place]) : tbd('地点待采')]));
    if (opts.hp) tr.appendChild(el('td', { class: 'tn' }, [b.hp ? fmt(b.hp) : tbd()]));
    if (opts.reward) tr.appendChild(el('td', null, [b.reward ? el('span', { class: 'tag tag-cyan' }, [b.reward]) : mute()]));
    if (opts.extra) tr.appendChild(el('td', null, [opts.extra(b)]));
    return tr;
  }
  function weakTable(list, opts) {
    opts = opts || {};
    var table = el('table', { class: 'table table--boss' + (opts.place ? ' has-place' : '') + (opts.cls ? ' ' + opts.cls : '') });
    table.appendChild(el('caption', { class: 'sr-only' }, [opts.caption || '首领弱点表，可排序']));
    var hr = el('tr');
    hr.appendChild(A.sortTh(opts.firstCol || '首领', 'name'));
    hr.appendChild(A.sortTh('等级', 'lv', true));
    hr.appendChild(el('th', { scope: 'col' }, ['弱点']));
    hr.appendChild(el('th', { scope: 'col' }, ['耐性 / 吸收 / 无效']));
    hr.appendChild(A.sortTh('破防槽', 'gauge', true));
    hr.appendChild(el('th', { scope: 'col' }, ['危险行动']));
    if (opts.place) hr.appendChild(el('th', { scope: 'col' }, ['出现地点']));
    if (opts.hp) hr.appendChild(A.sortTh('HP', 'hp', true));
    if (opts.reward) hr.appendChild(el('th', { scope: 'col' }, ['击倒报酬']));
    if (opts.extra) hr.appendChild(el('th', { scope: 'col' }, [opts.extraLabel]));
    table.appendChild(el('thead', null, [hr]));
    var tbody = el('tbody');
    table.appendChild(tbody);
    var rows = list.map(function (b) {
      var tr = bossTr(b, opts);
      tbody.appendChild(tr);
      return { el: tr, sort: { name: b.base, lv: b.lvNum, gauge: b.gaugeNum, hp: b.hp || null }, data: b };
    });
    A.sortableTable(table, rows);
    return { table: table, rows: rows };
  }

  /* 首领卡（章节页） */
  function bossCard(b) {
    var cid = 'b-' + b.id;
    var card = el('article', { class: 'boss-card corner', id: cid, 'aria-labelledby': cid + '-title' });
    card.appendChild(el('figure', { class: 'boss-card__fig' }, [
      A.phEl({ key: 'boss-' + b.id, type: '首领头图位', size: '16:9 · 800×450', label: b.name + '（首领头图位，比例 16:9，尺寸 800×450）', alt: b.name })
    ]));
    var body = el('div', { class: 'boss-card__body' });
    var h3 = el('h3', { class: 'boss-card__name', id: cid + '-title' });
    h3.appendChild(bossName(b, null));
    body.appendChild(el('header', { class: 'boss-card__head' }, [
      h3,
      (function () { var p = el('p', { class: 'boss-card__alias' }, [bossAlias(b)]); if (isSpoiler(b)) spoilName(p); return p; })(),
      el('p', { class: 'boss-card__where' }, [ico('i-pin', 'ico ico--sm'), el('span', { class: b.place ? null : 'is-tbd' }, [b.place || '地点待采'])])
    ]));
    var lv = el('dd');
    if (b.noData) lv.appendChild(tbd());
    else { lv.appendChild(el('span', null, [b.lv])); lv.appendChild(el('small', null, ['普通难度'])); }
    var hp = el('dd');
    if (b.noData) hp.appendChild(tbd());
    else if (b.hp) hp.appendChild(el('span', null, [fmt(b.hp)]));
    else hp.appendChild(tbd('HP 待采集'));
    body.appendChild(el('dl', { class: 'boss-card__stats' }, [
      el('div', { class: 'boss-card__stat' }, [el('dt', null, ['等级']), lv]),
      el('div', { class: 'boss-card__stat' }, [el('dt', null, ['HP']), hp]),
      el('div', { class: 'boss-card__stat boss-card__stat--wide' }, [el('dt', null, ['弱点']), weakCell(b)]),
      el('div', { class: 'boss-card__stat boss-card__stat--wide' }, [el('dt', null, ['耐性 / 吸收 / 无效']), otherCell(b)]),
      el('div', { class: 'boss-card__stat' }, [el('dt', null, ['破防槽']), b.noData || !b.gauge ? tbd() : el('dd', null, [b.gauge])]),
      el('div', { class: 'boss-card__stat' }, [el('dt', null, ['危险行动']), el('dd', { class: 'boss-card__danger' }, [b.noData ? tbd() : (b.danger.length ? b.danger.join('、') : '—')])])
    ]));
    var tips = (b.tips || []).slice();
    if (!tips.length) tips.push('打法要点待补。先看弱点与危险行动；出大招前要么破防打断，要么防御。');
    body.appendChild(el('ul', { class: 'boss-card__tips' }, tips.map(function (t) { return el('li', null, [t]); })));
    var foot = el('p', { class: 'boss-card__tags' });
    var kind = bossKind(b);
    if (isSpoiler(b)) foot.appendChild(el('span', { class: 'tag tag-spoil' }, ['剧透']));
    foot.appendChild(el('span', { class: 'tag ' + kind.cls }, [kind.label]));
    if (b.reward) foot.appendChild(el('span', { class: 'tag tag-cyan', title: '魔石来源表「击倒报酬」列' }, ['报酬 ' + b.reward]));
    if (b.step) foot.appendChild(el('a', { class: 'tag', href: '#step-' + pad2(b.step) }, ['目标 ' + pad2(b.step)]));
    if (b.link && b.link.esper) foot.appendChild(el('a', { class: 'tag tag-cyan', href: 'espers.html#e-' + b.link.esper }, ['幻兽']));
    if (b.link && b.link.vision) foot.appendChild(el('a', { class: 'tag tag-cyan', href: 'visions.html#v-' + b.link.vision }, ['幻兵']));
    if (b.link && b.link.character) foot.appendChild(el('a', { class: 'tag tag-cyan', href: 'characters.html#c-' + b.link.character }, ['角色']));
    if (b.cat !== 'story') foot.appendChild(el('a', { class: 'tag', href: 'bosses.html#b-' + b.id }, ['弱点总表']));
    body.appendChild(foot);
    card.appendChild(body);
    return card;
  }

  function crumbsEl(page, trail) {
    var ol = el('ol');
    ol.appendChild(el('li', null, [el('a', { href: 'index.html' }, ['首页'])]));
    (trail || page.crumb).forEach(function (t, i, arr) {
      var last = i === arr.length - 1;
      ol.appendChild(el('li', last ? { 'aria-current': 'page' } : null, [t]));
    });
    return el('nav', { class: 'crumbs', 'aria-label': '面包屑' }, [ol]);
  }
  function chip(text, cls, goldDot) {
    return el('li', { class: 'chip' + (cls ? ' ' + cls : '') }, [el('span', { class: 'dot' + (goldDot ? ' dot--gold' : ''), 'aria-hidden': 'true' }), text]);
  }
  function sectionHead(id, title, sub, extra) {
    var h = el('h2', { id: id }, [svg('dia', 'px-diamond', '0 0 7 7'), title]);
    return el('div', { class: 'section__head' }, [h, sub ? el('p', { class: 'section__sub' }, [sub]) : null, extra || null]);
  }
  function pageHead(o) {
    var page = thisPage();
    var h = el('header', { class: 'page-head' });
    if (page) h.appendChild(crumbsEl(page, o.crumbs));
    h.appendChild(el('p', { class: 'eyebrow' }, [o.eyebrow]));
    h.appendChild(el('h1', { class: 'page-head__title' }, [o.title]));
    h.appendChild(el('p', { class: 'page-head__alias' }, [o.alias]));
    if (o.lead) h.appendChild(el('p', { class: 'page-head__lead' }, [o.lead]));
    if (o.meta && o.meta.length) h.appendChild(el('ul', { class: 'page-head__meta' }, o.meta));
    if (o.actions) h.appendChild(el('div', { class: 'page-head__actions' }, o.actions));
    return h;
  }
  function pendingBlock(title, desc, facts) {
    var body = el('div', { class: 'pending__body' }, [el('h3', { class: 'pending__title' }, [title]), el('p', { class: 'pending__desc' }, [desc])]);
    if (facts && facts.length) body.appendChild(el('ul', { class: 'pending__facts' }, facts.map(function (f) {
      return el('li', null, [el('span', { class: 'tag tag-planned' }, ['线索']), el('span', null, [f])]);
    })));
    return el('div', { class: 'pending' }, [
      el('span', { class: 'pending__ico', 'aria-hidden': 'true' }, [ico('i-info')]),
      body
    ]);
  }

  /* 任何页面的 <div data-legend></div> 都放同一份读法图例 */
  A.addBoot(function initLegends() {
    $$('[data-legend]').forEach(function (node) {
      if (!node.firstChild) node.appendChild(legendEl());
    });
  });

  /* 页内导航高亮 */
  function initSpy(nav) {
    if (!nav || !('IntersectionObserver' in window)) return;
    var links = {};
    $$('a[href^="#"]', nav).forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      if (id.indexOf('b-') === 0) return;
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

  /* =====================================================================
     2. 章节页（8 章同一套结构；第 1 章另有手写的收集卡与剧情折叠）
     ===================================================================== */
  function renderChapterHead(host, c) {
    var page = thisPage();
    var list = bossOfChapter(c.n);
    var cur = A.getCurrentChapter() === c.n;
    var meta = [
      chip('推荐等级 ' + c.lv, null, true),
      chip(list.length + ' 场首领 / 关键战'),
      chip('目标 ' + stepCount(c.n) + ' 步（游戏原文）', 'chip--gold')
    ].concat((c.regions || []).map(function (r) { return chip(r); }));
    var actions = [];
    var btn = el('button', { type: 'button', class: 'btn btn-ghost', 'data-set-current': String(c.n) }, [ico('i-flag', 'ico ico--sm'), el('span', { class: 'btn-label' }, ['设为当前章节'])]);
    actions.push(btn);
    if (c.n > 1) actions.unshift(el('a', { class: 'btn btn-text', href: CHAPTER[c.n - 1].page }, [ico('i-arrow-left', 'ico ico--sm'), '第 ' + (c.n - 1) + ' 章']));
    if (c.n < CHAPTERS.length) actions.push(el('a', { class: 'btn btn-text', href: CHAPTER[c.n + 1].page }, ['下一章 · ' + CHAPTER[c.n + 1].title, ico('i-arrow', 'ico ico--sm')]));
    host.appendChild(pageHead({
      crumbs: ['流程攻略', chapterTitle(c)],
      eyebrow: 'CHAPTER ' + pad2(c.n) + ' · WALKTHROUGH',
      title: chapterTitle(c),
      alias: [c.en || '英文名待核', c.ja].join(' / '),
      lead: c.route + '。',
      meta: meta,
      actions: actions
    }));
    syncCurrentButtons();
  }
  function chapterTitle(c) { return '第 ' + c.n + ' 章 · ' + c.title; }
  function syncCurrentButtons() {
    var cur = A.getCurrentChapter();
    $$('[data-set-current]').forEach(function (b) {
      var on = Number(b.getAttribute('data-set-current')) === cur;
      b.classList.toggle('is-current', on);
      var lab = $('.btn-label', b);
      if (lab) lab.textContent = on ? '已是当前章节（点击取消）' : '设为当前章节';
    });
    $$('[data-cur-tag]').forEach(function (t) { t.hidden = Number(t.getAttribute('data-cur-tag')) !== cur; });
    $$('[data-cur-label]').forEach(function (t) { t.textContent = '当前：' + chapterTitle(CHAPTER[cur]); });
  }
  function initSetCurrent(root) {
    $$('[data-set-current]', root || document).forEach(function (b) {
      if (b.getAttribute('data-wired')) return;
      b.setAttribute('data-wired', '1');
      b.addEventListener('click', function () {
        var n = Number(b.getAttribute('data-set-current'));
        if (A.getCurrentChapter() === n) A.setCurrentChapter(1);
        else A.setCurrentChapter(n);
      });
    });
  }

  function renderChapterList(list, currentN) {
    if (!list) return;
    list.textContent = '';
    CHAPTERS.forEach(function (c) {
      var item = el('li', { class: 'chapters__item' });
      var main = el('div', { class: 'chapters__main' });
      var title = el('p', { class: 'chapters__title' });
      var linkAttrs = { href: c.page, class: 'chapters__link' + (c.n === currentN ? ' is-here' : '') };
      if (c.n === currentN) linkAttrs['aria-current'] = 'page';
      title.appendChild(el('a', linkAttrs, ['第 ' + c.n + ' 章 · ' + c.title]));
      title.appendChild(el('span', { class: 'tag tag-gold', 'data-cur-tag': String(c.n), hidden: true }, ['当前']));
      title.appendChild(el('span', { class: 'tag tag-cyan' }, [stepCount(c.n) + ' 步']));
      main.appendChild(title);
      main.appendChild(el('p', { class: 'chapters__alias' }, [[c.en, c.ja].filter(Boolean).join(' / ') || c.ja]));
      main.appendChild(el('p', { class: 'chapters__route' }, [c.route]));
      var bosses = bossOfChapter(c.n);
      var names = bosses.slice(0, 4).map(function (b) { return b.base; }).join('、');
      item.appendChild(el('div', { class: 'chapters__no' }, [el('b', { class: 'num', 'aria-hidden': 'true' }, [pad2(c.n)])]));
      item.appendChild(main);
      item.appendChild(el('dl', { class: 'chapters__meta' }, [
        el('div', null, [el('dt', null, ['推荐等级']), el('dd', null, [c.lv])]),
        el('div', null, [el('dt', null, ['首领']), el('dd', null, [bosses.length + ' 场：' + names + (bosses.length > 4 ? ' 等' : '')])]),
        el('div', null, [el('dt', null, ['收集']), el('dd', null, ['石板 ' + (SLATE_SUB[c.n] || 0) + ' 个', SLATE_SUB[c.n] ? el('small', null, ['魔石来源 ' + (MAG_COUNT[c.n] || 0) + ' 条']) : null])])
      ]));
      list.appendChild(item);
    });
    syncCurrentButtons();
  }

  /* 目标原文：括号里的进度提示（如「（2/5）」「（共2名）」）单独显示，不进补充表的键 */
  function bareGoal(goal) { var i = goal.indexOf('（'); return i < 0 ? goal : goal.slice(0, i); }
  function goalNote(goal) { var i = goal.indexOf('（'); return i < 0 ? null : goal.slice(i); }
  /* 目标原文里出现本章首领的名字或别名时自动关联首领卡 */
  function autoBosses(n, goal) {
    return bossOfChapter(n).filter(function (b) {
      if (b.noData) return false;
      return goal.indexOf(b.base) >= 0 || (b.aka || []).some(function (a) { return goal.indexOf(a) >= 0; });
    }).map(function (b) { return b.id; });
  }
  /* 按地点名从石板 / 魔石数据里带出收集提示 */
  function collectHints(n, text) {
    var hints = [];
    (((D.slate || {}).places || [])).forEach(function (p) {
      if (p.chapter === n && text.indexOf(p.place) >= 0) hints.push({ label: '石板 ×' + p.count, title: p.region + ' · ' + p.place + '：' + p.count + ' 个', href: 'checklist.html#tab-slate' });
    });
    var mag = (D.magicite || []).filter(function (g) { return g.chapter === n; })[0];
    if (mag) mag.items.forEach(function (it) {
      var place = null;
      it.text.split('、').forEach(function (seg) {
        var m = /^(.+?)\s+(碎片|魔石|结晶)(.*)$/.exec(seg.trim());
        var kind, tail;
        if (m) { place = m[1]; kind = m[2]; tail = m[3]; }
        else { m = /^(碎片|魔石|结晶)(.*)$/.exec(seg.trim()); if (!m || !place) return; kind = m[1]; tail = m[2]; }
        if (text.indexOf(place) >= 0) hints.push({ label: (kind === '魔石' ? '魔石' : '魔石' + kind) + tail.replace(/\s+/g, ' '), title: place + '：' + kind + tail + '（' + it.label + '）', href: 'checklist.html#tab-magicite' });
      });
    });
    var seen = {};
    return hints.filter(function (h) { if (seen[h.label]) return false; seen[h.label] = true; return true; });
  }
  /* 目标文字里的剧透名（魔人菲娜）默认模糊 */
  function goalNode(goal) {
    var span = el('span', { class: 'step__goal' });
    var parts = goal.split('魔人菲娜');
    parts.forEach(function (p, i) {
      if (i) span.appendChild(spoilName(el('span', { class: 'spoil-inline' }, ['魔人菲娜'])));
      if (p) span.appendChild(document.createTextNode(p));
    });
    return span;
  }

  var CHIP_CLASS = { '首领': 'tag-gold', '关键战': 'tag-gold', '剧情战': 'tag-spoil', '幻兵': 'tag-cyan', '幻兽': 'tag-cyan', '角色': 'tag-cyan', '对话选项': 'tag-cyan', '事件': '', '图位': 'tag-planned' };

  function renderTimeline(host, c) {
    host.textContent = '';
    var list = ((D.goalLists || []).filter(function (g) { return g.n === c.n; })[0] || {}).steps || [];
    var meta = (D.stepsMeta || {});
    var summary = ((D.goalLists || []).filter(function (g) { return g.n === c.n; })[0] || {}).summary;
    if (summary) host.appendChild(el('p', { class: 'tl-summary' }, [el('b', null, ['章节摘要']), summary]));
    var ol = el('ol', { class: 'timeline', id: 'timeline-list' });
    list.forEach(function (s, idx) {
      var num = pad2(idx + 1);
      var bare = bareGoal(s.goal);
      var info = meta[c.n + '|' + bare] || {};
      var det = el('details', { class: 'step__body' });
      if (info.open) det.open = true;
      var goal = goalNode(bare);
      if (s.part) goal.appendChild(el('em', { class: 'step__part' }, [s.part]));
      if (goalNote(s.goal)) goal.appendChild(el('em', { class: 'step__goal-note' }, [goalNote(s.goal)]));
      var chips = ['主线目标'].concat(info.chips || []);
      var hints = collectHints(c.n, bare + ' ' + (info.place || ''));
      hints.forEach(function (h) { chips.push(h); });
      var row = el('summary', { class: 'step__row' }, [
        el('span', { class: 'step__num', 'aria-hidden': 'true' }, [num]),
        el('span', { class: 'step__main' }, [
          goal,
          info.place ? el('span', { class: 'step__meta' }, [ico('i-pin', 'ico ico--sm step__pin'), el('span', null, [info.place])]) : null
        ]),
        el('span', { class: 'step__chips' }, chips.map(function (k) {
          if (typeof k === 'string') return el('span', { class: 'tag ' + (CHIP_CLASS[k] || '') }, [k]);
          return el('a', { class: 'tag tag--hint', href: k.href, title: k.title }, [k.label]);
        })),
        ico('i-chevron', 'ico step__chev')
      ]);
      det.appendChild(row);

      var detail = el('div', { class: 'step__detail' });
      if (info.note) detail.appendChild(el('p', { class: 'step__note' }, [info.note]));
      if (info.extra) detail.appendChild(el('p', { class: 'step__note' }, [info.extra]));
      var bossIds = (info.bosses || []).concat(autoBosses(c.n, bare));
      var links = [];
      bossIds.filter(function (id, i, arr) { return BOSS[id] && arr.indexOf(id) === i; }).forEach(function (id) {
        links.push(el('a', { class: 'tag tag-gold', href: '#b-' + id }, [BOSS[id].name]));
      });
      (info.espers || []).forEach(function (slug) { if (ESPER[slug]) links.push(el('a', { class: 'tag tag-cyan', href: 'espers.html#e-' + slug }, ['幻兽 ' + ESPER[slug].name])); });
      (info.visions || []).forEach(function (slug) { if (VISION[slug]) links.push(el('a', { class: 'tag tag-cyan', href: 'visions.html#v-' + slug }, [VISION[slug].name])); });
      (info.characters || []).forEach(function (slug) {
        if (!CHAR[slug]) return;
        var a = el('a', { class: 'tag tag-cyan', href: 'characters.html#c-' + slug }, [CHAR[slug].name]);
        if (CHAR[slug].spoiler) spoilName(a);
        links.push(a);
      });
      hints.forEach(function (h) { links.push(el('a', { class: 'tag tag--hint', href: h.href, title: h.title }, ['去勾选 ' + h.label.replace(/ ×.*$/, '')])); });
      if (links.length) {
        var rowL = el('p', { class: 'step__links' }, [el('span', { class: 'step__lbl' }, ['相关卡片'])]);
        links.forEach(function (a) { rowL.appendChild(a); });
        detail.appendChild(rowL);
      }
      if (!info.note && !info.extra && !links.length) detail.appendChild(el('p', { class: 'step__note is-muted' }, [info.place ? '这一步暂时只有目标原文，补充记录待补。' : '地点与补充记录待补。']));
      detail.appendChild(A.shotEl({
        key: 'step-' + c.n + '-' + num, type: info.shot || '步骤截图位', size: '16:9 · 960×540',
        label: '第 ' + (idx + 1) + ' 步「' + bare + '」（步骤截图位，比例 16:9，尺寸 960×540）', alt: '第 ' + c.n + ' 章第 ' + (idx + 1) + ' 步「' + bare + '」的游戏画面截图',
        cap: '第 ' + num + ' 步 · ' + bare + (s.part ? '（' + s.part + '）' : '')
      }));
      det.appendChild(detail);
      ol.appendChild(el('li', { class: 'step', id: 'step-' + num }, [det]));
    });
    host.appendChild(ol);
  }

  function renderChapterCollect(host, c) {
    host.textContent = '';
    var grid = el('div', { class: 'collect-grid collect-grid--3' });
    /* 石板 */
    var places = ((D.slate || {}).places || []).filter(function (p) { return p.chapter === c.n; });
    var slateCard = el('article', { class: 'panel col-card' });
    slateCard.appendChild(el('h3', { class: 'col-card__title' }, ['石板碎片', el('small', { class: 'col-card__n' }, [(SLATE_SUB[c.n] || 0) + ' 个 · ' + places.length + ' 处地点'])]));
    var sl = el('ul', { class: 'col-list' });
    if (places.length) {
      var byRegion = {};
      places.forEach(function (p) { (byRegion[p.region] = byRegion[p.region] || []).push(p); });
      Object.keys(byRegion).forEach(function (r) {
        sl.appendChild(el('li', null, [el('b', null, [r === '水晶塔' ? '水晶塔' : r]),
          el('span', null, [byRegion[r].map(function (p) { return p.place + ' ×' + p.count; }).join('、')])]));
      });
    } else sl.appendChild(el('li', null, [el('b', null, ['分布']), el('span', { class: 'is-tbd' }, ['待补'])]));
    var cum = ((D.slate || {}).byChapter || []).filter(function (x) { return x.chapter === c.n; })[0];
    if (cum) sl.appendChild(el('li', null, [el('b', null, ['累计']), el('span', null, ['到本章结束共 ' + cum.cum + ' 个'])]));
    slateCard.appendChild(sl);
    slateCard.appendChild(el('a', { class: 'btn btn-text', href: 'checklist.html#tab-slate' }, ['去收集清单勾选', ico('i-chevron-r', 'ico ico--sm')]));
    grid.appendChild(slateCard);
    /* 魔石 */
    var mag = (D.magicite || []).filter(function (g) { return g.chapter === c.n; })[0];
    var magCard = el('article', { class: 'panel col-card' });
    magCard.appendChild(el('h3', { class: 'col-card__title' }, ['魔石来源', el('small', { class: 'col-card__n' }, [mag ? mag.items.length + ' 条' : '—'])]));
    var ml = el('ul', { class: 'col-list' });
    if (mag) mag.items.forEach(function (it) { ml.appendChild(el('li', null, [el('b', null, [it.label]), el('span', null, [it.text])])); });
    else ml.appendChild(el('li', null, [el('b', null, ['本章']), el('span', { class: 'is-tbd' }, ['资料里没有本章的魔石来源记录'])]));
    magCard.appendChild(ml);
    magCard.appendChild(el('a', { class: 'btn btn-text', href: 'checklist.html#tab-magicite' }, ['看全部魔石来源', ico('i-chevron-r', 'ico ico--sm')]));
    grid.appendChild(magCard);
    /* 幻兵 / 幻兽 / 角色 */
    var relCard = el('article', { class: 'panel col-card' });
    relCard.appendChild(el('h3', { class: 'col-card__title' }, ['本章相关的幻兵 / 幻兽 / 角色']));
    var rl = el('ul', { class: 'col-list col-list--links' });
    var vs = (D.visions || []).filter(function (v) { return v.chapter === c.n; });
    var es = ESPERS.filter(function (e) { return e.since === c.n || e.join === c.n; });
    var cs = (D.characters || []).filter(function (x) { return x.joinChapter === c.n; });
    function addRow(label, items, hrefOf, nameOf) {
      var li = el('li', null, [el('b', null, [label])]);
      var span = el('span');
      if (!items.length) span.appendChild(el('span', { class: 'is-tbd' }, ['—']));
      items.forEach(function (it, i) {
        if (i) span.appendChild(document.createTextNode('、'));
        var a = el('a', { href: hrefOf(it) }, [nameOf(it)]);
        if (it.spoiler) spoilName(a);
        span.appendChild(a);
      });
      li.appendChild(span);
      rl.appendChild(li);
    }
    addRow('幻兵', vs, function (v) { return 'visions.html#v-' + v.slug; }, function (v) { return v.name; });
    addRow('幻兽', es, function (e) { return 'espers.html#e-' + e.slug; }, function (e) { return e.name + (e.join === c.n && e.since !== c.n ? '（加入）' : ''); });
    addRow('角色', cs, function (x) { return 'characters.html#c-' + x.slug; }, function (x) { return x.name; });
    if (!vs.length && !es.length && !cs.length) {
      rl.appendChild(el('li', null, [el('b', null, ['—']), el('span', null, ['资料里没有记录本章加入的幻兵、幻兽或角色。'])]));
    }
    relCard.appendChild(rl);
    grid.appendChild(relCard);
    host.appendChild(grid);
  }

  function renderChapterAside(host, c) {
    var list = bossOfChapter(c.n);
    var panel = el('div', { class: 'panel quick-ref corner' });
    panel.appendChild(el('h2', { class: 'quick-ref__title' }, ['本章速查']));
    var nav = el('nav', { class: 'quick-nav', 'aria-label': '页内导航', 'data-spy': '' });
    [['boss-table', '首领弱点表'], ['timeline', '目标时间线'], ['bosses', '首领卡']].forEach(function (p) {
      nav.appendChild(el('a', { href: '#' + p[0] }, [p[1]]));
    });
    if (list.length) {
      var sub = el('ul', { class: 'quick-nav__sub', 'aria-label': '首领速查' });
      list.forEach(function (b) {
        var a = el('a', { href: '#b-' + b.id });
        a.appendChild(bossName(b, 'boss-name quick-nav__name'));
        sub.appendChild(el('li', null, [a]));
      });
      nav.appendChild(sub);
    }
    nav.appendChild(el('a', { href: '#collectibles' }, ['收集与支线']));
    if (byId('spoiler')) nav.appendChild(el('a', { href: '#spoiler' }, ['剧情梗概', el('span', { class: 'tag tag-spoil' }, ['剧透'])]));
    panel.appendChild(nav);
    var mag = (D.magicite || []).filter(function (g) { return g.chapter === c.n; })[0];
    panel.appendChild(el('dl', { class: 'quick-ref__facts' }, [
      el('div', null, [el('dt', null, ['推荐等级']), el('dd', null, [c.lv])]),
      el('div', null, [el('dt', null, ['首领']), el('dd', null, [list.length + ' 场'])]),
      el('div', null, [el('dt', null, ['石板碎片']), el('dd', null, [(SLATE_SUB[c.n] || 0) + ' 个', el('small', null, [mag ? '魔石来源 ' + mag.items.length + ' 条' : ''])])])
    ]));
    panel.appendChild(el('p', { class: 'quick-ref__tip' }, [ico('i-info', 'ico ico--sm'), el('span', null, ['卡 BOSS 可以先把难度调低：轻松 / 普通 / 专家随时切换，内容相同。等级不够时破防槽很难削动。'])]));
    var fig = el('figure', { class: 'shot quick-ref__map' });
    fig.appendChild(A.phEl({ key: 'chapter-' + c.n + '-route', type: '路线示意图位', size: '16:9 · 1200×675', icon: 'i-map', label: '第 ' + c.n + ' 章路线示意图位，比例 16:9，尺寸 1200×675', alt: '第 ' + c.n + ' 章路线示意图' }));
    fig.appendChild(el('figcaption', null, [el('span', { class: 'shot__cap' }, ['第 ' + c.n + ' 章路线示意图位']), el('span', { class: 'shot__src' }, ['来源：自制示意图（待绘制）'])]));
    panel.appendChild(fig);
    host.appendChild(panel);
    initSpy(nav);
  }

  A.addBoot(function initChapterPage() {
    var host = $('[data-chapter-page]');
    if (!host) return;
    var n = Number(document.body.getAttribute('data-chapter'));
    var c = CHAPTER[n];
    if (!c) return;
    var list = bossOfChapter(n);

    renderChapterHead($('[data-ch-head]', host), c);
    renderChapterList(byId('chapter-list-items'), n);
    var cl = byId('chapter-list');
    if (cl && location.hash === '#chapter-list') cl.open = true;
    /* 首领弱点表 */
    var thost = $('[data-ch-table]', host);
    if (thost) {
      thost.appendChild(legendEl());
      var wt = weakTable(list, { place: true, nameHref: function (b) { return '#b-' + b.id; }, caption: chapterTitle(c) + '首领弱点表' });
      var w = A.tableWrap(wt.table, true);
      thost.appendChild(w.wrap);
      thost.appendChild(w.hint);
      var notes = $('[data-notes]', host);
      if (notes) {
        notes.textContent = '';
        ((D.bossGroups || []).filter(function (g) { return g.cat === 'story' && g.chapter === n; })[0] || { notes: [] }).notes.forEach(function (t) {
          notes.appendChild(el('li', null, [t]));
        });
        if (n === 1) notes.appendChild(el('li', null, ['鲨鱼（塞壬之塔）不在首领弱点表里，等级与弱点待采集。']));
        if (!notes.children.length) notes.hidden = true;
      }
    }
    renderTimeline($('[data-ch-timeline]', host), c);
    var grid = byId('boss-grid');
    if (grid) list.forEach(function (b) { grid.appendChild(bossCard(b)); });
    renderChapterCollect($('[data-ch-collect]', host), c);
    renderChapterAside($('[data-ch-aside]', host), c);
    initSetCurrent(host);
  });
  A.onCurrentChange(function () { syncCurrentButtons(); });

  /* =====================================================================
     3. 首页
     ===================================================================== */
  A.addBoot(function initHome() {
    var cards = byId('chapter-cards');
    if (!cards) return;
    buildCkOnce();
    var bc = $('[data-boss-count]');
    if (bc) bc.textContent = String(BOSSES.length + (D.urns || []).length);
    function renderCards() {
      cards.textContent = '';
      CHAPTERS.forEach(function (c) {
        var cur = A.getCurrentChapter() === c.n;
        var bosses = bossOfChapter(c.n).length;
        var a = el('a', { class: 'ch-card' + (cur ? ' is-current' : ''), href: c.page });
        a.appendChild(el('div', { class: 'ch-card__fig' }, [
          A.phEl({ key: 'chapter-' + c.n, type: '章节缩略图位', size: '16:9 · 640×360', label: chapterTitle(c) + '（章节缩略图位，比例 16:9，尺寸 640×360）', alt: chapterTitle(c) + ' 章节缩略图', eager: true })
        ]));
        var body = el('div', { class: 'ch-card__body' });
        body.appendChild(el('div', { class: 'ch-card__top' }, [
          el('b', { class: 'num ch-card__no', 'aria-hidden': 'true' }, [pad2(c.n)]),
          el('span', { class: 'ch-card__tags' }, [
            cur ? el('span', { class: 'tag tag-gold' }, ['当前']) : null,
            el('span', { class: 'tag tag-cyan' }, ['目标 ' + stepCount(c.n) + ' 步'])
          ])
        ]));
        body.appendChild(el('div', { class: 'ch-card__title' }, [c.title]));
        body.appendChild(el('div', { class: 'ch-card__alias' }, [[c.en, c.ja].filter(Boolean).join(' / ') || '英文名待核']));
        body.appendChild(el('div', { class: 'ch-card__meta' }, ['推荐 ' + c.lv + ' · ' + bosses + ' 场首领 · 石板 ' + (SLATE_SUB[c.n] || 0)]));
        body.appendChild(el('span', { class: 'ch-card__link' }, ['打开本章', ico('i-chevron-r', 'ico ico--sm')]));
        a.appendChild(body);
        cards.appendChild(a);
      });
    }
    /* 当前章节卡 */
    var sel = byId('cur-chapter');
    if (sel) {
      CHAPTERS.forEach(function (c) { sel.appendChild(el('option', { value: String(c.n) }, ['第 ' + c.n + ' 章 · ' + c.title])); });
      sel.addEventListener('change', function () { A.setCurrentChapter(sel.value); });
    }
    function renderCurrent() {
      var n = A.getCurrentChapter();
      var c = CHAPTER[n];
      if (!c) return;
      if (sel) sel.value = String(n);
      var title = $('[data-cur-title]');
      if (title) { title.textContent = ''; title.appendChild(el('a', { href: c.page }, [chapterTitle(c)])); }
      var aliasNode = $('[data-cur-alias]');
      if (aliasNode) aliasNode.textContent = [c.en, c.ja].filter(Boolean).join(' / ') || c.ja;
      var meta = $('[data-cur-meta]');
      if (meta) {
        meta.textContent = '';
        meta.appendChild(el('li', null, ['推荐 ' + c.lv]));
        meta.appendChild(el('li', null, [stepCount(n) + ' 个主线目标']));
        meta.appendChild(el('li', null, [bossOfChapter(n).length + ' 场首领 / 关键战']));
      }
      var steps = $('[data-cur-steps]');
      if (steps) {
        steps.textContent = '';
        steps.setAttribute('aria-label', '前三个目标');
        var gl = (D.goalLists || []).filter(function (g) { return g.n === n; })[0];
        (gl ? gl.steps.slice(0, 3) : []).forEach(function (st, i) {
          steps.appendChild(el('li', null, [el('a', { href: c.page + '#step-' + pad2(i + 1) }, [el('b', { class: 'num', 'aria-hidden': 'true' }, [pad2(i + 1)]), el('span', null, [st.goal])])]));
        });
      }
      var foot = $('[data-cur-foot]');
      if (foot) {
        foot.textContent = '';
        foot.appendChild(el('a', { class: 'btn btn-ghost', href: c.page }, ['打开' + chapterTitle(c)]));
        foot.appendChild(el('a', { class: 'btn btn-text', href: c.page + '#boss-table' }, ['本章首领弱点表', ico('i-chevron-r', 'ico ico--sm')]));
      }
      renderCards();
    }
    renderCurrent();
    A.onCurrentChange(renderCurrent);
    window.addEventListener('pageshow', renderCurrent);

    /* 收集进度卡 */
    var root = $('[data-cp-total]');
    if (root) {
      function renderProgress() {
        var map = A.readCollection();
        var slate = A.countGroup(map, 'slate'), vision = A.countGroup(map, 'vision'), esper = A.countGroup(map, 'esper');
        var done = slate + vision + esper;
        var pct = A.setBar($('[data-cp-bar]'), done, A.CK.total);
        A.setText('[data-cp-total]', String(A.CK.total));
        A.setText('[data-cp-done]', String(done));
        A.setText('[data-cp-pct]', String(pct));
        A.setText('[data-cp-slate]', slate + ' / ' + A.CK.groups.slate.length);
        A.setText('[data-cp-vision]', vision + ' / ' + A.CK.groups.vision.length);
        A.setText('[data-cp-esper]', esper + ' / ' + A.CK.groups.esper.length);
        A.show($('[data-cp-empty]'), done === 0);
        $$('[data-cur-go]').forEach(function (a) { a.href = CHAPTER[A.getCurrentChapter()].page; });
      }
      renderProgress();
      window.addEventListener('pageshow', renderProgress);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) renderProgress(); });
      window.addEventListener('storage', renderProgress);
    }
  });
  function buildCkOnce() { if (!A.CK.total) A.buildCkModel(); }

  /* =====================================================================
     4. 战斗页：职能六宫格从数据渲染
     ===================================================================== */
  A.addBoot(function initBattle() {
    var roles = byId('roles-grid');
    if (!roles) return;
    (D.roleDetail || []).forEach(function (r) {
      var alias = [r.alias && r.alias !== r.name ? r.alias : null, r.en ? r.en : (r.name === '强化者' ? null : null)].filter(Boolean);
      var aliasNode = el('p', { class: 'role-card__alias' });
      aliasNode.appendChild(document.createTextNode(alias.join(' / ')));
      if (!r.en) aliasNode.appendChild(el('small', null, ['英文名待核']));
      var eg = el('p', { class: 'role-card__eg' });
      if (r.egVisions.length) eg.appendChild(el('small', null, ['幻兵 ' + r.egVisions.join('、')]));
      eg.insertBefore(document.createTextNode('例：' + (r.eg.length ? r.eg.join('、') : '—')), eg.firstChild);
      roles.appendChild(el('article', { class: 'panel role-card' }, [
        el('div', { class: 'role-card__head' }, [
          el('span', { class: 'role-ico', style: '--role:var(--attr-' + r.attr + ')' }, [svg('aico', r.icon, '0 0 8 8')]),
          el('div', null, [el('h3', { class: 'role-card__name' }, [r.name]), aliasNode])
        ]),
        el('p', { class: 'role-card__duty' }, ['职责：' + r.duty]),
        eg
      ]));
    });
    var mult = byId('mult-table');
    if (mult) mult.appendChild(multipliersTable());
    initLoopArrows();
  });
  function initLoopArrows() {
    var steps = $$('.loop > .loop__step');
    if (!steps.length) return;
    var one = window.matchMedia('(max-width: 899.98px)');
    var two = window.matchMedia('(min-width: 900px) and (max-width: 1199.98px)');
    var DIRS = { one: ['d', 'd', 'd', 'd', 'd', ''], two: ['r', 'd', 'l', 'd', 'r', ''], three: ['r', 'r', 'd', 'l', 'l', ''] };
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

  /* =====================================================================
     5. 敌人特性表（战斗页）
     ===================================================================== */
  A.addBoot(function initTraits() {
    if (!D.traits) return;
    $$('[data-traits]').forEach(initTraitsIn);
  });
  function initTraitsIn(root) {
    var table = $('table', root);
    if (!table) return;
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
    var q = $('.t-q', root), cat = $('.t-cat', root), clear = $('.t-clear', root), empty = $('.t-empty', root);
    function isFiltered() { return !!((q && q.value.trim()) || (cat && cat.value)); }
    function apply() {
      var needle = (q ? q.value : '').trim().toLowerCase();
      rows.forEach(function (r) {
        var okCat = !cat || !cat.value || r.data.cat === cat.value;
        var hay = (r.data.trait + ' ' + r.data.enemy + ' ' + r.data.counter + ' ' + (r.data.also || '')).toLowerCase();
        r.el.hidden = !(okCat && (!needle || hay.indexOf(needle) >= 0));
      });
      A.syncFilterUI({ rows: rows, countSel: '[data-t-count]', root: root, empty: empty, collection: table.parentElement, clearBtn: clear, isFiltered: isFiltered });
    }
    function reset() { if (q) q.value = ''; if (cat) cat.value = ''; apply(); }
    if (q) q.addEventListener('input', apply);
    if (cat) cat.addEventListener('change', apply);
    if (clear) clear.addEventListener('click', reset);
    $$('[data-clear="traits"]', root).forEach(function (b) { b.addEventListener('click', reset); });
    A.sortableTable(table, rows);
    apply();
  }

  /* =====================================================================
     6. 幻兵图鉴（卡片 / 表格双视图 + 共享筛选）
     ===================================================================== */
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
    return [v.name, v.en, v.ja, v.role, visionMethodLabel(v), v.place, v.quest, v.prereq, v.note, A.chapterLabel(v), v.resonance && v.resonance.name]
      .filter(Boolean).join(' ').toLowerCase();
  }
  A.addBoot(function initVisions() {
    var grid = byId('vision-grid');
    if (!grid || !D.visions) return;
    var tableWrap = byId('vision-table-wrap'), table = byId('vision-table'), hint = $('[data-table-hint]');
    var q = byId('v-q'), role = byId('v-role'), method = byId('v-method'), chapter = byId('v-chapter');
    var clear = byId('v-clear'), empty = byId('v-empty');
    var body = table ? table.tBodies[0] : null;

    var ROLE_ORDER_INDEX = {};
    (D.roles || []).forEach(function (r, i) { ROLE_ORDER_INDEX[r] = i; });
    function ROLE_ORDER(r) { return ROLE_ORDER_INDEX[r] === undefined ? 99 : ROLE_ORDER_INDEX[r]; }
    if (role) {
      var counts = {};
      D.visions.forEach(function (v) { counts[v.role] = (counts[v.role] || 0) + 1; });
      Object.keys(counts).sort(function (a, b) { return ROLE_ORDER(a) - ROLE_ORDER(b) || collator.compare(a, b); }).forEach(function (r) {
        role.appendChild(el('option', { value: r }, [r + '（' + counts[r] + '）']));
      });
    }
    var items = D.visions.map(function (v, i) {
      var alias = visionAlias(v);
      var card = el('article', { class: 'vision-card', id: 'v-' + v.slug, role: 'listitem', 'aria-labelledby': 'v-' + v.slug + '-title' });
      card.appendChild(el('div', { class: 'vision-card__ava' }, [
        A.avatarEl({ key: 'vision-' + v.slug, glyph: v.glyph, size: '1:1 · 240×240', label: v.name + '（幻兵头像位，比例 1:1，尺寸 240×240）', alt: '幻兵 ' + v.name })
      ]));
      var reso = v.resonance
        ? el('p', { class: 'vision-card__reso' }, [el('span', { class: 'vision-card__lbl' }, ['共鸣技']),
          el('span', null, [v.resonance.name, v.resonance.desc ? el('small', null, [v.resonance.desc]) : el('small', { class: 'is-tbd' }, ['效果待补'])])])
        : el('p', { class: 'vision-card__reso' }, [el('span', { class: 'vision-card__lbl' }, ['共鸣技']), tbd('待采集')]);
      card.appendChild(el('div', { class: 'vision-card__body' }, [
        el('h3', { class: 'vision-card__name', id: 'v-' + v.slug + '-title' }, [v.name]),
        el('p', { class: 'vision-card__alias' }, [alias]),
        el('p', { class: 'vision-card__chips' }, [
          el('span', { class: 'tag' }, [v.role]),
          el('span', { class: 'tag tag-cyan' }, [visionMethodLabel(v)]),
          el('span', { class: 'tag' }, [A.chapterLabel(v)])
        ]),
        el('p', { class: 'vision-card__where' }, [visionWhere(v), (v.prereq || v.note) ? el('small', null, [v.prereq || v.note]) : null]),
        reso,
        el('p', { class: 'vision-card__awake' }, [el('span', { class: 'vision-card__lbl' }, ['觉醒']),
          el('span', null, [D.awake || '魔石碎片 / 魔石 / 魔石结晶', el('small', null, ['数量待补 · ']), el('a', { href: 'checklist.html#tab-magicite' }, ['来源'])])])
      ]));
      grid.appendChild(card);

      var tr = null;
      if (body) {
        tr = el('tr');
        tr.appendChild(el('td', null, [v.name, el('small', null, [alias])]));
        tr.appendChild(el('td', null, [v.role]));
        tr.appendChild(el('td', null, [(D.methods && D.methods[v.method]) || v.method]));
        tr.appendChild(el('td', { class: 'tn' }, [A.chapterLabel(v)]));
        tr.appendChild(el('td', null, [visionWhere(v), (v.prereq || v.note) ? el('small', null, [v.prereq || v.note]) : null]));
        tr.appendChild(el('td', null, [v.resonance
          ? el('span', null, [v.resonance.name, v.resonance.desc ? el('small', null, [v.resonance.desc]) : el('small', { class: 'is-tbd' }, ['效果待补'])])
          : tbd('待采集')]));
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
      A.syncFilterUI({ rows: items, countSel: '[data-v-count]', empty: empty, collection: null, clearBtn: clear, isFiltered: isFiltered });
    }
    function setView(view) {
      var isTable = view === 'table';
      grid.hidden = isTable;
      A.show(tableWrap, isTable);
      A.show(hint, isTable);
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
    if (body) A.sortableTable(table, items.map(function (it) { return { el: it.row, sort: it.sort }; }));
    setView('grid');
    apply();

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

    /* 系统要点 */
    var rules = byId('vision-rules');
    if (rules) (D.visionRules || []).forEach(function (r) { rules.appendChild(el('li', null, [el('h3', null, [r.t]), el('p', null, [r.d])])); });
  });

  /* =====================================================================
     7. 幻兽页
     ===================================================================== */
  A.addBoot(function initEspers() {
    var grid = byId('esper-grid');
    if (!grid) return;
    var tableWrap = byId('esper-table-wrap'), table = byId('esper-table'), hint = $('[data-table-hint]');
    var q = byId('e-q'), since = byId('e-since'), clear = byId('e-clear'), empty = byId('e-empty');
    var body = table ? table.tBodies[0] : null;
    var sinceList = {};
    ESPERS.forEach(function (e) { if (e.since) sinceList[e.since] = true; });
    if (since) Object.keys(sinceList).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n) {
      since.appendChild(el('option', { value: String(n) }, ['第 ' + n + ' 章起']));
    });

    function attrChipOf(e) {
      if (!e.attr) return el('span', { class: 'attr-chip is-unknown' }, ['属性待采']);
      return attrChip('weak', e.attr);
    }
    function battleText(e) {
      if (!e.battle) {
        var ob = e.boss && BOSS[e.boss];
        return ob ? el('span', { class: 'tn' }, ['试炼战斗「' + ob.name + '」Lv' + ob.lv + (ob.hp ? ' · HP ' + fmt(ob.hp) : '')]) : tbd();
      }
      if (e.battle.note === '无战斗') return el('span', null, ['无战斗']);
      return el('span', { class: 'tn' }, ['Lv' + e.battle.lv + ' · HP ' + fmt(e.battle.hp)]);
    }
    function haystack(e) {
      return [e.name, e.en, e.region, e.place, e.how, e.movesText, e.short].filter(Boolean).join(' ').toLowerCase();
    }
    var items = ESPERS.map(function (e) {
      var card = el('article', { class: 'esper-card', id: 'e-' + e.slug, 'aria-labelledby': 'e-' + e.slug + '-title' });
      card.appendChild(el('div', { class: 'esper-card__ava' }, [A.avatarEl({ key: 'esper-' + e.slug, glyph: e.name.charAt(0), size: '1:1 · 240×240', label: e.name + '（幻兽头像位，比例 1:1，尺寸 240×240）', alt: '幻兽 ' + e.name })]));
      var bodyEl = el('div', { class: 'esper-card__body' });
      bodyEl.appendChild(el('h3', { class: 'esper-card__name', id: 'e-' + e.slug + '-title' }, [e.name]));
      bodyEl.appendChild(el('p', { class: 'esper-card__alias' }, [[e.en, e.ja].filter(Boolean).join(' / ') || '英文名待补']));
      bodyEl.appendChild(el('p', { class: 'esper-card__chips' }, [
        attrChipOf(e),
        el('span', { class: 'tag tag-cyan' }, ['第 ' + e.since + ' 章起']),
        e.battle && e.battle.note === '无战斗' ? el('span', { class: 'tag' }, ['无战斗']) : null,
        e.join ? el('span', { class: 'tag' }, ['第 ' + e.join + ' 章支线加入']) : null
      ]));
      var where = [e.region && e.region !== e.place ? e.region + ' · ' : '', e.place, e.placeNote ? '（' + e.placeNote + '）' : ''].join('');
      bodyEl.appendChild(el('p', { class: 'esper-card__where' }, [ico('i-pin', 'ico ico--sm'), where]));
      bodyEl.appendChild(el('p', { class: 'esper-card__how' }, [el('span', { class: 'esper-card__lbl' }, ['获得方法']), e.how]));
      bodyEl.appendChild(el('p', { class: 'esper-card__battle' }, [el('span', { class: 'esper-card__lbl' }, ['战斗']), battleText(e)]));
      bodyEl.appendChild(el('p', { class: 'esper-card__move' }, [el('span', { class: 'esper-card__lbl' }, ['代表招式']), el('b', null, [e.move.name || '名称待采']), e.move.desc ? el('span', null, [e.move.desc]) : null]));
      var links = el('p', { class: 'esper-card__links' });
      if (e.boss && BOSS[e.boss]) links.appendChild(el('a', { class: 'tag tag-gold', href: 'bosses.html#b-' + e.boss }, ['弱点与危险行动']));
      links.appendChild(el('a', { class: 'tag tag-cyan', href: 'checklist.html#esper-' + e.slug }, ['去勾选']));
      bodyEl.appendChild(links);
      card.appendChild(bodyEl);
      grid.appendChild(card);

      var tr = null;
      if (body) {
        tr = el('tr');
        tr.appendChild(el('td', null, [e.name, el('small', null, [[e.en, e.ja].filter(Boolean).join(' / ') || '别名待补'])]));
        tr.appendChild(el('td', null, [e.attr ? attrName(e.attr) : tbd()]));
        tr.appendChild(el('td', null, [[e.region, e.place].filter(Boolean).join(' · ') || e.placeText]));
        tr.appendChild(el('td', null, [e.how]));
        tr.appendChild(el('td', { class: 'tn' }, [e.battle && e.battle.lv != null ? 'Lv' + e.battle.lv : (e.battle ? '—' : tbd())]));
        tr.appendChild(el('td', { class: 'tn' }, [e.battle && e.battle.hp ? fmt(e.battle.hp) : (e.battle ? '—' : tbd())]));
        tr.appendChild(el('td', null, [e.movesText]));
        body.appendChild(tr);
      }
      return { e: e, card: card, el: card, row: tr,
        sort: { name: e.name, since: e.since, lv: e.battle ? e.battle.lv : null, hp: e.battle ? e.battle.hp : null } };
    });
    function isFiltered() { return !!((q && q.value.trim()) || (since && since.value)); }
    function apply() {
      var needle = (q ? q.value : '').trim().toLowerCase();
      items.forEach(function (it) {
        var ok = (!needle || haystack(it.e).indexOf(needle) >= 0) && (!since || !since.value || it.e.since === Number(since.value));
        it.card.hidden = !ok;
        if (it.row) it.row.hidden = !ok;
      });
      A.syncFilterUI({ rows: items, countSel: '[data-e-count]', empty: empty, collection: null, clearBtn: clear, isFiltered: isFiltered });
    }
    function setView(view) {
      var isTable = view === 'table';
      grid.hidden = isTable;
      A.show(tableWrap, isTable);
      A.show(hint, isTable);
      $$('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-view') === 'table') === isTable)); });
    }
    function reset() { if (q) q.value = ''; if (since) since.value = ''; apply(); }
    if (q) q.addEventListener('input', apply);
    if (since) since.addEventListener('change', apply);
    if (clear) clear.addEventListener('click', reset);
    $$('[data-clear="espers"]').forEach(function (b) { b.addEventListener('click', reset); });
    $$('[data-view]').forEach(function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-view')); }); });
    if (body) A.sortableTable(table, items.map(function (it) { return { el: it.row, sort: it.sort }; }));
    setView('grid');
    apply();
    function onHash() {
      var h = location.hash.replace('#', '');
      if (h.indexOf('e-') !== 0) return;
      var it = items.filter(function (x) { return x.e.slug === h.slice(2); })[0];
      if (!it) return;
      if (it.card.hidden) reset();
      if (grid.hidden) setView('grid');
    }
    window.addEventListener('hashchange', onHash);
    onHash();

    /* 规则与奖杯 */
    var rules = byId('esper-rules');
    if (rules) (D.esperRules || []).forEach(function (r) { rules.appendChild(el('li', null, [el('h3', null, [r.t]), el('p', null, [r.d])])); });
    /* 试炼战斗数据 */
    var trials = byId('esper-trials');
    if (trials) {
      var list = ESPERS.map(function (e) { return e.boss ? BOSS[e.boss] : null; }).filter(Boolean);
      var t = weakTable(list, { hp: true, cls: 'table--trials', nameHref: function (b) { return 'bosses.html#b-' + b.id; }, caption: '幻兽试炼战斗数据' });
      var w = A.tableWrap(t.table, true);
      trials.appendChild(w.wrap);
      trials.appendChild(w.hint);
    }
  });

  /* =====================================================================
     8. 角色页
     ===================================================================== */
  A.addBoot(function initCharacters() {
    var grid = byId('char-grid');
    if (!grid || !D.characters) return;
    var spoilHost = byId('char-spoiler-body');
    function limitText(c) {
      if (!c.limits.length) return tbd('极限技名待采');
      var wrap = el('span', { class: 'char-card__limits' });
      c.limits.forEach(function (l) {
        var row = el('span', { class: 'char-card__limit' }, [el('b', null, [l.name]), el('span', { class: 'tag' }, ['Lv' + l.lv])]);
        row.appendChild(el('span', { class: l.desc ? null : 'is-tbd' }, [l.desc || '效果待采']));
        wrap.appendChild(row);
      });
      return wrap;
    }
    function card(c) {
      var art = el('article', { class: 'char-card', id: 'c-' + c.slug, 'aria-labelledby': 'c-' + c.slug + '-title' });
      art.appendChild(el('div', { class: 'char-card__fig' }, [A.avatarEl({ key: 'char-' + c.slug, glyph: c.name.charAt(0), tall: true, eager: !!c.spoiler, size: '3:4 · 480×640', label: c.name + '（角色立绘位，比例 3:4，尺寸 480×640）', alt: c.name + (c.spoiler ? '（剧透角色）' : '') })]));
      var body = el('div', { class: 'char-card__body' });
      body.appendChild(el('h3', { class: 'char-card__name', id: 'c-' + c.slug + '-title' }, [c.name]));
      body.appendChild(el('p', { class: 'char-card__alias' }, [[c.en, c.ja].filter(Boolean).join(' / ') || '别名待补']));
      var chips = el('p', { class: 'char-card__chips' });
      chips.appendChild(el('span', { class: 'tag' }, [c.role ? c.role + (c.roleNote ? '（' + c.roleNote + '）' : '') : '职能待采']));
      chips.appendChild(el('span', { class: 'tag ' + (c.spoiler ? 'tag-spoil' : 'tag-cyan') }, [c.join]));
      body.appendChild(chips);
      var dl = el('dl', { class: 'char-card__rows' });
      function row(k, v) { dl.appendChild(el('div', null, [el('dt', null, [k]), el('dd', null, [v])])); }
      var weapon = c.weapon ? c.weapon + (c.attr ? ' / ' + attrName(c.attr) : '') + (c.weaponNote ? ' / ' + c.weaponNote : '') : null;
      row('武器 / 属性', weapon ? el('span', null, [weapon, c.attr ? attrChip('weak', c.attr) : null]) : tbd('待采'));
      row('防具', c.armor && c.armor.length ? c.armor.join(' + ') : tbd('待采'));
      row('极限技', limitText(c));
      var rv = el('span', { class: 'char-card__visions' });
      var recs = (c.recVisions || []).map(function (s) { return VISION[s]; }).filter(Boolean);
      if (recs.length) recs.forEach(function (v, i) { if (i) rv.appendChild(document.createTextNode('、')); rv.appendChild(el('a', { href: 'visions.html#v-' + v.slug }, [v.name])); });
      else rv.appendChild(el('span', { class: 'is-tbd' }, ['待采']));
      if (c.partner) rv.appendChild(el('small', null, ['搭档 ' + c.partner]));
      row('推荐幻兵', rv);
      if (c.identity) row('身份', c.identity);
      if (c.trait) row('性格 / 特长', c.trait);
      if (c.initial && c.initial.length) row('初始装备', c.initial.join('、'));
      if (c.cv) row('CV', c.cv);
      body.appendChild(dl);
      if (c.notes && c.notes.length) body.appendChild(el('ul', { class: 'char-card__notes' }, c.notes.map(function (n) { return el('li', null, [n]); })));
      art.appendChild(body);
      return art;
    }
    (D.characters || []).forEach(function (c) {
      if (c.spoiler && spoilHost) spoilHost.appendChild(card(c));
      else grid.appendChild(card(c));
    });
    /* 对比表 */
    var table = byId('char-table');
    if (table) {
      var tb = table.tBodies[0];
      var rows = (D.characters || []).map(function (c) {
        var tr = el('tr', { id: 'row-' + c.slug });
        var name = el('td');
        name.appendChild(el('a', { href: '#c-' + c.slug, class: 'lnk' }, [c.name]));
        name.appendChild(el('small', null, [[c.en, c.ja].filter(Boolean).join(' / ') || '别名待补']));
        if (c.spoiler) { var a = $('a', name); spoilName(a); }
        tr.appendChild(name);
        tr.appendChild(el('td', null, [c.role ? c.role + (c.roleNote ? '（' + c.roleNote + '）' : '') : tbd()]));
        tr.appendChild(el('td', null, [c.weapon ? c.weapon + (c.attr ? ' / ' + attrName(c.attr) : '') : tbd()]));
        tr.appendChild(el('td', null, [c.join]));
        tr.appendChild(el('td', null, [c.limits.length ? c.limits.map(function (l) { return l.name + '（Lv' + l.lv + '）'; }).join('、') : tbd('待采')]));
        var rec = (c.recVisions || []).map(function (s) { return VISION[s] ? VISION[s].name : null; }).filter(Boolean);
        tr.appendChild(el('td', null, [rec.length ? rec.join('、') : tbd('待采')]));
        tb.appendChild(tr);
        return { el: tr, sort: { name: c.name, role: c.role || '', join: c.joinChapter || 99, weapon: c.weapon || '' } };
      });
      A.sortableTable(table, rows);
    }
    var notes = byId('char-notes');
    if (notes) (D.characterNotes || []).forEach(function (n) { notes.appendChild(el('li', null, [ico('i-info', 'ico ico--sm tips__mark'), el('span', null, [n])])); });
  });
  function attrName(k) { return ({ fire: '火', ice: '冰', thunder: '雷', water: '水', wind: '风', earth: '土', light: '光', dark: '暗' })[k] || k; }

  /* =====================================================================
     9. BOSS 与怪物
     ===================================================================== */
  A.addBoot(function initBosses() {
    var host = byId('boss-cats');
    if (!host) return;
    var q = byId('b-q'), cat = byId('b-cat'), varies = byId('b-varies'), clear = byId('b-clear'), empty = byId('b-empty');
    var catSel = cat;
    if (catSel) (D.bossCats || []).forEach(function (c) {
      var n = BOSSES.filter(function (b) { return b.cat === c.id; }).length + (c.id === 'urn' ? (D.urns || []).length : 0);
      catSel.appendChild(el('option', { value: c.id }, [c.label + '（' + n + '）']));
    });
    var sections = [];
    var allRows = [];
    (D.bossCats || []).forEach(function (cg) {
      var sec = el('section', { class: 'section boss-cat', id: 'cat-' + cg.id, 'aria-labelledby': 'cat-' + cg.id + '-title' });
      sec.appendChild(sectionHead('cat-' + cg.id + '-title', cg.label, cg.desc));
      var groupsNotes = [];
      var tables = [];
      if (cg.id === 'urn') {
        var ut = el('table', { class: 'table table--mini' });
        ut.appendChild(el('caption', { class: 'sr-only' }, ['瓮']));
        ut.appendChild(el('thead', null, [el('tr', null, [el('th', { scope: 'col' }, ['名称']), el('th', { scope: 'col' }, ['等级']), el('th', { scope: 'col' }, ['弱点']), el('th', { scope: 'col' }, ['破防槽'])])]));
        var ub = el('tbody');
        (D.urns || []).forEach(function (u) {
          var tr = el('tr', { id: 'b-' + u.id, 'data-boss': u.id });
          tr.appendChild(el('td', null, [u.name]));
          tr.appendChild(el('td', { class: 'tn' }, ['Lv' + u.lv]));
          tr.appendChild(el('td', null, [el('span', { class: 'tag tag--none' }, ['无弱点'])]));
          tr.appendChild(el('td', { class: 'tn' }, ['9,999']));
          ub.appendChild(tr);
          allRows.push({ el: tr, data: { name: u.name, varies: false } });
        });
        ut.appendChild(ub);
        var uw = A.tableWrap(ut, true);
        sec.appendChild(uw.wrap);
        sec.appendChild(uw.hint);
      } else {
        var list0 = BOSSES.filter(function (b) { return b.cat === cg.id; });
        var chunks = [];
        if (cg.id === 'story') {
          CHAPTERS.forEach(function (c) {
            var l = list0.filter(function (b) { return b.chapter === c.n; });
            if (l.length) chunks.push({ title: chapterTitle(c), href: c.page, list: l, notes: ((D.bossGroups || []).filter(function (g) { return g.cat === 'story' && g.chapter === c.n; })[0] || {}).notes || [] });
          });
        } else {
          var notes = ((D.bossGroups || []).filter(function (g) { return g.cat === cg.id; })[0] || {}).notes || [];
          chunks.push({ title: null, list: list0, notes: notes });
        }
        chunks.forEach(function (ch) {
          if (ch.title) sec.appendChild(el('h3', { class: 'sub-h' }, [el('a', { href: ch.href }, [ch.title]), el('span', { class: 'sub-h__n' }, [ch.list.length + ' 场'])]));
          var opts = { rowId: true, hp: true, reward: true, placeInline: cg.id !== 'story', caption: (ch.title || cg.label) + '首领弱点表',
            nameHref: cg.id === 'story' ? (function (b) { return CHAPTER[b.chapter].page + '#b-' + b.id; }) : null, showCat: false };
          if (cg.id === 'twelve') { opts.trial = true; }
          var t = weakTable(ch.list, opts);
          var w = A.tableWrap(t.table, true);
          sec.appendChild(w.wrap);
          sec.appendChild(w.hint);
          if (ch.notes.length) sec.appendChild(el('ul', { class: 'table-notes' }, ch.notes.map(function (n) { return el('li', null, [n]); })));
          t.rows.forEach(function (r) { allRows.push(r); });
          if (cg.id === 'endgame') {
            sec.appendChild(el('div', { class: 'boss-shot' }, [A.shotEl({
              key: 'boss-gilgamesh', type: '首领截图位', size: '16:9 · 800×450',
              label: '吉尔伽美什登场过场截图位，比例 16:9，尺寸 800×450', alt: '过场：大厅里的吉尔伽美什「驾到！」，队伍与幻兵列阵',
              cap: '吉尔伽美什「驾到！」：初战（Lv11）打不赢，会偷走源氏护手离开'
            })]));
          }
        });
      }
      host.appendChild(sec);
      sections.push(sec);
    });
    function isFiltered() { return !!((q && q.value.trim()) || (catSel && catSel.value) || (varies && varies.checked)); }
    function apply() {
      var needle = (q ? q.value : '').trim().toLowerCase();
      var visibleTotal = 0;
      sections.forEach(function (sec) {
        var id = sec.id.replace('cat-', '');
        var catOff = !!(catSel && catSel.value && catSel.value !== id);
        var any = false;
        $$('#' + sec.id + ' tr[data-boss]').forEach(function (tr) {
          var b = BOSS[tr.getAttribute('data-boss')];
          var text = b ? (b.name + ' ' + bossAlias(b) + ' ' + (b.place || '') + ' ' + (b.reward || '')).toLowerCase() : tr.textContent.toLowerCase();
          var ok = !catOff && (!needle || text.indexOf(needle) >= 0) && (!varies || !varies.checked || (b && (b.weakVaries || b.otherVaries)));
          tr.hidden = !ok;
          if (ok) { any = true; visibleTotal++; }
        });
        sec.hidden = !any;
      });
      A.syncFilterUI({ rows: allRows, countSel: '[data-b-count]', empty: empty, collection: host, clearBtn: clear, isFiltered: isFiltered });
      A.setText('[data-b-total]', String(allRows.length));
    }
    function reset() { if (q) q.value = ''; if (catSel) catSel.value = ''; if (varies) varies.checked = false; apply(); }
    if (q) q.addEventListener('input', apply);
    if (catSel) catSel.addEventListener('change', apply);
    if (varies) varies.addEventListener('change', apply);
    if (clear) clear.addEventListener('click', reset);
    $$('[data-clear="bosses"]').forEach(function (b) { b.addEventListener('click', reset); });
    apply();
    /* 读法 */
    var mt = byId('mult-table');
    if (mt) mt.appendChild(multipliersTable());
    /* 页内导航 */
    initSpy($('[data-spy]'));
  });

  /* =====================================================================
     10. 装备与能力
     ===================================================================== */
  A.addBoot(function initItems() {
    var tabsEl = $('[role="tablist"][data-tabs="items"]');
    if (!tabsEl) return;
    A.initTabs(tabsEl);
    var KIND = { weapon: '武器', armor: '防具', accessory: '饰品', item: '道具', material: '素材', key: '重要物品' };
    /* 装备与道具 */
    var gt = byId('gear-table');
    if (gt) {
      var tb = gt.tBodies[0];
      var rows = (D.items || []).map(function (it) {
        var tr = el('tr');
        tr.appendChild(el('td', null, [it.name]));
        tr.appendChild(el('td', null, [it.kind ? KIND[it.kind] : tbd('种类待核')]));
        tr.appendChild(el('td', null, [it.type || tbd(it.typeNote || '待采')]));
        tr.appendChild(el('td', null, [it.src]));
        tr.appendChild(el('td', null, [it.eff || tbd()]));
        tr.appendChild(el('td', { class: 'tn' }, [it.atk != null ? String(it.atk) : tbd()]));
        tr.appendChild(el('td', { class: 'tn' }, [it.def != null ? String(it.def) : tbd()]));
        tb.appendChild(tr);
        return { el: tr, sort: { name: it.name, kind: it.kind || '~', type: it.type || '~' }, data: it };
      });
      var q = byId('g-q'), clear = byId('g-clear'), empty = byId('g-empty');
      function isFiltered() { return !!(q && q.value.trim()); }
      function apply() {
        var needle = (q ? q.value : '').trim().toLowerCase();
        rows.forEach(function (r) {
          var it = r.data;
          r.el.hidden = !!needle && [it.name, it.kind && KIND[it.kind], it.type, it.src, it.eff, it.typeNote].filter(Boolean).join(' ').toLowerCase().indexOf(needle) < 0;
        });
        A.syncFilterUI({ rows: rows, countSel: '[data-g-count]', empty: empty, collection: gt.parentElement, clearBtn: clear, isFiltered: isFiltered });
      }
      if (q) q.addEventListener('input', apply);
      if (clear) clear.addEventListener('click', function () { q.value = ''; apply(); });
      $$('[data-clear="gear"]').forEach(function (b) { b.addEventListener('click', function () { q.value = ''; apply(); }); });
      A.sortableTable(gt, rows);
      apply();
      var types = byId('gear-types');
      if (types) (D.gearTypes || {}).weapon.concat((D.gearTypes || {}).armor).forEach(function (t) { types.appendChild(el('li', null, [el('span', { class: 'tag' }, [t])])); });
    }
    /* 素材 */
    var mt = byId('material-table');
    if (mt) {
      var mb = mt.tBodies[0];
      (D.materials || []).forEach(function (m) {
        var tr = el('tr');
        tr.appendChild(el('td', null, [m.name]));
        tr.appendChild(el('td', null, [[m.en, m.ja].filter(Boolean).join(' / ') || tbd('别名待补')]));
        tr.appendChild(el('td', null, [m.use.indexOf('待采') === 0 ? tbd(m.use) : m.use]));
        tr.appendChild(el('td', { class: 'tn' }, [m.total != null ? String(m.total) : tbd()]));
        tr.appendChild(el('td', null, [m.src]));
        mb.appendChild(tr);
      });
    }
    /* 能力：手写示例 + 幻兽代表招式 */
    var at = byId('ability-table');
    if (at) {
      var ab = at.tBodies[0];
      var list = (D.abilities || []).map(function (a) { return { name: a.name, kind: a.kind, owner: a.owner, lv: a.lv, elem: a.elem, desc: a.desc, chapter: a.chapter }; });
      ESPERS.forEach(function (e) { list.push({ name: e.move.name || e.movesText, kind: 'summon', owner: '幻兽 ' + e.name, lv: null, elem: e.attr, desc: e.move.desc, chapter: e.since, slug: e.slug }); });
      var arows = list.map(function (a) {
        var tr = el('tr');
        var n = el('td', null, [a.name]);
        if (a.slug) n.appendChild(el('a', { class: 'lnk lnk--sm', href: 'espers.html#e-' + a.slug }, ['幻兽页']));
        tr.appendChild(n);
        tr.appendChild(el('td', null, [el('span', { class: 'tag ' + (a.kind === 'summon' ? 'tag-cyan' : '') }, [(D.abilityKinds || {})[a.kind] || a.kind])]));
        tr.appendChild(el('td', null, [a.owner]));
        tr.appendChild(el('td', { class: 'tn' }, [a.lv || '—']));
        tr.appendChild(el('td', null, [a.elem ? attrChip('weak', a.elem) : '—']));
        tr.appendChild(el('td', null, [a.desc || tbd('效果待采')]));
        ab.appendChild(tr);
        return { el: tr, sort: { name: a.name, kind: a.kind, owner: a.owner } };
      });
      var aq = byId('a-q'), akind = byId('a-kind'), aclear = byId('a-clear'), aempty = byId('a-empty');
      if (akind) ['limit', 'resonance', 'passive', 'active', 'magic', 'summon'].forEach(function (k) { akind.appendChild(el('option', { value: k }, [(D.abilityKinds || {})[k]])); });
      function aFiltered() { return !!((aq && aq.value.trim()) || (akind && akind.value)); }
      function aApply() {
        var needle = (aq ? aq.value : '').trim().toLowerCase();
        arows.forEach(function (r, i) {
          var a = list[i];
          var ok = (!akind || !akind.value || a.kind === akind.value) && (!needle || [a.name, a.owner, a.desc].filter(Boolean).join(' ').toLowerCase().indexOf(needle) >= 0);
          r.el.hidden = !ok;
        });
        A.syncFilterUI({ rows: arows, countSel: '[data-a-count]', empty: aempty, collection: at.parentElement, clearBtn: aclear, isFiltered: aFiltered });
      }
      function aReset() { if (aq) aq.value = ''; if (akind) akind.value = ''; aApply(); }
      if (aq) aq.addEventListener('input', aApply);
      if (akind) akind.addEventListener('change', aApply);
      if (aclear) aclear.addEventListener('click', aReset);
      $$('[data-clear="ability"]').forEach(function (b) { b.addEventListener('click', aReset); });
      A.sortableTable(at, arows);
      aApply();
    }
  });

  /* =====================================================================
     11. 收集清单
     ===================================================================== */
  A.addBoot(function initChecklist() {
    var tablist = $('[role="tablist"][aria-label="收集类别"]');
    var slateGrid = byId('slate-groups');
    if (!tablist || !slateGrid) return;
    buildCkOnce();
    var inputs = {};
    var onlyOpen = {};
    function makeCk(item, bodyNodes) {
      var input = el('input', { type: 'checkbox', class: 'vh', id: 'ck-' + item.key, 'data-key': item.key });
      var box = el('span', { class: 'ck__box', 'aria-hidden': 'true' }, [ico('i-check', 'ico ico--sm')]);
      var label = el('label', { class: 'ck', 'data-key': item.key }, [input, box, el('span', { class: 'ck__body' }, bodyNodes)]);
      inputs[item.key] = A.wireCheck(label, input, item.key, function () { refresh(true); });
      return label;
    }

    /* 石板碎片：按 章 → 地区 → 地点（个数）分组 */
    var places = (D.slate || {}).places || [];
    var byCh = {};
    places.forEach(function (p) { (byCh[p.chapter] = byCh[p.chapter] || []).push(p); });
    /* 默认展开第一个没收集完的章 */
    var openCh = Number(firstOpenChapter());
    function firstOpenChapter() {
      var map = A.readCollection();
      for (var i = 0; i < CHAPTERS.length; i++) {
        var n = CHAPTERS[i].n;
        var items = A.CK.groups.slate.filter(function (it) { return it.place.chapter === n; });
        if (items.some(function (it) { return map[it.key] !== true; })) return n;
      }
      return 1;
    }
    Object.keys(byCh).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n) {
      var ch = CHAPTER[n];
      var det = el('details', { class: 'slate-ch', 'data-ch': String(n) });
      if (n === openCh) det.open = true;
      det.appendChild(el('summary', { class: 'slate-ch__sum' }, [
        el('b', { class: 'num', 'aria-hidden': 'true' }, [pad2(n)]),
        el('span', { class: 'slate-ch__t' }, [ch.title]),
        el('span', { class: 'slate-ch__n', 'data-slate-ch': String(n) }, ['0 / ' + (SLATE_SUB[n] || 0)]),
        el('span', { class: 'bar slate-ch__bar', role: 'progressbar', 'aria-label': '第 ' + n + ' 章石板碎片进度', 'aria-valuemin': '0', 'aria-valuemax': String(SLATE_SUB[n] || 0), 'aria-valuenow': '0', 'data-slate-chb': String(n) }, [el('span', { class: 'bar__fill' })]),
        ico('i-chevron', 'ico slate-ch__chev')
      ]));
      var body = el('div', { class: 'slate-ch__body' });
      var byRegion = {};
      byCh[n].forEach(function (p) { (byRegion[p.region] = byRegion[p.region] || []).push(p); });
      Object.keys(byRegion).forEach(function (r) {
        if (r !== '水晶塔') body.appendChild(el('p', { class: 'slate-region' }, [r]));
        byRegion[r].forEach(function (p) {
          var row = el('div', { class: 'slate-place', role: 'group', 'aria-label': r + ' ' + p.place + '，' + p.count + ' 个' });
          row.appendChild(el('span', { class: 'slate-place__name' }, [p.place]));
          var cells = el('span', { class: 'slate-place__cells' });
          for (var i = 1; i <= p.count; i++) {
            var key = p.key + '-' + i;
            var input = el('input', { type: 'checkbox', class: 'vh', id: 'slate-' + key, 'data-key': key });
            var label = el('label', { class: 'cell', 'data-key': key, title: r + ' ' + p.place + ' 第 ' + i + ' 个' }, [
              input,
              el('span', { class: 'cell__box', 'aria-hidden': 'true' }),
              el('span', { class: 'cell__n', 'aria-hidden': 'true' }, [String(i)]),
              el('span', { class: 'sr-only' }, [r + ' ' + p.place + ' 第 ' + i + ' 个石板碎片']),
              ico('i-check', 'ico ico--sm')
            ]);
            inputs[key] = A.wireCheck(label, input, key, function () { refresh(true); });
            cells.appendChild(label);
          }
          row.appendChild(cells);
          row.appendChild(el('span', { class: 'slate-place__n', 'data-slate-place': p.key }, ['0/' + p.count]));
          body.appendChild(row);
        });
      });
      det.appendChild(body);
      slateGrid.appendChild(det);
    });
    /* 里程碑 */
    var miles = byId('slate-miles');
    if (miles) (D.slateMilestones || []).forEach(function (m) {
      miles.appendChild(el('div', { class: 'mile', 'data-mile': String(m.n) }, [
        el('b', { class: 'mile__n' }, [String(m.n)]),
        el('span', { class: 'mile__t' }, [m.t]),
        el('span', { class: 'mile__d' }, [m.d])
      ]));
    });
    var chests = byId('slate-chests');
    if (chests) (D.slateChests || []).forEach(function (c) {
      chests.appendChild(el('li', null, [el('b', { class: 'tn' }, [String(c.n) + ' 个']), el('span', null, [c.item]), el('small', null, [c.note])]));
    });
    var slateNotes = byId('slate-notes');
    if (slateNotes) (D.slateNotes || []).forEach(function (n) { slateNotes.appendChild(el('li', null, [n])); });

    /* 幻兵 26：按获取方式分组 */
    var visionWrap = byId('vision-check');
    ['sanctum', 'story', 'side', 'battle'].forEach(function (g) {
      var list = A.CK.groups.vision.filter(function (it) { return it.vision.method === g; });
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
            el('span', null, [A.chapterLabel(v) + ' · ' + visionWhere(v)]),
            v.prereq ? el('span', null, [v.prereq]) : null
          ])
        ]));
      });
      sec.appendChild(wrap);
      if (visionWrap) visionWrap.appendChild(sec);
    });

    /* 幻兽 9 */
    var esperList = byId('esper-check');
    A.CK.groups.esper.forEach(function (it) {
      var e = it.esper;
      var li = el('li', { class: 'esper', id: 'esper-' + e.slug });
      li.appendChild(makeCk(it, [
        el('span', { class: 'ck__name' }, [e.name, el('small', null, [' ' + [e.en, e.ja].filter(Boolean).join(' / ')])]),
        el('span', { class: 'ck__meta' }, [
          el('span', { class: 'tag ' + (e.attr ? 'tag-cyan' : '') }, [e.attr ? attrName(e.attr) : '属性待采']),
          el('span', null, ['第 ' + e.since + ' 章起 · ' + (e.short || e.how)]),
          e.battle && e.battle.lv != null ? el('span', null, ['Lv' + e.battle.lv + ' · HP ' + fmt(e.battle.hp)]) : null,
          el('a', { href: 'espers.html#e-' + e.slug }, ['详情'])
        ])
      ]));
      if (esperList) esperList.appendChild(li);
    });

    /* 魔石来源 */
    var magHost = byId('magicite-list');
    if (magHost) (D.magicite || []).forEach(function (g) {
      var ch = g.chapter ? CHAPTERS[g.chapter - 1] : null;
      var sec = el('section', { class: 'mag-ch' });
      sec.appendChild(el('h3', { class: 'mag-ch__h' }, [ch ? el('a', { href: ch.page }, [chapterTitle(ch)]) : g.chapterText]));
      sec.appendChild(el('ul', { class: 'mag-list' }, g.items.map(function (it) {
        return el('li', { class: 'mag-item' }, [el('span', { class: 'tag ' + (it.label === '击倒报酬' ? 'tag-gold' : it.label === 'BOSS' ? 'tag-cyan' : '') }, [it.label]), el('span', null, [it.text])]);
      })));
      magHost.appendChild(sec);
    });
    var magRules = byId('magicite-rules');
    if (magRules) (D.magiciteRules || []).forEach(function (r) {
      magRules.appendChild(el('li', { class: r.warn ? 'is-warn' : null }, [el('b', null, [r.t]), el('span', null, [r.d])]));
    });
    var ada = byId('adamantite');
    if (ada) (D.adamantite || []).forEach(function (n) { ada.appendChild(el('li', null, [n])); });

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
    A.initTabs(tablist);

    /* 汇总刷新 */
    var statusTimer = null;
    function refresh(saved) {
      var map = A.readCollection();
      var c = { slate: A.countGroup(map, 'slate'), vision: A.countGroup(map, 'vision'), esper: A.countGroup(map, 'esper') };
      var done = c.slate + c.vision + c.esper;
      var pct = A.setBar($('[data-sum-bar]'), done, A.CK.total);
      A.setText('[data-sum-pct]', String(pct));
      A.setText('[data-sum-done]', String(done));
      A.setText('[data-sum-total]', String(A.CK.total));
      ['slate', 'vision', 'esper'].forEach(function (g) {
        var n = A.CK.groups[g].length;
        var p = A.setBar($('[data-ckb="' + g + '"]'), c[g], n);
        A.setText('[data-sum-' + g + ']', c[g] + ' / ' + n);
        A.setText('[data-ck="' + g + '"]', String(c[g]));
        A.setText('[data-ckp="' + g + '"]', String(p));
        A.setText('[data-tabn="' + g + '"]', c[g] + '/' + n);
      });
      /* 石板：按章 / 按地点 */
      var perCh = {}, perPlace = {};
      A.CK.groups.slate.forEach(function (it) { if (map[it.key] === true) { perCh[it.place.chapter] = (perCh[it.place.chapter] || 0) + 1; perPlace[it.place.key] = (perPlace[it.place.key] || 0) + 1; } });
      Object.keys(byCh).forEach(function (n) {
        n = Number(n);
        var sub = SLATE_SUB[n] || 0;
        A.setText('[data-slate-ch="' + n + '"]', (perCh[n] || 0) + ' / ' + sub);
        A.setBar($('[data-slate-chb="' + n + '"]'), perCh[n] || 0, sub);
        byCh[n].forEach(function (p) { A.setText('[data-slate-place="' + p.key + '"]', (perPlace[p.key] || 0) + '/' + p.count); });
      });
      $$('[data-mile]').forEach(function (m) { m.classList.toggle('is-done', c.slate >= Number(m.getAttribute('data-mile'))); });
      A.CK.groups.vision.forEach(function (it) {
        var g = it.vision.method;
        var total = A.CK.groups.vision.filter(function (x) { return x.vision.method === g; }).length;
        var got = A.CK.groups.vision.filter(function (x) { return x.vision.method === g && map[x.key] === true; }).length;
        A.setText('[data-ckg="' + g + '"]', got + ' / ' + total);
      });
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
    var resetBtn = byId('ck-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!window.confirm('确定要清空这台设备上保存的全部收集进度吗？此操作不可撤销。')) return;
        A.store.remove(A.KEYS.ck);
        var map = A.readCollection();
        Object.keys(inputs).forEach(function (k) { inputs[k].set(map[k] === true); });
        refresh();
      });
    }

    /* 初始化勾选状态 */
    var map0 = A.readCollection();
    Object.keys(inputs).forEach(function (k) { inputs[k].set(map0[k] === true); });
    refresh();
  });

  /* =====================================================================
     12. 资料库
     ===================================================================== */
  A.addBoot(function initLibrary() {
    var host = byId('lib-sources');
    if (!host) return;
    (D.sourceGroups || []).forEach(function (g) {
      var list = (D.sources || []).filter(function (s) { return s.group === g.id; });
      if (!list.length) return;
      var sec = el('section', { class: 'src-group', id: 'src-' + g.id, 'aria-labelledby': 'src-' + g.id + '-t' });
      sec.appendChild(el('h3', { class: 'src-group__h', id: 'src-' + g.id + '-t' }, [g.label, el('span', { class: 'src-group__n' }, [list.length + ' 个'])]));
      sec.appendChild(el('p', { class: 'src-group__d' }, [g.desc]));
      var kinds = [];
      list.forEach(function (s) { if (s.kind && kinds.indexOf(s.kind) < 0) kinds.push(s.kind); });
      function renderList(items) {
        return el('ul', { class: 'src-list src-list--lib' }, items.map(function (s) {
          var li = el('li');
          li.appendChild(el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', id: 'src-' + s.id }, [
            s.label, ico('i-external', 'ico ico--sm'), el('span', { class: 'sr-only' }, ['（新窗口打开）'])
          ]));
          if (s.note) li.appendChild(el('p', { class: 'src-note' }, [s.note]));
          return li;
        }));
      }
      if (g.id === 'zh') {
        [['wiki', '攻略 wiki 与资料库'], ['media', '国内媒体攻略'], ['news', '新闻与评测']].forEach(function (k) {
          var items = list.filter(function (s) { return s.kind === k[0]; });
          if (!items.length) return;
          sec.appendChild(el('h4', { class: 'src-kind' }, [k[1]]));
          sec.appendChild(renderList(items));
        });
      } else sec.appendChild(renderList(list));
      host.appendChild(sec);
    });
    /* 引用规则 */
    var cite = byId('cite-table');
    if (cite) {
      var tb = cite.tBodies[0];
      (D.citeRules || []).forEach(function (r) {
        tb.appendChild(el('tr', null, [el('td', null, [r.src]), el('td', null, [el('span', { class: 'tag ' + (/只做事实参考/.test(r.how) ? 'tag-gold' : 'tag-cyan') }, [r.how])]), el('td', null, [r.note])]));
      });
    }
    /* 术语四语对照：可搜索 */
    var gt = byId('glossary-table');
    if (gt && D.glossary) {
      var gtb = gt.tBodies[0];
      var rows = D.glossary.map(function (g) {
        var tr = el('tr');
        tr.appendChild(el('td', null, [g.zh]));
        tr.appendChild(el('td', null, [g.tw || tbd('待核')]));
        tr.appendChild(el('td', null, [g.en || tbd('待核')]));
        tr.appendChild(el('td', null, [g.ja || tbd('—')]));
        tr.appendChild(el('td', null, [g.alias && g.alias !== '—' ? '其他译法：' + g.alias : null, g.note ? el('small', null, [g.note]) : null]));
        gtb.appendChild(tr);
        return { el: tr, data: g };
      });
      var gq = byId('gl-q'), gc = byId('gl-cat'), gclear = byId('gl-clear'), gempty = byId('gl-empty');
      var cats = [];
      D.glossary.forEach(function (g) { if (cats.indexOf(g.cat) < 0) cats.push(g.cat); });
      if (gc) cats.forEach(function (c) { gc.appendChild(el('option', { value: c }, [c])); });
      function filtered() { return !!((gq && gq.value.trim()) || (gc && gc.value)); }
      function apply() {
        var needle = (gq ? gq.value : '').trim().toLowerCase();
        rows.forEach(function (r) {
          var g = r.data;
          var ok = (!gc || !gc.value || g.cat === gc.value) && (!needle || [g.zh, g.tw, g.en, g.ja, g.alias, g.note].filter(Boolean).join(' ').toLowerCase().indexOf(needle) >= 0);
          r.el.hidden = !ok;
        });
        A.syncFilterUI({ rows: rows, countSel: '[data-gl-count]', empty: gempty, collection: gt.parentElement, clearBtn: gclear, isFiltered: filtered });
      }
      function reset() { if (gq) gq.value = ''; if (gc) gc.value = ''; apply(); }
      if (gq) gq.addEventListener('input', apply);
      if (gc) gc.addEventListener('change', apply);
      if (gclear) gclear.addEventListener('click', reset);
      $$('[data-clear="glossary"]').forEach(function (b) { b.addEventListener('click', reset); });
      apply();
    }
    /* 章节标题对照 */
    var ct = byId('chapter-names');
    if (ct) {
      var ctb = ct.tBodies[0];
      (D.chapterNames || []).forEach(function (c) {
        var tr = el('tr');
        tr.appendChild(el('td', { class: 'tn' }, [pad2(c.n)]));
        tr.appendChild(el('td', null, [el('a', { href: CHAPTERS[c.n - 1].page }, [c.zh])]));
        tr.appendChild(el('td', null, [c.tw || tbd('待核')]));
        tr.appendChild(el('td', null, [c.en || tbd('待核')]));
        tr.appendChild(el('td', null, [c.ja]));
        ctb.appendChild(tr);
      });
    }
    /* 游戏基本信息 */
    var gi = byId('game-info');
    if (gi) (D.gameInfo || []).forEach(function (f) {
      gi.appendChild(el('div', null, [el('dt', null, [f.k]), el('dd', null, [f.v, f.sub ? el('small', null, [f.sub]) : null])]));
    });
    /* 更新记录 */
    var cl = byId('changelog-list');
    if (cl) (D.changelog || []).forEach(function (c) {
      cl.appendChild(el('li', { class: 'log-item' }, [
        el('p', { class: 'log-item__h' }, [el('b', { class: 'num' }, [c.date.replace(/-/g, '.')]), el('span', null, [c.title])]),
        el('ul', null, c.items.map(function (it) { return el('li', null, [it]); }))
      ]));
    });
    /* 待采集 */
    var pl = byId('pending-list');
    if (pl) (D.pending || []).forEach(function (p) {
      var label = { done: '已入库', part: '部分', todo: '待采集' }[p.s] || p.s;
      pl.appendChild(el('li', { class: 'pending-row is-' + p.s }, [el('span', { class: 'tag ' + (p.s === 'done' ? 'tag-cyan' : p.s === 'part' ? 'tag-gold' : 'tag-planned') }, [label]), el('b', null, [p.t]), el('span', null, [p.d])]));
    });
    /* 图片来源：按来源页分组列出清单里的图 */
    var libImg = byId('lib-images');
    if (libImg) {
      var groups = {};
      Object.keys(D.images || {}).forEach(function (k) {
        var im = D.images[k];
        var g = im.credit ? (im.source || '官方公开素材') : '自己截的图';
        (groups[g] = groups[g] || []).push({ key: k, im: im });
      });
      var order = Object.keys(D.imageSources || {}).concat(Object.keys(groups).filter(function (g) { return !(D.imageSources || {})[g]; }));
      order.forEach(function (g) {
        var list = groups[g] || [];
        var url = (D.imageSources || {})[g];
        var sec = el('section', { class: 'src-group' });
        var h = el('h3', { class: 'src-group__h' }, [g, el('span', { class: 'src-group__n' }, [list.length ? list.length + ' 张' : '暂无'])]);
        if (url) h.appendChild(el('a', { class: 'src-group__link', href: url, target: '_blank', rel: 'noopener noreferrer' }, ['来源页', ico('i-external', 'ico ico--sm'), el('span', { class: 'sr-only' }, ['（新窗口打开）'])]));
        sec.appendChild(h);
        sec.appendChild(el('p', { class: 'src-group__d' }, [g === '自己截的图' ? '主人自己截的图放在 images/own/，文件名用图位 key（见 docs/image-slots.md）。' : 'Square Enix 官方公开宣传素材，仅用于个人本地攻略站；页面上每张都标注 ' + (list[0] ? list[0].im.credit : '© SQUARE ENIX') + '。']));
        /* 同一张原图用在几个图位时合并成一行 */
        if (list.length) {
          var byOrig = {};
          list.forEach(function (it) { (byOrig[it.im.orig] = byOrig[it.im.orig] || []).push(it.key); });
          sec.appendChild(el('ul', { class: 'src-list src-list--lib' }, Object.keys(byOrig).map(function (orig) {
            var first = list.filter(function (it) { return it.im.orig === orig; })[0].im;
            var li = el('li', null, [el('span', { class: 'src-file' }, [orig.replace(/^images\/official\//, '')]), el('span', { class: 'src-key' }, ['图位 ' + byOrig[orig].join('、')])]);
            if (first.alt) li.appendChild(el('p', { class: 'src-note' }, [first.alt]));
            return li;
          })));
        }
        libImg.appendChild(sec);
      });
    }
    initSpy($('[data-spy]'));
  });

  /* =====================================================================
     13. 全局搜索索引
     ===================================================================== */
  A.addIndexBuilder(function (add) {
    (D.goalLists || []).forEach(function (g) {
      var ch = CHAPTER[g.n];
      g.steps.forEach(function (s, i) {
        var info = (D.stepsMeta || {})[g.n + '|' + bareGoal(s.goal)] || {};
        add('目标', bareGoal(s.goal), ['第 ' + g.n + ' 章', '目标 ' + pad2(i + 1), ch.title, g.n === 1 ? '第 1 章 · 目标 ' + pad2(i + 1) : null], ch.page + '#step-' + pad2(i + 1),
          '第 ' + g.n + ' 章' + (info.place ? ' · ' + info.place : '') + (s.part ? ' · ' + s.part : ''));
      });
    });
    BOSSES.forEach(function (b) {
      var cat = b.cat === 'story' ? '第 ' + b.chapter + ' 章' : ((BOSS_CAT[b.cat] || {}).label || '');
      var alias = [].concat(b.alias || [], [b.base, 'BOSS', 'boss'], b.cat === 'story' ? [cat] : []);
      if (b.prefix) alias.push(b.prefix.en, b.prefix.ja);
      var wt = b.noData ? '' : b.weakVaries === 'all' ? '弱点随形态变化' : b.noWeak ? '无弱点' : (b.weak || []).length ? '弱点' + (b.weak || []).map(function (k) { return ATTR_NAME[k]; }).join('、') : '';
      var sum = isSpoiler(b) ? cat + '（剧透）' : [cat, b.place || '', b.lv ? 'Lv' + b.lv : '', wt].filter(Boolean).join(' · ');
      add('首领', b.name, alias, bossHref(b), sum);
    });
    (D.visions || []).forEach(function (v) {
      add('幻兵', v.name, [v.en, v.ja, v.role, '幻兵', v.resonance && v.resonance.name].concat(v.method === 'side' ? ['支线「' + v.quest + '」', v.place] : []), 'visions.html#v-' + v.slug,
        [[v.en, v.ja].filter(Boolean).join(' / '), v.role, A.chapterLabel(v)].filter(Boolean).join(' · '));
    });
    ESPERS.forEach(function (e) {
      add('幻兽', e.name, [e.en, e.ja, '幻兽', 'Esper', e.attr ? attrName(e.attr) : null], 'espers.html#e-' + e.slug, '第 ' + e.since + ' 章起 · ' + (e.short || ''));
    });
    (D.characters || []).forEach(function (c) {
      add('角色', c.name, [c.en, c.ja, c.role, '角色'].filter(Boolean), 'characters.html#c-' + c.slug, c.spoiler ? '角色页（剧透折叠）' : [c.role, c.join].filter(Boolean).join(' · '));
    });
    (D.searchTerms || []).forEach(function (t) { add('术语', t.t, t.alias, t.href, t.sum); });
  });

  /* 所有页面模块都已登记，开始启动 */
  A.run();
})();
