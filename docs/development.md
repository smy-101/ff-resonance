# 开发与维护说明（ff-resonance）

> 这份文档面向维护者：目录结构、页面生成机制、数据管线、常用命令、自检、发布、本地环境。面向访客的介绍在根目录 [`README.md`](../README.md)。
> 本目录（`ff-resonance/`）是完全自包含的游戏站点：页面、assets、data、images、tools、research、docs、design、`README.md`、`package.json`、`.gitignore` 都在这里面，用自己的 `index.html` 打开，不引用上级目录的任何文件。下面所有路径与命令都相对 `ff-resonance/`，命令请先 `cd ff-resonance` 再运行。

站点是**纯静态、零 npm 依赖**的：不引入框架 / 打包器 / `node_modules`，全部相对路径，不用 fetch / ES module，双击 `index.html` 就能用（`file://` 下全功能）；桌面为主，手机也能看。**页面与数据由 Node 脚本生成**：根目录 27 个 `*.html` 是产物（不要手改），正文源在 `tools/shell/pages/<file>.html`；生成的产物都已提交，打开站点不需要先跑任何构建。

资料由「游戏助手」收集整理（`research/`），页面设计稿由「美化助手」产出（`design/`），官方图片素材与说明在 `images/official/`，正式站点由 worker 实现。`research/`、`design/`、`images/official/` 都是只读目录，站点不引用它们。

## 本地环境要求

- **Node ≥ 22**：三站统一口径（`package.json` 的 `engines` 与各脚本头注释一致）。本地实际在 Node 26 / v26.13.1 上验证；GitHub Actions 每次推送在 Node 22 上跑同一套检查（见「发布」）。
- **Chrome / Chromium**：只有自检、缩图和 README 截图需要。脚本用 `tools/lib/chrome.js` 启动自己的无头 Chrome（独立的临时配置目录、只按 PID 关自己的进程，Windows 上走 `\\wsl.localhost` 路径），不会碰主人正在用的浏览器。
- **不需要 `npm install`**：`package.json` 只有 scripts 与 engines，没有任何依赖；`.gitignore` 忽略 `node_modules/` 与 `package-lock.json`（防止日后有人误装）。
- 可选：本地服务器（`python3 -m http.server 8080`），访问 `http://localhost:8080/`。页面全是相对路径，不建服务器也行。

## 目录结构

```
index.html … library.html     27 个页面 + 404.html（ff-resonance/ 目录内，入口 index.html；★ 全部是 tools/build-pages.js 的产物，不要手改）
assets/
  styles.css                  全站样式：tokens（深 / 浅两套）+ 组件 + 响应式；文件头有分节目录，16–21 节是正式站新增
  app.js                      共享：主题、侧栏抽屉（分组折叠状态首帧生效，见下）、全局搜索、可排序表格、标签页、勾选存储、当前章节、图位（有图用图 / 无图占位）、难度切换
  pages.js                    各页面的渲染（章节 / 首页 / 首领表 / 幻兵 / 幻兽 / 角色 / 装备 / 支线 / 清单 / 资料库 / 通关 / 谜题 / 竞技场 / 偷窃 / 刷资源 / 能力值与状态异常 / 怪物图鉴 / 能力索引 / 装备全表 / 数据口径 / 搜索索引）
  data/
    core.js                   手写：八属性、倍率、职能顺序与配色、八章主线、敌人特性、石板里程碑、魔石规则
    steps-meta.js             手写：161 步目标时间线的地点 / 备注 / 相关卡片（按「章|目标原文」查）
    meta.js                   手写：首领补充（别名、地点、打法、HP、击倒报酬、固定锚点）、幻兽补充、瓮、分类
    visions.js                手写：幻兵的 slug / 头像记号 / 英文日文名 / 前置与备注
    characters.js             手写：角色的 slug / 加入 / 身份 / 性格 / CV / 角色支线编号 / 备注
    items.js                  手写：素材、少量其他道具、能力表里的其他条目
    site.js                   手写：导航、页面清单、来源总目录、术语、更新记录、待采集、图位规格 slotSpecs、搜索词条
    gen/                      自动生成（不要手改）：bosses、boss-groups、espers、slate、magicite、steps、visions09、roles09、choices17、mr18、tips19、caves20、chests07、tw00、db-enemies / db-abilities / db-gear / db-report / db-shops（大数据库与商店，按页加载）、db-index（全站搜索索引，每页加载）、
                              heroes09、limits、gear10、quests11、trophies12、images、urns、chests25（宝箱 51 处 / 219 个，research/25）
images/
  official/                   官方公开素材（只读；清单与来源页见 SOURCES.md）
  own/                        主人自己截的图放这里，文件名 = 图位 key；说明见 images/own/README.md
  dist/                       按图位尺寸压缩过的版本（自动生成，页面用的是这里）
tools/
  build-data.js               从 research/00、06–15、17–20、23–26 的 Markdown 表格生成 assets/data/gen/（带条数 / 小计 / 步数 / 交叉核对校验；research/23 提供 99 个石板碎片逐片位置 notes，research/24 提供魔石来源逐条走法 notes 与雷达 13 处隐藏宝藏，research/25 提供 51 处地点 219 个宝箱的内容物 / 走法 / 可错过标记，research/26 提供 9 个地区 94 个世界地图野外道具的内容物 / 数量 / 是否需要飞空艇）；--check 只读校验：不写文件，把生成结果与磁盘比对，不一致列出差异文件并退出码 1
  fetch-images.js             从官方 / 攻略站抓原图到 images/external/ 并更新 tools/images.external.json（规则在 tools/image-match.json；--only=slateshots 抓 99 张石板定位图，--only=chestshots 抓 186 张宝箱定位图，--only=enemyicons,enemyshots 抓怪物图鉴的 332 张敌人图标与 31 张战斗截图，--only=fieldshots 抓 93 张野外道具定位图；每请求 90 秒超时、最多 3 次）
  build-db.js                  从 data/raw/indietome/ 的结构化数据生成三个大数据库（怪物图鉴 / 能力索引 / 装备全表 + 道具）与商店、搜索索引，带自检与交叉校验；要先跑 build-data.js；--check 同 build-data.js（只读比对，不写文件）
  map-chapters.json            地图名 → 章节（可手改）：给地区是「待关联 / 无地区」但还有地点记录的敌人推断章节用；通用地图不指定章节，没把握的不填；口径：竞技场 = 第 4 章开放、十二武具守护者不按类别给章节（写在 _note）
  build-images.js             把 official / own 里的图按图位 key 接进站点：用无头 Chrome 缩放到 images/dist，写 gen/images.js
  images.config.js            官方素材 → 图位 的对应表（含从头像 / 立绘里裁切的区域）
  sync-shell.js               兼容入口（旧命令）：打印一句「已由 build-pages.js 取代」并把参数（含 --check / --only / --help）原样转给 build-pages.js；新脚本与文档直接用 build-pages.js
  build-pages.js              生成根目录 27 个页面 + 404.html：site.js 的 pages（标题 / 面包屑 / 当前导航项 / 页脚来源 / 页面脚本）+ shell 模板 + shell/pages/<file>.html 正文片段 → 根目录 *.html（旧名 sync-shell.js；生成结果里不再有标记注释）。--check 只校验磁盘与生成一致；--only=a,b 只处理几页
  publish-prepare.js          发布准备：把运行时需要的文件（*.html、assets/**、images/dist/**、images/own/**、被引用的 images/external/game8/ 原图、.nojekyll）复制到 _site/（先清空再复制；--check 只校验；--base 站点根路径，给 404 的跳转脚本用）
  readme-shots.js             README 用的 4 张页面截图（对线上地址或 --root <目录> 用无头 Chrome 截，1280×800，webp，写到 docs/screenshots/）；见下面「README 截图」
  shell/                      壳的模板（head.html、shell-open.html、shell-close.html）。注意三处首帧前生效的东西别删：① head.html 在 <head> 里同步读 localStorage（主题；侧栏分组收起 → html[data-nav-collapsed] + .nav-boot 关过渡；难度 → html[data-diff]），并带一段由 build-pages.js 生成的 html[data-nav-collapsed~=key] 折叠 CSS（解析器在侧栏与脚本之间让出一帧时也已是收起的）；② shell-open.html 紧跟侧栏后同步贴 is-collapsed / aria-expanded，<main> 开头是静态输出的难度 UI（顶栏 #diff / 页面顶部 #diff-bar + 同步 #diff 选中与提示条的脚本）；③ 字体样式表是非阻塞加载（media="print" + onload 切 all + noscript 兜底 + display=swap）——删了或改回阻塞会在慢网把首帧推迟到几秒；难度控件的结构与文案由 tools/build-pages.js 的 diffHtml / diffBarHtml 生成，app.js 的 initDifficulty 只绑事件与同步状态
  shell/pages/                28 个正文片段 <file>.html（27 页 + 404）= 该页 <main> 里面的 HTML（手写；正文全由 pages.js 渲染的页就是一份空骨架）。改正文改这里，不要改根目录产物
  check-data.js               数据只读自检入口：按顺序以 --check 跑 build-data.js → build-db.js（不写文件；自检不过或生成结果与磁盘不一致退出码 1）；给 npm run check / check:data 用
  lib/chrome.js               启动自己的无头 Chrome（独立配置目录、只按 PID 关自己的进程），自检、缩图与 README 截图共用；清理：close() 时 Browser.close → 按 TAG 结束残留进程 → 删临时配置目录，进程退出（exit）与 SIGINT / SIGTERM / SIGHUP（timeout、Ctrl+C）都走同一套；被 SIGKILL 这类拦不住的方式留下的（命令行里 --user-data-dir 带 ffrs-<前缀>-<属主进程号>、属主进程已不在）由下一次 launch() 开头按 PID 清掉，属主还活着的（正在跑的另一个自检 / 建图）不碰
  check/run.js                无头 Chrome 自检：横向滚动、控制台报错、失败的网络请求、图片加载与版权标注、页面源检查（每页有片段、产物无旧标记注释）、交互测试、截图、导出图位清单；--root <dir> 对发布目录以 file:// 跑、--url <前缀> 对线上地址跑、--perf=off 关性能阈值
.github/workflows/pages.yml  发布：推送到 main 时整理 _site/ → 自检 → 部署到 GitHub Pages（见「发布」）
_site/                       发布产物（git 忽略）：node tools/publish-prepare.js 生成，GitHub Actions 每次重新生成
package.json                  只有 scripts 与 engines（node >= 22），没有 dependencies —— 零 npm 依赖；不用 npm install，命令对照见「常用命令」
README.md                     面向访客的介绍（站点地址、页面一览、怎么用、资料来源与声明）；代码 / 构建 / 发布的内容都在本文档
docs/development.md           本文档
docs/image-slots.md           图位清单（页面 / 尺寸 / 位置 / 图注 / 现在用的图 / 放图用的文件名；当前 1310 处 / 976 个 key，其中 939 个有图），由自检脚本导出
docs/image-slots.json         同一份清单的机器可读版，给 build-images.js 核对 key
docs/image-credits.md         逐张图的来源站 / 来源页与使用口径（由自检脚本 --slots 导出）
docs/screenshots/             README 用的 4 张页面截图（webp），tools/readme-shots.js 生成；只在 README 里引用，不进发布产物
research/  design/            只读：资料与设计稿
```

