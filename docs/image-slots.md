# 图位清单

> 由 `node tools/check/run.js --slots` 从渲染后的页面导出，不要手改；页面或图片改动后重跑即可。同名的 `image-slots.json` 给 `tools/build-images.js` 核对图位 key 用。

## 怎么放图

1. 在下表找到图位的「放图用的文件名」（就是图位 key，加扩展名），把图片放进 `images/own/`。JPG、PNG、WebP 都行，子文件夹也可以，只认文件名。
2. 运行 `node tools/build-images.js`：它会按图位尺寸生成压缩版到 `images/dist/`，并更新页面用的清单。原图不动。
3. 刷新页面。没有放图的图位继续显示占位框；自己截的图优先于官方图。

官方公开素材在 `images/official/`（清单见其中的 SOURCES.md），对应关系写在 `tools/images.config.js`；页面使用时标注 © SQUARE ENIX，来源页见资料库的「图片来源」。

共 **1498** 处图位（1070 个不同的 key），其中 **1032** 个 key 已有图片。占位框上写的比例与像素尺寸就是压缩版的尺寸。按尺寸汇总：

| 尺寸 | 数量 |
| --- | --- |
| 640×360 | 862 |
| 128×128 | 332 |
| 960×540 | 170 |
| 800×450 | 79 |
| 240×240 | 35 |
| 1200×675 | 8 |
| 480×640 | 8 |
| 720×1163 | 2 |
| 1600×900 | 1 |
| 640×373 | 1 |

## 首页（`index.html`，11 处，11 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 1600×900 | 首页 · 主视觉 | 官方主视觉 | 官方图（© SQUARE ENIX） `images/official/steam/steam-01.jpg` | `home-hero` |
| 2 | 图片 | 640×360 | 八章主线 · 探究的开端 | — | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-1.jpg` | `chapter-1` |
| 3 | 图片 | 640×360 | 八章主线 · 天空永远是如此湛蓝 | — | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-2.jpg` | `chapter-2` |
| 4 | 图片 | 640×360 | 八章主线 · 水都的守护者们 | — | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-3.jpg` | `chapter-3` |
| 5 | 图片 | 640×360 | 八章主线 · 向这面旗帜起誓 | — | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-4.jpg` | `chapter-4` |
| 6 | 图片 | 640×360 | 八章主线 · 时间留下的伤痕 | — | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-5.jpg` | `chapter-5` |
| 7 | 图片 | 640×360 | 八章主线 · 明镜 | — | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-6.jpg` | `chapter-6` |
| 8 | 图片 | 640×360 | 八章主线 · 夙愿的尽头 | — | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-7.jpg` | `chapter-7` |
| 9 | 图片 | 640×360 | 八章主线 · 生命之梦的终结 | — | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-8.jpg` | `chapter-8` |
| 10 | 图片 | 960×540 | 游戏概览 · 世界地图 | 世界地图 | 官方图（© SQUARE ENIX） `images/official/steam/steam-11.jpg` | `home-overview` |
| 11 | 图片 | 640×373 | 游戏概览 | — | 官方图（© SQUARE ENIX · SE 日本官网） `images/official/se/top_kv_logo.webp` | `home-logo` |

## 第 1 章 · 探究的开端（`chapter-1.html`，137 处，105 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 960×540 | 目标时间线 · 第 01 步 走出格兰谢尔特城 | 第 01 步 · 走出格兰谢尔特城 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-08-6596f287.webp` | `step-1-01` |
| 2 | 图片 | 960×540 | 目标时间线 · 第 02 步 调查土之神殿 | 第 02 步 · 调查土之神殿 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-10-970a43c7.webp` | `step-1-02` |
| 3 | 图片 | 960×540 | 目标时间线 · 第 03 步 前往米特拉镇 | 第 03 步 · 前往米特拉镇 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-21-61f22877.webp` | `step-1-03` |
| 4 | 图片 | 960×540 | 目标时间线 · 第 04 步 前往雷因的家 | 第 04 步 · 前往雷因的家 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p07-01-33.jpg` | `step-1-04` |
| 5 | 图片 | 960×540 | 目标时间线 · 第 05 步 调查雷因的家 | 第 05 步 · 调查雷因的家 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p07-04-36.jpg` | `step-1-05` |
| 6 | 图片 | 960×540 | 目标时间线 · 第 06 步 装备幻兵 | 第 06 步 · 装备幻兵 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-24-09b6eb29.webp` | `step-1-06` |
| 7 | 图片 | 960×540 | 目标时间线 · 第 07 步 前往格兰谢尔特城 | 第 07 步 · 前往格兰谢尔特城 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-08-6596f287.webp` | `step-1-07` |
| 8 | 图片 | 960×540 | 目标时间线 · 第 08 步 拯救格兰谢尔特王 | 第 08 步 · 拯救格兰谢尔特王 | 官方图（© SQUARE ENIX · PS Store HK（官方截图）） `images/external/ps/ps-05.jpg` | `step-1-08` |
| 9 | 图片 | 960×540 | 目标时间线 · 第 09 步 前往纳夏特镇 | 第 09 步 · 前往纳夏特镇 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-42-8a0cd13d.webp` | `step-1-09` |
| 10 | 图片 | 960×540 | 目标时间线 · 第 10 步 前往柯尔村 | 第 10 步 · 前往柯尔村 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-38-51d847d0.webp` | `step-1-10` |
| 11 | 图片 | 960×540 | 目标时间线 · 第 11 步 在柯尔村的旅店留宿 | 第 11 步 · 在柯尔村的旅店留宿 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-39-09e62a90.webp` | `step-1-11` |
| 12 | 图片 | 960×540 | 目标时间线 · 第 12 步 借一只陆行鸟 | 第 12 步 · 借一只陆行鸟 | 攻略站图（截图：Game8（英文界面）） `images/external/game8co/step-1-12-chocobo.png` | `step-1-12` |
| 13 | 图片 | 960×540 | 目标时间线 · 第 13 步 前往纳夏特镇 | 第 13 步 · 前往纳夏特镇 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-42-8a0cd13d.webp` | `step-1-13` |
| 14 | 图片 | 960×540 | 目标时间线 · 第 14 步 前往克罗伯斯遗迹 | 第 14 步 · 前往克罗伯斯遗迹 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-47-f08c8178.webp` | `step-1-14` |
| 15 | 图片 | 960×540 | 目标时间线 · 第 15 步 寻找埃玛的妈妈 | 第 15 步 · 寻找埃玛的妈妈 | 攻略站图（截图：Game8（英文界面）） `images/external/game8co/step-1-15-kolobos.png` | `step-1-15` |
| 16 | 图片 | 960×540 | 目标时间线 · 第 16 步 在格兰珀特找一艘船 | 第 16 步 · 在格兰珀特找一艘船 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-51-75fd10ae.webp` | `step-1-16` |
| 17 | 图片 | 960×540 | 目标时间线 · 第 17 步 前往塞壬之塔 | 第 17 步 · 前往塞壬之塔 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-53-a57d9057.webp` | `step-1-17` |
| 18 | 图片 | 960×540 | 目标时间线 · 第 18 步 从格兰珀特乘船前往迪尔纳特大陆1/2 | 第 18 步 · 从格兰珀特乘船前往迪尔纳特大陆（1/2） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-63-d15c6c67.webp` | `step-1-18` |
| 19 | 图片 | 960×540 | 目标时间线 · 第 19 步 从格兰珀特乘船前往迪尔纳特大陆2/2 | 第 19 步 · 从格兰珀特乘船前往迪尔纳特大陆（2/2） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch1-52-17368f36.webp` | `step-1-19` |
| 20 | 图片 | 800×450 | 本章首领与关键战 · 铁巨人 序章 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-iron-giant-prologue.webp` | `boss-iron-giant-prologue` |
| 21 | 图片 | 800×450 | 本章首领与关键战 · 贝尔摩达 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-belmodar.webp` | `boss-belmodar` |
| 22 | 图片 | 800×450 | 本章首领与关键战 · 地狱骑士 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-hell-knight.webp` | `boss-hell-knight` |
| 23 | 图片 | 800×450 | 本章首领与关键战 · 毒花妖 | — | 攻略站图（截图：Game8（英文界面）） `images/external/game8co/boss-poison-flora.webp` | `boss-poison-flower` |
| 24 | 图片 | 800×450 | 本章首领与关键战 · 饿鬼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-hungerer.webp` | `boss-hungerer` |
| 25 | 图片 | 800×450 | 本章首领与关键战 · 饿鬼 Ver2 再战 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-hungerer-v2.webp` | `boss-hungerer-v2` |
| 26 | 图片 | 800×450 | 本章首领与关键战 · 假士兵 | — | 攻略站图（截图：Game8（英文界面）） `images/external/game8co/boss-fake-soldier.webp` | `boss-fake-soldier` |
| 27 | 图片 | 800×450 | 本章首领与关键战 · 塞壬 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-siren.webp` | `boss-siren` |
| 28 | 图片 | 800×450 | 本章首领与关键战 · 劫掠者 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-raider.webp` | `boss-raider` |
| 29 | 图片 | 800×450 | 本章首领与关键战 · 常暗之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-veritas-dark.webp` | `boss-veritas-dark` |
| 30 | 图片 | 800×450 | 本章首领与关键战 · 蚁狮 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-antlion.webp` | `boss-antlion` |
| 31 | 首领截图待补 | 800×450 | 本章首领与关键战 · 鲨鱼 | — | **待补** | `boss-shark.jpg（.png / .webp 也行）` |
| 32 | 图片 | 640×360 | 章节收集 · 格兰谢尔特城 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-1-1.webp` | `chest-shot-1-1-1` |
| 33 | 图片 | 640×360 | 章节收集 · 格兰谢尔特城 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-1-2.webp` | `chest-shot-1-1-2` |
| 34 | 图片 | 640×360 | 章节收集 · 格兰谢尔特城 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-1-3.webp` | `chest-shot-1-1-3` |
| 35 | 图片 | 640×360 | 章节收集 · 格兰谢尔特城 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-1-4.webp` | `chest-shot-1-1-4` |
| 36 | 图片 | 640×360 | 章节收集 · 格兰谢尔特城 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-1-5.webp` | `chest-shot-1-1-5` |
| 37 | 占位框 | 640×360 | 章节收集 · 格兰谢尔特城 第 6 个 | — | **待补** | `chest-shot-1-1-6.jpg（.png / .webp 也行）` |
| 38 | 占位框 | 640×360 | 章节收集 · 格兰谢尔特城 第 7 个 | — | **待补** | `chest-shot-1-1-7.jpg（.png / .webp 也行）` |
| 39 | 图片 | 640×360 | 章节收集 · 格兰谢尔特城 第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-1-8.webp` | `chest-shot-1-1-8` |
| 40 | 占位框 | 640×360 | 章节收集 · 格兰谢尔特城 第 9 个 | — | **待补** | `chest-shot-1-1-9.jpg（.png / .webp 也行）` |
| 41 | 图片 | 640×360 | 章节收集 · 米特拉镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-2-1.webp` | `chest-shot-1-2-1` |
| 42 | 图片 | 640×360 | 章节收集 · 米特拉镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-2-2.webp` | `chest-shot-1-2-2` |
| 43 | 图片 | 640×360 | 章节收集 · 米特拉镇 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-2-3.webp` | `chest-shot-1-2-3` |
| 44 | 图片 | 640×360 | 章节收集 · 米特拉镇 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-2-4.webp` | `chest-shot-1-2-4` |
| 45 | 占位框 | 640×360 | 章节收集 · 米特拉镇 第 5 个 | — | **待补** | `chest-shot-1-2-5.jpg（.png / .webp 也行）` |
| 46 | 图片 | 640×360 | 章节收集 · 商业区 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-3-1.webp` | `chest-shot-1-3-1` |
| 47 | 图片 | 640×360 | 章节收集 · 商业区 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-3-2.webp` | `chest-shot-1-3-2` |
| 48 | 图片 | 640×360 | 章节收集 · 商业区 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-3-3.webp` | `chest-shot-1-3-3` |
| 49 | 图片 | 640×360 | 章节收集 · 土之神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-1.webp` | `chest-shot-1-4-1` |
| 50 | 图片 | 640×360 | 章节收集 · 土之神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-2.webp` | `chest-shot-1-4-2` |
| 51 | 图片 | 640×360 | 章节收集 · 土之神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-3.webp` | `chest-shot-1-4-3` |
| 52 | 图片 | 640×360 | 章节收集 · 土之神殿 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-4.webp` | `chest-shot-1-4-4` |
| 53 | 图片 | 640×360 | 章节收集 · 土之神殿 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-5.webp` | `chest-shot-1-4-5` |
| 54 | 图片 | 640×360 | 章节收集 · 土之神殿 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-6.webp` | `chest-shot-1-4-6` |
| 55 | 图片 | 640×360 | 章节收集 · 土之神殿 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-7.webp` | `chest-shot-1-4-7` |
| 56 | 图片 | 640×360 | 章节收集 · 土之神殿 第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-8.webp` | `chest-shot-1-4-8` |
| 57 | 图片 | 640×360 | 章节收集 · 王都格兰谢尔特 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-5-1.webp` | `chest-shot-1-5-1` |
| 58 | 图片 | 640×360 | 章节收集 · 王都格兰谢尔特 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-5-2.webp` | `chest-shot-1-5-2` |
| 59 | 图片 | 640×360 | 章节收集 · 港都格兰珀特 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-6-1.webp` | `chest-shot-1-6-1` |
| 60 | 图片 | 640×360 | 章节收集 · 港都格兰珀特 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-6-2.webp` | `chest-shot-1-6-2` |
| 61 | 图片 | 640×360 | 章节收集 · 柯尔村 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-7-1.webp` | `chest-shot-1-7-1` |
| 62 | 图片 | 640×360 | 章节收集 · 柯尔村 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-7-2.webp` | `chest-shot-1-7-2` |
| 63 | 图片 | 640×360 | 章节收集 · 塞壬之塔 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-1.webp` | `chest-shot-1-8-1` |
| 64 | 图片 | 640×360 | 章节收集 · 塞壬之塔 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-2.webp` | `chest-shot-1-8-2` |
| 65 | 图片 | 640×360 | 章节收集 · 塞壬之塔 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-3.webp` | `chest-shot-1-8-3` |
| 66 | 图片 | 640×360 | 章节收集 · 塞壬之塔 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-4.webp` | `chest-shot-1-8-4` |
| 67 | 图片 | 640×360 | 章节收集 · 塞壬之塔 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-5.webp` | `chest-shot-1-8-5` |
| 68 | 图片 | 640×360 | 章节收集 · 塞壬之塔 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-6.webp` | `chest-shot-1-8-6` |
| 69 | 图片 | 640×360 | 章节收集 · 塞壬之塔 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-7.webp` | `chest-shot-1-8-7` |
| 70 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 1 个 | — | **待补** | `chest-shot-1-9-1.jpg（.png / .webp 也行）` |
| 71 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 2 个 | — | **待补** | `chest-shot-1-9-2.jpg（.png / .webp 也行）` |
| 72 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 3 个 | — | **待补** | `chest-shot-1-9-3.jpg（.png / .webp 也行）` |
| 73 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 4 个 | — | **待补** | `chest-shot-1-9-4.jpg（.png / .webp 也行）` |
| 74 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 5 个 | — | **待补** | `chest-shot-1-9-5.jpg（.png / .webp 也行）` |
| 75 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 6 个 | — | **待补** | `chest-shot-1-9-6.jpg（.png / .webp 也行）` |
| 76 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 7 个 | — | **待补** | `chest-shot-1-9-7.jpg（.png / .webp 也行）` |
| 77 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 8 个 | — | **待补** | `chest-shot-1-9-8.jpg（.png / .webp 也行）` |
| 78 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 9 个 | — | **待补** | `chest-shot-1-9-9.jpg（.png / .webp 也行）` |
| 79 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 10 个 | — | **待补** | `chest-shot-1-9-10.jpg（.png / .webp 也行）` |
| 80 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 11 个 | — | **待补** | `chest-shot-1-9-11.jpg（.png / .webp 也行）` |
| 81 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 12 个 | — | **待补** | `chest-shot-1-9-12.jpg（.png / .webp 也行）` |
| 82 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 13 个 | — | **待补** | `chest-shot-1-9-13.jpg（.png / .webp 也行）` |
| 83 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 14 个 | — | **待补** | `chest-shot-1-9-14.jpg（.png / .webp 也行）` |
| 84 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 15 个 | — | **待补** | `chest-shot-1-9-15.jpg（.png / .webp 也行）` |
| 85 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 16 个 | — | **待补** | `chest-shot-1-9-16.jpg（.png / .webp 也行）` |
| 86 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 17 个 | — | **待补** | `chest-shot-1-9-17.jpg（.png / .webp 也行）` |
| 87 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 18 个 | — | **待补** | `chest-shot-1-9-18.jpg（.png / .webp 也行）` |
| 88 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 19 个 | — | **待补** | `chest-shot-1-9-19.jpg（.png / .webp 也行）` |
| 89 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 20 个 | — | **待补** | `chest-shot-1-9-20.jpg（.png / .webp 也行）` |
| 90 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 21 个 | — | **待补** | `chest-shot-1-9-21.jpg（.png / .webp 也行）` |
| 91 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 22 个 | — | **待补** | `chest-shot-1-9-22.jpg（.png / .webp 也行）` |
| 92 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 23 个 | — | **待补** | `chest-shot-1-9-23.jpg（.png / .webp 也行）` |
| 93 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 24 个 | — | **待补** | `chest-shot-1-9-24.jpg（.png / .webp 也行）` |
| 94 | 占位框 | 640×360 | 章节收集 · 忘却之宫 第 25 个 | — | **待补** | `chest-shot-1-9-25.jpg（.png / .webp 也行）` |
| 95 | 图片 | 640×360 | 章节收集 · 克罗伯斯遗迹 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-10-1.webp` | `chest-shot-1-10-1` |
| 96 | 图片 | 640×360 | 章节收集 · 克罗伯斯遗迹 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-10-2.webp` | `chest-shot-1-10-2` |
| 97 | 图片 | 640×360 | 章节收集 · 克罗伯斯遗迹 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-10-3.webp` | `chest-shot-1-10-3` |
| 98 | 图片 | 640×360 | 章节收集 · 克罗伯斯遗迹 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-10-4.webp` | `chest-shot-1-10-4` |
| 99 | 图片 | 640×360 | 章节收集 · 纳夏特镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-11-1.webp` | `chest-shot-1-11-1` |
| 100 | 图片 | 640×360 | 章节收集 · 纳夏特镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-11-2.webp` | `chest-shot-1-11-2` |
| 101 | 占位框 | 640×360 | 章节收集 · 纳夏特镇 第 3 个 | — | **待补** | `chest-shot-1-11-3.jpg（.png / .webp 也行）` |
| 102 | 图片 | 640×360 | 章节收集 · 纳夏特镇 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-11-4.webp` | `chest-shot-1-11-4` |
| 103 | 图片 | 640×360 | 章节收集 ·  第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-1.webp` | `field-shot-1-1-1` |
| 104 | 图片 | 640×360 | 章节收集 ·  第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-2.webp` | `field-shot-1-1-2` |
| 105 | 图片 | 640×360 | 章节收集 ·  第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-3.webp` | `field-shot-1-1-3` |
| 106 | 图片 | 640×360 | 章节收集 ·  第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-4.webp` | `field-shot-1-1-4` |
| 107 | 图片 | 640×360 | 章节收集 ·  第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-5.webp` | `field-shot-1-1-5` |
| 108 | 图片 | 640×360 | 章节收集 ·  第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-6.webp` | `field-shot-1-1-6` |
| 109 | 图片 | 640×360 | 章节收集 ·  第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-7.webp` | `field-shot-1-1-7` |
| 110 | 图片 | 640×360 | 章节收集 ·  第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-8.webp` | `field-shot-1-1-8` |
| 111 | 图片 | 640×360 | 章节收集 ·  第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-9.webp` | `field-shot-1-1-9` |
| 112 | 图片 | 640×360 | 章节收集 ·  第 10 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-10.webp` | `field-shot-1-1-10` |
| 113 | 图片 | 640×360 | 章节收集 ·  第 11 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-11.webp` | `field-shot-1-1-11` |
| 114 | 图片 | 640×360 | 章节收集 ·  第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-1.webp` | `field-shot-1-2-1` |
| 115 | 图片 | 640×360 | 章节收集 ·  第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-2.webp` | `field-shot-1-2-2` |
| 116 | 图片 | 640×360 | 章节收集 ·  第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-3.webp` | `field-shot-1-2-3` |
| 117 | 图片 | 640×360 | 章节收集 ·  第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-4.webp` | `field-shot-1-2-4` |
| 118 | 图片 | 640×360 | 章节收集 ·  第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-5.webp` | `field-shot-1-2-5` |
| 119 | 图片 | 640×360 | 章节收集 ·  第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-6.webp` | `field-shot-1-2-6` |
| 120 | 图片 | 640×360 | 章节收集 ·  第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-7.webp` | `field-shot-1-2-7` |
| 121 | 图片 | 640×360 | 章节收集 ·  第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-3-1.webp` | `field-shot-1-3-1` |
| 122 | 占位框 | 640×360 | 章节收集 ·  第 2 个 | — | **待补** | `field-shot-1-3-2.jpg（.png / .webp 也行）` |
| 123 | 图片 | 640×360 | 章节收集 ·  第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-3-3.webp` | `field-shot-1-3-3` |
| 124 | 图片 | 640×360 | 章节收集 ·  第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-3-4.webp` | `field-shot-1-3-4` |
| 125 | 图片 | 640×360 | 章节收集 · 商业区 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-1-1.webp` | `slate-shot-1-1-1` |
| 126 | 图片 | 640×360 | 章节收集 · 柯尔村 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-2-1.webp` | `slate-shot-1-2-1` |
| 127 | 图片 | 640×360 | 章节收集 · 港都格兰珀特 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-3-1.webp` | `slate-shot-1-3-1` |
| 128 | 图片 | 640×360 | 章节收集 · 港都格兰珀特 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-3-2.webp` | `slate-shot-1-3-2` |
| 129 | 图片 | 640×360 | 章节收集 · 塞壬之塔 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-4-1.webp` | `slate-shot-1-4-1` |
| 130 | 图片 | 640×360 | 章节收集 · 塞壬之塔 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-4-2.webp` | `slate-shot-1-4-2` |
| 131 | 图片 | 640×360 | 章节收集 · 塞壬之塔 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-4-3.webp` | `slate-shot-1-4-3` |
| 132 | 图片 | 640×360 | 章节收集 · 剑之洞窟 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-5-1.webp` | `slate-shot-1-5-1` |
| 133 | 图片 | 640×360 | 章节收集 · 纳夏特镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-6-1.webp` | `slate-shot-1-6-1` |
| 134 | 图片 | 640×360 | 章节收集 · 纳夏特镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-6-2.webp` | `slate-shot-1-6-2` |
| 135 | 图片 | 640×360 | 章节收集 · 克罗伯斯遗迹 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-7-1.webp` | `slate-shot-1-7-1` |
| 136 | 图片 | 640×360 | 章节收集 · 克罗伯斯遗迹 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-7-2.webp` | `slate-shot-1-7-2` |
| 137 | 图片 | 1200×675 | 本章速查 | 第 1 章 · 章节场景 | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-1.jpg` | `chapter-1-route` |

## 第 2 章 · 天空永远是如此湛蓝（`chapter-2.html`，69 处，67 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 960×540 | 目标时间线 · 第 01 步 前往工业都市迪尔马基亚 | 第 01 步 · 前往工业都市迪尔马基亚 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch2-01-f20610fd.webp` | `step-2-01` |
| 2 | 图片 | 960×540 | 目标时间线 · 第 02 步 在迪尔马基亚收集情报1/3 | 第 02 步 · 在迪尔马基亚收集情报（1/3） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch2-01-f20610fd.webp` | `step-2-02` |
| 3 | 图片 | 960×540 | 目标时间线 · 第 03 步 在迪尔马基亚收集情报2/3 | 第 03 步 · 在迪尔马基亚收集情报（2/3） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch2-01-f20610fd.webp` | `step-2-03` |
| 4 | 图片 | 960×540 | 目标时间线 · 第 04 步 在迪尔马基亚收集情报3/3 | 第 04 步 · 在迪尔马基亚收集情报（3/3） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch2-01-f20610fd.webp` | `step-2-04` |
| 5 | 图片 | 960×540 | 目标时间线 · 第 05 步 在迪尔马基亚的造船厂与莉德碰面 | 第 05 步 · 在迪尔马基亚的造船厂与莉德碰面 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch2-03-d6db4b01.webp` | `step-2-05` |
| 6 | 图片 | 960×540 | 目标时间线 · 第 06 步 翻越雷鸣山 | 第 06 步 · 翻越雷鸣山 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch2-04-f361f115.webp` | `step-2-06` |
| 7 | 图片 | 960×540 | 目标时间线 · 第 07 步 拜访身在矮人的工坊的波林 | 第 07 步 · 拜访身在矮人的工坊的波林 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch2-10-b47c693e.webp` | `step-2-07` |
| 8 | 图片 | 960×540 | 目标时间线 · 第 08 步 打倒盘踞工坊的魔物 | 第 08 步 · 打倒盘踞工坊的魔物 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p15-01-33.jpg` | `step-2-08` |
| 9 | 图片 | 960×540 | 目标时间线 · 第 09 步 向波林报告 | 第 09 步 · 向波林报告 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p15-04-36.jpg` | `step-2-09` |
| 10 | 图片 | 960×540 | 目标时间线 · 第 10 步 在莫布里兹飞空艇工厂救出波林 | 第 10 步 · 在莫布里兹飞空艇工厂救出波林 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch2-16-8d0cfad6.webp` | `step-2-10` |
| 11 | 图片 | 960×540 | 目标时间线 · 第 11 步 在限定时间内逃出工厂 | 第 11 步 · 在限定时间内逃出工厂 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p16-12-50.jpg` | `step-2-11` |
| 12 | 图片 | 960×540 | 目标时间线 · 第 12 步 前往风之神殿 | 第 12 步 · 前往风之神殿 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch2-32-0c041f36.webp` | `step-2-12` |
| 13 | 图片 | 960×540 | 目标时间线 · 第 13 步 前往风之神殿最深处 | 第 13 步 · 前往风之神殿最深处 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch2-32-0c041f36.webp` | `step-2-13` |
| 14 | 图片 | 960×540 | 目标时间线 · 第 14 步 前往工业都市迪尔马基亚 | 第 14 步 · 前往工业都市迪尔马基亚 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch2-01-f20610fd.webp` | `step-2-14` |
| 15 | 图片 | 960×540 | 目标时间线 · 第 15 步 与莉德对话 | 第 15 步 · 与莉德对话 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p21-02-86.jpg` | `step-2-15` |
| 16 | 图片 | 960×540 | 目标时间线 · 第 16 步 搭乘莉德的飞空艇前往奥尔德里昂大陆 | 第 16 步 · 搭乘莉德的飞空艇前往奥尔德里昂大陆 | 官方图（© SQUARE ENIX · PS Store HK（官方截图）） `images/external/ps/ps-03.jpg` | `step-2-16` |
| 17 | 图片 | 800×450 | 本章首领与关键战 · 液态雷电 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch2-1.webp` | `boss-ch2-1` |
| 18 | 图片 | 800×450 | 本章首领与关键战 · 炸弹之母 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch2-2.webp` | `boss-ch2-2` |
| 19 | 图片 | 800×450 | 本章首领与关键战 · 阿德剌斯特亚 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch2-3.webp` | `boss-ch2-3` |
| 20 | 图片 | 800×450 | 本章首领与关键战 · 厄庇墨透斯 | — | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p16-14-52.jpg` | `boss-ch2-4` |
| 21 | 图片 | 800×450 | 本章首领与关键战 · 天风之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-veritas-wind.webp` | `boss-veritas-wind` |
| 22 | 图片 | 800×450 | 本章首领与关键战 · 拉姆 幻兽试炼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ramuh.webp` | `boss-ramuh` |
| 23 | 图片 | 800×450 | 本章首领与关键战 · 守护者 | — | 攻略站图（截图：Game8（英文界面）） `images/external/game8co/boss-ch2-7-guardian.webp` | `boss-ch2-7` |
| 24 | 图片 | 640×360 | 章节收集 · 矮人的工坊 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-1-1.webp` | `chest-shot-2-1-1` |
| 25 | 图片 | 640×360 | 章节收集 · 矮人的工坊 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-1-2.webp` | `chest-shot-2-1-2` |
| 26 | 图片 | 640×360 | 章节收集 · 矮人的工坊 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-1-3.webp` | `chest-shot-2-1-3` |
| 27 | 图片 | 640×360 | 章节收集 · 风之神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-2-1.webp` | `chest-shot-2-2-1` |
| 28 | 图片 | 640×360 | 章节收集 · 风之神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-2-2.webp` | `chest-shot-2-2-2` |
| 29 | 图片 | 640×360 | 章节收集 · 风之神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-2-3.webp` | `chest-shot-2-2-3` |
| 30 | 图片 | 640×360 | 章节收集 · 风之神殿 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-2-4.webp` | `chest-shot-2-2-4` |
| 31 | 图片 | 640×360 | 章节收集 · 工业都市迪尔马基亚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-3-1.webp` | `chest-shot-2-3-1` |
| 32 | 图片 | 640×360 | 章节收集 · 工业都市迪尔马基亚 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-3-2.webp` | `chest-shot-2-3-2` |
| 33 | 图片 | 640×360 | 章节收集 · 工业都市迪尔马基亚 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-3-3.webp` | `chest-shot-2-3-3` |
| 34 | 图片 | 640×360 | 章节收集 · 雷鸣山 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-4-1.webp` | `chest-shot-2-4-1` |
| 35 | 图片 | 640×360 | 章节收集 · 雷鸣山 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-4-2.webp` | `chest-shot-2-4-2` |
| 36 | 图片 | 640×360 | 章节收集 · 雷鸣山 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-4-3.webp` | `chest-shot-2-4-3` |
| 37 | 图片 | 640×360 | 章节收集 · 雷鸣山 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-4-4.webp` | `chest-shot-2-4-4` |
| 38 | 图片 | 640×360 | 章节收集 · 莫布里兹飞空艇工厂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-5-1.webp` | `chest-shot-2-5-1` |
| 39 | 图片 | 640×360 | 章节收集 · 莫布里兹飞空艇工厂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-5-2.webp` | `chest-shot-2-5-2` |
| 40 | 图片 | 640×360 | 章节收集 · 莫布里兹飞空艇工厂 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-5-3.webp` | `chest-shot-2-5-3` |
| 41 | 图片 | 640×360 | 章节收集 · 莫布里兹飞空艇工厂 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-5-4.webp` | `chest-shot-2-5-4` |
| 42 | 图片 | 640×360 | 章节收集 · 造船厂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-6-1.webp` | `chest-shot-2-6-1` |
| 43 | 图片 | 640×360 | 章节收集 · 造船厂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-6-2.webp` | `chest-shot-2-6-2` |
| 44 | 占位框 | 640×360 | 章节收集 · 第2章开头的海滩 第 1 个 | — | **待补** | `chest-shot-2-7-1.jpg（.png / .webp 也行）` |
| 45 | 占位框 | 640×360 | 章节收集 · 第2章开头的海滩 第 2 个 | — | **待补** | `chest-shot-2-7-2.jpg（.png / .webp 也行）` |
| 46 | 图片 | 640×360 | 章节收集 ·  第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-1.webp` | `field-shot-2-1-1` |
| 47 | 图片 | 640×360 | 章节收集 ·  第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-2.webp` | `field-shot-2-1-2` |
| 48 | 图片 | 640×360 | 章节收集 ·  第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-3.webp` | `field-shot-2-1-3` |
| 49 | 图片 | 640×360 | 章节收集 ·  第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-4.webp` | `field-shot-2-1-4` |
| 50 | 图片 | 640×360 | 章节收集 ·  第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-5.webp` | `field-shot-2-1-5` |
| 51 | 图片 | 640×360 | 章节收集 ·  第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-6.webp` | `field-shot-2-1-6` |
| 52 | 图片 | 640×360 | 章节收集 ·  第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-7.webp` | `field-shot-2-1-7` |
| 53 | 图片 | 640×360 | 章节收集 ·  第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-8.webp` | `field-shot-2-1-8` |
| 54 | 图片 | 640×360 | 章节收集 · 工业都市迪尔马基亚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-1-1.webp` | `slate-shot-2-1-1` |
| 55 | 图片 | 640×360 | 章节收集 · 工业都市迪尔马基亚 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-1-2.webp` | `slate-shot-2-1-2` |
| 56 | 图片 | 640×360 | 章节收集 · 造船厂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-2-1.webp` | `slate-shot-2-2-1` |
| 57 | 图片 | 640×360 | 章节收集 · 造船厂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-2-2.webp` | `slate-shot-2-2-2` |
| 58 | 图片 | 640×360 | 章节收集 · 雷鸣山 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-3-1.webp` | `slate-shot-2-3-1` |
| 59 | 图片 | 640×360 | 章节收集 · 雷鸣山 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-3-2.webp` | `slate-shot-2-3-2` |
| 60 | 图片 | 640×360 | 章节收集 · 雷鸣山 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-3-3.webp` | `slate-shot-2-3-3` |
| 61 | 图片 | 640×360 | 章节收集 · 矮人的工坊 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-4-1.webp` | `slate-shot-2-4-1` |
| 62 | 图片 | 640×360 | 章节收集 · 矮人的工坊 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-4-2.webp` | `slate-shot-2-4-2` |
| 63 | 图片 | 640×360 | 章节收集 · 莫布里兹飞空艇工厂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-5-1.webp` | `slate-shot-2-5-1` |
| 64 | 图片 | 640×360 | 章节收集 · 莫布里兹飞空艇工厂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-5-2.webp` | `slate-shot-2-5-2` |
| 65 | 图片 | 640×360 | 章节收集 · 莫布里兹飞空艇工厂 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-5-3.webp` | `slate-shot-2-5-3` |
| 66 | 图片 | 640×360 | 章节收集 · 风之神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-6-1.webp` | `slate-shot-2-6-1` |
| 67 | 图片 | 640×360 | 章节收集 · 风之神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-6-2.webp` | `slate-shot-2-6-2` |
| 68 | 图片 | 640×360 | 章节收集 · 风之神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-6-3.webp` | `slate-shot-2-6-3` |
| 69 | 图片 | 1200×675 | 本章速查 | 第 2 章 · 章节场景 | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-2.jpg` | `chapter-2-route` |

