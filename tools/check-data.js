#!/usr/bin/env node
/* =====================================================================
   tools/check-data.js —— 数据只读自检入口（零依赖，只需要 Node ≥ 22）
   ---------------------------------------------------------------------
   本站的数据自检在两个生成脚本里：
     tools/build-data.js   research/ 的表格 → assets/data/gen/*（首领 / 幻兽 / 石板 / 魔石 / 目标 / 幻兵 / 支线 / 奖杯 …），
                           自带条数、小计、步数与交叉核对校验
     tools/build-db.js     data/raw/indietome/ 的结构化数据 → 怪物图鉴 / 能力索引 / 装备全表 + 道具、商店、搜索索引，
                           自带自检与交叉校验
   本脚本按 docs/development.md「更新数据怎么做」第 2 步的顺序，用 --check 调这两步：不写任何文件，只把要生成的内容与磁盘上的
   assets/data/gen/* 比对；自检不过或生成结果与磁盘不一致 → 退出码 1（不一致的文件由两个脚本列出）。
   不另写断言（断言都在两个生成脚本里，改口径只改那里）。要重新生成请直接跑 node tools/build-data.js / build-db.js（或 npm run build:data）。

   用法：node tools/check-data.js        两步都过且与磁盘一致 → 退出码 0；否则 1（各自的输出原样透传）
   超时：每步 120 秒，超时即判失败并停止等待。
   ===================================================================== */
'use strict';

const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const STEP_TIMEOUT_MS = 120000;
const STEPS = [
  { file: 'build-data.js', args: ['--check'] },
  { file: 'build-db.js', args: ['--check'] }
];

let failed = 0;
for (const step of STEPS) {
  const t0 = Date.now();
  console.log('\n== ' + step.file + ' ' + step.args.join(' ') + ' ==');
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'tools', step.file)].concat(step.args), { cwd: ROOT, stdio: 'inherit', timeout: STEP_TIMEOUT_MS });
    console.log('✓ ' + step.file + '（' + ((Date.now() - t0) / 1000).toFixed(1) + ' s）');
  } catch (e) {
    failed++;
    const timedOut = e.killed || e.signal === 'SIGTERM';
    console.error('✗ ' + step.file + '：' + (timedOut ? '超过 ' + (STEP_TIMEOUT_MS / 1000) + ' 秒未结束，已终止' : '退出码 ' + (e.status == null ? '未知' : e.status)));
  }
}
console.log(failed
  ? '\n✗ 数据自检未通过：' + failed + ' / ' + STEPS.length + ' 步失败（只读校验，未写入文件）'
  : '\n✓ 数据自检通过：' + STEPS.length + ' 步（build-data --check → build-db --check；只读校验，未写入文件）');
process.exitCode = failed ? 1 : 0;
