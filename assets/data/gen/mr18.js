/* ---------------------------------------------------------------------
   自动生成，请勿手改 —— node tools/build-data.js
   来源：research/18-幻兵精通等级表.md（整理日期 2026-12-21；2026-12-21 修订补全截断）
   byName[幻兵名] = [{mr, mrp, t: ability / stat / ap / master, name, ap, brk, desc, stat, n}] 9 级；MR4 是 ap（AP+8）；MR9 一律是 ability（名称 + N AP + 说明，AP 与 09 §七 的 MASTER 行一致）
   MR9 能力 AP 分布：20 ×2、30 ×4、35 ×1、40 ×9、50 ×9、60 ×1
   --------------------------------------------------------------------- */
(function () {
  'use strict';
window.FFRS_DATA = window.FFRS_DATA || {};
window.FFRS_DATA.mr18 = {
  "date": "2026-12-21",
  "byName": {
    "艾琳": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "殿后",
        "ap": 20,
        "brk": null,
        "desc": "将行动顺序顺延至我方最后，物理攻击伤害提升40%",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "体力",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "跳跃",
        "ap": 15,
        "brk": 25,
        "desc": "跃至空中，于下一回合发动物理攻击的特技",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "极限技槽即刻蓄力",
        "ap": 25,
        "brk": null,
        "desc": "以50%极限技槽的状态开始战斗",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "生命值",
        "n": 60
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "静观时极限技蓄力",
        "ap": 20,
        "brk": null,
        "desc": "自身的行动没有造成伤害时，极限技槽增加15%",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "力量",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 4195,
        "t": "ability",
        "name": "冲击桩",
        "ap": 40,
        "brk": null,
        "desc": "极限技槽全满时，提升除极限技外的单体物理攻击的破防伤害",
        "trunc": null
      }
    ],
    "艾美利亚": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "妨碍高手",
        "ap": 20,
        "brk": null,
        "desc": "延长自身施加的状态异常及弱化效果1回合",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "法力值",
        "n": 10
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "盯准",
        "ap": 15,
        "brk": 25,
        "desc": "5回合内，所有攻击必定命中",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "潜行专家",
        "ap": 30,
        "brk": null,
        "desc": "该回合若未成为敌方的攻击目标，伤害提升35%",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "速度",
        "n": 10
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "极限技护盾",
        "ap": 20,
        "brk": null,
        "desc": "当生命值低于50%时，消耗50%极限技槽，使所受伤害减半",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "魔力",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 4195,
        "t": "ability",
        "name": "多才多艺",
        "ap": 40,
        "brk": null,
        "desc": "招式随追加的能力数提升伤害",
        "trunc": null
      }
    ],
    "彩花": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "加油高手",
        "ap": 20,
        "brk": null,
        "desc": "延长自身施加的强化效果1回合",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "精神",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "治愈",
        "ap": 15,
        "brk": 25,
        "desc": "治疗1名队员除无法战斗以外的所有状态异常",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "防备",
        "ap": 30,
        "brk": null,
        "desc": "本回合若有生命值低于一半的队友时，则会抢先行动并使用恢复魔法",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "精神",
        "n": 10
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "医者本心",
        "ap": 35,
        "brk": null,
        "desc": "每次在战斗中恢复我方，都会提升伤害与破防伤害 提升上限为1.5倍",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "法力值",
        "n": 30
      },
      {
        "mr": 9,
        "mrp": 4945,
        "t": "ability",
        "name": "恢复时极限技蓄力",
        "ap": 20,
        "brk": null,
        "desc": "恢复我方生命值时，极限技槽增加25%",
        "trunc": null
      }
    ],
    "巴兹": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "待机",
        "ap": 10,
        "brk": null,
        "desc": "将自身的行动顺序更改为下一位队友行动之后 若自身之后没有队友行动则无法发动",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "速度",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "移动恢复生命值",
        "ap": 20,
        "brk": null,
        "desc": "每移动一定距离将恢复生命值",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "速度提升5%",
        "ap": 10,
        "brk": null,
        "desc": "速度提升5%",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "法力值",
        "n": 20
      },
      {
        "mr": 7,
        "mrp": 1445,
        "t": "ability",
        "name": "魔法剑二刀流",
        "ap": 40,
        "brk": null,
        "desc": "武器附魔技将会发动2次， 法力值也会消耗2次",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2745,
        "t": "stat",
        "stat": "力量",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 5245,
        "t": "ability",
        "name": "模仿",
        "ap": 40,
        "brk": 25,
        "desc": "模仿前一名队友刚才的行动",
        "trunc": null
      }
    ],
    "卡米尔": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "受伤害时恢复法力值",
        "ap": 20,
        "brk": null,
        "desc": "受到伤害时，恢复3%的法力值",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "速度",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "先下手为强",
        "ap": 20,
        "brk": null,
        "desc": "攻击该回合尚未行动的敌人时，伤害提升30%",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "剑之舞",
        "ap": 30,
        "brk": 19,
        "desc": "对敌方单体连续攻击4次的特技",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "魔力",
        "n": 10
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "无之境界",
        "ap": 30,
        "brk": null,
        "desc": "以无属性攻击时，破防伤害减半，但物理伤害提升40%",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "法力值",
        "n": 30
      },
      {
        "mr": 9,
        "mrp": 4195,
        "t": "ability",
        "name": "打带跑",
        "ap": 40,
        "brk": null,
        "desc": "若该回合进行过攻击，则有35%的几率将受到的物理攻击伤害无效化",
        "trunc": null
      }
    ],
    "塞西尔": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "暗黑",
        "ap": 15,
        "brk": null,
        "desc": "生命值5% 25破防伤害 消耗生命值对全体敌人发动物理攻击的特技",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "体力",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "袒护",
        "ap": 15,
        "brk": 25,
        "desc": "代替1名队友承受攻击",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "反击魔法攻击",
        "ap": 20,
        "brk": null,
        "desc": "受到魔法攻击时，以“战斗”反击",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "生命值",
        "n": 60
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "危险破坏者",
        "ap": 40,
        "brk": null,
        "desc": "物理攻击的法力值消耗量变为1.5倍，破防伤害变为1.5倍",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "精神",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 5195,
        "t": "ability",
        "name": "暗无效",
        "ap": 30,
        "brk": null,
        "desc": "将受到的暗属性伤害无效化",
        "trunc": null
      }
    ],
    "夏洛特": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "魔法障壁",
        "ap": 20,
        "brk": null,
        "desc": "每次受到攻击都会消耗3%法力值并降低15%受到的伤害",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "精神",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "无病无灾",
        "ap": 20,
        "brk": null,
        "desc": "将自身被赋予的状态异常、弱化效果的恢复速度提升为2倍",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "龙剑",
        "ap": 15,
        "brk": 25,
        "desc": "吸收生命值与法力值的无属性魔法攻击的特技",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "生命值",
        "n": 60
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "不屈斗志",
        "ap": 30,
        "brk": null,
        "desc": "受到敌方攻击后，该回合的破防伤害提升40%",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "体力",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 4195,
        "t": "ability",
        "name": "冰吸收",
        "ap": 50,
        "brk": null,
        "desc": "吸收受到的冰属性伤害并恢复生命值",
        "trunc": null
      }
    ],
    "克莱夫": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "全力破防",
        "ap": 20,
        "brk": null,
        "desc": "生命值全满时，破防伤害提升30%",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "生命值",
        "n": 30
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "击倒时恢复生命值",
        "ap": 20,
        "brk": null,
        "desc": "击倒敌人时，恢复生命值上限的10%",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "力量溃击",
        "ap": 15,
        "brk": null,
        "desc": "对处于破防状态的敌人造成物理攻击伤害时，伤害提升35%",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "生命值",
        "n": 60
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "分身",
        "ap": 20,
        "brk": null,
        "desc": "创造出2个自身的分身，并使其代为承受物理攻击",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "力量",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 5195,
        "t": "ability",
        "name": "火吸收",
        "ap": 50,
        "brk": null,
        "desc": "吸收受到的火属性伤害并恢复生命值",
        "trunc": null
      }
    ],
    "克劳德": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "暴击时恢复法力值",
        "ap": 20,
        "brk": null,
        "desc": "造成暴击时，恢复3%的法力值",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "速度",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "必杀",
        "ap": 15,
        "brk": 25,
        "desc": "必定触发暴击的特技 命中率较低",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "极限蓄力",
        "ap": 15,
        "brk": null,
        "desc": "自身极限技槽增加25%",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "体力",
        "n": 10
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "暴击破防",
        "ap": 40,
        "brk": null,
        "desc": "以物理攻击造成暴击时，破防伤害提升40%",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "力量",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 4195,
        "t": "ability",
        "name": "暴击增幅",
        "ap": 40,
        "brk": null,
        "desc": "以物理攻击造成暴击时，伤害提升40%",
        "trunc": null
      }
    ],
    "弗利奥尼尔": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "受伤害时增加极限技槽",
        "ap": 20,
        "brk": null,
        "desc": "受到伤害时，极限技槽增加10%",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "精神",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "全斩",
        "ap": 25,
        "brk": 20,
        "desc": "同时攻击全体敌人的特技",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 435,
        "t": "ability",
        "name": "扫荡攻击",
        "ap": 20,
        "brk": null,
        "desc": "攻击敌方全体时，敌人越多伤害越高， 每名敌人提升10%",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 775,
        "t": "stat",
        "stat": "生命值",
        "n": 60
      },
      {
        "mr": 7,
        "mrp": 1375,
        "t": "ability",
        "name": "极限复苏",
        "ap": 25,
        "brk": null,
        "desc": "使用极限技后，极限技槽增加30%",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2475,
        "t": "stat",
        "stat": "体力",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 4975,
        "t": "ability",
        "name": "W臂腕",
        "ap": 60,
        "brk": null,
        "desc": "1次行动中可使用2个指令",
        "trunc": null
      }
    ],
    "莉亚": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "应急治疗",
        "ap": 10,
        "brk": 50,
        "desc": "少量恢复1名队员的生命值",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "精神",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "魔法恢复提升10%",
        "ap": 20,
        "brk": null,
        "desc": "恢复魔法的恢复量提升10%",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "托付机会",
        "ap": 30,
        "brk": null,
        "desc": "将行动权交给1名队员",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "法力值",
        "n": 20
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "药理知识",
        "ap": 30,
        "brk": null,
        "desc": "战斗中道具效果变成1.5倍",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "精神",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 4195,
        "t": "ability",
        "name": "自动状态恢复",
        "ap": 40,
        "brk": null,
        "desc": "自身陷入状态异常时，自动使用“复原”或万能药进行治疗",
        "trunc": null
      }
    ],
    "雷光": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "刀背打",
        "ap": 10,
        "brk": 25,
        "desc": "攻击并有几率施加麻痹的特技",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "体力",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "结合袭击",
        "ap": 20,
        "brk": null,
        "desc": "以“战斗”或特技进行攻击时，提升该敌人受到的伤害与破防伤害。效果虽会叠加，但若用“战斗”或特技以外造成伤害时就会重置",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "追加破防",
        "ap": 20,
        "brk": null,
        "desc": "在追加阶段时，破防伤害提升40%",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "精神",
        "n": 5
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "终结突击",
        "ap": 20,
        "brk": null,
        "desc": "击倒敌人时，破防伤害会在下一回合结束前提升40%",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "力量",
        "n": 5
      },
      {
        "mr": 9,
        "mrp": 5195,
        "t": "ability",
        "name": "雷吸收",
        "ap": 50,
        "brk": null,
        "desc": "吸收受到的雷属性伤害并恢复生命值",
        "trunc": null
      }
    ],
    "诺克提斯": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "击倒时增加极限技槽",
        "ap": 20,
        "brk": null,
        "desc": "击倒敌人时，极限技槽增加40%",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "力量",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 125,
        "t": "ability",
        "name": "看破",
        "ap": 20,
        "brk": null,
        "desc": "有25%的几率回避物理攻击",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 275,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 595,
        "t": "ability",
        "name": "分析活用法",
        "ap": 25,
        "brk": null,
        "desc": "以弱点攻击已分析的敌人时，伤害提升25%",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 1035,
        "t": "stat",
        "stat": "精神",
        "n": 10
      },
      {
        "mr": 7,
        "mrp": 1785,
        "t": "ability",
        "name": "追加伤害",
        "ap": 40,
        "brk": null,
        "desc": "在追加阶段的伤害提升40%",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2785,
        "t": "stat",
        "stat": "生命值",
        "n": 90
      },
      {
        "mr": 9,
        "mrp": 4785,
        "t": "ability",
        "name": "乱击",
        "ap": 20,
        "brk": 35,
        "desc": "对随机敌人进行4次攻击的特技 必定命中",
        "trunc": null
      }
    ],
    "洋葱剑士": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "投掷",
        "ap": 15,
        "brk": 25,
        "desc": "投掷道具进行攻击",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "魔力",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "身形敏捷",
        "ap": 20,
        "brk": null,
        "desc": "有25%的几率回避魔法攻击",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "静观时恢复生命值",
        "ap": 20,
        "brk": null,
        "desc": "自身的行动没有造成伤害时，恢复10%的生命值",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "法力值",
        "n": 20
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "全力攻击",
        "ap": 20,
        "brk": null,
        "desc": "自身生命值全满或高于全满时，伤害提升30%",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "魔力",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 4945,
        "t": "ability",
        "name": "极限技槽三重蓄力",
        "ap": 50,
        "brk": null,
        "desc": "极限技槽增加量变成3倍",
        "trunc": null
      }
    ],
    "萨菲罗斯": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "无念无想",
        "ap": 20,
        "brk": null,
        "desc": "“战斗”及特技的伤害提升50%",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "生命值",
        "n": 30
      },
      {
        "mr": 3,
        "mrp": 125,
        "t": "ability",
        "name": "暴击提升20%",
        "ap": 40,
        "brk": null,
        "desc": "暴击率提升20%",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 275,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 595,
        "t": "ability",
        "name": "奥义必杀",
        "ap": 30,
        "brk": null,
        "desc": "极限技与共鸣必定暴击",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 1035,
        "t": "stat",
        "stat": "力量",
        "n": 15
      },
      {
        "mr": 7,
        "mrp": 1785,
        "t": "ability",
        "name": "闪影双返镜",
        "ap": 40,
        "brk": null,
        "desc": "选择一项物理攻击和一项魔法攻击。在回合中降低受到的伤害，受到攻击时以两种招式进行反击。",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2785,
        "t": "stat",
        "stat": "魔力",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 4785,
        "t": "ability",
        "name": "暗吸收",
        "ap": 50,
        "brk": null,
        "desc": "吸收受到的暗属性伤害并恢复生命值",
        "trunc": null
      }
    ],
    "香托托": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "击倒时恢复法力值",
        "ap": 20,
        "brk": null,
        "desc": "击倒敌人时，恢复法力值上限的3%",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "魔力",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "暗之仪式",
        "ap": 20,
        "brk": null,
        "desc": "自身的生命值越少，魔法攻击的伤害就越高",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "移动恢复法力值",
        "ap": 20,
        "brk": null,
        "desc": "每移动一定距离就恢复法力值",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 575,
        "t": "stat",
        "stat": "法力值",
        "n": 20
      },
      {
        "mr": 7,
        "mrp": 1325,
        "t": "ability",
        "name": "全体化高手",
        "ap": 40,
        "brk": null,
        "desc": "将魔法全体化时，消耗的法力值会变为2倍，但效果量不会降低（仅限战斗中）",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2575,
        "t": "stat",
        "stat": "魔力",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 5075,
        "t": "ability",
        "name": "连续咏唱",
        "ap": 50,
        "brk": null,
        "desc": "1次行动中 可连续使用2次黑魔法、白魔法",
        "trunc": null
      }
    ],
    "斯考尔": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "越战越勇",
        "ap": 20,
        "brk": null,
        "desc": "战斗时使用“战斗”或特技的次数越多，伤害与破防伤害就越高 提升上限为1.5倍",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "精神",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "直击要害",
        "ap": 15,
        "brk": null,
        "desc": "5回合内，自身所有攻击必定为暴击或失误",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "触发",
        "ap": 20,
        "brk": null,
        "desc": "“战斗”与特技的伤害与破防伤害提升30%",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "法力值",
        "n": 20
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "战斗时恢复法力值",
        "ap": 25,
        "brk": null,
        "desc": "以“战斗”造成伤害时，恢复2%的法力值",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "力量",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 4945,
        "t": "ability",
        "name": "W行动",
        "ap": 50,
        "brk": null,
        "desc": "1次行动中可连续使用2次非黑魔法、白魔法的攻击技能",
        "trunc": null
      }
    ],
    "蒂娜": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "黑之法",
        "ap": 20,
        "brk": null,
        "desc": "用魔法攻击状态异常、弱化效果中的敌人后，伤害提升30%",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "魔力",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "魔力增幅",
        "ap": 15,
        "brk": null,
        "desc": "魔法攻击消耗的法力值提升至1.5倍，伤害变成2倍",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 435,
        "t": "ability",
        "name": "极限技槽双倍蓄力",
        "ap": 35,
        "brk": null,
        "desc": "极限技槽增加量变成2倍",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 795,
        "t": "stat",
        "stat": "法力值",
        "n": 20
      },
      {
        "mr": 7,
        "mrp": 1545,
        "t": "ability",
        "name": "聚焦之理",
        "ap": 20,
        "brk": null,
        "desc": "只有1名敌人时，使用全体攻击技能的伤害提升100%",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2595,
        "t": "stat",
        "stat": "魔力",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 5095,
        "t": "ability",
        "name": "突破极限",
        "ap": 30,
        "brk": null,
        "desc": "伤害上限提升至99999",
        "trunc": null
      }
    ],
    "提达": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "凝气",
        "ap": 10,
        "brk": 25,
        "desc": "降低自身速度，提升下次行动的攻击伤害",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "速度",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "先攻",
        "ap": 20,
        "brk": null,
        "desc": "战斗开始时，率先行动",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "平衡崩坏",
        "ap": 15,
        "brk": null,
        "desc": "所选物理攻击的消耗法力值变为1.5倍，破防伤害变为2倍",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "力量",
        "n": 10
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "状态极好",
        "ap": 20,
        "brk": null,
        "desc": "自身的强化效果越多，物理攻击伤害就越高",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "速度",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 5195,
        "t": "ability",
        "name": "水吸收",
        "ap": 50,
        "brk": null,
        "desc": "吸收受到的水属性伤害并恢复生命值",
        "trunc": null
      }
    ],
    "特伦": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "破防恢复法力值",
        "ap": 20,
        "brk": null,
        "desc": "令敌人破防时，恢复5%的法力值",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "速度",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "破防时增加极限技槽",
        "ap": 20,
        "brk": null,
        "desc": "令敌人破防时，极限技槽增加10%",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "累积魔力",
        "ap": 10,
        "brk": null,
        "desc": "提升下个行动的魔法攻击破防伤害",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "法力值",
        "n": 20
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "破防提升20%",
        "ap": 40,
        "brk": null,
        "desc": "破防伤害提升20%",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "魔力",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 4695,
        "t": "ability",
        "name": "法力值消耗减半",
        "ap": 50,
        "brk": null,
        "desc": "消耗的法力值减半",
        "trunc": null
      }
    ],
    "梵": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "金币猎手",
        "ap": 10,
        "brk": 25,
        "desc": "会偷盗金币",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "精神",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "破防时金币猎手",
        "ap": 25,
        "brk": null,
        "desc": "令敌人破防时，发动金币猎手效果",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "扔钱",
        "ap": 15,
        "brk": 25,
        "desc": "投掷持有的金币，对全体敌人进行物理攻击",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "体力",
        "n": 10
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "静观时战斗",
        "ap": 35,
        "brk": null,
        "desc": "如果自身的行动没有造成伤害，则会使用“战斗”",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "生命值",
        "n": 90
      },
      {
        "mr": 9,
        "mrp": 4195,
        "t": "ability",
        "name": "金币2倍",
        "ap": 30,
        "brk": null,
        "desc": "战斗后获得的金币变成2倍",
        "trunc": null
      }
    ],
    "维多利亚": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "魔力还原",
        "ap": 25,
        "brk": null,
        "desc": "将受到伤害的2%用以恢复法力值",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "法力值",
        "n": 10
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "玛娜超载",
        "ap": 20,
        "brk": null,
        "desc": "法力值75%以上时，魔法攻击的伤害提升35%",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "魔法吸收",
        "ap": 15,
        "brk": null,
        "desc": "将已发动的黑魔法、白魔法无效化，仅限1次，并吸收法力值 无法吸收陨石、熔毁",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "精神",
        "n": 10
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "MRP1.5倍",
        "ap": 30,
        "brk": null,
        "desc": "获得的MRP变成1.5倍",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "魔力",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 4945,
        "t": "ability",
        "name": "提升掉落率",
        "ap": 35,
        "brk": null,
        "desc": "道具掉落率提升25%",
        "trunc": null
      }
    ],
    "光之战士": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "破防时恢复生命值",
        "ap": 20,
        "brk": null,
        "desc": "令敌人破防时，恢复10%的生命值",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "体力",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "袒护全体",
        "ap": 25,
        "brk": 25,
        "desc": "代替我方全体承受攻击",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "反击物理攻击",
        "ap": 20,
        "brk": null,
        "desc": "受到物理攻击时，以“战斗”反击",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "力量",
        "n": 10
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "英雄的资质",
        "ap": 15,
        "brk": null,
        "desc": "该回合受到攻击的次数越多，物理攻击的伤害提升越多",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "生命值",
        "n": 90
      },
      {
        "mr": 9,
        "mrp": 4195,
        "t": "ability",
        "name": "咬紧牙关",
        "ap": 40,
        "brk": null,
        "desc": "即使受到超出生命值的伤害， 也有1次机会能保留1生命值",
        "trunc": null
      }
    ],
    "维鲁赫鲁姆": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "用兵之术",
        "ap": 20,
        "brk": null,
        "desc": "自身强化效果的持续时间延长1回合",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "体力",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "气卦",
        "ap": 15,
        "brk": 50,
        "desc": "少量恢复自身生命值，并治疗状态异常",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "守护",
        "ap": 15,
        "brk": null,
        "desc": "直到下次行动前，所受伤害降低75% 发动期间不会增加极限技槽",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "生命值",
        "n": 60
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "用必杀反击",
        "ap": 25,
        "brk": null,
        "desc": "受到物理攻击时会发动反击，且不是暴击就是反击落空",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "体力",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 4195,
        "t": "ability",
        "name": "虎视眈眈",
        "ap": 40,
        "brk": null,
        "desc": "受到物理伤害时，有50%的几率对攻击者施加弱化效果",
        "trunc": null
      }
    ],
    "雅·修特拉": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "技能满溢",
        "ap": 20,
        "brk": null,
        "desc": "在最近5回合使用的招式种类越多，伤害与破防伤害越高 提升上限为1.5倍",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "魔力",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "魔力破防",
        "ap": 25,
        "brk": null,
        "desc": "魔法攻击消耗的法力值提升至1.5倍，破防伤害提升30%",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "魔法攻击提升10%",
        "ap": 20,
        "brk": null,
        "desc": "魔法攻击的伤害提升10%",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "体力",
        "n": 5
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "全面破防恢复",
        "ap": 15,
        "brk": null,
        "desc": "自身攻击使敌人被全面破防时，全体队员恢复10%生命值",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "法力值",
        "n": 30
      },
      {
        "mr": 9,
        "mrp": 4195,
        "t": "ability",
        "name": "魔法乱击",
        "ap": 40,
        "brk": 6,
        "desc": "对随机对象 施放4次黑魔法、白魔法 每次造成的效果量降低50%",
        "trunc": null
      }
    ],
    "吉坦": [
      {
        "mr": 1,
        "mrp": 10,
        "t": "ability",
        "name": "偷窃",
        "ap": 15,
        "brk": 25,
        "desc": "偷盗道具",
        "trunc": null
      },
      {
        "mr": 2,
        "mrp": 35,
        "t": "stat",
        "stat": "体力",
        "n": 5
      },
      {
        "mr": 3,
        "mrp": 95,
        "t": "ability",
        "name": "祸不单行",
        "ap": 20,
        "brk": null,
        "desc": "攻击状态异常、弱化效果中的敌人时，破防伤害提升30%",
        "trunc": null
      },
      {
        "mr": 4,
        "mrp": 195,
        "t": "ap"
      },
      {
        "mr": 5,
        "mrp": 395,
        "t": "ability",
        "name": "抢夺",
        "ap": 20,
        "brk": 25,
        "desc": "攻击并偷盗道具的特技",
        "trunc": null
      },
      {
        "mr": 6,
        "mrp": 695,
        "t": "stat",
        "stat": "生命值",
        "n": 60
      },
      {
        "mr": 7,
        "mrp": 1195,
        "t": "ability",
        "name": "雪上加霜",
        "ap": 25,
        "brk": null,
        "desc": "攻击目标身上的状态异常及弱化效果数量越高，造成的伤害越高 提升上限为1.6倍",
        "trunc": null
      },
      {
        "mr": 8,
        "mrp": 2195,
        "t": "stat",
        "stat": "速度",
        "n": 15
      },
      {
        "mr": 9,
        "mrp": 4195,
        "t": "ability",
        "name": "小厄灾",
        "ap": 30,
        "brk": null,
        "desc": "施加中毒、睡眠、失明、沉默、混乱中的任意1种效果",
        "trunc": null
      }
    ]
  }
};
})();
