#!/usr/bin/env node
/* =====================================================================
   tools/check-data.js —— 数据自检入口（零依赖，只需要 Node ≥ 18）
   ---------------------------------------------------------------------
   本站的数据自检在两个生成脚本里：
     tools/build-data.js   research/ 的表格 → assets/data/gen/*（首领 / 幻兽 / 石板 / 魔石 / 目标 / 幻兵 / 支线 / 奖杯 …），
                           自带条数、小计、步数与交叉核对校验
     tools/build-db.js     data/raw/indietome/ 的结构化数据 → 怪物图鉴 / 能力索引 / 装备全表 + 道具、商店、搜索索引，
                           自带自检与交叉校验
   这两步是「生成 + 自检」：与磁盘上的 gen 不一致会直接重写，任一项自检不过退出码 1。
   本脚本只是按 README「重跑数据」的顺序把两步串起来，给 package.json 的 check / check:data 一个入口；
   不另写断言（断言都在两个生成脚本里，改口径只改那里）。目前没有「只校验不写文件」的模式。

   用法：node tools/check-data.js        两步都过 → 退出码 0；否则 1（各自的输出原样透传）
   超时：每步 120 秒，超时即判失败并停止等待。
   ===================================================================== */
'use strict';

const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const STEP_TIMEOUT_MS = 120000;
const STEPS = ['build-data.js', 'build-db.js'];

let failed = 0;
for (const step of STEPS) {
  const t0 = Date.now();
  console.log('\n== ' + step + ' ==');
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'tools', step)], { cwd: ROOT, stdio: 'inherit', timeout: STEP_TIMEOUT_MS });
    console.log('✓ ' + step + '（' + ((Date.now() - t0) / 1000).toFixed(1) + ' s）');
  } catch (e) {
    failed++;
    const timedOut = e.killed || e.signal === 'SIGTERM';
    console.error('✗ ' + step + '：' + (timedOut ? '超过 ' + (STEP_TIMEOUT_MS / 1000) + ' 秒未结束，已终止' : '退出码 ' + (e.status == null ? '未知' : e.status)));
  }
}
console.log(failed
  ? '\n✗ 数据自检未通过：' + failed + ' / ' + STEPS.length + ' 步失败'
  : '\n✓ 数据自检通过：' + STEPS.length + ' 步（build-data → build-db）');
process.exitCode = failed ? 1 : 0;
