/* ---------------------------------------------------------------------
   自动生成，请勿手改 —— node tools/build-data.js
   来源：research/25-宝箱位置.md（整理日期 2026-12-31）：game8.jp 区域页的标注地图 / 攻略チャート / 截图，IndieTome 17.rows.json，ffresonance.wiki 宝箱清单（只核事实）
   places[] = { chapter, region, place, count, key, note, chests[] }；key 是收集清单的勾选键前缀（第 n 个为 key + '-' + n），也是定位图图位 chest-shot-<章>-<地点序>-<n>
   chests[] = { n, item, qty, note 位置走法, miss 可错过, once 一次性区域, tbd 走法待补, src 来源 }
   --------------------------------------------------------------------- */
(function () {
  'use strict';
window.FFRS_DATA = window.FFRS_DATA || {};
window.FFRS_DATA.chests25 = {
  "total": 219,
  "placeCount": 51,
  "missCount": 7,
  "onceCount": 5,
  "byChapter": [
    {
      "chapter": 1,
      "places": 11,
      "count": 71,
      "miss": 2
    },
    {
      "chapter": 2,
      "places": 7,
      "count": 22,
      "miss": 2
    },
    {
      "chapter": 3,
      "places": 6,
      "count": 25,
      "miss": 3
    },
    {
      "chapter": 4,
      "places": 7,
      "count": 22,
      "miss": 0
    },
    {
      "chapter": 5,
      "places": 7,
      "count": 28,
      "miss": 0
    },
    {
      "chapter": 6,
      "places": 6,
      "count": 20,
      "miss": 0
    },
    {
      "chapter": 7,
      "places": 6,
      "count": 20,
      "miss": 0
    },
    {
      "chapter": 8,
      "places": 1,
      "count": 11,
      "miss": 0
    }
  ],
  "places": [
    {
      "chapter": 1,
      "region": "格兰谢尔特",
      "place": "格兰谢尔特城",
      "count": 9,
      "miss": 2,
      "shots": 6,
      "note": "序章期间通往宝箱的路是封着的；第 1 章城堡燃烧时与之后的宝箱是同一批，打开过的会一直开着。其中 3 个（魔雾高级恢复药×2、欺诈之衣、魔雾高级以太）在 1 楼最西端的宝物库，再访王都、城堡复兴后才进得去。",
      "key": "chest-1-1",
      "chests": [
        {
          "n": 1,
          "item": "火遁卷轴·壹",
          "qty": 2,
          "note": "2 楼长廊的西端（有保存点的那一层）。",
          "miss": true,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "火遁卷轴·壹",
          "qty": 3,
          "note": "1 楼东侧长廊的东段（进城堡后穿过大厅往右走到底）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "解毒草",
          "qty": 4,
          "note": "1 楼东南角——火遁卷轴·壹×3 再往外一格。",
          "miss": true,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "不死鸟之尾",
          "qty": 1,
          "note": "3 楼中部（打倒地狱女妖后往王座走的路上）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "黑装束",
          "qty": 1,
          "note": "3 楼左侧的隐藏房间——打倒地狱女妖后、去王座之前，地图左边的隐藏通路里。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 6,
          "item": "魔雾高级恢复药",
          "qty": 2,
          "note": "宝物库（1 楼最西端，从有大楼梯的大厅往西侧通道走、有士兵守着的宝物库；再访王都、城堡复兴后才进得去）：最里面挂着蓝旗的那面墙正中央、柱子前的宝箱。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki + KK"
        },
        {
          "n": 7,
          "item": "欺诈之衣",
          "qty": 1,
          "note": "宝物库（同上）：从入口起沿着同一面墙往深处走，拐角前那个箱子（在入口那个箱子的更里面）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki + KK"
        },
        {
          "n": 8,
          "item": "不死鸟之尾",
          "qty": 2,
          "note": "上层有「打不开的门」的那条长廊的东头（与黑装束同一片）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 9,
          "item": "魔雾高级以太",
          "qty": 1,
          "note": "宝物库（同上）：进宝物库后靠入口那面墙的墙边那个箱子。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki + KK"
        }
      ]
    },
    {
      "chapter": 1,
      "region": "格兰谢尔特",
      "place": "米特拉镇",
      "count": 5,
      "miss": 0,
      "shots": 4,
      "note": "旅店背面小门进去（员工区）还有 1 个：帐篷。",
      "key": "chest-1-2",
      "chests": [
        {
          "n": 1,
          "item": "不死鸟之尾",
          "qty": 1,
          "note": "民居后院（镇子东侧那片民房的背后）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "以太",
          "qty": 1,
          "note": "两个以太宝箱之一——一个在商店街西侧（道具店西南边的路口），一个在镇子东侧民居的后院；对照定位图。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "以太",
          "qty": 1,
          "note": "两个以太宝箱之一——一个在商店街西侧（道具店西南边的路口），一个在镇子东侧民居的后院；对照定位图。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "不死鸟之尾",
          "qty": 3,
          "note": "镇子南边的死路尽头（从入口往南走到头再往西南拐）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "帐篷",
          "qty": 1,
          "note": "旅店里——绕到旅店背面，从不起眼的小门进去（员工区），帐篷就在店主左手边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki + APP + KG + CK"
        }
      ]
    },
    {
      "chapter": 1,
      "region": "格兰谢尔特",
      "place": "商业区",
      "count": 3,
      "miss": 0,
      "shots": 3,
      "note": "",
      "key": "chest-1-3",
      "chests": [
        {
          "n": 1,
          "item": "恢复之泉",
          "qty": 1,
          "note": "商业区东侧（右边）高台的尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "300金币",
          "qty": 1,
          "note": "两个 300 金币宝箱之一——一个在北侧巷子尽头的民家，一个在东南侧的民家；对照定位图。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "300金币",
          "qty": 1,
          "note": "两个 300 金币宝箱之一——一个在北侧巷子尽头的民家，一个在东南侧的民家；对照定位图。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 1,
      "region": "格兰谢尔特",
      "place": "土之神殿",
      "count": 8,
      "miss": 0,
      "shots": 8,
      "note": "",
      "key": "chest-1-4",
      "chests": [
        {
          "n": 1,
          "item": "恢复药",
          "qty": 1,
          "note": "神殿入口前、保存点右边的两个宝箱之一。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "以太",
          "qty": 1,
          "note": "神殿入口前、保存点右边的两个宝箱之一。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "不死鸟之尾",
          "qty": 1,
          "note": "进神殿后下一层台阶，左前方的房间。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "火遁卷轴·壹",
          "qty": 2,
          "note": "主路中段靠前（南侧）的那条坡道下去。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "野太刀",
          "qty": 1,
          "note": "倒着柱子的广场往画面深处右侧那条细道的尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 6,
          "item": "恢复药",
          "qty": 3,
          "note": "岔路右边的东北房间（打 Boss 贝尔摩达前那间，三个排在一起）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 7,
          "item": "防弹背心",
          "qty": 1,
          "note": "岔路右边的东北房间（同上）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 8,
          "item": "400金币",
          "qty": 1,
          "note": "岔路右边的东北房间（同上）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 1,
      "region": "格兰谢尔特",
      "place": "王都格兰谢尔特",
      "count": 2,
      "miss": 0,
      "shots": 2,
      "note": "两个宝箱都在「看不见的通道」尽头；燃烧中、燃烧刚结束、重建后是同一批。",
      "key": "chest-1-5",
      "chests": [
        {
          "n": 1,
          "item": "不死鸟之尾",
          "qty": 3,
          "note": "城前广场保存点右边细道里的看不见通道，走到尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "g8 + wiki"
        },
        {
          "n": 2,
          "item": "400金币",
          "qty": 1,
          "note": "城前广场保存点左边细道里的看不见通道，走到尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 1,
      "region": "格兰珀特",
      "place": "港都格兰珀特",
      "count": 2,
      "miss": 0,
      "shots": 2,
      "note": "",
      "key": "chest-1-6",
      "chests": [
        {
          "n": 1,
          "item": "雷遁卷轴·壹",
          "qty": 2,
          "note": "下段码头：沿水边的细路走到尽头（从镇子下台阶后的右手边）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "烟雾弹",
          "qty": 2,
          "note": "上段镇子西头、民居背后的小路。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 1,
      "region": "格兰珀特",
      "place": "柯尔村",
      "count": 2,
      "miss": 0,
      "shots": 2,
      "note": "",
      "key": "chest-1-7",
      "chests": [
        {
          "n": 1,
          "item": "帐篷",
          "qty": 1,
          "note": "村子中间那栋民家。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "解毒草",
          "qty": 3,
          "note": "村子西边的民家。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 1,
      "region": "格兰珀特",
      "place": "塞壬之塔",
      "count": 7,
      "miss": 0,
      "shots": 7,
      "note": "源氏护手的宝箱是陷阱：调查后吉尔伽会现身（事件战），护手被偷走，第二次交手后归还。",
      "key": "chest-1-8",
      "chests": [
        {
          "n": 1,
          "item": "源氏护手（陷阱）",
          "qty": 1,
          "note": "4 楼祭坛前面（调查触发吉尔伽美什事件战）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "g8 + wiki"
        },
        {
          "n": 2,
          "item": "樱吹雪",
          "qty": 1,
          "note": "4 楼坐电梯下来之后的那块（地图右侧）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "魔石碎片",
          "qty": 1,
          "note": "4 楼最西侧。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "僧侣念珠",
          "qty": 1,
          "note": "2 楼东侧尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "以太",
          "qty": 1,
          "note": "1 楼东北角（上楼台阶的右边）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 6,
          "item": "以太",
          "qty": 2,
          "note": "3 楼西侧尽头（两个通往 4 楼的楼梯口的左边）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 7,
          "item": "山彦草",
          "qty": 2,
          "note": "4 楼西南角（黄壶旁边那个）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 1,
      "region": "格兰珀特",
      "place": "忘却之宫",
      "count": 25,
      "miss": 0,
      "shots": 0,
      "note": "交给格兰珀特一带「忘却之宫」的失忆公主：累计交够石板碎片数就开对应的宝箱（见收集清单里的碎片数表）。",
      "key": "chest-1-9",
      "chests": [
        {
          "n": 1,
          "item": "怪鸟大翼锤",
          "qty": 1,
          "note": "1 星房间（累计 16 块石板碎片）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 2,
          "item": "机械弓",
          "qty": 1,
          "note": "1 星房间（累计 20 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 3,
          "item": "魔石碎片",
          "qty": 1,
          "note": "1 星房间（累计 9 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 4,
          "item": "星光夹克",
          "qty": 1,
          "note": "1 星房间（累计 28 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 5,
          "item": "活力护符",
          "qty": 1,
          "note": "1 星房间（累计 3 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 6,
          "item": "耳环",
          "qty": 1,
          "note": "1 星房间（累计 6 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 7,
          "item": "魔石碎片",
          "qty": 1,
          "note": "1 星房间（累计 24 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 8,
          "item": "崩身戒指",
          "qty": 1,
          "note": "1 星房间（累计 12 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 9,
          "item": "连射枪",
          "qty": 1,
          "note": "2 星房间（累计 48 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 10,
          "item": "守卫兵装",
          "qty": 1,
          "note": "2 星房间（累计 52 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 11,
          "item": "荆棘剑",
          "qty": 1,
          "note": "2 星房间（累计 56 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 12,
          "item": "战镐",
          "qty": 1,
          "note": "2 星房间（累计 60 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 13,
          "item": "治愈露滴",
          "qty": 1,
          "note": "2 星房间（累计 32 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 14,
          "item": "塞拉伊诺断章",
          "qty": 1,
          "note": "2 星房间（累计 36 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 15,
          "item": "魔石",
          "qty": 1,
          "note": "2 星房间（累计 40 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 16,
          "item": "幻影长袍",
          "qty": 1,
          "note": "2 星房间（累计 44 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 17,
          "item": "坚钢石",
          "qty": 1,
          "note": "3 星房间（累计 80 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 18,
          "item": "古老的鞭",
          "qty": 1,
          "note": "3 星房间（累计 84 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 19,
          "item": "魔石结晶",
          "qty": 1,
          "note": "3 星房间（累计 64 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 20,
          "item": "幻象夹克",
          "qty": 1,
          "note": "3 星房间（累计 68 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 21,
          "item": "削铠大太刀",
          "qty": 1,
          "note": "3 星房间（累计 72 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 22,
          "item": "古老的火枪",
          "qty": 1,
          "note": "3 星房间（累计 76 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 23,
          "item": "携光之刃",
          "qty": 1,
          "note": "4 星房间（累计 99 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 24,
          "item": "坚钢石",
          "qty": 1,
          "note": "4 星房间（累计 89 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        },
        {
          "n": 25,
          "item": "方舟汲取",
          "qty": 1,
          "note": "4 星房间（累计 94 块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT（09）+ wiki"
        }
      ]
    },
    {
      "chapter": 1,
      "region": "克罗伯斯",
      "place": "克罗伯斯遗迹",
      "count": 4,
      "miss": 0,
      "shots": 4,
      "note": "",
      "key": "chest-1-10",
      "chests": [
        {
          "n": 1,
          "item": "以太",
          "qty": 2,
          "note": "下一层（下の階）的东北角。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "解毒草",
          "qty": 3,
          "note": "下一层的东侧。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "毒匕首",
          "qty": 2,
          "note": "入口那层，去 Boss 前保存点的路上，柱子后面的隐藏通路尽头（地图左上）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "荆棘束缚衣",
          "qty": 1,
          "note": "下一层西侧，楼梯遗迹旁的隐藏通路尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 1,
      "region": "克罗伯斯",
      "place": "纳夏特镇",
      "count": 4,
      "miss": 0,
      "shots": 3,
      "note": "宿屋背后（屋檐遮住的窄道）有 1 个：烟雾弹×2。",
      "key": "chest-1-11",
      "chests": [
        {
          "n": 1,
          "item": "冰遁卷轴·壹",
          "qty": 2,
          "note": "上段木栈台：武器 · 防具屋上方那块栈台（地图右上）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "帐篷",
          "qty": 1,
          "note": "上段木栈台中段（驻留地东边）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "烟雾弹",
          "qty": 2,
          "note": "上段木栈台：宿屋背后——从屋外侧绕到屋后，屋檐遮住的那条窄道，靠岩壁那头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki + APP + CK + KK"
        },
        {
          "n": 4,
          "item": "独角兽之角",
          "qty": 2,
          "note": "上段木栈台北边的民家（地图最上方那栋）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 2,
      "region": "迪尔纳特",
      "place": "矮人的工坊",
      "count": 3,
      "miss": 0,
      "shots": 3,
      "note": "",
      "key": "chest-2-1",
      "chests": [
        {
          "n": 1,
          "item": "大锤",
          "qty": 1,
          "note": "工坊十字路口往北（右上）那一带。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "头巾",
          "qty": 1,
          "note": "西侧（Boss 马萨波姆那片）下面的房间。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "不死鸟之尾",
          "qty": 3,
          "note": "入口东南方向的死路尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 2,
      "region": "迪尔纳特",
      "place": "风之神殿",
      "count": 4,
      "miss": 0,
      "shots": 4,
      "note": "",
      "key": "chest-2-2",
      "chests": [
        {
          "n": 1,
          "item": "月夜太刀",
          "qty": 1,
          "note": "上层绿色药罐（グリーンポット）战斗点旁边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "魔雾高级恢复药",
          "qty": 1,
          "note": "上层保存点西边的死路尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "魔石碎片",
          "qty": 1,
          "note": "神殿中段偏左、保存点上方那条向西的死路尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "风之铠甲",
          "qty": 1,
          "note": "神殿最南端（START 上来后一路向下的尽头）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 2,
      "region": "迪尔纳特",
      "place": "工业都市迪尔马基亚",
      "count": 3,
      "miss": 0,
      "shots": 3,
      "note": "",
      "key": "chest-2-3",
      "chests": [
        {
          "n": 1,
          "item": "绝缘手套",
          "qty": 1,
          "note": "城东侧，道具店 · 武器防具店北边那条路的尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "500金币",
          "qty": 1,
          "note": "两个 500 金币宝箱之一——一个在城西侧的民家，一个在城南侧路边的凹处；对照定位图。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "500金币",
          "qty": 1,
          "note": "两个 500 金币宝箱之一——一个在城西侧的民家，一个在城南侧路边的凹处；对照定位图。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 2,
      "region": "迪尔纳特",
      "place": "雷鸣山",
      "count": 4,
      "miss": 0,
      "shots": 4,
      "note": "东侧三个宝箱在「轻松路线」（付 1000 金币的近道）里；不付钱走普通路、翻过山后从旁边绕进去也行，宝箱不会错过。",
      "key": "chest-2-4",
      "chests": [
        {
          "n": 1,
          "item": "雷兽披风",
          "qty": 1,
          "note": "山西北角，通往野外的出口上方那条死路的尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "g8 + wiki"
        },
        {
          "n": 2,
          "item": "威力护腕",
          "qty": 1,
          "note": "东侧「轻松路线」区域的西北角。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "g8 + wiki"
        },
        {
          "n": 3,
          "item": "800金币",
          "qty": 1,
          "note": "东侧「轻松路线」区域的最东端。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "g8 + wiki"
        },
        {
          "n": 4,
          "item": "月华军刀",
          "qty": 1,
          "note": "东侧「轻松路线」区域的中间。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "g8 + wiki"
        }
      ]
    },
    {
      "chapter": 2,
      "region": "迪尔纳特",
      "place": "莫布里兹飞空艇工厂",
      "count": 4,
      "miss": 0,
      "shots": 4,
      "note": "",
      "key": "chest-2-5",
      "chests": [
        {
          "n": 1,
          "item": "陆行鸟羽饰",
          "qty": 1,
          "note": "坐电梯下到下层后，通道最里面的黄色药罐（给它一个「以太」战斗即结束）后面的宝箱。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "g8 + wiki"
        },
        {
          "n": 2,
          "item": "眼药",
          "qty": 3,
          "note": "下层中央岔路口。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "g8 + wiki"
        },
        {
          "n": 3,
          "item": "雷遁卷轴·壹",
          "qty": 2,
          "note": "东北的电梯（启动开关后降下去）东边那栋建筑里。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "g8 + wiki"
        },
        {
          "n": 4,
          "item": "护身外套",
          "qty": 1,
          "note": "下层，陆行鸟羽饰宝箱正下方（电梯口西边）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "g8 + wiki"
        }
      ]
    },
    {
      "chapter": 2,
      "region": "迪尔纳特",
      "place": "造船厂",
      "count": 2,
      "miss": 0,
      "shots": 2,
      "note": "",
      "key": "chest-2-6",
      "chests": [
        {
          "n": 1,
          "item": "反魔兵装",
          "qty": 1,
          "note": "城北端（造船厂）西侧通道的尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "500金币",
          "qty": 1,
          "note": "城北端（造船厂）东侧通道的尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 2,
      "region": "迪尔纳特",
      "place": "第2章开头的海滩",
      "count": 2,
      "miss": 2,
      "shots": 0,
      "note": "第 2 章开场剧情经过的海滩：只能顺路走、不能自由行动，之后也没有路回去；两件道具商店都买得到。",
      "key": "chest-2-7",
      "chests": [
        {
          "n": 1,
          "item": "耳环",
          "qty": 1,
          "note": "开场沙滩路边（顺路能开到的两个宝箱之一）。",
          "miss": true,
          "once": true,
          "tbd": false,
          "src": "IT + wiki"
        },
        {
          "n": 2,
          "item": "帐篷",
          "qty": 2,
          "note": "开场沙滩路边（顺路能开到的两个宝箱之一）。",
          "miss": true,
          "once": true,
          "tbd": false,
          "src": "IT + wiki"
        }
      ]
    },
    {
      "chapter": 3,
      "region": "奥尔德里昂",
      "place": "阿穆尔镇",
      "count": 3,
      "miss": 0,
      "shots": 3,
      "note": "",
      "key": "chest-3-1",
      "chests": [
        {
          "n": 1,
          "item": "晨星锤",
          "qty": 1,
          "note": "镇子西边的死路尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "水遁卷轴·壹",
          "qty": 2,
          "note": "镇子东侧，武器 · 防具店南边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "神盾法袍",
          "qty": 1,
          "note": "宿屋 2 楼。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 3,
      "region": "奥尔德里昂",
      "place": "奥尔德里昂旧市区",
      "count": 3,
      "miss": 3,
      "shots": 3,
      "note": "打倒水龙之后旧市区淹没，就再也进不来——三个宝箱都要在打 Boss 前开。",
      "key": "chest-3-2",
      "chests": [
        {
          "n": 1,
          "item": "雷遁卷轴·壹",
          "qty": 3,
          "note": "广场（水龙 Boss 战）南边紧挨着的那条路上。",
          "miss": true,
          "once": true,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "魔雾高级恢复药",
          "qty": 1,
          "note": "去广场的之字形坡道中段。",
          "miss": true,
          "once": true,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "以太",
          "qty": 1,
          "note": "进市区后往南走，西南角的死路尽头。",
          "miss": true,
          "once": true,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 3,
      "region": "奥尔德里昂",
      "place": "瀑布回廊",
      "count": 5,
      "miss": 0,
      "shots": 5,
      "note": "",
      "key": "chest-3-3",
      "chests": [
        {
          "n": 1,
          "item": "不死鸟羽毛",
          "qty": 1,
          "note": "下半段过了升降梯之后的中段。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "修验者之铠",
          "qty": 1,
          "note": "起点一侧上层（吉尔伽美什事件点上方）的西端死路。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "眼药",
          "qty": 2,
          "note": "起点一侧下层那条路上的凹处。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "水之面纱",
          "qty": 1,
          "note": "下层「海之墓」旁边（石板碎片附近）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "守护者之剑",
          "qty": 1,
          "note": "靠近阿穆尔镇出口的保存点旁。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 3,
      "region": "奥尔德里昂",
      "place": "水都奥尔德里昂",
      "count": 3,
      "miss": 0,
      "shots": 3,
      "note": "",
      "key": "chest-3-4",
      "chests": [
        {
          "n": 1,
          "item": "幻影羽衣",
          "qty": 1,
          "note": "水都北边那条长路的尽头（北端圆广场）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "削岩弓",
          "qty": 1,
          "note": "城中心大转盘旁边（石板碎片的路口）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "宝石指环",
          "qty": 1,
          "note": "西南角，宿屋与渡船码头之间。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 3,
      "region": "奥尔德里昂",
      "place": "水之洞窟",
      "count": 5,
      "miss": 0,
      "shots": 5,
      "note": "",
      "key": "chest-3-5",
      "chests": [
        {
          "n": 1,
          "item": "魔石碎片",
          "qty": 1,
          "note": "入口附近（下层保存点旁边）的水道迷宫里。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "御身全书",
          "qty": 1,
          "note": "下层水道迷宫往东走到底。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "手里剑",
          "qty": 3,
          "note": "上层水道迷宫东侧。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "忍者装束",
          "qty": 1,
          "note": "上层水道迷宫最北端。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "冰遁卷轴·壹",
          "qty": 2,
          "note": "上层保存点东边、升降梯旁边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 3,
      "region": "奥尔德里昂",
      "place": "水之神殿",
      "count": 6,
      "miss": 0,
      "shots": 6,
      "note": "",
      "key": "chest-3-6",
      "chests": [
        {
          "n": 1,
          "item": "穿刺钉锤",
          "qty": 1,
          "note": "西北那间房（要先把水位开关 D 拉起、水位上涨后才进得去）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "冷静手镯",
          "qty": 1,
          "note": "西北那间房（同上，和穿刺钉锤并排）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "雷遁卷轴·壹",
          "qty": 3,
          "note": "东侧水位开关 C 附近、靠东墙那一片。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "拉莱耶异本",
          "qty": 1,
          "note": "东侧水位开关 C 附近（和雷遁卷轴·壹×3 同一片）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "鳞甲",
          "qty": 1,
          "note": "入口旁边（START 西侧）的水域，两根柱子后面。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 6,
          "item": "魔石碎片",
          "qty": 1,
          "note": "入口旁边（START 西侧）的水域（和鳞甲并排）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 4,
      "region": "佐尔达多",
      "place": "兵器工厂",
      "count": 4,
      "miss": 0,
      "shots": 4,
      "note": "",
      "key": "chest-4-1",
      "chests": [
        {
          "n": 1,
          "item": "魔石",
          "qty": 1,
          "note": "工厂内部上层的钢架走道上，右边有火盆锅炉的那段平台。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "欺诈之衣",
          "qty": 1,
          "note": "工厂最北边（开关 Z 那一排）的东侧。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "失明匕首",
          "qty": 3,
          "note": "工厂西侧（开关 A · B 那片）靠西墙。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "雷遁卷轴·壹",
          "qty": 3,
          "note": "东南侧红锅（レッドポット）那一片的通道里。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 4,
      "region": "佐尔达多",
      "place": "地牢",
      "count": 4,
      "miss": 0,
      "shots": 4,
      "note": "",
      "key": "chest-4-2",
      "chests": [
        {
          "n": 1,
          "item": "脉冲加农炮",
          "qty": 1,
          "note": "进地牢后左边的牢房一排（打赢索尔达多兵后往下走那排）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "不死鸟羽毛",
          "qty": 1,
          "note": "中间那排牢房（往地下隧道方向的路上）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "高级以太",
          "qty": 1,
          "note": "东北角（拿到地牢钥匙那场战斗后往上走）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "不死鸟羽毛",
          "qty": 2,
          "note": "靠里的一间带楼梯的牢房里（要用地牢钥匙开门）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 4,
      "region": "佐尔达多",
      "place": "地下隧道",
      "count": 5,
      "miss": 0,
      "shots": 5,
      "note": "",
      "key": "chest-4-3",
      "chests": [
        {
          "n": 1,
          "item": "魔雾高级以太",
          "qty": 1,
          "note": "隧道西北尽头（往地牢方向那条路的顶头）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "魔石碎片",
          "qty": 1,
          "note": "中段红锅战斗点旁边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "幸运之铃",
          "qty": 1,
          "note": "进隧道后第一个保存点旁边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "以太",
          "qty": 2,
          "note": "第一段东侧路的尽头（保存点下面那条路）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "魔雾高级恢复药",
          "qty": 2,
          "note": "下层西南角死路（从上面放下梯子后才能过去的那片）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 4,
      "region": "佐尔达多",
      "place": "帝都居住区",
      "count": 1,
      "miss": 0,
      "shots": 1,
      "note": "",
      "key": "chest-4-4",
      "chests": [
        {
          "n": 1,
          "item": "不死鸟羽毛",
          "qty": 1,
          "note": "居住区（帝都中间那片街区）西侧的凹处。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 4,
      "region": "佐尔达多",
      "place": "帝都佐尔达多",
      "count": 1,
      "miss": 0,
      "shots": 1,
      "note": "",
      "key": "chest-4-5",
      "chests": [
        {
          "n": 1,
          "item": "恢复之泉",
          "qty": 2,
          "note": "帝都前街，宿屋旁边的死路（车站西北边）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "g8 + wiki"
        }
      ]
    },
    {
      "chapter": 4,
      "region": "佐尔达多",
      "place": "反叛军的基地",
      "count": 3,
      "miss": 0,
      "shots": 3,
      "note": "",
      "key": "chest-4-6",
      "chests": [
        {
          "n": 1,
          "item": "玫瑰法袍",
          "qty": 1,
          "note": "基地西侧那片（石板碎片右边的小房间）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "不死鸟羽毛",
          "qty": 1,
          "note": "基地东侧路的尽头（宿网上面那条）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "万能药",
          "qty": 1,
          "note": "基地北边那座塔的顶上（死路尽头）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 5,
      "region": "佐尔达多",
      "place": "岩场洞窟",
      "count": 1,
      "miss": 0,
      "shots": 0,
      "note": "第 5 章拿到飞空艇后才能去的小岛上的洞窟（走法见通关与奖杯页的「古老武具在哪」）。",
      "key": "chest-5-1",
      "chests": [
        {
          "n": 1,
          "item": "古老的金饰",
          "qty": 1,
          "note": "佐尔达多帝国领南面小岛的岩场洞窟里的宝箱。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 4,
      "region": "佐尔达多",
      "place": "佐尔达多城",
      "count": 4,
      "miss": 0,
      "shots": 4,
      "note": "",
      "key": "chest-4-7",
      "chests": [
        {
          "n": 1,
          "item": "鬼哭穿牙",
          "qty": 1,
          "note": "中间那层，书架（本棚）右边的房间。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "特级恢复药",
          "qty": 1,
          "note": "进城后中间那层最西端（保存点旁边的塔楼）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "帝皇之剑",
          "qty": 1,
          "note": "左上角，佐尔达多皇帝 Boss 房间上面那座塔的顶上。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "魔雾高级以太",
          "qty": 1,
          "note": "东侧建筑下层（保存点下面那一块）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 5,
      "region": "密西迪亚",
      "place": "菲娜的精神世界",
      "count": 3,
      "miss": 0,
      "shots": 3,
      "note": "",
      "key": "chest-5-2",
      "chests": [
        {
          "n": 1,
          "item": "月光鞭",
          "qty": 1,
          "note": "往下走、打魔界花（モルボル）之前那个环形通道的西侧。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "膛焰",
          "qty": 1,
          "note": "北边那片区域的西北角（从扎营地上去之后）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "魔雾高级恢复药",
          "qty": 2,
          "note": "扎营地（中段）的北侧。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 5,
      "region": "密西迪亚",
      "place": "密西迪亚塔",
      "count": 4,
      "miss": 0,
      "shots": 4,
      "note": "",
      "key": "chest-5-3",
      "chests": [
        {
          "n": 1,
          "item": "守势法衣",
          "qty": 1,
          "note": "塔顶，土之贝利亚斯 Boss 房间前的保存点旁边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "魔石",
          "qty": 1,
          "note": "上层西侧圆环的东边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "标靶棒",
          "qty": 1,
          "note": "上层西侧圆环的西边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "清醒药",
          "qty": 3,
          "note": "下层圆环的西侧（起点旁）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 5,
      "region": "密西迪亚",
      "place": "魔道都市密西迪亚",
      "count": 5,
      "miss": 0,
      "shots": 5,
      "note": "",
      "key": "chest-5-4",
      "chests": [
        {
          "n": 1,
          "item": "骑士之剑",
          "qty": 1,
          "note": "城东北那栋建筑里。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "炽天使之弓",
          "qty": 1,
          "note": "城中心转盘正上方（光之莫古上方）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "沉默匕首",
          "qty": 3,
          "note": "城南转盘的西南角。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "恢复之泉",
          "qty": 2,
          "note": "传送点（ワープ）旁边那排房子的西侧。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "雷帝耳环",
          "qty": 1,
          "note": "城西侧，保存点南边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 5,
      "region": "密西迪亚",
      "place": "魔道图书馆",
      "count": 5,
      "miss": 0,
      "shots": 5,
      "note": "",
      "key": "chest-5-5",
      "chests": [
        {
          "n": 1,
          "item": "失明匕首",
          "qty": 2,
          "note": "2 楼，上 3 楼那个楼梯口的左边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "幻魔刀",
          "qty": 1,
          "note": "5 楼东北（上到 5 楼处的右侧）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "魔雾恢复药",
          "qty": 3,
          "note": "4 楼西北角。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "巨力之书",
          "qty": 1,
          "note": "6 楼顶层东侧的弧形走廊。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "魔雾以太",
          "qty": 3,
          "note": "2 楼西南角。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 5,
      "region": "密西迪亚",
      "place": "苏尼乌村",
      "count": 5,
      "miss": 0,
      "shots": 5,
      "note": "",
      "key": "chest-5-6",
      "chests": [
        {
          "n": 1,
          "item": "奥秘外套",
          "qty": 1,
          "note": "村子北边的死路尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "共振之杖",
          "qty": 1,
          "note": "村子东北那块高地的顶上。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "风魔手里剑",
          "qty": 2,
          "note": "村子西南角，大岩石南边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "水遁卷轴·贰",
          "qty": 2,
          "note": "宿屋正下方。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "不死鸟羽毛",
          "qty": 2,
          "note": "村子东侧，保存点右上那片。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 5,
      "region": "密西迪亚",
      "place": "无名古城",
      "count": 5,
      "miss": 0,
      "shots": 5,
      "note": "",
      "key": "chest-5-7",
      "chests": [
        {
          "n": 1,
          "item": "冲击魔杖",
          "qty": 1,
          "note": "右上那座塔（土之贝利亚斯 Boss 塔）的顶上。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "战神之铠",
          "qty": 1,
          "note": "入口（保存点旁）的宝箱——先调查它读谜语，再按 ①折断之剑 → ②腐朽之马 → ③被囚之闇 的顺序点亮石像（见谜题页）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "g8 + wiki"
        },
        {
          "n": 3,
          "item": "魔法爆能炮",
          "qty": 1,
          "note": "左下房间（②腐朽之马石像那间）的南边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "恢复之泉",
          "qty": 3,
          "note": "左上房间（利基德弗雷姆 Boss 房）的西侧。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "魔石",
          "qty": 1,
          "note": "右侧中段（①折断之剑石像那片）的西边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 6,
      "region": "格罗诺亚",
      "place": "达古尔镇",
      "count": 2,
      "miss": 0,
      "shots": 2,
      "note": "",
      "key": "chest-6-1",
      "chests": [
        {
          "n": 1,
          "item": "特级恢复药",
          "qty": 2,
          "note": "镇子西侧的死路尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "风魔手里剑",
          "qty": 2,
          "note": "镇子中间（石板碎片路口南边）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 6,
      "region": "格罗诺亚",
      "place": "地下城镇伽贝拉达",
      "count": 3,
      "miss": 0,
      "shots": 3,
      "note": "",
      "key": "chest-6-2",
      "chests": [
        {
          "n": 1,
          "item": "风魔手里剑",
          "qty": 3,
          "note": "镇子东北角。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "万能药",
          "qty": 1,
          "note": "镇子北边（拿魔导天线的 NPC 旁边那条死路）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "不死鸟羽毛",
          "qty": 1,
          "note": "镇子西侧的死路尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 6,
      "region": "格罗诺亚",
      "place": "格罗诺亚神殿",
      "count": 4,
      "miss": 0,
      "shots": 4,
      "note": "",
      "key": "chest-6-3",
      "chests": [
        {
          "n": 1,
          "item": "聚能长杖",
          "qty": 1,
          "note": "神殿中段西侧（魔石结晶上方）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "魔雾特级以太",
          "qty": 1,
          "note": "进神殿后往左下，第一个岔路口下面的小平台。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "魔石结晶",
          "qty": 1,
          "note": "神殿中段西南。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "赫密士靴",
          "qty": 1,
          "note": "神殿西南角的死路尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 6,
      "region": "格罗诺亚",
      "place": "荒废的山路",
      "count": 3,
      "miss": 0,
      "shots": 3,
      "note": "",
      "key": "chest-6-4",
      "chests": [
        {
          "n": 1,
          "item": "火遁卷轴·贰",
          "qty": 1,
          "note": "西北边第二个保存点北面的死路尽头（去打光辉贝利亚斯的路上）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "坚钢石",
          "qty": 1,
          "note": "进山道后往北到岔路口，再往下那段路的西侧（地图中段）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "云走",
          "qty": 1,
          "note": "入口上方那段路的东侧死路。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 6,
      "region": "格罗诺亚",
      "place": "研究所废墟",
      "count": 6,
      "miss": 0,
      "shots": 6,
      "note": "",
      "key": "chest-6-5",
      "chests": [
        {
          "n": 1,
          "item": "独角兽之角",
          "qty": 3,
          "note": "研究所东侧（标着 1–7 号房间那片）的房间里。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "魔石",
          "qty": 1,
          "note": "东侧中段那栋建筑里（去终点路上）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "堡垒兵装",
          "qty": 1,
          "note": "研究所东侧（和独角兽之角同一片房间）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "魔雾高级以太",
          "qty": 2,
          "note": "研究所西北的迷宫区。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "方舟长距瞄准镜",
          "qty": 1,
          "note": "中央偏西，石板碎片（终端 3）旁边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 6,
          "item": "雷遁卷轴·贰",
          "qty": 1,
          "note": "西侧终端 1 · 2 那片区域的下方。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 6,
      "region": "格罗诺亚",
      "place": "至圣殿",
      "count": 2,
      "miss": 0,
      "shots": 2,
      "note": "",
      "key": "chest-6-6",
      "chests": [
        {
          "n": 1,
          "item": "勇者之剑",
          "qty": 1,
          "note": "东侧配殿，中段那条长廊的西头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "衰缚鞭",
          "qty": 1,
          "note": "南侧迷宫（封じされた大地入口上方那片）的西南角。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 7,
      "region": "法尔姆",
      "place": "空置小屋",
      "count": 1,
      "miss": 0,
      "shots": 1,
      "note": "法尔姆王国的空置小屋：先调查一次上锁的门，再去紫安镇宿屋前和居民说话拿钥匙。",
      "key": "chest-7-1",
      "chests": [
        {
          "n": 1,
          "item": "古老的魔棒",
          "qty": 1,
          "note": "法尔姆的空置小屋里（拿到钥匙开门后）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 7,
      "region": "法尔姆",
      "place": "林间道路",
      "count": 2,
      "miss": 0,
      "shots": 2,
      "note": "",
      "key": "chest-7-2",
      "chests": [
        {
          "n": 1,
          "item": "菜刀",
          "qty": 2,
          "note": "北段，土之贝利亚斯 Boss 点西北边的死路。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "终极圣灵药",
          "qty": 1,
          "note": "起点南侧的死路尽头。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 7,
      "region": "法尔姆",
      "place": "灵峰山",
      "count": 4,
      "miss": 0,
      "shots": 4,
      "note": "",
      "key": "chest-7-3",
      "chests": [
        {
          "n": 1,
          "item": "特级以太",
          "qty": 2,
          "note": "山道西段（石板碎片下面）的死路。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "魔石结晶",
          "qty": 1,
          "note": "中段往南那条路的西侧。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "解析锤",
          "qty": 1,
          "note": "中段南侧路上（魔石结晶下方）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "共鸣石",
          "qty": 1,
          "note": "西南侧那条路的尽头（雷达第 2 段强化要用）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 7,
      "region": "法尔姆",
      "place": "龙之颚",
      "count": 7,
      "miss": 0,
      "shots": 7,
      "note": "洞内不能从战斗中逃跑。",
      "key": "chest-7-4",
      "chests": [
        {
          "n": 1,
          "item": "解析锤",
          "qty": 1,
          "note": "下层最西端。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "菜刀",
          "qty": 3,
          "note": "下层北侧那条路（从西往东数的第二段）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "圣灵药",
          "qty": 2,
          "note": "暴走魔导兵器 Boss 点南边的死路。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "王者之剑",
          "qty": 1,
          "note": "魔石结晶正下方。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "狙击之眼",
          "qty": 1,
          "note": "下层东侧，暴走魔导兵器 Boss 点东边那条路。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 6,
          "item": "正宗",
          "qty": 1,
          "note": "下层东段（中央环路的北边）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 7,
          "item": "魔石结晶",
          "qty": 1,
          "note": "下层中央偏北。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 7,
      "region": "法尔姆",
      "place": "漂浮大陆",
      "count": 2,
      "miss": 0,
      "shots": 2,
      "note": "",
      "key": "chest-7-5",
      "chests": [
        {
          "n": 1,
          "item": "圣灵药",
          "qty": 1,
          "note": "北边，保存点西侧的死路（常暗贝利亚斯 Boss 点下面）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "银之键",
          "qty": 1,
          "note": "大陆东侧的死路。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 7,
      "region": "法尔姆",
      "place": "紫安镇",
      "count": 4,
      "miss": 0,
      "shots": 4,
      "note": "",
      "key": "chest-7-6",
      "chests": [
        {
          "n": 1,
          "item": "魔雾高级恢复药",
          "qty": 2,
          "note": "镇子西北角（宿屋上方那栋）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "风魔手里剑",
          "qty": 2,
          "note": "镇子东北角。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "魔雾高级以太",
          "qty": 1,
          "note": "镇子东侧。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "不死鸟羽毛",
          "qty": 3,
          "note": "镇子东南，石板碎片旁边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    },
    {
      "chapter": 8,
      "region": "水晶塔",
      "place": "水晶塔",
      "count": 11,
      "miss": 0,
      "shots": 11,
      "note": "大厅是不归点：进去之后先走完隐形道路的 4 条死路再前进（见谜题页）。",
      "key": "chest-8-1",
      "chests": [
        {
          "n": 1,
          "item": "古老的刀",
          "qty": 1,
          "note": "塔外（还能乘飞空艇的那一段）的西侧——「水晶塔一楼宝箱」。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 2,
          "item": "终极圣灵药",
          "qty": 1,
          "note": "中段西侧（白锅战斗点上方那片）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 3,
          "item": "灾厄之杖",
          "qty": 1,
          "note": "中段西侧（和终极圣灵药同一片）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 4,
          "item": "冲击桩",
          "qty": 1,
          "note": "塔西侧第一段（贝希摩斯 Boss 房间上方、保存点旁）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 5,
          "item": "菜刀",
          "qty": 2,
          "note": "去打贝希摩斯的那条路上。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 6,
          "item": "妖精之弓",
          "qty": 1,
          "note": "东侧圆厅（Boss ③，过了这里不能回头）周边。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 7,
          "item": "魔石结晶",
          "qty": 1,
          "note": "东侧圆厅周边（和妖精之弓同一片）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 8,
          "item": "哈斯塔长铳",
          "qty": 1,
          "note": "隐形道路上——向北 6 格后的第 4 步处，向东 7 格、再向北 5 格（见谜题页的隐形道路走法）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 9,
          "item": "天启剑",
          "qty": 1,
          "note": "塔西北角（白锅战斗点上方）。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 10,
          "item": "龙须",
          "qty": 1,
          "note": "隐形道路：从最上方十字的东侧出发，向东 3 格，再向北 5 格。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        },
        {
          "n": 11,
          "item": "伊波恩之书",
          "qty": 1,
          "note": "隐形道路：向西走 17 格到尽头后，向南 3 格，再向东 6 格。",
          "miss": false,
          "once": false,
          "tbd": false,
          "src": "IT + g8 + wiki"
        }
      ]
    }
  ]
};
})();
