#!/usr/bin/env node
/* =====================================================================
   tools/build-images.js —— 把图片接进图位（零依赖，只需要 Node 与本机 Chrome）
   ---------------------------------------------------------------------
   站点运行时不需要这个脚本：它生成的 images/dist/ 与 assets/data/gen/images.js
   都提交进仓库。主人往 images/own/ 放了新图之后再跑一次即可。

   规则：
     1. 图位 key 见 docs/image-slots.md（或 assets/data/site.js 的 slotSpecs），每个图位有固定尺寸。
     2. 图片按文件名（去掉扩展名）对上 key：
          images/own/<key>.jpg|jpeg|png|webp       自己截的图（优先）
          images/official/<key>.…                  官方图，文件名恰好是 key
          tools/images.config.js 里的映射           文件名不是 key 的官方图（含裁切区域）
     3. 按图位尺寸生成压缩版到 images/dist/<key>-<宽>x<高>.jpg|webp：
        照片类输出 JPEG；带透明通道的（立绘、标志）输出 WebP 并保留透明。
        原图一律不动。宽度 ≥ 960 的图位另出一两个小尺寸，页面用 srcset 按屏幕选。
     4. 写 assets/data/gen/images.js（清单）。页面上有清单里的 key 就显示图片，没有就显示占位框。

   缩放用的是无头 Chrome 的 canvas（tools/lib/chrome.js）：只启动一个自己的实例，
   独立配置目录，结束时只按 PID 关自己的进程。

   用法：
     node tools/build-images.js            增量：源图或配置比产物新才重新生成
     node tools/build-images.js --force    全部重新生成
   ===================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const LIB = require('./lib/chrome');
const cfg = require('./images.config');

const ROOT = path.resolve(__dirname, '..');
const OWN = path.join(ROOT, 'images', 'own');
const OFF = path.join(ROOT, 'images', 'official');
const EXT = path.join(ROOT, 'images', 'external');
const DIST = path.join(ROOT, 'images', 'dist');
const MANIFEST = path.join(ROOT, 'assets', 'data', 'gen', 'images.js');
const FORCE = process.argv.includes('--force');
const IMG_EXT = /\.(jpe?g|png|webp)$/i;
const problems = [];
const warn = m => { console.log('  ！' + m); problems.push(m); };

/* ---------- 读 slotSpecs（assets/data/site.js，沙盒执行） ---------- */
function slotSpecs() {
  const sb = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets', 'data', 'site.js'), 'utf8'), sb, { filename: 'site.js' });
  return sb.window.FFRS_DATA.slotSpecs;
}
function specFor(specs, key) {
  const s = specs.filter(x => new RegExp(x.re).test(key))[0];
  return s ? { w: s.w, h: s.h, fit: s.fit || 'cover', variants: s.variants || [], desc: s.desc } : null;
}

/* ---------- 扫目录 ---------- */
function walk(dir, base) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  base = base || dir;
  fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, base));
    else if (IMG_EXT.test(e.name) && !e.name.startsWith('.')) out.push(path.relative(base, p).split(path.sep).join('/'));
  });
  return out;
}
const mtime = f => { try { return fs.statSync(f).mtimeMs; } catch (e) { return 0; } };
const mimeOf = f => ({ '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' })[path.extname(f).toLowerCase()];

/* 紧凑而可读的序列化（与 build-data.js 一致） */
function js(value, indent) {
  const pad = '  '.repeat(indent);
  const padIn = '  '.repeat(indent + 1);
  if (Array.isArray(value)) {
    if (!value.length) return '[]';
    const flat = value.every(v => v === null || typeof v !== 'object');
    if (flat) return '[' + value.map(v => JSON.stringify(v === undefined ? null : v)).join(', ') + ']';
    return '[\n' + value.map(v => padIn + js(v, indent + 1)).join(',\n') + '\n' + pad + ']';
  }
  if (value && typeof value === 'object') {
    const keys = Object.keys(value);
    if (!keys.length) return '{}';
    return '{\n' + keys.map(k => padIn + JSON.stringify(k) + ': ' + js(value[k], indent + 1)).join(',\n') + '\n' + pad + '}';
  }
  return JSON.stringify(value === undefined ? null : value);
}
function writeIfChanged(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text) return false;
  fs.writeFileSync(file, text);
  return true;
}