## 第 3 章 · 水都的守护者们（`chapter-3.html`，83 处，83 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 960×540 | 目标时间线 · 第 01 步 前往水都奥尔德里昂 | 第 01 步 · 前往水都奥尔德里昂 | 官方图（© SQUARE ENIX · PS Store HK（官方截图）） `images/external/ps/ps-02.jpg` | `step-3-01` |
| 2 | 图片 | 960×540 | 目标时间线 · 第 02 步 在水都奥尔德里昂收集情报1/2 | 第 02 步 · 在水都奥尔德里昂收集情报（1/2） | 官方图（© SQUARE ENIX · PS Store HK（官方截图）） `images/external/ps/ps-02.jpg` | `step-3-02` |
| 3 | 图片 | 960×540 | 目标时间线 · 第 03 步 在水都奥尔德里昂收集情报2/2 | 第 03 步 · 在水都奥尔德里昂收集情报（2/2） | 官方图（© SQUARE ENIX · PS Store HK（官方截图）） `images/external/ps/ps-02.jpg` | `step-3-03` |
| 4 | 图片 | 960×540 | 目标时间线 · 第 04 步 与水之守护者对话 | 第 04 步 · 与水之守护者对话 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p22-16-16.jpg` | `step-3-04` |
| 5 | 图片 | 960×540 | 目标时间线 · 第 05 步 前往水之洞窟 | 第 05 步 · 前往水之洞窟 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch3-19-952ecabc.webp` | `step-3-05` |
| 6 | 图片 | 960×540 | 目标时间线 · 第 06 步 在水之洞窟救出水之巫女 | 第 06 步 · 在水之洞窟救出水之巫女 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch3-19-952ecabc.webp` | `step-3-06` |
| 7 | 图片 | 960×540 | 目标时间线 · 第 07 步 前往水都奥尔德里昂 | 第 07 步 · 前往水都奥尔德里昂 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p24-04-36.jpg` | `step-3-07` |
| 8 | 图片 | 960×540 | 目标时间线 · 第 08 步 与露露卡一同净化被污染的水1/3 | 第 08 步 · 与露露卡一同净化被污染的水（1/3） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p25-02-38.jpg` | `step-3-08` |
| 9 | 图片 | 960×540 | 目标时间线 · 第 09 步 与露露卡一同净化被污染的水2/3 | 第 09 步 · 与露露卡一同净化被污染的水（2/3） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p25-08-44.jpg` | `step-3-09` |
| 10 | 图片 | 960×540 | 目标时间线 · 第 10 步 与露露卡一同净化被污染的水3/3 | 第 10 步 · 与露露卡一同净化被污染的水（3/3） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p25-09-45.jpg` | `step-3-10` |
| 11 | 图片 | 960×540 | 目标时间线 · 第 11 步 前往奥尔德里昂旧市区 | 第 11 步 · 前往奥尔德里昂旧市区 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p25-10-46.jpg` | `step-3-11` |
| 12 | 图片 | 960×540 | 目标时间线 · 第 12 步 打倒袭击旧市区的魔物 | 第 12 步 · 打倒袭击旧市区的魔物 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p25-16-52.jpg` | `step-3-12` |
| 13 | 图片 | 960×540 | 目标时间线 · 第 13 步 与露露卡一同净化被污染的水 | 第 13 步 · 与露露卡一同净化被污染的水 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p25-03-39.jpg` | `step-3-13` |
| 14 | 图片 | 960×540 | 目标时间线 · 第 14 步 穿过水之洞窟前往多尔湖1/2 | 第 14 步 · 穿过水之洞窟前往多尔湖（1/2） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch3-20-127574f2.webp` | `step-3-14` |
| 15 | 图片 | 960×540 | 目标时间线 · 第 15 步 穿过水之洞窟前往多尔湖2/2 | 第 15 步 · 穿过水之洞窟前往多尔湖（2/2） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch3-20-127574f2.webp` | `step-3-15` |
| 16 | 图片 | 960×540 | 目标时间线 · 第 16 步 前往水都奥尔德里昂 | 第 16 步 · 前往水都奥尔德里昂 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p28-07-68.jpg` | `step-3-16` |
| 17 | 图片 | 960×540 | 目标时间线 · 第 17 步 在水都奥尔德里昂的旅店留宿 | 第 17 步 · 在水都奥尔德里昂的旅店留宿 | 攻略站图（截图：Game8（英文界面）） `images/external/game8co/step-3-17-inn.webp` | `step-3-17` |
| 18 | 图片 | 960×540 | 目标时间线 · 第 18 步 前往瀑布回廊 | 第 18 步 · 前往瀑布回廊 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch3-25-2a21c3a3.webp` | `step-3-18` |
| 19 | 图片 | 960×540 | 目标时间线 · 第 19 步 前往瀑布回廊的祭坛 | 第 19 步 · 前往瀑布回廊的祭坛 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch3-26-063318b4.webp` | `step-3-19` |
| 20 | 图片 | 960×540 | 目标时间线 · 第 20 步 前往守护者海角 | 第 20 步 · 前往守护者海角 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch3-32-eb627619.webp` | `step-3-20` |
| 21 | 图片 | 960×540 | 目标时间线 · 第 21 步 前往水之神殿 | 第 21 步 · 前往水之神殿 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch3-33-ceea2667.webp` | `step-3-21` |
| 22 | 图片 | 960×540 | 目标时间线 · 第 22 步 前往水之神殿最深处 | 第 22 步 · 前往水之神殿最深处 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch3-33-ceea2667.webp` | `step-3-22` |
| 23 | 图片 | 960×540 | 目标时间线 · 第 23 步 前往水都奥尔德里昂 | 第 23 步 · 前往水都奥尔德里昂 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p33-01-133.jpg` | `step-3-23` |
| 24 | 图片 | 960×540 | 目标时间线 · 第 24 步 追上阿尔莎 | 第 24 步 · 追上阿尔莎 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p33-02-134.jpg` | `step-3-24` |
| 25 | 图片 | 960×540 | 目标时间线 · 第 25 步 从奥尔德里昂东南方港口前往佐尔达多大陆 | 第 25 步 · 从奥尔德里昂东南方港口前往佐尔达多大陆 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p33-06-138.jpg` | `step-3-25` |
| 26 | 图片 | 800×450 | 本章首领与关键战 · 海浪罗普罗斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-wave-ropros.webp` | `boss-wave-ropros` |
| 27 | 图片 | 800×450 | 本章首领与关键战 · 水龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch3-2.webp` | `boss-ch3-2` |
| 28 | 图片 | 800×450 | 本章首领与关键战 · 利维亚桑 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-leviathan.webp` | `boss-leviathan` |
| 29 | 图片 | 800×450 | 本章首领与关键战 · 水华之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-veritas-water.webp` | `boss-veritas-water` |
| 30 | 图片 | 640×360 | 章节收集 · 阿穆尔镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-1-1.webp` | `chest-shot-3-1-1` |
| 31 | 图片 | 640×360 | 章节收集 · 阿穆尔镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-1-2.webp` | `chest-shot-3-1-2` |
| 32 | 图片 | 640×360 | 章节收集 · 阿穆尔镇 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-1-3.webp` | `chest-shot-3-1-3` |
| 33 | 图片 | 640×360 | 章节收集 · 奥尔德里昂旧市区 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-2-1.webp` | `chest-shot-3-2-1` |
| 34 | 图片 | 640×360 | 章节收集 · 奥尔德里昂旧市区 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-2-2.webp` | `chest-shot-3-2-2` |
| 35 | 图片 | 640×360 | 章节收集 · 奥尔德里昂旧市区 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-2-3.webp` | `chest-shot-3-2-3` |
| 36 | 图片 | 640×360 | 章节收集 · 瀑布回廊 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-3-1.webp` | `chest-shot-3-3-1` |
| 37 | 图片 | 640×360 | 章节收集 · 瀑布回廊 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-3-2.webp` | `chest-shot-3-3-2` |
| 38 | 图片 | 640×360 | 章节收集 · 瀑布回廊 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-3-3.webp` | `chest-shot-3-3-3` |
| 39 | 图片 | 640×360 | 章节收集 · 瀑布回廊 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-3-4.webp` | `chest-shot-3-3-4` |
| 40 | 图片 | 640×360 | 章节收集 · 瀑布回廊 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-3-5.webp` | `chest-shot-3-3-5` |
| 41 | 图片 | 640×360 | 章节收集 · 水都奥尔德里昂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-4-1.webp` | `chest-shot-3-4-1` |
| 42 | 图片 | 640×360 | 章节收集 · 水都奥尔德里昂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-4-2.webp` | `chest-shot-3-4-2` |
| 43 | 图片 | 640×360 | 章节收集 · 水都奥尔德里昂 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-4-3.webp` | `chest-shot-3-4-3` |
| 44 | 图片 | 640×360 | 章节收集 · 水之洞窟 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-5-1.webp` | `chest-shot-3-5-1` |
| 45 | 图片 | 640×360 | 章节收集 · 水之洞窟 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-5-2.webp` | `chest-shot-3-5-2` |
| 46 | 图片 | 640×360 | 章节收集 · 水之洞窟 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-5-3.webp` | `chest-shot-3-5-3` |
| 47 | 图片 | 640×360 | 章节收集 · 水之洞窟 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-5-4.webp` | `chest-shot-3-5-4` |
| 48 | 图片 | 640×360 | 章节收集 · 水之洞窟 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-5-5.webp` | `chest-shot-3-5-5` |
| 49 | 图片 | 640×360 | 章节收集 · 水之神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-6-1.webp` | `chest-shot-3-6-1` |
| 50 | 图片 | 640×360 | 章节收集 · 水之神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-6-2.webp` | `chest-shot-3-6-2` |
| 51 | 图片 | 640×360 | 章节收集 · 水之神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-6-3.webp` | `chest-shot-3-6-3` |
| 52 | 图片 | 640×360 | 章节收集 · 水之神殿 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-6-4.webp` | `chest-shot-3-6-4` |
| 53 | 图片 | 640×360 | 章节收集 · 水之神殿 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-6-5.webp` | `chest-shot-3-6-5` |
| 54 | 图片 | 640×360 | 章节收集 · 水之神殿 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-6-6.webp` | `chest-shot-3-6-6` |
| 55 | 图片 | 640×360 | 章节收集 ·  第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-1.webp` | `field-shot-3-1-1` |
| 56 | 图片 | 640×360 | 章节收集 ·  第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-2.webp` | `field-shot-3-1-2` |
| 57 | 图片 | 640×360 | 章节收集 ·  第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-3.webp` | `field-shot-3-1-3` |
| 58 | 图片 | 640×360 | 章节收集 ·  第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-4.webp` | `field-shot-3-1-4` |
| 59 | 图片 | 640×360 | 章节收集 ·  第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-5.webp` | `field-shot-3-1-5` |
| 60 | 图片 | 640×360 | 章节收集 ·  第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-6.webp` | `field-shot-3-1-6` |
| 61 | 图片 | 640×360 | 章节收集 ·  第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-7.webp` | `field-shot-3-1-7` |
| 62 | 图片 | 640×360 | 章节收集 ·  第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-8.webp` | `field-shot-3-1-8` |
| 63 | 图片 | 640×360 | 章节收集 ·  第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-9.webp` | `field-shot-3-1-9` |
| 64 | 图片 | 640×360 | 章节收集 ·  第 10 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-10.webp` | `field-shot-3-1-10` |
| 65 | 图片 | 640×360 | 章节收集 ·  第 11 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-11.webp` | `field-shot-3-1-11` |
| 66 | 图片 | 640×360 | 章节收集 ·  第 12 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-12.webp` | `field-shot-3-1-12` |
| 67 | 图片 | 640×360 | 章节收集 ·  第 13 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-13.webp` | `field-shot-3-1-13` |
| 68 | 图片 | 640×360 | 章节收集 · 水都奥尔德里昂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-1-1.webp` | `slate-shot-3-1-1` |
| 69 | 图片 | 640×360 | 章节收集 · 水都奥尔德里昂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-1-2.webp` | `slate-shot-3-1-2` |
| 70 | 图片 | 640×360 | 章节收集 · 水都奥尔德里昂 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-1-3.webp` | `slate-shot-3-1-3` |
| 71 | 图片 | 640×360 | 章节收集 · 水都奥尔德里昂 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-1-4.webp` | `slate-shot-3-1-4` |
| 72 | 图片 | 640×360 | 章节收集 · 水之洞窟 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-2-1.webp` | `slate-shot-3-2-1` |
| 73 | 图片 | 640×360 | 章节收集 · 水之洞窟 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-2-2.webp` | `slate-shot-3-2-2` |
| 74 | 图片 | 640×360 | 章节收集 · 水之洞窟 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-2-3.webp` | `slate-shot-3-2-3` |
| 75 | 图片 | 640×360 | 章节收集 · 瀑布回廊 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-3-1.webp` | `slate-shot-3-3-1` |
| 76 | 图片 | 640×360 | 章节收集 · 瀑布回廊 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-3-2.webp` | `slate-shot-3-3-2` |
| 77 | 图片 | 640×360 | 章节收集 · 瀑布回廊 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-3-3.webp` | `slate-shot-3-3-3` |
| 78 | 图片 | 640×360 | 章节收集 · 水之神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-4-1.webp` | `slate-shot-3-4-1` |
| 79 | 图片 | 640×360 | 章节收集 · 水之神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-4-2.webp` | `slate-shot-3-4-2` |
| 80 | 图片 | 640×360 | 章节收集 · 水之神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-4-3.webp` | `slate-shot-3-4-3` |
| 81 | 图片 | 640×360 | 章节收集 · 阿穆尔镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-5-1.webp` | `slate-shot-3-5-1` |
| 82 | 图片 | 640×360 | 章节收集 · 阿穆尔镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-5-2.webp` | `slate-shot-3-5-2` |
| 83 | 图片 | 1200×675 | 本章速查 | 第 3 章 · 章节场景 | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-3.jpg` | `chapter-3-route` |

## 第 4 章 · 向这面旗帜起誓（`chapter-4.html`，86 处，86 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 960×540 | 目标时间线 · 第 01 步 前往摩组尔站 | 第 01 步 · 前往摩组尔站 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-02-309d783e.webp` | `step-4-01` |
| 2 | 图片 | 960×540 | 目标时间线 · 第 02 步 搭火车前往帝都 | 第 02 步 · 搭火车前往帝都 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-46-a33dbdb9.webp` | `step-4-02` |
| 3 | 图片 | 960×540 | 目标时间线 · 第 03 步 与伙伴们对话1/4 | 第 03 步 · 与伙伴们对话（1/4） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p34-07-7.jpg` | `step-4-03` |
| 4 | 图片 | 960×540 | 目标时间线 · 第 04 步 与伙伴们对话2/4 | 第 04 步 · 与伙伴们对话（2/4） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p34-08-8.jpg` | `step-4-04` |
| 5 | 图片 | 960×540 | 目标时间线 · 第 05 步 与伙伴们对话3/4 | 第 05 步 · 与伙伴们对话（3/4） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p34-09-9.jpg` | `step-4-05` |
| 6 | 图片 | 960×540 | 目标时间线 · 第 06 步 与伙伴们对话4/4 | 第 06 步 · 与伙伴们对话（4/4） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p34-10-10.jpg` | `step-4-06` |
| 7 | 图片 | 960×540 | 目标时间线 · 第 07 步 逃离帝国兵 | 第 07 步 · 逃离帝国兵 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-06-40824aa6.webp` | `step-4-07` |
| 8 | 图片 | 960×540 | 目标时间线 · 第 08 步 前往帝都佐尔达多 | 第 08 步 · 前往帝都佐尔达多 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-46-a33dbdb9.webp` | `step-4-08` |
| 9 | 图片 | 960×540 | 目标时间线 · 第 09 步 在帝都佐尔达多收集情报 | 第 09 步 · 在帝都佐尔达多收集情报 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-46-a33dbdb9.webp` | `step-4-09` |
| 10 | 图片 | 960×540 | 目标时间线 · 第 10 步 在帝都佐尔达多的巷子里集合 | 第 10 步 · 在帝都佐尔达多的巷子里集合 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-46-a33dbdb9.webp` | `step-4-10` |
| 11 | 图片 | 960×540 | 目标时间线 · 第 11 步 前进地下隧道 | 第 11 步 · 前进地下隧道 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-10-8801fa21.webp` | `step-4-11` |
| 12 | 图片 | 960×540 | 目标时间线 · 第 12 步 向反叛军士兵们打听杰科的事1/4 | 第 12 步 · 向反叛军士兵们打听杰科的事（1/4） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-15-ff595b27.webp` | `step-4-12` |
| 13 | 图片 | 960×540 | 目标时间线 · 第 13 步 向反叛军士兵们打听杰科的事2/4 | 第 13 步 · 向反叛军士兵们打听杰科的事（2/4） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-31-cce980e3.webp` | `step-4-13` |
| 14 | 图片 | 960×540 | 目标时间线 · 第 14 步 向反叛军士兵们打听杰科的事3/4 | 第 14 步 · 向反叛军士兵们打听杰科的事（3/4） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-31-cce980e3.webp` | `step-4-14` |
| 15 | 图片 | 960×540 | 目标时间线 · 第 15 步 向反叛军士兵们打听杰科的事4/4 | 第 15 步 · 向反叛军士兵们打听杰科的事（4/4） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-31-cce980e3.webp` | `step-4-15` |
| 16 | 图片 | 960×540 | 目标时间线 · 第 16 步 将想法告诉杰科 | 第 16 步 · 将想法告诉杰科 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-31-cce980e3.webp` | `step-4-16` |
| 17 | 图片 | 960×540 | 目标时间线 · 第 17 步 在反叛军基地的旅店留宿 | 第 17 步 · 在反叛军基地的旅店留宿 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-14-af8e3c78.webp` | `step-4-17` |
| 18 | 图片 | 960×540 | 目标时间线 · 第 18 步 前往兵器工厂 | 第 18 步 · 前往兵器工厂 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-16-9ea705a0.webp` | `step-4-18` |
| 19 | 图片 | 960×540 | 目标时间线 · 第 19 步 前往兵器工厂最深处 | 第 19 步 · 前往兵器工厂最深处 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-16-9ea705a0.webp` | `step-4-19` |
| 20 | 图片 | 960×540 | 目标时间线 · 第 20 步 前往反叛军基地 | 第 20 步 · 前往反叛军基地 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-30-2516545f.webp` | `step-4-20` |
| 21 | 图片 | 960×540 | 目标时间线 · 第 21 步 准备就绪后，前往杰科的房间 | 第 21 步 · 准备就绪后，前往杰科的房间 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-31-cce980e3.webp` | `step-4-21` |
| 22 | 图片 | 960×540 | 目标时间线 · 第 22 步 从地下隧道入侵佐尔达多城 | 第 22 步 · 从地下隧道入侵佐尔达多城 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-46-a33dbdb9.webp` | `step-4-22` |
| 23 | 图片 | 960×540 | 目标时间线 · 第 23 步 在地牢里救出榭拉皇太子 | 第 23 步 · 在地牢里救出榭拉皇太子 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-33-d0b20018.webp` | `step-4-23` |
| 24 | 图片 | 960×540 | 目标时间线 · 第 24 步 前往王座与索泽皇帝对峙 | 第 24 步 · 前往王座与索泽皇帝对峙 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-43-3afe2bde.webp` | `step-4-24` |
| 25 | 图片 | 960×540 | 目标时间线 · 第 25 步 登上佐尔达多城的顶楼升起旗子 | 第 25 步 · 登上佐尔达多城的顶楼升起旗子 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch4-46-a33dbdb9.webp` | `step-4-25` |
| 26 | 图片 | 960×540 | 目标时间线 · 第 26 步 搭乘企业号击败拉扎罗夫 | 第 26 步 · 搭乘企业号击败拉扎罗夫 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p41-05-119.jpg` | `step-4-26` |
| 27 | 图片 | 800×450 | 本章首领与关键战 · 劫火之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-veritas-flame.webp` | `boss-veritas-flame` |
| 28 | 图片 | 800×450 | 本章首领与关键战 · 埃文 | — | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p40-01-107.jpg` | `boss-ch4-2` |
| 29 | 图片 | 800×450 | 本章首领与关键战 · 拉扎罗夫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-lazharov.webp` | `boss-lazharov` |
| 30 | 图片 | 800×450 | 本章首领与关键战 · 佐尔达多皇帝 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-zoldaad-emperor.webp` | `boss-zoldaad-emperor` |
| 31 | 图片 | 800×450 | 本章首领与关键战 · 饿鬼 Ver5 再战 | — | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p41-02-116.jpg` | `boss-ch4-5` |
| 32 | 图片 | 800×450 | 本章首领与关键战 · 实验体 9 号 | — | 攻略站图（截图：Game8（英文界面）） `images/external/game8co/boss-ch4-6-test-subject.webp` | `boss-ch4-6` |
| 33 | 图片 | 800×450 | 本章首领与关键战 · 999 号 | — | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p41-04-118.jpg` | `boss-ch4-7` |
| 34 | 图片 | 640×360 | 章节收集 · 兵器工厂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-1-1.webp` | `chest-shot-4-1-1` |
| 35 | 图片 | 640×360 | 章节收集 · 兵器工厂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-1-2.webp` | `chest-shot-4-1-2` |
| 36 | 图片 | 640×360 | 章节收集 · 兵器工厂 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-1-3.webp` | `chest-shot-4-1-3` |
| 37 | 图片 | 640×360 | 章节收集 · 兵器工厂 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-1-4.webp` | `chest-shot-4-1-4` |
| 38 | 图片 | 640×360 | 章节收集 · 地牢 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-2-1.webp` | `chest-shot-4-2-1` |
| 39 | 图片 | 640×360 | 章节收集 · 地牢 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-2-2.webp` | `chest-shot-4-2-2` |
| 40 | 图片 | 640×360 | 章节收集 · 地牢 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-2-3.webp` | `chest-shot-4-2-3` |
| 41 | 图片 | 640×360 | 章节收集 · 地牢 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-2-4.webp` | `chest-shot-4-2-4` |
| 42 | 图片 | 640×360 | 章节收集 · 地下隧道 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-3-1.webp` | `chest-shot-4-3-1` |
| 43 | 图片 | 640×360 | 章节收集 · 地下隧道 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-3-2.webp` | `chest-shot-4-3-2` |
| 44 | 图片 | 640×360 | 章节收集 · 地下隧道 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-3-3.webp` | `chest-shot-4-3-3` |
| 45 | 图片 | 640×360 | 章节收集 · 地下隧道 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-3-4.webp` | `chest-shot-4-3-4` |
| 46 | 图片 | 640×360 | 章节收集 · 地下隧道 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-3-5.webp` | `chest-shot-4-3-5` |
| 47 | 图片 | 640×360 | 章节收集 · 帝都居住区 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-4-1.webp` | `chest-shot-4-4-1` |
| 48 | 图片 | 640×360 | 章节收集 · 帝都佐尔达多 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-5-1.webp` | `chest-shot-4-5-1` |
| 49 | 图片 | 640×360 | 章节收集 · 反叛军的基地 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-6-1.webp` | `chest-shot-4-6-1` |
| 50 | 图片 | 640×360 | 章节收集 · 反叛军的基地 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-6-2.webp` | `chest-shot-4-6-2` |
| 51 | 图片 | 640×360 | 章节收集 · 反叛军的基地 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-6-3.webp` | `chest-shot-4-6-3` |
| 52 | 图片 | 640×360 | 章节收集 · 佐尔达多城 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-7-1.webp` | `chest-shot-4-7-1` |
| 53 | 图片 | 640×360 | 章节收集 · 佐尔达多城 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-7-2.webp` | `chest-shot-4-7-2` |
| 54 | 图片 | 640×360 | 章节收集 · 佐尔达多城 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-7-3.webp` | `chest-shot-4-7-3` |
| 55 | 图片 | 640×360 | 章节收集 · 佐尔达多城 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-7-4.webp` | `chest-shot-4-7-4` |
| 56 | 图片 | 640×360 | 章节收集 ·  第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-1.webp` | `field-shot-4-1-1` |
| 57 | 图片 | 640×360 | 章节收集 ·  第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-2.webp` | `field-shot-4-1-2` |
| 58 | 图片 | 640×360 | 章节收集 ·  第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-3.webp` | `field-shot-4-1-3` |
| 59 | 图片 | 640×360 | 章节收集 ·  第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-4.webp` | `field-shot-4-1-4` |
| 60 | 图片 | 640×360 | 章节收集 ·  第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-5.webp` | `field-shot-4-1-5` |
| 61 | 图片 | 640×360 | 章节收集 ·  第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-6.webp` | `field-shot-4-1-6` |
| 62 | 图片 | 640×360 | 章节收集 ·  第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-7.webp` | `field-shot-4-1-7` |
| 63 | 图片 | 640×360 | 章节收集 ·  第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-8.webp` | `field-shot-4-1-8` |
| 64 | 图片 | 640×360 | 章节收集 ·  第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-9.webp` | `field-shot-4-1-9` |
| 65 | 图片 | 640×360 | 章节收集 ·  第 10 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-10.webp` | `field-shot-4-1-10` |
| 66 | 图片 | 640×360 | 章节收集 ·  第 11 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-11.webp` | `field-shot-4-1-11` |
| 67 | 图片 | 640×360 | 章节收集 ·  第 12 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-12.webp` | `field-shot-4-1-12` |
| 68 | 图片 | 640×360 | 章节收集 ·  第 13 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-13.webp` | `field-shot-4-1-13` |
| 69 | 图片 | 640×360 | 章节收集 ·  第 14 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-14.webp` | `field-shot-4-1-14` |
| 70 | 图片 | 640×360 | 章节收集 · 竞技场 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-1-1.webp` | `slate-shot-4-1-1` |
| 71 | 图片 | 640×360 | 章节收集 · 摩组尔站 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-2-1.webp` | `slate-shot-4-2-1` |
| 72 | 图片 | 640×360 | 章节收集 · 地下隧道 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-3-1.webp` | `slate-shot-4-3-1` |
| 73 | 图片 | 640×360 | 章节收集 · 地下隧道 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-3-2.webp` | `slate-shot-4-3-2` |
| 74 | 图片 | 640×360 | 章节收集 · 反叛军的基地 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-4-1.webp` | `slate-shot-4-4-1` |
| 75 | 图片 | 640×360 | 章节收集 · 反叛军的基地 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-4-2.webp` | `slate-shot-4-4-2` |
| 76 | 图片 | 640×360 | 章节收集 · 兵器工厂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-5-1.webp` | `slate-shot-4-5-1` |
| 77 | 图片 | 640×360 | 章节收集 · 兵器工厂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-5-2.webp` | `slate-shot-4-5-2` |
| 78 | 图片 | 640×360 | 章节收集 · 地牢 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-6-1.webp` | `slate-shot-4-6-1` |
| 79 | 图片 | 640×360 | 章节收集 · 地牢 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-6-2.webp` | `slate-shot-4-6-2` |
| 80 | 图片 | 640×360 | 章节收集 · 佐尔达多城 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-7-1.webp` | `slate-shot-4-7-1` |
| 81 | 图片 | 640×360 | 章节收集 · 佐尔达多城 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-7-2.webp` | `slate-shot-4-7-2` |
| 82 | 图片 | 640×360 | 章节收集 · 佐尔达多城前广场 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-8-1.webp` | `slate-shot-4-8-1` |
| 83 | 图片 | 640×360 | 章节收集 · 帝都居住区 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-9-1.webp` | `slate-shot-4-9-1` |
| 84 | 图片 | 640×360 | 章节收集 · 贫民窟 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-10-1.webp` | `slate-shot-4-10-1` |
| 85 | 图片 | 640×360 | 章节收集 · 帝都前车站 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-11-1.webp` | `slate-shot-4-11-1` |
| 86 | 图片 | 1200×675 | 本章速查 | 第 4 章 · 章节场景 | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-4.jpg` | `chapter-4-route` |

