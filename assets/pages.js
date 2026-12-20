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
  /* ---- 幻兵（research/09 总表 + 手写 visionsMeta）、职能（§一 / §四）、英雄推荐与极限技（§五 / 10） ---- */
  var VMETA = {};
  (D.visionsMeta || []).forEach(function (m) { VMETA[m.name] = m; });
  /* 获取列的文字形如「第 1 章米特拉镇」「格兰珀特（第 1 章）」「格兰谢尔特（第 1 章，需飞空艇）」「漩涡洞窟 Lv45（第 5 章起）」 */
  function acquireInfo(v) {
    var raw = (v.acquire && v.acquire.detail) || '';
    var pm = /（([^）]*)）/.exec(raw);
    var note = pm ? pm[1] : null;
    var cm = /第 (\d) 章(起)?/.exec(raw);
    var place = raw.replace(/（[^）]*）/g, '').replace(/第 \d 章(起)?/g, '').replace(/[，,]\s*需飞空艇/, '').trim();
    if (note && /需飞空艇/.test(note)) note = '需飞空艇';
    return { chapter: cm ? Number(cm[1]) : null, chapterLabel: cm && cm[2] ? '第 ' + cm[1] + ' 章起' : null, place: place, chapterNote: note };
  }
  var VISIONS = (D.visions09 || []).map(function (v) {
    var m = VMETA[v.name] || {};
    var a = acquireInfo(v);
    return {
      name: v.name, origin: v.origin, role: v.role, attrs: v.attrs, attrsText: v.attrsText, attrNote: v.attrNote || null,
      resonance: { name: v.resonance.name, desc: v.resonance.desc }, awake: v.awake, masterAp: v.masterAp,
      slug: m.slug || v.name, glyph: m.glyph || v.name.charAt(0), en: m.en || null, ja: m.ja || null, aliasNote: m.aliasNote || null,
      prereq: m.prereq || null, note: m.note || null,
      method: v.acquire.kind, quest: v.acquire.quest || null, acquireDetail: v.acquire.detail,
      chapter: a.chapter, chapterLabel: a.chapterLabel, place: a.place, chapterNote: a.chapterNote
    };
  });
  var VISION = {}, VISION_BY_NAME = {};
  VISIONS.forEach(function (v) { VISION[v.slug] = v; VISION_BY_NAME[v.name] = v; });
  D.visions = VISIONS;

  var R09 = D.roles09 || {};
  var ROLE_REC = {}, ROLE_DIST = {}, ROLE_INDEX = {};
  (R09.recommend || []).forEach(function (r) { ROLE_REC[r.role] = r; });
  (R09.dist || []).forEach(function (d) { ROLE_DIST[d.role] = d; });
  var ROLES = (D.roles || []).map(function (name, i) {
    var st = (D.roleStyle || {})[name] || {};
    var d = ROLE_DIST[name] || { count: 0, visions: [], heroes: [] };
    ROLE_INDEX[name] = i;
    return { name: name, def: (R09.defs || {})[name] || '', alias: (D.roleAlias || {})[name] || null, en: (D.roleEn || {})[name] || null,
      icon: st.icon, attr: st.attr, count: d.count, visions: d.visions, heroes: d.heroes, rec: ROLE_REC[name] || null };
  });
  function roleByName(name) { for (var i = 0; i < ROLES.length; i++) if (ROLES[i].name === name) return ROLES[i]; return null; }

  var LIMITS = {}, HERO_BUILD = {}, BEST_GEAR = {}, TWELVE_BY_GUARDIAN = {};
  (((D.limits || {}).list) || []).forEach(function (l) { LIMITS[l.hero] = l; });
  (((D.heroBuilds || {}).heroes) || []).forEach(function (h) { HERO_BUILD[h.hero] = h; });
  ((D.gear10 || {}).bestGear || []).forEach(function (g) { BEST_GEAR[g.hero] = g; });
  ((D.gear10 || {}).twelve || []).forEach(function (w) { TWELVE_BY_GUARDIAN[w.guardian] = w; });
  var CHAR = {};
  (D.characters || []).forEach(function (c) {
    var m = /^第 (\d) 章/.exec(c.join || '');
    c.joinChapter = m ? Number(m[1]) : null;
    c.build = HERO_BUILD[c.name] || null;
    c.limits = LIMITS[c.name] || null;
    c.best = BEST_GEAR[c.name] || null;
    c.roleDef = roleByName(c.role);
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
        var slate = A.countGroup(map, 'slate'), vision = A.countGroup(map, 'vision'), esper = A.countGroup(map, 'esper'), ach = A.countGroup(map, 'ach');
        var done = slate + vision + esper + ach;
        var pct = A.setBar($('[data-cp-bar]'), done, A.CK.total);
        A.setText('[data-cp-total]', String(A.CK.total));
        A.setText('[data-cp-done]', String(done));
        A.setText('[data-cp-pct]', String(pct));
        A.setText('[data-cp-slate]', slate + ' / ' + A.CK.groups.slate.length);
        A.setText('[data-cp-vision]', vision + ' / ' + A.CK.groups.vision.length);
        A.setText('[data-cp-esper]', esper + ' / ' + A.CK.groups.esper.length);
        A.setText('[data-cp-ach]', ach + ' / ' + A.CK.groups.ach.length);
        A.setText('[data-cp-quest]', A.countGroup(map, 'quest') + ' / ' + A.CK.questTotal);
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
    ROLES.forEach(function (r) {
      var aliasNode = el('p', { class: 'role-card__alias' });
      aliasNode.appendChild(document.createTextNode('媒体译法：' + ([r.alias, r.en].filter(Boolean).join(' / ') || '—')));
      if (!r.en) aliasNode.appendChild(el('small', null, ['英文名待核']));
      var duty = el('p', { class: 'role-card__duty' }, ['游戏内定义：' + (r.def || '') + '。']);
      var eg = el('p', { class: 'role-card__eg' });
      eg.appendChild(el('b', null, ['英雄']));
      eg.appendChild(document.createTextNode(' ' + (r.heroes.length ? r.heroes.join('、') : '—')));
      eg.appendChild(el('small', null, ['幻兵 ' + r.count + ' 具' + (r.visions.length ? '：' + r.visions.join('、') : '（没有幻兵）')]));
      var rec = r.rec ? el('p', { class: 'role-card__rec' }, [el('span', { class: 'tag tag-gold' }, ['推荐']), el('b', null, [r.rec.pick]), el('span', null, ['：' + r.rec.reason])]) : null;
      roles.appendChild(el('article', { class: 'panel role-card' }, [
        el('div', { class: 'role-card__head' }, [
          el('span', { class: 'role-ico', style: '--role:var(--attr-' + r.attr + ')' }, [svg('aico', r.icon, '0 0 8 8')]),
          el('div', null, [el('h3', { class: 'role-card__name' }, [r.name]), aliasNode])
        ]),
        duty, eg, rec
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
     6. 幻兵图鉴（research/09）：26 具完整表、觉醒 1–3、大师能力 AP、
        职能定义与分布、初始属性分布、各职能推荐、每位英雄推荐、MR 与 AP 要点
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
    return [v.name, v.en, v.ja, v.origin, v.role, visionMethodLabel(v), v.place, v.quest, v.prereq, v.note, A.chapterLabel(v),
      v.resonance && v.resonance.name, v.resonance && v.resonance.desc, (v.awake || []).join(' '), v.attrsText]
      .filter(Boolean).join(' ').toLowerCase();
  }
  function originTag(v) {
    return el('span', { class: 'tag tag--origin', title: '原作' }, [v.origin]);
  }
  /* 共鸣描述里写明的属性（「单体雷属性物理」「全体风属性魔法」…）：单独标成「共鸣属性」，不计入初始属性 */
  function resoAttrOf(v) {
    var m = /([火冰雷水风土光暗])属性/.exec(v.resonance.desc);
    if (!m) return null;
    for (var k in ATTR_NAME) if (ATTR_NAME[k] === m[1]) return k;
    return null;
  }
  function rolePickTag(v) {
    var r = roleByName(v.role);
    return r && r.rec && r.rec.pick === v.name ? el('span', { class: 'tag tag-gold', title: r.rec.reason }, ['职能推荐']) : null;
  }
  function attrsCell(v) {
    var cell = el('span', { class: 'weak-cell' });
    if (!v.attrs || !v.attrs.length) { cell.appendChild(mute()); cell.appendChild(el('small', { class: 'attr-none' }, ['无初始属性'])); return cell; }
    v.attrs.forEach(function (k) { cell.appendChild(attrChip('weak', k)); });
    return cell;
  }
  /* 觉醒 1 / 2 / 3 与大师能力：卡片里是可展开的 details，觉醒表里是整行 */
  var AWAKE_STAGES = [
    { key: 0, label: '觉醒 1', cost: '魔石碎片' },
    { key: 1, label: '觉醒 2', cost: '魔石' },
    { key: 2, label: '觉醒 3', cost: '魔石结晶' }
  ];
  function awakeDetails(v) {
    var det = el('details', { class: 'fold fold--mini' });
    det.appendChild(el('summary', { class: 'fold__sum' }, ['觉醒 1–3 · 大师 AP ' + v.masterAp]));
    var body = el('div', { class: 'fold__body' }, []);
    AWAKE_STAGES.forEach(function (st) {
      body.appendChild(el('p', { class: 'awake-p' }, [
        el('b', null, [st.label]),
        el('small', null, [st.cost]),
        el('span', null, [(v.awake[st.key] || []).join('、')])
      ]));
    });
    body.appendChild(el('p', { class: 'awake-p awake-p--master' }, [
      el('b', null, ['大师能力']), el('small', null, ['MR9']),
      el('span', null, ['把 5 个 MR 能力效果并进 1 个栏位；带这具幻兵时的大师能力消耗 AP ' + v.masterAp])
    ]));
    det.appendChild(body);
    return det;
  }

  A.addBoot(function initVisions() {
    /* ---------- 职能定义与分布（§一 / §四） ---------- */
    var roleHost = byId('role-rows');
    if (roleHost) {
      var rt = el('table', { class: 'table table--roles' });
      rt.appendChild(el('caption', { class: 'sr-only' }, ['六职能：游戏内定义、英雄与幻兵分布、推荐']));
      var rtr = el('tr');
      ['职能', '游戏内定义（原文）', '英雄', '幻兵（数量）', '职能推荐与理由'].forEach(function (h) { rtr.appendChild(el('th', { scope: 'col' }, [h])); });
      rt.appendChild(el('thead', null, [rtr]));
      var rtb = el('tbody');
      ROLES.forEach(function (r) {
        var tr = el('tr', { id: 'role-' + r.name });
        var nameTd = el('td');
        nameTd.appendChild(el('span', { class: 'role-name' }, [r.name]));
        nameTd.appendChild(el('small', null, ['媒体译法 ' + ([r.alias, r.en].filter(Boolean).join(' / ') || '—') + (r.en ? '' : '（英文名待核）')]));
        tr.appendChild(nameTd);
        tr.appendChild(el('td', null, [r.def ? r.def + '。' : tbd()]));
        tr.appendChild(el('td', null, [r.heroes.length ? r.heroes.join('、') : tbd()]));
        tr.appendChild(el('td', null, [r.count ? el('span', null, [r.count + ' 具']) : el('span', { class: 'mute' }, ['0 具']), r.visions.length ? el('small', null, [r.visions.join('、')]) : el('small', null, ['没有支援者幻兵'])]));
        var recTd = el('td');
        if (r.rec) {
          recTd.appendChild(el('b', null, [r.rec.pick]));
          recTd.appendChild(el('span', null, ['：' + r.rec.reason]));
        } else recTd.appendChild(mute());
        tr.appendChild(recTd);
        rtb.appendChild(tr);
      });
      rt.appendChild(rtb);
      roleHost.appendChild(el('div', { class: 'table-wrap' }, [rt]));
      roleHost.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));
    }
    var roleNotes = byId('role-notes');
    if (roleNotes) {
      (R09.roleNotes || []).forEach(function (t) { roleNotes.appendChild(el('li', null, [t])); });
      (R09.notes || []).forEach(function (t) { roleNotes.appendChild(el('li', null, [t])); });
    }

    /* ---------- 初始属性分布（§三） ---------- */
    var attrHost = byId('attr-dist');
    if (attrHost) {
      var issues = {};
      (R09.attrDist || []).forEach(function (a) {
        if (a.count !== a.derivedCount) issues[a.attr] = true;
      });
      (R09.attrDist || []).forEach(function (a) {
        var gap = a.count !== a.derivedCount;
        var card = el('div', { class: 'attr-card' + (gap ? ' is-tbd-box' : '') });
        var head = el('p', { class: 'attr-card__h' }, [attrChip('weak', a.attr), el('b', { class: 'attr-card__n' }, [String(a.count)]), el('span', null, ['具'])]);
        if (gap) head.appendChild(el('span', { class: 'tag tag-planned' }, ['待核']));
        card.appendChild(head);
        card.appendChild(el('p', { class: 'attr-card__names' }, [a.names.join('、')]));
        attrHost.appendChild(card);
      });
      var attrNote = byId('attr-note');
      if (attrNote && R09.attrDistNote) { attrNote.hidden = false; attrNote.appendChild(el('span', null, [R09.attrDistNote])); }
    var attrRule = byId('attr-rule');
    if (attrRule) { if (R09.attrRule) attrRule.appendChild(el('span', null, [R09.attrRule])); if (R09.resoAttrNote) attrRule.appendChild(el('span', null, [R09.resoAttrNote.replace(/^- /, '')])); if (R09.heroAttrNote) attrRule.appendChild(el('span', null, [R09.heroAttrNote.replace(/^- 8 位英雄中 /, '')])); }
    }

    /* ---------- 26 具总表：卡片 / 表格双视图 + 分面筛选 + 排序 ---------- */
    var grid = byId('vision-grid');
    if (!grid) return;
    var tableWrap = byId('vision-table-wrap'), hint = $('[data-table-hint]');
    var q = byId('v-q'), role = byId('v-role'), attrSel = byId('v-attr'), method = byId('v-method'), chapter = byId('v-chapter'), sortSel = byId('v-sort');
    var clear = byId('v-clear'), empty = byId('v-empty');
    if (role) {
      var counts = {};
      VISIONS.forEach(function (v) { counts[v.role] = (counts[v.role] || 0) + 1; });
      Object.keys(counts).sort(function (a, b) { return (ROLE_INDEX[a] === undefined ? 99 : ROLE_INDEX[a]) - (ROLE_INDEX[b] === undefined ? 99 : ROLE_INDEX[b]); }).forEach(function (r) {
        role.appendChild(el('option', { value: r }, [r + '（' + counts[r] + '）']));
      });
    }
    if (attrSel) (D.attrs || []).forEach(function (a) { attrSel.appendChild(el('option', { value: a.key }, [a.name])); });
    if (chapter) {
      var chs = [];
      VISIONS.forEach(function (v) { if (v.chapter && chs.indexOf(v.chapter) < 0) chs.push(v.chapter); });
      chs.sort(function (a, b) { return a - b; }).forEach(function (n) { chapter.appendChild(el('option', { value: String(n) }, ['第 ' + n + ' 章'])); });
    }

    /* 表格（表头可排序），一次建好 */
    var table = null, body = null;
    if (tableWrap) {
      table = el('table', { class: 'table table--visions09', id: 'vision-table' });
      table.appendChild(el('caption', { class: 'sr-only' }, ['幻兵一览表（research/09），可排序']));
      var hr = el('tr');
      hr.appendChild(A.sortTh('幻兵', 'name'));
      hr.appendChild(A.sortTh('原作', 'origin'));
      hr.appendChild(A.sortTh('职能', 'role'));
      hr.appendChild(el('th', { scope: 'col' }, ['初始属性']));
      hr.appendChild(A.sortTh('获取', 'method'));
      hr.appendChild(el('th', { scope: 'col' }, ['共鸣']));
      hr.appendChild(A.sortTh('大师 AP', 'ap', true));
      table.appendChild(el('thead', null, [hr]));
      body = el('tbody');
      table.appendChild(body);
      tableWrap.appendChild(table);
      if (hint) tableWrap.parentNode.insertBefore(hint, tableWrap.nextSibling);
    }

    var items = VISIONS.map(function (v, i) {
      var card = el('article', { class: 'vision-card', id: 'v-' + v.slug, role: 'listitem', 'aria-labelledby': 'v-' + v.slug + '-title' });
      card.appendChild(el('div', { class: 'vision-card__ava' }, [
        A.avatarEl({ key: 'vision-' + v.slug, glyph: v.glyph, size: '1:1 · 240×240', label: v.name + '（幻兵头像位，比例 1:1，尺寸 240×240）', alt: '幻兵 ' + v.name })
      ]));
      var b = el('div', { class: 'vision-card__body' });
      b.appendChild(el('h3', { class: 'vision-card__name', id: 'v-' + v.slug + '-title' }, [v.name]));
      b.appendChild(el('p', { class: 'vision-card__alias' }, [visionAlias(v)]));
      var chips = el('p', { class: 'vision-card__chips' });
      chips.appendChild(el('span', { class: 'tag' }, [v.role]));
      chips.appendChild(originTag(v));
      chips.appendChild(el('span', { class: 'tag tag-cyan' }, [visionMethodLabel(v)]));
      chips.appendChild(el('span', { class: 'tag' }, [A.chapterLabel(v)]));
      var pick = rolePickTag(v);
      if (pick) chips.appendChild(pick);
      b.appendChild(chips);
      b.appendChild(el('p', { class: 'vision-card__where' }, [visionWhere(v), (v.prereq || v.note || v.chapterNote) ? el('small', null, [v.prereq || [v.chapterNote, v.note].filter(Boolean).join('；')]) : null]));
      var attrP = el('p', { class: 'vision-card__attr' }, [el('span', { class: 'vision-card__lbl' }, ['初始属性']), attrsCell(v)]);
      if (resoAttrOf(v)) attrP.appendChild(el('span', { class: 'vision-card__resoattr' }, [el('span', { class: 'vision-card__lbl' }, ['共鸣属性']), attrChip('weak', resoAttrOf(v))]));
      if (v.attrNote) attrP.appendChild(el('small', { class: 'attr-note is-tbd' }, [v.attrNote]));
      b.appendChild(attrP);
      b.appendChild(el('p', { class: 'vision-card__reso' }, [el('span', { class: 'vision-card__lbl' }, ['共鸣']),
        el('span', null, [el('b', null, [v.resonance.name]), resoAttrOf(v) ? attrChip('weak', resoAttrOf(v)) : null, el('small', null, [v.resonance.desc])])]));
      b.appendChild(awakeDetails(v));
      card.appendChild(b);
      grid.appendChild(card);

      var tr = null;
      if (body) {
        tr = el('tr', { id: 'vt-' + v.slug });
        tr.appendChild(el('td', null, [el('a', { class: 'lnk', href: '#v-' + v.slug }, [v.name]), el('small', null, [visionAlias(v)])]));
        tr.appendChild(el('td', { class: 'tn' }, [v.origin]));
        tr.appendChild(el('td', null, [v.role]));
        var at = el('td'); at.appendChild(attrsCell(v));
        if (resoAttrOf(v)) at.appendChild(el('small', null, ['共鸣属性：' + ATTR_NAME[resoAttrOf(v)]]));
        if (v.attrNote) at.appendChild(el('small', { class: 'is-tbd' }, ['名单待核']));
        tr.appendChild(at);
        tr.appendChild(el('td', null, [visionMethodLabel(v), el('small', null, [A.chapterLabel(v) + ' · ' + v.place])]));
        tr.appendChild(el('td', null, [el('b', { class: 'reso-name' }, [v.resonance.name]), el('small', null, [v.resonance.desc])]));
        tr.appendChild(el('td', { class: 'tn' }, [String(v.masterAp)]));
        body.appendChild(tr);
      }
      var firstAttr = v.attrs.length ? (D.attrs || []).map(function (a) { return a.key; }).indexOf(v.attrs[0]) : 99;
      return { v: v, card: card, el: card, row: tr, order: i, firstAttr: firstAttr,
        sort: { name: v.name, origin: v.origin, role: v.role, method: visionMethodLabel(v) + ' ' + v.place, ap: v.masterAp } };
    });

    function isFiltered() {
      return !!((q && q.value.trim()) || (role && role.value) || (attrSel && attrSel.value) || (method && method.value) || (chapter && chapter.value) || (sortSel && sortSel.value));
    }
    function apply() {
      var needle = (q ? q.value : '').trim().toLowerCase();
      items.forEach(function (it) {
        var v = it.v;
        var ok = (!needle || visionHaystack(v).indexOf(needle) >= 0)
          && (!role || !role.value || v.role === role.value)
          && (!attrSel || !attrSel.value || v.attrs.indexOf(attrSel.value) >= 0)
          && (!method || !method.value || v.method === method.value)
          && (!chapter || !chapter.value || String(v.chapter) === chapter.value);
        it.card.hidden = !ok;
        if (it.row) it.row.hidden = !ok;
      });
      A.syncFilterUI({ rows: items, countSel: '[data-v-count]', empty: empty, collection: null, clearBtn: clear, isFiltered: isFiltered });
    }
    function applySort() {
      var mode = sortSel ? sortSel.value : '';
      var ordered = items.slice();
      if (mode === 'role') ordered.sort(function (a, b) { return ((ROLE_INDEX[a.v.role] === undefined ? 99 : ROLE_INDEX[a.v.role]) - (ROLE_INDEX[b.v.role] === undefined ? 99 : ROLE_INDEX[b.v.role])) || (a.order - b.order); });
      else if (mode === 'attr') ordered.sort(function (a, b) { return (a.firstAttr - b.firstAttr) || (a.order - b.order); });
      else if (mode === 'ap') ordered.sort(function (a, b) { return (a.v.masterAp - b.v.masterAp) || (a.order - b.order); });
      else if (mode === 'ap-desc') ordered.sort(function (a, b) { return (b.v.masterAp - a.v.masterAp) || (a.order - b.order); });
      else ordered.sort(function (a, b) { return a.order - b.order; });
      ordered.forEach(function (it) {
        grid.appendChild(it.card);
        if (it.row) body.appendChild(it.row);
      });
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
      if (attrSel) attrSel.value = '';
      if (method) method.value = '';
      if (chapter) chapter.value = '';
      if (sortSel) sortSel.value = '';
      applySort();
      apply();
    }
    if (q) q.addEventListener('input', apply);
    [role, attrSel, method, chapter].forEach(function (s) { if (s) s.addEventListener('change', apply); });
    if (sortSel) sortSel.addEventListener('change', applySort);
    if (clear) clear.addEventListener('click', reset);
    $$('[data-clear="visions"]').forEach(function (b) { b.addEventListener('click', reset); });
    $$('[data-view]').forEach(function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-view')); }); });
    if (table) A.sortableTable(table, items.filter(function (it) { return it.row; }).map(function (it) { return { el: it.row, sort: it.sort }; }));
    setView('grid');
    apply();

    /* #v-<slug> 直达：被筛掉就清筛选；表格视图下切回卡片 */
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

    /* ---------- 觉醒表（26 × 3 阶） ---------- */
    var aw = byId('awake-table-host');
    if (aw) {
      var aTable = el('table', { class: 'table table--awake', id: 'awake-table' });
      aTable.appendChild(el('caption', { class: 'sr-only' }, ['26 具幻兵的觉醒 1–3 能力与大师能力 AP，可排序']));
      var ahr = el('tr');
      ahr.appendChild(A.sortTh('幻兵', 'name'));
      ['觉醒 1（魔石碎片）', '觉醒 2（魔石）', '觉醒 3（魔石结晶）'].forEach(function (h) { ahr.appendChild(el('th', { scope: 'col' }, [h])); });
      ahr.appendChild(A.sortTh('大师 AP', 'ap', true));
      aTable.appendChild(el('thead', null, [ahr]));
      var ab = el('tbody');
      aTable.appendChild(ab);
      var aRows = VISIONS.map(function (v) {
        var tr = el('tr');
        tr.appendChild(el('td', null, [el('a', { class: 'lnk', href: '#v-' + v.slug }, [v.name]), el('small', null, [v.role])]));
        AWAKE_STAGES.forEach(function (st) { tr.appendChild(el('td', null, [(v.awake[st.key] || []).join('、')])); });
        tr.appendChild(el('td', { class: 'tn' }, [String(v.masterAp)]));
        ab.appendChild(tr);
        return { el: tr, sort: { name: v.name, ap: v.masterAp }, data: v };
      });
      aw.appendChild(el('div', { class: 'table-wrap' }, [aTable]));
      aw.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));
      A.sortableTable(aTable, aRows);
      var aq = byId('aw-q'), aClear = byId('aw-clear'), aEmpty = byId('aw-empty');
      function aApply() {
        var needle = (aq ? aq.value : '').trim().toLowerCase();
        aRows.forEach(function (r) {
          var v = r.data;
          r.el.hidden = !!needle && [v.name, v.role, v.en, v.ja].concat(v.awake[0], v.awake[1], v.awake[2]).filter(Boolean).join(' ').toLowerCase().indexOf(needle) < 0;
        });
        var vis = aRows.filter(function (r) { return !r.el.hidden; }).length;
        A.setText('[data-aw-count]', String(vis));
        A.show(aEmpty, vis === 0);
        A.show(aTable.parentElement, vis !== 0);
      }
      if (aq) aq.addEventListener('input', aApply);
      if (aClear) aClear.addEventListener('click', function () { if (aq) aq.value = ''; aApply(); });
      aApply();
    }
    var pat = byId('awake-pattern');
    if (pat && R09.patternNote) pat.textContent = R09.patternNote;
    var adv = byId('awake-advice');
    if (adv) (R09.awakeAdvice || []).forEach(function (t) { adv.appendChild(el('li', null, [el('p', null, [t])])); });

    /* ---------- MR 与 AP 要点（§七） ---------- */
    var mrRules = byId('mr-rules');
    if (mrRules) (R09.mrRules || []).forEach(function (t) { mrRules.appendChild(el('li', null, [el('span', null, [t])])); });
    var mrAp = byId('mr-ap');
    if (mrAp) {
      var byAp = {};
      VISIONS.forEach(function (v) { (byAp[v.masterAp] = byAp[v.masterAp] || []).push(v); });
      var t = el('table', { class: 'table table--mini' });
      t.appendChild(el('caption', { class: 'sr-only' }, ['大师能力（MR9）消耗 AP']));
      var hr2 = el('tr');
      ['大师能力 AP', '幻兵（' + VISIONS.length + ' 具）'].forEach(function (h) { hr2.appendChild(el('th', { scope: 'col' }, [h])); });
      t.appendChild(el('thead', null, [hr2]));
      var tb2 = el('tbody');
      Object.keys(byAp).map(Number).sort(function (a, b) { return a - b; }).forEach(function (ap) {
        var tr = el('tr');
        tr.appendChild(el('td', { class: 'tn' }, [String(ap)]));
        tr.appendChild(el('td', null, [el('span', { class: 'chips-inline' }, byAp[ap].map(function (v) { return el('a', { href: '#v-' + v.slug }, [v.name]); }))]));
        tb2.appendChild(tr);
      });
      t.appendChild(tb2);
      mrAp.appendChild(el('div', { class: 'table-wrap' }, [t]));
    }
    var mrGroups = byId('mr-groups');
    if (mrGroups) (R09.mrGroups || []).forEach(function (g) {
      var box = el('div', { class: 'mr-group' }, [el('h4', { class: 'mr-group__h' }, [g.label]), el('ul', { class: 'col-list' }, (g.items || []).map(function (it) { return el('li', null, [el('span', null, [it])]); }))]);
      mrGroups.appendChild(box);
    });

    /* ---------- 每位英雄推荐幻兵（§五） ---------- */
    var hr = byId('hero-recs');
    if (hr) {
      var ht = el('table', { class: 'table table--herorecs' });
      ht.appendChild(el('caption', { class: 'sr-only' }, ['每位英雄推荐幻兵：补职能 + 补属性，按破防值降序']));
      var hhr = el('tr');
      ['英雄', '职能', '武器 · 攻击类型', '自身属性', '推荐幻兵（共鸣破防值）'].forEach(function (x) { hhr.appendChild(el('th', { scope: 'col' }, [x])); });
      ht.appendChild(el('thead', null, [hhr]));
      var hb = el('tbody');
      ((D.heroBuilds || {}).heroes || []).forEach(function (h) {
        var ch = (D.characters || []).filter(function (c) { return c.name === h.hero; })[0];
        var tr = el('tr');
        tr.appendChild(el('td', null, [ch ? el('a', { class: 'lnk', href: 'characters.html#c-' + ch.slug }, [h.hero]) : h.hero, el('small', null, [ch ? [ch.en, ch.ja].filter(Boolean).join(' / ') : ''])]));
        tr.appendChild(el('td', null, [h.role]));
        tr.appendChild(el('td', null, [h.weapon + ' · ' + h.attackType]));
        var ac = el('td'); var wrapA = el('span', { class: 'weak-cell' });
        h.attrs.forEach(function (k) { wrapA.appendChild(attrChip('weak', k)); });
        ac.appendChild(wrapA); tr.appendChild(ac);
        var rc = el('td'); var wrapR = el('span', { class: 'rec-list' });
        h.recs.forEach(function (r) {
          var v = VISION_BY_NAME[r.name];
          var a = el('a', { class: 'rec-item', href: v ? '#v-' + v.slug : null });
          a.appendChild(el('b', null, [r.name]));
          a.appendChild(attrChip('weak', r.attr));
          if (r.brk != null) a.appendChild(el('small', null, ['破防 ' + r.brk]));
          wrapR.appendChild(a);
        });
        rc.appendChild(wrapR); tr.appendChild(rc);
        hb.appendChild(tr);
      });
      ht.appendChild(hb);
      hr.appendChild(el('div', { class: 'table-wrap' }, [ht]));
      hr.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));
    }
    var hNote = byId('hero-recs-note');
    if (hNote && (D.heroBuilds || {}).note) hNote.textContent = (D.heroBuilds || {}).note;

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
     8. 角色页：research/09 §五（武器 · 攻击类型、自身属性、推荐幻兵）+
        research/10 §一（极限技 Lv1 / Lv2）§二（最强武器与防具）
     ===================================================================== */
  A.addBoot(function initCharacters() {
    var grid = byId('char-grid');
    if (!grid || !D.characters) return;
    var spoilHost = byId('char-spoiler-body');
    function limitBlock(c) {
      if (!c.limits) return tbd('极限技待采');
      var wrap = el('span', { class: 'char-card__limits' });
      [['Lv1', c.limits.lv1], ['Lv2', c.limits.lv2]].forEach(function (pair) {
        var l = pair[1];
        var head = el('span', { class: 'char-card__limit-h' }, [el('em', { class: 'lv' }, [pair[0]]), el('b', null, [l.name])]);
        if (l.attr && l.attr !== 'none') head.appendChild(attrChip('weak', l.attr));
        if (l.attr === 'none') head.appendChild(el('span', { class: 'tag' }, ['无属性']));
        if (l.learn) head.appendChild(el('span', { class: 'tag' }, [l.learn]));
        if (l.brk != null) head.appendChild(el('span', { class: 'tag tag-gold', title: '破防值' }, ['破防 ' + l.brk]));
        var desc = el('span', { class: 'desc' }, [l.desc + (l.learnNote ? '（' + l.learnNote + '）' : '')]);
        wrap.appendChild(el('span', { class: 'char-card__limit' }, [head, desc]));
      });
      return wrap;
    }
    function recsBlock(c) {
      var wrap = el('span', { class: 'char-card__recs rec-list' });
      var b = c.build;
      if (!b || !b.recs.length) return tbd('待采');
      b.recs.forEach(function (r) {
        var v = VISION_BY_NAME[r.name];
        var a = el('a', { class: 'rec-item', href: v ? 'visions.html#v-' + v.slug : null });
        a.appendChild(el('b', null, [r.name]));
        a.appendChild(attrChip('weak', r.attr));
        if (r.brk != null) a.appendChild(el('small', null, ['破防 ' + r.brk]));
        wrap.appendChild(a);
      });
      return wrap;
    }
    function weaponBlock(c) {
      if (!c.build) return tbd('待采');
      return el('span', { class: 'char-card__weapon' }, [c.build.weapon + ' · ' + c.build.attackType]);
    }
    function attrBlock(c) {
      if (!c.build || !c.build.attrs.length) return tbd('待采');
      var w = el('span', { class: 'weak-cell' });
      c.build.attrs.forEach(function (k) { w.appendChild(attrChip('weak', k)); });
      return w;
    }
    function bestWeaponBlock(c) {
      if (!c.best || !c.best.weapons.length) return tbd('待采');
      var w = c.best.weapons[0];
      var a = el('a', { href: 'equipment.html#best-gear', title: '查看最强武器与防具表' }, [w.name + ' ' + w.num + (w.note ? '（' + w.note + '）' : '')]);
      return el('span', null, [a, el('small', null, ['最强武器（改）· 攻击力 ' + w.num + '；全部 ' + c.best.weapons.length + ' 把见装备与能力页'])]);
    }
    function questBlock(c) {
      if (!c.quest) return tbd('待采');
      var q = ((D.quests11 || {}).quests || []).filter(function (x) { return x.n === c.quest; })[0];
      if (!q) return tbd('待采');
      return el('span', null, [el('a', { href: 'quests.html#q-' + q.n }, ['「' + q.name + '」']), el('small', null, [q.chapterText + ' · 报酬：' + q.reward])]);
    }
    function card(c) {
      var art = el('article', { class: 'char-card', id: 'c-' + c.slug, 'aria-labelledby': 'c-' + c.slug + '-title' });
      art.appendChild(el('div', { class: 'char-card__fig' }, [A.avatarEl({ key: 'char-' + c.slug, glyph: c.name.charAt(0), tall: true, eager: !!c.spoiler, size: '3:4 · 480×640', label: c.name + '（角色立绘位，比例 3:4，尺寸 480×640）', alt: c.name + (c.spoiler ? '（剧透角色）' : '') })]));
      var body = el('div', { class: 'char-card__body' });
      body.appendChild(el('h3', { class: 'char-card__name', id: 'c-' + c.slug + '-title' }, [c.name]));
      body.appendChild(el('p', { class: 'char-card__alias' }, [[c.en, c.ja].filter(Boolean).join(' / ') || '别名待补']));
      var chips = el('p', { class: 'char-card__chips' });
      chips.appendChild(el('span', { class: 'tag' }, [c.role || '职能待采']));
      chips.appendChild(el('span', { class: 'tag ' + (c.spoiler ? 'tag-spoil' : 'tag-cyan') }, [c.join]));
      body.appendChild(chips);
      var dl = el('dl', { class: 'char-card__rows' });
      function row(k, v) { dl.appendChild(el('div', null, [el('dt', null, [k]), el('dd', null, [v])])); }
      row('武器 / 攻击类型', weaponBlock(c));
      row('自身属性', attrBlock(c));
      row('极限技', limitBlock(c));
      row('推荐幻兵', recsBlock(c));
      row('最强武器（改）', bestWeaponBlock(c));
      row('角色支线', questBlock(c));
      if (c.identity) row('身份', c.identity);
      if (c.trait) row('性格 / 特长', c.trait);
      if (c.initial && c.initial.length) row('初始装备', c.initial.join('、'));
      if (c.partner) row('搭档', c.partner);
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

    /* 对比表（表头 + 表体都在这里生成） */
    var tableHost = byId('char-table-host');
    if (tableHost) {
      var table = el('table', { class: 'table table--chars', id: 'char-table' });
      table.appendChild(el('caption', { class: 'sr-only' }, ['角色对比表，可排序']));
      var hr = el('tr');
      hr.appendChild(A.sortTh('角色', 'name'));
      hr.appendChild(A.sortTh('职能', 'role'));
      hr.appendChild(A.sortTh('武器 · 攻击类型', 'weapon'));
      hr.appendChild(el('th', { scope: 'col' }, ['自身属性']));
      hr.appendChild(A.sortTh('加入', 'join'));
      hr.appendChild(el('th', { scope: 'col' }, ['极限技 Lv1 / Lv2']));
      hr.appendChild(el('th', { scope: 'col' }, ['推荐幻兵（破防值）']));
      table.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      table.appendChild(tb);
      var rows = (D.characters || []).map(function (c) {
        var tr = el('tr', { id: 'row-' + c.slug });
        var name = el('td');
        var a = el('a', { href: '#c-' + c.slug, class: 'lnk' }, [c.name]);
        if (c.spoiler) spoilName(a);
        name.appendChild(a);
        name.appendChild(el('small', null, [[c.en, c.ja].filter(Boolean).join(' / ') || '别名待补']));
        tr.appendChild(name);
        tr.appendChild(el('td', null, [c.role ? c.role + (c.roleDef && c.roleDef.alias ? '（' + c.roleDef.alias + '）' : '') : tbd()]));
        tr.appendChild(el('td', null, [c.build ? el('span', null, [c.build.weapon + ' · ' + c.build.attackType]) : tbd()]));
        var ac = el('td'); var w = el('span', { class: 'weak-cell' });
        if (c.build) c.build.attrs.forEach(function (k) { w.appendChild(attrChip('weak', k)); }); else w.appendChild(tbd());
        ac.appendChild(w); tr.appendChild(ac);
        tr.appendChild(el('td', null, [c.join]));
        tr.appendChild(el('td', null, [c.limits ? el('span', { class: 'tn' }, [c.limits.lv1.name + ' → ' + c.limits.lv2.name]) : tbd()]));
        var recTd = el('td');
        if (c.build && c.build.recs.length) {
          recTd.appendChild(el('span', { class: 'rec-list' }, c.build.recs.map(function (r, i) {
            var v = VISION_BY_NAME[r.name];
            var a2 = el('a', { class: 'rec-item', href: v ? 'visions.html#v-' + v.slug : null });
            a2.appendChild(el('b', null, [r.name]));
            a2.appendChild(attrChip('weak', r.attr));
            if (r.brk != null) a2.appendChild(el('small', null, [String(r.brk)]));
            return a2;
          })));
        } else recTd.appendChild(tbd());
        tr.appendChild(recTd);
        tb.appendChild(tr);
        return { el: tr, sort: { name: c.name, role: c.role || '', join: c.joinChapter || 99, weapon: c.build ? c.build.weapon : '' } };
      });
      tableHost.appendChild(el('div', { class: 'table-wrap' }, [table]));
      tableHost.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));
      A.sortableTable(table, rows);
    }

    var notes = byId('char-notes');
    if (notes) (D.characterNotes || []).forEach(function (n) { notes.appendChild(el('li', null, [ico('i-info', 'ico ico--sm tips__mark'), el('span', null, [n])])); });
    var limNotes = byId('limit-notes');
    if (limNotes) ((D.limits || {}).notes || []).forEach(function (n) { limNotes.appendChild(el('li', null, [n])); });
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
     10. 装备与能力（research/10）：最强武器与防具、十二武具、艾琳打造的武器、
         坚钢石 8 处、推荐饰品（可搜索）、极限技、素材、能力
     ===================================================================== */
  A.addBoot(function initItems() {
    var tabsEl = $('[role="tablist"][data-tabs="items"]');
    if (!tabsEl) return;
    A.initTabs(tabsEl);
    var G10 = D.gear10 || {};
    function heroLink(name) {
      var c = (D.characters || []).filter(function (x) { return x.name === name; })[0];
      return c ? el('a', { class: 'lnk', href: 'characters.html#c-' + c.slug }, [name]) : el('span', null, [name]);
    }
    function itemLine(it) {
      var s = it.name + (it.num != null ? ' ' + it.num : '');
      if (it.note) s += '（' + it.note + '）';
      return s;
    }
    function armorText(armor) {
      return armor.map(function (a) { return a.slot + '：' + a.items.map(itemLine).join('、'); }).join('；');
    }

    /* ---------- 武器与防具：各英雄最强 ---------- */
    var bgHost = byId('best-gear-host');
    if (bgHost) {
      var t = el('table', { class: 'table table--bestgear', id: 'best-gear' });
      t.appendChild(el('caption', { class: 'sr-only' }, ['各英雄最强武器与防具，可排序']));
      var hr = el('tr');
      hr.appendChild(A.sortTh('英雄', 'hero'));
      hr.appendChild(el('th', { scope: 'col' }, ['武器 · 攻击类型']));
      hr.appendChild(el('th', { scope: 'col' }, ['最强（改）']));
      hr.appendChild(el('th', { scope: 'col' }, ['次强']));
      hr.appendChild(el('th', { scope: 'col' }, ['其他高分武器']));
      hr.appendChild(el('th', { scope: 'col' }, ['防具路线（重装 / 轻装 / 法袍）']));
      t.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      t.appendChild(tb);
      var rows = (G10.bestGear || []).map(function (g) {
        var tr = el('tr');
        tr.appendChild(el('td', null, [heroLink(g.hero)]));
        tr.appendChild(el('td', null, [g.weaponType + ' · ' + g.attackType]));
        var best = g.weapons[0] || {};
        tr.appendChild(el('td', null, [el('b', { class: 'num-strong' }, [itemLine(best)]), el('small', null, ['攻击力 ' + best.num + (best.note ? ' · ' + best.note : '')])]));
        tr.appendChild(el('td', null, [g.weapons[1] ? itemLine(g.weapons[1]) : mute()]));
        tr.appendChild(el('td', null, [g.weapons.length > 2 ? g.weapons.slice(2).map(itemLine).join('、') : mute()]));
        tr.appendChild(el('td', null, [el('span', { class: 'armor-lines' }, g.armor.map(function (a) {
          return el('span', { class: 'armor-line' }, [el('b', null, [a.slot]), '：' + a.items.map(itemLine).join('、')]);
        }))]));
        tb.appendChild(tr);
        return { el: tr, data: g, hay: [g.hero, g.weaponType, g.attackType, g.weapons.map(itemLine).join(' '), armorText(g.armor)].join(' ').toLowerCase(), sort: { hero: g.hero } };
      });
      bgHost.appendChild(el('div', { class: 'table-wrap' }, [t]));
      bgHost.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));
      A.sortableTable(t, rows);
      var gq = byId('g-q'), gClear = byId('g-clear'), gEmpty = byId('g-empty');
      function gApply() {
        var needle = (gq ? gq.value : '').trim().toLowerCase();
        rows.forEach(function (r) { r.el.hidden = !!needle && r.hay.indexOf(needle) < 0; });
        var vis = rows.filter(function (r) { return !r.el.hidden; }).length;
        A.show(gEmpty, vis === 0);
        A.show(t.parentElement, vis !== 0);
        if (gClear) A.show(gClear, !!needle);
      }
      if (gq) gq.addEventListener('input', gApply);
      if (gClear) gClear.addEventListener('click', function () { if (gq) gq.value = ''; gApply(); });
      gApply();
    }
    var gn = byId('gear-notes');
    if (gn) (G10.notes || []).forEach(function (n) { gn.appendChild(el('li', null, [el('span', null, [n])])); });

    /* ---------- 艾琳打造的武器 ---------- */
    var erinHost = byId('erin-host');
    if (erinHost) {
      var et = el('table', { class: 'table table--erin' });
      et.appendChild(el('caption', { class: 'sr-only' }, ['艾琳打造的 8 把武器']));
      var ehr = el('tr');
      ['英雄', '武器', '攻击力', '效果'].forEach(function (h) { ehr.appendChild(el('th', { scope: 'col' }, [h])); });
      et.appendChild(el('thead', null, [ehr]));
      var eb = el('tbody');
      (G10.erinWeapons || []).forEach(function (w) {
        eb.appendChild(el('tr', null, [
          el('td', null, [heroLink(w.hero)]), el('td', null, [el('b', null, [w.weapon])]),
          el('td', { class: 'tn' }, [w.atkKind + ' ' + w.atk]), el('td', null, [w.effect])
        ]));
      });
      et.appendChild(eb);
      erinHost.appendChild(el('div', { class: 'table-wrap' }, [et]));
      erinHost.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));
    }
    var adaHost = byId('adamantite-host');
    if (adaHost) (G10.adamantite || []).forEach(function (s) { adaHost.appendChild(el('li', null, [el('span', null, [s])])); });

    /* ---------- 十二武具 ---------- */
    var twIntro = byId('twelve-intro');
    if (twIntro) (G10.twelveIntro || []).forEach(function (s) { twIntro.appendChild(el('p', null, [s])); });
    var twHost = byId('twelve-host');
    if (twHost) {
      var tt = el('table', { class: 'table table--twelve' });
      tt.appendChild(el('caption', { class: 'sr-only' }, ['十二武具与守护者']));
      var thr = el('tr');
      ['守护者', '武具', '英雄', '类型'].forEach(function (h) { thr.appendChild(el('th', { scope: 'col' }, [h])); });
      tt.appendChild(el('thead', null, [thr]));
      var ttb = el('tbody');
      (G10.twelve || []).forEach(function (w) {
        var g = BOSSES.filter(function (b) { return b.cat === 'twelve' && b.name === w.guardian; })[0];
        var gTd = el('td');
        gTd.appendChild(g ? el('a', { class: 'lnk', href: 'bosses.html#b-' + g.id }, [w.guardian]) : el('span', null, [w.guardian]));
        gTd.appendChild(el('small', null, [g ? 'Lv' + g.lv + ' · 弱点表' : '']));
        ttb.appendChild(el('tr', null, [
          gTd, el('td', null, [el('b', null, [w.weapon])]), el('td', null, [w.hero ? heroLink(w.hero) : mute()]), el('td', null, [w.type])
        ]));
      });
      tt.appendChild(ttb);
      twHost.appendChild(el('div', { class: 'table-wrap' }, [tt]));
      twHost.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));
    }

    /* ---------- 其他道具与防具（资料里提到过的零星条目） ---------- */
    var mi = byId('misc-items-table');
    if (mi) {
      var mtb = mi.tBodies[0];
      var KIND = { weapon: '武器', armor: '防具', accessory: '饰品', item: '道具', key: '重要物品' };
      (D.items || []).forEach(function (it) {
        mtb.appendChild(el('tr', null, [
          el('td', null, [it.name]),
          el('td', null, [it.kind ? KIND[it.kind] : tbd('种类待核')]),
          el('td', null, [it.type || tbd(it.typeNote || '待采')]),
          el('td', null, [it.src]),
          el('td', null, [it.eff || tbd(), it.atk != null ? el('small', null, ['物攻 ' + it.atk]) : null])
        ]));
      });
    }

    /* ---------- 推荐饰品（按用途，可搜索、可按用途筛选） ---------- */
    var accHost = byId('acc-table-host');
    if (accHost) {
      var groups = G10.accessories || [];
      var accItems = [];
      groups.forEach(function (g) {
        g.items.forEach(function (it) {
          accItems.push({ g: g, it: it, use: g.use + (g.useNote ? '（' + g.useNote + '）' : ''),
            hay: [it.name, it.effect, it.obtain, it.note, g.use, g.useNote].filter(Boolean).join(' ').toLowerCase(),
            sort: { name: it.name, effect: (it.effect || '') + (it.useNote ? ' ' + g.useNote : ''), obtain: it.obtain || '', use: g.use } });
        });
      });
      var at = el('table', { class: 'table table--acc' });
      at.appendChild(el('caption', { class: 'sr-only' }, ['推荐饰品：用途、效果、获得方式，可排序']));
      var ahr = el('tr');
      ahr.appendChild(A.sortTh('饰品', 'name'));
      ahr.appendChild(A.sortTh('效果', 'effect'));
      ahr.appendChild(A.sortTh('获得方式', 'obtain'));
      ahr.appendChild(A.sortTh('用途', 'use'));
      at.appendChild(el('thead', null, [ahr]));
      var atb = el('tbody');
      at.appendChild(atb);
      var arows = accItems.map(function (x) {
        var tr = el('tr');
        tr.appendChild(el('td', null, [x.it.name, x.g.useNote && !x.it.effect ? el('small', null, [x.g.useNote]) : null]));
        var eff = x.it.effect || (x.g.useNote || null);
        tr.appendChild(el('td', null, [eff ? eff : mute(), x.it.note ? el('small', null, [x.it.note]) : null]));
        tr.appendChild(el('td', null, [x.it.obtain || mute()]));
        tr.appendChild(el('td', null, [el('span', { class: 'tag' }, [x.g.use])]));
        atb.appendChild(tr);
        return { el: tr, data: x, sort: x.sort };
      });
      accHost.appendChild(el('div', { class: 'table-wrap' }, [at]));
      accHost.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));
      A.sortableTable(at, arows);
      var aq = byId('ac-q'), ause = byId('ac-use'), aClear = byId('ac-clear'), aEmpty = byId('ac-empty');
      if (ause) groups.forEach(function (g) { ause.appendChild(el('option', { value: g.use }, [g.use + '（' + g.items.length + '）'])); });
      A.setText('[data-acc-total]', String(arows.length));
      A.setText('[data-acc-count]', String(arows.length));
      function aFiltered() { return !!((aq && aq.value.trim()) || (ause && ause.value)); }
      function aApply() {
        var needle = (aq ? aq.value : '').trim().toLowerCase();
        arows.forEach(function (r) {
          var x = r.data;
          r.el.hidden = !((!ause || !ause.value || x.g.use === ause.value) && (!needle || x.hay.indexOf(needle) >= 0));
        });
        var vis = arows.filter(function (r) { return !r.el.hidden; }).length;
        A.setText('[data-acc-count]', String(vis));
        A.show(aEmpty, vis === 0);
        A.show(at.parentElement, vis !== 0);
        if (aClear) A.show(aClear, aFiltered());
      }
      if (aq) aq.addEventListener('input', aApply);
      if (ause) ause.addEventListener('change', aApply);
      if (aClear) aClear.addEventListener('click', function () { if (aq) aq.value = ''; if (ause) ause.value = ''; aApply(); });
      aApply();
      /* 用途说明里没进饰品条目的备注（例如属性赋予的两条） */
      var accNotes = byId('acc-notes');
      if (accNotes) groups.forEach(function (g) {
        if (g.notes && g.notes.length) accNotes.appendChild(el('li', null, [el('b', null, [g.use]), el('span', null, [g.notes.join('；')])]));
      });
    }

    /* ---------- 极限技（8 × Lv1 / Lv2） ---------- */
    var lr = byId('limit-rules');
    if (lr) ((D.limits || {}).notes || []).forEach(function (n) { lr.appendChild(el('li', null, [el('span', null, [n])])); });
    var lh = byId('limit-table-host');
    if (lh) {
      var lt = el('table', { class: 'table table--limits' });
      lt.appendChild(el('caption', { class: 'sr-only' }, ['八位英雄极限技 Lv1 / Lv2 全表']));
      var lhr = el('tr');
      ['英雄', 'Lv1（100%）', 'Lv2（200%）'].forEach(function (h) { lhr.appendChild(el('th', { scope: 'col' }, [h])); });
      lt.appendChild(el('thead', null, [lhr]));
      var ltb = el('tbody');
      function limitCell(l) {
        var cell = el('div', { class: 'limit-cell' });
        var h = el('p', { class: 'limit-cell__h' }, [el('b', null, [l.name])]);
        if (l.attr && l.attr !== 'none') h.appendChild(attrChip('weak', l.attr));
        if (l.attr === 'none') h.appendChild(el('span', { class: 'tag' }, ['无属性']));
        if (l.learn) h.appendChild(el('span', { class: 'tag' }, [l.learn]));
        if (l.brk != null) h.appendChild(el('span', { class: 'tag tag-gold' }, ['破防 ' + l.brk]));
        cell.appendChild(h);
        cell.appendChild(el('p', { class: 'limit-cell__d' }, [l.desc + (l.learnNote ? '（' + l.learnNote + '）' : '')]));
        return cell;
      }
      ((D.limits || {}).list || []).forEach(function (l) {
        var tr = el('tr');
        tr.appendChild(el('td', null, [heroLink(l.hero)]));
        tr.appendChild(el('td', null, [limitCell(l.lv1)]));
        tr.appendChild(el('td', null, [limitCell(l.lv2)]));
        ltb.appendChild(tr);
      });
      lt.appendChild(ltb);
      lh.appendChild(el('div', { class: 'table-wrap' }, [lt]));
      lh.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));
    }

    /* ---------- 素材 ---------- */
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

    /* ---------- 能力：极限技 16 + 共鸣 26 + 幻兽招式 9 + 其他 3 ---------- */
    var aHost = byId('ability-table-host');
    if (aHost) {
      var rowsA = [];
      ((D.limits || {}).list || []).forEach(function (l) {
        [['Lv1', l.lv1], ['Lv2', l.lv2]].forEach(function (p) {
          rowsA.push({ name: p[1].name, kind: 'limit', owner: l.hero, lv: p[1].learn || null, elem: p[1].attr && p[1].attr !== 'none' ? p[1].attr : null, desc: p[1].desc, extra: p[1].learnNote || null });
        });
      });
      VISIONS.forEach(function (v) {
        rowsA.push({ name: v.resonance.name, kind: 'resonance', owner: '幻兵 ' + v.name, lv: '共鸣', elem: null, desc: v.resonance.desc, link: 'visions.html#v-' + v.slug });
      });
      ESPERS.forEach(function (e) {
        rowsA.push({ name: e.move.name || e.movesText, kind: 'summon', owner: '幻兽 ' + e.name, lv: null, elem: e.attr, desc: e.move.desc, link: 'espers.html#e-' + e.slug });
      });
      (D.abilitiesOther || []).forEach(function (a) {
        rowsA.push({ name: a.name, kind: a.kind, owner: a.owner, lv: null, elem: a.elem, desc: a.desc });
      });
      var at2 = el('table', { class: 'table', id: 'ability-table' });
      at2.appendChild(el('caption', { class: 'sr-only' }, ['能力表（极限技 / 共鸣 / 幻兽招式 / 其他），可排序、可筛选']));
      var h2 = el('tr');
      h2.appendChild(A.sortTh('名称', 'name'));
      h2.appendChild(A.sortTh('类别', 'kind'));
      h2.appendChild(A.sortTh('所属', 'owner'));
      h2.appendChild(el('th', { scope: 'col' }, ['习得']));
      h2.appendChild(el('th', { scope: 'col' }, ['属性']));
      h2.appendChild(el('th', { scope: 'col' }, ['效果']));
      at2.appendChild(el('thead', null, [h2]));
      var b2 = el('tbody');
      at2.appendChild(b2);
      var arows2 = rowsA.map(function (a) {
        var tr = el('tr');
        var nTd = el('td', null, [a.name]);
        if (a.link) nTd.appendChild(el('a', { class: 'lnk lnk--sm', href: a.link }, ['详情']));
        tr.appendChild(nTd);
        tr.appendChild(el('td', null, [el('span', { class: 'tag ' + (a.kind === 'limit' ? 'tag-gold' : a.kind === 'resonance' ? 'tag-cyan' : '') }, [(D.abilityKinds || {})[a.kind] || a.kind])]));
        tr.appendChild(el('td', null, [a.owner]));
        tr.appendChild(el('td', { class: 'tn' }, [a.lv || '—']));
        var elTd = el('td', null, [a.elem ? attrChip('weak', a.elem) : '—']);
        tr.appendChild(elTd);
        tr.appendChild(el('td', null, [a.desc || tbd('效果待采'), a.extra ? el('small', null, [a.extra]) : null]));
        b2.appendChild(tr);
        return { el: tr, data: a, sort: { name: a.name, kind: (D.abilityKinds || {})[a.kind] || a.kind, owner: a.owner } };
      });
      aHost.appendChild(el('div', { class: 'table-wrap' }, [at2]));
      aHost.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));
      A.sortableTable(at2, arows2);
      A.setText('[data-a-total]', String(arows2.length));
      var aq2 = byId('a-q'), akind = byId('a-kind'), aclear2 = byId('a-clear'), aempty2 = byId('a-empty');
      if (akind) ['limit', 'resonance', 'summon', 'passive', 'active', 'magic'].forEach(function (k) {
        var n = rowsA.filter(function (a) { return a.kind === k; }).length;
        if (n) akind.appendChild(el('option', { value: k }, [(D.abilityKinds || {})[k] + '（' + n + '）']));
      });
      function a2Filtered() { return !!((aq2 && aq2.value.trim()) || (akind && akind.value)); }
      function a2Apply() {
        var needle = (aq2 ? aq2.value : '').trim().toLowerCase();
        arows2.forEach(function (r) {
          var a = r.data;
          var ok = (!akind || !akind.value || a.kind === akind.value) && (!needle || [a.name, a.owner, a.desc].filter(Boolean).join(' ').toLowerCase().indexOf(needle) >= 0);
          r.el.hidden = !ok;
        });
        var vis = arows2.filter(function (r) { return !r.el.hidden; }).length;
        A.setText('[data-a-count]', String(vis));
        A.show(aempty2, vis === 0);
        A.show(at2.parentElement, vis !== 0);
        if (aclear2) A.show(aclear2, a2Filtered());
      }
      function a2Reset() { if (aq2) aq2.value = ''; if (akind) akind.value = ''; a2Apply(); }
      if (aq2) aq2.addEventListener('input', a2Apply);
      if (akind) akind.addEventListener('change', a2Apply);
      if (aclear2) aclear2.addEventListener('click', a2Reset);
      $$('[data-clear="ability"]').forEach(function (b) { b.addEventListener('click', a2Reset); });
      a2Apply();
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
    if (ada) {
      ada.appendChild(el('li', null, [el('b', null, ['怎么来']), el('span', null, ['第 5 章支线「炼意者」→ 第 6 章起艾琳在飞空艇甲板为每位英雄打造 1 把武器（每把耗 1 个坚钢石，共 8 把）。']) ]));
      ((D.gear10 || {}).adamantite || []).forEach(function (n) { ada.appendChild(el('li', null, [el('b', null, ['位置']), el('span', null, [n])])); });
    }

    /* 成就 40（research/12） */
    var REF_LINK = { '03': { href: 'visions.html', label: '幻兵图鉴' }, '06': { href: 'bosses.html', label: 'BOSS 与怪物' }, '07': { href: 'checklist.html#tab-slate', label: '收集清单' }, '09': { href: 'visions.html#awake', label: '幻兵图鉴 · 觉醒' }, '10': { href: 'equipment.html', label: '装备与能力' }, '11': { href: 'quests.html', label: '支线任务' }, '竞技场（上）': { href: 'bosses.html#cat-arena', label: '竞技场' } };
    var trophies = ((D.trophies12 || {}).trophies) || [];
    function trophyCk(t) {
      var it = { key: 'ach-' + t.id, n: t.name, ach: t };
      var meta = el('span', { class: 'ck__meta' });
      meta.appendChild(el('span', { class: 'tag' + (t.group === 'chapter' ? ' tag-gold' : t.group === 'story' ? ' tag-cyan' : '') }, [t.group === 'chapter' ? '第 ' + t.chapter + ' 章' : t.group === 'story' ? '剧情' : '其它']));
      meta.appendChild(el('span', null, [t.condFull || t.cond]));
      var ref = REF_LINK[t.ref];
      if (ref) meta.appendChild(el('a', { href: ref.href }, ['参考：' + ref.label]));
      return makeCk(it, [el('span', { class: 'ck__name' }, [t.name]), meta]);
    }
    var TROPHY_HOSTS = { chapter: 'ach-chapter-list', story: 'ach-story-list', other: 'ach-other-list' };
    trophies.forEach(function (t) { var h = byId(TROPHY_HOSTS[t.group] || 'ach-other-list'); if (h) h.appendChild(trophyCk(t)); });
    var achRoute = byId('ach-route');
    if (achRoute) (((D.trophies12 || {}).platRoute) || []).forEach(function (t) { achRoute.appendChild(el('li', null, [el('span', null, [t])])); });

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
      var c = { slate: A.countGroup(map, 'slate'), vision: A.countGroup(map, 'vision'), esper: A.countGroup(map, 'esper'), ach: A.countGroup(map, 'ach') };
      var done = c.slate + c.vision + c.esper + c.ach;
      var pct = A.setBar($('[data-sum-bar]'), done, A.CK.total);
      A.setText('[data-sum-pct]', String(pct));
      A.setText('[data-sum-done]', String(done));
      A.setText('[data-sum-total]', String(A.CK.total));
      A.setText('[data-sum-quest]', A.countGroup(map, 'quest') + ' / ' + A.CK.questTotal);
      ['slate', 'vision', 'esper', 'ach'].forEach(function (g) {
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
      ['vision', 'ach'].forEach(function (k) {
        var oo = onlyOpen[k];
        if (!oo) return;
        var on = oo.cb.checked;
        $$('.ck-group', oo.list || document).forEach(function (sec) {
          var all = $$('.ck', sec).every(function (n) { return n.classList.contains('is-checked'); });
          sec.classList.toggle('is-hidden', !!on && all);
        });
      });
      var achFold = byId('ach-chapter-fold');
      if (achFold && onlyOpen.ach) achFold.classList.toggle('is-hidden', !!onlyOpen.ach.cb.checked && $$('.ck', achFold).length > 0 && $$('.ck', achFold).every(function (n) { return n.classList.contains('is-checked'); }));
      ['chapter', 'story', 'other'].forEach(function (g) {
        var list = trophies.filter(function (t) { return t.group === g; });
        var got = list.filter(function (t) { return map['ach-' + t.id] === true; }).length;
        A.setText('[data-achg="' + g + '"]', got + ' / ' + list.length);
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
     12b. 支线任务（research/11：33 个，可按章节 / 解锁条件筛选，可勾选完成）
          进度与收集清单共用同一份本机存储（键 quest-<编号>），单独计
     ===================================================================== */
  var REF_LINK = {
    '03': { href: 'visions.html', label: '幻兵图鉴' }, '06': { href: 'bosses.html', label: 'BOSS 与怪物' },
    '07': { href: 'checklist.html#tab-slate', label: '收集清单' }, '09': { href: 'visions.html#awake', label: '幻兵图鉴 · 觉醒' },
    '10': { href: 'equipment.html', label: '装备与能力' }, '11': { href: 'quests.html', label: '支线任务' },
    '竞技场（上）': { href: 'bosses.html#cat-arena', label: '竞技场' }
  };
  var REWARD_LINKS = {
    '幻兵艾美利亚': 'visions.html#v-ameiliya', '幻兵艾琳': 'visions.html#v-ailun', '幻兵维多利亚': 'visions.html#v-weiduoliya',
    '幻兵卡米尔': 'visions.html#v-kamier', '幻兵维鲁赫鲁姆': 'visions.html#v-weiluhelumu', '幻兵夏洛特': 'visions.html#v-xialuote',
    '幻兵彩花': 'visions.html#v-caihua', '幻兽奥丁（结尾加入）': 'espers.html#e-odin'
  };
  function questRewardNode(reward) {
    var span = el('span', null, ['报酬：' + reward]);
    Object.keys(REWARD_LINKS).forEach(function (k) {
      if (reward.indexOf(k) === 0) span.appendChild(el('a', { class: 'lnk lnk--sm', href: REWARD_LINKS[k] }, ['去卡片']));
    });
    return span;
  }

  A.addBoot(function initQuests() {
    var host = byId('quest-list');
    if (!host) return;
    buildCkOnce();
    var Q = ((D.quests11 || {}).quests) || [];
    var q = byId('q-q'), ch = byId('q-ch'), only = byId('q-only'), clear = byId('q-clear'), empty = byId('q-empty');
    var inputs = {};
    var ORDER = [1, 2, 3, 4, 5, 6, 7, 'post', null];
    var rows = [], groups = [];
    ORDER.forEach(function (k) {
      var list = Q.filter(function (x) { return x.chapter === k; });
      if (!list.length) return;
      var label = k === 'post' ? '通关后开放' : k === null ? '未标章节' : '第 ' + k + ' 章';
      var sec = el('section', { class: 'ck-group quest-group', 'data-qgroup': String(k) });
      sec.appendChild(el('h3', { class: 'ck-group__h' }, [el('span', null, [label]), el('span', { 'data-qg': String(k) }, ['0 / ' + list.length])]));
      var ul = el('ul', { class: 'ck-list ck-list--one' });
      list.forEach(function (x) {
        var key = 'quest-' + x.n;
        var input = el('input', { type: 'checkbox', class: 'vh', id: 'ck-' + key, 'data-key': key });
        var box = el('span', { class: 'ck__box', 'aria-hidden': 'true' }, [ico('i-check', 'ico ico--sm')]);
        var nameNode = el('span', { class: 'ck__name' }, ['#' + x.n + ' ']);
        if (x.spoiler) {
          var sp = el('span', { class: 'spoil-inline' }, [x.name]);
          spoilName(sp);
          nameNode.appendChild(sp);
          nameNode.appendChild(el('span', { class: 'tag tag-spoil', title: '部分步骤含剧透，默认模糊' }, ['剧透']));
        } else nameNode.appendChild(document.createTextNode(x.name));
        if (x.character) nameNode.appendChild(el('span', { class: 'tag tag-gold' }, ['角色支线']));
        var chapLabel = x.chapter === 'post' ? '通关后' : x.chapter === null ? '未标章节' : '第 ' + x.chapter + ' 章';
        var meta1 = el('span', { class: 'ck__meta' }, [
          el('span', { class: 'tag' + (x.chapter === 'post' ? ' tag-cyan' : '') }, [chapLabel]),
          x.unlock ? el('span', null, ['前置：' + x.unlock]) : null,
          x.chapter === null && x.note ? el('span', null, [x.chapterText]) : (x.note ? el('span', null, [x.note]) : null)
        ]);
        var meta2 = el('span', { class: 'ck__meta' }, [
          el('span', null, [(x.client ? x.client + ' · ' : '') + x.place]),
          questRewardNode(x.reward)
        ]);
        var label = el('label', { class: 'ck', 'data-key': key }, [input, box, el('span', { class: 'ck__body' }, [nameNode, meta1, meta2])]);
        var li = el('li', { class: 'quest', id: 'q-' + x.n }, [label]);
        ul.appendChild(li);
        var rec = { x: x, li: li, groupSec: sec, hay: [x.name, x.client, x.place, x.chapterText, x.unlock, x.note, x.reward].filter(Boolean).join(' ').toLowerCase() };
        rows.push(rec);
        inputs[key] = A.wireCheck(label, input, key, function () { refresh(true); });
      });
      sec.appendChild(ul);
      host.appendChild(sec);
      groups.push(sec);
    });

    /* 章节下拉：只列有支线的章 + 通关后 + 未标章节 */
    if (ch) {
      ORDER.forEach(function (k) {
        var n = Q.filter(function (x) { return x.chapter === k; }).length;
        if (!n) return;
        ch.appendChild(el('option', { value: k === null ? 'none' : String(k) }, [(k === 'post' ? '通关后开放' : k === null ? '未标章节' : '第 ' + k + ' 章') + '（' + n + '）']));
      });
    }
    var statusTimer = null;
    function refresh(saved) {
      var map = A.readCollection();
      var done = A.countGroup(map, 'quest');
      var pct = A.setBar($('[data-q-bar]'), done, Q.length);
      A.setText('[data-q-pct]', String(pct));
      A.setText('[data-q-done]', String(done));
      A.setText('[data-q-total]', String(Q.length));
      ORDER.forEach(function (k) {
        var list = Q.filter(function (x) { return x.chapter === k; });
        if (!list.length) return;
        var got = list.filter(function (x) { return map['quest-' + x.n] === true; }).length;
        A.setText('[data-qg="' + String(k) + '"]', got + ' / ' + list.length);
      });
      if (saved) {
        var st = $('[data-q-status]');
        if (st) { st.textContent = '已保存到本机'; clearTimeout(statusTimer); statusTimer = setTimeout(function () { st.textContent = ''; }, 2400); }
      }
    }
    function isFiltered() { return !!((q && q.value.trim()) || (ch && ch.value)); }
    function apply() {
      var needle = (q ? q.value : '').trim().toLowerCase();
      var chv = ch ? ch.value : '';
      var onlyOn = !!(only && only.checked);
      var map = A.readCollection();
      var visible = 0;
      rows.forEach(function (r) {
        var ok = (!needle || r.hay.indexOf(needle) >= 0) && (!chv || (r.x.chapter === null ? 'none' : String(r.x.chapter)) === chv);
        r.li.hidden = !ok;
        if (ok && !(onlyOn && map['quest-' + r.x.n] === true)) visible++;
      });
      groups.forEach(function (sec) {
        sec.hidden = $$('.quest:not([hidden])', sec).length === 0;
      });
      A.setText('[data-q-count]', String(visible));
      A.show(empty, visible === 0 && rows.length > 0);
      if (clear) A.show(clear, isFiltered());
    }
    function reset() { if (q) q.value = ''; if (ch) ch.value = ''; if (only) { only.checked = false; host.classList.remove('only-open'); var lab = only.closest('.switch'); if (lab) lab.classList.remove('is-checked'); } apply(); }
    if (q) q.addEventListener('input', apply);
    if (ch) ch.addEventListener('change', apply);
    if (only) only.addEventListener('change', function () {
      host.classList.toggle('only-open', only.checked);
      var lab = only.closest('.switch');
      if (lab) lab.classList.toggle('is-checked', only.checked);
      apply();
    });
    if (clear) clear.addEventListener('click', reset);
    $$('[data-q-clear]').forEach(function (b) { b.addEventListener('click', reset); });
    var resetBtn = byId('q-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      if (!window.confirm('确定要清空 33 个支线任务的完成勾选吗？收集清单里的进度不受影响。')) return;
      var map = A.readCollection();
      Object.keys(map).forEach(function (k) { if (k.indexOf('quest-') === 0) delete map[k]; });
      A.writeCollection(map);
      Object.keys(inputs).forEach(function (k) { inputs[k].set(false); });
      refresh(true);
    });
    var notes = byId('quest-notes');
    if (notes) ((D.quests11 || {}).notes || []).forEach(function (n) { notes.appendChild(el('li', null, [el('span', null, [n])])); });
    var map0 = A.readCollection();
    Object.keys(inputs).forEach(function (k) { inputs[k].set(map0[k] === true); });
    apply();
    refresh();
    if (location.hash && /^#q-\d+$/.test(location.hash)) {
      var t = byId(location.hash.slice(1));
      if (t) t.scrollIntoView({ block: 'center' });
    }
  });

  /* =====================================================================
     12c. 通关与奖杯（research/12）：40 个奖杯、白金路线、可错过要素（没有）、
          三次无法回头、6 个需特殊回去方法的地点、掉落补救、通关后内容
     ===================================================================== */
  A.addBoot(function initEndgame() {
    var host = byId('trophy-hosts');
    if (!host) return;
    var T = D.trophies12 || {};
    var list = T.trophies || [];
    function refNode(ref) {
      var r = REF_LINK[ref];
      return r ? el('a', { href: r.href }, [r.label]) : (ref ? el('span', { class: 'mute' }, [ref]) : el('span', { class: 'mute' }, ['—']));
    }
    function trophyTable(items, cols) {
      var t = el('table', { class: 'table table--trophies' });
      var hr = el('tr');
      cols.forEach(function (c) { hr.appendChild(el('th', { scope: 'col' }, [c])); });
      t.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      items.forEach(function (t2) {
        var tr = el('tr');
        tr.appendChild(el('td', null, cols[0] === '章' ? ['第 ' + t2.chapter + ' 章'] : [t2.name]));
        if (cols[0] === '章') tr.appendChild(el('td', null, [t2.name]));
        else {
          tr.appendChild(el('td', null, [t2.condFull || t2.cond]));
          tr.appendChild(el('td', null, t2.ref ? [refNode(t2.ref)] : [el('span', { class: 'mute' }, ['—'])]));
        }
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      return el('div', { class: 'table-wrap' }, [t]);
    }
    var chap = list.filter(function (t) { return t.group === 'chapter'; });
    var story = list.filter(function (t) { return t.group === 'story'; });
    var other = list.filter(function (t) { return t.group === 'other'; });
    host.appendChild(el('h3', { class: 'sub-h' }, ['章节奖杯', el('span', { class: 'sub-h__n' }, [chap.length + ' 个 · 名称含剧透，点开查看'])]));
    var det = el('details', { class: 'fold', id: 'trophy-chapter-fold' });
    det.appendChild(el('summary', { class: 'spoil__sum' }, [el('span', { class: 'tag tag-spoil' }, ['剧透']), el('span', { class: 'spoil__t' }, ['章节奖杯 · ' + chap.length + ' 个（名称含剧透）']), ico('i-chevron', 'ico spoil__chev')]));
    det.appendChild(el('div', { class: 'spoil__body' }, [trophyTable(chap, ['章', '奖杯'])]));
    host.appendChild(det);
    host.appendChild(el('h3', { class: 'sub-h' }, ['剧情自动获得', el('span', { class: 'sub-h__n' }, [story.length + ' 个'])]));
    host.appendChild(trophyTable(story, ['奖杯', '条件', '参考']));
    host.appendChild(el('h3', { class: 'sub-h' }, ['其它', el('span', { class: 'sub-h__n' }, [other.length + ' 个'])]));
    host.appendChild(trophyTable(other, ['奖杯', '条件', '参考']));

    function table(hostId, head, rows, mapper) {
      var h = byId(hostId);
      if (!h) return;
      var t = el('table', { class: 'table' });
      var hr = el('tr');
      head.forEach(function (c) { hr.appendChild(el('th', { scope: 'col' }, [c])); });
      t.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      rows.forEach(function (r) { tb.appendChild(el('tr', null, mapper(r).map(function (c) { return el('td', null, [c]); }))); });
      t.appendChild(tb);
      h.appendChild(el('div', { class: 'table-wrap' }, [t]));
      h.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));
    }
    var lede = byId('trophy-note');
    if (lede) lede.textContent = '共 ' + list.length + ' 个奖杯（章节 ' + chap.length + ' + 剧情 ' + story.length + ' + 其它 ' + other.length + '），勾选在收集清单的「成就」页签。';
    var pr = byId('plat-route');
    if (pr) (T.platRoute || []).forEach(function (t) {
      var li = el('li');
      li.appendChild(el('span', null, [t]));
      pr.appendChild(li);
    });
    var mn = byId('missable-note');
    if (mn && T.missableNote) mn.appendChild(el('span', null, [T.missableNote]));
    table('missable-host', ['内容', '会不会错过', '说明'], T.missable || [], function (r) { return [el('b', null, [r.item]), el('span', { class: 'tag tag-cyan' }, [r.missable]), r.note]; });
    var ow = byId('oneway-note');
    if (ow && T.oneWayNote) ow.appendChild(el('span', null, [T.oneWayNote]));
    table('oneway-host', ['地点', '时机', '进入前准备'], T.oneWay || [], function (r) { return [el('b', null, [r.place]), r.when, r.prep]; });
    table('return-host', ['地点', '走法'], T.returnMethods || [], function (r) { return [el('b', null, [r.place]), r.how]; });
    var rn = byId('remedy-note');
    if (rn) (T.remedyNotes || []).forEach(function (t) { rn.appendChild(el('li', null, [el('span', null, [t])])); });
    table('remedy-host', ['掉落来源', '补救来源'], T.dropRemedies || [], function (r) {
      var parts = r.drop.split(' → ');
      return [el('b', null, [parts[0]]), el('span', null, [parts[1] ? '掉落：' + parts[1] + ' · ' : '', r.remedy])];
    });
    var pg = byId('postgame-list');
    if (pg) (T.postgame || []).forEach(function (t) { pg.appendChild(el('li', null, [el('span', null, [t])])); });
    var cnt = byId('trophy-count');
    if (cnt) cnt.textContent = String(list.length);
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
    VISIONS.forEach(function (v) {
      add('幻兵', v.name, [v.en, v.ja, v.role, v.origin, '幻兵', v.resonance && v.resonance.name].concat(v.method === 'side' ? ['支线「' + v.quest + '」', v.place] : []), 'visions.html#v-' + v.slug,
        [[v.en, v.ja].filter(Boolean).join(' / '), v.role + ' · ' + v.origin, A.chapterLabel(v)].filter(Boolean).join(' · '));
    });
    ESPERS.forEach(function (e) {
      add('幻兽', e.name, [e.en, e.ja, '幻兽', 'Esper', e.attr ? attrName(e.attr) : null], 'espers.html#e-' + e.slug, '第 ' + e.since + ' 章起 · ' + (e.short || ''));
    });
    (D.characters || []).forEach(function (c) {
      add('角色', c.name, [c.en, c.ja, c.role, '角色'].filter(Boolean), 'characters.html#c-' + c.slug, c.spoiler ? '角色页（剧透折叠）' : [c.role, c.join].filter(Boolean).join(' · '));
    });
    (((D.quests11 || {}).quests) || []).forEach(function (q) {
      add('支线', '#' + q.n + ' ' + q.name, [q.client, q.place, '支线任务', q.reward, q.chapterText].filter(Boolean), 'quests.html#q-' + q.n,
        [q.spoiler ? '剧透' : '', q.chapterText, (q.client ? q.client + ' · ' : '') + q.place, q.reward].filter(Boolean).join(' · '));
    });
    (((D.trophies12 || {}).trophies) || []).forEach(function (t2) {
      if (t2.group === 'chapter') return; /* 章节奖杯名含剧透，不进搜索 */
      add('奖杯', t2.name, [t2.cond, '奖杯', 'trophy'], t2.group === 'story' ? 'endgame.html#trophy-chapter-fold' : 'endgame.html#trophies', t2.cond);
    });
    (D.searchTerms || []).forEach(function (t) { add('术语', t.t, t.alias, t.href, t.sum); });
  });

  /* 所有页面模块都已登记，开始启动 */
  A.run();
})();