`data/raw/indietome/`（IndieTome 资料库公开加载的结构化数据，只读；说明见同目录 SOURCES.md 与 research/16）与 `data/derived/`（在原始数据之上整理的派生数据：ability-desc-zh / ja——玩家可用能力的中文说明与日文原文，game8.jp；bestiary-fill.json）也是数据源，见「更新数据怎么做」。

## 页面清单（27 个 + 404.html，含数据状态）

下表是 27 个内容页（开发视角，带文件名与数据状态）；另有 `404.html`（GitHub Pages 的 404 页，不进导航 / 搜索，见「发布」）。面向访客的页面一览在 `README.md`。

| 页面 | 内容 | 数据状态 |
| --- | --- | --- |
| `index.html` | Hero（官方主视觉与标志）、数字速览、四个场景入口、八章卡片、「当前章节」卡（可切换）、收集进度卡（174 项 + 支线）、游戏概览 | 完整 |
| `chapter-1.html` … `chapter-8.html` | 八章同一套结构：本章首领弱点表、目标时间线（游戏原文，8 章共 161 步）、首领卡（带「会施加的异常」标签）、本章收集（宝箱卡：本章每个宝箱的内容物、走法、定位图与两种标记（可错过红实线、一次性区域金实线；「走法待补」灰虚线的类名保留，2026-12-31 起 219 个都有走法），和石板卡一样通栏单列，没截图的地点只在地点下写一句「没有定位截图」，忘却之宫那样超过 12 个的地点折起来（摘要带地点说明）；第 1–7 章另有「野外道具」卡（research/26：本章地区的世界地图闪光拾取点，单独计、不进 174 / 189；默认折起来，展开是按地区的逐行内容物 + 定位缩略图，「需要飞空艇」金色标记、编号格子也是金色；第 8 章没有）；石板碎片卡；有谜题的章在收集区上方带「本章谜题」提醒卡）；第 1 章另有收集触发点与剧情折叠 | 目标与弱点表完整；多数步骤的地点与备注、首领 HP 与掉落待补 |
| `battle.html` | 六步战斗循环图解、破防预估读法、伤害与破防倍率、职能六宫格（游戏内定义 + 媒体译法 + 英雄 / 幻兵分布 + 职能推荐）、官方界面截图、机制笔记、敌人特性表、**状态异常速查表（10 种：效果 / 治疗道具 / 预防装备与被动 / 谁会施加——首领名可点）**、**能力值（7 项能力值与 5 项战斗数值、8 位英雄 Lv1 → Lv99 全表、物理型 / 魔法型）**、技巧与失误 | 完整 |
| `visions.html` | 幻兵图鉴：六职能定义 / 分布 / 推荐、初始属性分布、26 具完整表（原作、职能、初始属性、共鸣与效果、获取、觉醒 1–3、**精通等级 MR1–9 表**（MRP 门槛 + 能力 / AP / 能力值加成，含 MR9 大师能力）、大师能力 AP；卡片 / 表格双视图，可按职能 / 初始属性 / 获取方式 / 章节筛选，按职能 / 属性 / AP / MR1–9 所需 MRP 排序）、觉醒全表、MR 与 AP 要点、每位英雄推荐幻兵、觉醒推荐 | 完整；初始属性分布与总表逐项一致（2026-12-20 核对），卡片上的「共鸣属性」单独标出 |
| `espers.html` | 幻兽 9 只：属性、地点、获得方法、战斗数值、代表招式；规则与奖杯；试炼战斗数据 | 完整 |
| `characters.html` | 角色 8 名：半身立绘、职能、武器 · 攻击类型、自身属性、极限技 Lv1 / Lv2（属性、习得、破防值、效果）、推荐幻兵（破防值）、最强武器、角色支线、**永久加成合计**（按对话选项页的勾选算）；对比表；极限技槽规则；页头官方立绘。魔人菲娜与她的立绘默认折叠 | 完整；日文名多数待补 |
| `checklist.html` | **宝箱 219（research/25：按章 → 地区 → 地点逐个勾选，每行内容物 + 走法 + 定位图，可错过 / 一次性区域 两种标记颜色与线型各不相同，走法待补已全部补齐；单独计进度，不进 174 / 189）、野外道具 94（research/26：按「章 → 地区」逐个勾选，每行内容物 + 定位图 + 「需要飞空艇」金色标记，单独计进度；页签条 `tabs--wrap`：≥ 640 一律四列格子两排（8 个页签 4 + 4，1280 与 1440 都是约 104px），≤ 640 两列四排，排数不随网页字体加载变化；带 `#tab-xxx` 直达时面板的落点 ≥ 640 为 176、手机 272（`scroll-margin-top`，与 app.js 的 JS 校正一致；装备页一排页签的 .tpanel 用通用值 121））**、石板碎片 99（按「章 → 地区 → 地点」分组勾选，带里程碑；每个地点下方按编号逐片列出位置说明（research/23，触屏可直接读） + 每片 1 张 game8.jp 定位图缩略图（懒加载，点开 `<dialog>` 放大并显示原图；支持 ＋/－/还原按钮、滚轮、双击 1×↔2×、双指捏合、放大后拖动平移、键盘 +/−/0、Esc 关闭重置，图注写明日文界面与来源；320 宽时工具栏两排，关闭按钮留在第一排最右）；魔石来源逐条走法（research/24；页头的三类计数按逐章表枚举——碎片 27 · 魔石 31 · 结晶 26，不含采集点行，research/07 §三 记了与 wiki 总述 27 / 30 / 29、game8 各 26 的差异）；忘却之宫 25 个宝箱表随进度高亮已开 / 下一个）、幻兵 26、幻兽 9、**洞窟之主 15**（勾选对应奖杯 魔石猎人 / 以弱制强 / 屠猎者，成就页签旁显示进度）、成就 40（章节奖杯折叠）、魔石来源（逐章）；总进度 189 项；支线 33 单独计并链接到支线页 | 完整；单个石板碎片的位置描述待补 |
| `bosses.html` | 首领弱点表 126 条（导航名「首领弱点表」）：主线 8 章、幻兽试炼、竞技场、终盘 BOSS、十二武具守护者、洞窟之主、原野稀有、支线、瓮；怪物特性；每行附「会施加的异常」；**首领卡「打法要点」**（research/19 的 51 篇 / 60 个首领，章节页同样显示）、顶部难度倍率说明、**「洞窟之主 15 个」分组**（洞窟、章节、数值、魔石、要点）、要点全文 55 条；**全站难度切换**（轻松 / 普通 / 专家，顶栏默认普通、记在本机）会换算 HP / 破防槽 / 速度并标「换算值」 | 弱点 / 耐性 / 破防槽 / 危险行动完整；竞技场 10 场、终盘 BOSS 的 HP 已入库；全部敌人的配置 HP / 掉落 / 偷窃见怪物图鉴，与弱点表按名字对照（120 条全部对上，相性没有完全对不上的） |
| `equipment.html` | 武器与防具（各英雄最强武器与防具、艾琳打造的 8 把武器、坚钢石 8 处、十二武具 12 件与三形态——每件带「古老武具在哪」、其他道具）、饰品（78 件，10 类用途，可搜索 / 筛选）、极限技全表、素材、能力（54 条：极限技 16 + 共鸣 26 + 幻兽招式 9 + 其他 3）、**全部装备 456 件**（以 IndieTome 05.items.json 为基础：454 件 + 站内独有 2 件；部位 / 类型、物攻 / 魔攻 / 物防 / 魔防 / 速度 / HP / MP / 神圣力、买价 / 卖价、附带能力、获得途径（出售商店 / 掉落 / 地图获取）、效果 / 获得地点、来源；可按部位 / 类型 / 来源筛选，任一数值列排序，中 / 日 / 英名搜索）、**道具页签**（消耗品 51 / 贵重品 37 / 武具 19） | 完整；351 件有配置值、147 件有买卖价、294 件有英文名，1 件类型待核 |
| `quests.html` | 支线任务全 33 个：按章节分组，可按章节 / 关键词筛选与「只看未完成」，可勾选完成（与收集清单共用本机存储，单独计）；要点 | 完整 |
| `endgame.html` | 通关与奖杯：40 个奖杯（章节 8 折叠 / 剧情 3 / 其它 29）的条件与参考页、白金路线要点、可错过要素（没有）、三次无法回头、6 个需特殊回去方法的地点、掉落补救、通关后内容；**通关数据（没有 New Game+）、终盘 BOSS 8 场（等级 / HP / 地点）、十二武具的古老武具在哪（12 处；说明里带十二武具之间的入口与前置——迪尔纳特西北小岛、拿到飞空艇后、各试炼要持有对应古老武具、Lv75 试炼的等级条件；12 位守护者 ↔ 古老武具 ↔ 两档报酬的对照表留在 research/15 §三）、洞窟之主 15 个概述、最后三个石板碎片宝箱、5 艘商船、密西迪亚雷达 13 处隐藏宝藏（`#radar`；节前一句说明「隐藏宝藏」指这 13 件，藏在隐藏通路 / 谜题后面的宝箱都在宝箱清单里）** | 完整 |
| `puzzles.html` | 迷宫谜题与祠堂：9 个谜题（7 座迷宫 + 卡邦库尔 / 泰坦两只幻兽的谜语）的地点 / 解法 / 报酬总表，每个可展开看步骤；水晶塔隐形道路 8 步可勾选清单（独立保存在本机）与 4 条死路；至圣殿 6 块石碑的谜语与打法；光之祠堂问答说明（没有错误答案） | 完整；分步截图待补 |
| `arena.html` | 竞技场：4 个位阶卡（推荐等级 / 每次获胜 / 奖杯）、20 场战斗表（推荐等级 / 初次通关报酬 / 敌人，敌人与报酬能跳到首领卡 / 谜题 / 魔石）、道具交换处 14 件可勾选购物清单（按通关证书分组，独立保存在本机）、装备柜台与魔石账、要点、超上级报酬效果 | 完整 |
| `steal.html` | 偷窃：吉坦的偷窃 / 抢夺 / 辨别 / 珍宝猎人与盗贼护臂、偷魔石、只能偷到的装备 40 件（41 行来源：饰品 9 / 武器 21 行 / 防具 11，符文射手两处来源；按饰品 / 武器 / 防具分组，可搜索与筛选，带对象与地点）、值得偷的消耗品、BOSS 偷窃 14 条（首领名可点）、梵的偷金币 | 完整 |
| `farming.html` | 刷资源：三条规则（结算奖励 ×1.2 / ×1.3 / ×1.3，专家难度 MRP ×1.5）、各章最佳地点表、三族打法 / 高出现率 / 加速 / 第 1 章购物清单、MR1–9 的 MRP 与 AP | 完整 |
| `monsters.html` | 怪物图鉴：**配图（第二十四轮上，第二十五轮审查修正）——413 种里 378 种有图、35 种标「图待补」（12px 虚线小标，与名字第一行同高，不是按钮、不进 Tab）。列表每行名称前 40px 小图（图标 contain、截图 cover 成小方图，圆角用站内的 --r）；详情里图在标题行最左、名字在它右边，署名 / 「图待补」说明是名字块的第三行：`enemy-icon-<k>` 游戏内敌人图标 128×128 透明底原尺寸（332 种；源图只有 128，不进弹层）、`enemy-shot-<k>` 战斗截图 16:9 缩略图点开走定位图弹层、无障碍名称说「战斗截图」（31 张）、没有图标的 boss 复用 `boss-<id>` 首领头图（16 种）；手机上截图整宽在名字上方，128px 图标放得下时仍与名字并排（390）、放不下整块换行（320）；同一只怪的变体 / 形态共用一张。实现注意：`.m-ico` 带 `.ph` / `.ph--img` 是为了走站内「图位有图」口径（`.ph--img img` 全部加载、署名齐全），但 `.ph--img img` 是 absolute 定位、靠 `.ph` 基类的 relative 约束——必须带 `.ph` 并自己给 position: relative，否则小图会贴到 sticky 的名称格左上角（第二十四轮的 bug，第二十五轮修）；40px 小图不要占位框的描边 / 角标 / 底色 / 阴影**；596 条敌人记录按名称合并为 413 种，同名变体按等级 / 地区 / 形态展开；列表列等级、HP、破防槽、种族、地区→章节、弱点、首领 / 普通；筛选地区（含待关联）、种族、弱点 8 属性、首领 / 普通、技能名，中 / 英 / 日名与道具名搜索；详情有 8 格属性相性、17 项状态耐性、特性原文、经验 / 金币、精通点数 MRP、掉落与偷窃（配置原值率）、出现地点与类型、技能列表（链到能力索引）；掉落 / 偷窃反查；与首领弱点表并排，差异标「两源不一致」；并入 bestiary-fill 图鉴补录（出现地点 / 无掉落偷窃 / MRP，标「图鉴补录 / 攻略补录」）；顶栏难度切换换算 HP / 破防槽 / 速度并标「换算值」 | 数值为普通难度配置值（切换难度后显示换算值）；无地点 54 种 → 6 种（剩余 6 种图鉴无同名条目保持待补）、无掉落 54 种 → 0（图鉴写明没有可掉落 / 可偷窃的道具）；205 条记录（96 种）地区待关联且没有地点记录，其中 68 种按同名记录 / 首领弱点表 / 竞技场名单推出章节（标「按…推断」），28 种仍待关联；种族为暂定译名 |
| `abilities.html` | 能力索引：1,652 条技能 / 被动 / 指令 / 大师记录，玩家可用 689 条（主动 351 / 被动 217 / 指令 78 / 大师 27 / 极限技 16；research/16 窄口径 557，wiki 记 561），列种类、属性、物理 / 魔法、目标、MP、AP、破防值、倍率、段数、暴击、命中、习得幻兵（可点）、说明；筛选种类 / 属性 / 幻兵、只看说明待补，中 / 日 / 英名搜索；敌方技能 613 / 道具效果 65 / 未归类 283 放在默认折叠的视图；说明优先级 站内已有 > data/derived > 规则 > 按参数 > 待补 | 说明：站内已有 68、data/derived 自译 284（日文原文来自 game8.jp，可展开）、规则生成 24、按参数 312、待补 1（医者本心） |
| `library.html` | 游戏基本信息、转载规则、图片来源、资料来源（简中 / 英文 / 日文）、**IndieTome 数据：来源与口径、难度倍率（轻松 / 普通 / 专家）与逐难度校验、图鉴补录（bestiary-fill）结果、各库的自检与交叉校验结果（待核清单）**、**繁中实体名（角色 / 幻兵 / 幻兽）**、术语四语对照（繁中列填入官方已确认的 7 项）、章节标题对照、更新记录、待采集清单 | 术语表的繁中列全部待核 |
| `choices.html` | 对话选项与永久能力值加成：8 处剧情三选一（选项原文 + 加成，每处可勾选「已选哪项」）、3 处剧透选项（折叠）、8 条角色支线奖励（可勾选已做）、8 位角色永久加成合计表；勾选存本机（键 `ffrs-choices`），角色页同步显示 | 完整 |
| `shops.html` | 商店 105 个：按章节 → 城镇列出每家店的库存（道具名、售价、限购、条件），商店用城镇 + 配置行区分；「哪里能买 X」按库存倒排（中 / 日 / 英名）；道具名链到装备 / 道具页签，「反查」到掉落 / 偷窃反查 | 完整；8 行库存无售价照原样显示 |