## 第 5 章 · 时间留下的伤痕（`chapter-5.html`，107 处，106 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 960×540 | 目标时间线 · 第 01 步 去搭乘停在帝都附近原野上的飞空艇 | 第 01 步 · 去搭乘停在帝都附近原野上的飞空艇 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p42-08-8.jpg` | `step-5-01` |
| 2 | 图片 | 960×540 | 目标时间线 · 第 02 步 在搭乘飞空艇的状态下移动到飞空艇内部 | 第 02 步 · 在搭乘飞空艇的状态下移动到飞空艇内部 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p43-01-10.jpg` | `step-5-02` |
| 3 | 图片 | 960×540 | 目标时间线 · 第 03 步 用飞空艇的雷达寻找魔道都市密西迪亚 | 第 03 步 · 用飞空艇的雷达寻找魔道都市密西迪亚 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-11-c316f722.webp` | `step-5-03` |
| 4 | 图片 | 960×540 | 目标时间线 · 第 04 步 前往樱的家 | 第 04 步 · 前往樱的家 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p44-08-25.jpg` | `step-5-04` |
| 5 | 图片 | 960×540 | 目标时间线 · 第 05 步 前往恢复药工厂 | 第 05 步 · 前往恢复药工厂 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p44-13-30.jpg` | `step-5-05` |
| 6 | 图片 | 960×540 | 目标时间线 · 第 06 步 前往苏尼乌村 | 第 06 步 · 前往苏尼乌村 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-31-95f745c8.webp` | `step-5-06` |
| 7 | 图片 | 960×540 | 目标时间线 · 第 07 步 前往无名古城 | 第 07 步 · 前往无名古城 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-37-1549e6f0.webp` | `step-5-07` |
| 8 | 图片 | 960×540 | 目标时间线 · 第 08 步 前往无名古城最深处 | 第 08 步 · 前往无名古城最深处 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-37-1549e6f0.webp` | `step-5-08` |
| 9 | 图片 | 960×540 | 目标时间线 · 第 09 步 在无名古城打倒第1名仆人（共2名） | 第 09 步 · 在无名古城打倒第1名仆人 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-37-1549e6f0.webp` | `step-5-09` |
| 10 | 图片 | 960×540 | 目标时间线 · 第 10 步 在无名古城打倒第2名仆人（共2名） | 第 10 步 · 在无名古城打倒第2名仆人 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-37-1549e6f0.webp` | `step-5-10` |
| 11 | 图片 | 960×540 | 目标时间线 · 第 11 步 前往无名古城最深处 | 第 11 步 · 前往无名古城最深处 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-37-1549e6f0.webp` | `step-5-11` |
| 12 | 图片 | 960×540 | 目标时间线 · 第 12 步 前往位于密西迪亚西北方向的魔道图书馆 | 第 12 步 · 前往位于密西迪亚西北方向的魔道图书馆 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-47-8ba2a0fd.webp` | `step-5-12` |
| 13 | 图片 | 960×540 | 目标时间线 · 第 13 步 在魔道图书馆打倒书籍魔物（阶段1，共5只） | 第 13 步 · 在魔道图书馆打倒书籍魔物 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-47-8ba2a0fd.webp` | `step-5-13` |
| 14 | 图片 | 960×540 | 目标时间线 · 第 14 步 在魔道图书馆打倒书籍魔物（阶段2，共5只） | 第 14 步 · 在魔道图书馆打倒书籍魔物 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-47-8ba2a0fd.webp` | `step-5-14` |
| 15 | 图片 | 960×540 | 目标时间线 · 第 15 步 在魔道图书馆打倒书籍魔物（2/5） | 第 15 步 · 在魔道图书馆打倒书籍魔物 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-47-8ba2a0fd.webp` | `step-5-15` |
| 16 | 图片 | 960×540 | 目标时间线 · 第 16 步 在魔道图书馆打倒书籍魔物（3/5） | 第 16 步 · 在魔道图书馆打倒书籍魔物 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-47-8ba2a0fd.webp` | `step-5-16` |
| 17 | 图片 | 960×540 | 目标时间线 · 第 17 步 在魔道图书馆打倒书籍魔物（4/5） | 第 17 步 · 在魔道图书馆打倒书籍魔物 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-47-8ba2a0fd.webp` | `step-5-17` |
| 18 | 图片 | 960×540 | 目标时间线 · 第 18 步 前往禁书库取得魔道书 | 第 18 步 · 前往禁书库取得魔道书 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p47-10-73.jpg` | `step-5-18` |
| 19 | 图片 | 960×540 | 目标时间线 · 第 19 步 前往魔人菲娜的精神世界 | 第 19 步 · 前往魔人菲娜的精神世界 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-59-286f1ebd.webp` | `step-5-19` |
| 20 | 图片 | 960×540 | 目标时间线 · 第 20 步 在精神世界中寻找菲娜 | 第 20 步 · 在精神世界中寻找菲娜 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-77-286f1ebd.webp` | `step-5-20` |
| 21 | 图片 | 960×540 | 目标时间线 · 第 21 步 追上魔人菲娜 | 第 21 步 · 追上魔人菲娜 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p48-12-86.jpg` | `step-5-21` |
| 22 | 图片 | 960×540 | 目标时间线 · 第 22 步 调查精神世界的门 | 第 22 步 · 调查精神世界的门 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-77-286f1ebd.webp` | `step-5-22` |
| 23 | 图片 | 960×540 | 目标时间线 · 第 23 步 调查四周 | 第 23 步 · 调查四周 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p48-14-88.jpg` | `step-5-23` |
| 24 | 图片 | 960×540 | 目标时间线 · 第 24 步 回到原本的世界 | 第 24 步 · 回到原本的世界 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p48-15-89.jpg` | `step-5-24` |
| 25 | 图片 | 960×540 | 目标时间线 · 第 25 步 前往密西迪亚塔 | 第 25 步 · 前往密西迪亚塔 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-67-8408d31f.webp` | `step-5-25` |
| 26 | 图片 | 960×540 | 目标时间线 · 第 26 步 前往密西迪亚塔顶层 | 第 26 步 · 前往密西迪亚塔顶层 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-67-8408d31f.webp` | `step-5-26` |
| 27 | 图片 | 960×540 | 目标时间线 · 第 27 步 前往魔人菲娜的精神世界 | 第 27 步 · 前往魔人菲娜的精神世界 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-77-286f1ebd.webp` | `step-5-27` |
| 28 | 图片 | 960×540 | 目标时间线 · 第 28 步 探索精神世界的其他区域 | 第 28 步 · 探索精神世界的其他区域 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-77-286f1ebd.webp` | `step-5-28` |
| 29 | 图片 | 960×540 | 目标时间线 · 第 29 步 沿着新的记忆之路前进 | 第 29 步 · 沿着新的记忆之路前进 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p49-05-96.jpg` | `step-5-29` |
| 30 | 图片 | 960×540 | 目标时间线 · 第 30 步 前往赫斯的基地 | 第 30 步 · 前往赫斯的基地 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p50-03-100.jpg` | `step-5-30` |
| 31 | 图片 | 960×540 | 目标时间线 · 第 31 步 前往常暗之维利亚斯的据点 | 第 31 步 · 前往常暗之维利亚斯的据点 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p50-06-103.jpg` | `step-5-31` |
| 32 | 图片 | 960×540 | 目标时间线 · 第 32 步 与维利亚斯等人对话1/7 | 第 32 步 · 与维利亚斯等人对话（1/7） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p50-08-105.jpg` | `step-5-32` |
| 33 | 图片 | 960×540 | 目标时间线 · 第 33 步 与维利亚斯等人对话2/7 | 第 33 步 · 与维利亚斯等人对话（2/7） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p50-08-105.jpg` | `step-5-33` |
| 34 | 图片 | 960×540 | 目标时间线 · 第 34 步 与维利亚斯等人对话3/7 | 第 34 步 · 与维利亚斯等人对话（3/7） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p50-08-105.jpg` | `step-5-34` |
| 35 | 图片 | 960×540 | 目标时间线 · 第 35 步 与维利亚斯等人对话4/7 | 第 35 步 · 与维利亚斯等人对话（4/7） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p50-08-105.jpg` | `step-5-35` |
| 36 | 图片 | 960×540 | 目标时间线 · 第 36 步 与维利亚斯等人对话5/7 | 第 36 步 · 与维利亚斯等人对话（5/7） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p50-08-105.jpg` | `step-5-36` |
| 37 | 图片 | 960×540 | 目标时间线 · 第 37 步 与维利亚斯等人对话6/7 | 第 37 步 · 与维利亚斯等人对话（6/7） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p50-08-105.jpg` | `step-5-37` |
| 38 | 图片 | 960×540 | 目标时间线 · 第 38 步 与维利亚斯等人对话7/7 | 第 38 步 · 与维利亚斯等人对话（7/7） | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p50-08-105.jpg` | `step-5-38` |
| 39 | 图片 | 960×540 | 目标时间线 · 第 39 步 与常暗之维利亚斯对话 | 第 39 步 · 与常暗之维利亚斯对话 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p50-10-107.jpg` | `step-5-39` |
| 40 | 图片 | 960×540 | 目标时间线 · 第 40 步 调查精神世界的门 | 第 40 步 · 调查精神世界的门 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch5-77-286f1ebd.webp` | `step-5-40` |
| 41 | 图片 | 960×540 | 目标时间线 · 第 41 步 前往最终决战之地 | 第 41 步 · 前往最终决战之地 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p50-15-112.jpg` | `step-5-41` |
| 42 | 图片 | 960×540 | 目标时间线 · 第 42 步 与王土之维利亚斯战斗 | 第 42 步 · 与王土之维利亚斯战斗 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p52-01-122.jpg` | `step-5-42` |
| 43 | 图片 | 960×540 | 目标时间线 · 第 43 步 前往樱的家 | 第 43 步 · 前往樱的家 | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p52-06-127.jpg` | `step-5-43` |
| 44 | 图片 | 960×540 | 目标时间线 · 第 44 步 搭乘飞空艇前往格罗诺亚大陆 | 第 44 步 · 搭乘飞空艇前往格罗诺亚大陆 | 官方图（© SQUARE ENIX · PS Store HK（官方截图）） `images/external/ps/ps-03.jpg` | `step-5-44` |
| 45 | 图片 | 800×450 | 本章首领与关键战 · 魔列车的本体 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch5-1.webp` | `boss-ch5-1` |
| 46 | 图片 | 800×450 | 本章首领与关键战 · 矿地爬虫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch5-2.webp` | `boss-ch5-2` |
| 47 | 图片 | 800×450 | 本章首领与关键战 · 铁巨人 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch5-3.webp` | `boss-ch5-3` |
| 48 | 图片 | 800×450 | 本章首领与关键战 · 液态火焰 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch5-4.webp` | `boss-ch5-4` |
| 49 | 图片 | 800×450 | 本章首领与关键战 · 提丰 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch5-5.webp` | `boss-ch5-5` |
| 50 | 图片 | 800×450 | 本章首领与关键战 · 比布罗斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch5-6.webp` | `boss-ch5-6` |
| 51 | 图片 | 800×450 | 本章首领与关键战 · 魔人菲娜 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-dark-fina.webp` | `boss-dark-fina` |
| 52 | 图片 | 800×450 | 本章首领与关键战 · 王土之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-veritas-earth.webp` | `boss-veritas-earth` |
| 53 | 占位框 | 640×360 | 章节收集 · 岩场洞窟 第 1 个 | — | **待补** | `chest-shot-5-1-1.jpg（.png / .webp 也行）` |
| 54 | 图片 | 640×360 | 章节收集 · 菲娜的精神世界 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-2-1.webp` | `chest-shot-5-2-1` |
| 55 | 图片 | 640×360 | 章节收集 · 菲娜的精神世界 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-2-2.webp` | `chest-shot-5-2-2` |
| 56 | 图片 | 640×360 | 章节收集 · 菲娜的精神世界 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-2-3.webp` | `chest-shot-5-2-3` |
| 57 | 图片 | 640×360 | 章节收集 · 密西迪亚塔 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-3-1.webp` | `chest-shot-5-3-1` |
| 58 | 图片 | 640×360 | 章节收集 · 密西迪亚塔 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-3-2.webp` | `chest-shot-5-3-2` |
| 59 | 图片 | 640×360 | 章节收集 · 密西迪亚塔 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-3-3.webp` | `chest-shot-5-3-3` |
| 60 | 图片 | 640×360 | 章节收集 · 密西迪亚塔 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-3-4.webp` | `chest-shot-5-3-4` |
| 61 | 图片 | 640×360 | 章节收集 · 魔道都市密西迪亚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-4-1.webp` | `chest-shot-5-4-1` |
| 62 | 图片 | 640×360 | 章节收集 · 魔道都市密西迪亚 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-4-2.webp` | `chest-shot-5-4-2` |
| 63 | 图片 | 640×360 | 章节收集 · 魔道都市密西迪亚 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-4-3.webp` | `chest-shot-5-4-3` |
| 64 | 图片 | 640×360 | 章节收集 · 魔道都市密西迪亚 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-4-4.webp` | `chest-shot-5-4-4` |
| 65 | 图片 | 640×360 | 章节收集 · 魔道都市密西迪亚 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-4-5.webp` | `chest-shot-5-4-5` |
| 66 | 图片 | 640×360 | 章节收集 · 魔道图书馆 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-5-1.webp` | `chest-shot-5-5-1` |
| 67 | 图片 | 640×360 | 章节收集 · 魔道图书馆 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-5-2.webp` | `chest-shot-5-5-2` |
| 68 | 图片 | 640×360 | 章节收集 · 魔道图书馆 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-5-3.webp` | `chest-shot-5-5-3` |
| 69 | 图片 | 640×360 | 章节收集 · 魔道图书馆 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-5-4.webp` | `chest-shot-5-5-4` |
| 70 | 图片 | 640×360 | 章节收集 · 魔道图书馆 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-5-5.webp` | `chest-shot-5-5-5` |
| 71 | 图片 | 640×360 | 章节收集 · 苏尼乌村 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-6-1.webp` | `chest-shot-5-6-1` |
| 72 | 图片 | 640×360 | 章节收集 · 苏尼乌村 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-6-2.webp` | `chest-shot-5-6-2` |
| 73 | 图片 | 640×360 | 章节收集 · 苏尼乌村 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-6-3.webp` | `chest-shot-5-6-3` |
| 74 | 图片 | 640×360 | 章节收集 · 苏尼乌村 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-6-4.webp` | `chest-shot-5-6-4` |
| 75 | 图片 | 640×360 | 章节收集 · 苏尼乌村 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-6-5.webp` | `chest-shot-5-6-5` |
| 76 | 图片 | 640×360 | 章节收集 · 无名古城 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-7-1.webp` | `chest-shot-5-7-1` |
| 77 | 图片 | 640×360 | 章节收集 · 无名古城 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-7-2.webp` | `chest-shot-5-7-2` |
| 78 | 图片 | 640×360 | 章节收集 · 无名古城 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-7-3.webp` | `chest-shot-5-7-3` |
| 79 | 图片 | 640×360 | 章节收集 · 无名古城 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-7-4.webp` | `chest-shot-5-7-4` |
| 80 | 图片 | 640×360 | 章节收集 · 无名古城 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-7-5.webp` | `chest-shot-5-7-5` |
| 81 | 图片 | 640×360 | 章节收集 ·  第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-1.webp` | `field-shot-5-1-1` |
| 82 | 图片 | 640×360 | 章节收集 ·  第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-2.webp` | `field-shot-5-1-2` |
| 83 | 图片 | 640×360 | 章节收集 ·  第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-3.webp` | `field-shot-5-1-3` |
| 84 | 图片 | 640×360 | 章节收集 ·  第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-4.webp` | `field-shot-5-1-4` |
| 85 | 图片 | 640×360 | 章节收集 ·  第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-5.webp` | `field-shot-5-1-5` |
| 86 | 图片 | 640×360 | 章节收集 ·  第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-6.webp` | `field-shot-5-1-6` |
| 87 | 图片 | 640×360 | 章节收集 ·  第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-7.webp` | `field-shot-5-1-7` |
| 88 | 图片 | 640×360 | 章节收集 ·  第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-8.webp` | `field-shot-5-1-8` |
| 89 | 图片 | 640×360 | 章节收集 ·  第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-9.webp` | `field-shot-5-1-9` |
| 90 | 图片 | 640×360 | 章节收集 · 魔道都市密西迪亚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-1-1.webp` | `slate-shot-5-1-1` |
| 91 | 图片 | 640×360 | 章节收集 · 魔道都市密西迪亚 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-1-2.webp` | `slate-shot-5-1-2` |
| 92 | 图片 | 640×360 | 章节收集 · 魔道都市密西迪亚 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-1-3.webp` | `slate-shot-5-1-3` |
| 93 | 图片 | 640×360 | 章节收集 · 苏尼乌村 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-2-1.webp` | `slate-shot-5-2-1` |
| 94 | 图片 | 640×360 | 章节收集 · 苏尼乌村 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-2-2.webp` | `slate-shot-5-2-2` |
| 95 | 图片 | 640×360 | 章节收集 · 无名古城 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-3-1.webp` | `slate-shot-5-3-1` |
| 96 | 图片 | 640×360 | 章节收集 · 无名古城 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-3-2.webp` | `slate-shot-5-3-2` |
| 97 | 图片 | 640×360 | 章节收集 · 魔道图书馆 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-4-1.webp` | `slate-shot-5-4-1` |
| 98 | 图片 | 640×360 | 章节收集 · 魔道图书馆 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-4-2.webp` | `slate-shot-5-4-2` |
| 99 | 图片 | 640×360 | 章节收集 · 菲娜的精神世界 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-5-1.webp` | `slate-shot-5-5-1` |
| 100 | 图片 | 640×360 | 章节收集 · 菲娜的精神世界 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-5-2.webp` | `slate-shot-5-5-2` |
| 101 | 图片 | 640×360 | 章节收集 · 菲娜的精神世界 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-5-3.webp` | `slate-shot-5-5-3` |
| 102 | 图片 | 640×360 | 章节收集 · 菲娜的精神世界 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-5-4.webp` | `slate-shot-5-5-4` |
| 103 | 图片 | 640×360 | 章节收集 · 密西迪亚塔 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-6-1.webp` | `slate-shot-5-6-1` |
| 104 | 图片 | 640×360 | 章节收集 · 密西迪亚塔 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-6-2.webp` | `slate-shot-5-6-2` |
| 105 | 图片 | 640×360 | 章节收集 · 密西迪亚塔 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-6-3.webp` | `slate-shot-5-6-3` |
| 106 | 图片 | 640×360 | 章节收集 · 密西迪亚塔 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-6-4.webp` | `slate-shot-5-6-4` |
| 107 | 图片 | 1200×675 | 本章速查 | 第 5 章 · 章节场景 | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-5.jpg` | `chapter-5-route` |

