# 《最终幻想：共鸣》攻略站（个人用）

主人自用的《最终幻想：共鸣 / FINAL FANTASY RESONANCE》个人攻略资料站：查流程、查首领弱点、配队、勾收集进度。
**纯静态、无构建、无依赖**——双击 `index.html` 就能用，`file://` 下全功能可用；桌面为主，手机也能看。

资料由「游戏助手」收集整理（`research/`），页面设计稿由「美化助手」产出（`design/`），官方图片素材与说明在 `images/official/`，正式站点由 worker 实现。`research/`、`design/`、`images/official/` 都是只读目录，站点不引用它们。

## 打开方式

- **直接打开**：双击仓库根目录的 `index.html`。所有页面都是普通 HTML，CSS / JS / 数据 / 图片全是相对路径，不需要服务器。
- 本地服务器（可选）：在仓库根目录执行 `python3 -m http.server 8080`，访问 `http://localhost:8080/`。
- 联网时会加载 Google Fonts（Noto Serif SC / Noto Sans SC / Silkscreen）；断网自动降级到系统字体，版面不塌。
- 收集进度、主题、侧栏折叠、首页「当前章节」都存在浏览器 localStorage，换浏览器或清缓存会丢。

## 页面（17 个，都在仓库根目录）

| 页面 | 内容 | 数据状态 |
| --- | --- | --- |
| `index.html` | Hero（官方主视觉与标志）、数字速览、四个场景入口、八章卡片、「当前章节」卡（可切换）、收集进度卡、游戏概览 | 完整 |
| `chapter-1.html` … `chapter-8.html` | 八章同一套结构：本章首领弱点表、目标时间线（游戏原文，8 章共 161 步）、首领卡、本章收集（石板 / 魔石 / 相关幻兵幻兽角色）；第 1 章另有收集触发点与剧情折叠 | 目标与弱点表完整；多数步骤的地点与备注、首领 HP 与掉落待补 |
| `battle.html` | 六步战斗循环图解、破防预估读法、伤害与破防倍率、职能六宫格、官方界面截图、机制笔记、敌人特性表、状态速查、技巧与失误 | 完整 |
| `visions.html` | 幻兵图鉴 26 具：卡片 / 表格双视图，搜索 + 职能 / 获取方式 / 章节筛选，系统要点 | 24 具的共鸣技与全部觉醒数量待采 |
| `espers.html` | 幻兽 9 只：属性、地点、获得方法、战斗数值、代表招式；规则与奖杯；试炼战斗数据 | 完整 |
| `characters.html` | 角色 8 名：半身立绘、职能、武器 / 属性、加入、极限技、推荐幻兵；对比表；页头官方立绘。魔人菲娜与她的立绘默认折叠 | 部分角色的武器、极限技、日文名待采 |
| `checklist.html` | 石板碎片 99（按「章 → 地区 → 地点」分组勾选，带里程碑）、幻兵 26、幻兽 9、魔石来源（逐章）、成就（待补） | 石板按地点计数已入库，单个碎片的位置描述待补 |
| `bosses.html` | 首领弱点总表 126 条：主线 8 章、幻兽试炼、竞技场、终盘 BOSS、十二武具守护者、洞窟之主、原野稀有、支线、瓮；怪物特性 | 弱点 / 耐性 / 破防槽 / 危险行动完整；HP 与掉落多数待采 |
| `equipment.html` | 装备与道具、素材、能力三张表（游戏内菜单名「装备 & 能力」） | 只有资料里出现过的示例行，数值表与 561 项能力索引待采 |
| `library.html` | 游戏基本信息、转载规则、图片来源、资料来源（简中 / 英文 / 日文）、术语四语对照、章节标题对照、更新记录、待采集清单 | 术语表的繁中列全部待核 |

缺失的数据一律显示为「待采集 / 待补 / 待核」的弱化样式（虚线下划线），不编造。完整的缺口清单见站内「资料库 › 待采集清单」。

## 目录结构