缺失的数据一律显示为「待采集 / 待补 / 待核」的弱化样式（虚线下划线），不编造。完整的缺口清单见站内「资料库 › 待采集清单」。

## 页面是怎么生成的

根目录 27 个 `*.html` 与 `404.html` 都由 `tools/build-pages.js` 生成：`site.js` 的 `pages`（标题 / 面包屑 / 当前导航项 / 页脚来源 / 该页加载的脚本）+ 壳模板（`tools/shell/*.html`）+ `tools/shell/pages/<file>.html` 正文片段（就是该页 `<main>` 里面的 HTML）→ 根目录页面。**不要手改根目录 HTML**（`--check` 会报不一致）。

- 改正文：编辑 `tools/shell/pages/<file>.html`，然后运行 `node tools/build-pages.js`；
- 改壳（标题 / 面包屑 / 当前导航项 / 页脚来源 / 该页加载的脚本）：改 `assets/data/site.js`（`pages` / `nav` / `sources`）或 `tools/shell/*.html`，再运行 `node tools/build-pages.js`；
- 新增页面：在 `site.js` 的 `pages` 里加一条 → 运行 `node tools/build-pages.js`（会新建一个空的正文片段并生成只含壳的页面）→ 编辑 `tools/shell/pages/<file>.html` → 再运行一次；
- 只处理几页：`node tools/build-pages.js --only=index,chapter-1`；
- 校验：`node tools/build-pages.js --check`（与生成结果不一致、缺片段、多余页面 / 多余片段 → 退出码 1）；
- 页面专属的 head 内容目前 28 页（27 页 + 404）都没有（正文片段只放正文）；以后需要时走 `pages[].scripts`（脚本）或在 `build-pages.js` 里加显式字段；
- 美化助手审查的是根目录产物（渲染后的页面）；需要改时改到片段 / 壳模板 / `site.js`，再运行生成；
- 旧命令 `node tools/sync-shell.js` 仍可用（兼容入口，参数原样转给 `build-pages.js`）；新笔记 / 新脚本请直接写 `node tools/build-pages.js`。