## 第 6 章 · 明镜（`chapter-6.html`，74 处，73 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 960×540 | 目标时间线 · 第 01 步 调查格罗诺亚大陆 | 第 01 步 · 调查格罗诺亚大陆 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch6-01-b5d691fe.webp` | `step-6-01` |
| 2 | 图片 | 960×540 | 目标时间线 · 第 02 步 收集笼罩格罗诺亚大陆的瘴气的情报 | 第 02 步 · 收集笼罩格罗诺亚大陆的瘴气的情报 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch6-36-6e528722.webp` | `step-6-02` |
| 3 | 图片 | 960×540 | 目标时间线 · 第 03 步 取得研究所废墟的白辉石1/2 | 第 03 步 · 取得研究所废墟的白辉石（1/2） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch6-09-547032a0.webp` | `step-6-03` |
| 4 | 图片 | 960×540 | 目标时间线 · 第 04 步 取得研究所废墟的白辉石2/2 | 第 04 步 · 取得研究所废墟的白辉石（2/2） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch6-09-547032a0.webp` | `step-6-04` |
| 5 | 图片 | 960×540 | 目标时间线 · 第 05 步 将白辉石交给婆婆 | 第 05 步 · 将白辉石交给婆婆 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch6-ov-6557c64d.webp` | `step-6-05` |
| 6 | 图片 | 960×540 | 目标时间线 · 第 06 步 去接菲娜 | 第 06 步 · 去接菲娜 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/step-6-06-fina-holy.webp` | `step-6-06` |
| 7 | 步骤截图待补 | 960×540 | 目标时间线 · 第 07 步 以神圣之力越过瘴气沼泽 | 第 07 步 · 以神圣之力越过瘴气沼泽 | **待补** | `step-6-07.jpg（.png / .webp 也行）` |
| 8 | 图片 | 960×540 | 目标时间线 · 第 08 步 前往格罗诺亚神殿1/3 | 第 08 步 · 前往格罗诺亚神殿（1/3） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch6-36-6e528722.webp` | `step-6-08` |
| 9 | 图片 | 960×540 | 目标时间线 · 第 09 步 前往格罗诺亚神殿2/3 | 第 09 步 · 前往格罗诺亚神殿（2/3） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch6-36-6e528722.webp` | `step-6-09` |
| 10 | 图片 | 960×540 | 目标时间线 · 第 10 步 前往格罗诺亚神殿3/3 | 第 10 步 · 前往格罗诺亚神殿（3/3） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch6-36-6e528722.webp` | `step-6-10` |
| 11 | 图片 | 960×540 | 目标时间线 · 第 11 步 前往格罗诺亚神殿最深处 | 第 11 步 · 前往格罗诺亚神殿最深处 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch6-36-6e528722.webp` | `step-6-11` |
| 12 | 图片 | 960×540 | 目标时间线 · 第 12 步 前往至圣殿 | 第 12 步 · 前往至圣殿 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch6-45-ffc7d8de.webp` | `step-6-12` |
| 13 | 图片 | 960×540 | 目标时间线 · 第 13 步 前往至圣殿最深处 | 第 13 步 · 前往至圣殿最深处 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch6-45-ffc7d8de.webp` | `step-6-13` |
| 14 | 图片 | 960×540 | 目标时间线 · 第 14 步 与拉斯韦尔战斗 | 第 14 步 · 与拉斯韦尔战斗 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch6-ov-ebff38c7.webp` | `step-6-14` |
| 15 | 图片 | 960×540 | 目标时间线 · 第 15 步 前往冰刃之维利亚斯所在之处 | 第 15 步 · 前往冰刃之维利亚斯所在之处 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch6-ov-d15c5a7a.webp` | `step-6-15` |
| 16 | 图片 | 960×540 | 目标时间线 · 第 16 步 搭乘飞空艇寻找与暗之水晶相关的异变线索 | 第 16 步 · 搭乘飞空艇寻找与暗之水晶相关的异变线索 · 官方截图 · 世界地图（气氛示意） | 官方图（© SQUARE ENIX · PS Store HK（官方截图）） `images/external/ps/ps-03.jpg` | `step-6-16` |
| 17 | 图片 | 800×450 | 本章首领与关键战 · 方舟石像鬼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch6-1.webp` | `boss-ch6-1` |
| 18 | 图片 | 800×450 | 本章首领与关键战 · 锐牙魔石兽 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch6-2.webp` | `boss-ch6-2` |
| 19 | 图片 | 800×450 | 本章首领与关键战 · 上古壳龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch6-3.webp` | `boss-ch6-3` |
| 20 | 图片 | 800×450 | 本章首领与关键战 · 试炼骑士 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch6-4.webp` | `boss-ch6-4` |
| 21 | 图片 | 800×450 | 本章首领与关键战 · 炸弹之父 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch6-5.webp` | `boss-ch6-5` |
| 22 | 图片 | 800×450 | 本章首领与关键战 · 光辉之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-veritas-ch6.webp` | `boss-veritas-ch6` |
| 23 | 图片 | 800×450 | 本章首领与关键战 · 艾达利特 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch6-7.webp` | `boss-ch6-7` |
| 24 | 图片 | 800×450 | 本章首领与关键战 · 巨龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch6-8.webp` | `boss-ch6-8` |
| 25 | 图片 | 800×450 | 本章首领与关键战 · 冰刃之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-veritas-frost.webp` | `boss-veritas-frost` |
| 26 | 图片 | 800×450 | 本章首领与关键战 · 拉斯韦尔 剧情战 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-lasswell-story.webp` | `boss-lasswell-story` |
| 27 | 图片 | 800×450 | 本章首领与关键战 · 奥丁的幻影 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-odin-phantom.webp` | `boss-odin-phantom` |
| 28 | 图片 | 640×360 | 章节收集 · 达古尔镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-1-1.webp` | `chest-shot-6-1-1` |
| 29 | 图片 | 640×360 | 章节收集 · 达古尔镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-1-2.webp` | `chest-shot-6-1-2` |
| 30 | 图片 | 640×360 | 章节收集 · 地下城镇伽贝拉达 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-2-1.webp` | `chest-shot-6-2-1` |
| 31 | 图片 | 640×360 | 章节收集 · 地下城镇伽贝拉达 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-2-2.webp` | `chest-shot-6-2-2` |
| 32 | 图片 | 640×360 | 章节收集 · 地下城镇伽贝拉达 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-2-3.webp` | `chest-shot-6-2-3` |
| 33 | 图片 | 640×360 | 章节收集 · 格罗诺亚神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-3-1.webp` | `chest-shot-6-3-1` |
| 34 | 图片 | 640×360 | 章节收集 · 格罗诺亚神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-3-2.webp` | `chest-shot-6-3-2` |
| 35 | 图片 | 640×360 | 章节收集 · 格罗诺亚神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-3-3.webp` | `chest-shot-6-3-3` |
| 36 | 图片 | 640×360 | 章节收集 · 格罗诺亚神殿 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-3-4.webp` | `chest-shot-6-3-4` |
| 37 | 图片 | 640×360 | 章节收集 · 荒废的山路 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-4-1.webp` | `chest-shot-6-4-1` |
| 38 | 图片 | 640×360 | 章节收集 · 荒废的山路 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-4-2.webp` | `chest-shot-6-4-2` |
| 39 | 图片 | 640×360 | 章节收集 · 荒废的山路 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-4-3.webp` | `chest-shot-6-4-3` |
| 40 | 图片 | 640×360 | 章节收集 · 研究所废墟 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-5-1.webp` | `chest-shot-6-5-1` |
| 41 | 图片 | 640×360 | 章节收集 · 研究所废墟 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-5-2.webp` | `chest-shot-6-5-2` |
| 42 | 图片 | 640×360 | 章节收集 · 研究所废墟 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-5-3.webp` | `chest-shot-6-5-3` |
| 43 | 图片 | 640×360 | 章节收集 · 研究所废墟 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-5-4.webp` | `chest-shot-6-5-4` |
| 44 | 图片 | 640×360 | 章节收集 · 研究所废墟 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-5-5.webp` | `chest-shot-6-5-5` |
| 45 | 图片 | 640×360 | 章节收集 · 研究所废墟 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-5-6.webp` | `chest-shot-6-5-6` |
| 46 | 图片 | 640×360 | 章节收集 · 至圣殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-6-1.webp` | `chest-shot-6-6-1` |
| 47 | 图片 | 640×360 | 章节收集 · 至圣殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-6-2.webp` | `chest-shot-6-6-2` |
| 48 | 图片 | 640×360 | 章节收集 ·  第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-1.webp` | `field-shot-6-1-1` |
| 49 | 图片 | 640×360 | 章节收集 ·  第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-2.webp` | `field-shot-6-1-2` |
| 50 | 图片 | 640×360 | 章节收集 ·  第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-3.webp` | `field-shot-6-1-3` |
| 51 | 图片 | 640×360 | 章节收集 ·  第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-4.webp` | `field-shot-6-1-4` |
| 52 | 图片 | 640×360 | 章节收集 ·  第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-5.webp` | `field-shot-6-1-5` |
| 53 | 图片 | 640×360 | 章节收集 ·  第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-6.webp` | `field-shot-6-1-6` |
| 54 | 图片 | 640×360 | 章节收集 ·  第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-7.webp` | `field-shot-6-1-7` |
| 55 | 图片 | 640×360 | 章节收集 ·  第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-8.webp` | `field-shot-6-1-8` |
| 56 | 图片 | 640×360 | 章节收集 ·  第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-9.webp` | `field-shot-6-1-9` |
| 57 | 图片 | 640×360 | 章节收集 ·  第 10 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-10.webp` | `field-shot-6-1-10` |
| 58 | 图片 | 640×360 | 章节收集 ·  第 11 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-11.webp` | `field-shot-6-1-11` |
| 59 | 图片 | 640×360 | 章节收集 ·  第 12 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-12.webp` | `field-shot-6-1-12` |
| 60 | 图片 | 640×360 | 章节收集 ·  第 13 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-13.webp` | `field-shot-6-1-13` |
| 61 | 图片 | 640×360 | 章节收集 ·  第 14 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-14.webp` | `field-shot-6-1-14` |
| 62 | 图片 | 640×360 | 章节收集 · 地下城镇伽贝拉达 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-1-1.webp` | `slate-shot-6-1-1` |
| 63 | 图片 | 640×360 | 章节收集 · 研究所废墟 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-2-1.webp` | `slate-shot-6-2-1` |
| 64 | 图片 | 640×360 | 章节收集 · 研究所废墟 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-2-2.webp` | `slate-shot-6-2-2` |
| 65 | 图片 | 640×360 | 章节收集 · 研究所废墟 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-2-3.webp` | `slate-shot-6-2-3` |
| 66 | 图片 | 640×360 | 章节收集 · 荒废的山路 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-3-1.webp` | `slate-shot-6-3-1` |
| 67 | 图片 | 640×360 | 章节收集 · 荒废的山路 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-3-2.webp` | `slate-shot-6-3-2` |
| 68 | 图片 | 640×360 | 章节收集 · 格罗诺亚神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-4-1.webp` | `slate-shot-6-4-1` |
| 69 | 图片 | 640×360 | 章节收集 · 格罗诺亚神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-4-2.webp` | `slate-shot-6-4-2` |
| 70 | 图片 | 640×360 | 章节收集 · 格罗诺亚神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-4-3.webp` | `slate-shot-6-4-3` |
| 71 | 图片 | 640×360 | 章节收集 · 至圣殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-5-1.webp` | `slate-shot-6-5-1` |
| 72 | 图片 | 640×360 | 章节收集 · 至圣殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-5-2.webp` | `slate-shot-6-5-2` |
| 73 | 图片 | 640×360 | 章节收集 · 达古尔镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-6-1.webp` | `slate-shot-6-6-1` |
| 74 | 图片 | 1200×675 | 本章速查 | 第 6 章 · 章节场景 | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-6.jpg` | `chapter-6-route` |

## 第 7 章 · 夙愿的尽头（`chapter-7.html`，58 处，58 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 960×540 | 目标时间线 · 第 01 步 前往紫安镇 | 第 01 步 · 前往紫安镇 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch7-02-29b185b9.webp` | `step-7-01` |
| 2 | 图片 | 960×540 | 目标时间线 · 第 02 步 在紫安镇收集情报 | 第 02 步 · 在紫安镇收集情报 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch7-02-29b185b9.webp` | `step-7-02` |
| 3 | 图片 | 960×540 | 目标时间线 · 第 03 步 前往灵峰山 | 第 03 步 · 前往灵峰山 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch7-10-d98c046e.webp` | `step-7-03` |
| 4 | 图片 | 960×540 | 目标时间线 · 第 04 步 登上灵峰山 | 第 04 步 · 登上灵峰山 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch7-10-d98c046e.webp` | `step-7-04` |
| 5 | 图片 | 960×540 | 目标时间线 · 第 05 步 追上水华之维利亚斯 | 第 05 步 · 追上水华之维利亚斯 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch7-ov-6df2c886.webp` | `step-7-05` |
| 6 | 图片 | 960×540 | 目标时间线 · 第 06 步 前往漂浮大陆 | 第 06 步 · 前往漂浮大陆 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch7-27-c600601b.webp` | `step-7-06` |
| 7 | 图片 | 960×540 | 目标时间线 · 第 07 步 深入漂浮大陆1/2 | 第 07 步 · 深入漂浮大陆（1/2） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch7-27-c600601b.webp` | `step-7-07` |
| 8 | 图片 | 960×540 | 目标时间线 · 第 08 步 深入漂浮大陆2/2 | 第 08 步 · 深入漂浮大陆（2/2） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch7-27-c600601b.webp` | `step-7-08` |
| 9 | 图片 | 960×540 | 目标时间线 · 第 09 步 搭乘飞空艇直闯水晶塔 | 第 09 步 · 搭乘飞空艇直闯水晶塔 · 官方截图 · 世界地图（气氛示意） | 官方图（© SQUARE ENIX · PS Store HK（官方截图）） `images/external/ps/ps-03.jpg` | `step-7-09` |
| 10 | 图片 | 800×450 | 本章首领与关键战 · 天风之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-veritas-wind-2.webp` | `boss-veritas-wind-2` |
| 11 | 图片 | 800×450 | 本章首领与关键战 · 劫火之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-veritas-flame-2.webp` | `boss-veritas-flame-2` |
| 12 | 图片 | 800×450 | 本章首领与关键战 · 水华之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-veritas-water-2.webp` | `boss-veritas-water-2` |
| 13 | 图片 | 800×450 | 本章首领与关键战 · 王土之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-veritas-earth-2.webp` | `boss-veritas-earth-2` |
| 14 | 图片 | 800×450 | 本章首领与关键战 · 常暗之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-veritas-dark-2.webp` | `boss-veritas-dark-2` |
| 15 | 图片 | 640×360 | 章节收集 · 空置小屋 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-1-1.webp` | `chest-shot-7-1-1` |
| 16 | 图片 | 640×360 | 章节收集 · 林间道路 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-2-1.webp` | `chest-shot-7-2-1` |
| 17 | 图片 | 640×360 | 章节收集 · 林间道路 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-2-2.webp` | `chest-shot-7-2-2` |
| 18 | 图片 | 640×360 | 章节收集 · 灵峰山 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-3-1.webp` | `chest-shot-7-3-1` |
| 19 | 图片 | 640×360 | 章节收集 · 灵峰山 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-3-2.webp` | `chest-shot-7-3-2` |
| 20 | 图片 | 640×360 | 章节收集 · 灵峰山 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-3-3.webp` | `chest-shot-7-3-3` |
| 21 | 图片 | 640×360 | 章节收集 · 灵峰山 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-3-4.webp` | `chest-shot-7-3-4` |
| 22 | 图片 | 640×360 | 章节收集 · 龙之颚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-1.webp` | `chest-shot-7-4-1` |
| 23 | 图片 | 640×360 | 章节收集 · 龙之颚 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-2.webp` | `chest-shot-7-4-2` |
| 24 | 图片 | 640×360 | 章节收集 · 龙之颚 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-3.webp` | `chest-shot-7-4-3` |
| 25 | 图片 | 640×360 | 章节收集 · 龙之颚 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-4.webp` | `chest-shot-7-4-4` |
| 26 | 图片 | 640×360 | 章节收集 · 龙之颚 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-5.webp` | `chest-shot-7-4-5` |
| 27 | 图片 | 640×360 | 章节收集 · 龙之颚 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-6.webp` | `chest-shot-7-4-6` |
| 28 | 图片 | 640×360 | 章节收集 · 龙之颚 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-7.webp` | `chest-shot-7-4-7` |
| 29 | 图片 | 640×360 | 章节收集 · 漂浮大陆 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-5-1.webp` | `chest-shot-7-5-1` |
| 30 | 图片 | 640×360 | 章节收集 · 漂浮大陆 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-5-2.webp` | `chest-shot-7-5-2` |
| 31 | 图片 | 640×360 | 章节收集 · 紫安镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-6-1.webp` | `chest-shot-7-6-1` |
| 32 | 图片 | 640×360 | 章节收集 · 紫安镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-6-2.webp` | `chest-shot-7-6-2` |
| 33 | 图片 | 640×360 | 章节收集 · 紫安镇 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-6-3.webp` | `chest-shot-7-6-3` |
| 34 | 图片 | 640×360 | 章节收集 · 紫安镇 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-6-4.webp` | `chest-shot-7-6-4` |
| 35 | 图片 | 640×360 | 章节收集 ·  第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-1.webp` | `field-shot-7-1-1` |
| 36 | 图片 | 640×360 | 章节收集 ·  第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-2.webp` | `field-shot-7-1-2` |
| 37 | 图片 | 640×360 | 章节收集 ·  第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-3.webp` | `field-shot-7-1-3` |
| 38 | 图片 | 640×360 | 章节收集 ·  第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-4.webp` | `field-shot-7-1-4` |
| 39 | 图片 | 640×360 | 章节收集 ·  第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-5.webp` | `field-shot-7-1-5` |
| 40 | 图片 | 640×360 | 章节收集 ·  第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-6.webp` | `field-shot-7-1-6` |
| 41 | 图片 | 640×360 | 章节收集 ·  第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-7.webp` | `field-shot-7-1-7` |
| 42 | 图片 | 640×360 | 章节收集 ·  第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-8.webp` | `field-shot-7-1-8` |
| 43 | 图片 | 640×360 | 章节收集 ·  第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-9.webp` | `field-shot-7-1-9` |
| 44 | 图片 | 640×360 | 章节收集 ·  第 10 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-10.webp` | `field-shot-7-1-10` |
| 45 | 图片 | 640×360 | 章节收集 ·  第 11 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-11.webp` | `field-shot-7-1-11` |
| 46 | 图片 | 640×360 | 章节收集 ·  第 12 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-12.webp` | `field-shot-7-1-12` |
| 47 | 图片 | 640×360 | 章节收集 ·  第 13 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-13.webp` | `field-shot-7-1-13` |
| 48 | 图片 | 640×360 | 章节收集 ·  第 14 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-14.webp` | `field-shot-7-1-14` |
| 49 | 图片 | 640×360 | 章节收集 · 紫安镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-1-1.webp` | `slate-shot-7-1-1` |
| 50 | 图片 | 640×360 | 章节收集 · 灵峰山 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-2-1.webp` | `slate-shot-7-2-1` |
| 51 | 图片 | 640×360 | 章节收集 · 灵峰山 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-2-2.webp` | `slate-shot-7-2-2` |
| 52 | 图片 | 640×360 | 章节收集 · 流星湖 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-3-1.webp` | `slate-shot-7-3-1` |
| 53 | 图片 | 640×360 | 章节收集 · 漂浮大陆 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-4-1.webp` | `slate-shot-7-4-1` |
| 54 | 图片 | 640×360 | 章节收集 · 漂浮大陆 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-4-2.webp` | `slate-shot-7-4-2` |
| 55 | 图片 | 640×360 | 章节收集 · 林间道路 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-5-1.webp` | `slate-shot-7-5-1` |
| 56 | 图片 | 640×360 | 章节收集 · 林间道路 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-5-2.webp` | `slate-shot-7-5-2` |
| 57 | 图片 | 640×360 | 章节收集 · 龙之颚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-6-1.webp` | `slate-shot-7-6-1` |
| 58 | 图片 | 1200×675 | 本章速查 | 第 7 章 · 章节场景 | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-7.jpg` | `chapter-7-route` |

## 第 8 章 · 生命之梦的终结（`chapter-8.html`，29 处，27 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 960×540 | 目标时间线 · 第 01 步 前往水晶塔的顶端1/6 | 第 01 步 · 前往水晶塔的顶端（1/6） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch8-11-19e7c317.webp` | `step-8-01` |
| 2 | 图片 | 960×540 | 目标时间线 · 第 02 步 前往水晶塔的顶端2/6 | 第 02 步 · 前往水晶塔的顶端（2/6） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch8-11-19e7c317.webp` | `step-8-02` |
| 3 | 图片 | 960×540 | 目标时间线 · 第 03 步 前往水晶塔的顶端3/6 | 第 03 步 · 前往水晶塔的顶端（3/6） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch8-11-19e7c317.webp` | `step-8-03` |
| 4 | 图片 | 960×540 | 目标时间线 · 第 04 步 前往水晶塔的顶端4/6 | 第 04 步 · 前往水晶塔的顶端（4/6） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch8-11-19e7c317.webp` | `step-8-04` |
| 5 | 图片 | 960×540 | 目标时间线 · 第 05 步 前往水晶塔的顶端5/6 | 第 05 步 · 前往水晶塔的顶端（5/6） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch8-11-19e7c317.webp` | `step-8-05` |
| 6 | 图片 | 960×540 | 目标时间线 · 第 06 步 前往水晶塔的顶端6/6 | 第 06 步 · 前往水晶塔的顶端（6/6） | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/ch8-11-19e7c317.webp` | `step-8-06` |
| 7 | 首领截图待补 | 800×450 | 本章首领与关键战 · 但丁 | — | **待补** | `boss-dante.jpg（.png / .webp 也行）` |
| 8 | 图片 | 800×450 | 本章首领与关键战 · 暗黑巴哈姆特 | — | 官方图（© SQUARE ENIX · PS Store HK（官方截图）） `images/external/ps/ps-01.jpg` | `boss-ch8-2` |
| 9 | 图片 | 800×450 | 本章首领与关键战 · 贝希摩斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch8-3.webp` | `boss-ch8-3` |
| 10 | 图片 | 800×450 | 本章首领与关键战 · 苏尔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-sol.webp` | `boss-sol` |
| 11 | 首领截图待补 | 800×450 | 本章首领与关键战 · 愤怒的咆哮 | — | **待补** | `boss-ch8-5.jpg（.png / .webp 也行）` |
| 12 | 图片 | 800×450 | 本章首领与关键战 · 混沌之暗 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch8-6.webp` | `boss-ch8-6` |
| 13 | 图片 | 800×450 | 本章首领与关键战 · 右手 | — | 攻略站图（截图：Game8（英文界面）） `images/external/game8co/boss-ch8-7-right-hand.webp` | `boss-ch8-7` |
| 14 | 图片 | 800×450 | 本章首领与关键战 · 左手 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch8-8-left-hand.webp` | `boss-ch8-8` |
| 15 | 图片 | 640×360 | 章节收集 · 水晶塔 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-1.webp` | `chest-shot-8-1-1` |
| 16 | 图片 | 640×360 | 章节收集 · 水晶塔 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-2.webp` | `chest-shot-8-1-2` |
| 17 | 图片 | 640×360 | 章节收集 · 水晶塔 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-3.webp` | `chest-shot-8-1-3` |
| 18 | 图片 | 640×360 | 章节收集 · 水晶塔 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-4.webp` | `chest-shot-8-1-4` |
| 19 | 图片 | 640×360 | 章节收集 · 水晶塔 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-5.webp` | `chest-shot-8-1-5` |
| 20 | 图片 | 640×360 | 章节收集 · 水晶塔 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-6.webp` | `chest-shot-8-1-6` |
| 21 | 图片 | 640×360 | 章节收集 · 水晶塔 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-7.webp` | `chest-shot-8-1-7` |
| 22 | 图片 | 640×360 | 章节收集 · 水晶塔 第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-8.webp` | `chest-shot-8-1-8` |
| 23 | 图片 | 640×360 | 章节收集 · 水晶塔 第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-9.webp` | `chest-shot-8-1-9` |
| 24 | 图片 | 640×360 | 章节收集 · 水晶塔 第 10 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-10.webp` | `chest-shot-8-1-10` |
| 25 | 图片 | 640×360 | 章节收集 · 水晶塔 第 11 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-11.webp` | `chest-shot-8-1-11` |
| 26 | 图片 | 640×360 | 章节收集 · 水晶塔 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-8-1-1.webp` | `slate-shot-8-1-1` |
| 27 | 图片 | 640×360 | 章节收集 · 水晶塔 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-8-1-2.webp` | `slate-shot-8-1-2` |
| 28 | 图片 | 640×360 | 章节收集 · 水晶塔 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-8-1-3.webp` | `slate-shot-8-1-3` |
| 29 | 图片 | 1200×675 | 本章速查 | 第 8 章 · 章节场景 | 攻略站图（截图：Fextralife（英文界面）） `images/external/fextralife/chapter-8.jpg` | `chapter-8-route` |

## 对话选项（`choices.html`，0 处）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |

## 商店（`shops.html`，0 处）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |

## 战斗系统（`battle.html`，5 处，5 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 960×540 | 战斗循环 · 战斗指令菜单：战斗 / 招式 / 提达的招式 / 防御 / 道具 / 逃走；顶部行动顺序条，队伍 雷因 / 拉斯韦尔 / 菲娜 / 莉德 | 战斗指令菜单：战斗 / 招式 / 提达的招式 / 防御 / 道具 / 逃走；顶部行动顺序条，队伍 雷因 / 拉斯韦尔 / 菲娜 / 莉德 | 官方图（© SQUARE ENIX · PS Store HK（官方截图）） `images/external/ps/ps-06.jpg` | `battle-ui` |
| 2 | 图片 | 960×540 | 战斗循环 · 全面破防：横幅、行动顺序条与 BREAK 破防槽 | 全面破防：横幅、行动顺序条与 BREAK 破防槽 | 官方图（© SQUARE ENIX · Steam 商店页） `images/official/steam/steam-02.jpg` | `battle-fullbreak` |
| 3 | 图片 | 960×540 | 战斗循环 · 指令菜单：战斗 / 招式 / 提达的招式 / 防御 / 道具 / 逃走 | 指令菜单：战斗 / 招式 / 提达的招式 / 防御 / 道具 / 逃走 | 官方图（© SQUARE ENIX · Steam 商店页） `images/official/steam/steam-03.jpg` | `battle-command` |
| 4 | 图片 | 960×540 | 战斗循环 · 菜单「装备 & 能力」：ROLE 治疗者，AP 110/180 | 菜单「装备 & 能力」：ROLE 治疗者，AP 110/180 | 官方图（© SQUARE ENIX · Steam 商店页） `images/official/steam/steam-06.jpg` | `battle-equip` |
| 5 | 图片 | 960×540 | 机制笔记 · 幻兵与成长 | 全面破防：简中横幅「完全破击」，队伍 雷因 / 拉斯韦尔 / 尼科尔 / 杰科 | 官方图（© SQUARE ENIX · PS Store HK（官方截图）） `images/external/ps/ps-07.jpg` | `battle-resonance` |

## 角色（`characters.html`，10 处，10 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 720×1163 | 页头 · 立绘 | — | 官方图（© SQUARE ENIX · SE 日本官网） `images/official/se/top_character_chara2.webp` | `characters-trio` |
| 2 | 图片 | 480×640 | 全部角色 · 雷因 | — | 官方图（© SQUARE ENIX · SE 日本官网 角色页） `images/external/se-char/char-01.webp` | `char-rain` |
| 3 | 图片 | 480×640 | 全部角色 · 拉斯韦尔 | — | 官方图（© SQUARE ENIX · SE 日本官网 角色页） `images/external/se-char/char-02.webp` | `char-lasswell` |
| 4 | 图片 | 480×640 | 全部角色 · 菲娜 | — | 官方图（© SQUARE ENIX · SE 日本官网 角色页） `images/external/se-char/char-03.webp` | `char-fina` |
| 5 | 图片 | 480×640 | 全部角色 · 莉德 | — | 官方图（© SQUARE ENIX · SE 日本官网 角色页） `images/external/se-char/char-06.webp` | `char-lid` |
| 6 | 图片 | 480×640 | 全部角色 · 尼科尔 | — | 官方图（© SQUARE ENIX · SE 日本官网 角色页） `images/external/se-char/char-07.webp` | `char-nichol` |
| 7 | 图片 | 480×640 | 全部角色 · 杰科 | — | 官方图（© SQUARE ENIX · SE 日本官网 角色页） `images/external/se-char/char-08.webp` | `char-jake` |
| 8 | 图片 | 480×640 | 全部角色 · 樱 | — | 官方图（© SQUARE ENIX · SE 日本官网 角色页） `images/external/se-char/char-09.webp` | `char-sakura` |
| 9 | 图片 | 720×1163 | 剧透折叠区 · 立绘（整张） | — | 官方图（© SQUARE ENIX · SE 日本官网） `images/official/se/top_character_chara.webp` | `characters-dark` |
| 10 | 图片 | 480×640 | 剧透折叠区 · 立绘（角色卡的半身像） | — | 官方图（© SQUARE ENIX · SE 日本官网 角色页） `images/external/se-char/char-05.webp` | `char-dark-fina` |

## 幻兽（`espers.html`，9 处，9 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 240×240 | 全部幻兽 · 塞壬 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/esper-siren.webp` | `esper-siren` |
| 2 | 图片 | 240×240 | 全部幻兽 · 拉姆 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/esper-ramuh.webp` | `esper-ramuh` |
| 3 | 图片 | 240×240 | 全部幻兽 · 卡邦库尔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/esper-carbuncle.webp` | `esper-carbuncle` |
| 4 | 图片 | 240×240 | 全部幻兽 · 利维亚桑 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/esper-leviathan.webp` | `esper-leviathan` |
| 5 | 图片 | 240×240 | 全部幻兽 · 泰坦 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/esper-titan.webp` | `esper-titan` |
| 6 | 图片 | 240×240 | 全部幻兽 · 伊弗利特 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/esper-ifrit.webp` | `esper-ifrit` |
| 7 | 图片 | 240×240 | 全部幻兽 · 希瓦 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/esper-shiva.webp` | `esper-shiva` |
| 8 | 图片 | 240×240 | 全部幻兽 · 奥丁 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/esper-odin.webp` | `esper-odin` |
| 9 | 图片 | 240×240 | 全部幻兽 · 巴哈姆特 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/esper-bahamut.webp` | `esper-bahamut` |