```
index.html … library.html     17 个页面（根目录，入口 index.html）
assets/
  styles.css                  全站样式：tokens（深 / 浅两套）+ 组件 + 响应式；文件头有分节目录，16、17 节是正式站新增
  app.js                      共享：主题、侧栏抽屉、全局搜索、可排序表格、标签页、勾选存储、当前章节、图位（有图用图 / 无图占位）
  pages.js                    各页面的渲染（章节 / 首页 / 首领表 / 幻兽 / 角色 / 装备 / 清单 / 资料库 / 搜索索引）
  data/
    core.js                   手写：八属性、倍率、职能、八章主线、敌人特性、石板里程碑
    steps-meta.js             手写：161 步目标时间线的地点 / 备注 / 相关卡片（按「章|目标原文」查）
    meta.js                   手写：首领补充（别名、地点、打法、HP、击倒报酬、固定锚点）、幻兽补充、瓮、分类
    visions.js characters.js items.js site.js
                              手写：幻兵 26 / 角色 8 / 装备与能力示例 / 导航、页面清单、来源总目录、术语、更新记录、待采集、图位规格 slotSpecs
    gen/                      自动生成（不要手改）：bosses、espers、slate、magicite、steps（161 步目标）、images（图片清单）等
images/
  official/                   官方公开素材（只读；清单与来源页见 SOURCES.md）
  own/                        主人自己截的图放这里，文件名 = 图位 key；说明见 images/own/README.md
  dist/                       按图位尺寸压缩过的版本（自动生成，页面用的是这里）
tools/
  build-data.js               从 research/06、07、08 的 Markdown 表格生成 assets/data/gen/（带条数 / 小计 / 步数校验）
  build-images.js             把 official / own 里的图按图位 key 接进站点：用无头 Chrome 缩放到 images/dist，写 gen/images.js
  images.config.js            官方素材 → 图位 的对应表（含从头像 / 立绘里裁切的区域）
  sync-shell.js               按 site.js 同步各页面的壳（<head>、图标精灵、侧栏、topbar、页脚），页面正文不动
  shell/                      壳的模板（head.html、shell-open.html、shell-close.html）
  lib/chrome.js               启动自己的无头 Chrome（独立配置目录、只按 PID 关自己的进程），自检与缩图共用
  check/run.js                无头 Chrome 自检：横向滚动、控制台报错、图片加载与版权标注、交互测试、截图、导出图位清单
docs/image-slots.md           图位清单（295 处：页面 / 尺寸 / 位置 / 图注 / 现在用的图 / 放图用的文件名），由自检脚本导出
docs/image-slots.json         同一份清单的机器可读版，给 build-images.js 核对 key
research/  design/            只读：资料与设计稿
```

## 更新数据怎么做

站点本身不需要构建；脚本只在你改数据、改壳或加图时用，零依赖，只需要 Node（≥ 22）与本机 Chrome / Chromium（只有自检和缩图需要）。生成的东西都提交进仓库，主人打开站点时什么都不用装。

1. **事实先写进 `research/`**（游戏助手维护）。首领弱点表保持 research/06 的表格格式，幻兽 / 石板 / 魔石保持 research/07 的格式，目标清单保持 research/08 的格式（每章一个编号列表，同一条目标连续多步写成「（连续 N 步）」）。
2. **重跑数据**：`node tools/build-data.js`。它直接读 research 的 Markdown 表格，生成 `assets/data/gen/`，并核对条数、每章石板小计与累计、每章步数与总数 161，还会检查 `meta.js`、`steps-meta.js` 的键是否都对得上表里的行。
3. **手写补充**：`assets/data/meta.js`——首领的别名、出现地点、打法、HP、击倒报酬、固定锚点（slug）；`assets/data/steps-meta.js`——某一步的地点、备注、相关首领 / 幻兵 / 幻兽 / 角色。键必须和 research 里的名字一致，脚本会检查。目标原文里出现本章首领的名字或别名时会自动关联首领卡；石板碎片与魔石的提示按地点名自动带出，不用手写。
4. **其它数据**：章节与职能 `core.js`、幻兵 `visions.js`、角色 `characters.js`、装备与能力示例 `items.js`、导航 / 页面清单 / 来源 / 术语 / 更新记录 / 待采集 / 图位规格 `site.js`。字段缺失就写 `null`，页面自动显示「待采集」。
5. **页面壳**：改了 `site.js` 的 `nav` / `pages` / `sources` 之后运行 `node tools/sync-shell.js`。页面正文（壳标记之外的部分）直接改 HTML 即可，脚本不会碰。
6. **加图**：把图放进 `images/own/`（文件名 = 图位 key，见 `images/own/README.md`），运行 `node tools/build-images.js`。官方图的对应关系在 `tools/images.config.js`。新增了图位的话先运行 `node tools/check/run.js --slots` 重新导出清单。
7. **自检**：`node tools/check/run.js`（可加 `--shots` 截图、`--slots` 导出图位清单、`--light` 浅色主题）。它会用自己的独立配置目录启动一个无头 Chrome，结束时只关自己启动的那个实例。
8. 提交到 `main`。