壳模板里三处「首帧前生效」的东西（`tools/shell/` 一行的 ①②③）别删：它们保证首帧就是收起 / 展开后的侧栏、正确的难度选中与提示条、不被字体样式表阻塞的首屏。

## 更新数据怎么做

以下命令都在本目录（`ff-resonance/`）内运行（`cd ff-resonance`）。打开站点不需要构建；脚本只在你改数据、改正文 / 改壳、加图或自检时用，零 npm 依赖（`package.json` 只有脚本命令，没有任何包），只需要 Node ≥ 22 与本机 Chrome / Chromium（只有自检和缩图需要）。生成的东西都提交进仓库，主人打开站点时什么都不用装。

1. **事实先写进 `research/`**（游戏助手维护）。保持现有表格格式：
   - `06` 首领弱点表（`| 首领 | 等级 | 弱点 | 其他 | 破防槽 | 危险行动 |`，栏目标题「守护者」也认）
   - `07` 幻兽表 / 石板碎片表（`| 章 | 地区 · 地点（个数） | 小计 | 累计 |`）/ 魔石来源表（`| 章 | 来源 |`，括号里的分号不算分隔符）；魔石来源页头的三类计数按这张表枚举（不含「采集点」行），与 wiki 总述 / game8 各 26 的差异记在 research/07 §三
   - `08` 每章一个编号列表（同一条目标连续多步写成「（连续 N 步）」）
   - `09` 幻兵总表 / 觉醒表 / 职能分布 / 初始属性分布 / 职能推荐 / 英雄推荐幻兵 / AP 表（`- AP90：…｜AP95：…`）
   - `10` 极限技表 / 最强武器与防具表 / 十二武具表 / 艾琳武器表 / 饰品表
   - `11` 支线表 / `12` 奖杯表与通关表
   - `13` 谜题表（`| 谜题 | 地点 / 章节 | 解法 | 报酬 |`）/ 石碑表 / 隐形道路编号列表 / 祠堂问答列表
   - `14` 位阶表 / 20 场战斗表（`| 战斗 | 推荐等级 | 初次通关报酬 | 敌人（等级） |`）/ 道具交换处表 / 偷魔石表 / BOSS 偷窃表 / 各章最佳地点表 / 能力值表；「只能偷到的装备」三行按 `饰品 N：…` / `武器 N 行（去重 M 件）：…` 解析，每件带 sources[]（对象 · 地点；「A · 甲 / B · 乙」是两处来源，「A · 甲 / 乙」是一处来源两个地点）
   - `15` 终盘 BOSS 表 / 古老武具位置表 / 石板宝箱表 / 商船表 / 状态异常表；「谁会施加」那行按首领弱点表里的名字切成 首领 / 招式 / 几率（名字对不上会报错）。古老武具那一节里的 bullet（含十二武具之间的入口与前置条件）进通关页的十二武具说明；节里的 12 位守护者 ↔ 古老武具 ↔ Lv50 / Lv75 报酬对照表 build-data 不读，只留档
   - `26` 世界地图野外道具：地区总表（`| 章 | 地区 | 个数 | 配图 | 需要飞空艇 | 说明 |`）+ 按 `### 第 N 章` 分的逐条表（`| 章 | 地区 | 地区序 | # | 内容物 | 数量 | 条件 | 来源 |`，条件写「—」或「需要飞空艇」）；地区序是该地区在所在章里的顺序，勾选键 `field-<章>-<地区序>-<#>`、图位 `field-shot-<章>-<地区序>-<#>`；总数 94、地区 9、定位图 93、需要飞空艇 12 写死在 build-data 的自检里，改表时一起改
   - `25` 宝箱位置：地点总表（`| 章 | 地区 | 地点 | 宝箱数 | 可错过 | 配图 | 说明 |`）+ 按 `### 第 N 章` 分的逐宝箱表（`| 章 | 地点 | 地点序 | # | 内容物 | 数量 | 位置走法 | 标记 | 来源 |`，标记写「可错过 / 一次性区域」；「走法待补」2026-12-31 起已全部补齐，列里留空）；「位置走法」列进页面，只写玩家话（没查到就写「具体位置待补」），来源写「来源」列与「来源冲突与取舍」；总数 219、地点 51、可错过 7 写死在 build-data 的自检里，改表时一起改
   - `23` 的「位置描述」列、`24` §二的「走法说明」列同理：进页面的列只写玩家话，哪家怎么写记在「核对」列 / 差异小节
   - IndieTome 的结构化数据不放 research：整文件替换 `data/raw/indietome/`（只读目录，字段见 research/16），改同目录 SOURCES.md 里的抓取日期；宝箱的地点与内容物另用 IndieTome 的地图点位数据 `17.rows.json`（没有入库，只在整理 research/25 时核对过）
   - 能力说明的中文 / 日文在 `data/derived/ability-desc-zh.json` / `-ja.json`（passive 按 id、master 模板、commandZh / commandRules / commandDefault、autoRules 正则）；地图名 → 章节在 `tools/map-chapters.json`