/* ---------- 页面里的缩放代码（在无头 Chrome 里执行） ---------- */
const RENDER = `async (job) => {
  const bin = Uint8Array.from(atob(job.b64), c => c.charCodeAt(0));
  const blob = new Blob([bin], { type: job.mime });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.src = url;
  try { await img.decode(); } catch (e) { URL.revokeObjectURL(url); throw new Error('无法解码图片'); }
  const sw0 = img.naturalWidth, sh0 = img.naturalHeight;
  let sx = 0, sy = 0, sw = sw0, sh = sh0;
  if (job.crop) {
    sx = Math.max(0, Math.min(sw0 - 1, job.crop[0])); sy = Math.max(0, Math.min(sh0 - 1, job.crop[1]));
    sw = Math.max(1, Math.min(job.crop[2], sw0 - sx)); sh = Math.max(1, Math.min(job.crop[3], sh0 - sy));
  }
  /* inset：按原图宽度的比例在四边各裁掉同样像素（去掉攻略站截图自带的装饰边框） */
  if (job.inset) {
    const pin = Math.round(sw0 * job.inset);
    sx += pin; sy += pin; sw = Math.max(1, sw - 2 * pin); sh = Math.max(1, sh - 2 * pin);
  }
  const outW = job.w, outH = job.h;
  const scale = job.fit === 'contain' ? Math.min(outW / sw, outH / sh) : Math.max(outW / sw, outH / sh);
  const dw = sw * scale, dh = sh * scale;
  /* 大幅缩小时逐次减半，避免直接缩小产生锯齿 */
  let cur = img, cx = sx, cy = sy, cw = sw, ch = sh;
  while (cw > 2 * dw + 1 && ch > 2 * dh + 1) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(cw / 2)); c.height = Math.max(1, Math.round(ch / 2));
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(cur, cx, cy, cw, ch, 0, 0, c.width, c.height);
    cur = c; cx = 0; cy = 0; cw = c.width; ch = c.height;
  }
  const out = document.createElement('canvas');
  out.width = outW; out.height = outH;
  const octx = out.getContext('2d');
  octx.imageSmoothingEnabled = true; octx.imageSmoothingQuality = 'high';
  octx.drawImage(cur, cx, cy, cw, ch, (outW - dw) / 2, (outH - dh) / 2, dw, dh);
  let alpha = false;
  if (job.mime !== 'image/jpeg') {
    const d = octx.getImageData(0, 0, outW, outH).data;
    for (let i = 3; i < d.length; i += 28) { if (d[i] < 250) { alpha = true; break; } }
  }
  let type = alpha ? 'image/webp' : 'image/jpeg';
  let dataUrl = out.toDataURL(type, alpha ? 0.86 : 0.82);
  if (alpha && dataUrl.indexOf('data:image/webp') !== 0) { type = 'image/png'; dataUrl = out.toDataURL('image/png'); }
  URL.revokeObjectURL(url);
  return { b64: dataUrl.slice(dataUrl.indexOf(',') + 1), alpha, ext: type === 'image/webp' ? 'webp' : type === 'image/png' ? 'png' : 'jpg', srcW: sw0, srcH: sh0 };
}`;