为什么要这些脚本：首领表有 120 多行、石板有 48 处地点、目标有 161 步，手抄进 JS 容易错，以后每补一批资料都要重抄；17 个页面共用同一套壳；官方截图有 1920×1080，直接放进页面太大。脚本只读 `research/`、`images/official/`，输出提交进仓库，站点运行时不需要 Node。

## 图片是怎么对上图位的

每个图位（占位框或图片）都带一个固定的 key，比如 `step-5-38`、`boss-belmodar`、`chapter-3`、`vision-cloud`，全部 key、尺寸与位置见 `docs/image-slots.md`。`tools/build-images.js` 按 key 找图：`images/own/<key>.…`（自己截的，优先）→ `images/official/<key>.…` → `tools/images.config.js` 里的映射；找到就按图位尺寸生成压缩版到 `images/dist/`，写进 `assets/data/gen/images.js`。页面渲染图位时查这份清单：有图显示图片，没有就显示占位框。官方图每张都标「© SQUARE ENIX」，来源页列在资料库的「图片来源」里。

## 自检覆盖了什么

`node tools/check/run.js` 在 `file://` 下逐页打开 17 个页面，在 1280 与 390 两种宽度检查：无横向滚动（并列出溢出元素）、无控制台报错 / 未捕获异常 / 文件加载失败、图片全部加载成功、官方图都有 © 标注、图位声明的尺寸与规格表一致、关键渲染数量（章节卡、首领卡、时间线步数、表格行、幻兽卡、勾选格…）。另有交互测试：手机抽屉开关、全局搜索（中英日别名）、搜索索引里每一条的锚点是否都存在、主题切换、收集清单勾选写入本机与重置、幻兵筛选与视图切换、「设为当前章节」联动、首领表筛选、剧透名与剧透立绘的折叠。

## 约定

- 专有名词用游戏简体中文版名称（破防、共鸣、幻兵、幻兽、光之祠堂……），卡片下方小字附英文 / 日文别名，见 `research/00`。「全面破防」「治疗者」「装备 & 能力」「某某的招式」已由官方简中界面截图确认。
- 内容只取自 `research/`，文字自写；`ffresonance.wiki` 等声明禁止转载的站点只做事实参考。
- 图片：官方图只用 Square Enix 公开宣传素材（Steam 商店页、SE 官网），每张标注 © SQUARE ENIX 与来源页，仅供个人使用；自己截的图放 `images/own/`。原图不动，页面用压缩版。
- 魔人菲娜是剧透角色：角色页的卡片与立绘默认折叠，首领表、首领卡与目标原文里的名字默认模糊，悬停或点击显示。
- localStorage 键：主题、侧栏折叠、收集勾选（设计稿沿用的三个键名）与 `ffrs.currentChapter`（首页「当前章节」）。

## 已验证 / 未验证

已验证（无头 Chrome 159，Windows，`file://`）：17 页 × 1280 / 390 无横向滚动、无控制台报错，图片全部加载，交互测试全部通过；浅色主题抽查。
未验证：真机 iOS Safari / Firefox 的实际表现；Windows Chrome 通过 `\\wsl.localhost` 路径打开，其它系统的 `file://` 行为应一致但没有逐一试过。