2. **重跑数据**：`node tools/build-data.js`，然后 `node tools/build-db.js`（怪物图鉴 / 能力索引 / 装备全表）。只校验不写：`node tools/build-data.js --check`、`node tools/build-db.js --check`（把要生成的内容与磁盘上的 `assets/data/gen/` 比对，不一致时列出差异文件并退出码 1）；`node tools/check-data.js`（或 `npm run check:data`）按顺序用 `--check` 跑这两步（不重写 gen）。build-db 的自检：敌人 596 / 413、resists 取值、drops 四类、locations 类型、每条有名称 / 等级 / HP / 破防槽；技能 kind 计数与玩家可用数；13 的 147 件合并到 12、缺数值与类型覆盖率；首领相性 20 与首领弱点表 / 图鉴的交叉校验（只报告，不阻断，结果同时写进资料库页）。
   - 已知的 research 内部不一致会被打印出来并写进页面标「待核」，不阻断生成。当前没有：初始属性分布表（09 §三）与 26 具总表（09 §二）2026-12-20 已核对一致，机制保留。research/14「只能偷到的装备」按标题里的「N 行（去重 M 件）」核对：解析到的件数必须等于去重数，否则报错；「谁会施加」里的首领名必须与首领弱点表一致，对不上时报错。
3. **手写补充**：`assets/data/meta.js`（首领别名 / 地点 / 打法 / HP / 击倒报酬 / 固定锚点）、`steps-meta.js`（某一步的地点 / 备注 / 相关卡片）、`visions.js`（幻兵 slug / 英文日文名 / 前置备注）、`characters.js`（角色加入 / 身份 / 性格 / 角色支线编号 / 备注）。键必须和 research 里的名字一致，脚本会检查。
4. **其它数据**：`core.js`（章节、职能顺序与配色、敌人特性、魔石规则与采集点、难度倍率 `F.difficulty`、收集清单提示 `slateNotes`）——石板逐片位置、魔石逐条走法、雷达 13 处隐藏宝藏、古老武具走法（含十二武具的入口与前置说明）、野外道具都在 research/（23、24、15、26）由 build-data 生成、`data/derived/bestiary-fill.json`（ffresonance.wiki 怪物图鉴 120 页抽取的补录事实，由 build-db 并入怪物图鉴）、`items.js`（素材、其他道具与能力）、`site.js`（导航、页面清单、来源、术语、更新记录、待采集、搜索词条、图位规格）。字段缺失就写 `null`，页面自动显示「待采集」。
5. **页面（生成产物）与正文片段**：见上面「页面是怎么生成的」；一句话：改正文改片段、改壳改模板或 `site.js`，然后 `node tools/build-pages.js`，**不要手改根目录 HTML**。
6. **加图**：把图放进 `images/own/`（文件名 = 图位 key，见 `images/own/README.md`），运行 `node tools/build-images.js`。官方图的对应关系在 `tools/images.config.js`，攻略站截图在 `tools/images.external.json`（由 `node tools/fetch-images.js` 按 `tools/image-match.json` 生成；99 张石板定位图是 `slateShots` 步骤、186 张宝箱定位图是 `chestShots`、93 张野外道具定位图是 `fieldShots`）。新增了图位的话先运行 `node tools/check/run.js --slots` 重新导出清单。
7. **难度切换**：顶栏「难度」（轻松 / 普通 / 专家，默认普通，localStorage 键 `ffrs-difficulty`）的 HTML 由 `tools/build-pages.js`（`diffHtml` / `diffBarHtml`）静态输出到每页（`#diff` 在顶栏、`#diff-bar` 在 `<main>` 顶部，首帧前由内联脚本按本机存储同步）；`assets/app.js` 的 `initDifficulty` 只取现有节点、绑事件与同步状态（不新建可见元素，否则首帧后会撑开顶栏 / 正文产生 layout-shift）；页面自己用 `A.diffConv` / `A.diffTag` / `A.diffOn` 换算 HP / 破防槽 / 速度并标「换算值」，切换时就地重画，顶部提示条显示我方受伤 / 输出 / MRP 倍率。倍率表在 `assets/data/core.js` 的 `F.difficulty`，`tools/build-db.js` 用同一张表校验 `bestiary-fill.json` 的 diff。
8. **自检**：`node tools/check/run.js`（可加 `--shots` 截图、`--slots` 导出图位清单、`--light` 浅色主题、`--only=a,b` 只查几页）。它会用自己的独立配置目录启动一个无头 Chrome，结束时只关自己启动的那个实例。一条命令全套：`npm run check`（= `check:data` → `check:pages` → `check:site`，见下「常用命令」）。
9. 大数据库的三个文件只在对应页面加载：在 `site.js` 的 `pages[].scripts` 里声明（如 `assets/data/gen/db-enemies.js`），`build-pages.js` 会把它写进该页的 `<head>`（通用数据之后、app.js 之前）；全站搜索用每页都加载的轻量索引 `db-index.js`。
10. 提交到 `main`（推送后 GitHub Actions 会自动发布到 GitHub Pages，见「发布」）。

