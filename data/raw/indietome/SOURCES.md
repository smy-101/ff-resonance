# 原始数据来源

抓取日期：2026-12-21。全部来自 IndieTome《最终幻想：共鸣》资料库页面公开加载的数据文件，站方注明整理自中日文游戏资料（游戏内配置数值）。本站只使用其中的名称与数值（事实），说明文字自写或为游戏内原文。

| 文件 | 原地址（前缀 https://indietome.com/assets/final-fantasy-resonance/） | 对应页面 |
| --- | --- | --- |
| 06.enemies.json | 06.json | https://indietome.com/zh-cn/games/final-fantasy-resonance/section-06/ 敌人及战利品 |
| 14.abilities.json | 14.json | …/section-14/ 技能与被动参数 |
| 11.aliases.json | 11.rows.json | …/section-11/ 条目与别名 |
| 12.equipment-stats.json | 12.rows.json | …/section-12/ 装备性能表 |
| 13.equipment-names.json | 13.rows.json | …/section-13/ 中日装备名对照 |
| 20.boss-resists.json | 20.rows.json | …/section-20/ 首领属性相性 |
| names.json | names.json | 多语言名称 |
| terms-zh-CN.json | terms-zh-CN-1016e2501cdba1c5.json | 术语映射 |

字段说明见 `research/16-数据库来源与字段.md`。此目录只读，不要手改；更新时整文件替换并改日期。

## 2026-12-21 追加

| 文件 | 原地址（同前缀） | 对应页面 | 内容 |
| --- | --- | --- | --- |
| 04.visions.json | 04.json | …/section-04/ 幻兵与精通 | 26 具幻兵概要：职能、攻击类型、属性、大师能力 id 与 AP、共鸣 id、能力计数 |
| 05.items.json | 05.json | …/section-05/ 装备与物品 | 589 条物品：类型（武器细分 / 轻重装 / 法袍 / 饰品 / 消耗品 / 贵重品 / 武具）、买卖价、能力值、技能、掉落来源、出售商店、地图获取 |
| 07.shops.json | 07.json | …/section-07/ 商店商品与价格 | 105 个商店：地区、库存（价格、限购、条件） |
| 09.tablets.json | 09.json | …/section-09/ 石板位置与交付奖励 | 99 个石板碎片的地图与坐标（坐标不可读，不入站）、25 个宝箱（碎片数 → 道具） |