## 幻兵图鉴（`visions.html`，27 处，27 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 240×240 | 26 具幻兵 · 特伦 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-tronn.webp` | `vision-tronn` |
| 2 | 图片 | 240×240 | 26 具幻兵 · 莉亚 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-leah.webp` | `vision-leah` |
| 3 | 图片 | 240×240 | 26 具幻兵 · 光之战士 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-warrior-of-light.webp` | `vision-warrior-of-light` |
| 4 | 图片 | 240×240 | 26 具幻兵 · 蒂娜 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-terra.webp` | `vision-terra` |
| 5 | 图片 | 240×240 | 26 具幻兵 · 克劳德 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-cloud.webp` | `vision-cloud` |
| 6 | 图片 | 240×240 | 26 具幻兵 · 克莱夫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-clive.webp` | `vision-clive` |
| 7 | 图片 | 240×240 | 26 具幻兵 · 诺克提斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-noctis.webp` | `vision-noctis` |
| 8 | 图片 | 240×240 | 26 具幻兵 · 洋葱剑士 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-onion-knight.webp` | `vision-onion-knight` |
| 9 | 图片 | 240×240 | 26 具幻兵 · 吉坦 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-zidane.webp` | `vision-zidane` |
| 10 | 图片 | 240×240 | 26 具幻兵 · 弗利奥尼尔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-firion.webp` | `vision-firion` |
| 11 | 图片 | 240×240 | 26 具幻兵 · 斯考尔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-squall.webp` | `vision-squall` |
| 12 | 图片 | 240×240 | 26 具幻兵 · 提达 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-tidus.webp` | `vision-tidus` |
| 13 | 图片 | 240×240 | 26 具幻兵 · 塞西尔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-cecil.webp` | `vision-cecil` |
| 14 | 图片 | 240×240 | 26 具幻兵 · 香托托 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-shantotto.webp` | `vision-shantotto` |
| 15 | 图片 | 240×240 | 26 具幻兵 · 雅·修特拉 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-yshtola.webp` | `vision-yshtola` |
| 16 | 图片 | 240×240 | 26 具幻兵 · 巴兹 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-bartz.webp` | `vision-bartz` |
| 17 | 图片 | 240×240 | 26 具幻兵 · 雷光 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-lightning.webp` | `vision-lightning` |
| 18 | 图片 | 240×240 | 26 具幻兵 · 梵 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-vaan.webp` | `vision-vaan` |
| 19 | 图片 | 240×240 | 26 具幻兵 · 艾琳 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-ailun.webp` | `vision-ailun` |
| 20 | 图片 | 240×240 | 26 具幻兵 · 艾美利亚 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-ameiliya.webp` | `vision-ameiliya` |
| 21 | 图片 | 240×240 | 26 具幻兵 · 卡米尔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-kamier.webp` | `vision-kamier` |
| 22 | 图片 | 240×240 | 26 具幻兵 · 维多利亚 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-weiduoliya.webp` | `vision-weiduoliya` |
| 23 | 图片 | 240×240 | 26 具幻兵 · 维鲁赫鲁姆 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-weiluhelumu.webp` | `vision-weiluhelumu` |
| 24 | 图片 | 240×240 | 26 具幻兵 · 彩花 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-caihua.webp` | `vision-caihua` |
| 25 | 图片 | 240×240 | 26 具幻兵 · 夏洛特 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-xialuote.webp` | `vision-xialuote` |
| 26 | 图片 | 240×240 | 26 具幻兵 · 萨菲罗斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/vision-sephiroth.webp` | `vision-sephiroth` |
| 27 | 图片 | 960×540 | 幻兵系统要点 · 历代主角以幻兵登场：克劳德 | 历代主角以幻兵登场：克劳德 | 官方图（© SQUARE ENIX · Steam 商店页） `images/official/steam/steam-08.jpg` | `visions-cloud-scene` |

## 首领弱点表（`bosses.html`，1 处，1 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 800×450 | 终盘 BOSS · 吉尔伽美什「驾到！」：初战（Lv11）打不赢，会偷走源氏护手离开 | 吉尔伽美什「驾到！」：初战（Lv11）打不赢，会偷走源氏护手离开 | 官方图（© SQUARE ENIX · Steam 商店页） `images/official/steam/steam-09.jpg` | `boss-gilgamesh` |

## 怪物图鉴（`monsters.html`，378 处，378 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 128×128 | 怪物图鉴 · 士兵 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-1.webp` | `enemy-icon-m-1` |
| 2 | 图片 | 128×128 | 怪物图鉴 · 钢蝠 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2.webp` | `enemy-icon-m-2` |
| 3 | 图片 | 128×128 | 怪物图鉴 · 变异鼠 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-3.webp` | `enemy-icon-m-3` |
| 4 | 图片 | 128×128 | 怪物图鉴 · 哥布林 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-5.webp` | `enemy-icon-m-5` |
| 5 | 图片 | 128×128 | 怪物图鉴 · 狼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-6.webp` | `enemy-icon-m-6` |
| 6 | 图片 | 128×128 | 怪物图鉴 · 骷髅怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-7.webp` | `enemy-icon-m-7` |
| 7 | 图片 | 128×128 | 怪物图鉴 · 绿色史莱姆 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-9.webp` | `enemy-icon-m-9` |
| 8 | 图片 | 128×128 | 怪物图鉴 · 曼陀罗 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-10.webp` | `enemy-icon-m-10` |
| 9 | 图片 | 128×128 | 怪物图鉴 · 俯冲鹰 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-11.webp` | `enemy-icon-m-11` |
| 10 | 图片 | 128×128 | 怪物图鉴 · 毒蛙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-12.webp` | `enemy-icon-m-12` |
| 11 | 图片 | 128×128 | 怪物图鉴 · 杀人螳螂 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-13.webp` | `enemy-icon-m-13` |
| 12 | 图片 | 128×128 | 怪物图鉴 · 幽鬼兵 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-14.webp` | `enemy-icon-m-14` |
| 13 | 图片 | 128×128 | 怪物图鉴 · 野狼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-15.webp` | `enemy-icon-m-15` |
| 14 | 图片 | 128×128 | 怪物图鉴 · 哥布林守卫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-16.webp` | `enemy-icon-m-16` |
| 15 | 图片 | 128×128 | 怪物图鉴 · 中士 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-17.webp` | `enemy-icon-m-17` |
| 16 | 图片 | 128×128 | 怪物图鉴 · 小贼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-18.webp` | `enemy-icon-m-18` |
| 17 | 图片 | 128×128 | 怪物图鉴 · 食果花鼠 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-19.webp` | `enemy-icon-m-19` |
| 18 | 图片 | 128×128 | 怪物图鉴 · 恶魔植物 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-20.webp` | `enemy-icon-m-20` |
| 19 | 图片 | 128×128 | 怪物图鉴 · 大黄蜂 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-21.webp` | `enemy-icon-m-21` |
| 20 | 图片 | 128×128 | 怪物图鉴 · 狂野鼠 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-22.webp` | `enemy-icon-m-22` |
| 21 | 图片 | 128×128 | 怪物图鉴 · 林眼树精 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-23.webp` | `enemy-icon-m-23` |
| 22 | 图片 | 128×128 | 怪物图鉴 · 炸弹 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-24.webp` | `enemy-icon-m-24` |
| 23 | 图片 | 128×128 | 怪物图鉴 · 帕普病毒 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-26.webp` | `enemy-icon-m-26` |
| 24 | 图片 | 128×128 | 怪物图鉴 · 暗影 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-27.webp` | `enemy-icon-m-27` |
| 25 | 图片 | 128×128 | 怪物图鉴 · 迷你龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-28.webp` | `enemy-icon-m-28` |
| 26 | 图片 | 128×128 | 怪物图鉴 · 火红元素 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-29.webp` | `enemy-icon-m-29` |
| 27 | 图片 | 128×128 | 怪物图鉴 · 兀鹫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-30.webp` | `enemy-icon-m-30` |
| 28 | 图片 | 128×128 | 怪物图鉴 · 盗贼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-31.webp` | `enemy-icon-m-31` |
| 29 | 图片 | 128×128 | 怪物图鉴 · 盗贼首领 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-32.webp` | `enemy-icon-m-32` |
| 30 | 图片 | 128×128 | 怪物图鉴 · 毒蝎 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-33.webp` | `enemy-icon-m-33` |
| 31 | 图片 | 128×128 | 怪物图鉴 · 沙漠鱼人 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-34.webp` | `enemy-icon-m-34` |
| 32 | 图片 | 128×128 | 怪物图鉴 · 石化翼蜥 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-35.webp` | `enemy-icon-m-35` |
| 33 | 图片 | 128×128 | 怪物图鉴 · 剑射鱼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-36.webp` | `enemy-icon-m-36` |
| 34 | 图片 | 128×128 | 怪物图鉴 · 爬虫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-37.webp` | `enemy-icon-m-37` |
| 35 | 图片 | 128×128 | 怪物图鉴 · 仙人掌怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-38.webp` | `enemy-icon-m-38` |
| 36 | 图片 | 128×128 | 怪物图鉴 · 小仙人掌 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-39.webp` | `enemy-icon-m-39` |
| 37 | 图片 | 128×128 | 怪物图鉴 · 红色果酱怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-40.webp` | `enemy-icon-m-40` |
| 38 | 图片 | 128×128 | 怪物图鉴 · 鹏鸟 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-41.webp` | `enemy-icon-m-41` |
| 39 | 图片 | 128×128 | 怪物图鉴 · 变种龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-42.webp` | `enemy-icon-m-42` |
| 40 | 图片 | 128×128 | 怪物图鉴 · 游魂 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-43.webp` | `enemy-icon-m-43` |
| 41 | 图片 | 128×128 | 怪物图鉴 · 鱼人 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-44.webp` | `enemy-icon-m-44` |
| 42 | 图片 | 128×128 | 怪物图鉴 · 小魔精 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-46.webp` | `enemy-icon-m-46` |
| 43 | 图片 | 128×128 | 怪物图鉴 · 魔法师 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-47.webp` | `enemy-icon-m-47` |
| 44 | 图片 | 128×128 | 怪物图鉴 · 领航鱼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-49.webp` | `enemy-icon-m-49` |
| 45 | 图片 | 128×128 | 怪物图鉴 · 碧水元素 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-51.webp` | `enemy-icon-m-51` |
| 46 | 图片 | 128×128 | 怪物图鉴 · 浮游之眼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-52.webp` | `enemy-icon-m-52` |
| 47 | 图片 | 128×128 | 怪物图鉴 · 亩鼠 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-53.webp` | `enemy-icon-m-53` |
| 48 | 图片 | 128×128 | 怪物图鉴 · 玛门树精 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-54.webp` | `enemy-icon-m-54` |
| 49 | 图片 | 128×128 | 怪物图鉴 · 异熊 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-55.webp` | `enemy-icon-m-55` |
| 50 | 图片 | 128×128 | 怪物图鉴 · 阿尔拉乌蕾 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-56.webp` | `enemy-icon-m-56` |
| 51 | 图片 | 128×128 | 怪物图鉴 · 僵尸 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-57.webp` | `enemy-icon-m-57` |
| 52 | 图片 | 128×128 | 怪物图鉴 · 尸鬼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-58.webp` | `enemy-icon-m-58` |
| 53 | 图片 | 128×128 | 怪物图鉴 · 障碍石碑 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-59.webp` | `enemy-icon-m-59` |
| 54 | 图片 | 128×128 | 怪物图鉴 · 监视眼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-60.webp` | `enemy-icon-m-60` |
| 55 | 图片 | 128×128 | 怪物图鉴 · 石像 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-61.webp` | `enemy-icon-m-61` |
| 56 | 图片 | 128×128 | 怪物图鉴 · 骷髅战士 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-62.webp` | `enemy-icon-m-62` |
| 57 | 图片 | 128×128 | 怪物图鉴 · 基迦巨人 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-63.webp` | `enemy-icon-m-63` |
| 58 | 图片 | 128×128 | 怪物图鉴 · 导向鱼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-64.webp` | `enemy-icon-m-64` |
| 59 | 图片 | 128×128 | 怪物图鉴 · 巨蟾蜍 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-65.webp` | `enemy-icon-m-65` |
| 60 | 图片 | 128×128 | 怪物图鉴 · 精金龟 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-66.webp` | `enemy-icon-m-66` |
| 61 | 图片 | 128×128 | 怪物图鉴 · 海蝎 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-67.webp` | `enemy-icon-m-67` |
| 62 | 图片 | 128×128 | 怪物图鉴 · 鲨鱼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-68.webp` | `enemy-icon-m-68` |
| 63 | 图片 | 128×128 | 怪物图鉴 · 巨蜂 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-69.webp` | `enemy-icon-m-69` |
| 64 | 图片 | 128×128 | 怪物图鉴 · 上级鱼人 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-72.webp` | `enemy-icon-m-72` |
| 65 | 图片 | 128×128 | 怪物图鉴 · 强袭鼠 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-74.webp` | `enemy-icon-m-74` |
| 66 | 图片 | 128×128 | 怪物图鉴 · 巨型蠕虫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-75.webp` | `enemy-icon-m-75` |
| 67 | 图片 | 128×128 | 怪物图鉴 · 哥布林法师 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-76.webp` | `enemy-icon-m-76` |
| 68 | 图片 | 128×128 | 怪物图鉴 · 黄金鹰 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-77.webp` | `enemy-icon-m-77` |
| 69 | 图片 | 128×128 | 怪物图鉴 · 机械蝙蝠 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-78.webp` | `enemy-icon-m-78` |
| 70 | 图片 | 128×128 | 怪物图鉴 · 剁足螳螂 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-79.webp` | `enemy-icon-m-79` |
| 71 | 图片 | 128×128 | 怪物图鉴 · 宁利勒 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-80.webp` | `enemy-icon-m-80` |
| 72 | 图片 | 128×128 | 怪物图鉴 · 飞奔盗龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-81.webp` | `enemy-icon-m-81` |
| 73 | 图片 | 128×128 | 怪物图鉴 · 福里神威 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-82.webp` | `enemy-icon-m-82` |
| 74 | 图片 | 128×128 | 怪物图鉴 · 绿之魂 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-83.webp` | `enemy-icon-m-83` |
| 75 | 图片 | 128×128 | 怪物图鉴 · 气球怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-84.webp` | `enemy-icon-m-84` |
| 76 | 图片 | 128×128 | 怪物图鉴 · 队长 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-86.webp` | `enemy-icon-m-86` |
| 77 | 图片 | 128×128 | 怪物图鉴 · 巫师 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-87.webp` | `enemy-icon-m-87` |
| 78 | 图片 | 128×128 | 怪物图鉴 · 诅咒骸骨 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-88.webp` | `enemy-icon-m-88` |
| 79 | 图片 | 128×128 | 怪物图鉴 · 侦察眼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-89.webp` | `enemy-icon-m-89` |
| 80 | 图片 | 128×128 | 怪物图鉴 · 厄庇墨透斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-91.webp` | `enemy-icon-m-91` |
| 81 | 图片 | 128×128 | 怪物图鉴 · 蜈蚣装甲 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-92.webp` | `enemy-icon-m-92` |
| 82 | 图片 | 128×128 | 怪物图鉴 · 烈毒鹰 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-93.webp` | `enemy-icon-m-93` |
| 83 | 图片 | 128×128 | 怪物图鉴 · 祖 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-94.webp` | `enemy-icon-m-94` |
| 84 | 图片 | 128×128 | 怪物图鉴 · 小邪鬼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-95.webp` | `enemy-icon-m-95` |
| 85 | 图片 | 128×128 | 怪物图鉴 · 大螳螂 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-96.webp` | `enemy-icon-m-96` |
| 86 | 图片 | 128×128 | 怪物图鉴 · 巴拉乌尔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-97.webp` | `enemy-icon-m-97` |
| 87 | 图片 | 128×128 | 怪物图鉴 · 座狼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-98.webp` | `enemy-icon-m-98` |
| 88 | 图片 | 128×128 | 怪物图鉴 · 幼龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-99.webp` | `enemy-icon-m-99` |
| 89 | 图片 | 128×128 | 怪物图鉴 · 钢铁装甲 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-100.webp` | `enemy-icon-m-100` |
| 90 | 图片 | 128×128 | 怪物图鉴 · 树精 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-101.webp` | `enemy-icon-m-101` |
| 91 | 图片 | 128×128 | 怪物图鉴 · 石卒 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-102.webp` | `enemy-icon-m-102` |
| 92 | 图片 | 128×128 | 怪物图鉴 · 朱庇特 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-103.webp` | `enemy-icon-m-103` |
| 93 | 图片 | 128×128 | 怪物图鉴 · 吸血草 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-104.webp` | `enemy-icon-m-104` |
| 94 | 图片 | 128×128 | 怪物图鉴 · 石像兽 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-105.webp` | `enemy-icon-m-105` |
| 95 | 图片 | 128×128 | 怪物图鉴 · 梅杜莎 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-107.webp` | `enemy-icon-m-107` |
| 96 | 图片 | 128×128 | 怪物图鉴 · 黄之魂 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-108.webp` | `enemy-icon-m-108` |
| 97 | 图片 | 128×128 | 怪物图鉴 · 妖鬼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-109.webp` | `enemy-icon-m-109` |
| 98 | 图片 | 128×128 | 怪物图鉴 · 黑暗骸骨 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-110.webp` | `enemy-icon-m-110` |
| 99 | 图片 | 128×128 | 怪物图鉴 · 小精怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-111.webp` | `enemy-icon-m-111` |
| 100 | 图片 | 128×128 | 怪物图鉴 · 大蜥蜴 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-112.webp` | `enemy-icon-m-112` |
| 101 | 图片 | 128×128 | 怪物图鉴 · 饿鬼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-113.webp` | `enemy-icon-m-113` |
| 102 | 图片 | 128×128 | 怪物图鉴 · 古辛 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-115.webp` | `enemy-icon-m-115` |
| 103 | 图片 | 128×128 | 怪物图鉴 · 噬魂者 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-117.webp` | `enemy-icon-m-117` |
| 104 | 图片 | 128×128 | 怪物图鉴 · 皇帝狼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-118.webp` | `enemy-icon-m-118` |
| 105 | 图片 | 128×128 | 怪物图鉴 · 破坏魔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-119.webp` | `enemy-icon-m-119` |
| 106 | 图片 | 128×128 | 怪物图鉴 · 疯狂的暴君 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-120.webp` | `enemy-icon-m-120` |
| 107 | 图片 | 128×128 | 怪物图鉴 · 大熊 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-121.webp` | `enemy-icon-m-121` |
| 108 | 图片 | 128×128 | 怪物图鉴 · 恶魔熊 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-122.webp` | `enemy-icon-m-122` |
| 109 | 图片 | 128×128 | 怪物图鉴 · 长须豹 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-123.webp` | `enemy-icon-m-123` |
| 110 | 图片 | 128×128 | 怪物图鉴 · 斑攫豹 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-124.webp` | `enemy-icon-m-124` |
| 111 | 图片 | 128×128 | 怪物图鉴 · 隐形长须豹 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-125.webp` | `enemy-icon-m-125` |
| 112 | 图片 | 128×128 | 怪物图鉴 · 奇美拉 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-126.webp` | `enemy-icon-m-126` |
| 113 | 图片 | 128×128 | 怪物图鉴 · 智化奇美拉 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-127.webp` | `enemy-icon-m-127` |
| 114 | 图片 | 128×128 | 怪物图鉴 · 死化奇美拉 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-128.webp` | `enemy-icon-m-128` |
| 115 | 图片 | 128×128 | 怪物图鉴 · 阿班达 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-131.webp` | `enemy-icon-m-131` |
| 116 | 图片 | 128×128 | 怪物图鉴 · 蛇鸡兽 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-132.webp` | `enemy-icon-m-132` |
| 117 | 图片 | 128×128 | 怪物图鉴 · 西牟鸟 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-133.webp` | `enemy-icon-m-133` |
| 118 | 图片 | 128×128 | 怪物图鉴 · 巨鸟 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-134.webp` | `enemy-icon-m-134` |
| 119 | 图片 | 128×128 | 怪物图鉴 · 恐鹤 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-135.webp` | `enemy-icon-m-135` |
| 120 | 图片 | 128×128 | 怪物图鉴 · 巨型怪鸟 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-137.webp` | `enemy-icon-m-137` |
| 121 | 图片 | 128×128 | 怪物图鉴 · 夏塔克鸟 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-138.webp` | `enemy-icon-m-138` |
| 122 | 图片 | 128×128 | 怪物图鉴 · 生化蛙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-139.webp` | `enemy-icon-m-139` |
| 123 | 图片 | 128×128 | 怪物图鉴 · 黄色胶质怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-140.webp` | `enemy-icon-m-140` |
| 124 | 图片 | 128×128 | 怪物图鉴 · 黑色软糊怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-141.webp` | `enemy-icon-m-141` |
| 125 | 图片 | 128×128 | 怪物图鉴 · 布丁公主 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-142.webp` | `enemy-icon-m-142` |
| 126 | 图片 | 128×128 | 怪物图鉴 · 白色慕斯怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-143.webp` | `enemy-icon-m-143` |
| 127 | 图片 | 128×128 | 怪物图鉴 · 狂怒鱼龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-144.webp` | `enemy-icon-m-144` |
| 128 | 图片 | 128×128 | 怪物图鉴 · 半鱼人 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-145.webp` | `enemy-icon-m-145` |
| 129 | 图片 | 128×128 | 怪物图鉴 · 黑鲨 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-146.webp` | `enemy-icon-m-146` |
| 130 | 图片 | 128×128 | 怪物图鉴 · 巨齿鲨 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-147.webp` | `enemy-icon-m-147` |
| 131 | 图片 | 128×128 | 怪物图鉴 · 熔岩龟 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-148.webp` | `enemy-icon-m-148` |
| 132 | 图片 | 128×128 | 怪物图鉴 · 变形虫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-150.webp` | `enemy-icon-m-150` |
| 133 | 图片 | 128×128 | 怪物图鉴 · 侵蚀变形虫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-151.webp` | `enemy-icon-m-151` |
| 134 | 图片 | 128×128 | 怪物图鉴 · 冥鬼之眼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-152.webp` | `enemy-icon-m-152` |
| 135 | 图片 | 128×128 | 怪物图鉴 · 灾祸之瞳 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-153.webp` | `enemy-icon-m-153` |
| 136 | 图片 | 128×128 | 怪物图鉴 · 血色眼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-154.webp` | `enemy-icon-m-154` |
| 137 | 图片 | 128×128 | 怪物图鉴 · 小恶魔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-155.webp` | `enemy-icon-m-155` |
| 138 | 图片 | 128×128 | 怪物图鉴 · 榴弹怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-156.webp` | `enemy-icon-m-156` |
| 139 | 图片 | 128×128 | 怪物图鉴 · 痛楚炸弹 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-157.webp` | `enemy-icon-m-157` |
| 140 | 图片 | 128×128 | 怪物图鉴 · 爆破怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-158.webp` | `enemy-icon-m-158` |
| 141 | 图片 | 128×128 | 怪物图鉴 · 地狱骑士 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-159.webp` | `enemy-icon-m-159` |
| 142 | 图片 | 128×128 | 怪物图鉴 · 试炼骑士 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-160.webp` | `enemy-icon-m-160` |
| 143 | 图片 | 128×128 | 怪物图鉴 · 但丁 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-161.webp` | `enemy-icon-m-161` |
| 144 | 图片 | 128×128 | 怪物图鉴 · 深渊恶魔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-162.webp` | `enemy-icon-m-162` |
| 145 | 图片 | 128×128 | 怪物图鉴 · 贪食者 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-163.webp` | `enemy-icon-m-163` |
| 146 | 图片 | 128×128 | 怪物图鉴 · 寒冰蜥蜴 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-164.webp` | `enemy-icon-m-164` |
| 147 | 图片 | 128×128 | 怪物图鉴 · 火蜥蜴 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-166.webp` | `enemy-icon-m-166` |
| 148 | 图片 | 128×128 | 怪物图鉴 · 戈莫莉 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-167.webp` | `enemy-icon-m-167` |
| 149 | 图片 | 128×128 | 怪物图鉴 · 大地梅杜莎 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-168.webp` | `enemy-icon-m-168` |
| 150 | 图片 | 128×128 | 怪物图鉴 · 阿剌克涅 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-169.webp` | `enemy-icon-m-169` |
| 151 | 图片 | 128×128 | 怪物图鉴 · 美狄亚 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-170.webp` | `enemy-icon-m-170` |
| 152 | 图片 | 128×128 | 怪物图鉴 · 梅萨里娜 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-171.webp` | `enemy-icon-m-171` |
| 153 | 图片 | 128×128 | 怪物图鉴 · 哥布林王子 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-172.webp` | `enemy-icon-m-172` |
| 154 | 图片 | 128×128 | 怪物图鉴 · 黑暗巫师 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-173.webp` | `enemy-icon-m-173` |
| 155 | 图片 | 128×128 | 怪物图鉴 · 暗黑魔道师 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-174.webp` | `enemy-icon-m-174` |
| 156 | 图片 | 128×128 | 怪物图鉴 · 鬼怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-175.webp` | `enemy-icon-m-175` |
| 157 | 图片 | 128×128 | 怪物图鉴 · 强化幽鬼兵 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-177.webp` | `enemy-icon-m-177` |
| 158 | 图片 | 128×128 | 怪物图鉴 · 佐尔达多士兵 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-178.webp` | `enemy-icon-m-178` |
| 159 | 图片 | 128×128 | 怪物图鉴 · 中尉 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-179.webp` | `enemy-icon-m-179` |
| 160 | 图片 | 128×128 | 怪物图鉴 · 惩罚者 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-180.webp` | `enemy-icon-m-180` |
| 161 | 图片 | 128×128 | 怪物图鉴 · 上级食人魔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-182.webp` | `enemy-icon-m-182` |
| 162 | 图片 | 128×128 | 怪物图鉴 · 狂暴食人魔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-183.webp` | `enemy-icon-m-183` |
| 163 | 图片 | 128×128 | 怪物图鉴 · 卡布拉冈 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-184.webp` | `enemy-icon-m-184` |
| 164 | 图片 | 128×128 | 怪物图鉴 · 山丘基迦巨人 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-185.webp` | `enemy-icon-m-185` |
| 165 | 图片 | 128×128 | 怪物图鉴 · 雷电基迦巨人 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-186.webp` | `enemy-icon-m-186` |
| 166 | 图片 | 128×128 | 怪物图鉴 · 杰克尔图 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-187.webp` | `enemy-icon-m-187` |
| 167 | 图片 | 128×128 | 怪物图鉴 · 看守者 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-188.webp` | `enemy-icon-m-188` |
| 168 | 图片 | 128×128 | 怪物图鉴 · 迷失搜寻者 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-189.webp` | `enemy-icon-m-189` |
| 169 | 图片 | 128×128 | 怪物图鉴 · 土卫二十一 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-191.webp` | `enemy-icon-m-191` |
| 170 | 图片 | 128×128 | 怪物图鉴 · 奥伯龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-192.webp` | `enemy-icon-m-192` |
| 171 | 图片 | 128×128 | 怪物图鉴 · 伊俄 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-193.webp` | `enemy-icon-m-193` |
| 172 | 图片 | 128×128 | 怪物图鉴 · 欧罗巴 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-194.webp` | `enemy-icon-m-194` |
| 173 | 图片 | 128×128 | 怪物图鉴 · 掘地装甲 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-195.webp` | `enemy-icon-m-195` |
| 174 | 图片 | 128×128 | 怪物图鉴 · 木卫三 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-196.webp` | `enemy-icon-m-196` |
| 175 | 图片 | 128×128 | 怪物图鉴 · 飞龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-198.webp` | `enemy-icon-m-198` |
| 176 | 图片 | 128×128 | 怪物图鉴 · 小型罗普罗斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-199.webp` | `enemy-icon-m-199` |
| 177 | 图片 | 128×128 | 怪物图鉴 · 白金龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-200.webp` | `enemy-icon-m-200` |
| 178 | 图片 | 128×128 | 怪物图鉴 · 异龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-201.webp` | `enemy-icon-m-201` |
| 179 | 图片 | 128×128 | 怪物图鉴 · 混沌龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-203.webp` | `enemy-icon-m-203` |
| 180 | 图片 | 128×128 | 怪物图鉴 · 熔龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-204.webp` | `enemy-icon-m-204` |
| 181 | 图片 | 128×128 | 怪物图鉴 · 多头巨蛇 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-205.webp` | `enemy-icon-m-205` |
| 182 | 图片 | 128×128 | 怪物图鉴 · 弥祁 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-207.webp` | `enemy-icon-m-207` |
| 183 | 图片 | 128×128 | 怪物图鉴 · 诅咒雷多斯龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-210.webp` | `enemy-icon-m-210` |
| 184 | 图片 | 128×128 | 怪物图鉴 · 火之幽光 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-211.webp` | `enemy-icon-m-211` |
| 185 | 图片 | 128×128 | 怪物图鉴 · 电光幽光 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-212.webp` | `enemy-icon-m-212` |
| 186 | 图片 | 128×128 | 怪物图鉴 · 暗夜幽光 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-213.webp` | `enemy-icon-m-213` |
| 187 | 图片 | 128×128 | 怪物图鉴 · 暗黑元素 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-214.webp` | `enemy-icon-m-214` |
| 188 | 图片 | 128×128 | 怪物图鉴 · 辉白元素 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-215.webp` | `enemy-icon-m-215` |
| 189 | 图片 | 128×128 | 怪物图鉴 · 翠风元素 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-216.webp` | `enemy-icon-m-216` |
| 190 | 图片 | 128×128 | 怪物图鉴 · 冰蓝元素 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-217.webp` | `enemy-icon-m-217` |
| 191 | 图片 | 128×128 | 怪物图鉴 · 大地元素 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-218.webp` | `enemy-icon-m-218` |
| 192 | 图片 | 128×128 | 怪物图鉴 · 达米亚 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-219.webp` | `enemy-icon-m-219` |
| 193 | 图片 | 128×128 | 怪物图鉴 · 丝卡蒂 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-220.webp` | `enemy-icon-m-220` |
| 194 | 图片 | 128×128 | 怪物图鉴 · 水晶石 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-221.webp` | `enemy-icon-m-221` |
| 195 | 图片 | 128×128 | 怪物图鉴 · 火灵阿塔尔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-222.webp` | `enemy-icon-m-222` |
| 196 | 图片 | 128×128 | 怪物图鉴 · 海姆达尔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-223.webp` | `enemy-icon-m-223` |
| 197 | 图片 | 128×128 | 怪物图鉴 · 彷徨之物 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-224.webp` | `enemy-icon-m-224` |
| 198 | 图片 | 128×128 | 怪物图鉴 · 厌恶之物 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-225.webp` | `enemy-icon-m-225` |
| 199 | 图片 | 128×128 | 怪物图鉴 · 不祥之物 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-226.webp` | `enemy-icon-m-226` |
| 200 | 图片 | 128×128 | 怪物图鉴 · 求血之物 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-227.webp` | `enemy-icon-m-227` |
| 201 | 图片 | 128×128 | 怪物图鉴 · 猎蜂 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-229.webp` | `enemy-icon-m-229` |
| 202 | 图片 | 128×128 | 怪物图鉴 · 振翅螳螂 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-230.webp` | `enemy-icon-m-230` |
| 203 | 图片 | 128×128 | 怪物图鉴 · 死亡潜蝎 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-231.webp` | `enemy-icon-m-231` |
| 204 | 图片 | 128×128 | 怪物图鉴 · 鲜血巨虫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-232.webp` | `enemy-icon-m-232` |
| 205 | 图片 | 128×128 | 怪物图鉴 · 滑行蠕虫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-233.webp` | `enemy-icon-m-233` |
| 206 | 图片 | 128×128 | 怪物图鉴 · 野生冰原蚁狮 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-234.webp` | `enemy-icon-m-234` |
| 207 | 图片 | 128×128 | 怪物图鉴 · 黑牙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-235.webp` | `enemy-icon-m-235` |
| 208 | 图片 | 128×128 | 怪物图鉴 · 死亡面具 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-236.webp` | `enemy-icon-m-236` |
| 209 | 图片 | 128×128 | 怪物图鉴 · 罗塞塔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-237.webp` | `enemy-icon-m-237` |
| 210 | 图片 | 128×128 | 怪物图鉴 · 诅咒石板 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-238.webp` | `enemy-icon-m-238` |
| 211 | 图片 | 128×128 | 怪物图鉴 · 青铜 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-239.webp` | `enemy-icon-m-239` |
| 212 | 图片 | 128×128 | 怪物图鉴 · 冰雕像 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-240.webp` | `enemy-icon-m-240` |
| 213 | 图片 | 128×128 | 怪物图鉴 · 古代石像 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-241.webp` | `enemy-icon-m-241` |
| 214 | 图片 | 128×128 | 怪物图鉴 · 触手妖 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-242.webp` | `enemy-icon-m-242` |
| 215 | 图片 | 128×128 | 怪物图鉴 · 突袭触手妖 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-243.webp` | `enemy-icon-m-243` |
| 216 | 图片 | 128×128 | 怪物图鉴 · 蓝色触手妖 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-244.webp` | `enemy-icon-m-244` |
| 217 | 图片 | 128×128 | 怪物图鉴 · 红色触手妖 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-245.webp` | `enemy-icon-m-245` |
| 218 | 图片 | 128×128 | 怪物图鉴 · 金属触手妖 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-246.webp` | `enemy-icon-m-246` |
| 219 | 图片 | 128×128 | 怪物图鉴 · 贝尔芬格 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-249.webp` | `enemy-icon-m-249` |
| 220 | 图片 | 128×128 | 怪物图鉴 · 锐牙魔石兽 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-250.webp` | `enemy-icon-m-250` |
| 221 | 图片 | 128×128 | 怪物图鉴 · 矿石狼犬 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-251.webp` | `enemy-icon-m-251` |
| 222 | 图片 | 128×128 | 怪物图鉴 · 妖藤 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-252.webp` | `enemy-icon-m-252` |
| 223 | 图片 | 128×128 | 怪物图鉴 · 阿迪纽姆 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-253.webp` | `enemy-icon-m-253` |
| 224 | 图片 | 128×128 | 怪物图鉴 · 皮可大口花 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-254.webp` | `enemy-icon-m-254` |
| 225 | 图片 | 128×128 | 怪物图鉴 · 毁灭魔界花 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-257.webp` | `enemy-icon-m-257` |
| 226 | 图片 | 128×128 | 怪物图鉴 · 魔界花侯爵 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-258.webp` | `enemy-icon-m-258` |
| 227 | 图片 | 128×128 | 怪物图鉴 · 茅膏菜 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-259.webp` | `enemy-icon-m-259` |
| 228 | 图片 | 128×128 | 怪物图鉴 · 鲜血之花 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-260.webp` | `enemy-icon-m-260` |
| 229 | 图片 | 128×128 | 怪物图鉴 · 尸生花 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-261.webp` | `enemy-icon-m-261` |
| 230 | 图片 | 128×128 | 怪物图鉴 · 梦魔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-262.webp` | `enemy-icon-m-262` |
| 231 | 图片 | 128×128 | 怪物图鉴 · 亡魂 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-263.webp` | `enemy-icon-m-263` |
| 232 | 图片 | 128×128 | 怪物图鉴 · 僵尸战士 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-264.webp` | `enemy-icon-m-264` |
| 233 | 图片 | 128×128 | 怪物图鉴 · 飞灵 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-265.webp` | `enemy-icon-m-265` |
| 234 | 图片 | 128×128 | 怪物图鉴 · 漩涡 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-266.webp` | `enemy-icon-m-266` |
| 235 | 图片 | 128×128 | 怪物图鉴 · 古代龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-269.webp` | `enemy-icon-m-269` |
| 236 | 图片 | 128×128 | 怪物图鉴 · 狱蟾蜍 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-270.webp` | `enemy-icon-m-270` |
| 237 | 图片 | 128×128 | 怪物图鉴 · 夺灵魔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-275.webp` | `enemy-icon-m-275` |
| 238 | 图片 | 128×128 | 怪物图鉴 · 恶魔乌贼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-276.webp` | `enemy-icon-m-276` |
| 239 | 图片 | 128×128 | 怪物图鉴 · 精锐剑斗兵 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-277.webp` | `enemy-icon-m-277` |
| 240 | 图片 | 128×128 | 怪物图鉴 · 突击兵 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-278.webp` | `enemy-icon-m-278` |
| 241 | 图片 | 128×128 | 怪物图鉴 · 重炮兵 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-279.webp` | `enemy-icon-m-279` |
| 242 | 图片 | 128×128 | 怪物图鉴 · 余烬龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-280.webp` | `enemy-icon-m-280` |
| 243 | 图片 | 128×128 | 怪物图鉴 · 雏鸟 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-282.webp` | `enemy-icon-m-282` |
| 244 | 图片 | 128×128 | 怪物图鉴 · 白峰鸟 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-283.webp` | `enemy-icon-m-283` |
| 245 | 图片 | 128×128 | 怪物图鉴 · 坚喙雏鸟 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-284.webp` | `enemy-icon-m-284` |
| 246 | 图片 | 128×128 | 怪物图鉴 · A式魔导装甲改 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-287.webp` | `enemy-icon-m-287` |
| 247 | 图片 | 128×128 | 怪物图鉴 · 野战型A式魔导装甲 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-288.webp` | `enemy-icon-m-288` |
| 248 | 图片 | 128×128 | 怪物图鉴 · 提灯怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-289.webp` | `enemy-icon-m-289` |
| 249 | 图片 | 128×128 | 怪物图鉴 · 提灯怪首领 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-290.webp` | `enemy-icon-m-290` |
| 250 | 图片 | 128×128 | 怪物图鉴 · 小金币龟 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-293.webp` | `enemy-icon-m-293` |
| 251 | 图片 | 128×128 | 怪物图鉴 · 金币龟 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-294.webp` | `enemy-icon-m-294` |
| 252 | 图片 | 128×128 | 怪物图鉴 · 金币龟王 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-295.webp` | `enemy-icon-m-295` |
| 253 | 图片 | 128×128 | 怪物图鉴 · 金属小仙人掌 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-296.webp` | `enemy-icon-m-296` |
| 254 | 图片 | 128×128 | 怪物图鉴 · 金属仙人掌 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-297.webp` | `enemy-icon-m-297` |
| 255 | 图片 | 128×128 | 怪物图鉴 · 金属巨型仙人掌 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-298.webp` | `enemy-icon-m-298` |
| 256 | 图片 | 128×128 | 怪物图鉴 · 黄瓮 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-299.webp` | `enemy-icon-m-299` |
| 257 | 图片 | 128×128 | 怪物图鉴 · 绿瓮 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-300.webp` | `enemy-icon-m-300` |
| 258 | 图片 | 128×128 | 怪物图鉴 · 红瓮 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-301.webp` | `enemy-icon-m-301` |
| 259 | 图片 | 128×128 | 怪物图鉴 · 蓝瓮 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-302.webp` | `enemy-icon-m-302` |
| 260 | 图片 | 128×128 | 怪物图鉴 · 紫瓮 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-303.webp` | `enemy-icon-m-303` |
| 261 | 图片 | 128×128 | 怪物图鉴 · 白瓮 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-304.webp` | `enemy-icon-m-304` |
| 262 | 图片 | 800×450 | 怪物图鉴 · 矿地爬虫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch5-2.webp` | `boss-ch5-2` |
| 263 | 图片 | 128×128 | 怪物图鉴 · 地龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-306.webp` | `enemy-icon-m-306` |
| 264 | 图片 | 128×128 | 怪物图鉴 · 食人魔法师 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-307.webp` | `enemy-icon-m-307` |
| 265 | 图片 | 128×128 | 怪物图鉴 · 仙人掌巨怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-352.webp` | `enemy-icon-m-352` |
| 266 | 图片 | 800×450 | 怪物图鉴 · 常暗之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-veritas-dark.webp` | `boss-veritas-dark` |
| 267 | 图片 | 800×450 | 怪物图鉴 · 贝尔摩达 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-belmodar.webp` | `boss-belmodar` |
| 268 | 图片 | 128×128 | 怪物图鉴 · 大天骸骨 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-402.webp` | `enemy-icon-m-402` |
| 269 | 图片 | 128×128 | 怪物图鉴 · 蚁狮 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-405.webp` | `enemy-icon-m-405` |
| 270 | 图片 | 128×128 | 怪物图鉴 · 守护者 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-406.webp` | `enemy-icon-m-406` |
| 271 | 图片 | 128×128 | 怪物图鉴 · 阿德剌斯特亚 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-407.webp` | `enemy-icon-m-407` |
| 272 | 图片 | 800×450 | 怪物图鉴 · 提丰 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch5-5.webp` | `boss-ch5-5` |
| 273 | 图片 | 128×128 | 怪物图鉴 · 天风之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-409.webp` | `enemy-icon-m-409` |
| 274 | 图片 | 128×128 | 怪物图鉴 · 水华之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-411.webp` | `enemy-icon-m-411` |
| 275 | 图片 | 128×128 | 怪物图鉴 · 劫火之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-413.webp` | `enemy-icon-m-413` |
| 276 | 图片 | 800×450 | 怪物图鉴 · 埃文 | — | 攻略站图（截图：游民星空（英文界面）） `images/external/gamersky/gk-p40-01-107.jpg` | `boss-ch4-2` |
| 277 | 图片 | 128×128 | 怪物图鉴 · 拉扎罗夫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-415.webp` | `enemy-icon-m-415` |
| 278 | 图片 | 128×128 | 怪物图鉴 · 魔人菲娜 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-416.webp` | `enemy-icon-m-416` |
| 279 | 图片 | 128×128 | 怪物图鉴 · 光辉之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-417.webp` | `enemy-icon-m-417` |
| 280 | 图片 | 128×128 | 怪物图鉴 · 艾达利特 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-418.webp` | `enemy-icon-m-418` |
| 281 | 图片 | 800×450 | 怪物图鉴 · 拉斯韦尔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-lasswell-story.webp` | `boss-lasswell-story` |
| 282 | 图片 | 128×128 | 怪物图鉴 · 冰刃之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-420.webp` | `enemy-icon-m-420` |
| 283 | 图片 | 128×128 | 怪物图鉴 · 王土之维利亚斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-421.webp` | `enemy-icon-m-421` |
| 284 | 图片 | 800×450 | 怪物图鉴 · 贝希摩斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch8-3.webp` | `boss-ch8-3` |
| 285 | 图片 | 128×128 | 怪物图鉴 · 苏尔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-423.webp` | `enemy-icon-m-423` |
| 286 | 图片 | 800×450 | 怪物图鉴 · 混沌之暗 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch8-6.webp` | `boss-ch8-6` |
| 287 | 图片 | 128×128 | 怪物图鉴 · 佐尔达多皇帝 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-426.webp` | `enemy-icon-m-426` |
| 288 | 图片 | 800×450 | 怪物图鉴 · 比布罗斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch5-6.webp` | `boss-ch5-6` |
| 289 | 图片 | 128×128 | 怪物图鉴 · 沙地巨虫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-431.webp` | `enemy-icon-m-431` |
| 290 | 图片 | 128×128 | 怪物图鉴 · 大地巨虫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-432.webp` | `enemy-icon-m-432` |
| 291 | 图片 | 128×128 | 怪物图鉴 · 比奇大口花 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-434.webp` | `enemy-icon-m-434` |
| 292 | 图片 | 128×128 | 怪物图鉴 · 沉睡狮 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-436.webp` | `enemy-icon-m-436` |
| 293 | 图片 | 800×450 | 怪物图鉴 · 液态火焰 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch5-4.webp` | `boss-ch5-4` |
| 294 | 图片 | 128×128 | 怪物图鉴 · 液态雷电 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-440.webp` | `enemy-icon-m-440` |
| 295 | 图片 | 128×128 | 怪物图鉴 · 巨龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-443.webp` | `enemy-icon-m-443` |
| 296 | 图片 | 800×450 | 怪物图鉴 · 铁巨人 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-iron-giant-prologue.webp` | `boss-iron-giant-prologue` |
| 297 | 图片 | 128×128 | 怪物图鉴 · 炸弹之父 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-446.webp` | `enemy-icon-m-446` |
| 298 | 图片 | 128×128 | 怪物图鉴 · 炸弹之母 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-447.webp` | `enemy-icon-m-447` |
| 299 | 图片 | 128×128 | 怪物图鉴 · 上古壳龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-448.webp` | `enemy-icon-m-448` |
| 300 | 图片 | 128×128 | 怪物图鉴 · 塞壬 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-451.webp` | `enemy-icon-m-451` |
| 301 | 图片 | 128×128 | 怪物图鉴 · 伊弗利特 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-452.webp` | `enemy-icon-m-452` |
| 302 | 图片 | 128×128 | 怪物图鉴 · 希瓦 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-453.webp` | `enemy-icon-m-453` |
| 303 | 图片 | 128×128 | 怪物图鉴 · 拉姆 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-454.webp` | `enemy-icon-m-454` |
| 304 | 图片 | 128×128 | 怪物图鉴 · 奥丁的幻影 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-456.webp` | `enemy-icon-m-456` |
| 305 | 图片 | 128×128 | 怪物图鉴 · 泰坦 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-457.webp` | `enemy-icon-m-457` |
| 306 | 图片 | 128×128 | 怪物图鉴 · 巴哈姆特 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-458.webp` | `enemy-icon-m-458` |
| 307 | 图片 | 128×128 | 怪物图鉴 · 利维亚桑 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-459.webp` | `enemy-icon-m-459` |
| 308 | 图片 | 640×360 | 怪物图鉴 · 暗黑巴哈姆特 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-460.webp` | `enemy-shot-m-460` |
| 309 | 图片 | 640×360 | 怪物图鉴 · 艾鲁那特 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-461.webp` | `enemy-shot-m-461` |
| 310 | 图片 | 800×450 | 怪物图鉴 · 右手 | — | 攻略站图（截图：Game8（英文界面）） `images/external/game8co/boss-ch8-7-right-hand.webp` | `boss-ch8-7` |
| 311 | 图片 | 800×450 | 怪物图鉴 · 左手 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch8-8-left-hand.webp` | `boss-ch8-8` |
| 312 | 图片 | 640×360 | 怪物图鉴 · 夏乌拉 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-471.webp` | `enemy-shot-m-471` |
| 313 | 图片 | 640×360 | 怪物图鉴 · 阿尔赫那 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-481.webp` | `enemy-shot-m-481` |
| 314 | 图片 | 640×360 | 怪物图鉴 · 温德米亚特里克斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-491.webp` | `enemy-shot-m-491` |
| 315 | 图片 | 640×360 | 怪物图鉴 · 究极神兵 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-592.webp` | `enemy-shot-m-592` |
| 316 | 图片 | 128×128 | 怪物图鉴 · 萨菲罗斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-595.webp` | `enemy-icon-m-595` |
| 317 | 图片 | 128×128 | 怪物图鉴 · 吉尔伽美什 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-596.webp` | `enemy-icon-m-596` |
| 318 | 图片 | 640×360 | 怪物图鉴 · 达比 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-601.webp` | `enemy-shot-m-601` |
| 319 | 图片 | 640×360 | 怪物图鉴 · 特古明 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-611.webp` | `enemy-shot-m-611` |
| 320 | 图片 | 640×360 | 怪物图鉴 · 布拉奇乌姆 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-621.webp` | `enemy-shot-m-621` |
| 321 | 图片 | 640×360 | 怪物图鉴 · 萨达鲁丝德 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-631.webp` | `enemy-shot-m-631` |
| 322 | 图片 | 640×360 | 怪物图鉴 · 榭拉坦 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-641.webp` | `enemy-shot-m-641` |
| 323 | 图片 | 640×360 | 怪物图鉴 · 阿尔菲戈 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-651.webp` | `enemy-shot-m-651` |
| 324 | 图片 | 640×360 | 怪物图鉴 · 阿达非拉 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-661.webp` | `enemy-shot-m-661` |
| 325 | 图片 | 640×360 | 怪物图鉴 · 努奇 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-671.webp` | `enemy-shot-m-671` |
| 326 | 图片 | 128×128 | 怪物图鉴 · 愤怒的咆哮 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-690.webp` | `enemy-icon-m-690` |
| 327 | 图片 | 128×128 | 怪物图鉴 · 嫉妒的凝视 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-691.webp` | `enemy-icon-m-691` |
| 328 | 图片 | 128×128 | 怪物图鉴 · 贪婪的振翼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-693.webp` | `enemy-icon-m-693` |
| 329 | 图片 | 128×128 | 怪物图鉴 · 饥饿之颚 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-695.webp` | `enemy-icon-m-695` |
| 330 | 图片 | 128×128 | 怪物图鉴 · 虚伪之爱 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-696.webp` | `enemy-icon-m-696` |
| 331 | 图片 | 128×128 | 怪物图鉴 · 饿鬼Ver2 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2004.webp` | `enemy-icon-m-2004` |
| 332 | 图片 | 128×128 | 怪物图鉴 · 天风的手下 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2005.webp` | `enemy-icon-m-2005` |
| 333 | 图片 | 128×128 | 怪物图鉴 · 天风的守护者 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2006.webp` | `enemy-icon-m-2006` |
| 334 | 图片 | 128×128 | 怪物图鉴 · 水晶核 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2007.webp` | `enemy-icon-m-2007` |
| 335 | 图片 | 128×128 | 怪物图鉴 · 水龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2012.webp` | `enemy-icon-m-2012` |
| 336 | 图片 | 128×128 | 怪物图鉴 · 海浪罗普罗斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2013.webp` | `enemy-icon-m-2013` |
| 337 | 图片 | 128×128 | 怪物图鉴 · 蓝色尖齿鱼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2014.webp` | `enemy-icon-m-2014` |
| 338 | 图片 | 128×128 | 怪物图鉴 · 光之石 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2015.webp` | `enemy-icon-m-2015` |
| 339 | 图片 | 128×128 | 怪物图鉴 · 陆栖尖齿鱼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2018.webp` | `enemy-icon-m-2018` |
| 340 | 图片 | 128×128 | 怪物图鉴 · 劫掠者 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2019.webp` | `enemy-icon-m-2019` |
| 341 | 图片 | 128×128 | 怪物图鉴 · 修格斯 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2020.webp` | `enemy-icon-m-2020` |
| 342 | 图片 | 800×450 | 怪物图鉴 · 毒花妖 | — | 攻略站图（截图：Game8（英文界面）） `images/external/game8co/boss-poison-flora.webp` | `boss-poison-flower` |
| 343 | 图片 | 800×450 | 怪物图鉴 · 假士兵 | — | 攻略站图（截图：Game8（英文界面）） `images/external/game8co/boss-fake-soldier.webp` | `boss-fake-soldier` |
| 344 | 图片 | 128×128 | 怪物图鉴 · 近卫幽鬼兵 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2025.webp` | `enemy-icon-m-2025` |
| 345 | 图片 | 128×128 | 怪物图鉴 · 鲁克鸟 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2026.webp` | `enemy-icon-m-2026` |
| 346 | 图片 | 128×128 | 怪物图鉴 · 夺心魔 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2028.webp` | `enemy-icon-m-2028` |
| 347 | 图片 | 128×128 | 怪物图鉴 · 饿鬼Ver5 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2029.webp` | `enemy-icon-m-2029` |
| 348 | 图片 | 128×128 | 怪物图鉴 · 实验体9号 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2030.webp` | `enemy-icon-m-2030` |
| 349 | 图片 | 128×128 | 怪物图鉴 · 999号 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2031.webp` | `enemy-icon-m-2031` |
| 350 | 图片 | 128×128 | 怪物图鉴 · 炎蝮蛇 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2032.webp` | `enemy-icon-m-2032` |
| 351 | 图片 | 128×128 | 怪物图鉴 · 歌革玛各 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2033.webp` | `enemy-icon-m-2033` |
| 352 | 图片 | 800×450 | 怪物图鉴 · 魔列车的本体 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/boss-ch5-1.webp` | `boss-ch5-1` |
| 353 | 图片 | 128×128 | 怪物图鉴 · 莎乐美 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2044.webp` | `enemy-icon-m-2044` |
| 354 | 图片 | 128×128 | 怪物图鉴 · 霜巨人 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2045.webp` | `enemy-icon-m-2045` |
| 355 | 图片 | 640×360 | 怪物图鉴 · 变异魔界花 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-2046.webp` | `enemy-shot-m-2046` |
| 356 | 图片 | 640×360 | 怪物图鉴 · 塔耳塔罗斯龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-2047.webp` | `enemy-shot-m-2047` |
| 357 | 图片 | 640×360 | 怪物图鉴 · 地下墓穴 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-2048.webp` | `enemy-shot-m-2048` |
| 358 | 图片 | 640×360 | 怪物图鉴 · 死冥爬虫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-2049.webp` | `enemy-shot-m-2049` |
| 359 | 图片 | 640×360 | 怪物图鉴 · 恐惧巨人 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-2050.webp` | `enemy-shot-m-2050` |
| 360 | 图片 | 640×360 | 怪物图鉴 · 巨型雷多斯龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-2051.webp` | `enemy-shot-m-2051` |
| 361 | 图片 | 640×360 | 怪物图鉴 · 威胁魔界花 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-2052.webp` | `enemy-shot-m-2052` |
| 362 | 图片 | 128×128 | 怪物图鉴 · 巨人 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2056.webp` | `enemy-icon-m-2056` |
| 363 | 图片 | 128×128 | 怪物图鉴 · 方舟石像鬼 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2058.webp` | `enemy-icon-m-2058` |
| 364 | 图片 | 128×128 | 怪物图鉴 · 魔界花 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2061.webp` | `enemy-icon-m-2061` |
| 365 | 图片 | 128×128 | 怪物图鉴 · 心灵元素 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2075.webp` | `enemy-icon-m-2075` |
| 366 | 图片 | 128×128 | 怪物图鉴 · 古代石像兽 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2086.webp` | `enemy-icon-m-2086` |
| 367 | 图片 | 128×128 | 怪物图鉴 · 失控魔导兵器 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2087.webp` | `enemy-icon-m-2087` |
| 368 | 图片 | 128×128 | 怪物图鉴 · 希瓦的元素 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-2088.webp` | `enemy-icon-m-2088` |
| 369 | 图片 | 640×360 | 怪物图鉴 · 吞空巨虫 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-4014.webp` | `enemy-shot-m-4014` |
| 370 | 图片 | 640×360 | 怪物图鉴 · 希登 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-4015.webp` | `enemy-shot-m-4015` |
| 371 | 图片 | 640×360 | 怪物图鉴 · 堂大口花 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-4016.webp` | `enemy-shot-m-4016` |
| 372 | 图片 | 640×360 | 怪物图鉴 · 死亡机器 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-4017.webp` | `enemy-shot-m-4017` |
| 373 | 图片 | 640×360 | 怪物图鉴 · 巨无霸仙人掌巨怪 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-4018.webp` | `enemy-shot-m-4018` |
| 374 | 图片 | 128×128 | 怪物图鉴 · 魔界花皇后 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-icon-m-4019.webp` | `enemy-icon-m-4019` |
| 375 | 图片 | 640×360 | 怪物图鉴 · 圣龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-4020.webp` | `enemy-shot-m-4020` |
| 376 | 图片 | 640×360 | 怪物图鉴 · 终焉魔兽 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-4021.webp` | `enemy-shot-m-4021` |
| 377 | 图片 | 640×360 | 怪物图鉴 · 神龙 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-4022.webp` | `enemy-shot-m-4022` |
| 378 | 图片 | 640×360 | 怪物图鉴 · 欧米茄 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/enemy-shot-m-4023.webp` | `enemy-shot-m-4023` |

## 能力索引（`abilities.html`，0 处）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |

## 装备与能力（`equipment.html`，1 处，1 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 960×540 | 各英雄最强武器与防具武器第 1 条为最强「改」形态（伤害上限 99,999）；装备「改」防具是该种类最强 · 菜单「装备 & 能力」：装备、幻兵、能力列表与可装备列表 | 菜单「装备 & 能力」：装备、幻兵、能力列表与可装备列表 | 官方图（© SQUARE ENIX · Steam 商店页） `images/official/steam/steam-06.jpg` | `equipment-menu` |

## 迷宫谜题与祠堂（`puzzles.html`，1 处，1 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 960×540 | 页面 | 地图示意 · 第 6 章 至圣殿区域地图 | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/map-ch6-seiden.webp` | `puzzles-overview` |