## 常用命令（package.json · 零 npm 依赖，不需要 npm install）

| 命令 | 做什么 |
| --- | --- |
| `npm run build` | 数据 + 页面：`build:data` → `build:pages` |
| `npm run build:data` | `node tools/build-data.js` → `node tools/build-db.js`（重出 `assets/data/gen/`） |
| `npm run build:pages` | `node tools/build-pages.js`（27 页 + 404.html 全量生成） |
| `npm run build:images` | `node tools/build-images.js`（加图后重出 `images/dist/` 与图位清单） |
| `npm run check` | 全站自检：`check:data` → `check:pages` → `check:site` |
| `npm run check:data` | `node tools/check-data.js`（以 `--check` 只读校验 build-data + build-db：不写文件，不一致退出 1） |
| `npm run check:pages` | `node tools/build-pages.js --check`（只校验，不写文件） |
| `npm run check:site` | `node tools/check/run.js`（无头 Chrome 自检；要传参数如 `-- --light`） |
| `npm run check:ci` | CI 用：`check:data` → `check:pages` → `check/run.js --perf=off`（功能检查照常，关掉按本机定的加载性能阈值） |

发布相关（不在 npm scripts 里，直接跑）：`node tools/publish-prepare.js`（生成 `_site/`；`--check` 只校验）、`node tools/check/run.js --root _site --no-interact`（发布产物自包含）、`node tools/check/run.js --url https://smy-101.github.io/ff-resonance/ --no-interact --perf=off`（发布后核对线上）。README 截图：`node tools/readme-shots.js`（见下面「README 截图」）。

脚本本身不依赖任何包，`.gitignore` 仍忽略 `node_modules/` 与 `package-lock.json`（防止日后有人误装）。

### 为什么要这些脚本

首领表 120 多行、石板 48 处地点、目标 161 步、幻兵 26 × 觉醒 3 阶、饰品 78 件、支线 33、奖杯 40、竞技场 20 场、只能偷到的装备 40 件、状态异常 10 种 × 施加者——手抄进 JS 容易错，以后每补一批资料都要重抄；27 个页面共用同一套壳与同一份导航 / 来源数据（正文在 27 个 `tools/shell/pages/` 片段里，整页由 `build-pages.js` 产出）；官方截图有 1920×1080，直接放进页面太大。脚本只读 `research/`、`images/official/`（页面正文片段在 `tools/shell/pages/`），输出提交进仓库，站点运行时不需要 Node。

## 图片是怎么对上图位的

每个图位（占位框或图片）都带一个固定的 key，比如 `step-5-38`、`boss-belmodar`、`chapter-3`、`vision-cloud`，全部 key、尺寸与位置见 `docs/image-slots.md`。
怪物图鉴的配图是例外：`enemy-icon-<k>`（`k` = gen/db-enemies 的 `groups[].k`，如 m-1）与 `enemy-shot-<k>` 的图位由页面运行时「有图才渲染 `data-slot`」，所以第一次生成前不在 `docs/image-slots.json` 里——`fetch-images.js` 与 `build-images.js` 按 `^enemy-(icon|shot)-m-\d+$` 格式放行，`--only=enemyicons,enemyshots` 抓完、`build-images.js` 生成后，`check/run.js --slots` 会把它们补进清单；没有图标的 boss 不在新清单里，页面按 `g.site.rows` 复用 `boss-<id>`（`assets/pages.js` 的 `speciesImgs`）。`tools/build-images.js` 按 key 找图：`images/own/<key>.…`（自己截的，优先）→ `images/official/<key>.…` → `tools/images.config.js` 里的映射；找到就按图位尺寸生成压缩版到 `images/dist/`，写进 `assets/data/gen/images.js`。页面渲染图位时查这份清单：有图显示图片，没有就显示占位框。官方图每张都标「© SQUARE ENIX」，来源页列在资料库的「图片来源」里。

## 自检覆盖了什么

