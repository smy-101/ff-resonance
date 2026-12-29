#!/usr/bin/env node
/* =====================================================================
   tools/sync-shell.js —— 兼容入口（等价于 node tools/build-pages.js，参数透传）
   ---------------------------------------------------------------------
   第十七轮起 FFRS 也是「正文片段 + 生成根页面」模式：根目录的 *.html 是产物，
   正文在 tools/shell/pages/<file>.html，由 tools/build-pages.js 统一生成。
   这个文件只为旧命令 / 旧笔记保留；新脚本与文档请直接用 build-pages.js。
   ===================================================================== */
'use strict';
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('node tools/build-pages.js            生成根目录 27 个页面 + 404.html（只写有变化的）\nnode tools/build-pages.js --check    只校验磁盘与生成结果一致\nnode tools/build-pages.js --only=a,b 只处理列出的页面\n（sync-shell.js 是兼容入口，参数原样透传给 build-pages.js）');
  process.exit(0);
}
console.log('（sync-shell.js 已由 build-pages.js 取代，本次按原参数执行）');
require('./build-pages.js');