## 竞技场（`arena.html`，0 处）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |

## 偷窃（`steal.html`，0 处）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |

## 刷资源（`farming.html`，0 处）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |

## 收集清单（`checklist.html`，412 处，378 处已有图）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 图片 | 640×360 | 收集清单 · 商业区 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-1-1.webp` | `slate-shot-1-1-1` |
| 2 | 图片 | 640×360 | 收集清单 · 柯尔村 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-2-1.webp` | `slate-shot-1-2-1` |
| 3 | 图片 | 640×360 | 收集清单 · 港都格兰珀特 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-3-1.webp` | `slate-shot-1-3-1` |
| 4 | 图片 | 640×360 | 收集清单 · 港都格兰珀特 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-3-2.webp` | `slate-shot-1-3-2` |
| 5 | 图片 | 640×360 | 收集清单 · 塞壬之塔 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-4-1.webp` | `slate-shot-1-4-1` |
| 6 | 图片 | 640×360 | 收集清单 · 塞壬之塔 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-4-2.webp` | `slate-shot-1-4-2` |
| 7 | 图片 | 640×360 | 收集清单 · 塞壬之塔 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-4-3.webp` | `slate-shot-1-4-3` |
| 8 | 图片 | 640×360 | 收集清单 · 剑之洞窟 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-5-1.webp` | `slate-shot-1-5-1` |
| 9 | 图片 | 640×360 | 收集清单 · 纳夏特镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-6-1.webp` | `slate-shot-1-6-1` |
| 10 | 图片 | 640×360 | 收集清单 · 纳夏特镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-6-2.webp` | `slate-shot-1-6-2` |
| 11 | 图片 | 640×360 | 收集清单 · 克罗伯斯遗迹 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-7-1.webp` | `slate-shot-1-7-1` |
| 12 | 图片 | 640×360 | 收集清单 · 克罗伯斯遗迹 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-1-7-2.webp` | `slate-shot-1-7-2` |
| 13 | 图片 | 640×360 | 收集清单 · 工业都市迪尔马基亚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-1-1.webp` | `slate-shot-2-1-1` |
| 14 | 图片 | 640×360 | 收集清单 · 工业都市迪尔马基亚 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-1-2.webp` | `slate-shot-2-1-2` |
| 15 | 图片 | 640×360 | 收集清单 · 造船厂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-2-1.webp` | `slate-shot-2-2-1` |
| 16 | 图片 | 640×360 | 收集清单 · 造船厂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-2-2.webp` | `slate-shot-2-2-2` |
| 17 | 图片 | 640×360 | 收集清单 · 雷鸣山 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-3-1.webp` | `slate-shot-2-3-1` |
| 18 | 图片 | 640×360 | 收集清单 · 雷鸣山 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-3-2.webp` | `slate-shot-2-3-2` |
| 19 | 图片 | 640×360 | 收集清单 · 雷鸣山 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-3-3.webp` | `slate-shot-2-3-3` |
| 20 | 图片 | 640×360 | 收集清单 · 矮人的工坊 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-4-1.webp` | `slate-shot-2-4-1` |
| 21 | 图片 | 640×360 | 收集清单 · 矮人的工坊 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-4-2.webp` | `slate-shot-2-4-2` |
| 22 | 图片 | 640×360 | 收集清单 · 莫布里兹飞空艇工厂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-5-1.webp` | `slate-shot-2-5-1` |
| 23 | 图片 | 640×360 | 收集清单 · 莫布里兹飞空艇工厂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-5-2.webp` | `slate-shot-2-5-2` |
| 24 | 图片 | 640×360 | 收集清单 · 莫布里兹飞空艇工厂 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-5-3.webp` | `slate-shot-2-5-3` |
| 25 | 图片 | 640×360 | 收集清单 · 风之神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-6-1.webp` | `slate-shot-2-6-1` |
| 26 | 图片 | 640×360 | 收集清单 · 风之神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-6-2.webp` | `slate-shot-2-6-2` |
| 27 | 图片 | 640×360 | 收集清单 · 风之神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-2-6-3.webp` | `slate-shot-2-6-3` |
| 28 | 图片 | 640×360 | 收集清单 · 水都奥尔德里昂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-1-1.webp` | `slate-shot-3-1-1` |
| 29 | 图片 | 640×360 | 收集清单 · 水都奥尔德里昂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-1-2.webp` | `slate-shot-3-1-2` |
| 30 | 图片 | 640×360 | 收集清单 · 水都奥尔德里昂 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-1-3.webp` | `slate-shot-3-1-3` |
| 31 | 图片 | 640×360 | 收集清单 · 水都奥尔德里昂 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-1-4.webp` | `slate-shot-3-1-4` |
| 32 | 图片 | 640×360 | 收集清单 · 水之洞窟 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-2-1.webp` | `slate-shot-3-2-1` |
| 33 | 图片 | 640×360 | 收集清单 · 水之洞窟 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-2-2.webp` | `slate-shot-3-2-2` |
| 34 | 图片 | 640×360 | 收集清单 · 水之洞窟 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-2-3.webp` | `slate-shot-3-2-3` |
| 35 | 图片 | 640×360 | 收集清单 · 瀑布回廊 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-3-1.webp` | `slate-shot-3-3-1` |
| 36 | 图片 | 640×360 | 收集清单 · 瀑布回廊 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-3-2.webp` | `slate-shot-3-3-2` |
| 37 | 图片 | 640×360 | 收集清单 · 瀑布回廊 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-3-3.webp` | `slate-shot-3-3-3` |
| 38 | 图片 | 640×360 | 收集清单 · 水之神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-4-1.webp` | `slate-shot-3-4-1` |
| 39 | 图片 | 640×360 | 收集清单 · 水之神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-4-2.webp` | `slate-shot-3-4-2` |
| 40 | 图片 | 640×360 | 收集清单 · 水之神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-4-3.webp` | `slate-shot-3-4-3` |
| 41 | 图片 | 640×360 | 收集清单 · 阿穆尔镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-5-1.webp` | `slate-shot-3-5-1` |
| 42 | 图片 | 640×360 | 收集清单 · 阿穆尔镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-3-5-2.webp` | `slate-shot-3-5-2` |
| 43 | 图片 | 640×360 | 收集清单 · 竞技场 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-1-1.webp` | `slate-shot-4-1-1` |
| 44 | 图片 | 640×360 | 收集清单 · 摩组尔站 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-2-1.webp` | `slate-shot-4-2-1` |
| 45 | 图片 | 640×360 | 收集清单 · 地下隧道 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-3-1.webp` | `slate-shot-4-3-1` |
| 46 | 图片 | 640×360 | 收集清单 · 地下隧道 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-3-2.webp` | `slate-shot-4-3-2` |
| 47 | 图片 | 640×360 | 收集清单 · 反叛军的基地 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-4-1.webp` | `slate-shot-4-4-1` |
| 48 | 图片 | 640×360 | 收集清单 · 反叛军的基地 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-4-2.webp` | `slate-shot-4-4-2` |
| 49 | 图片 | 640×360 | 收集清单 · 兵器工厂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-5-1.webp` | `slate-shot-4-5-1` |
| 50 | 图片 | 640×360 | 收集清单 · 兵器工厂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-5-2.webp` | `slate-shot-4-5-2` |
| 51 | 图片 | 640×360 | 收集清单 · 地牢 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-6-1.webp` | `slate-shot-4-6-1` |
| 52 | 图片 | 640×360 | 收集清单 · 地牢 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-6-2.webp` | `slate-shot-4-6-2` |
| 53 | 图片 | 640×360 | 收集清单 · 佐尔达多城 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-7-1.webp` | `slate-shot-4-7-1` |
| 54 | 图片 | 640×360 | 收集清单 · 佐尔达多城 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-7-2.webp` | `slate-shot-4-7-2` |
| 55 | 图片 | 640×360 | 收集清单 · 佐尔达多城前广场 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-8-1.webp` | `slate-shot-4-8-1` |
| 56 | 图片 | 640×360 | 收集清单 · 帝都居住区 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-9-1.webp` | `slate-shot-4-9-1` |
| 57 | 图片 | 640×360 | 收集清单 · 贫民窟 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-10-1.webp` | `slate-shot-4-10-1` |
| 58 | 图片 | 640×360 | 收集清单 · 帝都前车站 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-4-11-1.webp` | `slate-shot-4-11-1` |
| 59 | 图片 | 640×360 | 收集清单 · 魔道都市密西迪亚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-1-1.webp` | `slate-shot-5-1-1` |
| 60 | 图片 | 640×360 | 收集清单 · 魔道都市密西迪亚 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-1-2.webp` | `slate-shot-5-1-2` |
| 61 | 图片 | 640×360 | 收集清单 · 魔道都市密西迪亚 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-1-3.webp` | `slate-shot-5-1-3` |
| 62 | 图片 | 640×360 | 收集清单 · 苏尼乌村 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-2-1.webp` | `slate-shot-5-2-1` |
| 63 | 图片 | 640×360 | 收集清单 · 苏尼乌村 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-2-2.webp` | `slate-shot-5-2-2` |
| 64 | 图片 | 640×360 | 收集清单 · 无名古城 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-3-1.webp` | `slate-shot-5-3-1` |
| 65 | 图片 | 640×360 | 收集清单 · 无名古城 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-3-2.webp` | `slate-shot-5-3-2` |
| 66 | 图片 | 640×360 | 收集清单 · 魔道图书馆 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-4-1.webp` | `slate-shot-5-4-1` |
| 67 | 图片 | 640×360 | 收集清单 · 魔道图书馆 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-4-2.webp` | `slate-shot-5-4-2` |
| 68 | 图片 | 640×360 | 收集清单 · 菲娜的精神世界 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-5-1.webp` | `slate-shot-5-5-1` |
| 69 | 图片 | 640×360 | 收集清单 · 菲娜的精神世界 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-5-2.webp` | `slate-shot-5-5-2` |
| 70 | 图片 | 640×360 | 收集清单 · 菲娜的精神世界 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-5-3.webp` | `slate-shot-5-5-3` |
| 71 | 图片 | 640×360 | 收集清单 · 菲娜的精神世界 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-5-4.webp` | `slate-shot-5-5-4` |
| 72 | 图片 | 640×360 | 收集清单 · 密西迪亚塔 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-6-1.webp` | `slate-shot-5-6-1` |
| 73 | 图片 | 640×360 | 收集清单 · 密西迪亚塔 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-6-2.webp` | `slate-shot-5-6-2` |
| 74 | 图片 | 640×360 | 收集清单 · 密西迪亚塔 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-6-3.webp` | `slate-shot-5-6-3` |
| 75 | 图片 | 640×360 | 收集清单 · 密西迪亚塔 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-5-6-4.webp` | `slate-shot-5-6-4` |
| 76 | 图片 | 640×360 | 收集清单 · 地下城镇伽贝拉达 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-1-1.webp` | `slate-shot-6-1-1` |
| 77 | 图片 | 640×360 | 收集清单 · 研究所废墟 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-2-1.webp` | `slate-shot-6-2-1` |
| 78 | 图片 | 640×360 | 收集清单 · 研究所废墟 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-2-2.webp` | `slate-shot-6-2-2` |
| 79 | 图片 | 640×360 | 收集清单 · 研究所废墟 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-2-3.webp` | `slate-shot-6-2-3` |
| 80 | 图片 | 640×360 | 收集清单 · 荒废的山路 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-3-1.webp` | `slate-shot-6-3-1` |
| 81 | 图片 | 640×360 | 收集清单 · 荒废的山路 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-3-2.webp` | `slate-shot-6-3-2` |
| 82 | 图片 | 640×360 | 收集清单 · 格罗诺亚神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-4-1.webp` | `slate-shot-6-4-1` |
| 83 | 图片 | 640×360 | 收集清单 · 格罗诺亚神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-4-2.webp` | `slate-shot-6-4-2` |
| 84 | 图片 | 640×360 | 收集清单 · 格罗诺亚神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-4-3.webp` | `slate-shot-6-4-3` |
| 85 | 图片 | 640×360 | 收集清单 · 至圣殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-5-1.webp` | `slate-shot-6-5-1` |
| 86 | 图片 | 640×360 | 收集清单 · 至圣殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-5-2.webp` | `slate-shot-6-5-2` |
| 87 | 图片 | 640×360 | 收集清单 · 达古尔镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-6-6-1.webp` | `slate-shot-6-6-1` |
| 88 | 图片 | 640×360 | 收集清单 · 紫安镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-1-1.webp` | `slate-shot-7-1-1` |
| 89 | 图片 | 640×360 | 收集清单 · 灵峰山 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-2-1.webp` | `slate-shot-7-2-1` |
| 90 | 图片 | 640×360 | 收集清单 · 灵峰山 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-2-2.webp` | `slate-shot-7-2-2` |
| 91 | 图片 | 640×360 | 收集清单 · 流星湖 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-3-1.webp` | `slate-shot-7-3-1` |
| 92 | 图片 | 640×360 | 收集清单 · 漂浮大陆 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-4-1.webp` | `slate-shot-7-4-1` |
| 93 | 图片 | 640×360 | 收集清单 · 漂浮大陆 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-4-2.webp` | `slate-shot-7-4-2` |
| 94 | 图片 | 640×360 | 收集清单 · 林间道路 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-5-1.webp` | `slate-shot-7-5-1` |
| 95 | 图片 | 640×360 | 收集清单 · 林间道路 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-5-2.webp` | `slate-shot-7-5-2` |
| 96 | 图片 | 640×360 | 收集清单 · 龙之颚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-7-6-1.webp` | `slate-shot-7-6-1` |
| 97 | 图片 | 640×360 | 收集清单 · 水晶塔 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-8-1-1.webp` | `slate-shot-8-1-1` |
| 98 | 图片 | 640×360 | 收集清单 · 水晶塔 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-8-1-2.webp` | `slate-shot-8-1-2` |
| 99 | 图片 | 640×360 | 收集清单 · 水晶塔 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/slate-8-1-3.webp` | `slate-shot-8-1-3` |
| 100 | 图片 | 640×360 | 收集清单 · 格兰谢尔特城 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-1-1.webp` | `chest-shot-1-1-1` |
| 101 | 图片 | 640×360 | 收集清单 · 格兰谢尔特城 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-1-2.webp` | `chest-shot-1-1-2` |
| 102 | 图片 | 640×360 | 收集清单 · 格兰谢尔特城 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-1-3.webp` | `chest-shot-1-1-3` |
| 103 | 图片 | 640×360 | 收集清单 · 格兰谢尔特城 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-1-4.webp` | `chest-shot-1-1-4` |
| 104 | 图片 | 640×360 | 收集清单 · 格兰谢尔特城 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-1-5.webp` | `chest-shot-1-1-5` |
| 105 | 占位框 | 640×360 | 收集清单 · 格兰谢尔特城 第 6 个 | — | **待补** | `chest-shot-1-1-6.jpg（.png / .webp 也行）` |
| 106 | 占位框 | 640×360 | 收集清单 · 格兰谢尔特城 第 7 个 | — | **待补** | `chest-shot-1-1-7.jpg（.png / .webp 也行）` |
| 107 | 图片 | 640×360 | 收集清单 · 格兰谢尔特城 第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-1-8.webp` | `chest-shot-1-1-8` |
| 108 | 占位框 | 640×360 | 收集清单 · 格兰谢尔特城 第 9 个 | — | **待补** | `chest-shot-1-1-9.jpg（.png / .webp 也行）` |
| 109 | 图片 | 640×360 | 收集清单 · 米特拉镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-2-1.webp` | `chest-shot-1-2-1` |
| 110 | 图片 | 640×360 | 收集清单 · 米特拉镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-2-2.webp` | `chest-shot-1-2-2` |
| 111 | 图片 | 640×360 | 收集清单 · 米特拉镇 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-2-3.webp` | `chest-shot-1-2-3` |
| 112 | 图片 | 640×360 | 收集清单 · 米特拉镇 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-2-4.webp` | `chest-shot-1-2-4` |
| 113 | 占位框 | 640×360 | 收集清单 · 米特拉镇 第 5 个 | — | **待补** | `chest-shot-1-2-5.jpg（.png / .webp 也行）` |
| 114 | 图片 | 640×360 | 收集清单 · 商业区 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-3-1.webp` | `chest-shot-1-3-1` |
| 115 | 图片 | 640×360 | 收集清单 · 商业区 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-3-2.webp` | `chest-shot-1-3-2` |
| 116 | 图片 | 640×360 | 收集清单 · 商业区 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-3-3.webp` | `chest-shot-1-3-3` |
| 117 | 图片 | 640×360 | 收集清单 · 土之神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-1.webp` | `chest-shot-1-4-1` |
| 118 | 图片 | 640×360 | 收集清单 · 土之神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-2.webp` | `chest-shot-1-4-2` |
| 119 | 图片 | 640×360 | 收集清单 · 土之神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-3.webp` | `chest-shot-1-4-3` |
| 120 | 图片 | 640×360 | 收集清单 · 土之神殿 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-4.webp` | `chest-shot-1-4-4` |
| 121 | 图片 | 640×360 | 收集清单 · 土之神殿 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-5.webp` | `chest-shot-1-4-5` |
| 122 | 图片 | 640×360 | 收集清单 · 土之神殿 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-6.webp` | `chest-shot-1-4-6` |
| 123 | 图片 | 640×360 | 收集清单 · 土之神殿 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-7.webp` | `chest-shot-1-4-7` |
| 124 | 图片 | 640×360 | 收集清单 · 土之神殿 第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-4-8.webp` | `chest-shot-1-4-8` |
| 125 | 图片 | 640×360 | 收集清单 · 王都格兰谢尔特 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-5-1.webp` | `chest-shot-1-5-1` |
| 126 | 图片 | 640×360 | 收集清单 · 王都格兰谢尔特 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-5-2.webp` | `chest-shot-1-5-2` |
| 127 | 图片 | 640×360 | 收集清单 · 港都格兰珀特 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-6-1.webp` | `chest-shot-1-6-1` |
| 128 | 图片 | 640×360 | 收集清单 · 港都格兰珀特 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-6-2.webp` | `chest-shot-1-6-2` |
| 129 | 图片 | 640×360 | 收集清单 · 柯尔村 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-7-1.webp` | `chest-shot-1-7-1` |
| 130 | 图片 | 640×360 | 收集清单 · 柯尔村 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-7-2.webp` | `chest-shot-1-7-2` |
| 131 | 图片 | 640×360 | 收集清单 · 塞壬之塔 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-1.webp` | `chest-shot-1-8-1` |
| 132 | 图片 | 640×360 | 收集清单 · 塞壬之塔 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-2.webp` | `chest-shot-1-8-2` |
| 133 | 图片 | 640×360 | 收集清单 · 塞壬之塔 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-3.webp` | `chest-shot-1-8-3` |
| 134 | 图片 | 640×360 | 收集清单 · 塞壬之塔 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-4.webp` | `chest-shot-1-8-4` |
| 135 | 图片 | 640×360 | 收集清单 · 塞壬之塔 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-5.webp` | `chest-shot-1-8-5` |
| 136 | 图片 | 640×360 | 收集清单 · 塞壬之塔 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-6.webp` | `chest-shot-1-8-6` |
| 137 | 图片 | 640×360 | 收集清单 · 塞壬之塔 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-8-7.webp` | `chest-shot-1-8-7` |
| 138 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 1 个 | — | **待补** | `chest-shot-1-9-1.jpg（.png / .webp 也行）` |
| 139 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 2 个 | — | **待补** | `chest-shot-1-9-2.jpg（.png / .webp 也行）` |
| 140 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 3 个 | — | **待补** | `chest-shot-1-9-3.jpg（.png / .webp 也行）` |
| 141 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 4 个 | — | **待补** | `chest-shot-1-9-4.jpg（.png / .webp 也行）` |
| 142 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 5 个 | — | **待补** | `chest-shot-1-9-5.jpg（.png / .webp 也行）` |
| 143 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 6 个 | — | **待补** | `chest-shot-1-9-6.jpg（.png / .webp 也行）` |
| 144 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 7 个 | — | **待补** | `chest-shot-1-9-7.jpg（.png / .webp 也行）` |
| 145 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 8 个 | — | **待补** | `chest-shot-1-9-8.jpg（.png / .webp 也行）` |
| 146 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 9 个 | — | **待补** | `chest-shot-1-9-9.jpg（.png / .webp 也行）` |
| 147 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 10 个 | — | **待补** | `chest-shot-1-9-10.jpg（.png / .webp 也行）` |
| 148 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 11 个 | — | **待补** | `chest-shot-1-9-11.jpg（.png / .webp 也行）` |
| 149 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 12 个 | — | **待补** | `chest-shot-1-9-12.jpg（.png / .webp 也行）` |
| 150 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 13 个 | — | **待补** | `chest-shot-1-9-13.jpg（.png / .webp 也行）` |
| 151 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 14 个 | — | **待补** | `chest-shot-1-9-14.jpg（.png / .webp 也行）` |
| 152 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 15 个 | — | **待补** | `chest-shot-1-9-15.jpg（.png / .webp 也行）` |
| 153 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 16 个 | — | **待补** | `chest-shot-1-9-16.jpg（.png / .webp 也行）` |
| 154 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 17 个 | — | **待补** | `chest-shot-1-9-17.jpg（.png / .webp 也行）` |
| 155 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 18 个 | — | **待补** | `chest-shot-1-9-18.jpg（.png / .webp 也行）` |
| 156 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 19 个 | — | **待补** | `chest-shot-1-9-19.jpg（.png / .webp 也行）` |
| 157 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 20 个 | — | **待补** | `chest-shot-1-9-20.jpg（.png / .webp 也行）` |
| 158 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 21 个 | — | **待补** | `chest-shot-1-9-21.jpg（.png / .webp 也行）` |
| 159 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 22 个 | — | **待补** | `chest-shot-1-9-22.jpg（.png / .webp 也行）` |
| 160 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 23 个 | — | **待补** | `chest-shot-1-9-23.jpg（.png / .webp 也行）` |
| 161 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 24 个 | — | **待补** | `chest-shot-1-9-24.jpg（.png / .webp 也行）` |
| 162 | 占位框 | 640×360 | 收集清单 · 忘却之宫 第 25 个 | — | **待补** | `chest-shot-1-9-25.jpg（.png / .webp 也行）` |
| 163 | 图片 | 640×360 | 收集清单 · 克罗伯斯遗迹 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-10-1.webp` | `chest-shot-1-10-1` |
| 164 | 图片 | 640×360 | 收集清单 · 克罗伯斯遗迹 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-10-2.webp` | `chest-shot-1-10-2` |
| 165 | 图片 | 640×360 | 收集清单 · 克罗伯斯遗迹 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-10-3.webp` | `chest-shot-1-10-3` |
| 166 | 图片 | 640×360 | 收集清单 · 克罗伯斯遗迹 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-10-4.webp` | `chest-shot-1-10-4` |
| 167 | 图片 | 640×360 | 收集清单 · 纳夏特镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-11-1.webp` | `chest-shot-1-11-1` |
| 168 | 图片 | 640×360 | 收集清单 · 纳夏特镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-11-2.webp` | `chest-shot-1-11-2` |
| 169 | 占位框 | 640×360 | 收集清单 · 纳夏特镇 第 3 个 | — | **待补** | `chest-shot-1-11-3.jpg（.png / .webp 也行）` |
| 170 | 图片 | 640×360 | 收集清单 · 纳夏特镇 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-1-11-4.webp` | `chest-shot-1-11-4` |
| 171 | 图片 | 640×360 | 收集清单 · 矮人的工坊 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-1-1.webp` | `chest-shot-2-1-1` |
| 172 | 图片 | 640×360 | 收集清单 · 矮人的工坊 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-1-2.webp` | `chest-shot-2-1-2` |
| 173 | 图片 | 640×360 | 收集清单 · 矮人的工坊 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-1-3.webp` | `chest-shot-2-1-3` |
| 174 | 图片 | 640×360 | 收集清单 · 风之神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-2-1.webp` | `chest-shot-2-2-1` |
| 175 | 图片 | 640×360 | 收集清单 · 风之神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-2-2.webp` | `chest-shot-2-2-2` |
| 176 | 图片 | 640×360 | 收集清单 · 风之神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-2-3.webp` | `chest-shot-2-2-3` |
| 177 | 图片 | 640×360 | 收集清单 · 风之神殿 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-2-4.webp` | `chest-shot-2-2-4` |
| 178 | 图片 | 640×360 | 收集清单 · 工业都市迪尔马基亚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-3-1.webp` | `chest-shot-2-3-1` |
| 179 | 图片 | 640×360 | 收集清单 · 工业都市迪尔马基亚 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-3-2.webp` | `chest-shot-2-3-2` |
| 180 | 图片 | 640×360 | 收集清单 · 工业都市迪尔马基亚 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-3-3.webp` | `chest-shot-2-3-3` |
| 181 | 图片 | 640×360 | 收集清单 · 雷鸣山 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-4-1.webp` | `chest-shot-2-4-1` |
| 182 | 图片 | 640×360 | 收集清单 · 雷鸣山 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-4-2.webp` | `chest-shot-2-4-2` |
| 183 | 图片 | 640×360 | 收集清单 · 雷鸣山 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-4-3.webp` | `chest-shot-2-4-3` |
| 184 | 图片 | 640×360 | 收集清单 · 雷鸣山 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-4-4.webp` | `chest-shot-2-4-4` |
| 185 | 图片 | 640×360 | 收集清单 · 莫布里兹飞空艇工厂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-5-1.webp` | `chest-shot-2-5-1` |
| 186 | 图片 | 640×360 | 收集清单 · 莫布里兹飞空艇工厂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-5-2.webp` | `chest-shot-2-5-2` |
| 187 | 图片 | 640×360 | 收集清单 · 莫布里兹飞空艇工厂 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-5-3.webp` | `chest-shot-2-5-3` |
| 188 | 图片 | 640×360 | 收集清单 · 莫布里兹飞空艇工厂 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-5-4.webp` | `chest-shot-2-5-4` |
| 189 | 图片 | 640×360 | 收集清单 · 造船厂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-6-1.webp` | `chest-shot-2-6-1` |
| 190 | 图片 | 640×360 | 收集清单 · 造船厂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-2-6-2.webp` | `chest-shot-2-6-2` |
| 191 | 占位框 | 640×360 | 收集清单 · 第2章开头的海滩 第 1 个 | — | **待补** | `chest-shot-2-7-1.jpg（.png / .webp 也行）` |
| 192 | 占位框 | 640×360 | 收集清单 · 第2章开头的海滩 第 2 个 | — | **待补** | `chest-shot-2-7-2.jpg（.png / .webp 也行）` |
| 193 | 图片 | 640×360 | 收集清单 · 阿穆尔镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-1-1.webp` | `chest-shot-3-1-1` |
| 194 | 图片 | 640×360 | 收集清单 · 阿穆尔镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-1-2.webp` | `chest-shot-3-1-2` |
| 195 | 图片 | 640×360 | 收集清单 · 阿穆尔镇 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-1-3.webp` | `chest-shot-3-1-3` |
| 196 | 图片 | 640×360 | 收集清单 · 奥尔德里昂旧市区 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-2-1.webp` | `chest-shot-3-2-1` |
| 197 | 图片 | 640×360 | 收集清单 · 奥尔德里昂旧市区 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-2-2.webp` | `chest-shot-3-2-2` |
| 198 | 图片 | 640×360 | 收集清单 · 奥尔德里昂旧市区 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-2-3.webp` | `chest-shot-3-2-3` |
| 199 | 图片 | 640×360 | 收集清单 · 瀑布回廊 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-3-1.webp` | `chest-shot-3-3-1` |
| 200 | 图片 | 640×360 | 收集清单 · 瀑布回廊 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-3-2.webp` | `chest-shot-3-3-2` |
| 201 | 图片 | 640×360 | 收集清单 · 瀑布回廊 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-3-3.webp` | `chest-shot-3-3-3` |
| 202 | 图片 | 640×360 | 收集清单 · 瀑布回廊 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-3-4.webp` | `chest-shot-3-3-4` |
| 203 | 图片 | 640×360 | 收集清单 · 瀑布回廊 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-3-5.webp` | `chest-shot-3-3-5` |
| 204 | 图片 | 640×360 | 收集清单 · 水都奥尔德里昂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-4-1.webp` | `chest-shot-3-4-1` |
| 205 | 图片 | 640×360 | 收集清单 · 水都奥尔德里昂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-4-2.webp` | `chest-shot-3-4-2` |
| 206 | 图片 | 640×360 | 收集清单 · 水都奥尔德里昂 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-4-3.webp` | `chest-shot-3-4-3` |
| 207 | 图片 | 640×360 | 收集清单 · 水之洞窟 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-5-1.webp` | `chest-shot-3-5-1` |
| 208 | 图片 | 640×360 | 收集清单 · 水之洞窟 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-5-2.webp` | `chest-shot-3-5-2` |
| 209 | 图片 | 640×360 | 收集清单 · 水之洞窟 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-5-3.webp` | `chest-shot-3-5-3` |
| 210 | 图片 | 640×360 | 收集清单 · 水之洞窟 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-5-4.webp` | `chest-shot-3-5-4` |
| 211 | 图片 | 640×360 | 收集清单 · 水之洞窟 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-5-5.webp` | `chest-shot-3-5-5` |
| 212 | 图片 | 640×360 | 收集清单 · 水之神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-6-1.webp` | `chest-shot-3-6-1` |
| 213 | 图片 | 640×360 | 收集清单 · 水之神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-6-2.webp` | `chest-shot-3-6-2` |
| 214 | 图片 | 640×360 | 收集清单 · 水之神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-6-3.webp` | `chest-shot-3-6-3` |
| 215 | 图片 | 640×360 | 收集清单 · 水之神殿 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-6-4.webp` | `chest-shot-3-6-4` |
| 216 | 图片 | 640×360 | 收集清单 · 水之神殿 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-6-5.webp` | `chest-shot-3-6-5` |
| 217 | 图片 | 640×360 | 收集清单 · 水之神殿 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-3-6-6.webp` | `chest-shot-3-6-6` |
| 218 | 图片 | 640×360 | 收集清单 · 兵器工厂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-1-1.webp` | `chest-shot-4-1-1` |
| 219 | 图片 | 640×360 | 收集清单 · 兵器工厂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-1-2.webp` | `chest-shot-4-1-2` |
| 220 | 图片 | 640×360 | 收集清单 · 兵器工厂 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-1-3.webp` | `chest-shot-4-1-3` |
| 221 | 图片 | 640×360 | 收集清单 · 兵器工厂 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-1-4.webp` | `chest-shot-4-1-4` |
| 222 | 图片 | 640×360 | 收集清单 · 地牢 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-2-1.webp` | `chest-shot-4-2-1` |
| 223 | 图片 | 640×360 | 收集清单 · 地牢 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-2-2.webp` | `chest-shot-4-2-2` |
| 224 | 图片 | 640×360 | 收集清单 · 地牢 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-2-3.webp` | `chest-shot-4-2-3` |
| 225 | 图片 | 640×360 | 收集清单 · 地牢 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-2-4.webp` | `chest-shot-4-2-4` |
| 226 | 图片 | 640×360 | 收集清单 · 地下隧道 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-3-1.webp` | `chest-shot-4-3-1` |
| 227 | 图片 | 640×360 | 收集清单 · 地下隧道 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-3-2.webp` | `chest-shot-4-3-2` |
| 228 | 图片 | 640×360 | 收集清单 · 地下隧道 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-3-3.webp` | `chest-shot-4-3-3` |
| 229 | 图片 | 640×360 | 收集清单 · 地下隧道 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-3-4.webp` | `chest-shot-4-3-4` |
| 230 | 图片 | 640×360 | 收集清单 · 地下隧道 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-3-5.webp` | `chest-shot-4-3-5` |
| 231 | 图片 | 640×360 | 收集清单 · 帝都居住区 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-4-1.webp` | `chest-shot-4-4-1` |
| 232 | 图片 | 640×360 | 收集清单 · 帝都佐尔达多 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-5-1.webp` | `chest-shot-4-5-1` |
| 233 | 图片 | 640×360 | 收集清单 · 反叛军的基地 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-6-1.webp` | `chest-shot-4-6-1` |
| 234 | 图片 | 640×360 | 收集清单 · 反叛军的基地 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-6-2.webp` | `chest-shot-4-6-2` |
| 235 | 图片 | 640×360 | 收集清单 · 反叛军的基地 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-6-3.webp` | `chest-shot-4-6-3` |
| 236 | 图片 | 640×360 | 收集清单 · 佐尔达多城 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-7-1.webp` | `chest-shot-4-7-1` |
| 237 | 图片 | 640×360 | 收集清单 · 佐尔达多城 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-7-2.webp` | `chest-shot-4-7-2` |
| 238 | 图片 | 640×360 | 收集清单 · 佐尔达多城 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-7-3.webp` | `chest-shot-4-7-3` |
| 239 | 图片 | 640×360 | 收集清单 · 佐尔达多城 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-4-7-4.webp` | `chest-shot-4-7-4` |
| 240 | 占位框 | 640×360 | 收集清单 · 岩场洞窟 第 1 个 | — | **待补** | `chest-shot-5-1-1.jpg（.png / .webp 也行）` |
| 241 | 图片 | 640×360 | 收集清单 · 菲娜的精神世界 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-2-1.webp` | `chest-shot-5-2-1` |
| 242 | 图片 | 640×360 | 收集清单 · 菲娜的精神世界 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-2-2.webp` | `chest-shot-5-2-2` |
| 243 | 图片 | 640×360 | 收集清单 · 菲娜的精神世界 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-2-3.webp` | `chest-shot-5-2-3` |
| 244 | 图片 | 640×360 | 收集清单 · 密西迪亚塔 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-3-1.webp` | `chest-shot-5-3-1` |
| 245 | 图片 | 640×360 | 收集清单 · 密西迪亚塔 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-3-2.webp` | `chest-shot-5-3-2` |
| 246 | 图片 | 640×360 | 收集清单 · 密西迪亚塔 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-3-3.webp` | `chest-shot-5-3-3` |
| 247 | 图片 | 640×360 | 收集清单 · 密西迪亚塔 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-3-4.webp` | `chest-shot-5-3-4` |
| 248 | 图片 | 640×360 | 收集清单 · 魔道都市密西迪亚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-4-1.webp` | `chest-shot-5-4-1` |
| 249 | 图片 | 640×360 | 收集清单 · 魔道都市密西迪亚 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-4-2.webp` | `chest-shot-5-4-2` |
| 250 | 图片 | 640×360 | 收集清单 · 魔道都市密西迪亚 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-4-3.webp` | `chest-shot-5-4-3` |
| 251 | 图片 | 640×360 | 收集清单 · 魔道都市密西迪亚 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-4-4.webp` | `chest-shot-5-4-4` |
| 252 | 图片 | 640×360 | 收集清单 · 魔道都市密西迪亚 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-4-5.webp` | `chest-shot-5-4-5` |
| 253 | 图片 | 640×360 | 收集清单 · 魔道图书馆 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-5-1.webp` | `chest-shot-5-5-1` |
| 254 | 图片 | 640×360 | 收集清单 · 魔道图书馆 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-5-2.webp` | `chest-shot-5-5-2` |
| 255 | 图片 | 640×360 | 收集清单 · 魔道图书馆 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-5-3.webp` | `chest-shot-5-5-3` |
| 256 | 图片 | 640×360 | 收集清单 · 魔道图书馆 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-5-4.webp` | `chest-shot-5-5-4` |
| 257 | 图片 | 640×360 | 收集清单 · 魔道图书馆 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-5-5.webp` | `chest-shot-5-5-5` |
| 258 | 图片 | 640×360 | 收集清单 · 苏尼乌村 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-6-1.webp` | `chest-shot-5-6-1` |
| 259 | 图片 | 640×360 | 收集清单 · 苏尼乌村 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-6-2.webp` | `chest-shot-5-6-2` |
| 260 | 图片 | 640×360 | 收集清单 · 苏尼乌村 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-6-3.webp` | `chest-shot-5-6-3` |
| 261 | 图片 | 640×360 | 收集清单 · 苏尼乌村 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-6-4.webp` | `chest-shot-5-6-4` |
| 262 | 图片 | 640×360 | 收集清单 · 苏尼乌村 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-6-5.webp` | `chest-shot-5-6-5` |
| 263 | 图片 | 640×360 | 收集清单 · 无名古城 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-7-1.webp` | `chest-shot-5-7-1` |
| 264 | 图片 | 640×360 | 收集清单 · 无名古城 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-7-2.webp` | `chest-shot-5-7-2` |
| 265 | 图片 | 640×360 | 收集清单 · 无名古城 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-7-3.webp` | `chest-shot-5-7-3` |
| 266 | 图片 | 640×360 | 收集清单 · 无名古城 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-7-4.webp` | `chest-shot-5-7-4` |
| 267 | 图片 | 640×360 | 收集清单 · 无名古城 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-5-7-5.webp` | `chest-shot-5-7-5` |
| 268 | 图片 | 640×360 | 收集清单 · 达古尔镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-1-1.webp` | `chest-shot-6-1-1` |
| 269 | 图片 | 640×360 | 收集清单 · 达古尔镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-1-2.webp` | `chest-shot-6-1-2` |
| 270 | 图片 | 640×360 | 收集清单 · 地下城镇伽贝拉达 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-2-1.webp` | `chest-shot-6-2-1` |
| 271 | 图片 | 640×360 | 收集清单 · 地下城镇伽贝拉达 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-2-2.webp` | `chest-shot-6-2-2` |
| 272 | 图片 | 640×360 | 收集清单 · 地下城镇伽贝拉达 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-2-3.webp` | `chest-shot-6-2-3` |
| 273 | 图片 | 640×360 | 收集清单 · 格罗诺亚神殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-3-1.webp` | `chest-shot-6-3-1` |
| 274 | 图片 | 640×360 | 收集清单 · 格罗诺亚神殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-3-2.webp` | `chest-shot-6-3-2` |
| 275 | 图片 | 640×360 | 收集清单 · 格罗诺亚神殿 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-3-3.webp` | `chest-shot-6-3-3` |
| 276 | 图片 | 640×360 | 收集清单 · 格罗诺亚神殿 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-3-4.webp` | `chest-shot-6-3-4` |
| 277 | 图片 | 640×360 | 收集清单 · 荒废的山路 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-4-1.webp` | `chest-shot-6-4-1` |
| 278 | 图片 | 640×360 | 收集清单 · 荒废的山路 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-4-2.webp` | `chest-shot-6-4-2` |
| 279 | 图片 | 640×360 | 收集清单 · 荒废的山路 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-4-3.webp` | `chest-shot-6-4-3` |
| 280 | 图片 | 640×360 | 收集清单 · 研究所废墟 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-5-1.webp` | `chest-shot-6-5-1` |
| 281 | 图片 | 640×360 | 收集清单 · 研究所废墟 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-5-2.webp` | `chest-shot-6-5-2` |
| 282 | 图片 | 640×360 | 收集清单 · 研究所废墟 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-5-3.webp` | `chest-shot-6-5-3` |
| 283 | 图片 | 640×360 | 收集清单 · 研究所废墟 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-5-4.webp` | `chest-shot-6-5-4` |
| 284 | 图片 | 640×360 | 收集清单 · 研究所废墟 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-5-5.webp` | `chest-shot-6-5-5` |
| 285 | 图片 | 640×360 | 收集清单 · 研究所废墟 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-5-6.webp` | `chest-shot-6-5-6` |
| 286 | 图片 | 640×360 | 收集清单 · 至圣殿 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-6-1.webp` | `chest-shot-6-6-1` |
| 287 | 图片 | 640×360 | 收集清单 · 至圣殿 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-6-6-2.webp` | `chest-shot-6-6-2` |
| 288 | 图片 | 640×360 | 收集清单 · 空置小屋 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-1-1.webp` | `chest-shot-7-1-1` |
| 289 | 图片 | 640×360 | 收集清单 · 林间道路 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-2-1.webp` | `chest-shot-7-2-1` |
| 290 | 图片 | 640×360 | 收集清单 · 林间道路 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-2-2.webp` | `chest-shot-7-2-2` |
| 291 | 图片 | 640×360 | 收集清单 · 灵峰山 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-3-1.webp` | `chest-shot-7-3-1` |
| 292 | 图片 | 640×360 | 收集清单 · 灵峰山 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-3-2.webp` | `chest-shot-7-3-2` |
| 293 | 图片 | 640×360 | 收集清单 · 灵峰山 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-3-3.webp` | `chest-shot-7-3-3` |
| 294 | 图片 | 640×360 | 收集清单 · 灵峰山 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-3-4.webp` | `chest-shot-7-3-4` |
| 295 | 图片 | 640×360 | 收集清单 · 龙之颚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-1.webp` | `chest-shot-7-4-1` |
| 296 | 图片 | 640×360 | 收集清单 · 龙之颚 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-2.webp` | `chest-shot-7-4-2` |
| 297 | 图片 | 640×360 | 收集清单 · 龙之颚 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-3.webp` | `chest-shot-7-4-3` |
| 298 | 图片 | 640×360 | 收集清单 · 龙之颚 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-4.webp` | `chest-shot-7-4-4` |
| 299 | 图片 | 640×360 | 收集清单 · 龙之颚 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-5.webp` | `chest-shot-7-4-5` |
| 300 | 图片 | 640×360 | 收集清单 · 龙之颚 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-6.webp` | `chest-shot-7-4-6` |
| 301 | 图片 | 640×360 | 收集清单 · 龙之颚 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-4-7.webp` | `chest-shot-7-4-7` |
| 302 | 图片 | 640×360 | 收集清单 · 漂浮大陆 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-5-1.webp` | `chest-shot-7-5-1` |
| 303 | 图片 | 640×360 | 收集清单 · 漂浮大陆 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-5-2.webp` | `chest-shot-7-5-2` |
| 304 | 图片 | 640×360 | 收集清单 · 紫安镇 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-6-1.webp` | `chest-shot-7-6-1` |
| 305 | 图片 | 640×360 | 收集清单 · 紫安镇 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-6-2.webp` | `chest-shot-7-6-2` |
| 306 | 图片 | 640×360 | 收集清单 · 紫安镇 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-6-3.webp` | `chest-shot-7-6-3` |
| 307 | 图片 | 640×360 | 收集清单 · 紫安镇 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-7-6-4.webp` | `chest-shot-7-6-4` |
| 308 | 图片 | 640×360 | 收集清单 · 水晶塔 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-1.webp` | `chest-shot-8-1-1` |
| 309 | 图片 | 640×360 | 收集清单 · 水晶塔 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-2.webp` | `chest-shot-8-1-2` |
| 310 | 图片 | 640×360 | 收集清单 · 水晶塔 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-3.webp` | `chest-shot-8-1-3` |
| 311 | 图片 | 640×360 | 收集清单 · 水晶塔 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-4.webp` | `chest-shot-8-1-4` |
| 312 | 图片 | 640×360 | 收集清单 · 水晶塔 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-5.webp` | `chest-shot-8-1-5` |
| 313 | 图片 | 640×360 | 收集清单 · 水晶塔 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-6.webp` | `chest-shot-8-1-6` |
| 314 | 图片 | 640×360 | 收集清单 · 水晶塔 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-7.webp` | `chest-shot-8-1-7` |
| 315 | 图片 | 640×360 | 收集清单 · 水晶塔 第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-8.webp` | `chest-shot-8-1-8` |
| 316 | 图片 | 640×360 | 收集清单 · 水晶塔 第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-9.webp` | `chest-shot-8-1-9` |
| 317 | 图片 | 640×360 | 收集清单 · 水晶塔 第 10 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-10.webp` | `chest-shot-8-1-10` |
| 318 | 图片 | 640×360 | 收集清单 · 水晶塔 第 11 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/chest-8-1-11.webp` | `chest-shot-8-1-11` |
| 319 | 图片 | 640×360 | 收集清单 · 格兰谢尔特 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-1.webp` | `field-shot-1-1-1` |
| 320 | 图片 | 640×360 | 收集清单 · 格兰谢尔特 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-2.webp` | `field-shot-1-1-2` |
| 321 | 图片 | 640×360 | 收集清单 · 格兰谢尔特 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-3.webp` | `field-shot-1-1-3` |
| 322 | 图片 | 640×360 | 收集清单 · 格兰谢尔特 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-4.webp` | `field-shot-1-1-4` |
| 323 | 图片 | 640×360 | 收集清单 · 格兰谢尔特 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-5.webp` | `field-shot-1-1-5` |
| 324 | 图片 | 640×360 | 收集清单 · 格兰谢尔特 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-6.webp` | `field-shot-1-1-6` |
| 325 | 图片 | 640×360 | 收集清单 · 格兰谢尔特 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-7.webp` | `field-shot-1-1-7` |
| 326 | 图片 | 640×360 | 收集清单 · 格兰谢尔特 第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-8.webp` | `field-shot-1-1-8` |
| 327 | 图片 | 640×360 | 收集清单 · 格兰谢尔特 第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-9.webp` | `field-shot-1-1-9` |
| 328 | 图片 | 640×360 | 收集清单 · 格兰谢尔特 第 10 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-10.webp` | `field-shot-1-1-10` |
| 329 | 图片 | 640×360 | 收集清单 · 格兰谢尔特 第 11 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-1-11.webp` | `field-shot-1-1-11` |
| 330 | 图片 | 640×360 | 收集清单 · 格兰珀特 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-1.webp` | `field-shot-1-2-1` |
| 331 | 图片 | 640×360 | 收集清单 · 格兰珀特 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-2.webp` | `field-shot-1-2-2` |
| 332 | 图片 | 640×360 | 收集清单 · 格兰珀特 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-3.webp` | `field-shot-1-2-3` |
| 333 | 图片 | 640×360 | 收集清单 · 格兰珀特 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-4.webp` | `field-shot-1-2-4` |
| 334 | 图片 | 640×360 | 收集清单 · 格兰珀特 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-5.webp` | `field-shot-1-2-5` |
| 335 | 图片 | 640×360 | 收集清单 · 格兰珀特 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-6.webp` | `field-shot-1-2-6` |
| 336 | 图片 | 640×360 | 收集清单 · 格兰珀特 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-2-7.webp` | `field-shot-1-2-7` |
| 337 | 图片 | 640×360 | 收集清单 · 克罗伯斯 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-3-1.webp` | `field-shot-1-3-1` |
| 338 | 占位框 | 640×360 | 收集清单 · 克罗伯斯 第 2 个 | — | **待补** | `field-shot-1-3-2.jpg（.png / .webp 也行）` |
| 339 | 图片 | 640×360 | 收集清单 · 克罗伯斯 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-3-3.webp` | `field-shot-1-3-3` |
| 340 | 图片 | 640×360 | 收集清单 · 克罗伯斯 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-1-3-4.webp` | `field-shot-1-3-4` |
| 341 | 图片 | 640×360 | 收集清单 · 迪尔纳特 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-1.webp` | `field-shot-2-1-1` |
| 342 | 图片 | 640×360 | 收集清单 · 迪尔纳特 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-2.webp` | `field-shot-2-1-2` |
| 343 | 图片 | 640×360 | 收集清单 · 迪尔纳特 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-3.webp` | `field-shot-2-1-3` |
| 344 | 图片 | 640×360 | 收集清单 · 迪尔纳特 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-4.webp` | `field-shot-2-1-4` |
| 345 | 图片 | 640×360 | 收集清单 · 迪尔纳特 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-5.webp` | `field-shot-2-1-5` |
| 346 | 图片 | 640×360 | 收集清单 · 迪尔纳特 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-6.webp` | `field-shot-2-1-6` |
| 347 | 图片 | 640×360 | 收集清单 · 迪尔纳特 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-7.webp` | `field-shot-2-1-7` |
| 348 | 图片 | 640×360 | 收集清单 · 迪尔纳特 第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-2-1-8.webp` | `field-shot-2-1-8` |
| 349 | 图片 | 640×360 | 收集清单 · 奥尔德里昂 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-1.webp` | `field-shot-3-1-1` |
| 350 | 图片 | 640×360 | 收集清单 · 奥尔德里昂 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-2.webp` | `field-shot-3-1-2` |
| 351 | 图片 | 640×360 | 收集清单 · 奥尔德里昂 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-3.webp` | `field-shot-3-1-3` |
| 352 | 图片 | 640×360 | 收集清单 · 奥尔德里昂 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-4.webp` | `field-shot-3-1-4` |
| 353 | 图片 | 640×360 | 收集清单 · 奥尔德里昂 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-5.webp` | `field-shot-3-1-5` |
| 354 | 图片 | 640×360 | 收集清单 · 奥尔德里昂 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-6.webp` | `field-shot-3-1-6` |
| 355 | 图片 | 640×360 | 收集清单 · 奥尔德里昂 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-7.webp` | `field-shot-3-1-7` |
| 356 | 图片 | 640×360 | 收集清单 · 奥尔德里昂 第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-8.webp` | `field-shot-3-1-8` |
| 357 | 图片 | 640×360 | 收集清单 · 奥尔德里昂 第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-9.webp` | `field-shot-3-1-9` |
| 358 | 图片 | 640×360 | 收集清单 · 奥尔德里昂 第 10 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-10.webp` | `field-shot-3-1-10` |
| 359 | 图片 | 640×360 | 收集清单 · 奥尔德里昂 第 11 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-11.webp` | `field-shot-3-1-11` |
| 360 | 图片 | 640×360 | 收集清单 · 奥尔德里昂 第 12 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-12.webp` | `field-shot-3-1-12` |
| 361 | 图片 | 640×360 | 收集清单 · 奥尔德里昂 第 13 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-3-1-13.webp` | `field-shot-3-1-13` |
| 362 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-1.webp` | `field-shot-4-1-1` |
| 363 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-2.webp` | `field-shot-4-1-2` |
| 364 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-3.webp` | `field-shot-4-1-3` |
| 365 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-4.webp` | `field-shot-4-1-4` |
| 366 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-5.webp` | `field-shot-4-1-5` |
| 367 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-6.webp` | `field-shot-4-1-6` |
| 368 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-7.webp` | `field-shot-4-1-7` |
| 369 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-8.webp` | `field-shot-4-1-8` |
| 370 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-9.webp` | `field-shot-4-1-9` |
| 371 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 10 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-10.webp` | `field-shot-4-1-10` |
| 372 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 11 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-11.webp` | `field-shot-4-1-11` |
| 373 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 12 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-12.webp` | `field-shot-4-1-12` |
| 374 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 13 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-13.webp` | `field-shot-4-1-13` |
| 375 | 图片 | 640×360 | 收集清单 · 佐尔达多 第 14 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-4-1-14.webp` | `field-shot-4-1-14` |
| 376 | 图片 | 640×360 | 收集清单 · 密西迪亚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-1.webp` | `field-shot-5-1-1` |
| 377 | 图片 | 640×360 | 收集清单 · 密西迪亚 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-2.webp` | `field-shot-5-1-2` |
| 378 | 图片 | 640×360 | 收集清单 · 密西迪亚 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-3.webp` | `field-shot-5-1-3` |
| 379 | 图片 | 640×360 | 收集清单 · 密西迪亚 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-4.webp` | `field-shot-5-1-4` |
| 380 | 图片 | 640×360 | 收集清单 · 密西迪亚 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-5.webp` | `field-shot-5-1-5` |
| 381 | 图片 | 640×360 | 收集清单 · 密西迪亚 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-6.webp` | `field-shot-5-1-6` |
| 382 | 图片 | 640×360 | 收集清单 · 密西迪亚 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-7.webp` | `field-shot-5-1-7` |
| 383 | 图片 | 640×360 | 收集清单 · 密西迪亚 第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-8.webp` | `field-shot-5-1-8` |
| 384 | 图片 | 640×360 | 收集清单 · 密西迪亚 第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-5-1-9.webp` | `field-shot-5-1-9` |
| 385 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-1.webp` | `field-shot-6-1-1` |
| 386 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-2.webp` | `field-shot-6-1-2` |
| 387 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-3.webp` | `field-shot-6-1-3` |
| 388 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-4.webp` | `field-shot-6-1-4` |
| 389 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-5.webp` | `field-shot-6-1-5` |
| 390 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-6.webp` | `field-shot-6-1-6` |
| 391 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-7.webp` | `field-shot-6-1-7` |
| 392 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-8.webp` | `field-shot-6-1-8` |
| 393 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-9.webp` | `field-shot-6-1-9` |
| 394 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 10 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-10.webp` | `field-shot-6-1-10` |
| 395 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 11 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-11.webp` | `field-shot-6-1-11` |
| 396 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 12 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-12.webp` | `field-shot-6-1-12` |
| 397 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 13 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-13.webp` | `field-shot-6-1-13` |
| 398 | 图片 | 640×360 | 收集清单 · 格罗诺亚 第 14 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-6-1-14.webp` | `field-shot-6-1-14` |
| 399 | 图片 | 640×360 | 收集清单 · 法尔姆 第 1 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-1.webp` | `field-shot-7-1-1` |
| 400 | 图片 | 640×360 | 收集清单 · 法尔姆 第 2 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-2.webp` | `field-shot-7-1-2` |
| 401 | 图片 | 640×360 | 收集清单 · 法尔姆 第 3 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-3.webp` | `field-shot-7-1-3` |
| 402 | 图片 | 640×360 | 收集清单 · 法尔姆 第 4 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-4.webp` | `field-shot-7-1-4` |
| 403 | 图片 | 640×360 | 收集清单 · 法尔姆 第 5 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-5.webp` | `field-shot-7-1-5` |
| 404 | 图片 | 640×360 | 收集清单 · 法尔姆 第 6 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-6.webp` | `field-shot-7-1-6` |
| 405 | 图片 | 640×360 | 收集清单 · 法尔姆 第 7 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-7.webp` | `field-shot-7-1-7` |
| 406 | 图片 | 640×360 | 收集清单 · 法尔姆 第 8 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-8.webp` | `field-shot-7-1-8` |
| 407 | 图片 | 640×360 | 收集清单 · 法尔姆 第 9 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-9.webp` | `field-shot-7-1-9` |
| 408 | 图片 | 640×360 | 收集清单 · 法尔姆 第 10 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-10.webp` | `field-shot-7-1-10` |
| 409 | 图片 | 640×360 | 收集清单 · 法尔姆 第 11 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-11.webp` | `field-shot-7-1-11` |
| 410 | 图片 | 640×360 | 收集清单 · 法尔姆 第 12 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-12.webp` | `field-shot-7-1-12` |
| 411 | 图片 | 640×360 | 收集清单 · 法尔姆 第 13 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-13.webp` | `field-shot-7-1-13` |
| 412 | 图片 | 640×360 | 收集清单 · 法尔姆 第 14 个 | — | 攻略站图（截图：game8.jp（日文界面）） `images/external/game8/field-shot-7-1-14.webp` | `field-shot-7-1-14` |

## 支线任务（`quests.html`，0 处）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |

## 通关与奖杯（`endgame.html`，0 处）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |

## 资料库（`library.html`，0 处）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |

## 页面不存在（`404.html`，0 处）

| # | 图位 | 尺寸 | 位置 / 所属 | 图注 | 现在用的图 | 放图用的文件名 |
| --- | --- | --- | --- | --- | --- | --- |