`node tools/check/run.js` 在 `file://` 下逐页打开 27 个页面 + 404.html，在 1280 与 390 两种宽度检查：无横向滚动（并列出溢出元素）、无控制台报错 / 未捕获异常、无失败的网络请求（CDP Network 的 loadingFailed，取消的除外；任何 ≥ 400 或 < 200 的响应）、没有请求落到站点目录之外（file: 下站点目录之外、或 `--url` 前缀之外；只放行 Google Fonts 两个域名与 data:/blob:）、图片全部加载成功（懒加载的图先改成立即加载再等：先 15 秒，仍有在加载且每轮都有进展就再等，最多两轮；等满仍在加载的，线上核对只记一行不判失败、本地判为没加载出来——怪物图鉴一页 378 张图，线上 CDN 刚重新部署时会排队）、官方图都有 © 标注、图位声明的尺寸与规格表一致、关键渲染数量；交互测试过程中出现的同类网络请求问题也会汇总判失败；另有静态检查：禁用来源（ffresonance.wiki）、页面源（27 页都有正文片段、根目录产物里没有旧的 ffrs 标记注释）。另有 42 项交互测试（含石板碎片逐片位置、石板定位图缩略图懒加载、弹层缩放 / 拖动 clamp / 键盘 / Esc 重置、定位图弹层可用性、第二十一轮的宝箱：章节页宝箱卡通栏单列、三种标记各自的类名与颜色、没截图的图位是不进 Tab 顺序的小标、忘却之宫折叠摘要与整地点无图、收集清单宝箱页签 219 / 51 / 8 章与勾选持久化且不进总进度、页签条 1280 与 1440 都是四列两排、可错过表 7 个、320 宽弹层工具栏两排且关闭按钮在弹层内、390 不横滚、魔石逐条走法、雷达 13 行、第二十四轮的怪物图鉴配图——413 行每行要么有图（图标 / 首领截图 / 复用首领头图）要么标「图待补」，没有第三种状态、40px 小图落在自己的格子里、小标 12px 与格子顶边对齐、详情三种形态里图是标题行第一项、缩略图与弹层的无障碍名称说「战斗截图」、390 图标并排 / 截图整宽、320 整块换行、第二十六轮的野外道具——94 行 / 93 图 / 1 个待补 / 12 个需要飞空艇、8 个页签四列两排、勾选单独计且同一标签页重载后仍在、章节页折叠卡 22 行 21 图、直达落点 = 顶栏 + 16 + 页签条（176 / 272）、1440 页头 chip 限宽 940 且字体就绪前后不换排、1280×768 摘要完整可见、390 / 320 折叠摘要两行、读屏名称带「需要飞空艇」、可见文案不带 research/NN 与来源名）：手机抽屉开关、全局搜索（中英日别名）、搜索索引 2,180 条的锚点是否都存在、主题切换、收集清单勾选写入本机与重置、成就折叠与总进度 174、支线筛选 / 勾选 / 跨页读取 / 重置、幻兵职能 / 属性筛选与排序与觉醒展开与觉醒表搜索、角色极限技与支援者、装备页饰品搜索与用途筛选与能力 / 极限技 / 最强武器表、首领表筛选、设为当前章节联动、剧透名与剧透立绘的折叠、第四轮的谜题展开与隐形道路勾选（独立键）、章节页谜题提醒卡、竞技场购物清单（勾选 / 只看未买 / 证书筛选 / 重置，独立键）、偷窃装备搜索与种类筛选、刷资源与能力值表、终盘 / 古老武具 / 商船表、装备页「古老武具在哪」列、首领卡与弱点总表的「会施加的异常」标签、欧米茄与吉尔伽美什的 HP。

几项断言写成了「与环境无关」的写法，因为 GitHub Actions 的 ubuntu runner 与本机不同：没有鼠标（`(hover: none)` 命中）、没有中日韩系统字体（网页字体换上之前文字是占位字形，宽度不同）、机器较慢（重页的启动可能晚于 load + 300 ms）。所以弹层该显示哪条提示按页面自己的 `matchMedia` 判断；「难度 UI 首帧静态就位」看节点身份与文字而不是宽度；「对话选项 → 角色页永久加成」在对话选项页还开着时另开标签页读、轮询到表格出来为止；勾选写进本机存储后先等它真正落到浏览器进程（`waitStored`：另开一个轻页面反复读 localStorage，读到为止），再在同一标签页里 `Page.reload` 后核对「刷新后仍在」——渲染进程到浏览器进程的提交是异步的，runner 上收集清单这种重页刚写完就重载 / 关标签页，新文档启动时读到的是空的（本机读得到，2026-12-31 连着四次 Pages 失败都在这里）；清单页这类行多的页等勾选框真的渲染出来再读，不靠固定等待。

`--root <dir>` 把站点文件换成另一个目录（对 `_site/` 以 file:// 逐页跑，确认发布产物自包含），`--url <前缀>` 对线上地址跑（每页 = 前缀 + 文件名），两者互斥且都不导出图位清单；`--perf=off` 关掉下面的加载性能阈值（CI 与线上核对用）。

加载性能阈值（`tools/check/run.js` 的 `OPT`：`loadMax` / `taskMax` / `taskSumMax`，只看 `file://` 下无头 Chrome 的加载窗口）：`load ≤ 6000 ms`、加载窗口内单次最长任务 `≤ 400 ms`、长任务合计 `≤ 800 ms`，超出按问题计。单次最长任务阈值 2026-12-28 由 300 ms 放宽到 400 ms：最重的 abilities / library / bosses 页正常就在 273–280 ms，离 300 只差约 20 ms，机器稍有抖动（WSL 文件读取、GC 等）就偶发 304–318 ms 的误报，改前基线也测到过 280 ms；放宽后正常波动不再触发，真变慢（比正常多出约 120 ms 以上）仍会报。口径：所有页面共用一个统一阈值，不给个别重页单开例外（免得例外表越维护越长、也免得其它页面变慢被漏报）；这只是无头 Chrome 的加载性能口径，与页面交互 / 可访问性无关。

## 约定

- 专有名词用游戏简体中文版名称（破防、共鸣、幻兵、幻兽、光之祠堂……），卡片下方小字附英文 / 日文别名，见 `research/00`。六职能已确认：攻击者 / 治疗者 / 防御者 / 破坏者 / 支援者 / 阻碍者，媒体译法（突击者 / 破防者…）只作别名；「全面破防」「装备 & 能力」「某某的招式」等也已由官方简中界面截图确认。
- 内容只取自 `research/`，文字自写；`ffresonance.wiki` 等声明禁止转载的站点只做事实参考（自检的禁用来源检查常驻）。
- **玩家可见的走法 / 说明 / 备注不写来源名**（wiki、game8、g8、IndieTome、游民、巴哈……）和「原表 / 原站」这类维护者口径：来源写进 research 的来源列 / 核对列或小节说明里（research/23 的「核对」列、research/25 的「来源」列与「来源冲突与取舍」）；只有署名处（截图的「截图：××」、页脚资料来源、石板提示里那句「三家交叉核对」）和资料库、更新记录可以出现。自检的「可见文案不带 research/NN 与来源名」一项会扫收集清单 / 通关 / 八张章节页的正文、title / aria-label / alt（署名处除外）；数据库三页（怪物图鉴 / 能力索引 / 装备）的「来源」列与待核标记是数据口径说明，不在此列。
- 图片：官方图只用 Square Enix 公开宣传素材（Steam 商店页、SE 官网），每张标注 © SQUARE ENIX 与来源页；攻略站截图随站点公开上线、按原样公开，署名 + 侵删（2026-12-28 主人决定，联系方式：仓库 Issues https://github.com/smy-101/ff-resonance/issues）；自己截的图放 `images/own/`。原图不动，页面用压缩版。
- 魔人菲娜是剧透角色：角色页的卡片与立绘默认折叠，首领表、首领卡与目标原文里的名字默认模糊，悬停或点击显示；章节奖杯名称与两个支线名也默认折叠 / 模糊；章节奖杯不进全局搜索。
- localStorage 键（全部 8 个）：主题、侧栏折叠、收集勾选（设计稿沿用的三个键名，收集勾选里含 `slate-*` / `vision-*` / `esper-*` / `ach-*` / `quest-*` / `chest-*`）、`ffrs.currentChapter`（首页「当前章节」）、`ffrs-difficulty`（难度，默认普通）、`ffrs-choices`（对话选项）、`ffrs-route-hidden`（谜题隐形道路）、`ffrs-arena-shop`（竞技场购物清单）。页内折叠（`<details>`）不存状态；锚点 / 搜索直达只临时展开，不写存储。收集清单总进度 = 石板 99 + 幻兵 26 + 幻兽 9 + 成就 40 = 174；支线 33（`quest-*`）与宝箱 219（`chest-<章>-<地点序>-<箱序>`）用同一份存储但单独计。
- 联网时会加载 Google Fonts（Noto Serif SC / Noto Sans SC / Silkscreen）；断网自动降级到系统字体，版面不塌。字体样式表是非阻塞加载的（见目录结构里 `tools/shell/` 的 ③）。
- `README.md` 面向访客（站点地址、页面一览、怎么用、资料来源与声明），不写目录结构、工作流程、npm scripts、自检、发布步骤、壳 / 片段 / 生成机制；这些都在本文档。

