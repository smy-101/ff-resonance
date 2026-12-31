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

  /* ---------- 难度换算（research/22 §一；倍率表在 core.js 的 F.difficulty，app.js 提供 A.diff*） ----------
     普通 = 基准；轻松 / 专家按倍率换算 HP / 破防槽 / 速度并四舍五入，非普通难度标「换算值」。
     单元格用 drawOnDiff 包一层，切换难度时就地重画，不刷新页面。 */
  function diffNormal() { return A.diffIsNormal ? A.diffIsNormal() : true; }
  function dconv(kind, n) {
    if (n == null || n === '') return n;
    var x = typeof n === 'number' ? n : Number(String(n).replace(/,/g, ''));
    if (isNaN(x)) return n;
    return A.diffConv ? A.diffConv(kind, x) : x;
  }
  function diffFrag(kind, n) {
    var frag = document.createDocumentFragment();
    var v = dconv(kind, n);
    frag.appendChild(document.createTextNode(typeof v === 'number' ? fmt(v) : String(v)));
    if (!diffNormal()) { var t = A.diffTag(); if (t) frag.appendChild(t); }
    return frag;
  }
  function drawOnDiff(node, build) {
    function go() {
      var c = build();
      node.textContent = '';
      if (c == null) return;
      if (typeof c === 'string' || typeof c === 'number') node.textContent = String(c);
      else if (Array.isArray(c)) c.forEach(function (x) { if (x == null) return; node.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
      else node.appendChild(c);
    }
    go();
    if (A.diffOn) A.diffOn(go);
    return node;
  }
  /* 列表里的范围文本（多形态取最小–最大），按难度换算 */
  function diffRange(kind, list) {
    var a = list.map(function (x) { return dconv(kind, x); });
    var mn = Math.min.apply(null, a), mx = Math.max.apply(null, a);
    return (mn === mx ? fmt(mn) : fmt(mn) + '–' + fmt(mx)) + (diffNormal() ? '' : '（换算值）');
  }

  /* ---------- 石板碎片定位图（research/24）：game8.jp 每片 1 张游戏截图（日文界面） ----------
     缩略图 loading=lazy、只取 320 变体；点开 <dialog>：先 640 变体，再按需换 1920×1080 / 1000×562 原图。
     弹层可缩放（适应 1× – 4×）：＋ / − / 还原按钮、滚轮、双击（适应 ↔ 2×）、双指捏合、放大后拖动平移（clamp 到图边）、
     键盘 + / - / 0（放大后方向键平移）、Esc 关闭；关闭时重置缩放与平移，焦点回到点开的那张缩略图。
     布局：工具栏固定在上，舞台 + 说明在下方；视口太矮时舞台让出高度（图在舞台里居中留边），说明区自己滚动，
     平移范围按图的实际边界算（16:9 舞台时与原来的 [-(s-1)·边长, 0] 相同）。
     图位 key = slate-shot-<碎片 key>（如 slate-shot-1-3-1），清单与章节页共用同一批图。
     宝箱定位图走同一套弹层与缩略图：图位 key = chest-shot-<章>-<地点序>-<箱序>（如 chest-shot-1-4-5），见 shotThumbEl / openShot。 */
  function slateShotSlot(key) { return 'slate-shot-' + String(key).replace(/^slate-/, ''); }
  function chestShotSlot(key) { return 'chest-shot-' + String(key).replace(/^chest-/, ''); }
  var SHOT_LB = null, SHOT_OPENER = null;
  var SHOT_Z = { s: 1, x: 0, y: 0, min: 1, max: 4, step: 0.5, pointers: {}, drag: null, pinch: null, hires: 0 };
  /* 工具栏的 − / ＋ 用和站内图标同规格的线稿（24 网格、2px 方头描边），不用字体里的加减号 */
  function shotGlyph(d) {
    var s = svg('ico', null, '0 0 24 24');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    s.appendChild(p);
    return s;
  }
  function shotLightbox() {
    if (SHOT_LB) return SHOT_LB;
    var dlg = el('dialog', { class: 'shot-lb', id: 'shot-lb', 'aria-label': '定位图放大' });
    var outBtn = el('button', { type: 'button', class: 'shot-lb__zoom', 'data-zoom': 'out', 'aria-label': '缩小' }, [shotGlyph('M5 12h14')]);
    var pct = el('output', { class: 'shot-lb__pct', 'aria-live': 'polite', 'aria-label': '当前缩放比例' }, ['100%']);
    var inBtn = el('button', { type: 'button', class: 'shot-lb__zoom', 'data-zoom': 'in', 'aria-label': '放大' }, [shotGlyph('M12 5v14M5 12h14')]);
    var resetBtn = el('button', { type: 'button', class: 'shot-lb__zoom shot-lb__zoom--reset', 'data-zoom': 'reset', 'aria-label': '还原缩放' }, ['还原']);
    var origLink = el('a', { class: 'shot-lb__zoom shot-lb__zoom--orig', 'data-zoom': 'orig', target: '_blank', rel: 'noopener', 'aria-label': '查看原图（新窗口打开）' }, ['原图']);
    var close = el('button', { type: 'button', class: 'shot-lb__x', 'aria-label': '关闭' }, [ico('i-close')]);
    var img = el('img', { class: 'shot-lb__img', alt: '', draggable: 'false' });
    var canvas = el('div', { class: 'shot-lb__canvas' }, [img]);
    var stage = el('div', { class: 'shot-lb__stage', tabindex: '0', role: 'group', 'aria-label': '定位图，可缩放查看' }, [canvas]);
    var meta = el('div', { class: 'shot-lb__meta' }, [
      el('p', { class: 'shot-lb__cap' }),
      el('p', { class: 'shot-lb__note' }),
      el('p', { class: 'shot-lb__src' }),
      /* 操作提示按主输入方式二选一显示（CSS：(pointer: coarse), (hover: none)）：触屏 / 鼠标各说各的 */
      el('p', { class: 'shot-lb__hint' }, [
        el('span', { class: 'shot-lb__hint-m' }, ['滚轮或双击缩放，放大后拖动查看；键盘 + − 0 缩放，Esc 或点空白处关闭']),
        el('span', { class: 'shot-lb__hint-t' }, ['双指捏合缩放，放大后拖动查看；点空白处或右上角按钮关闭'])
      ])
    ]);
    dlg.appendChild(el('div', { class: 'shot-lb__in' }, [
      /* 工具栏三组：缩放（− 百分比 ＋）/ 还原与原图 / 关闭。窄屏（320 宽）放不下一排时「还原 / 原图」整组换到第二排，关闭按钮始终留在第一排最右、不被挤出弹层 */
      el('div', { class: 'shot-lb__bar' }, [
        el('div', { class: 'shot-lb__tools', role: 'group', 'aria-label': '缩放' }, [outBtn, pct, inBtn]),
        el('div', { class: 'shot-lb__aux', role: 'group', 'aria-label': '查看' }, [resetBtn, origLink]),
        close
      ]),
      el('div', { class: 'shot-lb__body' }, [stage, meta])
    ]));
    close.addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', shotKey);
    dlg.addEventListener('close', shotClosed);
    outBtn.addEventListener('click', function () { shotZoomTo(SHOT_Z.s - SHOT_Z.step); });
    inBtn.addEventListener('click', function () { shotZoomTo(SHOT_Z.s + SHOT_Z.step); });
    resetBtn.addEventListener('click', function () { shotReset(); });
    stage.addEventListener('wheel', shotWheel, { passive: false });
    stage.addEventListener('dblclick', shotDblClick);
    stage.addEventListener('pointerdown', shotPointerDown);
    stage.addEventListener('pointermove', shotPointerMove);
    stage.addEventListener('pointerup', shotPointerEnd);
    stage.addEventListener('pointercancel', shotPointerEnd);
    window.addEventListener('resize', function () { if (dlg.open) { shotClamp(); shotRender(); } });
    if (window.ResizeObserver) { new ResizeObserver(function () { if (dlg.open) { shotClamp(); shotRender(); } }).observe(stage); }
    document.body.appendChild(dlg);
    SHOT_LB = dlg;
    return dlg;
  }
  function shotBits() {
    var dlg = SHOT_LB;
    return { dlg: dlg, stage: dlg.querySelector('.shot-lb__stage'), canvas: dlg.querySelector('.shot-lb__canvas'), img: dlg.querySelector('.shot-lb__img') };
  }
  /* 画布（舞台去掉 1px 描边，真正被缩放 / 平移的框）的位置与尺寸：按舞台的排版盒子减描边来算、保留小数——
     画布自己带 transform，getBoundingClientRect 量到的是缩放后的框；clientWidth / clientHeight 又会取整 */
  function shotRect() {
    var st = shotBits().stage, r = st.getBoundingClientRect(), cs = getComputedStyle(st);
    var bl = parseFloat(cs.borderLeftWidth) || 0, bt = parseFloat(cs.borderTopWidth) || 0;
    return { left: r.left + bl, top: r.top + bt, width: r.width - bl - (parseFloat(cs.borderRightWidth) || 0), height: r.height - bt - (parseFloat(cs.borderBottomWidth) || 0) };
  }
  /* 图在画布里按 object-fit: contain 适应后的位置：fw × fh 与左上角偏移 (ox, oy)；16:9 舞台里正好铺满（ox = oy = 0） */
  function shotFit() {
    var r = shotRect(), sw = r.width, sh = r.height, b = shotBits();
    if (!sw || !sh) return null;
    var iw = b.img.naturalWidth || parseFloat(b.img.getAttribute('width')) || 16;
    var ih = b.img.naturalHeight || parseFloat(b.img.getAttribute('height')) || 9;
    var fw = Math.min(sw, sh * iw / ih), fh = fw * ih / iw;
    if (sw - fw < 2) { fw = sw; }   /* 差不到 2px（描边造成的零点几像素）就当铺满，不留缝 */
    if (sh - fh < 2) { fh = sh; }
    return { sw: sw, sh: sh, fw: fw, fh: fh, ox: (sw - fw) / 2, oy: (sh - fh) / 2 };
  }
  /* 平移范围：缩放后的图必须盖住舞台——比舞台大就贴边，比舞台小就居中 */
  function shotClamp() {
    var f = shotFit(); if (!f) return;
    var s = SHOT_Z.s, w = s * f.fw, h = s * f.fh;
    var left = SHOT_Z.x + s * f.ox, top = SHOT_Z.y + s * f.oy;
    left = w >= f.sw - .5 ? Math.max(f.sw - w, Math.min(0, left)) : (f.sw - w) / 2;
    top = h >= f.sh - .5 ? Math.max(f.sh - h, Math.min(0, top)) : (f.sh - h) / 2;
    SHOT_Z.x = left - s * f.ox;
    SHOT_Z.y = top - s * f.oy;
  }
  function shotRender() {
    if (!SHOT_LB) return;
    var b = shotBits();
    b.canvas.style.transform = 'translate3d(' + SHOT_Z.x.toFixed(1) + 'px,' + SHOT_Z.y.toFixed(1) + 'px,0) scale(' + SHOT_Z.s.toFixed(3) + ')';
    b.stage.classList.toggle('is-zoomed', SHOT_Z.s > 1.005);
    b.dlg.setAttribute('data-scale', SHOT_Z.s.toFixed(2));
    b.dlg.setAttribute('data-pan', Math.round(SHOT_Z.x) + ',' + Math.round(SHOT_Z.y));
    b.dlg.querySelector('.shot-lb__pct').textContent = Math.round(SHOT_Z.s * 100) + '%';
    var outBtn = b.dlg.querySelector('[data-zoom="out"]'), inBtn = b.dlg.querySelector('[data-zoom="in"]'), resetBtn = b.dlg.querySelector('[data-zoom="reset"]');
    var atMin = SHOT_Z.s <= SHOT_Z.min + 0.001;
    outBtn.disabled = atMin;
    resetBtn.disabled = atMin && Math.abs(SHOT_Z.x) < 0.5 && Math.abs(SHOT_Z.y) < 0.5;
    inBtn.disabled = SHOT_Z.s >= SHOT_Z.max - 0.001;
  }
  function shotZoomTo(ns, pt) {
    var r = shotRect(); var sw = r.width || 1, sh = r.height || 1;
    ns = Math.max(SHOT_Z.min, Math.min(SHOT_Z.max, ns));
    var ax = pt ? pt.x : sw / 2, ay = pt ? pt.y : sh / 2;
    var wx = (ax - SHOT_Z.x) / SHOT_Z.s, wy = (ay - SHOT_Z.y) / SHOT_Z.s;
    SHOT_Z.s = ns;
    SHOT_Z.x = ax - wx * ns; SHOT_Z.y = ay - wy * ns;
    shotClamp(); shotRender();
  }
  function shotReset() { SHOT_Z.s = SHOT_Z.min; SHOT_Z.x = 0; SHOT_Z.y = 0; shotClamp(); shotRender(); }
  function shotLocal(e) {
    var r = shotRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function shotPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    var b = shotBits(); var p = shotLocal(e);
    SHOT_Z.pointers[e.pointerId] = p;
    var ids = Object.keys(SHOT_Z.pointers);
    if (ids.length === 1) {
      SHOT_Z.drag = { id: e.pointerId, x: p.x, y: p.y, ox: SHOT_Z.x, oy: SHOT_Z.y, moved: false };
      SHOT_Z.pinch = null;
      if (SHOT_Z.s > 1.005) b.stage.classList.add('is-dragging');
    } else if (ids.length === 2) {
      SHOT_Z.drag = null; b.stage.classList.remove('is-dragging');
      var a = SHOT_Z.pointers[ids[0]], c = SHOT_Z.pointers[ids[1]];
      var mid = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 };
      SHOT_Z.pinch = { d0: Math.max(1, Math.hypot(a.x - c.x, a.y - c.y)), s0: SHOT_Z.s, wx: (mid.x - SHOT_Z.x) / SHOT_Z.s, wy: (mid.y - SHOT_Z.y) / SHOT_Z.s };
    }
    var isTouch = e.pointerType === 'touch' || e.pointerType === 'pen';
    if (ids.length > 1 || SHOT_Z.s > 1.005 || isTouch) { try { b.stage.setPointerCapture(e.pointerId); } catch (err) { /* 合成事件没有指针捕获 */ } }
    if (ids.length > 1) e.preventDefault();
  }
  function shotPointerMove(e) {
    if (!SHOT_Z.pointers || !Object.prototype.hasOwnProperty.call(SHOT_Z.pointers, e.pointerId)) return;
    var p = shotLocal(e);
    SHOT_Z.pointers[e.pointerId] = p;
    var ids = Object.keys(SHOT_Z.pointers);
    if (ids.length === 2 && SHOT_Z.pinch) {
      var a = SHOT_Z.pointers[ids[0]], c = SHOT_Z.pointers[ids[1]];
      var d = Math.max(1, Math.hypot(a.x - c.x, a.y - c.y));
      var mid = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 };
      var ns = Math.max(SHOT_Z.min, Math.min(SHOT_Z.max, SHOT_Z.pinch.s0 * d / SHOT_Z.pinch.d0));
      SHOT_Z.s = ns; SHOT_Z.x = mid.x - SHOT_Z.pinch.wx * ns; SHOT_Z.y = mid.y - SHOT_Z.pinch.wy * ns;
      shotClamp(); shotRender(); e.preventDefault(); return;
    }
    if (SHOT_Z.drag && SHOT_Z.drag.id === e.pointerId) {
      var dx = p.x - SHOT_Z.drag.x, dy = p.y - SHOT_Z.drag.y;
      if (Math.hypot(dx, dy) > 3) SHOT_Z.drag.moved = true;
      if (SHOT_Z.drag.moved && SHOT_Z.s > 1.005) {
        SHOT_Z.x = SHOT_Z.drag.ox + dx; SHOT_Z.y = SHOT_Z.drag.oy + dy;
        shotClamp(); shotRender(); e.preventDefault();
      }
    }
  }
  function shotPointerEnd(e) {
    if (!Object.prototype.hasOwnProperty.call(SHOT_Z.pointers, e.pointerId)) return;
    delete SHOT_Z.pointers[e.pointerId];
    var b = shotBits();
    try { b.stage.releasePointerCapture(e.pointerId); } catch (err) {}
    var ids = Object.keys(SHOT_Z.pointers);
    if (ids.length < 2) SHOT_Z.pinch = null;
    if (ids.length === 0) { SHOT_Z.drag = null; b.stage.classList.remove('is-dragging'); }
    else if (ids.length === 1) {
      var rest = SHOT_Z.pointers[ids[0]];
      SHOT_Z.drag = { id: +ids[0], x: rest.x, y: rest.y, ox: SHOT_Z.x, oy: SHOT_Z.y, moved: true };
    }
  }
  function shotDblClick(e) {
    var p = shotLocal(e);
    if (SHOT_Z.s > 1.005) shotReset(); else shotZoomTo(2, p);
  }
  function shotWheel(e) {
    e.preventDefault();
    if (!e.deltaY) return;
    var dy = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    shotZoomTo(SHOT_Z.s * Math.exp(-dy * 0.002), shotLocal(e));
  }
  function shotKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    if (k === '+' || k === '=' || k === 'Add') { e.preventDefault(); shotZoomTo(SHOT_Z.s + SHOT_Z.step); }
    else if (k === '-' || k === '_' || k === 'Subtract') { e.preventDefault(); shotZoomTo(SHOT_Z.s - SHOT_Z.step); }
    else if (k === '0') { e.preventDefault(); shotReset(); }
    else if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') {
      if (SHOT_Z.s > 1.005) {
        e.preventDefault();
        var d = e.shiftKey ? 120 : 40;
        if (k === 'ArrowLeft') SHOT_Z.x += d; else if (k === 'ArrowRight') SHOT_Z.x -= d;
        else if (k === 'ArrowUp') SHOT_Z.y += d; else SHOT_Z.y -= d;
        shotClamp(); shotRender();
      }
    }
  }
  function shotClosed() {
    SHOT_Z.hires++;
    SHOT_Z.s = 1; SHOT_Z.x = 0; SHOT_Z.y = 0; SHOT_Z.pointers = {}; SHOT_Z.drag = null; SHOT_Z.pinch = null;
    document.documentElement.classList.remove('shot-lb-open');
    var b = shotBits();
    b.stage.classList.remove('is-zoomed', 'is-dragging');
    b.canvas.style.transform = '';
    b.img.removeAttribute('src'); b.img.removeAttribute('srcset'); b.img.removeAttribute('data-hires');
    b.dlg.removeAttribute('data-hires'); b.dlg.setAttribute('data-scale', '1.00'); b.dlg.setAttribute('data-pan', '0,0');
    b.dlg.querySelector('.shot-lb__pct').textContent = '100%';
    /* 焦点回到点开的缩略图：浏览器自己也会还焦点，但触屏点按钮不聚焦（Safari），这里显式还回去且不滚动 */
    var op = SHOT_OPENER; SHOT_OPENER = null;
    if (op && document.contains(op)) { try { op.focus({ preventScroll: true }); } catch (err) { op.focus(); } }
  }
  function openSlateShot(key, label, note, opener) { openShot(slateShotSlot(key), label, note, opener); }
  /* 按图位 key 打开定位图（石板碎片 / 宝箱共用）：先放压缩版，原图到了再换 */
  /* 「<名字> 的<图>」：名字以括号结尾时不再空格（「暗黑巴哈姆特（ダークバハムート）的战斗截图」），其余保留原来的空格 */
  function shotAlt(name, kind) { return name + (/）$/.test(name) ? '的' : ' 的') + kind; }
  function openShot(slot, label, note, opener, opt) {
    var im = A.imageFor(slot);
    if (!im) return;
    var dlg = shotLightbox();
    var b = shotBits();
    var token = ++SHOT_Z.hires;
    SHOT_OPENER = opener || null;
    /* kind / name（可选，opt）：弹层里说的「这是什么图」——石板 / 宝箱定位图是默认；怪物图鉴传「战斗截图」和怪物名（2026-12-31 第二十五轮审查） */
    var kind = (opt && opt.kind) || '定位图', name = (opt && opt.name) || label;
    b.img.alt = shotAlt(name, kind) + '（日文界面）';
    dlg.setAttribute('aria-label', kind + '放大');
    b.stage.setAttribute('aria-label', kind + '，可缩放查看');
    b.img.removeAttribute('srcset'); b.img.removeAttribute('data-hires');
    b.dlg.removeAttribute('data-hires');
    b.img.src = im.src;
    b.img.setAttribute('width', String(im.w)); b.img.setAttribute('height', String(im.h));
    b.dlg.querySelector('.shot-lb__cap').textContent = label;
    b.dlg.querySelector('.shot-lb__note').textContent = note || '';
    b.dlg.querySelector('.shot-lb__src').textContent = im.credit || '截图：game8.jp（日文界面）';
    var orig = b.dlg.querySelector('[data-zoom="orig"]');
    if (im.orig) orig.href = im.orig; else orig.removeAttribute('href');
    SHOT_Z.s = 1; SHOT_Z.x = 0; SHOT_Z.y = 0; SHOT_Z.pointers = {}; SHOT_Z.drag = null; SHOT_Z.pinch = null;
    document.documentElement.classList.add('shot-lb-open');
    if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
    shotRender();
    try { b.stage.focus({ preventScroll: true }); } catch (err) { b.stage.focus(); }
    if (im.orig) {
      var hi = new Image();
      hi.onload = function () {
        if (token !== SHOT_Z.hires || !dlg.open) return;
        b.img.src = im.orig;
        b.img.setAttribute('width', String(hi.naturalWidth || im.w));
        b.img.setAttribute('height', String(hi.naturalHeight || im.h));
        dlg.setAttribute('data-hires', '1');
      };
      hi.onerror = function () {};
      hi.src = im.orig;
    }
  }
  function slateThumbEl(key, label, note) { return shotThumbEl(slateShotSlot(key), label, note); }
  /* 按图位 key 生成定位图缩略图（石板碎片 / 宝箱共用）：有图 = 懒加载缩略图按钮 + 点开放大；
     没图 = 一枚不可点的小标「定位图待补」（不是按钮、不进 Tab 顺序；保留 data-slot 给图位清单） */
  function shotThumbEl(slot, label, note, opt) {
    var im = A.imageFor(slot);
    if (!im) return el('span', { class: 'slate-thumb slate-thumb--ph', 'data-slot': slot, 'data-size': '640x360', title: '定位图待补：' + label, 'aria-hidden': 'true' }, [ico('i-picture', 'ico ico--sm'), '定位图待补']);
    var kind = (opt && opt.kind) || '定位图', name = (opt && opt.name) || label;
    var btn = el('button', { type: 'button', class: 'slate-thumb ph ph--img', 'data-slot': slot, 'data-size': im.w + 'x' + im.h,
      'aria-label': '放大' + kind + '：' + name });
    btn.setAttribute('data-credit', im.credit || '');
    var thumb = im.srcset && im.srcset.length ? im.srcset[im.srcset.length - 1][0] : im.src;
    btn.appendChild(el('img', { src: thumb, width: String(im.w), height: String(im.h), alt: shotAlt(name, kind) + '缩略图（日文界面）', loading: 'lazy', decoding: 'async' }));
    btn.appendChild(el('span', { class: 'ph__credit sr-only', 'aria-hidden': 'true' }, [im.credit || '']));
    btn.addEventListener('click', function () { openShot(slot, label, note, btn, opt); });
    return btn;
  }
  /* 宝箱（research/25）那一行共用的两段，章节页「宝箱」卡与收集清单「宝箱」页签都用：
     chestLabel = 无障碍名称；chestTextEl = 内容物 ×数量 + 走法 + 标记（可错过 / 一次性区域 / 走法待补——三种标记文字、颜色、实虚线都不同，不靠颜色单独区分） */
  function chestLabel(p, x) {
    return '第 ' + p.chapter + ' 章 ' + (p.region === '水晶塔' ? '' : p.region + ' · ') + p.place + ' 第 ' + x.n + ' 个宝箱（' + x.item + (x.qty > 1 ? '×' + x.qty : '') + '）';
  }
  function chestTextEl(p, x) {
    var span = el('span', { class: 'slate-place__txt col-chests__txt' });
    span.appendChild(el('b', { class: 'col-chests__item' }, [x.item + (x.qty > 1 ? '×' + x.qty : '')]));
    span.appendChild(document.createTextNode('：' + (x.note || '位置待补')));
    if (x.miss) span.appendChild(el('span', { class: 'tag tag--miss' }, ['可错过']));
    if (x.once) span.appendChild(el('span', { class: 'tag tag--once' }, ['一次性区域']));
    if (x.tbd) span.appendChild(el('span', { class: 'tag tag--tbd' }, ['走法待补']));
    return span;
  }
  /* 一处地点一个定位截图都没有（忘却之宫 25、第 2 章开头海滩 2 …）：地点下只写一句「没有定位截图」，每行不再重复挂「定位图待补」小标
     （图位节点仍在，只是不显示，图位清单照旧导出） */
  var CHEST_NOSHOT = '没有定位截图，按走法找。';
  function chestPlaceNoShot(p) { return p.chests.every(function (x) { return !A.imageFor(chestShotSlot(p.key + '-' + x.n)); }); }
  /* 野外道具（research/26）：世界地图闪光拾取点 —— 勾选键 field-<章>-<地区序>-<序号>，定位图位 field-shot-<章>-<地区序>-<序号> */
  function fieldShotSlot(key) { return 'field-shot-' + String(key).replace(/^field-/, ''); }
  function fieldLabel(r, x) {
    /* 无障碍名称 / 弹层图注 / 勾选格 title：需要飞空艇的也写进去（行里的金色小标在勾选格外面，读屏只读得到格子自己的文字） */
    return '第 ' + r.chapter + ' 章 ' + r.region + ' 第 ' + x.n + ' 个野外道具（' + x.item + (x.qty > 1 ? '×' + x.qty : '') + '）' + (x.airship ? '，需要飞空艇' : '');
  }
  function fieldTextEl(r, x) {
    var span = el('span', { class: 'slate-place__txt col-chests__txt' });
    span.appendChild(el('b', { class: 'col-chests__item' }, [x.item + (x.qty > 1 ? '×' + x.qty : '')]));
    if (x.airship) span.appendChild(el('span', { class: 'tag tag--once' }, ['需要飞空艇']));
    return span;
  }
  function fieldThumbEl(r, x) {
    /* 弹层里的一句说明（与页签说明同一口径）：这是什么、怎么捡；需要飞空艇的多一句 */
    var note = '世界地图上的闪光拾取点，走近按 A 调查；每个只能拾取一次。' + (x.airship ? '需要飞空艇：第 5 章拿到飞空艇后才到得了。' : '');
    return shotThumbEl(fieldShotSlot(r.key + '-' + x.n), fieldLabel(r, x), note, { kind: '定位图', name: r.region + ' 第 ' + x.n + ' 个 · ' + x.item + (x.qty > 1 ? '×' + x.qty : '') + (x.airship ? '（需要飞空艇）' : '') });
  }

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
    tr.appendChild(drawOnDiff(el('td', { class: 'tn' }), function () {
      if (b.noData || !b.gauge) return tbd();
      return b.gaugeNum != null ? diffFrag('br', b.gaugeNum) : b.gauge;
    }));
    var dgr = el('td', null, [b.noData ? tbd() : (b.danger.length ? b.danger.join('、') : mute())]);
    /* 危险行动列下面附「会施加的异常」（research/15 §七），方便进洞窟前换饰品 */
    var stsTr = statusesOfBoss(b);
    if (stsTr.length) {
      var stl = el('small', { class: 'boss-status' });
      stl.appendChild(el('span', { class: 'boss-status__lbl' }, ['会施加：']));
      stsTr.forEach(function (k) { stl.appendChild(el('span', { class: 'tag-status--' + k }, [STATUS_NAME[k] || k])); });
      dgr.appendChild(stl);
    }
    tr.appendChild(dgr);
    if (opts.place) tr.appendChild(el('td', null, [b.place ? el('span', null, [b.place]) : tbd('地点待采')]));
    if (opts.hp) tr.appendChild(drawOnDiff(el('td', { class: 'tn' }), function () {
      if (b.noData || !b.hp) return tbd();
      var f = document.createDocumentFragment();
      f.appendChild(diffFrag('hp', b.hp));
      if (b.hp2) { f.appendChild(document.createTextNode(' → ')); f.appendChild(diffFrag('hp', b.hp2)); }
      return f;
    }));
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
  /* 个别首领头图的图注不写死 BOSS 原名（官方截图只是演出画面） */
  var BOSS_ALT = {
    'ch8-2': '官方截图 · 暗色翼兽演出',
    'ch8-7': '截图：混沌之暗第一形态（骷髅本体与双手，右手在再生）',
    'ch8-8': '截图：混沌之暗第一形态（双手 BREAK 中，左手在左侧）',
    'ch4-6': '截图：拉扎罗夫战中的三具实验体（绿色恶魔形为实验体 9 号）'
  };
  function bossCard(b) {
    var cid = 'b-' + b.id;
    var card = el('article', { class: 'boss-card corner', id: cid, 'aria-labelledby': cid + '-title' });
    card.appendChild(el('figure', { class: 'boss-card__fig' }, [
      A.phEl({ key: 'boss-' + b.id, type: '首领截图待补', size: '16:9 · 800×450', label: BOSS_ALT[b.id] || (b.name + ' 首领截图'), alt: BOSS_ALT[b.id] || b.name })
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
    var hp = drawOnDiff(el('dd'), function () {
      if (b.noData) return tbd();
      if (b.hp && b.hp2) { var f = document.createDocumentFragment(); f.appendChild(diffFrag('hp', b.hp)); f.appendChild(el('small', null, [' → '])); f.appendChild(diffFrag('hp', b.hp2)); return f; }
      if (b.hp) return diffFrag('hp', b.hp);
      return tbd('HP 待采集');
    });
    body.appendChild(el('dl', { class: 'boss-card__stats' }, [
      el('div', { class: 'boss-card__stat' }, [el('dt', null, ['等级']), lv]),
      el('div', { class: 'boss-card__stat' }, [el('dt', null, ['HP']), hp]),
      el('div', { class: 'boss-card__stat boss-card__stat--wide' }, [el('dt', null, ['弱点']), weakCell(b)]),
      el('div', { class: 'boss-card__stat boss-card__stat--wide' }, [el('dt', null, ['耐性 / 吸收 / 无效']), otherCell(b)]),
      el('div', { class: 'boss-card__stat' }, [el('dt', null, ['破防槽']), drawOnDiff(el('dd'), function () { return b.noData || !b.gauge ? tbd() : (b.gaugeNum != null ? diffFrag('br', b.gaugeNum) : b.gauge); })]),
      el('div', { class: 'boss-card__stat' }, [el('dt', null, ['危险行动']), el('dd', { class: 'boss-card__danger' }, [b.noData ? tbd() : (b.danger.length ? b.danger.join('、') : '—')])])
    ]));
    var tips = (b.tips || []).slice();
    if (!tips.length) tips.push('打法要点待补。先看弱点与危险行动；出大招前要么破防打断，要么防御。');
    body.appendChild(el('ul', { class: 'boss-card__tips' }, tips.map(function (t) { return el('li', null, [t]); })));
    /* 打法要点（research/19 的自写要点，按名字关联；合并条目与再战按文中写法显示） */
    var t19 = ((D.tips19 || {}).byBoss || {})[b.id];
    if (t19) {
      var tb = el('div', { class: 'boss-tips', id: 'b-' + b.id + '-tips' });
      tb.appendChild(el('h4', { class: 'boss-tips__h' }, [el('span', null, ['打法要点']), t19.meta ? el('small', null, [t19.meta]) : null, el('span', { class: 'tag tag-cyan', title: '要点的分组，按原文的写法' }, [t19.group])]));
      tb.appendChild(el('ul', { class: 'boss-tips__list' }, t19.tips.map(function (t) { return el('li', null, [t]); })));
      body.appendChild(tb);
    }
    var foot = el('p', { class: 'boss-card__tags' });
    var kind = bossKind(b);
    if (isSpoiler(b)) foot.appendChild(el('span', { class: 'tag tag-spoil' }, ['剧透']));
    foot.appendChild(el('span', { class: 'tag ' + kind.cls }, [kind.label]));
    if (b.reward) foot.appendChild(el('span', { class: 'tag tag-cyan', title: '魔石来源表「击倒报酬」列' }, ['报酬 ' + b.reward]));
    /* 会施加的异常（research/15 §七 最早出现的首领名单；只对名字完全一致的首领） */
    var sts = statusesOfBoss(b);
    if (sts.length) {
      var stTag = el('span', { class: 'tag tag-status' });
      stTag.appendChild(el('span', { class: 'tag-status__lbl' }, ['会施加']));
      sts.forEach(function (k) { stTag.appendChild(el('span', { class: 'tag-status--' + k }, [STATUS_NAME[k] || k])); });
      stTag.title = '来自状态异常速查的「谁会施加」';
      foot.appendChild(stTag);
    }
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
    var h = el('h2', { id: id }, [title]);
    return el('div', { class: 'section__head' }, [h, sub ? el('p', { class: 'section__sub' }, [sub]) : null, extra || null]);
  }
  function pageHead(o) {
    var page = thisPage();
    var h = el('header', { class: 'page-head' });
    if (page) h.appendChild(crumbsEl(page, o.crumbs));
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
      /* 个别步骤用官方世界地图气氛示意（不是该步骤的实机截图），图注写明 */
      var stepNote = STEP_SHOT_NOTE[c.n + '-' + num] || '';
      detail.appendChild(A.shotEl({
        key: 'step-' + c.n + '-' + num, type: info.shot || '步骤截图待补', size: '16:9 · 960×540',
        label: '第 ' + (idx + 1) + ' 步「' + bare + '」的游戏画面',
        alt: stepNote || ('第 ' + c.n + ' 章第 ' + (idx + 1) + ' 步「' + bare + '」的游戏画面截图'),
        cap: '第 ' + num + ' 步 · ' + bare + (s.part ? '（' + s.part + '）' : '') + (stepNote ? ' · ' + stepNote : '')
      }));
      det.appendChild(detail);
      ol.appendChild(el('li', { class: 'step', id: 'step-' + num }, [det]));
    });
    host.appendChild(ol);
  }

  /* 步骤截图位：用气氛示意图的少数步骤（官方世界地图，不是实机截图）——图注与 alt 写清「官方截图 · 世界地图（气氛示意）」 */
  var STEP_SHOT_NOTE = { '6-16': '官方截图 · 世界地图（气氛示意）', '7-09': '官方截图 · 世界地图（气氛示意）' };

  function renderChapterCollect(host, c) {
    host.textContent = '';
    var grid = el('div', { class: 'collect-grid collect-grid--3' });
    /* 宝箱（research/25）：按 地区 → 地点，每个宝箱一行 = 编号 + 内容物与走法 + 定位截图（没截图的只写走法 + 一枚「定位图待补」小标）；
       和石板碎片卡一样通栏、单列（章节页的主栏只有 630px 左右，分两栏时每栏不到 300px，缩略图一占说明就只剩十来个字一行，
       地区标题还会和它的地点分到两栏）；一处地点超过 12 个（只有忘却之宫）折起来，免得第 1 章的卡太长 */
    var chestPlaces = (((D.chests25 || {}).places) || []).filter(function (p) { return p.chapter === c.n && p.chests && p.chests.length; });
    if (chestPlaces.length) {
      var chestN = chestPlaces.reduce(function (a, p) { return a + p.chests.length; }, 0);
      var chestMiss = chestPlaces.reduce(function (a, p) { return a + p.chests.filter(function (x) { return x.miss; }).length; }, 0);
      var chestCard = el('article', { class: 'panel col-card col-card--chests', id: 'ch-chests' });
      chestCard.appendChild(el('h3', { class: 'col-card__title' }, ['宝箱', el('small', { class: 'col-card__n' }, [chestN + ' 个 · ' + chestPlaces.length + ' 处地点' + (chestMiss ? ' · 可错过 ' + chestMiss : '')])]));
      var cl = el('div', { class: 'col-slate col-chests' });
      var cByRegion = {};
      chestPlaces.forEach(function (p) { (cByRegion[p.region] = cByRegion[p.region] || []).push(p); });
      Object.keys(cByRegion).forEach(function (r) {
        var grp = el('div', { class: 'col-slate__region' });
        if (chestPlaces.length > 1) grp.appendChild(el('p', { class: 'col-slate__r' }, [r]));
        cByRegion[r].forEach(function (p) {
          var blk = el('div', { class: 'col-slate__place' });
          var head = el('p', { class: 'col-slate__p' }, [el('b', null, [p.place]), el('small', null, ['×' + p.chests.length])]);
          var noShot = chestPlaceNoShot(p);
          var ol = el('ol', { class: 'col-slate__notes' + (noShot ? ' is-noshot' : ''), 'data-chest-place': p.key });
          p.chests.forEach(function (x) {
            var lab = chestLabel(p, x);
            ol.appendChild(el('li', { class: 'has-thumb' + (x.miss ? ' is-miss' : ''), 'data-chest-n': String(x.n) }, [
              el('span', { class: 'col-slate__n', 'aria-hidden': 'true' }, [String(x.n)]),
              chestTextEl(p, x),
              shotThumbEl(chestShotSlot(p.key + '-' + x.n), lab, x.note)
            ]));
          });
          if (p.chests.length > 12) {
            /* 折起来：地点名 + 个数当标题，地点说明直接放在摘要行里（不点开也知道里面是什么、为什么折着），里面是逐个宝箱 */
            var det = el('details', { class: 'fold col-chests__fold' });
            det.appendChild(el('summary', { class: 'spoil__sum' }, [
              el('span', { class: 'col-chests__sumt' }, [el('b', null, [p.place]), el('small', null, [p.chests.length + ' 个宝箱 · 展开逐个看'])]),
              el('span', { class: 'col-chests__sumd' }, [p.note || '']),
              ico('i-chevron', 'ico spoil__chev')
            ]));
            var body = el('div', { class: 'spoil__body' });
            if (noShot) body.appendChild(el('p', { class: 'col-chests__noshot' }, [CHEST_NOSHOT]));
            body.appendChild(ol);
            det.appendChild(body);
            blk.appendChild(det);
          } else {
            blk.appendChild(head);
            if (p.note) blk.appendChild(el('p', { class: 'col-chests__note' }, [p.note]));
            if (noShot) blk.appendChild(el('p', { class: 'col-chests__note col-chests__noshot' }, [CHEST_NOSHOT]));
            blk.appendChild(ol);
          }
          grp.appendChild(blk);
        });
        cl.appendChild(grp);
      });
      cl.appendChild(el('p', { class: 'col-slate__src' }, ['定位截图：game8.jp（日文界面），点缩略图可放大对照；没截图的只写走法。「可错过」= 错过就拿不到，「一次性区域」= 之后回不去；1 楼最西端宝物库的 3 个要再访王都、城堡复兴后才进得去（不算可错过）。']));
      chestCard.appendChild(cl);
      chestCard.appendChild(el('a', { class: 'btn btn-text', href: 'checklist.html#tab-chest' }, ['去收集清单勾选宝箱', ico('i-chevron-r', 'ico ico--sm')]));
      grid.appendChild(chestCard);
    }
    /* 野外道具（research/26）：本章地区的世界地图闪光拾取点；单独一张通栏卡（和宝箱卡同样是单列列表），默认折起来免得页面太长 */
    var fRegs = (((D.field26 || {}).regions) || []).filter(function (r) { return r.chapter === c.n; });
    if (fRegs.length) {
      var fN = fRegs.reduce(function (a, r) { return a + r.items.length; }, 0);
      var fAir = fRegs.reduce(function (a, r) { return a + r.items.filter(function (x) { return x.airship; }).length; }, 0);
      var fCard = el('article', { class: 'panel col-card col-card--fields', id: 'ch-fields' });
      fCard.appendChild(el('h3', { class: 'col-card__title' }, ['野外道具', el('small', { class: 'col-card__n' }, [fN + ' 个 · ' + fRegs.length + ' 个地区' + (fAir ? ' · 需要飞空艇 ' + fAir : '')])]));
      var fDet = el('details', { class: 'fold col-fields__fold' });
      fDet.appendChild(el('summary', { class: 'spoil__sum' }, [
        el('span', { class: 'col-chests__sumt' }, [el('b', null, ['世界地图闪光拾取点']), el('small', null, [fN + ' 个 · 展开逐个看'])]),
        el('span', { class: 'col-chests__sumd' }, [fRegs.map(function (r) { return r.region + ' ' + r.items.length; }).join(' · ')]),
        ico('i-chevron', 'ico spoil__chev')
      ]));
      var fBody = el('div', { class: 'spoil__body' });
      var fWrap = el('div', { class: 'col-slate col-fields' });
      fRegs.forEach(function (r) {
        var grp = el('div', { class: 'col-slate__region' });
        grp.appendChild(el('p', { class: 'col-slate__r' }, [r.region]));
        var blk = el('div', { class: 'col-slate__place' });
        var ol = el('ol', { class: 'col-slate__notes', 'data-field-notes': r.key });
        r.items.forEach(function (x) {
          ol.appendChild(el('li', { class: 'has-thumb' + (x.airship ? ' is-air' : '') }, [
            el('span', { class: 'col-slate__n', 'aria-hidden': 'true' }, [String(x.n)]),
            fieldTextEl(r, x),
            fieldThumbEl(r, x)
          ]));
        });
        blk.appendChild(ol);
        grp.appendChild(blk);
        fWrap.appendChild(grp);
      });
      fWrap.appendChild(el('p', { class: 'col-slate__src' }, ['定位截图：game8.jp（日文界面），点缩略图可放大看闪光点位置。每个只能拾取一次、全部不会错过；「需要飞空艇」要第 5 章拿到飞空艇后才到得了。']));
      fBody.appendChild(fWrap);
      fDet.appendChild(fBody);
      fCard.appendChild(fDet);
      fCard.appendChild(el('a', { class: 'btn btn-text', href: 'checklist.html#tab-field' }, ['去收集清单勾选野外道具', ico('i-chevron-r', 'ico ico--sm')]));
      grid.appendChild(fCard);
    }
    /* 石板 */
    var places = ((D.slate || {}).places || []).filter(function (p) { return p.chapter === c.n; });
    var slateCard = el('article', { class: 'panel col-card col-card--slate' });
    slateCard.appendChild(el('h3', { class: 'col-card__title' }, ['石板碎片', el('small', { class: 'col-card__n' }, [(SLATE_SUB[c.n] || 0) + ' 个 · ' + places.length + ' 处地点'])]));
    var sl = el('div', { class: 'col-slate' });
    if (places.length) {
      var byRegion = {};
      places.forEach(function (p) { (byRegion[p.region] = byRegion[p.region] || []).push(p); });
      Object.keys(byRegion).forEach(function (r) {
        var grp = el('div', { class: 'col-slate__region' });
        if (r !== '水晶塔') grp.appendChild(el('p', { class: 'col-slate__r' }, [r]));
        byRegion[r].forEach(function (p) {
          var blk = el('div', { class: 'col-slate__place' });
          blk.appendChild(el('p', { class: 'col-slate__p' }, [el('b', null, [p.place]), el('small', null, ['×' + p.count])]));
          /* 每片一行：编号（与收集清单里的格子同号）+ 位置说明 + 定位截图缩略图（懒加载，点开放大） */
          var ol = el('ol', { class: 'col-slate__notes' });
          (p.notes || []).forEach(function (t, idx) {
            var n = idx + 1;
            ol.appendChild(el('li', { class: 'has-thumb' }, [
              el('span', { class: 'col-slate__n', 'aria-hidden': 'true' }, [String(n)]),
              el('span', { class: 'col-slate__txt' }, [t]),
              slateThumbEl(p.key + '-' + n, r + ' · ' + p.place + ' 第 ' + n + ' 个石板碎片', t)
            ]));
          });
          blk.appendChild(ol);
          grp.appendChild(blk);
        });
        sl.appendChild(grp);
      });
      if (places.some(function (p) { return (p.notes || []).length; })) sl.appendChild(el('p', { class: 'col-slate__src' }, ['定位截图：game8.jp（日文界面），点缩略图可放大对照。']));
    } else sl.appendChild(el('p', { class: 'is-tbd' }, ['分布待补']));
    var cum = ((D.slate || {}).byChapter || []).filter(function (x) { return x.chapter === c.n; })[0];
    if (cum) sl.appendChild(el('p', { class: 'col-slate__cum' }, ['累计：到本章结束共 ' + cum.cum + ' 个']));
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
    var pz = puzzleCard(c.n);
    if (pz) host.appendChild(pz);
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
    var routeIm = A.imageFor('chapter-' + c.n + '-route');
    fig.appendChild(A.phEl({ key: 'chapter-' + c.n + '-route', type: '章节场景待补', size: '16:9 · 1200×675', icon: 'i-map', label: '第 ' + c.n + ' 章章节场景' + (routeIm ? '（' + (routeIm.title || routeIm.source) + '）' : ''), alt: routeIm ? (routeIm.alt || ('第 ' + c.n + ' 章章节场景')) : ('第 ' + c.n + ' 章路线示意图') }));
    /* 有图（攻略站章节场景）时图注写来源；没图才保留「自制示意图待绘制」的占位说明 */
    if (routeIm) fig.appendChild(el('figcaption', null, [el('span', { class: 'shot__cap' }, ['第 ' + c.n + ' 章 · 章节场景']), el('span', { class: 'shot__src' }, [routeIm.credit && routeIm.source && routeIm.credit.indexOf(routeIm.source) >= 0 ? routeIm.credit : [routeIm.credit, routeIm.source].filter(Boolean).join(' · ')])]));
    else fig.appendChild(el('figcaption', null, [el('span', { class: 'shot__cap' }, ['第 ' + c.n + ' 章章节场景']), el('span', { class: 'shot__src' }, ['截图待补'])]));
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
        var a = el('a', { class: 'ch-card' + (cur ? ' is-current' : ''), href: c.page });
        /* 章节场景图：来源不压在图上（资料库「图片来源」逐张列出），DOM 里仍留 data-credit */
        a.appendChild(el('div', { class: 'ch-card__fig' }, [
          A.phEl({ key: 'chapter-' + c.n, type: '章节截图待补', size: '16:9 · 640×360', label: chapterTitle(c) + ' 章节场景', alt: chapterTitle(c) + ' 章节场景', eager: true, quietCredit: true })
        ]));
        var body = el('div', { class: 'ch-card__body' });
        body.appendChild(el('div', { class: 'ch-card__top' }, [
          el('b', { class: 'num ch-card__no', 'aria-hidden': 'true' }, [pad2(c.n)]),
          cur ? el('span', { class: 'tag tag-gold ch-card__cur' }, ['当前']) : null
        ]));
        body.appendChild(el('div', { class: 'ch-card__title' }, [c.title]));
        body.appendChild(el('div', { class: 'ch-card__meta' }, ['推荐 Lv.' + c.lv + ' · 目标 ' + stepCount(c.n) + ' 步']));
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
        var slate = A.countGroup(map, 'slate'), vision = A.countGroup(map, 'vision'), esper = A.countGroup(map, 'esper'), ach = A.countGroup(map, 'ach'), cave = A.countGroup(map, 'cave');
        var done = slate + vision + esper + ach + cave;
        var pct = A.setBar($('[data-cp-bar]'), done, A.CK.total);
        A.setText('[data-cp-total]', String(A.CK.total));
        A.setText('[data-cp-done]', String(done));
        A.setText('[data-cp-pct]', String(pct));
        A.setText('[data-cp-slate]', slate + ' / ' + A.CK.groups.slate.length);
        A.setText('[data-cp-vision]', vision + ' / ' + A.CK.groups.vision.length);
        A.setText('[data-cp-esper]', esper + ' / ' + A.CK.groups.esper.length);
        A.setText('[data-cp-ach]', ach + ' / ' + A.CK.groups.ach.length);
        A.setText('[data-cp-cave]', cave + ' / ' + A.CK.groups.cave.length);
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
    /* 精通等级 MR1–9（research/18）：MRP 门槛 + 获得（能力 / 能力值 / AP+8 / MR9 大师能力） */
    var mrRows = ((D.mr18 || {}).byName || {})[v.name];
    if (mrRows) {
      var mt = el('table', { class: 'table table--mr9' });
      mt.appendChild(el('caption', { class: 'sr-only' }, [v.name + ' 的精通等级 MR1–9']));
      var mh = el('tr'); ['MR', '所需 MRP', '获得'].forEach(function (x) { mh.appendChild(el('th', { scope: 'col' }, [x])); });
      mt.appendChild(el('thead', null, [mh]));
      var mb = el('tbody');
      mrRows.forEach(function (r) {
        var gain = el('td');
        if (r.t === 'stat') gain.appendChild(el('span', { class: 'tag' }, [r.stat + ' +' + r.n]));
        else if (r.t === 'ap') { gain.appendChild(el('span', { class: 'tag tag-gold' }, ['AP +8'])); gain.appendChild(el('small', null, ['（MR4 与 MR9 各 +8 AP）'])); }
        else if (r.t === 'master') { gain.appendChild(el('span', { class: 'tag tag-cyan' }, ['大师能力'])); gain.appendChild(el('b', null, [r.name])); gain.appendChild(el('a', { class: 'lnk lnk--sm', href: '#mr' }, ['MR 与 AP 要点'])); }
        else {
          gain.appendChild(el('b', null, [r.name]));
          if (r.ap != null) gain.appendChild(el('span', { class: 'tag' }, [r.ap + ' AP']));
          if (r.brk != null) gain.appendChild(el('span', { class: 'tag' }, [r.brk + ' 破防伤害']));
          if (r.desc) gain.appendChild(el('small', null, [r.desc]));
        }
        mb.appendChild(el('tr', { class: 'mr9-row mr9--' + r.t }, [el('td', { class: 'tn' }, [el('b', null, ['MR' + r.mr])]), el('td', { class: 'tn' }, [fmt(r.mrp)]), gain]));
      });
      mt.appendChild(mb);
      body.appendChild(el('h4', { class: 'mr9-h' }, ['精通等级 MR1–9', el('small', null, ['MRP 门槛与每级获得；MR4 与 MR9 各 +8 AP，MR9 另得大师能力'])]));
      body.appendChild(el('div', { class: 'table-wrap' }, [mt]));
      body.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));
    }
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
      table.appendChild(el('caption', { class: 'sr-only' }, ['幻兵一览表，可排序']));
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
      else if (/^mr[1-9]$/.test(mode)) {
        var mi = Number(mode.charAt(2)) - 1;
        var mrpOf = function (v) { var r = (((D.mr18 || {}).byName || {})[v.name] || [])[mi]; return r ? r.mrp : 1e9; };
        ordered.sort(function (a, b) { return (mrpOf(a.v) - mrpOf(b.v)) || (a.order - b.order); });
      }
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
    if (sortSel) {
      [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (n) { sortSel.appendChild(el('option', { value: 'mr' + n }, ['按 MR' + n + ' 所需 MRP 排'])); });
      sortSel.addEventListener('change', applySort);
    }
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
      return drawOnDiff(el('span', { class: 'tn' }), function () {
        if (!e.battle) {
          var ob = e.boss && BOSS[e.boss];
          if (!ob) return tbd();
          var f = document.createDocumentFragment();
          f.appendChild(document.createTextNode('试炼战斗「' + ob.name + '」Lv' + ob.lv));
          if (ob.hp) { f.appendChild(document.createTextNode(' · HP ')); f.appendChild(diffFrag('hp', ob.hp)); }
          return f;
        }
        if (e.battle.note === '无战斗') return '无战斗';
        var g = document.createDocumentFragment();
        g.appendChild(document.createTextNode('Lv' + e.battle.lv + ' · HP '));
        g.appendChild(diffFrag('hp', e.battle.hp));
        return g;
      });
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
      /* 两只有谜语的幻兽链到谜题页 */
      if (e.slug === 'carbuncle') links.appendChild(el('a', { class: 'tag tag-cyan', href: 'puzzles.html#pz-8' }, ['谜语与 3 个红宝石碎片']));
      if (e.slug === 'titan') links.appendChild(el('a', { class: 'tag tag-cyan', href: 'puzzles.html#pz-9' }, ['镇压石与大地之锤']));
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
        tr.appendChild(drawOnDiff(el('td', { class: 'tn' }), function () {
          if (!e.battle) return tbd();
          if (e.battle.note === '无战斗' || e.battle.hp == null) return '—';
          return diffFrag('hp', e.battle.hp);
        }));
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
          tr.appendChild(drawOnDiff(el('td', { class: 'tn' }), function () { return diffFrag('br', 9999); }));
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
              key: 'boss-gilgamesh', type: '首领截图待补', size: '16:9 · 800×450',
              label: '吉尔伽美什登场过场', alt: '过场：大厅里的吉尔伽美什「驾到！」，队伍与幻兵列阵',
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
      ['守护者', '武具', '英雄', '类型', '古老武具在哪'].forEach(function (h) { thr.appendChild(el('th', { scope: 'col' }, [h])); });
      tt.appendChild(el('thead', null, [thr]));
      var ttb = el('tbody');
      (G10.twelve || []).forEach(function (w) {
        var g = BOSSES.filter(function (b) { return b.cat === 'twelve' && b.name === w.guardian; })[0];
        var gTd = el('td');
        gTd.appendChild(g ? el('a', { class: 'lnk', href: 'bosses.html#b-' + g.id }, [w.guardian]) : el('span', null, [w.guardian]));
        gTd.appendChild(el('small', null, [g ? 'Lv' + g.lv + ' · 弱点表' : '']));
        ttb.appendChild(el('tr', null, [
          gTd, el('td', null, [el('b', null, [w.weapon])]), el('td', null, [w.hero ? heroLink(w.hero) : mute()]), el('td', null, [w.type]),
        (function () {
          var old = ((D.endgame15 || {}).oldGear || []).filter(function (g) {
            var kind = g.name.replace('古老的', '');
            return kind === w.type || (kind === '披风' && w.guardian === '温德米亚特里克斯') || (kind === '金饰' && w.type === '饰品');
          })[0];
          var td = el('td', { class: 'twelve-where' });
          if (!old) { td.appendChild(mute()); return td; }
          td.appendChild(document.createTextNode(old.place));
          if (/竞技场/.test(old.place)) td.appendChild(el('a', { class: 'lnk lnk--sm', href: 'arena.html#battles' }, ['竞技场']));
          if (/商船/.test(old.place)) td.appendChild(el('a', { class: 'lnk lnk--sm', href: 'endgame.html#ships' }, ['商船']));
          if (/石板碎片/.test(old.place)) td.appendChild(el('a', { class: 'lnk lnk--sm', href: 'checklist.html#tab-slate' }, ['石板']));
          return td;
        })()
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
          var notes = p.notes || [];
          var row = el('div', { class: 'slate-place', role: 'group', 'aria-label': r + ' ' + p.place + '，' + p.count + ' 个' });
          /* 头：地点名 + 进度 */
          row.appendChild(el('div', { class: 'slate-place__head' }, [
            el('span', { class: 'slate-place__name' }, [p.place]),
            el('span', { class: 'slate-place__n', 'data-slate-place': p.key }, ['0 / ' + p.count])
          ]));
          function cellEl(i, note) {
            var key = p.key + '-' + i;
            var input = el('input', { type: 'checkbox', class: 'vh', id: 'slate-' + key, 'data-key': key });
            var label = el('label', { class: 'cell', 'data-key': key, title: r + ' ' + p.place + ' 第 ' + i + ' 个' + (note ? '：' + note : '') }, [
              input,
              el('span', { class: 'cell__box', 'aria-hidden': 'true' }),
              el('span', { class: 'cell__n', 'aria-hidden': 'true' }, [String(i)]),
              el('span', { class: 'sr-only' }, [r + ' ' + p.place + ' 第 ' + i + ' 个石板碎片' + (note ? '：' + note : '')]),
              ico('i-check', 'ico ico--sm')
            ]);
            inputs[key] = A.wireCheck(label, input, key, function () { refresh(true); });
            return label;
          }
          if (notes.length) {
            /* 逐片位置：每片一行 = 编号格子 + 位置说明 + 定位截图（缩略图懒加载，点开放大）；
               格子就是编号，不再另加一层编号；触屏没有 hover title，所以位置说明直接可见 */
            var nlist = el('ol', { class: 'slate-place__notes', 'data-slate-notes': p.key });
            for (var i = 1; i <= p.count; i++) {
              var t = notes[i - 1] || '';
              nlist.appendChild(el('li', { 'data-slate-n': String(i), class: 'has-thumb' }, [
                cellEl(i, t),
                t ? el('span', { class: 'slate-place__txt' }, [t]) : el('span', { class: 'slate-place__txt is-tbd' }, ['位置说明待补']),
                slateThumbEl(p.key + '-' + i, r + ' · ' + p.place + ' 第 ' + i + ' 个石板碎片', t)
              ]));
            }
            row.appendChild(nlist);
          } else {
            /* 没有逐片位置资料时：只排一行格子 */
            var cells = el('span', { class: 'slate-place__cells' });
            for (var j = 1; j <= p.count; j++) cells.appendChild(cellEl(j, ''));
            row.appendChild(cells);
          }
          body.appendChild(row);
        });
      });
      det.appendChild(body);
      slateGrid.appendChild(det);
    });
    /* 宝箱（research/25）：按 章 → 地区 → 地点 分组，每个宝箱一行 = 编号格子 + 内容物与走法 + 定位截图；用同一份存储、单独计 */
    var chestGrid = byId('chest-groups');
    var chestByCh = {};
    (((D.chests25 || {}).places) || []).forEach(function (p) { (chestByCh[p.chapter] = chestByCh[p.chapter] || []).push(p); });
    if (chestGrid) Object.keys(chestByCh).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n) {
      var ps = chestByCh[n];
      var total = ps.reduce(function (a, p) { return a + p.chests.length; }, 0);
      var det = el('details', { class: 'slate-ch', 'data-ch': String(n) });
      det.appendChild(el('summary', { class: 'slate-ch__sum' }, [
        el('b', { class: 'num', 'aria-hidden': 'true' }, [pad2(n)]),
        el('span', { class: 'slate-ch__t' }, [CHAPTER[n].title]),
        el('span', { class: 'slate-ch__n', 'data-chest-chn': String(n) }, ['0 / ' + total]),
        el('span', { class: 'bar slate-ch__bar', role: 'progressbar', 'aria-label': '第 ' + n + ' 章宝箱进度', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': '0', 'data-chest-chb': String(n) }, [el('span', { class: 'bar__fill' })]),
        ico('i-chevron', 'ico slate-ch__chev')
      ]));
      var body = el('div', { class: 'slate-ch__body' });
      var cByRegion = {};
      ps.forEach(function (p) { (cByRegion[p.region] = cByRegion[p.region] || []).push(p); });
      Object.keys(cByRegion).forEach(function (r) {
        if (ps.length > 1) body.appendChild(el('p', { class: 'slate-region' }, [r]));
        cByRegion[r].forEach(function (p) {
          var row = el('div', { class: 'slate-place', role: 'group', 'aria-label': r + ' ' + p.place + '，' + p.chests.length + ' 个宝箱' });
          row.appendChild(el('div', { class: 'slate-place__head' }, [
            el('span', { class: 'slate-place__name' }, [p.place]),
            el('span', { class: 'slate-place__n', 'data-chest-place': p.key }, ['0 / ' + p.chests.length])
          ]));
          if (p.note) row.appendChild(el('p', { class: 'slate-place__pnote' }, [p.note]));
          var noShot = chestPlaceNoShot(p);
          if (noShot) row.appendChild(el('p', { class: 'slate-place__pnote' }, [CHEST_NOSHOT]));
          var nlist = el('ol', { class: 'slate-place__notes' + (noShot ? ' is-noshot' : ''), 'data-chest-notes': p.key });
          p.chests.forEach(function (x) {
            var key = p.key + '-' + x.n;
            var lab = chestLabel(p, x);
            var input = el('input', { type: 'checkbox', class: 'vh', id: 'ck-' + key, 'data-key': key });
            var label = el('label', { class: 'cell', 'data-key': key, title: p.place + ' 第 ' + x.n + ' 个：' + x.item + (x.qty > 1 ? '×' + x.qty : '') + (x.note ? '——' + x.note : '') }, [
              input,
              el('span', { class: 'cell__box', 'aria-hidden': 'true' }),
              el('span', { class: 'cell__n', 'aria-hidden': 'true' }, [String(x.n)]),
              el('span', { class: 'sr-only' }, [lab]),
              ico('i-check', 'ico ico--sm')
            ]);
            inputs[key] = A.wireCheck(label, input, key, function () { refresh(true); });
            nlist.appendChild(el('li', { class: 'has-thumb' + (x.miss ? ' is-miss' : ''), 'data-chest-n': String(x.n) }, [label, chestTextEl(p, x), shotThumbEl(chestShotSlot(key), lab, x.note)]));
          });
          row.appendChild(nlist);
          body.appendChild(row);
        });
      });
      det.appendChild(body);
      chestGrid.appendChild(det);
    });
    /* 野外道具（research/26）：按 章 → 地区 分组，每个一行 = 编号格子 + 内容物 + 定位截图；用同一份存储、单独计 */
    var fieldGrid = byId('field-groups');
    var fieldByCh = {}, fieldTotal = 0;
    (((D.field26 || {}).regions) || []).forEach(function (r) { (fieldByCh[r.chapter] = fieldByCh[r.chapter] || []).push(r); fieldTotal += r.items.length; });
    if (fieldGrid) Object.keys(fieldByCh).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n) {
      var rs = fieldByCh[n];
      var total = rs.reduce(function (a, r) { return a + r.items.length; }, 0);
      var det = el('details', { class: 'slate-ch', 'data-ch': String(n) });
      det.appendChild(el('summary', { class: 'slate-ch__sum' }, [
        el('b', { class: 'num', 'aria-hidden': 'true' }, [pad2(n)]),
        el('span', { class: 'slate-ch__t' }, [CHAPTER[n].title]),
        el('span', { class: 'slate-ch__n', 'data-field-chn': String(n) }, ['0 / ' + total]),
        el('span', { class: 'bar slate-ch__bar', role: 'progressbar', 'aria-label': '第 ' + n + ' 章野外道具进度', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': '0', 'data-field-chb': String(n) }, [el('span', { class: 'bar__fill' })]),
        ico('i-chevron', 'ico slate-ch__chev')
      ]));
      var body = el('div', { class: 'slate-ch__body' });
      rs.forEach(function (r) {
        var row = el('div', { class: 'slate-place', role: 'group', 'aria-label': r.region + '，' + r.items.length + ' 个野外道具' });
        row.appendChild(el('div', { class: 'slate-place__head' }, [
          el('span', { class: 'slate-place__name' }, [r.region]),
          el('span', { class: 'slate-place__n', 'data-field-place': r.key }, ['0 / ' + r.items.length])
        ]));
        var nlist = el('ol', { class: 'slate-place__notes', 'data-field-notes': r.key });
        r.items.forEach(function (x) {
          var key = r.key + '-' + x.n;
          var lab = fieldLabel(r, x);
          var input = el('input', { type: 'checkbox', class: 'vh', id: 'ck-' + key, 'data-key': key });
          var label = el('label', { class: 'cell', 'data-key': key, title: r.region + ' 第 ' + x.n + ' 个：' + x.item + (x.qty > 1 ? '×' + x.qty : '') + (x.airship ? '——需要飞空艇' : '') }, [
            input,
            el('span', { class: 'cell__box', 'aria-hidden': 'true' }),
            el('span', { class: 'cell__n', 'aria-hidden': 'true' }, [String(x.n)]),
            el('span', { class: 'sr-only' }, [lab]),
            ico('i-check', 'ico ico--sm')
          ]);
          inputs[key] = A.wireCheck(label, input, key, function () { refresh(true); });
          nlist.appendChild(el('li', { class: 'has-thumb' + (x.airship ? ' is-air' : ''), 'data-field-n': String(x.n) }, [label, fieldTextEl(r, x), fieldThumbEl(r, x)]));
        });
        row.appendChild(nlist);
        body.appendChild(row);
      });
      det.appendChild(body);
      fieldGrid.appendChild(det);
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
          e.battle && e.battle.lv != null ? drawOnDiff(el('span'), function () { var f = document.createDocumentFragment(); f.appendChild(document.createTextNode('Lv' + e.battle.lv + ' · HP ')); f.appendChild(diffFrag('hp', e.battle.hp)); return f; }) : null,
          el('a', { href: 'espers.html#e-' + e.slug }, ['详情'])
        ])
      ]));
      if (esperList) esperList.appendChild(li);
    });

    /* 魔石来源 */
    /* 魔石走法说明（build-data 从 research/24 生成）里夹着几处只给维护者看的出处（research/NN、「原表」）：
       数据文件照旧不动，渲染时换成玩家话，事实不变。改了数据后若有新的 research/NN 漏到页面上，
       tools/check/run.js 的「可见文案不带 research/NN」断言会报出来。 */
    var NOTE_PLAYER = [
      [/（洞窟位置按 research\/20 在格罗诺亚，原表归在第 5 章）/g, '（洞窟本身在格罗诺亚；这里按原先的归类仍列在第 5 章）'],
      [/（按 research\/07 原表，game8 未单列）/g, ''],
      [/原表按地点归在第 5 章/g, '原先按地点列在第 5 章'],
      /* 2026-12-31 起数据里不再写来源名（research/24 第 4 列只写玩家话）；这一条只是兜底：括注里只剩「某家未单列」的整段去掉 */
      [/[（(][^（）()]*(game8|g8|wiki|IndieTome|游民|巴哈)[^（）()]*[）)]/g, '']
    ];
    function playerNote(s) {
      return NOTE_PLAYER.reduce(function (t, r) { return t.replace(r[0], r[1]); }, String(s == null ? '' : s));
    }
    var magHost = byId('magicite-list');
    if (magHost) (D.magicite || []).forEach(function (g) {
      var ch = g.chapter ? CHAPTERS[g.chapter - 1] : null;
      var sec = el('section', { class: 'mag-ch' });
      sec.appendChild(el('h3', { class: 'mag-ch__h' }, [ch ? el('a', { href: ch.page }, [chapterTitle(ch)]) : g.chapterText]));
      sec.appendChild(el('ul', { class: 'mag-list' }, g.items.map(function (it) {
        return el('li', { class: 'mag-item' }, [
          el('span', { class: 'tag ' + (it.label === '击倒报酬' ? 'tag-gold' : it.label === 'BOSS' ? 'tag-cyan' : '') }, [it.label]),
          el('div', { class: 'mag-item__body' }, [
            el('span', { class: 'mag-item__text' }, [it.text]),
            it.note ? el('p', { class: 'mag-item__note' }, [playerNote(it.note)]) : null
          ])
        ]);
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

    /* 洞窟之主 15（research/20）：勾选对应奖杯 魔石猎人 / 以弱制强 / 屠猎者 */
    var caveHost = byId('cave-list');
    if (caveHost) {
      ((D.caves20 || {}).list || []).forEach(function (c) {
        var b = BOSSES.filter(function (x) { return x.name === c.name || x.base === c.name; })[0];
        var meta = el('span', { class: 'ck__meta' }, [
          el('span', { class: 'tag' + (c.ch === 1 ? '' : ' tag-cyan') }, [c.cave + ' · 第 ' + c.ch + ' 章']),
          drawOnDiff(el('span'), function () { var f = document.createDocumentFragment(); f.appendChild(document.createTextNode('Lv' + c.lv + ' · HP ')); f.appendChild(diffFrag('hp', c.hp)); f.appendChild(document.createTextNode(' · 魔石' + c.magicite)); return f; })
        ]);
        var nm = el('span', { class: 'ck__name' }, [c.name]);
        if (b) nm.appendChild(el('a', { class: 'lnk lnk--sm', href: 'bosses.html#b-' + b.id }, ['首领卡']));
        nm.appendChild(el('a', { class: 'lnk lnk--sm', href: 'bosses.html#caves15' }, ['要点']));
        caveHost.appendChild(makeCk({ key: 'cave-' + c.n, n: c.name }, [nm, meta]));
      });
    }
    /* 忘却之宫 25 个宝箱（research/07 §二·补）：随石板进度高亮已开与下一个 */
    var c25rows = [];
    var c25wrap = byId('slate-chests25');
    if (c25wrap && D.chests07) {
      var t25 = el('table', { class: 'table table--chest25' });
      t25.appendChild(el('caption', { class: 'sr-only' }, ['忘却之宫 25 个宝箱：碎片数 → 房间 → 道具']));
      var h25 = el('tr'); ['碎片数', '房间', '道具', '状态'].forEach(function (x) { h25.appendChild(el('th', { scope: 'col' }, [x])); });
      t25.appendChild(el('thead', null, [h25]));
      var b25 = el('tbody');
      (D.chests07.chests || []).forEach(function (x) {
        var st = el('td', { class: 'chest25-st' });
        var tr = el('tr', { 'data-count': x.count }, [el('td', { class: 'tn' }, [el('b', null, [String(x.count)])]), el('td', null, [x.room]), el('td', null, [x.item]), st]);
        b25.appendChild(tr); c25rows.push({ tr: tr, st: st, count: x.count });
      });
      t25.appendChild(b25);
      var _tx1 = A.tableWrap(t25, true); c25wrap.appendChild(_tx1.wrap); c25wrap.appendChild(_tx1.hint);
      c25wrap.appendChild(el('p', { class: 'table-notes' }, ['交给格兰珀特一带「忘却之宫」的失忆公主：碎片累计到表中数字就开这一个宝箱。状态按上面勾选的石板数实时变：已开 / 下一个 / 未到。']));
    }

    /* 成就 40（research/12） */
    var REF_LINK = { '03': { href: 'visions.html', label: '幻兵图鉴' }, '06': { href: 'bosses.html', label: '首领弱点表' }, '07': { href: 'checklist.html#tab-slate', label: '收集清单' }, '09': { href: 'visions.html#awake', label: '幻兵图鉴 · 觉醒' }, '10': { href: 'equipment.html', label: '装备与能力' }, '11': { href: 'quests.html', label: '支线任务' }, '竞技场（上）': { href: 'bosses.html#cat-arena', label: '竞技场' } };
    var trophies = ((D.trophies12 || {}).trophies) || [];
    function trophyCk(t) {
      var it = { key: 'ach-' + t.id, n: t.name, ach: t };
      var meta = el('span', { class: 'ck__meta' });
      meta.appendChild(el('span', { class: 'tag' + (t.group === 'chapter' ? ' tag-gold' : t.group === 'story' ? ' tag-cyan' : '') }, [t.group === 'chapter' ? '第 ' + t.chapter + ' 章' : t.group === 'story' ? '剧情' : '其它']));
      meta.appendChild(el('span', null, [t.condFull || t.cond]));
      var ref = REF_LINK[t.ref];
      if (ref) meta.appendChild(el('a', { href: ref.href }, ['参考：' + ref.label]));
      /* 三个洞窟之主奖杯：旁边显示洞窟之主进度 */
      var need = { t8: 1, t8b: 5, t8c: 15 }[t.id];
      if (need) meta.appendChild(el('span', { class: 'tag tag-gold', 'data-cave-trophy': String(need) }, ['洞窟之主进度']));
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
      var c = { slate: A.countGroup(map, 'slate'), vision: A.countGroup(map, 'vision'), esper: A.countGroup(map, 'esper'), ach: A.countGroup(map, 'ach'), cave: A.countGroup(map, 'cave'), chest: A.countGroup(map, 'chest'), field: A.countGroup(map, 'field') };
      var done = c.slate + c.vision + c.esper + c.ach + c.cave;
      A.setText('[data-sum-chest]', c.chest + ' / ' + A.CK.chestTotal);
      A.setText('[data-sum-field]', c.field + ' / ' + A.CK.fieldTotal);
      /* 野外道具：按章 / 按地区（单独计，不进总进度） */
      var perFCh = {}, perFReg = {};
      A.CK.groups.field.forEach(function (it) { if (map[it.key] === true) { perFCh[it.region.chapter] = (perFCh[it.region.chapter] || 0) + 1; perFReg[it.region.key] = (perFReg[it.region.key] || 0) + 1; } });
      Object.keys(fieldByCh).forEach(function (n) {
        n = Number(n);
        var fsub = fieldByCh[n].reduce(function (a, r) { return a + r.items.length; }, 0);
        A.setText('[data-field-chn="' + n + '"]', (perFCh[n] || 0) + ' / ' + fsub);
        A.setBar($('[data-field-chb="' + n + '"]'), perFCh[n] || 0, fsub);
        fieldByCh[n].forEach(function (r) { A.setText('[data-field-place="' + r.key + '"]', (perFReg[r.key] || 0) + ' / ' + r.items.length); });
      });
      /* 宝箱：按章 / 按地点（单独计，不进总进度） */
      var perCCh = {}, perCPlace = {};
      A.CK.groups.chest.forEach(function (it) { if (map[it.key] === true) { perCCh[it.place.chapter] = (perCCh[it.place.chapter] || 0) + 1; perCPlace[it.place.key] = (perCPlace[it.place.key] || 0) + 1; } });
      Object.keys(chestByCh).forEach(function (n) {
        n = Number(n);
        var sub = chestByCh[n].reduce(function (a, p) { return a + p.chests.length; }, 0);
        A.setText('[data-chest-chn="' + n + '"]', (perCCh[n] || 0) + ' / ' + sub);
        A.setBar($('[data-chest-chb="' + n + '"]'), perCCh[n] || 0, sub);
        chestByCh[n].forEach(function (p) { A.setText('[data-chest-place="' + p.key + '"]', (perCPlace[p.key] || 0) + ' / ' + p.chests.length); });
      });
      var pct = A.setBar($('[data-sum-bar]'), done, A.CK.total);
      A.setText('[data-sum-pct]', String(pct));
      A.setText('[data-sum-done]', String(done));
      A.setText('[data-sum-total]', String(A.CK.total));
      A.setText('[data-sum-quest]', A.countGroup(map, 'quest') + ' / ' + A.CK.questTotal);
      ['slate', 'vision', 'esper', 'ach', 'cave', 'chest', 'field'].forEach(function (g) {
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
        byCh[n].forEach(function (p) { A.setText('[data-slate-place="' + p.key + '"]', (perPlace[p.key] || 0) + ' / ' + p.count); });
      });
      $$('[data-mile]').forEach(function (m) { m.classList.toggle('is-done', c.slate >= Number(m.getAttribute('data-mile'))); });
      /* 忘却之宫宝箱：已开 / 下一个 / 未到；洞窟之主奖杯进度 */
      if (c25rows.length) {
        var nextSet = false;
        c25rows.forEach(function (r) {
          var open = c.slate >= r.count;
          var next = !open && !nextSet; if (next) nextSet = true;
          r.tr.classList.toggle('is-open', open); r.tr.classList.toggle('is-next', next);
          r.st.textContent = open ? '已开' : next ? '下一个' : '未到';
        });
      }
      $$('[data-cave-trophy]').forEach(function (n) { n.textContent = '洞窟之主进度 ' + c.cave + ' / 15（这本奖杯需 ' + n.getAttribute('data-cave-trophy') + ' 个）'; });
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
    /* 繁中实体名（names.json zh-TW）与已确认术语（research/00 繁中小节 → tw00.js） */
    var tw00 = {}; ((D.tw00 || {}).pairs || []).forEach(function (p) { tw00[p.zh] = p.tw; });
    var gte = byId('tw-entities-host');
    if (gte) {
      var twE = ((D.dbReport || {}).extras || {}).tw || {};
      [['角色', twE.characters], ['幻兵', twE.visions], ['幻兽', twE.espers]].forEach(function (grp) {
        var list = grp[1] || []; if (!list.length) return;
        var box = el('div', { class: 'tw-ent' });
        box.appendChild(el('h4', { class: 'tw-ent__h' }, [grp[0], el('small', null, [list.length + ' 个'])]));
        var ul = el('ul', { class: 'tw-ent__list' });
        list.forEach(function (x) { ul.appendChild(el('li', null, [el('b', null, [x[0]]), el('span', { class: x[1] ? null : 'is-tbd' }, [x[1] || '待补'])])); });
        box.appendChild(ul); gte.appendChild(box);
      });
      if (D.tw00 && D.tw00.note) gte.appendChild(el('p', { class: 'table-notes' }, [D.tw00.note + ' 已确认的术语见上表繁中列（' + Object.keys(tw00).length + ' 项，来自 research/00 繁中小节）。']));
    }
    var gt = byId('glossary-table');
    if (gt && D.glossary) {
      var gtb = gt.tBodies[0];
      var rows = D.glossary.map(function (g) {
        var tr = el('tr');
        tr.appendChild(el('td', null, [g.zh]));
        tr.appendChild(el('td', null, [g.tw || tw00[g.zh] || tbd('待核')]));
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
          var ok = (!gc || !gc.value || g.cat === gc.value) && (!needle || [g.zh, g.tw || tw00[g.zh], g.en, g.ja, g.alias, g.note].filter(Boolean).join(' ').toLowerCase().indexOf(needle) >= 0);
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
        var firstIm = list[0] ? list[0].im : null;
        var isExt = firstIm && firstIm.origin === 'external' && (firstIm.credit || '').indexOf('©') !== 0; // credit「截图：…」才是攻略站截图；◉ SQUARE ENIX 的（含 SE 角色页、PS 官方截图）算官方素材
        sec.appendChild(el('p', { class: 'src-group__d' }, [g === '自己截的图'
          ? '主人自己截的图放在 images/own/，文件名用图位 key（见 docs/image-slots.md）。'
          : isExt
            ? '攻略站截图 · ' + (firstIm.source || g) + '：公开站含各攻略站截图，版权归原作者所有，如有侵权请联系删除（联系方式：仓库 Issues https://github.com/smy-101/ff-resonance/issues）；页面上每张标注「' + firstIm.credit + '」，逐张来源站 / 来源页署名与原始 URL 见 docs/image-credits.md。'
            : 'Square Enix 官方公开宣传素材，版权归原作者所有；页面上每张都标注 ' + (firstIm ? firstIm.credit : '© SQUARE ENIX') + '。']));
        /* 同一张原图用在几个图位时合并成一行 */
        if (list.length) {
          var byOrig = {};
          list.forEach(function (it) { (byOrig[it.im.orig] = byOrig[it.im.orig] || []).push(it.key); });
          sec.appendChild(el('ul', { class: 'src-list src-list--lib' }, Object.keys(byOrig).map(function (orig) {
            var first = list.filter(function (it) { return it.im.orig === orig; })[0].im;
            var li = el('li', null, [el('span', { class: 'src-file' }, [orig.replace(/^images\/(official|external)\//, '')]), el('span', { class: 'src-key' }, ['图位 ' + byOrig[orig].join('、')])]);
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
    '03': { href: 'visions.html', label: '幻兵图鉴' }, '06': { href: 'bosses.html', label: '首领弱点表' },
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
    /* 三个大数据库的轻量索引（db-index.js 每页都加载；大数据文件只在对应页面加载） */
    ((D.dbIndex || {}).monsters || []).forEach(function (m) { add('怪物', m[0], [m[1], m[2], '怪物', '敌人'].filter(Boolean), 'monsters.html#' + m[3], m[4]); });
    ((D.dbIndex || {}).abilities || []).forEach(function (m) { add('能力', m[0], [m[1], m[2], '能力', '技能'].filter(Boolean), 'abilities.html#' + m[3], m[4]); });
    ((D.dbIndex || {}).gear || []).forEach(function (m) { add('装备', m[0], [m[1], m[2], '装备'].filter(Boolean), 'equipment.html#' + m[3], m[4]); });
    (D.searchTerms || []).forEach(function (t) { add('术语', t.t, t.alias, t.href, t.sum); });
  });


  /* =====================================================================
     13. 迷宫谜题与祠堂（research/13）
     ===================================================================== */
  var PZ = D.puzzles13 || {};
  var STATUS_NAME = { poison: '中毒', blind: '失明', sleep: '睡眠', silence: '沉默', paralyze: '麻痹', stone: '石化', confuse: '混乱', charm: '魅惑', berserk: '狂暴', death: '即死' };
  /* research/15 §七「谁会施加」里提到的首领（按简中名）→ 该首领会的异常 */
  var BOSS_STATUS = {};
  function bossStatusIndex() {
    if (BOSS_STATUS.__built) return BOSS_STATUS;
    ((D.endgame15 || {}).casters || []).forEach(function (c) {
      (c.sources || []).forEach(function (s) {
        (s.bosses || []).forEach(function (nm) {
          if (!nm) return;
          BOSS_STATUS[nm] = BOSS_STATUS[nm] || [];
          if (BOSS_STATUS[nm].indexOf(c.status) < 0) BOSS_STATUS[nm].push(c.status);
        });
      });
    });
    BOSS_STATUS.__built = true;
    return BOSS_STATUS;
  }
  /* 首领卡标签用：把 research/15 的施加者名单对到首领弱点表的条目上（只对名字完全相同的） */
  function statusesOfBoss(b) {
    var idx = bossStatusIndex();
    var names = [b.name, b.base].concat(b.aka || []);
    var out = [];
    names.forEach(function (n) { (idx[n] || []).forEach(function (s) { if (out.indexOf(s) < 0) out.push(s); }); });
    return out;
  }
  function statusTags(list) {
    return list.map(function (s) { return el('span', { class: 'tag tag-status tag-status--' + s, title: '最早施加这个异常的首领（状态异常速查）' }, [STATUS_NAME[s] || s]); });
  }

  A.addBoot(function initPuzzles() {
    var host = byId('pz-list');
    if (!host) return;
    var puzzles = PZ.puzzles || [];
    var CHAPTER_WORD = { 1: '一', 2: '二', 3: '三', 4: '四', 5: '五', 6: '六', 7: '七', 8: '八' };
    puzzles.forEach(function (p) {
      var det = el('details', { class: 'pz', id: p.id });
      det.appendChild(el('summary', { class: 'pz__sum' }, [
        el('span', { class: 'pz__no', 'aria-hidden': 'true' }, [pad2(p.n)]),
        el('span', { class: 'pz__title' }, [
          el('b', null, [p.name]),
          el('span', { class: 'pz__place' }, [p.place, p.when ? '（' + p.when + '）' : ''])
        ]),
        el('span', { class: 'pz__sol' }, [p.solution]),
        p.rewardItem ? el('span', { class: 'tag tag-gold' }, [p.rewardItem]) : null,
        p.chapter ? el('a', { class: 'tag tag-cyan', href: 'chapter-' + p.chapter + '.html#puzzle-reminder' }, ['第 ' + p.chapter + ' 章']) : null
      ]));
      var body = el('div', { class: 'pz__body' });
      body.appendChild(el('p', null, [el('b', { class: 'pz__lbl' }, ['地点']), (p.when ? p.when + ' · ' : '') + p.place]));
      body.appendChild(el('p', null, [el('b', { class: 'pz__lbl' }, ['解法']), p.solution]));
      if (p.key && p.key.length) body.appendChild(el('p', null, [el('b', { class: 'pz__lbl' }, ['关键']), p.key.join('、')]));
      body.appendChild(el('p', null, [el('b', { class: 'pz__lbl' }, ['报酬']), p.reward]));
      if (p.rewardOnly) body.appendChild(el('p', { class: 'pz__only' }, [ico('i-star', 'ico ico--sm'), '只能在这里拿到，错过就要等通关数据回头。']));
      /* 细节：从 research/13 的子节里带出与本谜题相关的说明 */
      var extra = [];
      if (p.name === '电梯的操纵杆') extra = (PZ.factory || []);
      if (p.name === '石碑的谜语') extra = (PZ.carbuncle ? PZ.carbuncle.intro : []).concat((PZ.carbuncle ? PZ.carbuncle.steps : []).map(function (s, i) { return (i + 1) + '. ' + s; }));
      if (p.name === '镇压石') extra = (PZ.titan || []);
      if (p.name === '隐形道路') extra = (PZ.hidden ? PZ.hidden.extra : []).map(function (s) { return s; });
      if (p.name === '7 块石碑') extra = ['每块石碑的谜语就是下一场战斗的打法，6 块逐条见下方「至圣殿 6 块石碑」。'];
      if (extra.length) {
        var ul = el('ul', { class: 'pz__steps' });
        extra.forEach(function (s) { ul.appendChild(el('li', null, [s])); });
        body.appendChild(ul);
      }
      var links = el('p', { class: 'pz__links' });
      if (p.name === '隐形道路') links.appendChild(el('a', { class: 'tag tag-gold', href: '#hidden' }, ['8 步走法 · 可勾选']));
      if (p.name === '7 块石碑') links.appendChild(el('a', { class: 'tag tag-gold', href: '#steles' }, ['6 块石碑']));
      if (p.name === '石碑的谜语') links.appendChild(el('a', { class: 'tag tag-cyan', href: 'espers.html#e-carbuncle' }, ['卡邦库尔']));
      if (p.name === '镇压石') { links.appendChild(el('a', { class: 'tag tag-cyan', href: 'espers.html#e-titan' }, ['泰坦'])); links.appendChild(el('a', { class: 'tag', href: 'arena.html#battles' }, ['竞技场初级战斗 5'])); }
      if (p.name === '被涂写的书' || p.name === '3 座石像') links.appendChild(el('a', { class: 'tag', href: 'equipment.html#twelve' }, ['装备页']));
      if (p.name === '水与平台' || p.name === '研究所的门禁卡') links.appendChild(el('a', { class: 'tag', href: 'chapter-' + p.chapter + '.html' }, ['本章流程']));
      if (links.children.length) body.appendChild(links);
      det.appendChild(body);
      host.appendChild(det);
    });

    /* ---------- 隐形道路：可勾选的 8 步 ---------- */
    var route = byId('pz-route');
    var RKEY = 'ffrs-route-hidden'; /* 独立存储：不与收集清单共用，避免被清单的写入覆盖 */
    function readAll() { try { var v = JSON.parse(A.store.read(RKEY)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
    function readRoute() { var v = readAll(); var o = {}; for (var i = 1; i <= 8; i++) if (v['route-' + i] === true) o[i] = true; return o; }
    function writeRoute(o) {
      var v = readAll();
      for (var i = 1; i <= 8; i++) { if (o[i]) v['route-' + i] = true; else delete v['route-' + i]; }
      return A.store.write(RKEY, JSON.stringify(v));
    }
    if (route) {
      var steps = (PZ.hidden || {}).steps || [];
      var saved = readRoute();
      var inputs = [];
      steps.forEach(function (s, i) {
        var n = i + 1;
        var key = 'route-' + n;
        var input = el('input', { type: 'checkbox', class: 'vh', id: 'rt-' + n, 'data-key': key });
        var label = el('label', { class: 'route-step', 'data-key': key }, [
          input,
          el('span', { class: 'ck__box', 'aria-hidden': 'true' }, [ico('i-check', 'ico ico--sm')]),
          el('span', { class: 'route-step__body' }, [el('b', { class: 'route-step__n' }, ['第 ' + n + ' 步']), el('span', { class: 'route-step__txt' }, [s])])
        ]);
        route.appendChild(el('li', null, [label]));
        var obj = { input: input, label: label };
        inputs.push(obj);
      });
      function syncRoute(savedFlag) {
        var o = readRoute();
        var done = 0;
        inputs.forEach(function (it, i) {
          var on = !!o[i + 1];
          it.input.checked = on;
          it.label.classList.toggle('is-checked', on);
          if (on) done++;
        });
        A.setText('[data-route-done]', String(done));
        if (savedFlag) {
          var p = $('.route-progress', route.parentNode);
          if (p) { p.dataset.saved = '1'; setTimeout(function () { delete p.dataset.saved; }, 1800); }
        }
      }
      inputs.forEach(function (it) {
        it.input.addEventListener('change', function () {
          var o = readRoute();
          var n = Number(it.input.getAttribute('data-key').replace('route-', ''));
          if (it.input.checked) o[n] = true; else delete o[n];
          writeRoute(o);
          syncRoute(true);
        });
      });
      syncRoute(false);
      var rr = byId('pz-route-reset');
      if (rr) rr.addEventListener('click', function () { writeRoute({}); syncRoute(false); });
    }
    var dead = byId('pz-dead');
    if (dead) ((PZ.hidden || {}).deadEnds || []).forEach(function (d, i) {
      dead.appendChild(el('li', { class: 'deadend' }, [
        el('span', { class: 'deadend__no', 'aria-hidden': 'true' }, [String(i + 1)]),
        el('span', { class: 'deadend__body' }, [
          el('b', null, [d.where]),
          d.route ? el('span', { class: 'deadend__route' }, [d.route]) : null,
          d.loot ? el('span', { class: 'tag tag-gold' }, [d.loot]) : null
        ])
      ]));
    });
    var dx = byId('pz-dead-extra');
    if (dx) (((PZ.hidden || {}).extra) || []).forEach(function (s) { dx.appendChild(el('li', null, [ico('i-info', 'ico ico--sm tips__mark'), el('span', null, [s])])); });

    /* ---------- 至圣殿 6 块石碑 ---------- */
    var st = byId('pz-steles');
    if (st) {
      var t = el('table', { class: 'table table--steles' });
      t.appendChild(el('caption', { class: 'sr-only' }, ['至圣殿 6 块石碑的谜语与战斗']));
      var hr = el('tr');
      ['#', '谜语', '战斗', '要点'].forEach(function (h) { hr.appendChild(el('th', { scope: 'col' }, [h])); });
      t.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      (PZ.steles || []).forEach(function (s) {
        var b = BOSSES.filter(function (x) { return x.name === s.boss.replace(/^\d+\s*只\s*/, ''); })[0];
        var nameCell = el('td');
        if (b) nameCell.appendChild(el('a', { class: 'lnk', href: 'bosses.html#b-' + b.id }, [s.boss]));
        else nameCell.appendChild(document.createTextNode(s.boss));
        nameCell.appendChild(el('small', null, [s.lv != null ? 'Lv' + s.lv : '']));
        tb.appendChild(el('tr', null, [el('td', { class: 'tn' }, [String(s.n)]), el('td', null, ['「' + s.riddle + '」']), nameCell, el('td', null, [s.tip])]));
      });
      t.appendChild(tb);
      var _w1 = A.tableWrap(t, true); st.appendChild(_w1.wrap); st.appendChild(_w1.hint); 
    }

    /* ---------- 两只幻兽 ---------- */
    var cb = byId('pz-carbuncle');
    if (cb && PZ.carbuncle) {
      cb.appendChild(el('h3', { class: 'sub-h' }, ['卡邦库尔 · 红玉洞窟', el('span', { class: 'sub-h__n' }, ['第 3 章起 · 无战斗'])]));
      (PZ.carbuncle.intro || []).forEach(function (s) { cb.appendChild(el('p', null, [s.replace(/：$/, '：')])); });
      var ol = el('ol', { class: 'pz__steps' });
      (PZ.carbuncle.steps || []).forEach(function (s) { ol.appendChild(el('li', null, [s])); });
      cb.appendChild(ol);
      cb.appendChild(el('p', { class: 'pz__links' }, [el('a', { class: 'tag tag-cyan', href: 'espers.html#e-carbuncle' }, ['卡邦库尔卡片'])]));
    }
    var tt = byId('pz-titan');
    if (tt && PZ.titan) {
      tt.appendChild(el('h3', { class: 'sub-h' }, ['泰坦 · 镇压石', el('span', { class: 'sub-h__n' }, ['第 4 章起 · Lv30'])]));
      (PZ.titan || []).forEach(function (s) { tt.appendChild(el('p', null, [s])); });
      var lp = el('p', { class: 'pz__links' }, [el('a', { class: 'tag tag-cyan', href: 'espers.html#e-titan' }, ['泰坦卡片'])]);
      var tb2 = BOSSES.filter(function (x) { return x.name === '泰坦'; })[0];
      if (tb2) lp.appendChild(el('a', { class: 'tag tag-gold', href: 'bosses.html#b-' + tb2.id }, ['弱点与危险行动']));
      lp.appendChild(el('a', { class: 'tag', href: 'arena.html#battles' }, ['竞技场']));
      tt.appendChild(lp);
    }

    /* ---------- 祠堂问答 ---------- */
    var sh = byId('pz-shrine');
    if (sh) (PZ.shrineRules || []).forEach(function (s) {
      var li = el('li');
      var m = /^([^：]+)：(.+)$/.exec(s);
      if (m) { li.appendChild(el('b', null, [m[1]])); li.appendChild(el('span', null, [m[2]])); }
      else li.appendChild(el('span', null, [s]));
      sh.appendChild(li);
    });
  });

  /* 章节页「收集与支线触发点」里的谜题提醒卡（由 renderChapterCollect 调用） */
  function puzzleCard(n) {
    var list = ((PZ.puzzles || []).filter(function (p) { return p.chapter === n; }));
    if (!list.length) return null;
    var card = el('article', { class: 'panel col-card col-card--puzzle', id: 'puzzle-reminder' });
    card.appendChild(el('h3', { class: 'col-card__title' }, ['本章谜题', el('small', { class: 'col-card__n' }, [list.length + ' 个 · 进迷宫前先看'])]));
    var ul = el('ul', { class: 'col-list' });
    list.forEach(function (p) {
      var a = el('a', { href: 'puzzles.html#' + p.id }, [p.name]);
      ul.appendChild(el('li', null, [el('b', null, [a]), el('span', null, [p.when ? p.when + ' · ' : '', p.place, '：', p.solution, p.rewardItem ? ' → ' + p.rewardItem : ''])]));
    });
    card.appendChild(ul);
    card.appendChild(el('a', { class: 'btn btn-text', href: 'puzzles.html#list' }, ['看全部 9 个谜题', ico('i-chevron-r', 'ico ico--sm')]));
    return card;
  }


  /* =====================================================================
     14a. 竞技场（research/14 §一）
     ===================================================================== */
  A.addBoot(function initArena() {
    var host = byId('ar-battles');
    if (!host) return;
    var AR = D.arena14 || {};
    var RANK_ORDER = ['初级', '中级', '上级', '超上级'];
    var RANK_CLS = { '初级': 'tag', '中级': 'tag tag-cyan', '上级': 'tag tag-gold', '超上级': 'tag tag-spoil' };

    /* 位阶卡 */
    var rk = byId('ar-ranks');
    if (rk) {
      var grid = el('div', { class: 'rank-grid' });
      (AR.ranks || []).forEach(function (r) {
        var battles = (AR.battles || []).filter(function (b) { return b.rank === r.rank; });
        var card = el('article', { class: 'panel corner rank-card', id: 'rank-' + r.rank });
        card.appendChild(el('h3', { class: 'rank-card__name' }, [r.rank]));
        card.appendChild(el('p', { class: 'rank-card__lv' }, ['推荐 ', el('b', null, ['Lv' + r.lv])]));
        card.appendChild(el('dl', { class: 'rank-card__facts' }, [
          el('div', null, [el('dt', null, ['每次获胜']), el('dd', null, [r.perWin])]),
          el('div', null, [el('dt', null, ['奖杯']), el('dd', null, r.trophy ? [el('a', { class: 'lnk', href: 'endgame.html#trophies' }, [r.trophy])] : ['—'])]),
          el('div', null, [el('dt', null, ['解锁']), el('dd', null, [r.rank === '初级' ? '第 4 章开放' : '通关' + RANK_ORDER[RANK_ORDER.indexOf(r.rank) - 1]])])
        ]));
        card.appendChild(el('p', { class: 'rank-card__battles' }, [battles.map(function (b) { return b.lv; }).join(' → ') + ' · 敌 Lv' + battles[battles.length - 1].lv]));
        grid.appendChild(card);
      });
      rk.appendChild(grid);
    }

    /* 20 场表，按位阶分 4 张 */
    (AR.battles || []).length && RANK_ORDER.forEach(function (rank) {
      var list = (AR.battles || []).filter(function (b) { return b.rank === rank; });
      if (!list.length) return;
      var r = (AR.ranks || []).filter(function (x) { return x.rank === rank; })[0] || {};
      host.appendChild(el('h3', { class: 'sub-h', id: 'rank-table-' + rank }, [rank, el('span', { class: 'sub-h__n' }, ['推荐 Lv' + (r.lv || '') + ' · ' + list.length + ' 场 · 首胜报酬'])]));
      var t = el('table', { class: 'table table--arena' });
      t.appendChild(el('caption', { class: 'sr-only' }, ['竞技场 ' + rank + ' 战斗表']));
      var hr = el('tr');
      ['战斗', '推荐等级', '初次通关报酬', '敌人（等级）'].forEach(function (h) { hr.appendChild(el('th', { scope: 'col' }, [h])); });
      t.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      list.forEach(function (b) {
        var tr = el('tr', { id: 'battle-' + b.rank + '-' + b.no });
        tr.appendChild(el('td', null, [el('span', { class: RANK_CLS[b.rank] || 'tag' }, [b.rank]), ' ' + b.no]));
        tr.appendChild(el('td', { class: 'tn' }, [String(b.lv)]));
        var rewardCell = el('td');
        rewardCell.appendChild(el('b', null, [b.reward]));
        /* 报酬能链到站内卡片：大地之锤 → 谜题页泰坦；古老武具 → 装备页；魔石 → 魔石来源 */
        if (b.reward === '大地之锤') rewardCell.appendChild(el('a', { class: 'lnk lnk--sm', href: 'puzzles.html#pz-9' }, ['泰坦']));
        if (/^古老的/.test(b.reward)) rewardCell.appendChild(el('a', { class: 'lnk lnk--sm', href: 'endgame.html#oldgear' }, ['位置']));
        if (/^魔石/.test(b.reward)) rewardCell.appendChild(el('a', { class: 'lnk lnk--sm', href: 'checklist.html#tab-magicite' }, ['魔石来源']));
        if (/指环/.test(b.reward)) rewardCell.appendChild(el('a', { class: 'lnk lnk--sm', href: 'equipment.html#tab-acc' }, ['饰品']));
        tr.appendChild(rewardCell);
        /* 敌人：把已知首领名替换成链接 */
        var enc = el('td');
        var text = b.enemies;
        var hits = [];
        BOSSES.forEach(function (bb) { if (!bb.noData && text.indexOf(bb.name) >= 0) hits.push(bb.name); });
        hits.sort(function (x, y) { return y.length - x.length; });
        var ESC = new RegExp('[.*+?^${}()|[\\]\\\\]', 'g');
        var re = hits.length ? new RegExp('(' + hits.map(function (h) { return h.replace(ESC, '\\$&'); }).join('|') + ')', 'g') : null;
        var last = 0, m;
        while (re && (m = re.exec(text))) {
          if (m.index > last) enc.appendChild(document.createTextNode(text.slice(last, m.index)));
          var bb = BOSSES.filter(function (x) { return x.name === m[1]; })[0];
          enc.appendChild(el('a', { class: 'lnk', href: 'bosses.html#b-' + bb.id }, [m[1]]));
          last = m.index + m[1].length;
        }
        if (!hits.length) enc.textContent = text;
        else if (last < text.length) enc.appendChild(document.createTextNode(text.slice(last)));
        tr.appendChild(enc);
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      var _w2 = A.tableWrap(t, true); host.appendChild(_w2.wrap); host.appendChild(_w2.hint); 
    });

    /* 要点 */
    var tips = byId('ar-tips');
    if (tips) (AR.tips || []).forEach(function (s) {
      var m = /^([^：]+)：(.+)$/.exec(s);
      var body = el('span', null, m ? [el('b', { class: 'tips__b' }, [m[1] + '：']), m[2]] : [s]);
      tips.appendChild(el('li', null, [ico('i-info', 'ico ico--sm tips__mark'), body]));
    });

    /* ---------- 道具交换处：可勾选购物清单（独立存储键） ---------- */
    var SKEY = 'ffrs-arena-shop';
    var shop = byId('ar-shop');
    function readShop() { try { var v = JSON.parse(A.store.read(SKEY)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
    function writeShop(v) { return A.store.write(SKEY, JSON.stringify(v)); }
    if (shop) {
      var items = AR.shop || [];
      var q = byId('ar-q'), cert = byId('ar-cert'), only = byId('ar-only'), clear = byId('ar-clear'), empty = byId('ar-empty');
      A.setText('[data-ar-total]', String(items.length));
      A.setText('[data-ar-total2]', String(items.length));
      var groups = el('div', { class: 'shop-groups' });
      var rows = [];
      var byCert = [{ key: null, label: '无需证书' }, { key: '初级证书', label: '初级证书' }, { key: '中级证书', label: '中级证书' }, { key: '上级证书', label: '上级证书' }];
      byCert.forEach(function (g) {
        var list = items.filter(function (it) { return (it.cert || null) === g.key; });
        if (!list.length) return;
        var sec = el('section', { class: 'ck-group shop-group', 'data-cert': g.key || 'none' });
        sec.appendChild(el('h3', { class: 'ck-group__h' }, [el('span', null, [g.label]), el('span', { 'data-sg': g.key || 'none' }, ['0 / ' + list.length])]));
        var ul = el('ul', { class: 'ck-list ck-list--one' });
        list.forEach(function (it) {
          var key = 'shop-' + it.name;
          var input = el('input', { type: 'checkbox', class: 'vh', id: 'ck-' + key, 'data-key': key });
          var box = el('span', { class: 'ck__box', 'aria-hidden': 'true' }, [ico('i-check', 'ico ico--sm')]);
          var label = el('label', { class: 'ck', 'data-key': key }, [input, box, el('span', { class: 'ck__body' }, [
            el('span', { class: 'ck__name' }, [it.name]),
            el('span', { class: 'ck__meta' }, [el('b', { class: 'price' }, [it.price != null ? fmt(it.price) + ' 金币' : '价格待采'])])
          ])]);
          ul.appendChild(el('li', null, [label]));
          var rec = { it: it, li: label.parentNode, sec: sec, hay: [it.name, it.cert || '无需证书'].join(' ').toLowerCase() };
          rows.push(rec);
          input.addEventListener('change', (function (k) { return function () { var v = readShop(); if (input.checked) v[k] = true; else delete v[k]; writeShop(v); label.classList.toggle('is-checked', input.checked); refresh(true); }; })(key));
        });
        sec.appendChild(ul);
        groups.appendChild(sec);
      });
      shop.appendChild(groups);
      var timer = null;
      function refresh(savedFlag) {
        var v = readShop();
        var done = 0, total = 0, sum = 0, sumDone = 0;
        byCert.forEach(function (g) {
          var list = items.filter(function (it) { return (it.cert || null) === g.key; });
          if (!list.length) return;
          var got = 0;
          list.forEach(function (it) { total++; if (it.price != null) sum += it.price; if (v['shop-' + it.name]) { done++; got++; if (it.price != null) sumDone += it.price; } });
          A.setText('[data-sg="' + (g.key || 'none') + '"]', got + ' / ' + list.length);
        });
        var pct = A.setBar($('[data-ar-bar]'), done, total);
        A.setText('[data-ar-pct]', String(pct));
        A.setText('[data-ar-done]', String(done));
        A.setText('[data-sum-note]', '已买商品合计 ' + fmt(sumDone) + ' / ' + fmt(sum) + ' 金币（不含装备柜台）。');
        if (savedFlag) {
          var st = $('[data-ar-status]');
          if (st) { st.textContent = '已保存到本机'; clearTimeout(timer); timer = setTimeout(function () { st.textContent = ''; }, 2400); }
        }
      }
      function apply() {
        var needle = (q ? q.value : '').trim().toLowerCase();
        var cv = cert ? cert.value : '';
        var onlyOn = !!(only && only.checked);
        var v = readShop();
        var visible = 0;
        rows.forEach(function (r) {
          var ok = (!needle || r.hay.indexOf(needle) >= 0) && (!cv || (r.it.cert || 'none') === cv);
          var bought = !!v['shop-' + r.it.name];
          r.li.hidden = !ok || (onlyOn && bought);
          if (!r.li.hidden) visible++;
        });
        $$('[data-cert]', groups).forEach(function (sec) { sec.hidden = $$('.ck-list li:not([hidden])', sec).length === 0; });
        A.setText('[data-ar-count]', String(visible));
        A.show(empty, visible === 0 && rows.length > 0);
        A.show(clear, !!(needle || cv || onlyOn));
      }
      function reset() { if (q) q.value = ''; if (cert) cert.value = ''; if (only) { only.checked = false; var lab = only.closest('.switch'); if (lab) lab.classList.remove('is-checked'); } apply(); }
      if (q) q.addEventListener('input', apply);
      if (cert) cert.addEventListener('change', apply);
      if (only) only.addEventListener('change', function () { var lab = only.closest('.switch'); if (lab) lab.classList.toggle('is-checked', only.checked); apply(); });
      if (clear) clear.addEventListener('click', reset);
      $$('[data-ar-clear]').forEach(function (b) { b.addEventListener('click', reset); });
      var rb = byId('ar-reset');
      if (rb) rb.addEventListener('click', function () {
        if (!window.confirm('确定要清空购物清单的勾选吗？收集清单里的进度不受影响。')) return;
        writeShop({});
        Object.keys(rows).length && rows.forEach(function (r) { var inp = $('input', r.li); if (inp) inp.checked = false; r.li.firstElementChild.classList.remove('is-checked'); });
        refresh(true);
      });
      /* 恢复已保存勾选 */
      var v0 = readShop();
      rows.forEach(function (r) { var inp = $('input', r.li); var on = !!v0['shop-' + r.it.name]; if (inp) inp.checked = on; r.li.firstElementChild.classList.toggle('is-checked', on); });
      apply();
      refresh(false);
    }
    var gearNote = byId('ar-gear');
    if (gearNote) gearNote.appendChild(el('span', null, ['装备柜台：' + (AR.gearCounter || '')]));
    var md = byId('ar-magdeal');
    if (md && AR.magiciteDeal) md.appendChild(el('li', null, ['魔石账：' + AR.magiciteDeal]));
    var sup = byId('ar-super');
    if (sup) {
      var s = AR.superRewards || '';
      var m2 = /^超上级报酬效果：(.+)$/.exec(s);
      (m2 ? m2[1] : s).split('；').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (x) {
        var mm = /^(.+?)（(.+)）$/.exec(x);
        sup.appendChild(el('li', null, mm ? [el('b', null, [mm[1]]), el('span', null, [mm[2]])] : [x]));
      });
    }
  });

  /* =====================================================================
     14b. 偷窃（research/14 §二）
     ===================================================================== */
  A.addBoot(function initSteal() {
    var host = byId('st-gear');
    if (!host) return;
    var ST = D.steal14 || {};
    var intro = byId('st-intro');
    if (intro) (ST.intro || []).forEach(function (s) {
      var m = /^([^：]+)：(.+)$/.exec(s);
      intro.appendChild(el('li', null, m ? [el('b', null, [m[1]]), el('span', null, [m[2]])] : [s]));
    });
    var mag = byId('st-magicite');
    if (mag) {
      var t = el('table', { class: 'table table--steal' });
      t.appendChild(el('caption', { class: 'sr-only' }, ['偷魔石']));
      var hr = el('tr');
      ['道具', '对象（稀有）', '地点'].forEach(function (h) { hr.appendChild(el('th', { scope: 'col' }, [h])); });
      t.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      (ST.magicite || []).forEach(function (r) {
        tb.appendChild(el('tr', null, [el('td', null, [el('b', null, [r.item])]), el('td', null, [r.target]), el('td', null, [r.place])]));
      });
      t.appendChild(tb);
      var _w3 = A.tableWrap(t, true); mag.appendChild(_w3.wrap); mag.appendChild(_w3.hint); 
    }
    /* 只能偷到的装备 */
    var gear = ST.gear || [];
    var q = byId('st-q'), kind = byId('st-kind'), clear = byId('st-clear'), empty = byId('st-empty');
    A.setText('[data-st-total]', String(gear.length));
    var KINDS = ['饰品', '武器', '防具'];
    var GC = ST.gearCount || {};
    /* 一处来源 = {enemy, place}；没有「·」的来源只有 enemy（对象或地点混写，照原样显示）。
       多处来源时把配对写明（「恐鹤（林间道路）/ 迷失搜寻者（龙之颚）」），地点列只列地点 */
    function cellsOf(g) {
      var srcs = g.sources || [];
      var enemies = srcs.map(function (x) { return (x.place && srcs.length > 1) ? x.enemy + '（' + x.place + '）' : x.enemy; });
      var places = [];
      srcs.forEach(function (x) { if (x.place && places.indexOf(x.place) < 0) places.push(x.place); });
      return { enemy: enemies.join(' / ') || '—', place: places.join(' / ') || '—' };
    }
    var groups = [], rows = [];
    KINDS.forEach(function (k) {
      var list = gear.filter(function (g) { return g.kind === k; });
      if (!list.length) return;
      var srcRows = (GC.rowsByKind || {})[k];
      var sec = el('section', { class: 'ck-group steal-group', 'data-kind': k });
      sec.appendChild(el('h3', { class: 'ck-group__h' }, [el('span', null, [k]), el('span', { 'data-sg': k }, [list.length + ' 件' + (srcRows && srcRows !== list.length ? ' · ' + srcRows + ' 行来源' : '')])]));
      var t = el('table', { class: 'table table--steal' });
      var hr = el('tr');
      ['装备', '偷窃对象', '地点'].forEach(function (h) { hr.appendChild(el('th', { scope: 'col' }, [h])); });
      t.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      list.forEach(function (g) {
        var cells = cellsOf(g);
        var tr = el('tr');
        tr.appendChild(el('td', null, [el('b', null, [g.name])]));
        tr.appendChild(el('td', null, [cells.enemy]));
        tr.appendChild(el('td', null, [cells.place]));
        tb.appendChild(tr);
        rows.push({ g: g, tr: tr, sec: sec, hay: [g.name, g.raw || '', g.kind, cells.enemy, cells.place].join(' ').toLowerCase() });
      });
      t.appendChild(tb);
      var _w4 = A.tableWrap(t, true); sec.appendChild(_w4.wrap); sec.appendChild(_w4.hint); 
      groups.push(sec);
      host.appendChild(sec);
    });
    function apply() {
      var needle = (q ? q.value : '').trim().toLowerCase();
      var kv = kind ? kind.value : '';
      var visible = 0;
      rows.forEach(function (r) {
        var ok = (!needle || r.hay.indexOf(needle) >= 0) && (!kv || r.g.kind === kv);
        r.tr.hidden = !ok;
        if (ok) visible++;
      });
      groups.forEach(function (sec) { sec.hidden = $$('tbody tr:not([hidden])', sec).length === 0; });
      A.setText('[data-st-count]', String(visible));
      A.show(empty, visible === 0 && rows.length > 0);
      A.show(clear, !!(needle || kv));
    }
    function reset() { if (q) q.value = ''; if (kind) kind.value = ''; apply(); }
    if (q) q.addEventListener('input', apply);
    if (kind) kind.addEventListener('change', apply);
    if (clear) clear.addEventListener('click', reset);
    $$('[data-st-clear]').forEach(function (b) { b.addEventListener('click', reset); });
    apply();
    var cons = byId('st-cons');
    if (cons) (ST.consumables || []).forEach(function (s) { cons.appendChild(el('li', null, [ico('i-info', 'ico ico--sm tips__mark'), el('span', null, [s])])); });
    /* BOSS 偷窃 */
    var bh = byId('st-bosses');
    if (bh) {
      var bt = el('table', { class: 'table table--steal' });
      bt.appendChild(el('caption', { class: 'sr-only' }, ['BOSS 偷窃']));
      var bhr = el('tr');
      ['BOSS', '普通', '稀有'].forEach(function (h) { bhr.appendChild(el('th', { scope: 'col' }, [h])); });
      bt.appendChild(el('thead', null, [bhr]));
      var btb = el('tbody');
      (ST.bosses || []).forEach(function (r) {
        var tr = el('tr');
        var td = el('td');
        var bb = BOSSES.filter(function (x) { return x.name === r.boss || x.base === r.boss.replace(/ Ver\d+$/, '') || x.name === r.boss.replace(/ Ver\d+$/, '') || r.boss.indexOf(x.base) === 0; })[0];
        if (bb) td.appendChild(el('a', { class: 'lnk', href: 'bosses.html#b-' + bb.id }, [r.boss]));
        else td.appendChild(document.createTextNode(r.boss));
        tr.appendChild(td);
        [r.normal, r.rare].forEach(function (arr) {
          var c = el('td');
          if (!arr.length) c.appendChild(mute());
          else arr.forEach(function (n, i) { if (i) c.appendChild(document.createTextNode('、')); c.appendChild(document.createTextNode(n)); });
          tr.appendChild(c);
        });
        btb.appendChild(tr);
      });
      bt.appendChild(btb);
      var _w5 = A.tableWrap(bt, true); bh.appendChild(_w5.wrap); bh.appendChild(_w5.hint); 
    }
    var gold = byId('st-gold');
    if (gold && ST.gold) gold.appendChild(document.createTextNode(ST.gold));
    var sub = byId('st-gear-sub');
    if (sub && ST.gearCount) {
      var kinds = {};
      gear.forEach(function (g) { kinds[g.kind] = (kinds[g.kind] || 0) + 1; });
      sub.textContent = '商店、宝箱、任务、掉落都没有——只能偷。按饰品 / 武器 / 防具分组，可搜索。' + (GC.rows ? '共 ' + GC.rows + ' 行来源（饰品 ' + (GC.itemsByKind || {})['饰品'] + ' + 武器 ' + (GC.rowsByKind || {})['武器'] + ' 行 + 防具 ' + (GC.itemsByKind || {})['防具'] + '），符文射手有恐鹤、迷失搜寻者两处来源，去重后 ' + GC.items + ' 件（' : '共 ' + gear.length + ' 件（') + KINDS.filter(function (k) { return kinds[k]; }).map(function (k) { return k + ' ' + kinds[k]; }).join(' · ') + '）。';
    }
  });

  /* =====================================================================
     14c. 刷资源（research/14 §三）
     ===================================================================== */
  A.addBoot(function initFarming() {
    var host = byId('fa-spots');
    if (!host) return;
    var FA = D.farming14 || {};
    var rules = byId('fa-rules');
    if (rules) (FA.rules || []).forEach(function (s) {
      var m = /^([^：]+)：(.+)$/.exec(s);
      var li = el('li');
      if (m && !/MR 表/.test(m[1])) { li.appendChild(el('b', null, [m[1]])); li.appendChild(el('span', null, [m[2]])); }
      else li.appendChild(el('span', null, [s]));
      rules.appendChild(li);
    });
    var t = el('table', { class: 'table table--farm' });
    t.appendChild(el('caption', { class: 'sr-only' }, ['各章最佳地点']));
    var hr = el('tr');
    ['章', '经验值', '金币', 'MRP'].forEach(function (h) { hr.appendChild(el('th', { scope: 'col' }, [h])); });
    t.appendChild(el('thead', null, [hr]));
    var tb = el('tbody');
    (FA.spots || []).forEach(function (r) {
      var chLabel = /^\d+$/.test(r.chapter) ? '第 ' + r.chapter + ' 章' : '第 ' + r.chapter + ' 章';
      tb.appendChild(el('tr', null, [el('td', null, [el('b', null, [chLabel])]), el('td', null, [r.exp]), el('td', null, [r.gold]), el('td', null, [r.mrp])]));
    });
    t.appendChild(tb);
    var _w6 = A.tableWrap(t, true); host.appendChild(_w6.wrap); host.appendChild(_w6.hint); 
    var notes = byId('fa-notes');
    if (notes) (FA.notes || []).forEach(function (s) {
      var m = /^([^：]+)：(.+)$/.exec(s);
      notes.appendChild(el('li', null, m ? [el('b', null, [m[1]]), el('span', null, [m[2]])] : [s]));
    });
    var mr = byId('fa-mr');
    if (mr) {
      var mt = el('table', { class: 'table table--mr' });
      mt.appendChild(el('caption', { class: 'sr-only' }, ['MR1 到 MR9 的 MRP 与 AP']));
      var mhr = el('tr');
      ['MR', '所需 MRP', 'AP / 备注'].forEach(function (h) { mhr.appendChild(el('th', { scope: 'col' }, [h])); });
      mt.appendChild(el('thead', null, [mhr]));
      var mtb = el('tbody');
      (FA.mrTable || []).forEach(function (r) {
        mtb.appendChild(el('tr', null, [el('td', null, [el('b', null, ['MR' + r.mr])]), el('td', { class: 'tn' }, [r.mrp]), el('td', null, [r.note || '—'])]));
      });
      mt.appendChild(mtb);
      var _w7 = A.tableWrap(mt, true); mr.appendChild(_w7.wrap); mr.appendChild(_w7.hint); 
    }
  });


  /* =====================================================================
     14d / 15. 战斗页：能力值（research/14 §四）与状态异常速查（research/15 §七）
     ===================================================================== */
  A.addBoot(function initStatsStatus() {
    var S = D.stats14 || {};
    var defs = byId('stats-defs');
    if (defs) {
      var t = el('table', { class: 'table table--stats' });
      t.appendChild(el('caption', { class: 'sr-only' }, ['7 项能力值与 5 项战斗数值']));
      var hr = el('tr');
      ['能力值', '作用', '战斗数值', '来源 / 上限'].forEach(function (h) { hr.appendChild(el('th', { scope: 'col' }, [h])); });
      t.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      (S.stats || []).forEach(function (r) {
        tb.appendChild(el('tr', null, [el('td', null, [el('b', null, [r.name])]), el('td', null, [r.effect]), el('td', null, r.combat ? [r.combat] : [mute()]), el('td', null, r.source ? [r.source] : [mute()])]));
      });
      t.appendChild(tb);
      var _w8 = A.tableWrap(t, true); defs.appendChild(_w8.wrap); defs.appendChild(_w8.hint); 
    }
    var gr = byId('stats-growth');
    if (gr) {
      var KEYS = [['hp', 'HP'], ['mp', 'MP'], ['str', '力量'], ['vit', '体力'], ['mag', '魔力'], ['spr', '精神'], ['spd', '速度']];
      var gt = el('table', { class: 'table table--growth' });
      gt.appendChild(el('caption', { class: 'sr-only' }, ['8 位英雄 Lv1 到 Lv99 的能力值']));
      var ghr = el('tr');
      ghr.appendChild(el('th', { scope: 'col' }, ['英雄']));
      KEYS.forEach(function (k) { ghr.appendChild(el('th', { scope: 'col', class: 'tn' }, [k[1]])); });
      gt.appendChild(el('thead', null, [ghr]));
      var gtb = el('tbody');
      (S.growth || []).forEach(function (g) {
        var tr = el('tr');
        var td = el('td');
        var ch = (D.characters || []).filter(function (c) { return c.name === g.hero; })[0];
        td.appendChild(ch ? el('a', { class: 'lnk', href: 'characters.html#c-' + ch.slug }, [g.hero]) : document.createTextNode(g.hero));
        tr.appendChild(td);
        KEYS.forEach(function (k) {
          var c = el('td', { class: 'tn' });
          c.appendChild(el('span', { class: 'grow-from' }, [fmt(g.lv1[k[0]])]));
          c.appendChild(el('span', { class: 'grow-arrow', 'aria-hidden': 'true' }, ['→']));
          c.appendChild(el('b', { class: 'grow-to' }, [fmt(g.lv99[k[0]])]));
          tr.appendChild(c);
        });
        gtb.appendChild(tr);
      });
      gt.appendChild(gtb);
      var _w9 = A.tableWrap(gt, true); gr.appendChild(_w9.wrap); gr.appendChild(_w9.hint); 
    }
    var ty = byId('stats-types');
    if (ty && S.typeLine) {
      var m = /^物理型：(.+?)；魔法型：(.+?)。$/.exec(S.typeLine);
      if (m) {
        ty.appendChild(el('li', null, [el('b', null, ['物理型']), el('span', null, [m[1]])]));
        ty.appendChild(el('li', null, [el('b', null, ['魔法型']), el('span', null, [m[2]])]));
      } else ty.appendChild(el('li', null, [S.typeLine]));
    }

    /* ---------- 状态异常速查 ---------- */
    var E = D.endgame15 || {};
    var sq = byId('sq-table');
    if (sq) {
      var castersBy = {};
      (E.casters || []).forEach(function (c) { castersBy[c.status] = c; });
      var st = el('table', { class: 'table table--status' });
      st.appendChild(el('caption', { class: 'sr-only' }, ['状态异常速查']));
      var shr = el('tr');
      ['状态异常', '效果', '治疗道具', '预防装备 / 被动', '谁会施加（最早的首领）'].forEach(function (h) { shr.appendChild(el('th', { scope: 'col' }, [h])); });
      st.appendChild(el('thead', null, [shr]));
      var stb = el('tbody');
      (E.status || []).forEach(function (r) {
        var tr = el('tr', { id: 'status-' + r.name });
        var nameTd = el('td');
        nameTd.appendChild(el('span', { class: 'tag tag-status tag-status--name' }, [r.name]));
        tr.appendChild(nameTd);
        tr.appendChild(el('td', null, [r.effect]));
        tr.appendChild(el('td', null, [r.cure]));
        var pv = el('td');
        r.prevent.split('；').forEach(function (x, i) { if (i) pv.appendChild(el('br')); pv.appendChild(document.createTextNode(x)); });
        tr.appendChild(pv);
        var who = el('td', { class: 'sq-who' });
        var c = castersBy[r.name];
        if (c) {
          who.appendChild(el('span', { class: 'sq-kinds' }, [c.kinds + ' 种敌']));
          (c.sources || []).forEach(function (s2, i) {
            var line = el('small', { class: 'sq-src' });
            if (i) line.className += ' sq-src--more';
            (s2.bosses || []).forEach(function (nm, j) {
              if (j) line.appendChild(document.createTextNode(' / '));
              var bb = BOSSES.filter(function (x) { return x.name === nm; })[0];
              if (bb) { var a = el('a', { class: 'lnk', href: 'bosses.html#b-' + bb.id }); a.appendChild(document.createTextNode(nm)); line.appendChild(a); }
              else line.appendChild(document.createTextNode(nm));
            });
            if (s2.move) line.appendChild(document.createTextNode('「' + s2.move + '」'));
            if (s2.rate != null) line.appendChild(document.createTextNode(' ' + s2.rate + '%'));
            who.appendChild(line);
          });
        } else who.appendChild(mute());
        tr.appendChild(who);
        stb.appendChild(tr);
      });
      st.appendChild(stb);
      var _w10 = A.tableWrap(st, true); sq.appendChild(_w10.wrap); sq.appendChild(_w10.hint); 
    }
    var sn = byId('sq-notes');
    if (sn) (E.statusNotes || []).forEach(function (s) {
      if (/^谁会施加/.test(s)) return; /* 表格里已经按结构化显示，不再重复原文 */
      var m = /^\*\*(.+?)\*\*：?(.+)$/.exec(s) || /^(.+?)：(.+)$/.exec(s);
      sn.appendChild(el('li', null, m ? [el('b', null, [m[1].replace(/\*\*/g, '')]), el('span', null, [m[2]])] : [s]));
    });
  });


  /* =====================================================================
     15b. 通关与奖杯页：通关数据、终盘 BOSS、古老武具位置、商船、石板宝箱、洞窟之主
     ===================================================================== */
  A.addBoot(function initEndgame15() {
    var host = byId('eb-table');
    if (!host) return;
    var E = D.endgame15 || {};
    var cd = byId('cd-list');
    if (cd) (E.ngPlus || []).forEach(function (s) {
      var li = el('li');
      var m = /^(.{0,14}?)[：:](.+)$/.exec(s);
      if (m && !/，没有 New Game/.test(m[1])) { li.appendChild(el('b', null, [m[1]])); li.appendChild(el('span', null, [m[2]])); }
      else li.appendChild(el('span', null, [s]));
      cd.appendChild(li);
    });
    /* 终盘 BOSS 表 */
    var t = el('table', { class: 'table table--endboss' });
    t.appendChild(el('caption', { class: 'sr-only' }, ['终盘 BOSS 8 场']));
    var hr = el('tr');
    ['BOSS', '等级', 'HP', '地点', '备注'].forEach(function (h) { hr.appendChild(el('th', { scope: 'col' }, [h])); });
    t.appendChild(el('thead', null, [hr]));
    var tb = el('tbody');
    (E.bosses || []).forEach(function (r) {
      var tr = el('tr');
      var td = el('td');
      var b = BOSSES.filter(function (x) { return x.name === r.boss; })[0];
      var nm = el('b', null, [r.boss]);
      if (b) { var a = el('a', { class: 'lnk', href: 'bosses.html#b-' + b.id }); a.appendChild(nm); td.appendChild(a); td.appendChild(el('small', null, ['弱点与危险行动'])); }
      else td.appendChild(nm);
      tr.appendChild(td);
      tr.appendChild(el('td', { class: 'tn' }, [r.lv2 ? 'Lv' + r.lv + ' → Lv' + r.lv2 : 'Lv' + r.lv]));
      tr.appendChild(drawOnDiff(el('td', { class: 'tn' }), function () {
        var f = document.createDocumentFragment();
        f.appendChild(diffFrag('hp', r.hp));
        if (r.hp2) { f.appendChild(document.createTextNode(' → ')); f.appendChild(diffFrag('hp', r.hp2)); }
        return f;
      }));
      tr.appendChild(el('td', null, [r.place]));
      tr.appendChild(el('td', null, [r.note]));
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    var _w11 = A.tableWrap(t, true); host.appendChild(_w11.wrap); host.appendChild(_w11.hint); 
    var oth = byId('eb-others');
    if (oth && E.others) oth.appendChild(el('li', null, ['可选 BOSS 另有：' + E.others]));
    /* 古老武具位置 */
    var og = byId('og-table');
    if (og) {
      var ot = el('table', { class: 'table table--oldgear' });
      ot.appendChild(el('caption', { class: 'sr-only' }, ['十二武具的古老武具位置']));
      var ohr = el('tr');
      ['古老武具', '位置'].forEach(function (h) { ohr.appendChild(el('th', { scope: 'col' }, [h])); });
      ot.appendChild(el('thead', null, [ohr]));
      var otb = el('tbody');
      (E.oldGear || []).forEach(function (g) {
        var tr = el('tr');
        var td = el('td', null, [el('b', null, [g.name])]);
        var w = (D.gear10 || {}).twelve && (D.gear10.twelve || []).filter(function (x) { return x.type && (x.type === g.name.replace('古老的', '') || (g.name === '古老的披风' && x.guardian === '温德米亚特里克斯') || (g.name === '古老的金饰' && x.type === '饰品')); })[0];
        if (w) { td.appendChild(el('small', null, ['→ ' + w.weapon + '（' + w.guardian + '）'])); }
        tr.appendChild(td);
        var loc = el('td');
        loc.appendChild(document.createTextNode(g.place));
        if (/竞技场/.test(g.place)) loc.appendChild(el('a', { class: 'lnk lnk--sm', href: 'arena.html#battles' }, ['竞技场']));
        if (/商船/.test(g.place)) loc.appendChild(el('a', { class: 'lnk lnk--sm', href: '#ships' }, ['商船']));
        if (/石板碎片/.test(g.place)) loc.appendChild(el('a', { class: 'lnk lnk--sm', href: 'checklist.html#tab-slate' }, ['石板']));
        if (/雷达/.test(g.place)) loc.appendChild(el('a', { class: 'lnk lnk--sm', href: '#ships' }, ['雷达']));
        tr.appendChild(loc);
        otb.appendChild(tr);
      });
      ot.appendChild(otb);
      var _w12 = A.tableWrap(ot, true); og.appendChild(_w12.wrap); og.appendChild(_w12.hint); 
    }
    var on = byId('og-notes');
    if (on) (E.twelveNotes || []).forEach(function (s) { on.appendChild(el('li', null, [s])); });
    var cv = byId('cv-text');
    if (cv && E.caveIntro) cv.appendChild(el('span', null, [E.caveIntro.join(' ').replace(/`06`/, '首领弱点表')]));
    var ch = byId('ch-table');
    if (ch) {
      var ct = el('table', { class: 'table' });
      ct.appendChild(el('caption', { class: 'sr-only' }, ['最后三个石板碎片宝箱']));
      var chr = el('tr');
      ['碎片', '宝箱'].forEach(function (h) { chr.appendChild(el('th', { scope: 'col' }, [h])); });
      ct.appendChild(el('thead', null, [chr]));
      var ctb = el('tbody');
      (E.chests || []).forEach(function (r) { ctb.appendChild(el('tr', null, [el('td', { class: 'tn' }, ['第 ' + r.count + ' 个']), el('td', null, [r.item])])); });
      ct.appendChild(ctb);
      ch.appendChild(A.tableWrap(ct, false).wrap);
    }
    var cn = byId('ch-note');
    if (cn && E.chestNote) cn.appendChild(el('li', null, [E.chestNote]));
    var sh = byId('sh-table');
    if (sh) {
      var st = el('table', { class: 'table' });
      st.appendChild(el('caption', { class: 'sr-only' }, ['5 艘商船的商品与价格']));
      var shr = el('tr');
      ['商品', '价格', '备注'].forEach(function (h) { shr.appendChild(el('th', { scope: 'col' }, [h])); });
      st.appendChild(el('thead', null, [shr]));
      var stb = el('tbody');
      (E.ships || []).forEach(function (r) { stb.appendChild(el('tr', null, [el('td', null, [el('b', null, [r.item])]), el('td', { class: 'tn' }, [r.price != null ? fmt(r.price) + ' 金币' : '—']), el('td', null, [r.note || '—'])])); });
      st.appendChild(stb);
      sh.appendChild(A.tableWrap(st, false).wrap);
    }
    var shn = byId('sh-note');
    if (shn && E.shipNote) shn.appendChild(el('li', null, [E.shipNote]));
    /* 密西迪亚雷达 13 处隐藏宝藏（research/24 §三） */
    var rdHost = byId('radar-table');
    if (rdHost && E.radar) {
      var rdt = el('table', { class: 'table table--radar' });
      rdt.appendChild(el('caption', { class: 'sr-only' }, ['密西迪亚雷达 13 处隐藏宝藏：顺序、宝藏、扫描地点、所需雷达素材']));
      var rdr = el('tr');
      ['序', '宝藏', '扫描地点', '雷达'].forEach(function (h) { rdr.appendChild(el('th', { scope: 'col' }, [h])); });
      rdt.appendChild(el('thead', null, [rdr]));
      var rdb = el('tbody');
      (E.radar || []).forEach(function (r) {
        rdb.appendChild(el('tr', { 'data-radar-n': String(r.n) }, [
          el('td', { class: 'tn' }, [String(r.n)]),
          el('td', null, [el('b', null, [r.item])]),
          el('td', null, [r.place]),
          el('td', null, [el('span', { class: 'tag ' + (r.n <= 5 ? '' : r.n <= 9 ? 'tag-cyan' : 'tag-gold') }, [r.tier])])
        ]));
      });
      rdt.appendChild(rdb);
      var _rdw = A.tableWrap(rdt, true); rdHost.appendChild(_rdw.wrap); rdHost.appendChild(_rdw.hint);   /* 窄屏在容器里横滚，提示只在手机显示 */
    }
  });


  /* =====================================================================
     15. 怪物图鉴（assets/data/gen/db-enemies.js，只在本页加载）
     ===================================================================== */
  A.addBoot(function initMonsters() {
    var table = byId('m-table');
    if (!table) return;
    var EN = D.dbEnemies || {};
    var groups = EN.groups || [];
    var REG = EN.regions || {}, REG_LIST = EN.regionList || [], RACES = EN.races || {}, MAPS = EN.maps || {}, MAP_LIST = EN.mapList || [];
    var RES = EN.resKeys || ['Fire', 'Ice', 'Wind', 'Earth', 'Thunder', 'Water', 'Light', 'Dark'];
    var RESZH = EN.resZh || {}, STZ = EN.statusZh || {}, STK = EN.statusKeys || [], DRZ = EN.dropZh || [], LCZ = EN.locZh || [], SKZ = EN.skillRoleZh || [], SK = EN.skillIndex || {};
    var C = {}; CHAPTERS.forEach(function (c) { C[c.n] = c; });
    var fmtN = function (n) { return n == null ? '—' : fmt(n); };
    var akey = function (k) { return String(k).toLowerCase(); };
    /* 第二十四轮：怪物配图。图位三种：enemy-icon-<k>（游戏内敌人图标 128×128 透明底）、enemy-shot-<k>（没有图标的首领用战斗截图 640×360）、
       boss-<id>（站内已有的首领头图，按首领弱点表同名行复用）。列表里优先图标（40px 认得出来），详情里优先截图（点开放大）；都没有的标「图待补」 */
    function speciesImgs(g) {
      var ic = A.imageFor('enemy-icon-' + g.k), sh = A.imageFor('enemy-shot-' + g.k);
      var icon = ic ? { slot: 'enemy-icon-' + g.k, im: ic } : null, shot = sh ? { slot: 'enemy-shot-' + g.k, im: sh } : null;
      if (!shot) { var rows = (g.site && g.site.rows) || []; for (var i = 0; i < rows.length; i++) { var bs = 'boss-' + rows[i].id, bm = A.imageFor(bs); if (bm) { shot = { slot: bs, im: bm }; break; } } }
      return { icon: icon, shot: shot, main: icon || shot || null };
    }
    var nImg = 0, nTbd = 0;
    var RES_LC = RES.map(akey);
    var mapName = function (m) { var x = MAPS[m] || {}; return x.zh || m; };
    var regionZh = function (r) { return (REG[r] || {}).zh || r; };

    /* 每组预先算好：地区 / 章节 / 弱点 / 搜索用的文本 */
    var R = {};
    groups.forEach(function (g) {
      var regs = [], chs = [], weak = [], hay = [g.n, g.e || '', g.j || ''];
      g.tr.forEach(function (t) { hay.push(t); });
      var allNoWeak = true;
      g.vs.forEach(function (v) {
        hay.push(v.rw);
        v.rg.forEach(function (ri) { var r = REG_LIST[ri]; if (regs.indexOf(r) < 0) regs.push(r); (REG[r] || { ch: [] }).ch.forEach(function (n) { if (chs.indexOf(n) < 0) chs.push(n); }); });
        v.lc.forEach(function (l) { var m = MAP_LIST[l[0]]; if (hay.indexOf(m) < 0) hay.push(m); var r = REG_LIST[l[1]]; if (regs.indexOf(r) < 0) regs.push(r); (REG[r] || { ch: [] }).ch.forEach(function (n) { if (chs.indexOf(n) < 0) chs.push(n); }); });
        v.dr.forEach(function (d) { var n = EN.dropList[d[1]]; if (hay.indexOf(n) < 0) hay.push(n); });
        v.sk.forEach(function (s) { var k = SK[s[0]]; if (k) hay.push(k.n, k.j || '', k.e || ''); });
        var hasW = false;
        v.rs.split('').forEach(function (c, i) { if (c === 'W') { hasW = true; if (weak.indexOf(i) < 0) weak.push(i); } });
        if (hasW) allNoWeak = false;
      });
      g._regs = regs; g._chs = chs.slice(); g._weak = weak; g._noWeak = allNoWeak; g._hay = hay.join(' ').toLowerCase();
      /* 推断章节（build-db.js：地图名 / 首领弱点表 / 同名记录 / 竞技场名单）并进章节集合，页面上标来源 */
      g._inf = g.ic || [];
      g._inf.forEach(function (n) { if (g._chs.indexOf(n) < 0) g._chs.push(n); });
      g._chs.sort(); g._infSrcZh = (g.isrc || []).map(function (k) { return (EN.infer && EN.infer.srcZh || {})[k] || k; });
      R[g.k] = g;
    });
    A.setText('[data-m-total]', String(groups.length)); A.setText('[data-m-total2]', String(groups.length)); (function () { var c = $('[data-m-count]'); if (c) c.textContent = String(groups.length); })();
    A.setText('[data-m-boss]', String(groups.filter(function (g) { return g.b; }).length));
    A.setText('[data-m-pending]', String((EN.counts || {}).pendingRegion || 0));
    var infEl = $('[data-m-infer]'); if (infEl && EN.infer) infEl.textContent = EN.infer.pendingInferredSpecies + ' 种已按其他证据推出章节（标「按…推断」），' + EN.infer.stillPending.length + ' 种仍待关联';
    var lvMin = function (g) { return Math.min.apply(null, g.vs.map(function (v) { return v.lv; })); };
    var lvMax = function (g) { return Math.max.apply(null, g.vs.map(function (v) { return v.lv; })); };
    var range = function (g, f) { var a = g.vs.map(f), mn = Math.min.apply(null, a), mx = Math.max.apply(null, a); return mn === mx ? fmtN(mn) : fmtN(mn) + '–' + fmtN(mx); };

    /* ---------- 表头 ---------- */
    var hr = el('tr');
    var thHp = A.sortTh('HP', 'hp', true), thBr = A.sortTh('破防槽', 'br', true);
    [A.sortTh('名称', 'name'), A.sortTh('等级', 'lv', true), thHp, thBr, A.sortTh('种族', 'race'), A.sortTh('地区（章节）', 'region'), A.sortTh('弱点', 'weak'), el('th', { scope: 'col' }, ['类型'])].forEach(function (h) { hr.appendChild(h); });
    function labelTh(th, base) { var b = $('.th-sort', th); if (b && b.firstChild) b.firstChild.nodeValue = base + (diffNormal() ? '' : '（换算值）'); }
    function applyDiffLabels() { labelTh(thHp, 'HP'); labelTh(thBr, '破防槽'); }
    table.tHead.appendChild(hr);
    var tbody = table.tBodies[0];

    /* ---------- 行 ---------- */
    var rows = [];
    var detailOf = {};
    var diffCells = [];
    function cellDiff(node, fn) { function go() { node.textContent = fn(); } go(); diffCells.push(go); return node; }
    A.diffOn(function () { applyDiffLabels(); diffCells.forEach(function (f) { f(); }); Object.keys(detailOf).forEach(function (k) { var d = detailOf[k]; if (d && !d.hidden && d._draw) d._draw(); }); });
    groups.forEach(function (g) {
      var tr = el('tr', { id: g.k, 'data-m': g.k, tabindex: '0', role: 'button', 'aria-expanded': 'false', 'aria-controls': g.k + '-d' });
      var gImg = speciesImgs(g);
      if (gImg.main) nImg++; else nTbd++;
      var nameTd = el('td', { class: 'm-name' });
      var nrow = el('div', { class: 'm-name__row' });
      if (gImg.main) {
        /* 带 .ph 基类走站内「图位有图」口径（.ph--img img 全部加载、署名齐全）；图标是透明底，加 ph--alpha；40px 小图不要占位框的描边 / 角标 / 底色（样式见 .m-ico） */
        var nic = el('span', { class: 'm-ico ph ph--img ' + (gImg.main === gImg.icon ? 'm-ico--icon ph--alpha' : 'm-ico--shot'), 'data-slot': gImg.main.slot, 'data-size': gImg.main.im.w + 'x' + gImg.main.im.h, 'data-credit': gImg.main.im.credit || '', 'aria-hidden': 'true' }, [
          el('img', { src: gImg.main.im.src, width: '40', height: '40', alt: '', loading: 'lazy', decoding: 'async' }),
          el('span', { class: 'ph__credit sr-only', 'aria-hidden': 'true' }, [gImg.main.im.credit || ''])
        ]);
        nrow.appendChild(nic);
      } else {
        nrow.appendChild(el('span', { class: 'm-ico m-ico--tbd' }, [el('span', { class: 'tag tag--none' }, ['图待补'])]));
      }
      var ntxt = el('span', { class: 'm-name__txt' });
      ntxt.appendChild(el('b', null, [g.n]));
      ntxt.appendChild(el('small', null, [[g.e || '', g.j && g.j !== g.n ? g.j : ''].filter(Boolean).join(' · ') || '—']));
      if (g.vs.length > 1) ntxt.appendChild(el('span', { class: 'tag tag-cyan' }, [g.vs.length + ' 个变体']));
      nrow.appendChild(ntxt);
      nameTd.appendChild(nrow);
      tr.appendChild(nameTd);
      tr.appendChild(el('td', { class: 'tn' }, [range(g, function (v) { return v.lv; })]));
      tr.appendChild(cellDiff(el('td', { class: 'tn' }), function () { return diffRange('hp', g.vs.map(function (v) { return v.hp; })); }));
      tr.appendChild(cellDiff(el('td', { class: 'tn' }), function () { return diffRange('br', g.vs.map(function (v) { return v.br; })); }));
      tr.appendChild(el('td', null, [RACES[g.r] ? el('span', { class: 'is-tbd', title: '种族译名待核' }, [RACES[g.r]]) : g.r]));
      var regTd = el('td', { class: 'm-region' });
      var chs = g._chs;
      if (chs.length) {
        regTd.appendChild(el('span', null, [chs.map(function (n) { return '第 ' + n + ' 章'; }).join(' / ')]));
        if (g._inf.length && g._inf.length === chs.length) regTd.appendChild(el('small', { class: 'is-tbd', title: '地区是「待关联」或无地区，章节按其他证据推断' }, ['按' + g._infSrcZh.join('、') + '推断']));
        else if (g._inf.length) regTd.appendChild(el('small', { class: 'is-tbd', title: '部分变体的章节按其他证据推断' }, ['部分变体按' + g._infSrcZh.join('、') + '推断']));
        regTd.appendChild(el('small', null, [g._regs.map(regionZh).join(' / ')]));
      }
      else regTd.appendChild(el('span', { class: 'is-tbd' }, [g._regs.map(regionZh).join(' / ') || '待关联']));
      tr.appendChild(regTd);
      var wTd = el('td', { class: 'm-weak' });
      if (g._weak.length) g._weak.forEach(function (i) { wTd.appendChild(attrChip('weak', akey(RES[i]))); });
      else wTd.appendChild(el('span', { class: 'tag tag--none' }, ['无弱点']));
      tr.appendChild(wTd);
      tr.appendChild(el('td', null, [g.b ? el('span', { class: 'tag tag-gold' }, ['首领']) : el('span', { class: 'tag' }, ['普通'])]));
      tbody.appendChild(tr);
      rows.push({ el: tr, sort: { name: g.n, lv: lvMin(g), hp: Math.max.apply(null, g.vs.map(function (v) { return v.hp; })), br: Math.max.apply(null, g.vs.map(function (v) { return v.br; })), race: RACES[g.r] || g.r, region: chs.length ? chs[0] : 99, weak: g._weak.length ? -g._weak.length : 0 } });
    });

    A.setText('[data-m-img]', String(nImg)); A.setText('[data-m-tbd]', String(nTbd));
    /* ---------- 详情（第一次展开时构建） ---------- */
    var cur = {}; /* 每组当前选中的变体序号 */
    function toggle(g, open) {
      var tr = byId(g.k);
      var d = detailOf[g.k];
      if (open !== false && !d) { d = buildDetail(g); detailOf[g.k] = d; tr.parentNode.insertBefore(d, tr.nextSibling); }
      if (!d) return;
      var on = open === undefined ? d.hidden : !!open;
      d.hidden = !on;
      tr.setAttribute('aria-expanded', String(on));
      tr.classList.toggle('is-open', on);
    }
    function closeAll() { Object.keys(detailOf).forEach(function (k) { toggle(detailOf[k]._g, false); }); }
    function buildDetail(g) {
      cur[g.k] = cur[g.k] || 0;
      var tr = el('tr', { class: 'm-detail', id: g.k + '-d', hidden: true });
      var td = el('td', { colspan: '8' });
      /* 详情放在表格里，但宽度按可见区域算（容器查询单位）并吸附在左侧：手机上表格横向滑动时详情不会被裁掉 */
      var inner = el('div', { class: 'm-detail__in' });
      td.appendChild(inner);
      tr.appendChild(td); tr._g = g;
      function draw() {
        var v = g.vs[cur[g.k]];
        inner.textContent = '';
        /* 配图（第二十五轮审查后并进标题行，三种形态结构相同）：图在名字左边；说明（署名 / 图待补）是名字块的第三行。
           有战斗截图 → 16:9 缩略图，点开走定位图弹层（可缩放看原图）；只有图标 → 128px 原尺寸（源图只有 128，再大会糊，所以不进弹层）；都没有 → 不放图、第三行写「图待补」 */
        var gi = speciesImgs(g);
        var head = el('div', { class: 'm-detail__head' });
        if (gi.shot) {
          var nameJ = g.n + (g.j && g.j !== g.n ? '（' + g.j + '）' : '');
          head.appendChild(el('div', { class: 'm-fig m-fig--shot' }, [shotThumbEl(gi.shot.slot, nameJ + ' · 战斗截图', '', { kind: '战斗截图', name: nameJ })]));
        } else if (gi.icon) {
          head.appendChild(el('div', { class: 'm-fig m-fig--ico' }, [el('img', { src: gi.icon.im.src, width: '128', height: '128', alt: g.n + '的游戏内图标', loading: 'lazy', decoding: 'async' })]));
        }
        var idBlock = el('div', { class: 'm-detail__id' }, [
          el('h3', { class: 'm-detail__name' }, [g.n, g.b ? el('span', { class: 'tag tag-gold' }, ['首领']) : null, el('span', { class: 'tag' }, [RACES[g.r] || g.r])]),
          el('p', { class: 'm-detail__alias' }, [[g.e, g.j].filter(Boolean).join(' / ') || '英文名待核'])
        ]);
        if (gi.shot) idBlock.appendChild(el('p', { class: 'm-fig__cap' }, [gi.shot.im.credit || '截图：game8.jp（日文界面）']));
        else if (gi.icon) idBlock.appendChild(el('p', { class: 'm-fig__cap' }, ['游戏内敌人图标 · ' + (gi.icon.im.source || '')]));
        else idBlock.appendChild(el('p', { class: 'm-fig m-fig--tbd' }, [el('span', { class: 'tag tag--none' }, ['图待补']), ' 这只怪物还没有图片（游戏内图标与战斗截图都没找到）。']));
        head.appendChild(idBlock);
        head.appendChild(g.tr.length ? el('ul', { class: 'm-traits' }, g.tr.map(function (t) { return el('li', null, [ico('i-info', 'ico ico--sm tips__mark'), el('span', null, [t])]); })) : el('p', { class: 'mute' }, ['图鉴里没有特性说明']));
        inner.appendChild(head);
        /* 变体选择 */
        if (g.vs.length > 1) {
          var chips = el('div', { class: 'm-variants', role: 'tablist', 'aria-label': '变体' });
          g.vs.forEach(function (x, i) {
            var label = 'Lv' + x.lv + (x.rg.length ? ' · ' + x.rg.map(function (ri) { return regionZh(REG_LIST[ri]); }).join('/') : '');
            var b = el('button', { type: 'button', role: 'tab', class: 'm-variant' + (i === cur[g.k] ? ' is-cur' : ''), 'aria-selected': String(i === cur[g.k]) }, [label, x.rw !== g.j && x.rw !== g.n ? el('small', null, [x.rw]) : null]);
            b.addEventListener('click', function () { cur[g.k] = i; draw(); });
            chips.appendChild(b);
          });
          inner.appendChild(chips);
        }
        /* 数值 */
        inner.appendChild(el('dl', { class: 'm-stats' }, [
          ['等级', 'Lv' + v.lv], ['HP', diffFrag('hp', v.hp)], ['MP', fmtN(v.mp)], ['破防槽', diffFrag('br', v.br)], ['攻击', fmtN(v.at)], ['防御', fmtN(v.df)], ['魔力', fmtN(v.mg)], ['精神', fmtN(v.md)], ['神圣', fmtN(v.dv)], ['速度', diffFrag('spd', v.ag)], ['经验', fmtN(v.ex)], ['金币', fmtN(v.gi)],
          ['精通点数 MRP', (function () { if (v.mrp == null) return '—'; var f = document.createDocumentFragment(); f.appendChild(document.createTextNode(fmtN(v.mrp))); f.appendChild(el('small', { class: 'diff-tag', title: '图鉴补录（bestiary-fill.json 变体值）；专家难度下场内获得的 MRP ×1.5' }, ['图鉴补录'])); return f; })()]
        ].map(function (p) { return el('div', null, [el('dt', null, [p[0]]), el('dd', null, [p[1]])]); })));
        /* 两源不一致（配置 vs 图鉴补录 / 攻略补录） */
        var xds = (g.xd || []).concat(v.xd || []);
        if (xds.length) inner.appendChild(el('ul', { class: 'm-cmp__diff' }, xds.map(function (x) { return el('li', null, [el('span', { class: 'tag tag-spoil' }, ['两源不一致']), x]); })));
        inner.appendChild(el('p', { class: 'm-meta' }, ['配置名 ' + v.rw, v.eh ? el('span', { class: 'tag tag-spoil' }, ['强化标记']) : null, v.ex === 0 && v.gi === 0 ? '· 剧情战：不给经验与金币' : null,
          v.ic ? el('span', { class: 'tag tag-gold', title: '这条记录的地区是「待关联」或无地区，章节是推断出来的' }, ['第 ' + v.ic.join(' / ') + ' 章 · 按' + ((EN.infer && EN.infer.srcZh || {})[v.is] || v.is) + '推断']) : null]));
        /* 属性相性 8 格 */
        var RS_LABEL = { W: '弱点', H: '半减', I: '无效', A: '吸收', N: '—' };
        var grid = el('div', { class: 'rs-grid', role: 'table', 'aria-label': '属性相性' });
        v.rs.split('').forEach(function (c, i) {
          grid.appendChild(el('div', { class: 'rs-cell rs--' + c + ' a-' + akey(RES[i]), role: 'row' }, [svg('aico a-' + akey(RES[i]), 'a-' + akey(RES[i]), '0 0 8 8'), el('span', { class: 'rs-cell__attr' }, [RESZH[RES[i]] || RES[i]]), el('b', { class: 'rs-cell__v' }, [RS_LABEL[c]])]));
        });
        inner.appendChild(grid);
        /* 状态耐性 17 项 */
        var st = el('div', { class: 'm-status' });
        st.appendChild(el('h4', { class: 'm-sub' }, ['状态耐性', el('small', null, ['配置里的耐性值，100 = 免疫'])]));
        var any = false;
        var chips2 = el('p', { class: 'm-status__list' });
        v.st.forEach(function (n, i) { if (!n) return; any = true; chips2.appendChild(el('span', { class: 'st-chip' + (n >= 100 ? ' is-immune' : '') }, [STZ[STK[i]] || STK[i], n >= 100 ? '免疫' : '耐性 ' + n])); });
        if (!any) chips2.appendChild(el('span', { class: 'mute' }, ['无耐性']));
        st.appendChild(chips2);
        inner.appendChild(st);
        /* 掉落与偷窃 */
        var dr = el('div', { class: 'm-drops' });
        dr.appendChild(el('h4', { class: 'm-sub' }, ['掉落与偷窃', el('small', null, ['括号里是配置原值的几率'])]));
        var dl = el('ul', { class: 'm-drops__list' });
        if (!v.dr.length) {
          if (v.fd === 'none') dl.appendChild(el('li', null, [el('span', { class: 'tag tag-cyan' }, ['图鉴补录']), el('span', null, ['没有可掉落的道具，也没有可偷窃的道具'])]));
          else if (Array.isArray(v.fd) && v.fd.length) v.fd.forEach(function (d) { dl.appendChild(el('li', null, [el('span', { class: 'm-drops__type' }, [DRZ[d[0]]]), el('b', null, [d[1]]), el('span', { class: 'tag tag-cyan' }, ['图鉴补录'])])); });
          else dl.appendChild(el('li', { class: 'mute' }, ['没有掉落与偷窃记录（待补）']));
        }
        v.dr.forEach(function (d) {
          var it = EN.items[EN.dropList[d[1]]] || {};
          var li = el('li', null, [el('span', { class: 'm-drops__type' }, [DRZ[d[0]]]), el('b', null, [EN.dropList[d[1]]]), it.en ? el('small', null, [it.en]) : null, el('span', { class: 'm-drops__rate' }, ['率 ' + d[2]])]);
          dl.appendChild(li);
        });
        dr.appendChild(dl);
        inner.appendChild(dr);
        /* 出现地点 */
        var lc = el('div', { class: 'm-locs' });
        lc.appendChild(el('h4', { class: 'm-sub' }, ['出现地点与类型']));
        var ll = el('ul', { class: 'm-locs__list' });
        var seen = {};
          if (!v.lc.length && v.fl) ll.appendChild(el('li', null, [ico('i-pin', 'ico ico--sm'), el('b', null, [v.fl.t]), el('span', { class: 'tag tag-cyan' }, [v.fl.s === 'research' ? '攻略补录' : '图鉴补录']), v.fl.d ? el('small', null, [v.fl.d]) : null]));
          else if (!v.lc.length) ll.appendChild(el('li', { class: 'is-tbd' }, [(v.rg.length ? ' IndieTome 未关联地区，也没有地点记录（' + v.rg.map(function (ri) { return regionZh(REG_LIST[ri]); }).join(' / ') + '）' : '地点待关联') + (v.lcr ? '；待补（' + v.lcr + '）' : '') + (v.ic ? '；章节按' + ((EN.infer && EN.infer.srcZh || {})[v.is] || v.is) + '推断' : '')]));
        v.lc.forEach(function (l) {
          var m = MAP_LIST[l[0]], k = m + '|' + l[1] + '|' + l[2] + '|' + l[3];
          if (seen[k]) return; seen[k] = 1;
          var mi = MAPS[m] || {};
          var li = el('li', null, [ico('i-pin', 'ico ico--sm'), el('b', null, [mapName(m)]), mi.zh ? el('small', { class: 'is-tbd' }, ['原文 ' + m]) : mi.check ? el('small', { class: 'is-tbd' }, ['译名与所属待核']) : null, mi.en ? el('small', null, [mi.en]) : null, mi.note ? el('small', { class: 'm-loc-note' }, [mi.note]) : null,
            el('span', { class: 'tag' }, [LCZ[l[2]] || String(l[2])]), el('span', null, [regionZh(REG_LIST[l[1]])]), l[2] === 1 && l[3] != null ? el('small', null, ['权重 ' + l[3] + ' / ' + l[4]]) : null]);
          ll.appendChild(li);
        });
        lc.appendChild(ll);
        inner.appendChild(lc);
        /* 技能 */
        var sk = el('div', { class: 'm-skills' });
        sk.appendChild(el('h4', { class: 'm-sub' }, ['技能', el('small', null, ['从能力索引取名；几率为配置原值'])]));
        var sl = el('ul', { class: 'm-skills__list' });
        v.sk.forEach(function (s) {
          var k = SK[s[0]] || {};
          var li = el('li', null, []);
          li.appendChild(el('a', { class: 'lnk', href: 'abilities.html#a-' + s[0] }, [k.n || ('技能 ' + s[0])]));
          if (k.e) li.appendChild(el('small', null, [k.e]));
          if (k.el && k.el !== 'None') li.appendChild(attrChip('weak', akey(k.el)));
          li.appendChild(el('span', { class: 'tag' + (s[2] === 3 ? ' tag-gold' : '') }, [SKZ[s[2]] || '']));
          if (s[1] != null) li.appendChild(el('small', null, [s[2] === 2 ? '几率 ' + s[1] : String(s[1])]));
          sl.appendChild(li);
        });
        sk.appendChild(sl);
        inner.appendChild(sk);
        /* 与首领弱点表并排 */
        inner.appendChild(compareBlock(g, v));
      }
      tr._draw = draw;
      draw();
      return tr;
    }
    function compareBlock(g, v) {
      var box = el('div', { class: 'm-cmp' });
      var site = g.site;
      if (!site || !site.rows.length) {
        box.appendChild(el('h4', { class: 'm-sub' }, ['首领弱点表']));
        var p0 = el('p', { class: 'mute' }, ['这张表里没有这个敌人' + (g.b ? '（可能是剧情战或未列入的 BOSS）' : '（普通敌人）') + '。打法的权威表仍是']);
        p0.appendChild(el('a', { href: 'bosses.html' }, ['首领弱点表']));
        box.appendChild(p0);
        return box;
      }
      var stTxt = { same: '一致', varies: '弱点随形态变化', partial: '部分变体一致', merged: '弱点表合并了多个形态', diff: '两源不一致', nodata: '弱点表无数据' }[site.st] || site.st;
      var d = site.diff[cur[g.k]] || [];
      var merged = site.st === 'merged';
      box.appendChild(el('h4', { class: 'm-sub' }, ['首领弱点表并排对照', el('span', { class: 'tag ' + (d.length ? (merged ? 'tag-gold' : 'tag-spoil') : site.st === 'same' ? 'tag-cyan' : 'tag-gold'), id: g.k + '-cmp' }, [d.length ? (merged ? '弱点表合并多形态 · 本形态有差异' : '两源不一致') : stTxt])]));
      var t = el('table', { class: 'table table--cmp' });
      var h = el('tr'); ['来源', '等级', '破防槽', 'HP', '弱点', '耐性 / 吸收 / 无效'].forEach(function (x) { h.appendChild(el('th', { scope: 'col' }, [x])); });
      t.appendChild(el('thead', null, [h]));
      var tb = el('tbody');
      site.rows.forEach(function (r) {
        var src = el('td', null, [el('a', { class: 'lnk', href: 'bosses.html#b-' + r.id }, [r.name]), el('small', null, ['首领弱点表'])]);
        var weakTd = el('td');
        if (r.noData) weakTd.appendChild(tbd('待采集'));
        else if (r.weakVaries) weakTd.appendChild(variesTag(r.weakVaries === 'all' ? '每形态变化' : ''));
        else weakTd.appendChild(el('span', null, [r.weakText]));
        var tr2 = el('tr', null, [
          src,
          el('td', { class: 'tn' }, [r.noData ? '—' : r.lv]),
          el('td', { class: 'tn' }, [r.noData || !r.gauge ? '—' : diffFrag('br', r.gauge)]),
          el('td', { class: 'tn' }, [(function () {
            if (!r.hp) return '—';
            var f = document.createDocumentFragment();
            f.appendChild(diffFrag('hp', r.hp));
            if (r.hp2) { f.appendChild(document.createTextNode(' → ')); f.appendChild(diffFrag('hp', r.hp2)); }
            return f;
          })()]),
          weakTd,
          el('td', null, [r.otherText || '—'])
        ]);
        tb.appendChild(tr2);
      });
      /* 配置（本变体） */
      var sets = { W: [], H: [], I: [], A: [] };
      v.rs.split('').forEach(function (c, i) { if (sets[c]) sets[c].push(i); });
      var cfgWeak = el('td'); if (sets.W.length) sets.W.forEach(function (i) { cfgWeak.appendChild(attrChip('weak', akey(RES[i]))); }); else cfgWeak.appendChild(el('span', { class: 'tag tag--none' }, ['无弱点']));
      var cfgOther = el('td'); ['H', 'A', 'I'].forEach(function (c) { sets[c].forEach(function (i) { cfgOther.appendChild(attrChip(c === 'H' ? 'resist' : c === 'A' ? 'absorb' : 'null', akey(RES[i]))); }); }); if (!sets.H.length && !sets.A.length && !sets.I.length) cfgOther.appendChild(mute());
      tb.appendChild(el('tr', { class: 'is-cfg' }, [el('td', null, [el('b', null, [v.rw]), el('small', null, ['配置值（本变体）'])]), el('td', { class: 'tn' }, ['Lv' + v.lv]), el('td', { class: 'tn' }, [diffFrag('br', v.br)]), el('td', { class: 'tn' }, [diffFrag('hp', v.hp)]), cfgWeak, cfgOther]));
      t.appendChild(tb);
      box.appendChild(t);
      if (d.length) { var ul = el('ul', { class: 'm-cmp__diff' }); d.forEach(function (x) { ul.appendChild(el('li', null, [el('span', { class: 'tag ' + (merged ? 'tag-gold' : 'tag-spoil') }, [merged ? '本形态与合并行的差异' : '两源不一致']), x])); }); box.appendChild(ul); }
      if (merged) box.appendChild(el('p', { class: 'table-notes' }, ['各变体相性的并集与弱点表那一行相同：弱点表把 ' + g.vs.length + ' 个形态合在一行写了。']));
      if (!d.length && site.st === 'partial') box.appendChild(el('p', { class: 'table-notes' }, ['同名有 ' + g.vs.length + ' 个变体，弱点表只给了 ' + site.rows.length + ' 行；本变体与其中一行完全一致，其他变体切换上方标签查看。']));
      return box;
    }

    /* ---------- 展开 / 收起 ---------- */
    tbody.addEventListener('click', function (e) {
      var tr = e.target.closest('tr[data-m]');
      if (!tr || e.target.closest('a, button')) return;
      var g = R[tr.getAttribute('data-m')]; if (!g) return;
      toggle(g, undefined);
    });
    tbody.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var tr = e.target.closest('tr[data-m]'); if (!tr) return;
      e.preventDefault(); toggle(R[tr.getAttribute('data-m')], undefined);
    });
    /* 排序前先收起详情（详情行是独立的一行，不参与排序） */
    table.tHead.addEventListener('click', function (e) { if (e.target.closest('.th-sort')) closeAll(); }, true);
    var sorter = A.sortableTable(table, rows);

    /* ---------- 筛选 ---------- */
    var q = byId('m-q'), reg = byId('m-region'), race = byId('m-race'), weak = byId('m-weak'), boss = byId('m-boss'), skill = byId('m-skill'), clear = byId('m-clear'), empty = byId('m-empty');
    /* 地区（章节）下拉：按章节归并 */
    var optByCh = {};
    REG_LIST.forEach(function (r) {
      var chs = (REG[r] || {}).ch || [];
      chs.forEach(function (n) { (optByCh[n] = optByCh[n] || []).push(REG[r].zh); });
      if (!chs.length && r !== 'None') (optByCh[r] = optByCh[r] || []).push(REG[r].zh);
    });
    var CH_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, '地点待关联', 'None'];
    CH_ORDER.forEach(function (k) {
      if (!optByCh[k]) return;
      var label = typeof k === 'number' ? '第 ' + k + ' 章（' + optByCh[k].join(' · ') + '）' : (k === 'None' ? '无地区' : '待关联');
      reg.appendChild(el('option', { value: String(k) }, [label]));
    });
    Object.keys(RACES).forEach(function (r) { race.appendChild(el('option', { value: r }, [RACES[r] + '（' + r + '）'])); });
    RES.forEach(function (k) { weak.appendChild(el('option', { value: akey(k) }, ['弱' + (RESZH[k] || k)])); });
    function apply() {
      var needle = (q.value || '').trim().toLowerCase(), skq = (skill.value || '').trim().toLowerCase();
      var rv = reg.value, rc = race.value, wv = weak.value, bv = boss.value;
      var visible = 0;
      rows.forEach(function (r) {
        var g = R[r.el.getAttribute('data-m')];
        var ok = (!needle || g._hay.indexOf(needle) >= 0);
        if (ok && rv) ok = (rv === 'None' ? g._regs.indexOf('None') >= 0 && !g._chs.length : rv === '地点待关联' ? g._regs.indexOf('地点待关联') >= 0 : g._chs.indexOf(Number(rv)) >= 0);
        if (ok && rc) ok = g.r === rc;
        if (ok && wv) ok = (wv === 'none' ? g._noWeak : g._weak.indexOf(RES_LC.indexOf(wv)) >= 0);
        if (ok && bv) ok = (bv === 'boss') === g.b;
        if (ok && skq) ok = g.vs.some(function (v) { return v.sk.some(function (s) { var k = SK[s[0]] || {}; return (k.n + ' ' + (k.j || '') + ' ' + (k.e || '')).toLowerCase().indexOf(skq) >= 0; }); });
        r.el.hidden = !ok;
        if (ok) visible++; else if (detailOf[g.k] && !detailOf[g.k].hidden) toggle(g, false);
      });
      A.setText('[data-m-count]', String(visible));
      A.show(empty, visible === 0 && rows.length > 0);
      A.show(clear, !!(needle || rv || rc || wv || bv || skq));
    }
    function reset() { q.value = ''; reg.value = ''; race.value = ''; weak.value = ''; boss.value = ''; skill.value = ''; apply(); }
    [q, skill].forEach(function (i) { i.addEventListener('input', apply); });
    [reg, race, weak, boss].forEach(function (i) { i.addEventListener('change', apply); });
    if (clear) clear.addEventListener('click', reset);
    $$('[data-m-clear]').forEach(function (b) { b.addEventListener('click', reset); });
    apply();

    /* ---------- 掉落 / 偷窃反查 ---------- */
    var ITEMS = EN.items || {};
    var rq = byId('r-q'), rt = byId('r-type'), rout = byId('r-out'), rclear = byId('r-clear'), rlist = byId('r-items');
    var itemKeys = Object.keys(ITEMS);
    if (rlist) itemKeys.forEach(function (k) { rlist.appendChild(el('option', { value: k }, [k + (ITEMS[k].en ? ' · ' + ITEMS[k].en : '')])); });
    function rev() {
      var needle = (rq.value || '').trim().toLowerCase(), tv = rt.value;
      rout.textContent = '';
      A.show(rclear, !!(needle || tv));
      if (!needle && !tv) { rout.appendChild(el('p', { class: 'mute' }, ['输入道具名开始；共 ' + itemKeys.length + ' 种掉落 / 偷窃道具。'])); return; }
      var hits = itemKeys.filter(function (k) { var it = ITEMS[k]; return !needle || k.toLowerCase().indexOf(needle) >= 0 || (it.en || '').toLowerCase().indexOf(needle) >= 0 || (it.ja || '').toLowerCase().indexOf(needle) >= 0; }).slice(0, 40);
      if (!hits.length) { rout.appendChild(el('p', { class: 'mute' }, ['没有这个道具：'])).appendChild(el('span', { class: 'is-tbd' }, [needle])); return; }
      hits.forEach(function (k) {
        var it = ITEMS[k];
        var sec = el('section', { class: 'rev-item', id: 'rev-' + String(it.id || k) });
        sec.appendChild(el('h3', { class: 'rev-item__name' }, [k, it.en ? el('small', null, [it.en]) : null, it.ja && it.ja !== k ? el('small', null, [it.ja]) : null, it.id != null ? el('span', { class: 'tag' }, ['#' + it.id]) : null]));
        var ul = el('ul', { class: 'rev-item__list' });
        var n = 0;
        it.src.forEach(function (s) {
          if (tv && String(s[4]) !== tv) return;
          n++;
          ul.appendChild(el('li', null, [el('span', { class: 'm-drops__type' }, [DRZ[s[4]]]), el('a', { class: 'lnk', href: '#m-' + s[0].slice(2), 'data-rev': s[0] }, [s[1]]), el('small', null, ['Lv' + s[3] + (s[2] ? ' · ' + s[2] : '')]), el('span', { class: 'm-drops__rate' }, ['率 ' + s[5]])]));
        });
        if (!n) { ul.appendChild(el('li', { class: 'mute' }, ['没有这一类型的来源'])); }
        sec.appendChild(ul);
        rout.appendChild(sec);
      });
    }
    if (rq) {
      rq.addEventListener('input', rev); rt.addEventListener('change', rev);
      rclear.addEventListener('click', function () { rq.value = ''; rt.value = ''; rev(); });
      rout.addEventListener('click', function (e) { var a = e.target.closest('a[data-rev]'); if (!a) return; var g = R[a.getAttribute('data-rev')]; if (!g) return; reset(); toggle(g, true); });
      rev();
    }

    /* ---------- 直达：#m-<id> 展开并滚到 ---------- */
    function gotoHash() {
      var m = /^#(m-\d+)$/.exec(location.hash || ''); if (!m) return false;
      var g = R[m[1]]; if (!g) return false;
      reset(); toggle(g, true);
      var tr = byId(g.k); if (tr) tr.scrollIntoView({ block: 'center' });
      return true;
    }
    if (!gotoHash()) { /* 无锚点 */ }
    window.addEventListener('hashchange', function () { gotoHash(); });
  });


  /* =====================================================================
     16. 能力索引（assets/data/gen/db-abilities.js，只在本页加载）
     ===================================================================== */
  A.addBoot(function initAbilities() {
    var table = byId('ab-table');
    if (!table) return;
    var AB = D.dbAbilities || {};
    var list = AB.list || [];
    var CAT = AB.catZh || {}, EL = AB.elZh || {}, DM = AB.dmZh || {}, TG = AB.tgZh || {};
    var usable = list.filter(function (r) { return r.u; });
    var others = list.filter(function (r) { return !r.u; });
    var CNT = AB.counts || {};
    var OCN = CNT.otherCat || {};
    var akey = function (k) { return String(k).toLowerCase(); };
    var VSLUG = {}; (D.visions || []).forEach(function (v) { VSLUG[v.name] = v.slug; });
    var CSLUG = {}; (D.characters || []).forEach(function (c) { CSLUG[c.name] = c.slug; });
    var ESLUG = {}; ESPERS.forEach(function (e) { ESLUG[e.name] = e.id || e.slug; });
    var fmtN = function (n) { return n == null || n === '' ? '—' : fmt(Number(n)); };
    var pct = function (n) { return n == null || n === '' ? '—' : String(n) + '%'; };

    /* ---------- 口径说明 ---------- */
    var scope = byId('ab-scope');
    if (scope) {
      var bc = CNT.byCat || {};
      var p = el('p');
      p.appendChild(el('b', null, ['玩家可用 ' + usable.length + ' 条'] ));
      p.appendChild(document.createTextNode(' = ' + ['active', 'passive', 'command', 'master', 'limit'].filter(function (k) { return bc[k]; }).map(function (k) { return CAT[k] + ' ' + bc[k]; }).join(' + ') + '。判定口径（research/16）：幻兵的技能与被动（visions 非空）、大师能力、指令菜单、角色固有技能（配置 id 形如 40h0xx，极限技取自 research/10）、幻兽招式（research/07）。按 research/16 的窄口径（不含角色固有技能 ' + (CNT.heroNative || 0) + ' 与指令菜单 ' + (bc.command || 0) + '）为 ' + (CNT.r16 || 0) + ' 条，接近 ffresonance.wiki 的「561 项」。'));
      scope.appendChild(p);
      var p2 = el('p');
      var DV = CNT.derived || {};
      p2.appendChild(document.createTextNode('说明文字（优先级从高到低）：站内已有 ' + (CNT.descResearch || 0) + ' 条（research/02 / 07 / 09 / 10）；data/derived 的中文说明 ' + (CNT.descDerived || 0) + ' 条（被动 ' + (DV.passive || 0) + ' / 大师 ' + (DV.master || 0) + ' / 指令 ' + (DV.command || 0) + '，日文原文来自 game8.jp，中文自译，' + (CNT.withJa || 0) + ' 条可展开「日文原文」）；按日文名规则生成 ' + (CNT.descRule || 0) + ' 条；主动技按参数生成 ' + (CNT.descParam || 0) + ' 条；其余 ' + (CNT.noDesc || 0) + ' 条标「效果说明待补」。不从 ffresonance.wiki 抓说明。' + (CNT.needsCheck ? 'IndieTome 标了 needsCheck 的 ' + CNT.needsCheck + ' 条在名称旁带「待核」小点。' : '')));
      scope.appendChild(p2);
    }
    A.setText('[data-ab-usable]', String(usable.length)); A.setText('[data-ab-usable2]', String(usable.length));
    A.setText('[data-ab-visions]', String((CNT.visisions || []).filter(function (v) { return !/未定义/.test(v); }).length));
    A.setText('[data-ab-enemy]', String(OCN.enemy || 0)); A.setText('[data-ab-enemy2]', String(OCN.enemy || 0));
    A.setText('[data-ab-item]', String(OCN.item || 0)); A.setText('[data-ab-othercat]', String((OCN.other || 0) + (OCN.passive || 0)));
    A.setText('[data-ab-other]', String(others.length));
    A.setText('[data-ab-ototal]', String(others.length));

    function ownerNodes(r) {
      var out = [];
      r.o.forEach(function (o) {
        var m = /^(角色|幻兽) (.+)$/.exec(o);
        var name = m ? m[2] : o;
        var href = null, cls = 'tag';
        if (!m && VSLUG[name]) { href = 'visions.html#v-' + VSLUG[name]; cls = 'tag tag-cyan'; }
        else if (m && m[1] === '角色' && CSLUG[name]) { href = 'characters.html#c-' + CSLUG[name]; cls = 'tag tag-cyan'; }
        else if (m && m[1] === '幻兽' && ESLUG[name]) { href = 'espers.html#e-' + ESLUG[name]; cls = 'tag tag-cyan'; }
        else cls = /未定义/.test(name) ? 'tag tag-spoil' : 'tag';
        var node = href ? el('a', { class: cls, href: href }, [o]) : el('span', { class: cls }, [o]);
        out.push(node);
      });
      return out;
    }
    function nameCell(r) {
      var td = el('td', { class: 'ab-name' });
      var b = el('b', null, [r.n]);
      td.appendChild(b);
      if (r.chk) td.appendChild(el('span', { class: 'is-tbd', title: 'IndieTome 标记 needsCheck：名称或参数待核', 'aria-label': '待核' }, ['待核']));
      td.appendChild(el('small', null, [[r.j && r.j !== r.n ? r.j : '', r.e || ''].filter(Boolean).join(' · ') || '英 / 日名待核']));
      return td;
    }
    function descCell(r) {
      var td = el('td', { class: 'ab-desc' });
      if (r.d) {
        td.appendChild(el('span', null, [r.d]));
        var src;
        if (r.ds === 'research') src = el('span', { class: 'tag tag-cyan', title: '来自站内 research 的说明' }, [r.dsrc || 'research']);
        else if (r.ds === 'derived') src = el('span', { class: 'tag tag-cyan', title: '中文为自译，日文原文来自 game8.jp' }, ['自译说明']);
        else src = el('span', { class: 'tag', title: r.dsrc === 'autoRules' ? '按日文名的规则生成' : '按配置参数生成' }, [r.dsrc === 'autoRules' ? '按规则生成' : '按参数生成']);
        td.appendChild(src);
        if (r.link && r.ds === 'research') td.appendChild(el('a', { class: 'lnk lnk--sm', href: r.link }, ['来源页']));
        /* 日文原文：中文说明存在且日文也有时，在说明下方加一行可展开的小字 */
        if (r.ja) {
          var det = el('details', { class: 'ab-ja' });
          det.appendChild(el('summary', null, ['日文原文']));
          det.appendChild(el('p', { lang: 'ja' }, [r.ja]));
          td.appendChild(det);
        }
      } else {
        td.appendChild(el('span', { class: 'is-tbd' }, ['效果说明待补']));
        if (r.dhint) td.appendChild(el('small', null, [r.dhint]));
      }
      if (r.learn) td.appendChild(el('small', null, ['习得 ' + r.learn]));
      return td;
    }
    function elCell(r) {
      if (!r.el || r.el === 'None') return el('td', null, [r.el === 'None' ? el('span', { class: 'tag tag--none' }, ['无']) : '—']);
      return el('td', null, [attrChip('weak', akey(r.el))]);
    }
    function makeRow(r, isOther) {
      var tr = el('tr', { id: 'a-' + r.i, 'data-ab': r.i });
      tr.appendChild(nameCell(r));
      tr.appendChild(el('td', null, [el('span', { class: 'tag' + (r.c === 'limit' ? ' tag-gold' : r.c === 'master' ? ' tag-cyan' : '') }, [CAT[r.c] || r.c])]));
      tr.appendChild(elCell(r));
      tr.appendChild(el('td', null, [r.dm && r.dm !== 'None' ? DM[r.dm] || r.dm : '—']));
      tr.appendChild(el('td', null, [r.tg ? TG[r.tg] || r.tg : '—']));
      tr.appendChild(el('td', { class: 'tn' }, [r.k === 'active' ? fmtN(r.mp) : '—']));
      tr.appendChild(el('td', { class: 'tn' }, [fmtN(r.ap)]));
      tr.appendChild(el('td', { class: 'tn' }, [r.brk ? fmtN(r.brk) : '—']));
      tr.appendChild(el('td', { class: 'tn' }, [r.mult ? fmtN(r.mult) : '—']));
      tr.appendChild(el('td', { class: 'tn' }, [r.hits > 1 ? fmtN(r.hits) : '—']));
      tr.appendChild(el('td', { class: 'tn' }, [r.k === 'active' && r.dm && r.dm !== 'None' ? pct(r.crit) : '—']));
      tr.appendChild(el('td', { class: 'tn' }, [r.k === 'active' && r.dm && r.dm !== 'None' ? pct(r.hit) : '—']));
      if (isOther) tr.appendChild(el('td', { class: 'tn' }, [r.eu ? String(r.eu) : '—']));
      else { var own = el('td', { class: 'ab-own' }); ownerNodes(r).forEach(function (n) { own.appendChild(n); }); if (!r.o.length) own.appendChild(mute()); tr.appendChild(own); }
      tr.appendChild(descCell(r));
      return tr;
    }
    /* 两张表（玩家可用 / 敌方等）各自一套表头：同一个节点不能同时挂在两个 <tr> 里，所以每次新建 */
    function headCells() {
      return [A.sortTh('名称', 'name'), A.sortTh('种类', 'kind'), A.sortTh('属性', 'el'), el('th', { scope: 'col' }, ['物理 / 魔法']), el('th', { scope: 'col' }, ['目标']),
        A.sortTh('MP', 'mp', true), A.sortTh('AP', 'ap', true), A.sortTh('破防', 'brk', true), A.sortTh('倍率', 'mult', true), A.sortTh('段数', 'hits', true), A.sortTh('暴击', 'crit', true), A.sortTh('命中', 'hit', true)];
    }
    var hr = el('tr'); headCells().forEach(function (h) { hr.appendChild(h); }); hr.appendChild(el('th', { scope: 'col' }, ['习得 / 所属'])); hr.appendChild(el('th', { scope: 'col' }, ['说明']));
    table.tHead.appendChild(hr);
    var hr2 = el('tr'); headCells().forEach(function (h) { hr2.appendChild(h); }); hr2.appendChild(el('th', { scope: 'col' }, ['引用敌人数'])); hr2.appendChild(el('th', { scope: 'col' }, ['说明']));
    var table2 = byId('ab-other-table'); if (table2) table2.tHead.appendChild(hr2);

    var rows = usable.map(function (r) {
      var tr = makeRow(r, false); table.tBodies[0].appendChild(tr);
      return { el: tr, r: r, sort: { name: r.n, kind: CAT[r.c] || r.c, el: r.el && r.el !== 'None' ? EL[r.el] || r.el : '', mp: Number(r.mp) || 0, ap: Number(r.ap) || 0, brk: Number(r.brk) || 0, mult: Number(r.mult) || 0, hits: Number(r.hits) || 0, crit: Number(r.crit) || 0, hit: Number(r.hit) || 0 },
        hay: [r.n, r.j, r.e, r.d, CAT[r.c], r.el && EL[r.el], r.o.join(' ')].join(' ').toLowerCase() };
    });
    A.sortableTable(table, rows);
    var rows2 = null, sorter2 = null;
    function buildOther() {
      if (rows2) return;
      table2 = byId('ab-other-table');
      rows2 = others.map(function (r) {
        var tr = makeRow(r, true); table2.tBodies[0].appendChild(tr);
        return { el: tr, r: r, sort: { name: r.n, kind: CAT[r.c] || r.c, el: r.el && r.el !== 'None' ? EL[r.el] || r.el : '', mp: Number(r.mp) || 0, ap: Number(r.ap) || 0, brk: Number(r.brk) || 0, mult: Number(r.mult) || 0, hits: Number(r.hits) || 0, crit: Number(r.crit) || 0, hit: Number(r.hit) || 0 },
          hay: [r.n, r.j, r.e, CAT[r.c]].join(' ').toLowerCase() };
      });
      sorter2 = A.sortableTable(table2, rows2);
    }

    /* ---------- 筛选：玩家可用 ---------- */
    var q = byId('ab-q'), kind = byId('ab-kind'), elv = byId('ab-el'), own = byId('ab-owner'), nd = byId('ab-nodesc'), clear = byId('ab-clear'), empty = byId('ab-empty');
    ['active', 'passive', 'command', 'master', 'limit'].forEach(function (k) { if ((CNT.byCat || {})[k]) kind.appendChild(el('option', { value: k }, [CAT[k] + '（' + CNT.byCat[k] + '）'])); });
    Object.keys(EL).forEach(function (k) { if (k !== 'None') elv.appendChild(el('option', { value: k }, ['弱' + EL[k]])); });
    elv.appendChild(el('option', { value: 'None' }, ['无属性']));
    var owners = {}; usable.forEach(function (r) { r.o.forEach(function (o) { owners[o] = (owners[o] || 0) + 1; }); });
    Object.keys(owners).sort(function (a, b) { return owners[b] - owners[a] || collator.compare(a, b); }).forEach(function (o) { own.appendChild(el('option', { value: o }, [o + '（' + owners[o] + '）'])); });
    A.setText('[data-ab-total]', String(usable.length));
    function apply() {
      var needle = (q.value || '').trim().toLowerCase(), kv = kind.value, ev = elv.value, ov = own.value, nv = nd.checked;
      var visible = 0;
      rows.forEach(function (r) {
        var x = r.r;
        var ok = (!needle || r.hay.indexOf(needle) >= 0) && (!kv || x.c === kv) && (!ev || x.el === ev) && (!ov || x.o.indexOf(ov) >= 0) && (!nv || !x.d);
        r.el.hidden = !ok; if (ok) visible++;
      });
      A.setText('[data-ab-count]', String(visible));
      A.show(empty, visible === 0 && rows.length > 0);
      A.show(clear, !!(needle || kv || ev || ov || nv));
    }
    function reset() { q.value = ''; kind.value = ''; elv.value = ''; own.value = ''; nd.checked = false; var lab = nd.closest('.switch'); if (lab) lab.classList.remove('is-checked'); apply(); }
    q.addEventListener('input', apply);
    [kind, elv, own].forEach(function (s) { s.addEventListener('change', apply); });
    nd.addEventListener('change', function () { var lab = nd.closest('.switch'); if (lab) lab.classList.toggle('is-checked', nd.checked); apply(); });
    clear.addEventListener('click', reset);
    $$('[data-ab-clear]').forEach(function (b) { b.addEventListener('click', reset); });
    apply();

    /* ---------- 筛选：其他 ---------- */
    var fold = byId('enemy');
    var oq = byId('ab-oq'), ocat = byId('ab-ocat'), oused = byId('ab-oused'), oclear = byId('ab-oclear'), oempty = byId('ab-oempty');
    function applyOther() {
      buildOther();
      var needle = (oq.value || '').trim().toLowerCase(), cv = ocat.value, uv = oused.checked;
      var visible = 0;
      rows2.forEach(function (r) {
        var x = r.r;
        var ok = (!needle || r.hay.indexOf(needle) >= 0) && (!cv || x.c === cv) && (!uv || x.eu > 0);
        r.el.hidden = !ok; if (ok) visible++;
      });
      A.setText('[data-ab-ocount]', String(visible));
      A.show(oempty, visible === 0 && rows2.length > 0);
      A.show(oclear, !!(needle || cv || uv));
    }
    function resetOther() { oq.value = ''; ocat.value = ''; oused.checked = false; var lab = oused.closest('.switch'); if (lab) lab.classList.remove('is-checked'); applyOther(); }
    if (fold) {
      fold.addEventListener('toggle', function () { if (fold.open) applyOther(); });
      oq.addEventListener('input', function () { if (!fold.open) fold.open = true; applyOther(); });
      ocat.addEventListener('change', function () { if (!fold.open) fold.open = true; applyOther(); });
      oused.addEventListener('change', function () { if (!fold.open) fold.open = true; var lab = oused.closest('.switch'); if (lab) lab.classList.toggle('is-checked', oused.checked); applyOther(); });
      oclear.addEventListener('click', resetOther);
      $$('[data-ab-oclear]').forEach(function (b) { b.addEventListener('click', resetOther); });
    }

    /* ---------- 直达：#a-<id>（敌方技能会打开折叠视图） ---------- */
    function gotoHash() {
      var m = /^#a-(.+)$/.exec(location.hash || ''); if (!m) return false;
      var tr = byId('a-' + m[1]);
      if (!tr) { /* 敌方技能：先建好折叠视图再找 */ fold.open = true; buildOther(); resetOther(); tr = byId('a-' + m[1]); }
      if (!tr) return false;
      if (tr.closest('#enemy')) { fold.open = true; resetOther(); var lab = oused.closest('.switch'); if (lab) lab.classList.remove('is-checked'); }
      tr.scrollIntoView({ block: 'center' });
      tr.classList.add('is-target'); setTimeout(function () { tr.classList.remove('is-target'); }, 2400);
      return true;
    }
    gotoHash();
    window.addEventListener('hashchange', function () { gotoHash(); });
  });


  /* =====================================================================
     17. 装备全表 + 道具（assets/data/gen/db-gear.js，只在装备页加载；以 IndieTome 05.items.json 为基础）
     ===================================================================== */
  A.addBoot(function initGearAll() {
    var table = byId('g-table');
    if (!table) return;
    var G = D.dbGear || {};
    var list = G.list || [], items = G.items || [], rep = G.report || {};
    var fmtN = function (n) { return n == null ? '—' : fmt(Number(n)); };
    var SRC_ZH = { '05': '游戏数据', '最强装备': '最强装备', '十二武具': '十二武具', '艾琳武器': '艾琳武器', '饰品': '饰品表', '道具表': '道具表', 'site': '站内数据' };
    var note = byId('g-note');
    if (note) {
      var it = rep.items || {};
      note.textContent = '';
      note.appendChild(el('span', null, ['共 ' + list.length + ' 件：以 IndieTome 的物品清单为基础（装备 ' + rep.indietome + ' 件：武器 ' + (rep.kinds ? ['GreatSowrd', 'Katana', 'Bow', 'Hammer', 'Grimoire', 'Whip', 'Gun', 'Rod'].reduce(function (n, k) { return n + (rep.kinds[k] || 0); }, 0) : '—') + ' / 防具 ' + rep.armorTotal + ' / 饰品 ' + (rep.indietome - rep.armorTotal - 250) + '），并入站内的最强装备、十二武具、艾琳武器、饰品表与道具表。' + rep.withStats + ' 件有数值（含速度 ' + list.filter(function (g) { return g.p && g.p.spd != null; }).length + ' · HP ' + list.filter(function (g) { return g.p && g.p.hp != null; }).length + ' · MP ' + list.filter(function (g) { return g.p && g.p.mp != null; }).length + ' · 神圣力 ' + list.filter(function (g) { return g.p && g.p.div != null; }).length + '），' + rep.withPrice + ' 件有买卖价，' + rep.withEn + ' 件有英文名；获得途径：商店 ' + rep.shopsCover + ' / 掉落 ' + rep.loot + ' / 地图获取 ' + rep.mapCover + '，来源待补 ' + (rep.noSource || []).length + ' 件。数值是普通难度的原值，点表头可按任一数值列排序。下方「道具」页签：消耗品 ' + (it.consumable || 0) + '、贵重品 ' + (it.valuable || 0) + '、武具 ' + (it.artifact || 0) + '。']));
    }
    A.setText('[data-g-total]', String(list.length));
    function acqNode(g) {
      var n = (g.shops || []).length + (g.loot || []).length + (g.map || []).length;
      if (!n) return el('span', { class: 'is-tbd' }, ['来源待补']);
      var det = el('details', { class: 'g-src-d' });
      det.appendChild(el('summary', null, ['获得途径 ' + n + ' 处']));
      var ul = el('ul', { class: 'g-src-list' });
      (g.shops || []).forEach(function (x) { ul.appendChild(el('li', null, [el('span', { class: 'tag tag-cyan' }, ['商店']), el('span', null, [(x[1] ? x[1] + ' · ' : '') + x[0]]), x[2] != null ? el('small', null, [fmt(x[2]) + ' 金币']) : null])); });
      (g.loot || []).forEach(function (x) { ul.appendChild(el('li', null, [el('span', { class: 'tag' }, ['掉落']), el('span', null, [x[0]]), el('small', null, [x[1] + ' · 率 ' + x[2]])])); });
      (g.map || []).forEach(function (x) { ul.appendChild(el('li', null, [el('span', { class: 'tag tag-gold' }, [x[1] || '地图']), el('span', null, [x[0]]), x[2] != null ? el('small', null, ['×' + x[2]]) : null])); });
      det.appendChild(ul);
      return det;
    }
    function skillNode(g) {
      var all = (g.eqs || []).concat(g.psv || []);
      if (!all.length) return el('span', { class: 'mute' }, ['—']);
      var wrap = el('span', { class: 'g-eqs' });
      all.forEach(function (x, i) { if (i) wrap.appendChild(document.createTextNode('、')); wrap.appendChild(x[1] ? el('a', { class: 'lnk', href: 'abilities.html#a-' + x[0], title: '能力索引 #' + x[0] }, [x[1]]) : document.createTextNode('能力 #' + x[0])); });
      return wrap;
    }
    var hr = el('tr');
    [A.sortTh('名称', 'name'), el('th', { scope: 'col' }, ['部位']), A.sortTh('类型', 'type'), A.sortTh('物攻', 'atk', true), A.sortTh('魔攻', 'mag', true), A.sortTh('物防', 'def', true), A.sortTh('魔防', 'mdef', true), A.sortTh('速度', 'spd', true), A.sortTh('HP', 'hp', true), A.sortTh('MP', 'mp', true), A.sortTh('神圣力', 'div', true), A.sortTh('买价', 'buy', true), A.sortTh('卖价', 'sell', true), el('th', { scope: 'col' }, ['附带能力']), el('th', { scope: 'col' }, ['获得途径']), el('th', { scope: 'col' }, ['效果 / 获得地点']), el('th', { scope: 'col' }, ['来源'])].forEach(function (h) { hr.appendChild(h); });
    table.tHead.appendChild(hr);
    var rows = [];
    list.forEach(function (g) {
      var p = g.p || {};
      var key = 'g-' + (g.i != null ? g.i : 's-' + String(g.n).replace(/[^\w\u4e00-\u9fa5·]+/g, '-'));
      var tr = el('tr', { id: key, 'data-g': key });
      var nameTd = el('td', { class: 'g-name' }, [el('b', null, [g.n])]);
      nameTd.appendChild(el('small', null, [[g.j, g.e].filter(Boolean).join(' · ') || '日 / 英名待补']));
      if (g.i != null) nameTd.appendChild(el('small', { class: 'g-id' }, ['#' + g.i]));
      tr.appendChild(nameTd);
      tr.appendChild(el('td', { class: 'g-slot' }, [g.sl || el('span', { class: 'is-tbd' }, ['待核'])]));
      var typeTd = el('td', { class: 'g-type' });
      if (g.t) typeTd.appendChild(el('span', null, [g.t])); else typeTd.appendChild(el('span', { class: 'is-tbd' }, ['类型待核']));
      tr.appendChild(typeTd);
      ['atk', 'mag', 'def', 'mdef', 'spd', 'hp', 'mp', 'div'].forEach(function (k) { tr.appendChild(el('td', { class: 'tn' }, [fmtN(p[k])])); });
      tr.appendChild(el('td', { class: 'tn g-price' }, [g.buy != null ? fmtN(g.buy) : el('span', { class: 'mute' }, ['—'])]));
      tr.appendChild(el('td', { class: 'tn' }, [g.sell != null ? fmtN(g.sell) : el('span', { class: 'mute' }, ['—'])]));
      tr.appendChild(el('td', { class: 'g-eqs-td' }, [skillNode(g)]));
      var acqTd = el('td', { class: 'g-acq' }, [acqNode(g)]); tr.appendChild(acqTd);
      var fxTd = el('td', { class: 'g-fx' });
      if (g.fx) fxTd.appendChild(el('span', null, [g.fx]));
      if (g.ob) fxTd.appendChild(el('small', null, [g.ob]));
      if (!g.fx && !g.ob) fxTd.appendChild(el('span', { class: 'mute' }, ['—']));
      tr.appendChild(fxTd);
      var srcTd = el('td', { class: 'g-src' });
      (g.s || []).forEach(function (x) { srcTd.appendChild(el('span', { class: 'tag' + (x === '05' ? '' : ' tag-cyan'), title: x === '05' ? 'IndieTome 05.items.json' : '来自 research（站内已有数据）' }, [SRC_ZH[x] || x])); });
      tr.appendChild(srcTd);
      table.tBodies[0].appendChild(tr);
      rows.push({ el: tr, sort: { name: g.n, type: g.t || '～', atk: p.atk == null ? -1 : p.atk, mag: p.mag == null ? -1 : p.mag, def: p.def == null ? -1 : p.def, mdef: p.mdef == null ? -1 : p.mdef, spd: p.spd == null ? -1 : p.spd, hp: p.hp == null ? -1 : p.hp, mp: p.mp == null ? -1 : p.mp, div: p.div == null ? -1 : p.div, buy: g.buy != null ? Number(g.buy) : -1, sell: g.sell != null ? Number(g.sell) : -1 },
        hay: [g.n, g.j, g.e, g.t, g.fx, g.ob, (g.s || []).join(' '), (g.shops || []).map(function (x) { return x[0] + ' ' + (x[1] || ''); }).join(' '), (g.loot || []).map(function (x) { return x[0]; }).join(' '), (g.map || []).map(function (x) { return x[0]; }).join(' ')].join(' ').toLowerCase(), slot: g.sl, type: g.t, src: g.s || [] });
    });
    A.sortableTable(table, rows);
    var q = byId('g-q'), slot = byId('g-slot'), type = byId('g-type'), src = byId('g-src'), clear = byId('g-clear'), empty = byId('g-empty');
    var types = {}; rows.forEach(function (r) { if (r.type) { var k = (r.slot || '') + '|' + r.type; types[k] = (types[k] || 0) + 1; } });
    Object.keys(types).forEach(function (k) { var x = k.split('|'); type.appendChild(el('option', { value: x[1] }, [x[0] + ' · ' + x[1] + '（' + types[k] + '）'])); });
    if ((rep.noType || []).length) type.appendChild(el('option', { value: 'none' }, ['类型待核（' + rep.noType.length + '）']));
    Object.keys(SRC_ZH).forEach(function (x) { if (x !== 'site' && (rep.sources || {})[x]) src.appendChild(el('option', { value: x }, [(SRC_ZH[x] || x) + '（' + rep.sources[x] + '）'])); });
    function apply() {
      var needle = (q.value || '').trim().toLowerCase(), sv = slot.value, tv = type.value, cv = src.value;
      var visible = 0;
      rows.forEach(function (r) {
        var ok = (!needle || r.hay.indexOf(needle) >= 0) && (!sv || r.slot === sv) && (!tv || (tv === 'none' ? !r.type : r.type === tv)) && (!cv || r.src.indexOf(cv) >= 0);
        r.el.hidden = !ok; if (ok) visible++;
      });
      A.setText('[data-g-count]', String(visible));
      A.show(empty, visible === 0 && rows.length > 0);
      A.show(clear, !!(needle || sv || tv || cv));
    }
    function reset() { q.value = ''; slot.value = ''; type.value = ''; src.value = ''; apply(); }
    q.addEventListener('input', apply);
    [slot, type, src].forEach(function (x) { x.addEventListener('change', apply); });
    clear.addEventListener('click', reset);
    $$('[data-g-clear]').forEach(function (b) { b.addEventListener('click', reset); });
    apply();

    /* ---------- 道具页签：消耗品 51 / 贵重品 37 / 武具 19 ---------- */
    var itHost = byId('items-host');
    if (itHost) {
      A.setText('[data-i-total]', String(items.length));
      var it2 = el('table', { class: 'table table--items' });
      it2.appendChild(el('caption', { class: 'sr-only' }, ['道具：消耗品、贵重品、武具']));
      var hr2 = el('tr'); ['名称', '类别', '买价', '卖价', '效果 / 附带能力', '获得途径'].forEach(function (x) { hr2.appendChild(el('th', { scope: 'col' }, [x])); });
      it2.appendChild(el('thead', null, [hr2]));
      var tb2 = el('tbody');
      var irows = [];
      items.forEach(function (g) {
        var tr = el('tr', { id: 'i-' + g.i, 'data-i': String(g.i) });
        var nTd = el('td', { class: 'g-name' }, [el('b', null, [g.n])]);
        nTd.appendChild(el('small', null, [[g.j, g.e].filter(Boolean).join(' · ') || '—']));
        nTd.appendChild(el('small', { class: 'g-id' }, ['#' + g.i]));
        tr.appendChild(nTd);
        tr.appendChild(el('td', null, [el('span', { class: 'tag' + (g.k === 'artifact' ? ' tag-gold' : g.k === 'valuable' ? ' tag-cyan' : '') }, [g.kz])]));
        tr.appendChild(el('td', { class: 'tn' }, [g.buy != null ? fmtN(g.buy) : el('span', { class: 'mute' }, ['—'])]));
        tr.appendChild(el('td', { class: 'tn' }, [g.sell != null ? fmtN(g.sell) : el('span', { class: 'mute' }, ['—'])]));
        tr.appendChild(el('td', { class: 'g-eqs-td' }, [skillNode(g)]));
        tr.appendChild(el('td', { class: 'g-acq' }, [acqNode(g)]));
        tb2.appendChild(tr);
        irows.push({ g: g, tr: tr, hay: [g.n, g.j, g.e, g.kz, (g.eqs || []).concat(g.psv || []).map(function (x) { return x[1] || ''; }).join(' '), (g.shops || []).map(function (x) { return x[0] + ' ' + (x[1] || ''); }).join(' '), (g.loot || []).map(function (x) { return x[0]; }).join(' '), (g.map || []).map(function (x) { return x[0]; }).join(' ')].join(' ').toLowerCase() });
      });
      it2.appendChild(tb2);
      var _tx2 = A.tableWrap(it2, true); itHost.appendChild(_tx2.wrap); itHost.appendChild(_tx2.hint);
      var iq = byId('i-q'), ik = byId('i-kind'), ic = byId('i-clear'), ie = byId('i-empty');
      function iapply() {
        var needle = (iq ? iq.value : '').trim().toLowerCase(), kv = ik ? ik.value : '';
        var visible = 0;
        irows.forEach(function (r) { var ok = (!needle || r.hay.indexOf(needle) >= 0) && (!kv || r.g.k === kv); r.tr.hidden = !ok; if (ok) visible++; });
        A.setText('[data-i-count]', String(visible));
        A.show(ie, visible === 0 && irows.length > 0);
        A.show(ic, !!(needle || kv));
      }
      function ireset() { if (iq) iq.value = ''; if (ik) ik.value = ''; iapply(); }
      if (iq) iq.addEventListener('input', iapply);
      if (ik) ik.addEventListener('change', iapply);
      if (ic) ic.addEventListener('click', ireset);
      $$('[data-i-clear]').forEach(function (b) { b.addEventListener('click', ireset); });
      iapply();
    }
  });

  /* =====================================================================
     18. 资料库：IndieTome 数据来源与口径 + 自检 / 交叉校验结果（db-report.js）
     ===================================================================== */
  A.addBoot(function initDbReport() {
    var host = byId('db-report');
    if (!host) return;
    var R = D.dbReport || {};
    var E = R.enemies || {}, B = R.boss20 || {}, A = R.abilities || {}, G = R.gear || {};
    var fmtN = function (n) { return n == null ? '—' : fmt(Number(n)); };
    var zhRes = { Fire: '火', Ice: '冰', Wind: '风', Earth: '土', Thunder: '雷', Water: '水', Light: '光', Dark: '暗' };
    var resZh = function (arr) { return (arr || []).map(function (k) { return zhRes[k] || k; }).join(' ') || '—'; };
    function card(title, facts) {
      var c = el('article', { class: 'panel corner db-card' });
      c.appendChild(el('h3', { class: 'db-card__t' }, [title]));
      var dl = el('dl', { class: 'db-facts' });
      facts.forEach(function (f) { if (!f) return; dl.appendChild(el('div', null, [el('dt', null, [f[0]]), el('dd', null, [f[1]])])); });
      c.appendChild(dl);
      return c;
    }
    var ok = function (t) { return el('span', { class: 'tag tag-cyan' }, ['通过']) ; };
    var warn = function (t) { return el('span', { class: 'tag tag-gold' }, ['提示']); };

    /* 三个库的数量 */
    var grid = el('div', { class: 'db-grid' });
    grid.appendChild(card('怪物图鉴（06.enemies.json）', [
      ['记录 / 唯一名称', E.records + ' 条 / ' + E.names + ' 种'],
      ['按名称合并', (E.groups || 0) + ' 组，其中 ' + (E.multiVariant || 0) + ' 组有多个变体'],
      ['首领标记', E.bossFlag + ' 条（IndieTome 的 boss 字段）'],
      ['地区待关联', E.pendingRegion + ' 条未关联地区、也没有地点记录；按其他证据推出章节 ' + ((E.infer || {}).pendingInferredRecords || 0) + ' 条 / ' + ((E.infer || {}).pendingInferredSpecies || 0) + ' 种'],
      ['与首领弱点表对照', '对上 ' + (E.siteMatched || 0) + ' 组；两源完全不一致 ' + ((E.siteDiff || []).length) + ' 组，部分变体一致 ' + ((E.sitePartial || []).length) + ' 组']
    ]));
    grid.appendChild(card('能力索引（14.abilities.json）', [
      ['记录数', fmtN(A.kinds && (A.kinds.active + A.kinds.passive + A.kinds.command + A.kinds.master)) + ' 条：主动 ' + (A.kinds && A.kinds.active) + ' / 被动 ' + (A.kinds && A.kinds.passive) + ' / 指令 ' + (A.kinds && A.kinds.command) + ' / 大师 ' + (A.kinds && A.kinds.master)],
      ['玩家可用', (A.usable || 0) + ' 条（research/16 窄口径 ' + (A.r16 || 0) + '，wiki 记 561）'],
      ['说明文字', '站内已有 ' + (A.descResearch || 0) + '、data/derived 自译 ' + (A.descDerived || 0) + '（被动 ' + ((A.derived || {}).passive || 0) + ' / 大师 ' + ((A.derived || {}).master || 0) + ' / 指令 ' + ((A.derived || {}).command || 0) + '）、规则生成 ' + (A.descRule || 0) + '、按参数 ' + (A.descParam || 0) + '、待补 ' + (A.noDesc || 0)],
      ['非玩家', '敌方技能 ' + ((A.otherCat || {}).enemy || 0) + '、道具效果 ' + ((A.otherCat || {}).item || 0) + '、未归类 ' + ((A.otherCat || {}).other || 0)],
      ['IndieTome 标记', 'needsCheck ' + (A.needsCheck || 0) + ' 条（名称旁带待核小点）、开发期占位 ' + (A.flagged || 0) + ' 条']
    ]));
    var SHP = R.shops || {};
    grid.appendChild(card('装备全表与道具（05.items.json）', [
      ['物品清单', G.indietome + ' 件装备（武器 250 / 防具 108 / 饰品 96）；并入站内数据后共 ' + G.total + ' 件'],
      ['有配置值 / 买卖价', G.withStats + ' 件（含速度 / HP / MP / 神圣力）/ ' + G.withPrice + ' 件'],
      ['英文名 / 附带能力', G.withEn + ' 件 / ' + G.withSkill + ' 件'],
      ['获得途径', '出售商店 ' + G.shopsCover + ' / 掉落 ' + G.loot + ' / 地图获取 ' + G.mapCover + '；来源待补 ' + (G.noSource || []).length + ' 件'],
      ['道具', (G.items || {}).total + ' 件：消耗品 ' + (G.items || {}).consumable + ' / 贵重品 ' + (G.items || {}).valuable + ' / 武具 ' + (G.items || {}).artifact],
      ['商店（07）', SHP.shops + ' 个 · 库存 ' + SHP.stock + ' 行（限购 ' + SHP.limited + '、条件 ' + SHP.cond + '）；飞空艇上 ' + SHP.airship + ' 家按配置行章节归类']
    ]));
    host.appendChild(grid);

    /* 自检明细 */
    var h = el('h3', { class: 'sub-h', id: 'db-checks' }, ['自检明细', el('span', { class: 'sub-h__n' }, ['node tools/build-db.js'])]);
    host.appendChild(h);
    var t = el('table', { class: 'table table--db' });
    var hr = el('tr'); ['库', '检查项', '结果'].forEach(function (x) { hr.appendChild(el('th', { scope: 'col' }, [x])); });
    t.appendChild(el('thead', null, [hr]));
    var tb = el('tbody');
    function row(lib, item, state, detail) { tb.appendChild(el('tr', null, [el('td', null, [lib]), el('td', null, [item]), el('td', null, [state, ' ', detail])])); }
    var rv = E.resistValues || {};
    row('敌人', '记录数 / 唯一名称数', ok(), E.records + ' / ' + E.names + '（应 596 / 413）');
    row('敌人', 'resists 取值', ok(), Object.keys(rv).map(function (k) { return (k === 'Weakness' ? 'Weakness 弱点' : k === 'Halved' ? 'Halved 半减' : k === 'Invalid' ? 'Invalid 无效' : k === 'Absorb' ? 'Absorb 吸收' : 'None') + ' ' + rv[k]; }).join('、') + '；没有预期外的值');
    row('敌人', '8 属性齐全', ok(), '每条都是 Fire / Ice / Wind / Earth / Thunder / Water / Light / Dark 8 项；状态耐性 17 项');
    row('敌人', 'drops 四类', ok(), Object.keys(E.dropTypes || {}).map(function (k) { return k + ' ' + E.dropTypes[k]; }).join('、'));
    row('敌人', 'locations 类型', Object.keys(E.locTypes || {}).length === 4 ? ok() : warn(), Object.keys(E.locTypes || {}).map(function (k) { return k + ' ' + E.locTypes[k]; }).join('、') + '（4 类，与 research/16 一致；「地图战斗组字段」只有 1 处）');
    row('敌人', '每条有名称 / 等级 / HP / 破防槽', ok(), '596 条齐全；地区未映射的值 0 个；种族 12 种');
    row('敌人', '地图名', (E.mapsCheck || []).length ? warn() : ok(), (E.mapsCheck || []).length ? '没有简中 / 英文名、照原文显示：' + E.mapsCheck.join('、') : '56 个地图名都有简中或英文名');
    row('技能', 'kind 计数', ok(), '主动 ' + (A.kinds && A.kinds.active) + ' / 被动 ' + (A.kinds && A.kinds.passive) + ' / 指令 ' + (A.kinds && A.kinds.command) + ' / 大师 ' + (A.kinds && A.kinds.master) + '（与 research/16 一致）');
    row('技能', '玩家可用的筛选结果', ok(), (A.usable || 0) + ' 条：主动 ' + ((A.byCat || {}).active || 0) + ' / 被动 ' + ((A.byCat || {}).passive || 0) + ' / 指令 ' + ((A.byCat || {}).command || 0) + ' / 大师 ' + ((A.byCat || {}).master || 0) + ' / 极限技 ' + ((A.byCat || {}).limit || 0) + '；窄口径 ' + (A.r16 || 0));
    row('技能', 'data/derived 的 passive 说明按 id 对上', (A.passiveGiven || 0) === (A.passiveMatched || 0) ? ok() : warn(), (A.passiveMatched || 0) + ' / ' + (A.passiveGiven || 0) + ' 条；日文原文 ' + (A.withJa || 0) + ' 条');
    row('技能', '正则规则命中', ok(), Object.keys(A.ruleHits || {}).map(function (k) { return k.replace(/^autoRules /, '自动：').replace(/^commandRules /, '指令：') + ' ×' + A.ruleHits[k]; }).join('、') || '无');
    row('技能', '说明待补', (A.noDesc || 0) ? warn() : ok(), (A.noDesc || 0) + ' 条' + ((A.noDescList || []).length ? '：' + (A.noDescList || []).join('、') : ''));
    row('技能', '敌人引用的技能 id', ok(), '全部在 14 里');
    row('装备', '05 的装备与旧表（11 的 454 + 站内独有 2）的差集', !(G.diffOnly05 || []).length && !(G.diffOnlyOldFrom11 || []).length ? ok() : warn(), '05 有旧表没有 ' + ((G.diffOnly05 || []).length) + ' 个' + ((G.diffOnly05 || []).length ? '：' + (G.diffOnly05 || []).join('、') : '') + '；旧表有 05 没有 ' + (((G.diffOnlyOldFrom11 || []).length) + 0) + ' 个（11 里 ' + ((G.diffOnlyOldFrom11 || []).length) + '）；站内独有 ' + (G.siteOnly || 0) + ' 个：' + ((G.siteOnlyNames || []).join('、') || '无') + '（照旧显示）');
    row('装备', '05 与 12 交叉校验（日文配置名能对上的 147 件）', (G.cross12 || {}).conflicts && (G.cross12 || {}).conflicts.length ? warn() : ok(), '12 缺一项 ' + ((G.cross12 || {}).missingIn12 || []).length + ' 处；两边数值不同 ' + ((G.cross12 || {}).conflicts || []).length + ' 处' + (((G.cross12 || {}).conflicts || []).length ? '：' + (G.cross12 || {}).conflicts.join('；') : ''));
    row('装备', '类型 / 来源覆盖', (G.noType || []).length ? warn() : ok(), '类型：05 的装备细分 ' + ((G.typed || 0) - 1) + '、站内数据 1、待核 ' + ((G.noType || []).length) + '（' + ((G.noType || []).join('、') || '无') + '）；来源待补 ' + ((G.noSource || []).length) + ' 件（没有商店 / 掉落 / 地图获取记录）');
    t.appendChild(tb);
    host.appendChild(el('div', { class: 'table-wrap' }, [t]));
    host.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));

    /* 交叉校验 */
    host.appendChild(el('h3', { class: 'sub-h', id: 'db-xcheck' }, ['交叉校验与待核清单', el('span', { class: 'sub-h__n' }, ['只报告，不阻断'])]));
    var xl = el('div', { class: 'db-xlist' });
    function xblock(title, state, body) {
      var b = el('article', { class: 'db-x' });
      b.appendChild(el('h4', { class: 'db-x__t' }, [title, ' ', state]));
      body.forEach(function (n) { b.appendChild(n); });
      xl.appendChild(b);
    }
    /* 1. 首领弱点表 ↔ 图鉴 */
    xblock('首领弱点表（research/06，' + ((E.siteMatched || 0) + (E.siteUnmatched || []).length) + ' 条）↔ 怪物图鉴', !(E.siteDiff || []).length && !(E.siteUnmatched || []).length ? ok() : warn(), [
      el('p', null, ['按名字对上 ' + (E.siteMatched || 0) + ' 组；完全对不上的名字 ' + (E.siteUnmatched || []).length + ' 个' + ((E.siteUnmatched || []).length ? '：' + (E.siteUnmatched || []).join('、') : '') + '。两边相性完全不一致的 BOSS ' + (E.siteDiff || []).length + ' 个' + ((E.siteDiff || []).length ? '：' + (E.siteDiff || []).map(function (d) { return d.name; }).join('、') : '') + '；弱点表把多个形态合在一行写的 ' + ((E.siteMerged || []).length) + ' 组' + ((E.siteMerged || []).length ? '（' + (E.siteMerged || []).map(function (m) { return m.name; }).join('、') + '）' : '') + '。']),
      (E.sitePartial || []).length ? (function () { var d = el('details', { class: 'fold fold--mini' }); d.appendChild(el('summary', { class: 'fold__sum' }, [el('span', { class: 'fold__t' }, ['部分变体一致 ' + (E.sitePartial || []).length + ' 组']), el('span', { class: 'fold__n' }, ['弱点表只给了其中几行'])]));
        var ul = el('ul', { class: 'table-notes' }); (E.sitePartial || []).forEach(function (p) { ul.appendChild(el('li', null, [p.name + '：' + p.same + ' / ' + p.total + ' 个变体与「' + p.site + '」一致；其余变体的配置相性见怪物图鉴详情。'])); });
        d.appendChild(el('div', { class: 'fold__body' }, [ul])); return d; })() : el('p', { class: 'mute' }, ['没有部分一致的组'])
    ]);
    /* 2. 20 ↔ 图鉴 / 弱点表 */
    xblock('20 首领相性（' + B.rows + ' 行）↔ 怪物图鉴 ↔ 首领弱点表', (B.unmatched || []).length || (B.diffs || []).length ? warn() : ok(), [
      el('p', null, ['按配置名 / 日文显示名对上图鉴 ' + B.matched + ' 行；对不上 ' + (B.unmatched || []).length + ' 行' + ((B.unmatched || []).length ? '：' + (B.unmatched || []).join('、') : '') + '。与配置相性不一致 ' + (B.diffs || []).length + ' 行（多为漏写次要弱点 / 耐性，首领弱点表与配置一致）：']),
      (B.diffs || []).length ? (function () { var t2 = el('table', { class: 'table table--db' }); var h2 = el('tr'); ['20 的名字', '图鉴名', '20 写的（弱 / 半 / 无 / 吸）', '配置（弱 / 半 / 无 / 吸）'].forEach(function (x) { h2.appendChild(el('th', { scope: 'col' }, [x])); }); t2.appendChild(el('thead', null, [h2])); var b2 = el('tbody');
        (B.diffs || []).forEach(function (d) { b2.appendChild(el('tr', null, [el('td', null, [d.ja]), el('td', null, [d.zh]), el('td', null, [resZh(d.want.weak) + ' / ' + resZh(d.want.resist) + ' / ' + resZh(d.want.nullify) + ' / ' + resZh(d.want.absorb)]), el('td', null, [d.got.map(function (g) { return resZh(g.weak) + ' / ' + resZh(g.resist) + ' / ' + resZh(g.nullify) + ' / ' + resZh(g.absorb); }).join('；') || '—'])])); });
        t2.appendChild(b2); return el('div', { class: 'table-wrap' }, [t2]); })() : el('p', { class: 'mute' }, ['没有不一致的行']),
      (B.notInSite || []).length ? (function () { var d = el('details', { class: 'fold fold--mini' }); d.appendChild(el('summary', { class: 'fold__sum' }, [el('span', { class: 'fold__t' }, ['20 里有、首领弱点表没有的 ' + (B.notInSite || []).length + ' 行']), el('span', { class: 'fold__n' }, ['竞技场变体、十二武具第二形态、普通敌人等'])]));
        d.appendChild(el('div', { class: 'fold__body' }, [el('p', { class: 'db-x__small' }, [(B.notInSite || []).join('、')])])); return d; })() : el('p', { class: 'mute' }, ['20 的每一行都在首领弱点表里'])
    ]);
    /* 3. 装备（05 为基础）与商店 */
    xblock('装备（05.items.json 为基础）：差集、交叉校验与待补', ((G.diffOnly05 || []).length || ((G.cross12 || {}).conflicts || []).length || (G.noType || []).length || (G.noSource || []).length) ? warn() : ok(), [
      el('p', null, ['05 的 454 件装备与旧表（11 别名的 454 件）逐名比对：差集 ' + ((G.diffOnly05 || []).length) + ' 个' + ((G.diffOnly05 || []).length ? '（' + (G.diffOnly05 || []).join('、') + '）' : '') + '；旧表另有站内独有的 ' + ((G.siteOnlyNames || []).length) + ' 个（' + ((G.siteOnlyNames || []).join('、') || '无') + '）照旧保留并标来源。12 / 13 只做交叉校验：日文配置名能对上的 ' + ((G.cross12 || {}).compared || 0) + ' 件里 12 缺一项 ' + (((G.cross12 || {}).missingIn12 || []).length) + ' 处、两边数值不同 ' + (((G.cross12 || {}).conflicts || []).length) + ' 处' + ((((G.cross12 || {}).conflicts || []).length) ? '（' + (G.cross12 || {}).conflicts.join('；') + '，以 05 为准、待核）' : '') + '。']),
      el('p', null, ['类型待核 ' + ((G.noType || []).length) + ' 件' + ((G.noType || []).length ? '：' + (G.noType || []).join('、') + '（站内道具表里没有分类）' : '') + '；没有英文名 ' + (G.total - G.withEn) + ' 件、没有买卖价 ' + (G.total - G.withPrice) + ' 件、来源待补 ' + ((G.noSource || []).length) + ' 件（没有商店 / 掉落 / 地图获取记录）。']),
      el('p', { class: 'db-x__small' }, ['12 缺一项的 3 处：' + (((G.cross12 || {}).missingIn12 || []).join('；') || '无') + '。同名多件：符文射手有两件（弓 #10324、火枪 #10714），表中各占一行。'])
    ]);
    (function () { var S = R.shops || {}; xblock('商店（07.shops.json，' + (S.shops || 0) + ' 个 / 库存 ' + (S.stock || 0) + ' 行）', (S.pendingLeft || 0) ? warn() : ok(), [
      el('p', null, ['限购 ' + (S.limited || 0) + ' 行、带条件 ' + (S.cond || 0) + ' 行（竞技场证书）、无售价 ' + (S.noPrice || 0) + ' 行。配置里地区是待关联 / 无地区的 ' + ((S.pendingInferred || 0) + (S.pendingLeft || 0) + (S.airship || 0)) + ' 个：按配置行的日文地名推出地区 ' + (S.pendingInferred || 0) + ' 个，飞空艇上的 ' + (S.airship || 0) + ' 家按配置行的「N 章」归到各章，仍待关联 ' + (S.pendingLeft || 0) + ' 个；章节推断 ' + (S.chInferred || 0) + ' 个。']),
      el('p', { class: 'db-x__small' }, ['商店名只有「道具ショップ / 武器ショップ」这类类别名（重名：' + ((S.dupNames || []).join('、')) + '），页面上用城镇 + 配置行区分。'])
    ]); })();
    /* 4. 能力 */
    xblock('能力：说明待补与待核', (A.noDesc || 0) ? warn() : ok(), [
      el('p', null, ['说明覆盖率：第六轮前待补 309 条（被动 217 条里只有 9 条有站内说明、指令 78 条全空），补入 data/derived 的中文说明（被动 179 / 大师 27 / 指令 78，日文原文来自 game8.jp、中文自译）与 16 条按日文名的正则规则后，待补 ' + (A.noDesc || 0) + ' 条（' + ((A.noDescList || []).join('、') || '无') + '），可用「只看说明待补」筛出；IndieTome 标了 needsCheck 的 ' + (A.needsCheck || 0) + ' 条在名称旁带待核小点；「未定义幻兵 13061」出现在 1 条记录里，照原文保留。'])
    ]);
    /* 5. 章节推断 */
    { const I = E.infer || {}; const bs = I.bySrcPending || {}; const SZ = I.srcZh || {};
      xblock('章节推断：「地点待关联」的 ' + (I.pendingRecords || 0) + ' 条 / ' + (I.pendingSpecies || 0) + ' 种', (I.stillPending || []).length ? warn() : ok(), [
        el('p', null, ['这些记录在 IndieTome 里既没有地区也没有地点记录，按地图名推断用不上；改用其他证据推出章节 ' + (I.pendingInferredRecords || 0) + ' 条 / ' + (I.pendingInferredSpecies || 0) + ' 种' + (Object.keys(bs).length ? '（' + Object.keys(bs).map(function (k) { return SZ[k] + ' ' + bs[k]; }).join('、') + '）' : '') + '，页面上标「按…推断」；另有无地区记录 ' + (I.noneRegion || 0) + ' 条，推出 ' + (I.noneRegionInferred || 0) + ' 条。仍待关联 ' + (I.stillPending || []).length + ' 种' + ((I.stillPending || []).length ? '：' + (I.stillPending || []).join('、') : '') + '。']),
        el('p', { class: 'db-x__small' }, ['证据从强到弱：地图名多数派（tools/map-chapters.json，' + (I.mapTable || 0) + ' 个地图名、通用 ' + (I.mapTableGeneral || 0) + ' 个，可手改）→ 首领弱点表里主线 BOSS 的章节 → 同名其他记录的地区 → 首领弱点表的地点 / 类别（竞技场 = 第 4 章开放）→ 竞技场 20 场的敌人名单（research/14）。十二武具守护者的第二形态、究极神兵、巴哈姆特等没有章节依据，保留「待关联」。'])
      ]); }
    (function () {
      var E2 = R.extras || {}; var TB = E2.tablets || {}, V4 = E2.visions04 || {}, TW = E2.tw || {};
      xblock('09 宝箱（25）↔ research/07 §二·补', (TB.diffs || []).length ? warn() : ok(), [
        el('p', null, ['IndieTome 09.tablets.json 的 rewards ' + (TB.rewards || 0) + ' 个与 research/07 §二·补 的 ' + (TB.research07 || 0) + ' 个逐项对照：' + ((TB.diffs || []).length ? (TB.diffs || []).join('；') : '碎片数、房间、道具全部一致（坐标不入站）。')])
      ]);
      xblock('04 幻兵概要（26）↔ research/09 / 18', (V4.diffs || []).length ? warn() : ok(), [
        el('p', null, ['04.visions.json 的 ' + (V4.count || 0) + ' 具幻兵：职能与大师能力 AP 和 research/09 对照' + ((V4.diffs || []).length ? '：' + (V4.diffs || []).join('；') : '全部一致') + '。幻兵页的 MR 表来自 research/18（26 具 × 9 级）。'])
      ]);
      xblock('繁中实体名（names.json 的 zh-TW）', (TW.missing || []).length ? warn() : ok(), [
        el('p', null, ['角色 ' + ((TW.characters || []).filter(function (x) { return x[1]; }).length) + ' / 幻兵 ' + ((TW.visions || []).filter(function (x) { return x[1]; }).length) + ' / 幻兽 ' + ((TW.espers || []).filter(function (x) { return x[1]; }).length) + ((TW.missing || []).length ? '；缺：' + TW.missing.join('、') : '；全部有繁中名，列在下面的「繁中实体名」表。')])
      ]);
      var MR = R.extras && R.extras.mr18trunc;
      var MRe = (R.extras || {});
      xblock('research/18 幻兵精通等级表（26 具 × 9 级）', (MRe.mr18trunc || []).length ? warn() : ok(), [
        el('p', null, ['26 具 × 9 级共 234 行全部解析；2026-12-21 修订后 5 处截断已补全（巴兹 MR7 魔法剑二刀流、弗利奥尼尔 MR5 扫荡攻击、香托托 MR9 连续咏唱、光之战士 MR9 咬紧牙关、雅·修特拉 MR9 魔法乱击），幻兵页不再有「原文截断」标注' + (((MRe.mr18trunc || []).length) ? '，仍有截断：' + MRe.mr18trunc.join('、') : '') + '。MR4 门槛 195 ×24、275 ×2（诺克提斯、萨菲罗斯），MR4 行一律按表头「MR4 与 MR9 各 +8 AP」记 AP+8；MR9 现在一律是带 AP 的能力（20 ×2、30 ×4、35 ×1、40 ×9、50 ×9、60 ×1）、每具 1 条说明。']),
        el('p', { class: 'db-x__small' }, ['09 §七 的「大师能力 AP 表」（AP90–AP130，按幻兵）与 04.visions.json 的 master.cost 26 具逐一对上（见上面「04 幻兵概要」一块）。注意 MR9 能力的 AP 是能力自身的消耗（20–60 AP），与「大师能力」（MASTER 行）的 AP 是两回事：research/18 里没有「（大师能力 N AP）」字样，页面上 MR9 显示的是能力名 + 自身 AP + 说明，幻兵卡的「大师 AP」与 MR 要点显示的是 09 §七 的大师能力 AP。'])
      ]);
    })();
    /* 6. 译名 */
    xblock('译名待核', warn(), [
      el('p', null, ['种族（人类 / 鸟 / 兽 / 死灵 / 水栖 / 植物 / 昆虫 / 恶魔 / 龙 / 妖精 / 石 / 机械）是 research/16 的暂定译名，待游戏内核对；地区 Lanzelt「兰泽尔特」是内部标签，其 17 条记录全部出现在第 1 章地图，已按出现地图归入第 1 章；地图名「インビンシブル甲板」没有简中、「グラース雪山」查不到简中名与所属，都照原文显示并标待核；日文配置名（如「レイン魔力特化１」）是开发期内部名，不是游戏里的显示名。'])
    ]);
    /* 7. 难度倍率（research/22 §一） */
    (function () {
      var DF = D.difficulty || {};
      var M = DF.mult || {};
      var names = DF.names || { easy: '轻松', normal: '普通', hard: '专家' };
      var rows = [
        ['敌人生命值 HP', 'hp'], ['敌人破防槽', 'br'], ['敌人速度', 'spd'],
        ['我方受到的伤害', 'taken'], ['我方造成的伤害', 'dealt'], ['精通点数 MRP', 'mrp'], ['经验值 / 金币', 'exp']
      ];
      var t = el('table', { class: 'table table--mini' });
      var hr = el('tr'); ['项目', '轻松', '普通', '专家'].forEach(function (h) { hr.appendChild(el('th', { scope: 'col' }, [h])); });
      t.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      rows.forEach(function (r) {
        var m = M[r[1]] || {};
        tb.appendChild(el('tr', null, [el('td', null, [r[0]])].concat(['easy', 'normal', 'hard'].map(function (k) { return el('td', { class: 'tn' }, ['×' + (m[k] != null ? m[k] : 1)]); }))));
      });
      t.appendChild(tb);
      var DC = E.diffCheck || {};
      var bad = [].concat(((DC.hp || {}).bad || []), ((DC.br || {}).bad || []), ((DC.spd || {}).bad || []));
      xblock('难度倍率（research/22 §一）', bad.length ? warn() : ok(), [
        el('div', { class: 'table-wrap db-diff-table' }, [t]),
        el('p', null, ['普通 = ×1 为基准；三种难度可随时在游戏「选项 → 游戏设置 → 更改战斗难度」切换，任何难度都能玩到全部内容、没有奖杯要求难度。只改数值，不改招式 / 掉落 / 属性相性 / 出现地点。等效战斗时长：专家 ≈ 普通的 2 倍（敌人 1.6 倍 HP × 我方 0.8 倍输出），轻松 ≈ 一半多一点。']),
        el('p', { class: 'db-x__small' }, ['站内做法：顶栏的「难度」切换（默认普通，选择记在本机 localStorage）：怪物图鉴（列表 + 详情）、首领弱点表、首领卡、幻兽 / 终盘 / 洞窟之主 / 竞技场首领表里的 HP / 破防槽 / 速度按上表换算并四舍五入取整，非普通难度时标「换算值」，页面顶部出现一行可关闭的提示；我方受伤 / 输出 / MRP 倍率（经验值 / 金币不变）在顶栏的「换算说明」里按需查看。换算前的原值仍是普通难度配置值，排序不变。']),
        el('p', { class: 'db-x__small' }, ['核对：bestiary-fill.json 里 ' + (DC.pages || 0) + ' 页的 diff 字段有逐难度原值（' + (DC.lvs || 0) + ' 个等级）：HP 一致 ' + ((DC.hp || {}).ok || 0) + '/' + ((DC.hp || {}).n || 0) + '（图鉴缺 ' + ((DC.missing || {}).hp || 0) + ' 格）、破防槽一致 ' + ((DC.br || {}).ok || 0) + '/' + ((DC.br || {}).n || 0) + '（缺 ' + ((DC.missing || {}).br || 0) + ' 格）、速度一致 ' + ((DC.spd || {}).ok || 0) + '/' + ((DC.spd || {}).n || 0) + '（缺 ' + ((DC.missing || {}).spd || 0) + ' 格，逐难度原值可反推普通速度）；轻松 ×0.6/0.4/0.8、专家 ×1.6/1.6/1.4 全部落在 ±1 取整误差内' + (bad.length ? '；不一致：' + bad.join('；') : '，不一致 0 格') + '。']),
        el('p', { class: 'db-x__small' }, ['核对例：塞壬 普通 20,000 / 550 → 轻松 12,000 / 220 → 专家 32,000 / 880；贝尔摩达 2,000 / 145 → 1,200 / 58 → 3,200 / 232；地狱骑士 4,000 / 200 → 2,400 / 80 → 6,400 / 320。'])
      ]);
    })();
    /* 8. 图鉴补录（data/derived/bestiary-fill.json） */
    (function () {
      var F = E.fill || {};
      var NL = F.noLocation || {}, ND = F.noDrop || {}, EX = F.exp0 || {};
      var RA = F.rewardAudit || [];
      xblock('图鉴补录（data/derived/bestiary-fill.json）', (F.diffs || []).length || (NL.missing || []).length ? warn() : ok(), [
        el('p', null, [(F.src || 'bestiary-fill.json') + '：共 ' + (F.pages || 0) + ' 页、可用 ' + (F.usable || 0) + ' 页' + ((F.errorPages || []).length ? '（' + F.errorPages.join('、') + '）' : '') + '；按「名称 + 等级」并入 ' + (F.speciesMatched || 0) + ' 种' + ((F.alias || []).length ? '（别名：' + F.alias.join('、') + '）' : '') + '。每个补录字段在怪物详情里标来源：配置值（IndieTome 06.enemies.json）/ 图鉴补录（bestiary-fill）/ 攻略补录（research）']),
        el('p', null, ['出现地点：缺地点的种 ' + NL.before + ' → ' + NL.after + '（图鉴补 ' + NL.fillRecords + ' 条记录 / ' + NL.fillSpecies + ' 种' + ((NL.researchFilled || []).length ? '，另有攻略补录 ' + NL.researchFilled.join('、') + '（research/07 幻兽试炼地点）' : '') + '）。仍缺 ' + (NL.missing || []).length + ' 种：' + (NL.missing || []).join('、') + '（图鉴无同名条目，保持待补）。']),
        el('p', null, ['掉落与偷窃：无掉落的种 ' + ND.before + ' → ' + ND.after + '（图鉴写明「没有可掉落的道具，也没有可偷窃的道具」' + ND.noneFilled + ' 种；另 ' + (ND.partialNone || []).length + ' 个变体单独标无掉落；图鉴没有新增掉落道具）。']),
        el('p', null, ['首领 MRP（精通点数）：图鉴变体值补 ' + (F.mrpSpecies || 0) + ' 种 / ' + (F.mrpRecords || 0) + ' 条（配置里没有此字段；专家难度下场内获得的 MRP ×1.5）。']),
        el('p', null, ['首领报酬：首领经验为 0 的种数 ' + EX.before + ' → ' + EX.after + '，全部属于本来就不给（十二武具含部件 ' + ((EX.byCat || {}).twelve || 0) + ' / 竞技场 ' + ((EX.byCat || {}).arena || 0) + ' / 剧情战事件用 ' + ((EX.byCat || {}).event || 0) + ' / 剧情战增援 ' + ((EX.byCat || {}).story || 0) + '）；十二武具只给最后形态（试炼 30,000 / 18,000、极致 200,000 / 100,000）、竞技场首胜给道具、剧情战 / 增援不给。核对 research/19 的 ' + RA.length + ' 条「胜利后获得 … 经验 / 金币」与 research/15 的试炼报酬：' + (RA.every(function (x) { return x.ok; }) ? '全部与配置一致（0 条需补）' : RA.filter(function (x) { return !x.ok; }).map(function (x) { return x.name + '：' + x.note; }).join('；')) + '。']),
        el('p', null, ['两源不一致（配置 vs 图鉴，并列显示，HP / 破防槽以配置为准、经验金币以攻略为准）：' + ((F.diffs || []).length ? (F.diffs || []).join('；') : '无') + '。'])
      ]);
    })();
    host.appendChild(xl);
  });


  /* =====================================================================
     19. 对话选项（assets/data/gen/choices17.js，只在 choices.html 与 characters.html 加载）
         localStorage 键 ffrs-choices：{"choice-<n>": 0|1|2, "quest-<n>": true}（独立键，不进收集清单）
     ===================================================================== */
  var CHOICE_KEY = 'ffrs-choices';
  function readChoices() { try { var v = JSON.parse(A.store.read(CHOICE_KEY)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function writeChoices(v) { return A.store.write(CHOICE_KEY, JSON.stringify(v)); }
  /* 8 位角色（choices 与 quests 里出现的英雄，按 CHARACTERS 顺序） */
  function choiceHeroes() {
    var C = D.choices17 || {}, seen = [], out = [];
    (C.choices || []).concat(C.quests || []).forEach(function (x) { if (seen.indexOf(x.hero) < 0) seen.push(x.hero); });
    (D.characters || []).forEach(function (c) { if (seen.indexOf(c.name) >= 0 && out.indexOf(c.name) < 0) out.push(c.name); });
    seen.forEach(function (h) { if (out.indexOf(h) < 0) out.push(h); });
    return out;
  }
  function choiceTotals() {
    var C = D.choices17 || {}, stats = C.stats || [], sel = readChoices();
    var out = {}; choiceHeroes().forEach(function (h) { out[h] = {}; stats.forEach(function (s) { out[h][s] = 0; }); });
    (C.choices || []).forEach(function (c) {
      var v = sel['choice-' + c.n];
      if (v == null || !c.options[v]) return;
      var o = c.options[v]; if (out[c.hero] && out[c.hero][o.stat] != null) out[c.hero][o.stat] += o.amount;
    });
    (C.quests || []).forEach(function (q, i) {
      if (sel['quest-' + (i + 1)] !== true) return;
      (q.bonus || []).forEach(function (b) { if (out[q.hero] && out[q.hero][b.stat] != null) out[q.hero][b.stat] += b.amount; });
    });
    return out;
  }
  function bonusTable() {
    var C = D.choices17 || {}, stats = C.stats || [], totals = choiceTotals();
    var t = el('table', { class: 'table table--perm' });
    t.appendChild(el('caption', { class: 'sr-only' }, ['8 位角色已获得的永久加成合计']));
    var hr = el('tr'); hr.appendChild(el('th', { scope: 'col' }, ['角色'])); stats.forEach(function (s) { hr.appendChild(el('th', { scope: 'col', class: 'num-col' }, [s])); });
    t.appendChild(el('thead', null, [hr]));
    var tb = el('tbody'); var any = 0;
    choiceHeroes().forEach(function (h) {
      var tr = el('tr');
      var td = el('td'); var ch = (D.characters || []).filter(function (c) { return c.name === h; })[0];
      td.appendChild(ch ? el('a', { class: 'lnk', href: 'characters.html#c-' + ch.slug }, [h]) : document.createTextNode(h));
      tr.appendChild(td);
      var total = 0;
      stats.forEach(function (s) { var v = totals[h][s] || 0; total += v; tr.appendChild(el('td', { class: 'tn' + (v ? ' is-on' : '') }, [v ? '+' + v : '—'])); });
      if (total) any++;
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    return { table: t, any: any };
  }
  function bonusEl() {
    var r = bonusTable();
    var wrap = el('div', { class: 'perm-wrap' });
    wrap.appendChild(el('div', { class: 'table-wrap' }, [r.table]));
    wrap.appendChild(el('p', { class: 'table-hint' }, ['左右滑动查看完整表格']));
    if (!r.any) wrap.appendChild(el('p', { class: 'table-notes' }, ['还没有勾选：到 ', el('a', { href: 'choices.html' }, ['对话选项']), ' 页选一下已选的选项 / 已做的支线，这里就会算出来。']));
    return wrap;
  }

  A.addBoot(function initChoices() {
    var host = byId('choice-list');
    if (!host) return;
    var C = D.choices17 || {};
    var sp = byId('choice-spoiler');
    function card(c) {
      var sec = el('article', { class: 'panel corner choice-card', id: 'choice-' + c.n });
      sec.appendChild(el('header', { class: 'choice-card__head' }, [
        el('span', { class: 'tag tag-cyan' }, ['第 ' + c.ch + ' 章']),
        el('b', { class: 'choice-card__hero' }, [c.hero]),
        el('span', { class: 'choice-card__place' }, [c.place])
      ]));
      var opts = el('div', { class: 'choice-opts', role: 'radiogroup', 'aria-label': c.hero + ' · ' + c.place });
      var radios = [];
      c.options.forEach(function (o, i) {
        var input = el('input', { type: 'radio', class: 'vh', name: 'choice-' + c.n, value: String(i) });
        var label = el('label', { class: 'choice-opt' }, [
          input,
          el('span', { class: 'choice-opt__box', 'aria-hidden': 'true' }),
          el('span', { class: 'choice-opt__text' }, [o.text != null ? '「' + o.text + '」' : '选项 ' + (o.idx || (i + 1))]),
          el('span', { class: 'choice-opt__stat' }, [o.stat + ' +' + o.amount])
        ]);
        opts.appendChild(label);
        radios.push({ input: input, label: label });
      });
      sec.appendChild(opts);
      function sync() {
        var sel = readChoices(); var v = sel['choice-' + c.n];
        radios.forEach(function (r, i) { r.input.checked = (v === i); r.label.classList.toggle('is-checked', v === i); });
      }
      radios.forEach(function (r, i) {
        r.input.addEventListener('change', function () {
          var sel = readChoices(); sel['choice-' + c.n] = i; writeChoices(sel);
          sync(); refreshSummary();
        });
      });
      sec._sync = sync;
      return sec;
    }
    var cards = [];
    (C.choices || []).forEach(function (c) { var el2 = card(c); (c.spoiler && sp ? sp : host).appendChild(el2); cards.push(el2); });
    /* 支线奖励表 */
    var qHost = byId('quest-bonus');
    if (qHost) {
      var t = el('table', { class: 'table table--questbonus' });
      t.appendChild(el('caption', { class: 'sr-only' }, ['角色支线故事的结尾奖励']));
      var hr = el('tr'); ['已做', '角色', '支线（章）', '加成'].forEach(function (h) { hr.appendChild(el('th', { scope: 'col' }, [h])); });
      t.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      var qRows = [];
      (C.quests || []).forEach(function (q, i) {
        var key = 'quest-' + (i + 1);
        var input = el('input', { type: 'checkbox', class: 'vh', id: 'ck-' + key, 'data-key': key });
        var label = el('label', { class: 'ck ck--mini', 'data-key': key }, [input, el('span', { class: 'ck__box', 'aria-hidden': 'true' }, [ico('i-check', 'ico ico--sm')]), el('span', { class: 'ck__name' }, ['已做'])]);
        var tr = el('tr', null, [
          el('td', null, [label]),
          el('td', null, [el('b', null, [q.hero])]),
          el('td', null, [q.quest, q.ch ? el('small', null, [' 第 ' + q.ch + ' 章']) : null]),
          el('td', null, q.bonus.map(function (b) { return el('span', { class: 'tag' }, [b.stat + ' +' + b.amount]); }))
        ]);
        tb.appendChild(tr); qRows.push({ input: input, label: label, key: key });
        input.addEventListener('change', function () {
          var sel = readChoices(); if (input.checked) sel[key] = true; else delete sel[key]; writeChoices(sel);
          label.classList.toggle('is-checked', input.checked); refreshSummary();
        });
      });
      t.appendChild(tb);
      var _tx3 = A.tableWrap(t, true); qHost.appendChild(_tx3.wrap); qHost.appendChild(_tx3.hint);
    }
    /* 合计与建议 */
    var sumHost = byId('bonus-summary');
    var adv = byId('choice-advice');
    if (adv) (C.advice || []).forEach(function (s) { adv.appendChild(el('li', null, [el('span', null, [s])])); });
    function refreshSummary() { if (sumHost) { sumHost.textContent = ''; sumHost.appendChild(bonusEl()); } }
    /* 初始状态 */
    var sel0 = readChoices();
    cards.forEach(function (c) { if (c._sync) c._sync(); });
    $$('#quest-bonus .ck--mini').forEach(function (lab) { var inp = $('input', lab); if (inp) { inp.checked = sel0[lab.getAttribute('data-key')] === true; lab.classList.toggle('is-checked', inp.checked); } });
    refreshSummary();
    var fold = byId('spoiler-choices');
    if (fold && location.hash === '#spoiler-choices') fold.open = true;
  });

  /* 角色页「永久加成合计」 */
  A.addBoot(function initCharPermanent() {
    var host = byId('char-permanent');
    if (!host || !D.choices17) return;
    host.appendChild(bonusEl());
  });


  /* =====================================================================
     20. 首领打法要点（tips19.js）与洞窟之主 15（caves20.js），只在 bosses.html 与章节页加载
     ===================================================================== */
  A.addBoot(function initTipsCaves() {
    var T = D.tips19 || {};
    var np = byId('tips-note-p');
    if (np && T.difficulty) {
      np.appendChild(el('b', null, ['难度与数值：']));
      np.appendChild(el('span', null, [T.difficulty]));
      np.appendChild(el('span', { class: 'mute' }, [' 首领卡下面的「打法要点」是手写要点；合并条目与再战按原文的写法显示。']));
    }
    /* 打法要点全文（research/19）：每条一个块，id = b-<首个首领 id>-tips；同一条覆盖的其他首领挂空锚点 */
    var thost = byId('tips19-host');
    if (thost) {
      (T.groups || []).forEach(function (g) {
        var sec = el('section', { class: 'tips19-g' });
        sec.appendChild(el('h3', { class: 'sub-h' }, [g.title, el('span', { class: 'sub-h__n' }, [g.entries.length + ' 条'])]));
        g.entries.forEach(function (en) {
          var box = el('article', { class: 'tip19', id: en.ids && en.ids.length ? 'b-' + en.ids[0] + '-tips' : null });
          (en.ids || []).slice(1).forEach(function (id) { box.appendChild(el('span', { id: 'b-' + id + '-tips', class: 'tip19-alias' })); });
          box.appendChild(el('h4', { class: 'tip19__h' }, [el('b', null, [en.raw]), en.meta ? el('small', null, [en.meta]) : null]));
          box.appendChild(el('ul', { class: 'tip19__list' }, en.tips.map(function (t) { return el('li', null, [t]); })));
          sec.appendChild(box);
        });
        thost.appendChild(sec);
      });
    }
    var host = byId('caves15-host');
    if (!host) return;
    var C = D.caves20 || {};
    var gen = byId('caves15-general');
    if (gen) (C.general || []).forEach(function (s) { gen.appendChild(el('li', null, [el('span', null, [s])])); });
    var t = el('table', { class: 'table table--caves15' });
    t.appendChild(el('caption', { class: 'sr-only' }, ['洞窟之主 15 个：洞窟、地区、数值、魔石与要点']));
    var hr = el('tr');
    ['洞窟之主', '洞窟 · 地区（章）', '等级', 'HP', '破防槽', '弱点 / 其他', '危险行动', '魔石', '要点'].forEach(function (x) { hr.appendChild(el('th', { scope: 'col' }, [x])); });
    t.appendChild(el('thead', null, [hr]));
    var tb = el('tbody');
    (C.list || []).forEach(function (c) {
      var b = BOSSES.filter(function (x) { return x.name === c.name || x.base === c.name; })[0];
      var nameTd = el('td', { class: 'cv-name' });
      var nm = el('b', null, [c.n + '. ' + c.name]);
      nameTd.appendChild(b ? el('a', { class: 'lnk', href: '#b-' + b.id }, [nm]) : nm);
      var cSm = el('small', null, ['Lv' + c.lv + ' · 破防槽 ']);
      cSm.appendChild(drawOnDiff(el('span'), function () { return diffFrag('br', c.gauge); }));
      nameTd.appendChild(cSm);
      tb.appendChild(el('tr', { id: 'cave' + c.n }, [
        nameTd,
        el('td', null, [c.cave, el('small', null, [c.region + '（第 ' + c.ch + ' 章）'])]),
        el('td', { class: 'tn' }, [String(c.lv)]),
        drawOnDiff(el('td', { class: 'tn' }), function () { return diffFrag('hp', c.hp); }),
        drawOnDiff(el('td', { class: 'tn' }), function () { return diffFrag('br', c.gauge); }),
        el('td', null, [c.weak]),
        el('td', null, [c.danger]),
        el('td', null, [el('b', null, [c.magicite])]),
        el('td', { class: 'cv-tips' }, [c.tips])
      ]));
    });
    t.appendChild(tb);
    var _tx4 = A.tableWrap(t, true); host.appendChild(_tx4.wrap); host.appendChild(_tx4.hint);
  });

  /* 竞技场超上级 / 幻兽试炼 / 终盘 BOSS：链到对应首领卡的「打法要点」 */
  A.addBoot(function initTipsLinks() {
    var by = (D.tips19 || {}).byBoss || {};
    /* 竞技场页超上级表：敌人单元格后面加要点链接 */
    var ar = byId('ar-battles');
    if (ar) {
      $$('tr[id^="battle-超上级-"]', ar).forEach(function (tr) {
        var enc = tr.lastElementChild; if (!enc) return;
        var text = enc.textContent;
        Object.keys(by).forEach(function (id) {
          var bn = ((D.bosses || []).filter(function (x) { return x.id === id; })[0] || {});
          if (!bn.name || text.indexOf(bn.name) < 0) return;
          enc.appendChild(document.createTextNode(' '));
          enc.appendChild(el('a', { class: 'tag tag-gold', href: 'bosses.html#b-' + id + '-tips' }, ['要点']));
        });
      });
    }
    /* 幻兽页：试炼战斗数据表（#esper-trials）每行加「要点」 */
    var tr = byId('esper-trials');
    if (tr) {
      var table = $('table', tr);
      if (table) {
        var hr = $('thead tr', table);
        if (hr) hr.appendChild(el('th', { scope: 'col' }, ['要点']));
        $$('tbody tr[data-boss]', table).forEach(function (row) {
          var id = row.getAttribute('data-boss');
          row.appendChild(el('td', null, [by[id] ? el('a', { class: 'tag tag-gold', href: 'bosses.html#b-' + id + '-tips' }, ['要点']) : mute()]));
        });
      }
    }
    /* 终盘 BOSS 页（endgame.html 的 #eb-table）：每行末尾加要点链接 */
    var eb = byId('eb-table');
    if (eb) {
      $$('tbody tr', eb).forEach(function (tr2) {
        var b = null;
        $$('a[href^="bosses.html#b-"]', tr2).forEach(function (a) { var id = a.getAttribute('href').replace('bosses.html#b-', ''); if (by[id]) b = id; });
        if (!b) return;
        tr2.appendChild(el('td', null, [el('a', { class: 'tag tag-gold', href: 'bosses.html#b-' + b + '-tips' }, ['要点'])]));
      });
    }
  });


  /* =====================================================================
     21. 商店（assets/data/gen/db-shops.js，只在 shops.html 加载）
     ===================================================================== */
  A.addBoot(function initShops() {
    var host = byId('shop-list');
    if (!host) return;
    var SH = D.dbShops || {};
    var shops = SH.list || [];
    var rep = SH.report || {};
    var fmtN = function (n) { return n == null ? '—' : fmt(Number(n)); };
    A.setText('[data-sh-total]', String(shops.length)); A.setText('[data-sh-total2]', String(shops.length));
    A.setText('[data-sh-lines]', String(rep.stock || 0)); A.setText('[data-sh-limited]', String(rep.limited || 0));
    /* 每条库存行：道具名（链到装备 / 道具页签）、售价、限购、条件、反查 */
    function itemLink(x) {
      var name = x[0], anchor = x[4];
      return anchor ? el('a', { class: 'lnk', href: 'equipment.html#' + anchor }, [name]) : el('span', null, [name]);
    }
    function stockTable(s) {
      var t = el('table', { class: 'table table--shop' });
      t.appendChild(el('caption', { class: 'sr-only' }, [s.name + ' 的库存']));
      var hr = el('tr'); ['道具', '售价', '限购', '条件'].forEach(function (h) { hr.appendChild(el('th', { scope: 'col' }, [h])); });
      t.appendChild(el('thead', null, [hr]));
      var tb = el('tbody');
      (s.items || []).forEach(function (x) {
        var nameTd = el('td', null, [itemLink(x), x[5] && x[5] !== x[0] ? el('small', null, [x[5]]) : null, x[6] ? el('small', null, [x[6]]) : null]);
        nameTd.appendChild(el('a', { class: 'lnk lnk--sm', href: 'monsters.html#rev', title: '掉落 / 偷窃反查' }, ['反查']));
        tb.appendChild(el('tr', null, [nameTd, el('td', { class: 'tn' }, [x[1] != null ? fmtN(x[1]) : el('span', { class: 'is-tbd' }, ['待补'])]), el('td', { class: 'tn' }, [x[2] != null ? String(x[2]) : '—']), el('td', null, [x[3] || '—'])]));
      });
      t.appendChild(tb);
      return t;
    }
    /* 分组：章节 → 城镇 → 店 */
    var CH_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 99];
    var kinds = {}; shops.forEach(function (s) { kinds[s.name] = (kinds[s.name] || 0) + 1; });
    var kindSel = byId('sh-kind'); Object.keys(kinds).sort(function (a, b) { return kinds[b] - kinds[a]; }).forEach(function (k) { kindSel.appendChild(el('option', { value: k }, [k + '（' + kinds[k] + '）'])); });
    var chSel = byId('sh-ch'), placeSel = byId('sh-place');
    /* 每家的章节取第一个（多章节的店只列一次，如同时在两章的飞空艇店）；未标章节的归 99 */
    var chOf = function (s) { return (s.chs || []).length ? s.chs[0] : 99; };
    CH_ORDER.forEach(function (n) { if (shops.some(function (s) { return chOf(s) === n; })) chSel.appendChild(el('option', { value: String(n) }, n === 99 ? ['未标章节'] : ['第 ' + n + ' 章'])); });
    var places = []; shops.forEach(function (s) { var p = s.place || '（无地点）'; if (places.indexOf(p) < 0) places.push(p); });
    places.sort(collator.compare).forEach(function (p) { placeSel.appendChild(el('option', { value: p }, [p])); });
    var groups = [], srows = [];
    CH_ORDER.forEach(function (n) {
      var list = shops.filter(function (s) { return chOf(s) === n; });
      if (!list.length) return;
      var sec = el('section', { class: 'shop-ch', 'data-ch': String(n) });
      sec.appendChild(el('h3', { class: 'shop-ch__h' }, [n === 99 ? '未标章节' : '第 ' + n + ' 章', el('span', { class: 'shop-ch__n' }, [list.length + ' 家店'])]));
      var byPlace = {}; list.forEach(function (s) { var p = s.place || '（无地点）'; (byPlace[p] = byPlace[p] || []).push(s); });
      Object.keys(byPlace).forEach(function (p) {
        var psec = el('div', { class: 'shop-place', 'data-place': p });
        psec.appendChild(el('h4', { class: 'shop-place__h' }, [el('span', null, [p]), byPlace[p][0].regionZh && byPlace[p][0].regionZh !== p ? el('small', null, [byPlace[p][0].regionZh]) : null]));
        byPlace[p].sort(function (a, b) { return collator.compare(a.name, b.name) || collator.compare(a.row, b.row); }).forEach(function (s) {
          var card = el('article', { class: 'panel corner shop-card', id: 'shop-' + s.id });
          card.appendChild(el('header', { class: 'shop-card__head' }, [
            el('b', { class: 'shop-card__name' }, [s.name]),
            el('small', { class: 'shop-card__row' }, [s.row]),
            el('span', { class: 'shop-card__n' }, [(s.items || []).length + ' 种'])
          ]));
          var w = A.tableWrap(stockTable(s), false); card.appendChild(w.wrap);
          psec.appendChild(card);
          srows.push({ sec: sec, psec: psec, s: s, ch: n, chs: s.chs || [], place: p, name: s.name, hasCond: (s.items || []).some(function (x) { return x[2] != null || x[3]; }) });
        });
        sec.appendChild(psec);
      });
      host.appendChild(sec);
      groups.push(sec);
    });
    var cond = byId('sh-cond'), clear = byId('sh-clear'), empty = byId('sh-empty');
    function apply() {
      var cv = chSel.value, pv = placeSel.value, kv = kindSel.value, on = cond.checked;
      var visible = 0;
      srows.forEach(function (r) {
        var ok = (!cv || (cv === '99' ? r.ch === 99 : r.ch === Number(cv))) && (!pv || r.place === pv) && (!kv || r.name === kv) && (!on || r.hasCond);
        r.cardHidden = !ok; r._ok = ok; if (ok) visible++;
      });
      /* 逐组隐藏：按行重建可见性（同一城镇 / 章节内） */
      $$('.shop-card', host).forEach(function (c) { c.hidden = true; });
      srows.forEach(function (r) { if (r._ok) { var node = byId('shop-' + r.s.id); if (node) node.hidden = false; } });
      var visBySec = {}, visByPlace = {};
      srows.forEach(function (r) { if (!r._ok) return; visBySec[r.sec.getAttribute('data-ch')] = 1; visByPlace[r.place] = 1; });
      groups.forEach(function (sec) { sec.hidden = !visBySec[sec.getAttribute('data-ch')]; });
      $$('.shop-place', host).forEach(function (p) { p.hidden = !visByPlace[p.getAttribute('data-place')]; });
      A.setText('[data-sh-count]', String(visible));
      A.show(empty, visible === 0 && srows.length > 0);
      A.show(clear, !!(cv || pv || kv || on));
    }
    function reset() { chSel.value = ''; placeSel.value = ''; kindSel.value = ''; cond.checked = false; var lab = cond.closest('.switch'); if (lab) lab.classList.remove('is-checked'); apply(); }
    [chSel, placeSel, kindSel].forEach(function (x) { x.addEventListener('change', apply); });
    cond.addEventListener('change', function () { var lab = cond.closest('.switch'); if (lab) lab.classList.toggle('is-checked', cond.checked); apply(); });
    if (clear) clear.addEventListener('click', reset);
    $$('[data-sh-clear]').forEach(function (b) { b.addEventListener('click', reset); });
    apply();

    /* ---------- 哪里能买 X：按库存倒排 ---------- */
    var q = byId('sh-q'), out = byId('sh-find-out'), qc = byId('sh-q-clear'), dl = byId('sh-items');
    var stockIdx = {}, stockKeys = [];
    shops.forEach(function (s) {
      (s.items || []).forEach(function (x) {
        var k = x[0];
        if (!stockIdx[k]) { stockIdx[k] = { name: x[0], anchor: x[4] || null, ja: x[5] || null, en: x[6] || null, rows: [] }; stockKeys.push(k); }
        stockIdx[k].rows.push({ s: s, x: x });
      });
    });
    stockKeys.sort(collator.compare);
    if (dl) stockKeys.forEach(function (k) { dl.appendChild(el('option', { value: k })); });
    function find() {
      var needle = (q.value || '').trim().toLowerCase();
      out.textContent = '';
      A.show(qc, !!needle);
      if (!needle) { out.appendChild(el('p', { class: 'mute' }, ['共 ' + stockKeys.length + ' 种有在商店出售的道具；输入名字开始。'])); return; }
      var hits = stockKeys.filter(function (k) { var it = stockIdx[k]; return k.toLowerCase().indexOf(needle) >= 0 || (it.en || '').toLowerCase().indexOf(needle) >= 0 || (it.ja || '').toLowerCase().indexOf(needle) >= 0; }).slice(0, 30);
      if (!hits.length) { out.appendChild(el('p', { class: 'mute' }, ['没有商店卖「' + needle + '」：可能是宝箱 / 掉落 / 交换处才有，试试 ', el('a', { href: 'monsters.html#rev' }, ['掉落 / 偷窃反查']), '。'])); return; }
      hits.forEach(function (k) {
        var it = stockIdx[k];
        var sec = el('section', { class: 'rev-item' });
        sec.appendChild(el('h3', { class: 'rev-item__name' }, [it.anchor ? el('a', { class: 'lnk', href: 'equipment.html#' + it.anchor }, [k]) : k, it.en ? el('small', null, [it.en]) : null, it.ja && it.ja !== k ? el('small', null, [it.ja]) : null, el('span', { class: 'tag' }, [it.rows.length + ' 家店'])]));
        var ul = el('ul', { class: 'rev-item__list' });
        it.rows.sort(function (a, b) { return collator.compare((a.s.place || '') + a.s.name, (b.s.place || '') + b.s.name); }).forEach(function (r) {
          var li = el('li');
          li.appendChild(el('a', { class: 'lnk', href: '#shop-' + r.s.id }, [(r.s.chs && r.s.chs.length ? '第 ' + r.s.chs[0] + ' 章 · ' : '') + (r.s.place || r.s.regionZh) + ' · ' + r.s.name]));
          li.appendChild(el('small', null, [fmtN(r.x[1]) + ' 金币' + (r.x[2] != null ? ' · 限购 ' + r.x[2] : '') + (r.x[3] ? ' · ' + r.x[3] : '')]));
          ul.appendChild(li);
        });
        sec.appendChild(ul);
        out.appendChild(sec);
      });
    }
    q.addEventListener('input', find);
    qc.addEventListener('click', function () { q.value = ''; find(); });
    find();
  });

  /* 所有页面模块都已登记，开始启动 */
  A.run();
})();