/* ---------- 主流程 ---------- */
async function main() {
  const specs = slotSpecs();
  const ownFiles = walk(OWN);
  const offFiles = walk(OFF);
  const known = new Set();
  if (fs.existsSync(path.join(ROOT, 'docs', 'image-slots.json'))) {
    JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'image-slots.json'), 'utf8')).slots.forEach(s => known.add(s.key));
  }
  const own = {};
  ownFiles.forEach(f => {
    const stem = path.basename(f, path.extname(f));
    if (own[stem]) warn('images/own/' + f + ' 与 images/own/' + own[stem] + ' 的文件名相同，只用后者');
    own[stem] = f;
  });

  const extSites = cfg.externalSites || {};
  const extMap = cfg.external || {};
  const jobs = [];
  const keys = Array.from(new Set(Object.keys(cfg.official).concat(Object.keys(own)).concat(Object.keys(extMap)))).sort();
  keys.forEach(key => {
    const spec = specFor(specs, key);
    if (!spec) { warn('「' + key + '」不是任何一种图位（图位 key 见 docs/image-slots.md），不会使用'); return; }
    let src = null;
    if (own[key]) {
      src = { file: path.join(OWN, own[key]), rel: 'images/own/' + own[key], origin: 'own', credit: '', source: '自己截的图', sourceUrl: '', alt: '', crop: null, fit: spec.fit };
    } else if (extMap[key]) {
      const e = extMap[key];
      const site = extSites[e.site];
      if (!site) { warn('图位「' + key + '」的外部来源站点没登记：' + e.site + '（见 tools/images.config.js 的 externalSites）'); return; }
      if (/ffresonance\.wiki/i.test(e.url || '') || /ffresonance\.wiki/i.test(e.from || '')) { warn('图位「' + key + '」指向 ffresonance.wiki（禁用来源），跳过'); return; }
      const file = path.join(EXT, e.from);
      if (!fs.existsSync(file)) { warn('图位「' + key + '」的外部原图不存在：images/external/' + e.from + '（先跑 node tools/fetch-images.js）'); return; }
      src = { file, rel: 'images/external/' + e.from, origin: 'external', siteKey: e.site, credit: site.credit, source: site.source, sourceUrl: site.url || '',
        alt: e.alt || '', crop: e.crop || null, inset: e.inset || 0, fit: e.fit || spec.fit, page: e.page || '', imgUrl: e.url || '', license: site.license || '', title: e.title || '', label: site.label || '' };
    } else {
      const m = cfg.official[key];
      if (m) {
        if (!offFiles.includes(m.from)) { warn('映射里写的官方图不存在：images/official/' + m.from); return; }
        src = { file: path.join(OFF, m.from), rel: 'images/official/' + m.from, origin: 'official', credit: m.credit === undefined ? cfg.credit : m.credit,
          source: m.source || '', sourceUrl: (cfg.sources || {})[m.source] || '', alt: m.alt || '', crop: m.crop || null, fit: m.fit || spec.fit };
      } else {
        const byName = offFiles.filter(f => path.basename(f, path.extname(f)) === key)[0];
        if (byName) src = { file: path.join(OFF, byName), rel: 'images/official/' + byName, origin: 'official', credit: cfg.credit, source: '官方公开素材', sourceUrl: '', alt: '', crop: null, fit: spec.fit };
      }
    }
    if (!src) return;
    /* 怪物图鉴的 enemy-icon-* / enemy-shot-* 图位由页面运行时按图决定（没图时页面上没有 data-slot），第一次生成前不在 docs/image-slots.json 里，按格式放行；生成后跑 check/run.js --slots 就会补进去 */
    if (known.size && !known.has(key) && !/^(enemy-(icon|shot)-m-\d+|field-shot-\d+-\d+-\d+)$/.test(key)) { warn('「' + key + '」有图，但页面上现在没有这个图位（文件名拼错了，或页面还没导出图位清单），不会使用'); return; }
    jobs.push({ key, spec, src });
  });
  Object.keys(own).forEach(stem => { if (cfg.official[stem]) console.log('  图位「' + stem + '」映射表里有官方图，但 images/own/ 里有自己截的图，以自己截的为准'); });
  console.log('图片：自己截的 ' + ownFiles.length + ' 个，官方 ' + offFiles.length + ' 个，攻略站 ' + Object.keys(extMap).length + ' 个图位映射；对上图位 ' + jobs.length + ' 个（自己截 ' + jobs.filter(j => j.src.origin === 'own').length + ' / 攻略站 ' + jobs.filter(j => j.src.origin === 'external').length + ' / 官方 ' + jobs.filter(j => j.src.origin === 'official').length + '）');
  if (!jobs.length) { console.log('没有要处理的图片。'); return writeManifest({}); }

  const stamp = Math.max(mtime(__filename), mtime(path.join(__dirname, 'images.config.js')), mtime(path.join(__dirname, 'lib', 'chrome.js')));
  fs.mkdirSync(DIST, { recursive: true });

  const browser = await LIB.launch('ffrs-img-');
  const manifest = {};
  let made = 0, skipped = 0, bytes = 0;
  try {
    const page = await browser.newPage();
    for (const job of jobs) {
      const sizes = [[job.spec.w, job.spec.h]].concat(job.spec.variants.map(v => [v, Math.round(job.spec.h * v / job.spec.w)]));
      const outs = [];
      let fresh = false;
      const srcStamp = Math.max(mtime(job.src.file), stamp);
      for (const [w, h] of sizes) {
        /* 扩展名取决于有没有透明通道：先看已有产物；没有就先按 jpg 生成再改名 */
        const exist = fs.readdirSync(DIST).filter(f => f.startsWith(job.key + '-' + w + 'x' + h + '.'));
        const existFile = exist[0] ? path.join(DIST, exist[0]) : null;
        if (existFile && !FORCE && mtime(existFile) >= srcStamp) { outs.push({ file: existFile, w, h, ext: path.extname(existFile).slice(1) }); skipped++; continue; }
        const b64 = fs.readFileSync(job.src.file).toString('base64');
        const r = await page.cdp.eval(`(${RENDER})(${JSON.stringify({ b64, mime: mimeOf(job.src.file), w, h, fit: job.src.fit, crop: job.src.crop, inset: job.src.inset || 0 })})`);
        exist.forEach(f => fs.unlinkSync(path.join(DIST, f)));
        const file = path.join(DIST, job.key + '-' + w + 'x' + h + '.' + r.ext);
        const buf = Buffer.from(r.b64, 'base64');
        fs.writeFileSync(file, buf);
        bytes += buf.length;
        made++;
        fresh = true;
        outs.push({ file, w, h, ext: r.ext });
      }
      outs.sort((a, b) => b.w - a.w);
      const main = outs[0];
      const rel = f => path.relative(ROOT, f).split(path.sep).join('/');
      manifest[job.key] = {
        src: rel(main.file), w: main.w, h: main.h,
        srcset: outs.filter(o => o !== main).map(o => [rel(o.file), o.w]),
        fit: job.src.fit === 'contain' ? 'contain' : 'cover',
        credit: job.src.credit, source: job.src.source, sourceUrl: job.src.sourceUrl,
        alt: job.src.alt, orig: job.src.rel, origin: job.src.origin
      };
      if (job.src.origin === 'external') {
        Object.assign(manifest[job.key], { site: job.src.siteKey, page: job.src.page, imgUrl: job.src.imgUrl, title: job.src.title, license: job.src.license });
      }
      console.log('  ' + (fresh ? '生成' : '沿用') + ' ' + job.key.padEnd(20) + outs.map(o => o.w + 'x' + o.h + '.' + o.ext).join('  '));
    }
    await page.close();
  } finally {
    await browser.close();
  }
  /* 清掉不再被任何图位使用的压缩版（比如自己截的图后来删了） */
  const keep = new Set(Object.keys(manifest).map(k => manifest[k].src).concat([].concat.apply([], Object.keys(manifest).map(k => manifest[k].srcset.map(v => v[0])))));
  const stale = fs.readdirSync(DIST).filter(f => !keep.has(path.relative(ROOT, path.join(DIST, f)).split(path.sep).join('/')));
  stale.forEach(f => fs.unlinkSync(path.join(DIST, f)));
  if (stale.length) console.log('  清掉不再使用的压缩版 ' + stale.length + ' 个（' + stale.slice(0, 3).join('、') + (stale.length > 3 ? '…' : '') + '）');
  writeManifest(manifest);
  console.log('\n' + (problems.length ? '完成，但有 ' + problems.length + ' 个提醒（见上）' : '✓ 完成') + '：新生成 ' + made + ' 个文件（' + (bytes / 1024).toFixed(0) + ' KB），沿用 ' + skipped + ' 个；清单 assets/data/gen/images.js 共 ' + Object.keys(manifest).length + ' 个图位有图');
  process.exitCode = 0;
}

function writeManifest(manifest) {
  const items = {};
  Object.keys(manifest).sort().forEach(k => { items[k] = manifest[k]; });
  const text = `/* ---------------------------------------------------------------------
   自动生成，请勿手改 —— node tools/build-images.js
   图位 key → 压缩版图片（images/dist/）。有图的图位页面显示图片，其余显示占位框。
   原图在 images/official/（官方公开素材，© SQUARE ENIX）、images/own/（自己截的图）
   或 images/external/（攻略站截图：随站点公开上线、署名 + 侵删，逐张来源见 docs/image-credits.md）；
   对应关系见 tools/images.config.js、tools/images.external.json 与 docs/image-slots.md
   --------------------------------------------------------------------- */
(function () {
  'use strict';
  var F = window.FFRS_DATA = window.FFRS_DATA || {};
  F.images = ${js(items, 1)};
  F.imageSources = ${js(cfg.sources || {}, 1)};
})();
`;
  writeIfChanged(MANIFEST, text);
}

main().catch(e => { console.error('✗ ' + (e && e.stack || e)); process.exit(1); });