## 发布（GitHub Pages）

- **线上地址**：<https://smy-101.github.io/ff-resonance/>（GitHub 项目页；仓库 <https://github.com/smy-101/ff-resonance>，整个仓库公开：research/、data/、design/ 一并公开）。
- **推送后自动发布**：`.github/workflows/pages.yml`——推送到 `main`（或手动 workflow_dispatch）时，GitHub Actions 跑两个 job：
  - `build`（自检不过就不会碰线上，线上保留上一次的版本；同一时刻只跑最新一次推送，旧任务自动取消）：
    1. `node tools/publish-prepare.js --out _site`：把站点运行时需要的文件整理到 `_site/`（27 个页面 + 404.html、`assets/`、`images/dist/`、`images/own/`、被引用的 `images/external/game8/` 原图、`.nojekyll`；不带 research/ data/ design/ docs/ tools/ README.md 与其它原图）；
    2. 本地 `npm run check:ci` 的检查，拆成 Check data / Check pages / Check site / Check published copy 四个步骤（哪步失败一目了然；最后一步是对发布产物的复核，只在 CI 上跑）：数据自检 → 页面与生成结果一致 → 全站自检（CI 上关掉加载性能阈值 `--perf=off`，Chrome 加 `--no-sandbox`）→ 再对 `_site/` 以 file:// 逐页跑一遍，确认发布产物自包含（没有任何请求落到 `_site/` 之外）。失败摘要会写进步骤摘要与 `::error::` 注解——公开仓库的注解不用登录也能读（`/repos/smy-101/ff-resonance/check-runs/<job_id>/annotations`），Actions 日志本身要登录才能看；
    3. `actions/upload-pages-artifact@v3`（`_site`）。
  - `deploy`（环境 `github-pages`）：`actions/configure-pages@v5` → `actions/deploy-pages@v4`。
- **首次发布要先启用 Pages（只需一次，仓库主人操作）**：仓库 Settings → Pages → Build and deployment → Source 选「GitHub Actions」，然后 Actions → Pages → Run workflow（或再推一次）。`GITHUB_TOKEN` 按安全限制不能代替你启用（`configure-pages` 的 `enablement` 只对另外传入的 PAT 有效，所以工作流里不用它）；没启用时 `deploy` job 会以「GitHub Pages 尚未启用」明确报出来，并在步骤摘要里写上这三步。
- **重跑**：推一个空提交即可（`git commit --allow-empty -m "ci: re-run pages" && git push`），不要用 API（本机只有推送用的 SSH 密钥，没有 API 令牌）。deploy 过后线上地址可能要一两分钟才生效，核对时带重试（间隔 15 秒、上限 5 分钟）。
- **本地预览发布产物**：`node tools/publish-prepare.js`（默认输出 `_site/`，已加进 `.gitignore`；`--check` 只校验不写）→ `node tools/check/run.js --root _site --no-interact`。发布后核对线上：`node tools/check/run.js --url https://smy-101.github.io/ff-resonance/ --no-interact --perf=off`（27 页 + 404：失败的请求 / 横向滚动 / 控制台报错）。
- **404.html**：GitHub Pages 对任何丢错的地址都返回它。走同一套壳（标题「页面不存在」，回首页 + 搜索资料 + 几个常去入口），在 site.js 的 pages 里 `nav: null`、不写 `search`——不进导航、不进搜索索引、不进更新记录。发布版会在 `<head>` 开头多一段小脚本：线上访问且当前地址不是它自己的地址（`/ff-resonance/404.html`）时先跳到自己的地址（否则页面里的相对路径会相对丢错的那个目录解析，样式与链接全断）；file:// 双击预览不跳转。要改它就改 `tools/shell/pages/404.html` 再 `node tools/build-pages.js`。
- **换路径 / 换域名**：项目页的根路径是 `/ff-resonance/`（`publish-prepare.js --base`，同时用于 404 的跳转地址）；用户页或自定义域名把 workflow 里的参数改成 `--base /`。
- **发布产物规模**（2026-12-31）：`_site/` 2296 个文件、78.6 MB（70.1 MB 之后是第二十四轮怪物图鉴的 332 张敌人图标 + 331 张战斗截图原图与压缩版，约 9 MB；更早的节点：第二十一轮宝箱定位图 186 张原图约 19 MB + 压缩版 372 个约 8.6 MB，2026-12-29 是 980 个 / 43.1 MB）。

## README 截图

`README.md` 顶部那 4 张图在 `docs/screenshots/`（`home.webp` 首页、`bosses.webp` 首领弱点表、`checklist-slate.webp` 收集清单的石板碎片页签、`monsters.webp` 怪物图鉴），1280×800 视口截图、webp、每张 50–80 KB，README 用相对路径引用，GitHub 上直接显示。

重新截：`node tools/readme-shots.js`（默认对线上地址；`--root _site` 对本地发布目录以 file:// 截；`--out <目录>` 换输出位置）。它用 `tools/lib/chrome.js` 起一个独立配置目录的无头 Chrome（没有本机浏览器的进度），截之前再清一遍该源的本机存储，所以图里进度都是 0、默认深色主题、普通难度；逐屏滚到底让懒加载图都发请求、等字体就绪，再回到各自的位置截。页面改版后重截一次并一起提交即可；`docs/screenshots/` 只给 README 用，不在发布产物里。

## 已验证 / 未验证

已验证（无头 Chrome 159，Windows，`file://`，Node 26 / v26.13.1）：27 页 + 404.html × 1280 / 390 无横向滚动、无控制台报错、无失败的网络请求，图片全部加载，交互测试全部通过；浅色主题全部页面；`node tools/build-pages.js --check` 28 页与生成结果一致；发布产物 `_site/` 以 file://（`--root`）与本地 HTTP 模拟的项目站（`--url`，含 `/ff-resonance/` 前缀与 404 回退）各跑一遍通过——没有任何请求落到站点目录之外，丢错的嵌套地址会先跳到 `/ff-resonance/404.html` 再正常显示。

已验证（GitHub Actions，ubuntu-latest，Node 22，runner 自带的 Chrome）：2026-12-29 起每次推送都跑「发布」里那四步检查，全部通过；线上地址 <https://smy-101.github.io/ff-resonance/> 用 `--url … --no-interact --perf=off` 核对 27 页 + 404 在 1280 / 390 全过，嵌套丢错地址返回 404 + 自定义页，research/ 下的文件线上 404（未发布）。

未验证：真机 iOS Safari / Firefox 的实际表现；Windows Chrome 通过 `\\wsl.localhost` 路径打开，其它系统的 `file://` 行为应一致但没有逐一试过。
