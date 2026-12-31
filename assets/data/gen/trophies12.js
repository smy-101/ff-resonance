/* ---------------------------------------------------------------------
   自动生成，请勿手改 —— node tools/build-data.js
   来源：research/12-奖杯与通关.md（整理日期 2026-12-20）
   trophies[] = {id, group: chapter / story / other, chapter, name, cond, ref, spoiler}，共 40 个（章节 8 + 剧情 3 + 其它 29）；
   另含白金路线、可错过要素、三次无法回头、6 个需特殊回去方法、掉落补救、通关后内容
   --------------------------------------------------------------------- */
(function () {
  'use strict';
window.FFRS_DATA = window.FFRS_DATA || {};
window.FFRS_DATA.trophies12 = {
  "trophies": [
    {
      "id": "ch1",
      "group": "chapter",
      "chapter": 1,
      "name": "启程",
      "cond": "通关第 1 章",
      "ref": null,
      "spoiler": true
    },
    {
      "id": "ch2",
      "group": "chapter",
      "chapter": 2,
      "name": "知晓苍穹者",
      "cond": "通关第 2 章",
      "ref": null,
      "spoiler": true
    },
    {
      "id": "ch3",
      "group": "chapter",
      "chapter": 3,
      "name": "再见，奥尔德里昂",
      "cond": "通关第 3 章",
      "ref": null,
      "spoiler": true
    },
    {
      "id": "ch4",
      "group": "chapter",
      "chapter": 4,
      "name": "革命的终点",
      "cond": "通关第 4 章",
      "ref": null,
      "spoiler": true
    },
    {
      "id": "ch5",
      "group": "chapter",
      "chapter": 5,
      "name": "追求真理",
      "cond": "通关第 5 章",
      "ref": null,
      "spoiler": true
    },
    {
      "id": "ch6",
      "group": "chapter",
      "chapter": 6,
      "name": "了结",
      "cond": "通关第 6 章",
      "ref": null,
      "spoiler": true
    },
    {
      "id": "ch7",
      "group": "chapter",
      "chapter": 7,
      "name": "那一天的光芒",
      "cond": "通关第 7 章",
      "ref": null,
      "spoiler": true
    },
    {
      "id": "ch8",
      "group": "chapter",
      "chapter": 8,
      "name": "梦的终结",
      "cond": "通关第 8 章",
      "ref": null,
      "spoiler": true
    },
    {
      "id": "story1",
      "group": "story",
      "chapter": null,
      "name": "咕哎",
      "cond": "租陆行鸟，第 1 章",
      "ref": null,
      "spoiler": false
    },
    {
      "id": "story2",
      "group": "story",
      "chapter": null,
      "name": "飞吧，企业号",
      "cond": "得到飞空艇",
      "ref": null,
      "spoiler": false
    },
    {
      "id": "story3",
      "group": "story",
      "chapter": null,
      "name": "反抗命运的人们",
      "cond": "第 5 章第 8 位同伴加入",
      "ref": null,
      "spoiler": false
    },
    {
      "id": "t1",
      "group": "other",
      "chapter": null,
      "name": "终极的幻想",
      "cond": "获得所有奖杯（白金）",
      "ref": null,
      "spoiler": false
    },
    {
      "id": "t2",
      "group": "other",
      "chapter": null,
      "name": "重拾决心",
      "cond": "完成 8 位主要角色的支线故事",
      "ref": "11",
      "spoiler": false
    },
    {
      "id": "t3",
      "group": "other",
      "chapter": null,
      "name": "好戏即将开始",
      "cond": "通关竞技场初级",
      "condFull": "通关竞技场初级 / 中级 / 上级全部战斗（各 5 场，拿通关证书）",
      "ref": "竞技场（上）",
      "spoiler": false
    },
    {
      "id": "t3b",
      "group": "other",
      "chapter": null,
      "name": "技压群雄",
      "cond": "中级",
      "condFull": "通关竞技场初级 / 中级 / 上级全部战斗（各 5 场，拿通关证书）",
      "ref": "竞技场（上）",
      "spoiler": false
    },
    {
      "id": "t3c",
      "group": "other",
      "chapter": null,
      "name": "寻道者",
      "cond": "上级全部战斗（各 5 场，拿通关证书）",
      "condFull": "通关竞技场初级 / 中级 / 上级全部战斗（各 5 场，拿通关证书）",
      "ref": "竞技场（上）",
      "spoiler": false
    },
    {
      "id": "t4",
      "group": "other",
      "chapter": null,
      "name": "公主的奖赏",
      "cond": "第一次在忘却之宫获得奖励（交 3 个石板碎片）",
      "ref": "07",
      "spoiler": false
    },
    {
      "id": "t5",
      "group": "other",
      "chapter": null,
      "name": "遗忘的线索",
      "cond": "回想起忘却公主的第 2 段回忆（60 个石板碎片）",
      "ref": "07",
      "spoiler": false
    },
    {
      "id": "t6",
      "group": "other",
      "chapter": null,
      "name": "金币能使鬼推磨",
      "cond": "累计使用 10 万金币",
      "ref": null,
      "spoiler": false
    },
    {
      "id": "t7",
      "group": "other",
      "chapter": null,
      "name": "莉德，全速前进",
      "cond": "累计获得 100 万金币",
      "ref": null,
      "spoiler": false
    },
    {
      "id": "t8",
      "group": "other",
      "chapter": null,
      "name": "魔石猎人",
      "cond": "打倒 1",
      "condFull": "打倒 1 / 5 / 全部 15 个洞窟之主",
      "ref": "06",
      "spoiler": false
    },
    {
      "id": "t8b",
      "group": "other",
      "chapter": null,
      "name": "以弱制强",
      "cond": "5",
      "condFull": "打倒 1 / 5 / 全部 15 个洞窟之主",
      "ref": "06",
      "spoiler": false
    },
    {
      "id": "t8c",
      "group": "other",
      "chapter": null,
      "name": "屠猎者",
      "cond": "全部 15 个洞窟之主",
      "condFull": "打倒 1 / 5 / 全部 15 个洞窟之主",
      "ref": "06",
      "spoiler": false
    },
    {
      "id": "t9",
      "group": "other",
      "chapter": null,
      "name": "一攫千金",
      "cond": "第一次打倒金币龟王（Lv49，法尔姆随机遇敌，给 28,000 金币）",
      "ref": null,
      "spoiler": false
    },
    {
      "id": "t10",
      "group": "other",
      "chapter": null,
      "name": "价值千金",
      "cond": "第一次打倒金属巨型仙人掌（Lv52，法尔姆、水晶塔，HP 14）",
      "ref": null,
      "spoiler": false
    },
    {
      "id": "t11",
      "group": "other",
      "chapter": null,
      "name": "我乃究极……",
      "cond": "讨伐究极神兵（Lv70，片尾字幕后的阿朵拉陨石坑，HP 3,900,000，给 500,000 金币）",
      "ref": "06",
      "spoiler": false
    },
    {
      "id": "t12",
      "group": "other",
      "chapter": null,
      "name": "称手的武器",
      "cond": "第一次请艾琳打造武器",
      "condFull": "第一次请艾琳打造武器 / 为 8 位英雄各打造一把（共 8 个坚钢石）",
      "ref": "10",
      "spoiler": false
    },
    {
      "id": "t12b",
      "group": "other",
      "chapter": null,
      "name": "武器匠师",
      "cond": "为 8 位英雄各打造一把（共 8 个坚钢石）",
      "condFull": "第一次请艾琳打造武器 / 为 8 位英雄各打造一把（共 8 个坚钢石）",
      "ref": "10",
      "spoiler": false
    },
    {
      "id": "t13",
      "group": "other",
      "chapter": null,
      "name": "古遗物",
      "cond": "第一次获得十二武具",
      "condFull": "第一次获得十二武具 / 获得全部 12 件（不要求「改」形态）",
      "ref": "10",
      "spoiler": false
    },
    {
      "id": "t13b",
      "group": "other",
      "chapter": null,
      "name": "天之武具",
      "cond": "获得全部 12 件（不要求「改」形态）",
      "condFull": "第一次获得十二武具 / 获得全部 12 件（不要求「改」形态）",
      "ref": "10",
      "spoiler": false
    },
    {
      "id": "t14",
      "group": "other",
      "chapter": null,
      "name": "迈向大师的第一步",
      "cond": "1 具",
      "condFull": "1 具 / 8 具幻兵精通等级（MR）练到上限 9",
      "ref": "09",
      "spoiler": false
    },
    {
      "id": "t14b",
      "group": "other",
      "chapter": null,
      "name": "幻兵的探求者",
      "cond": "8 具幻兵精通等级（MR）练到上限 9",
      "condFull": "1 具 / 8 具幻兵精通等级（MR）练到上限 9",
      "ref": "09",
      "spoiler": false
    },
    {
      "id": "t15",
      "group": "other",
      "chapter": null,
      "name": "觉醒之光",
      "cond": "第一具幻兵完成三次觉醒（魔石碎片 → 魔石 → 魔石结晶）",
      "ref": "09",
      "spoiler": false
    },
    {
      "id": "t16",
      "group": "other",
      "chapter": null,
      "name": "集结的幻影",
      "cond": "获得 10 具",
      "condFull": "获得 10 具 / 全部 26 具幻兵",
      "ref": "03",
      "spoiler": false
    },
    {
      "id": "t16b",
      "group": "other",
      "chapter": null,
      "name": "祈祷凝成结晶",
      "cond": "全部 26 具幻兵",
      "condFull": "获得 10 具 / 全部 26 具幻兵",
      "ref": "03",
      "spoiler": false
    },
    {
      "id": "t17",
      "group": "other",
      "chapter": null,
      "name": "与幻兽的契约",
      "cond": "与 3 只",
      "condFull": "与 3 只 / 全部 9 只幻兽订立契约",
      "ref": "07",
      "spoiler": false
    },
    {
      "id": "t17b",
      "group": "other",
      "chapter": null,
      "name": "行星的统治者们",
      "cond": "全部 9 只幻兽订立契约",
      "condFull": "与 3 只 / 全部 9 只幻兽订立契约",
      "ref": "07",
      "spoiler": false
    },
    {
      "id": "t18",
      "group": "other",
      "chapter": null,
      "name": "突破",
      "cond": "破防敌人累计 1000 次",
      "ref": null,
      "spoiler": false
    },
    {
      "id": "t19",
      "group": "other",
      "chapter": null,
      "name": "共鸣乱击",
      "cond": "释放累计 400 次共鸣",
      "ref": null,
      "spoiler": false
    },
    {
      "id": "t20",
      "group": "other",
      "chapter": null,
      "name": "全面进攻机械鸟！",
      "cond": "机械鸟强化至最终阶段（3 个机械鸟支线全部完成）",
      "ref": "11",
      "spoiler": false
    }
  ],
  "platRoute": ["从第 1 小时起就做三件事：捡每块发光石头（石板碎片）；能放共鸣就放（只打完 1 个敌人时每次破防都是全面破防，最容易计数）；尽早选定要练的 8 具幻兵轮换（MR 上限 9，MRP 只给装备中的幻兵）。", "第 1 章：第 12 个碎片在竞技场（第 4 章才开）；劫掠者之洞窟的劫掠者 Lv15 弱风 = 第 1 个洞窟之主；塞壬 = 第 1 只幻兽；3 个碎片换公主的奖赏。", "竞技场三阶推荐等级：初级 25–32、中级 40–48、上级 55–70（各 5 场，通关证书 → 解锁下一阶）；超上级无奖杯。最佳花金处：上级证书后道具交换处卖魔石结晶 250,000 金币、装备 10,000–57,000。", "MRP 加速：专家难度 MRP 1.5 倍（难度唯一影响的报酬）；破防终结奖励；「MRP 较多」的敌人（格兰珀特周边的小仙人掌）；维多利亚 MR7 MRP 1.5 倍。", "魔石来源补充：忘却之宫按碎片数给（9、24 个时魔石碎片；40 个时魔石；64 个时魔石结晶）；魔石结晶还来自竞技场上级战斗 1、上级战斗 5 首胜与商船 50,000 金币。", "金币加速：梵 MR9 金币 2 倍；追加阶段过量击杀奖励；究极神兵 500,000、金币龟王 28,000。", "艾琳武器：第 6 章才解锁打造（第 5 章支线炼意者 → 第 6 章飞空艇甲板）；8 个坚钢石见 10。", "洞窟之主 15 个（Lv15–60，最强 HP 800,000）：劫掠者 Lv15 起，其余 14 个见 06 洞窟之主表。"],
  "missableNote": "剧情自然到手（3 个）：咕哎（租陆行鸟，第 1 章）、飞吧，企业号（得到飞空艇）、反抗命运的人们（第 5 章第 8 位同伴加入）。",
  "missable": [
    {
      "item": "宝箱",
      "missable": "7 个会",
      "note": "第 1 章燃烧中的格兰谢尔特城 2 个（4 个解毒草、2 个火遁卷轴·壹，城堡烧毁后消失）；第 3 章奥尔德里昂旧市区 3 个（以太、魔雾高级恢复药、3 个雷遁卷轴·壹，进打倒水龙的水龙广场前打开，旧市区之后进不去）；第 2 章开头的海滩 2 个（耳环、2 个帐篷，剧情经过、不能自由行动，之后也没有路回去；两件道具商店都买得到）。其余地点里的宝箱故事结束后都能再进；逐个位置见收集清单的「宝箱」页签与各章页面"
    },
    {
      "item": "飞空艇商店",
      "missable": "会下架",
      "note": "第 5 章起飞空艇舱内商人每章换货，下架的 29 件武器 / 防具没有其他来源（宝箱、敌人、别的商店都没有；wiki 新补）"
    },
    {
      "item": "支线",
      "missable": "不会",
      "note": "出现后一直等，不会关闭"
    },
    {
      "item": "奖杯",
      "missable": "不会",
      "note": "无回答影响、无难度要求"
    },
    {
      "item": "幻兵 / 幻兽 / 石板 / 洞窟之主 / 瓮",
      "missable": "不会",
      "note": "祠堂与住处一直开放；精神世界可随时用密西迪亚塔的魔法书再进"
    },
    {
      "item": "源氏护手",
      "missable": "不会",
      "note": "塞壬之塔开错宝箱会被吉尔伽美什偷走，第二战之后归还"
    }
  ],
  "oneWayNote": "",
  "oneWay": [
    {
      "place": "莫布里兹飞空艇工厂",
      "when": "第 2 章，救波林（目标 8）",
      "prep": "手动存档；带雷 / 水属性；限时逃脱 + 2 场战斗（守护者 Lv25 弱雷、阿德剌斯特亚 Lv16 弱雷水）"
    },
    {
      "place": "奥尔德里昂旧市区",
      "when": "第 3 章，目标 8",
      "prep": "在奥尔德里昂买好东西（旧市区事件完成前回不去商店）；带雷属性（水龙 Lv21 弱雷、利维亚桑、水华之维利亚斯都弱雷）"
    },
    {
      "place": "水晶塔",
      "when": "第 8 章，目标 1",
      "prep": "真·无法回头；结局后创建通关数据（选「是」），可从进入最终区域前继续"
    }
  ],
  "returnMethods": [
    {
      "place": "佐尔达多城（第 4 章）",
      "how": "从佐尔达多城前广场进入"
    },
    {
      "place": "地牢（第 4 章）",
      "how": "从佐尔达多城进入"
    },
    {
      "place": "地下隧道（第 4 章）",
      "how": "从地牢进入"
    },
    {
      "place": "帝都居住区（第 4 章）",
      "how": "在佐尔达多任一区域搭帝都列车"
    },
    {
      "place": "魔道图书馆（第 5 章）",
      "how": "从魔道都市密西迪亚进入"
    },
    {
      "place": "菲娜的精神世界（第 5 章）",
      "how": "用密西迪亚塔的魔法书"
    }
  ],
  "dropRemedies": [
    {
      "drop": "天风之维利亚斯 → 风精灵头冠",
      "remedy": "A式魔导装甲改（偷窃稀有）"
    },
    {
      "drop": "水华之维利亚斯 → 蓝色护身符",
      "remedy": "弥祁（偷窃稀有）"
    },
    {
      "drop": "劫火之维利亚斯 → 太阳坠饰",
      "remedy": "古代龙（偷窃稀有）"
    },
    {
      "drop": "魔人菲娜 → 缎带",
      "remedy": "梅萨里娜（偷窃稀有）"
    },
    {
      "drop": "王土之维利亚斯 → 巨像兵核心",
      "remedy": "沙地巨虫（偷窃稀有）"
    },
    {
      "drop": "光辉之维利亚斯 → 光环指环",
      "remedy": "但丁（偷窃稀有）"
    },
    {
      "drop": "冰刃之维利亚斯 → 冰精围巾",
      "remedy": "厌恶之物（偷窃稀有）"
    },
    {
      "drop": "常暗之维利亚斯 → 恶魔指环",
      "remedy": "贪食者（偷窃稀有）"
    }
  ],
  "remedyNotes": [],
  "postgame": ["结局后选择创建通关数据 → 回到进入最终区域前的状态，世界全部开放：终盘 BOSS（阿朵拉陨石坑究极神兵 Lv70、神龙 Lv95、欧米茄 Lv99 等）、十二武具、竞技场（超上级）、洞窟之主、光之祠堂与幻兽、忘却之宫 / 商船 / 雷达收藏、全部支线、机械鸟与武器打造。", "竞技场第 4 章开始开放；各章有关支线（通关后开放）见 11。"]
};
})();
