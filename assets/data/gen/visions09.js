/* ---------------------------------------------------------------------
   自动生成，请勿手改 —— node tools/build-data.js
   来源：research/09-幻兵图鉴与推荐.md §二（总表）、§六（觉醒）、§七（大师能力 AP）（整理日期 2026-12-20）
   每具：name / origin 原作 / role / attrs 初始属性 / resonance{name,desc} / acquire{kind,raw,detail,quest} / awake[觉醒1,2,3 能力数组] / masterAp
   手写补充（slug、英文 / 日文名、头像记号）在 assets/data/visions.js，站点运行时按 name 合并
   --------------------------------------------------------------------- */
(function () {
  'use strict';
window.FFRS_DATA = window.FFRS_DATA || {};
window.FFRS_DATA.visions09 = [
  {
    "name": "特伦",
    "origin": "FFBE",
    "role": "破坏者",
    "attrs": ["fire", "ice", "thunder"],
    "attrsText": "火 冰 雷",
    "resonance": {
      "name": "冰之乱舞",
      "desc": "对随机对象 5 次冰属性魔法"
    },
    "acquire": {
      "kind": "story",
      "raw": "剧情",
      "detail": "第 1 章米特拉镇",
      "quest": null
    },
    "awake": [
      ["烈炎", "冰冻", "震雷", "施毒", "胜利后调息"],
      ["爆炎", "冰封", "暴雷", "驱魔", "破防时弱心", "速度提升 10%"],
      ["毒化", "混乱", "真·破坏者"]
    ],
    "masterAp": 110
  },
  {
    "name": "莉亚",
    "origin": "FFBE",
    "role": "治疗者",
    "attrs": ["light"],
    "attrsText": "光",
    "resonance": {
      "name": "疗愈之风",
      "desc": "恢复全体 HP 并赋予渐愈，恢复可超过上限"
    },
    "acquire": {
      "kind": "story",
      "raw": "剧情",
      "detail": "第 1 章米特拉镇",
      "quest": null
    },
    "awake": [
      ["救疗", "超魔盾", "复原", "中放逐", "魔法防御提升 20%", "中毒无效"],
      ["愈疗", "复活", "强放逐", "半血时护盾", "半血时急速"],
      ["重生", "反射", "预防药"]
    ],
    "masterAp": 105
  },
  {
    "name": "光之战士",
    "origin": "FF",
    "role": "防御者",
    "attrs": ["thunder", "earth"],
    "attrsText": "雷 土",
    "resonance": {
      "name": "水晶勇者",
      "desc": "全体物理；3 回合内提升自身防御与精神并赋予渐愈"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "格兰珀特（第 1 章）",
      "quest": null
    },
    "awake": [
      ["救疗", "超护盾", "坚石剑", "震雷剑", "半血时魔盾", "破防时弱守"],
      ["神圣浪潮", "渐愈", "垒石剑", "暴雷剑", "暗耐性", "光之盾"],
      ["葬送先锋·改", "愈疗", "暗无效"]
    ],
    "masterAp": 95,
    "attrNote": "光：属性分布表列在光里，但总表没有写这一属，待核"
  },
  {
    "name": "蒂娜",
    "origin": "FFVI",
    "role": "攻击者",
    "attrs": ["fire", "ice", "water"],
    "attrsText": "火 冰 水",
    "resonance": {
      "name": "白莲·真空斩",
      "desc": "全体无属性魔法"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "克罗伯斯（第 1 章）",
      "quest": null
    },
    "awake": [
      ["烈炎", "冰冻", "激水", "吸血", "魔法防御提升 20%", "反击魔法攻击"],
      ["爆炎", "冰封", "狂水", "熔毁", "随时信念"],
      ["究极", "缎带", "魔导力解放"]
    ],
    "masterAp": 95
  },
  {
    "name": "克劳德",
    "origin": "FFVII",
    "role": "破坏者",
    "attrs": ["thunder", "water"],
    "attrsText": "雷 水",
    "resonance": {
      "name": "凌空破",
      "desc": "单体雷属性物理，容易暴击"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "格兰珀特（第 1 章）",
      "quest": null
    },
    "awake": [
      ["英勇斩击", "震雷破防", "激水破防", "勇气", "破防提升 20%", "雷耐性"],
      ["凶斩", "暴雷破防", "狂水破防", "急速", "物理攻击提升 20%", "一刀两断"],
      ["究极奥义", "雷无效"]
    ],
    "masterAp": 105
  },
  {
    "name": "克莱夫",
    "origin": "FFXVI",
    "role": "破坏者",
    "attrs": ["fire", "wind"],
    "attrsText": "火 风",
    "resonance": {
      "name": "真·伊弗利特降世",
      "desc": "召唤兽技能：单体火属性物理"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "格兰谢尔特（第 1 章，需飞空艇）",
      "quest": null
    },
    "awake": [
      ["升腾火焰", "烈炎破防", "烈风破防", "生命值提升 20%", "火耐性"],
      ["热浪", "爆炎破防", "暴风破防", "破防时渐愈", "极限破防（Ver. 克莱夫）"],
      ["火无效", "即刻渐愈"]
    ],
    "masterAp": 95
  },
  {
    "name": "诺克提斯",
    "origin": "FFXV",
    "role": "攻击者",
    "attrs": ["ice", "thunder"],
    "attrsText": "冰 雷",
    "resonance": {
      "name": "真·幻影剑",
      "desc": "全体物理"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "迪尔纳特（第 2 章）",
      "quest": null
    },
    "awake": [
      ["位移破击", "震雷", "冰冻", "顺手沉默", "即刻勇气", "速度提升 10%"],
      ["位移突袭", "暴雷", "冰封", "提升位移率", "暴击提升 10%"],
      ["阶段回响", "位移暴击", "破防提升 20%"]
    ],
    "masterAp": 100
  },
  {
    "name": "洋葱剑士",
    "origin": "FFIII",
    "role": "攻击者",
    "attrs": ["fire", "wind", "earth"],
    "attrsText": "火 风 土",
    "resonance": {
      "name": "转职攻击",
      "desc": "全体无属性魔法；战斗结束前「流剑之舞」威力 +20%"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "迪尔纳特（第 2 章）",
      "quest": null
    },
    "awake": [
      ["烈炎", "烈风", "坚石", "缓慢无效", "法力值提升 20%"],
      ["流剑之舞", "爆炎", "暴风", "垒石", "速度提升 10%", "乱投"],
      ["双重职业", "火光", "职业转换"]
    ],
    "masterAp": 100
  },
  {
    "name": "吉坦",
    "origin": "FFIX",
    "role": "阻碍者",
    "attrs": ["water", "wind"],
    "attrsText": "水 风",
    "resonance": {
      "name": "巅峰之刃",
      "desc": "单体风属性魔法"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "迪尔纳特（第 2 章）",
      "quest": null
    },
    "awake": [
      ["爆裂回旋", "盗取体力", "顺手中毒", "辨别", "暴击提升 5%", "速度提升 10%"],
      ["能量解放·改", "盗取魔力", "顺手失明", "中毒无效"],
      ["爆裂回旋·改", "顺手混乱", "珍宝猎人"]
    ],
    "masterAp": 90,
    "attrNote": "风：总表写了风，但属性分布表的风名单没有它，待核"
  },
  {
    "name": "弗利奥尼尔",
    "origin": "FFII",
    "role": "破坏者",
    "attrs": ["thunder", "wind", "light"],
    "attrsText": "雷 风 光",
    "resonance": {
      "name": "武器大师",
      "desc": "单体光属性物理，极限技槽 +20%"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "奥尔德里昂（第 3 章）",
      "quest": null
    },
    "awake": [
      ["烈风匕首", "震雷匕首", "盲目匕首", "破防时勇气", "即死无效"],
      ["苦难之刃", "暴风匕首", "暴雷匕首", "吸血匕首", "顺手失明"],
      ["光明之刃·改", "渐愈", "随时渐愈"]
    ],
    "masterAp": 120
  },
  {
    "name": "斯考尔",
    "origin": "FFVIII",
    "role": "攻击者",
    "attrs": ["fire", "water"],
    "attrsText": "火 水",
    "resonance": {
      "name": "燃烧领域",
      "desc": "全体火属性物理"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "奥尔德里昂（第 3 章）",
      "quest": null
    },
    "awake": [
      ["强行分离", "烈炎", "激水", "弱守", "魔法攻击提升 30%", "失明无效"],
      ["命运之轮", "爆炎", "狂水", "反射", "生命值提升 20%"],
      ["逆境潜力", "孤高的狮子"]
    ],
    "masterAp": 105
  },
  {
    "name": "提达",
    "origin": "FFX",
    "role": "破坏者",
    "attrs": ["water", "wind"],
    "attrsText": "水 风",
    "resonance": {
      "name": "水斗球王牌",
      "desc": "单体水属性物理，最后一击改为全体攻击"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "奥尔德里昂（第 3 章）",
      "quest": null
    },
    "awake": [
      ["蓄力&突击·水Ⅱ", "蓄力&突击·风Ⅱ", "勇气", "速度提升 10%", "水耐性"],
      ["能量雨", "螺旋斩·改", "蓄力&突击·水Ⅲ", "蓄力&突击·风Ⅲ", "急速", "即刻急速"],
      ["强急速", "水无效", "快戏法"]
    ],
    "masterAp": 90
  },
  {
    "name": "塞西尔",
    "origin": "FFIV",
    "role": "防御者",
    "attrs": ["light", "dark"],
    "attrsText": "光 暗",
    "resonance": {
      "name": "双面骑士",
      "desc": "全体光属性物理；赋予全体队员挡一次伤害 50% 的屏障"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "佐尔达多（第 4 章）",
      "quest": null
    },
    "awake": [
      ["救疗", "超护盾", "中放逐剑", "昏暗剑", "物理防御提升 20%", "魔法恢复提升 20%"],
      ["月光使者", "暗影使者", "反射", "强放逐剑", "幽暗剑", "生命值提升 20%"],
      ["超魔盾", "魔法防御提升 20%", "圣骑士的心得"]
    ],
    "masterAp": 95
  },
  {
    "name": "香托托",
    "origin": "FFXI",
    "role": "攻击者",
    "attrs": ["thunder", "water", "dark"],
    "attrsText": "雷 水 暗",
    "resonance": {
      "name": "巨大香托托Ⅱ",
      "desc": "单体暗属性魔法，自身极限技槽 +20%"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "佐尔达多（第 4 章）",
      "quest": null
    },
    "awake": [
      ["梦魇之镰", "震雷", "激水", "弱心", "魔法防御提升 20%", "沉默无效"],
      ["救赎之镰", "暴雷", "狂水", "即死", "法力值提升 20%"],
      ["火光", "陨石", "爆发"]
    ],
    "masterAp": 120,
    "attrNote": "暗：总表写了暗，但属性分布表的暗名单没有它，待核"
  },
  {
    "name": "雅·修特拉",
    "origin": "FFXIV",
    "role": "破坏者",
    "attrs": ["ice", "wind"],
    "attrsText": "冰 风",
    "resonance": {
      "name": "以太风华",
      "desc": "全体风属性魔法并解除强化效果"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "佐尔达多（第 4 章）",
      "quest": null
    },
    "awake": [
      ["血盟冰冻", "血盟烈风", "血盟救疗", "魔罩", "超护盾", "魔法防御提升 20%", "沉默无效"],
      ["血盟冰封", "血盟暴风", "血盟愈疗", "即刻护盾", "即刻魔盾"],
      ["血盟秽浊", "超魔盾", "拂晓魔女"]
    ],
    "masterAp": 95
  },
  {
    "name": "巴兹",
    "origin": "FFV",
    "role": "破坏者",
    "attrs": ["thunder", "wind", "earth"],
    "attrsText": "雷 风 土",
    "resonance": {
      "name": "魔法剑二刀流乱击",
      "desc": "单体物理"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "密西迪亚（第 5 章）",
      "quest": null
    },
    "awake": [
      ["破碎之刃", "震雷剑", "烈风剑", "坚石剑", "速度提升 10%", "风耐性"],
      ["辟风之剑", "暴雷剑", "暴风剑", "垒石剑", "魔法剑士"],
      ["火光剑", "魔法剑之奥义"]
    ],
    "masterAp": 95
  },
  {
    "name": "雷光",
    "origin": "FFXIII",
    "role": "破坏者",
    "attrs": ["ice", "thunder"],
    "attrsText": "冰 雷",
    "resonance": {
      "name": "斩铁剑",
      "desc": "全体雷属性物理，40% 几率即死"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "密西迪亚（第 5 章）",
      "quest": null
    },
    "awake": [
      ["雷光斩", "冰霜猛攻Ⅱ", "电火猛攻Ⅱ", "吸血", "雷耐性", "速度提升 10%"],
      ["天鸣万雷", "冰霜猛攻Ⅲ", "电火猛攻Ⅲ", "吸魔", "破防提升 20%"],
      ["强复原", "雷无效", "奥丁的加护"]
    ],
    "masterAp": 95
  },
  {
    "name": "梵",
    "origin": "FFXII",
    "role": "破坏者",
    "attrs": ["fire", "earth"],
    "attrsText": "火 土",
    "resonance": {
      "name": "真·深红熔体",
      "desc": "全体火属性物理，必定从受伤对象盗取成功"
    },
    "acquire": {
      "kind": "sanctum",
      "raw": "光之祠堂",
      "detail": "密西迪亚（第 5 章）",
      "quest": null
    },
    "awake": [
      ["深红螺旋", "烈炎粉碎", "坚石粉碎", "催眠粉碎", "速度提升 20%", "狂暴无效"],
      ["极度危险", "爆炎粉碎", "垒石粉碎", "狂暴", "破防时急速"],
      ["顺手讨债", "自由之翼"]
    ],
    "masterAp": 90
  },
  {
    "name": "艾琳",
    "origin": "FFBE",
    "role": "破坏者",
    "attrs": ["ice", "earth"],
    "attrsText": "冰 土",
    "resonance": {
      "name": "毁灭冲击",
      "desc": "单体土属性物理"
    },
    "acquire": {
      "kind": "side",
      "raw": "支线「炼意者」",
      "detail": "第 5 章迪尔马基亚",
      "quest": "炼意者"
    },
    "awake": [
      ["打桩机", "冰冻破防", "坚石破防", "超护盾", "破防时护盾", "失明无效"],
      ["地幔驱动", "冰封破防", "垒石破防", "超魔盾", "物理防御提升 20%"],
      ["反射", "即刻护盾", "螺丝起子"]
    ],
    "masterAp": 95
  },
  {
    "name": "艾美利亚",
    "origin": "FFBE",
    "role": "阻碍者",
    "attrs": ["fire", "earth"],
    "attrsText": "火 土",
    "resonance": {
      "name": "战斗结束",
      "desc": "单体火属性魔法"
    },
    "acquire": {
      "kind": "side",
      "raw": "支线「觉悟的结局」",
      "detail": "第 5 章帝都佐尔达多",
      "quest": "觉悟的结局"
    },
    "awake": [
      ["速射", "烈炎", "坚石", "弱心", "胜利后休息", "速度提升 20%"],
      ["无序乱射", "爆炎", "垒石", "缓慢", "即刻弱守", "即刻弱心"],
      ["强缓慢", "好战"]
    ],
    "masterAp": 100
  },
  {
    "name": "卡米尔",
    "origin": "FFBE",
    "role": "攻击者",
    "attrs": ["water", "earth"],
    "attrsText": "水 土",
    "resonance": {
      "name": "水地灵剑·葬",
      "desc": "单体水属性物理"
    },
    "acquire": {
      "kind": "side",
      "raw": "支线「魔列车的呼唤声」",
      "detail": "第 5 章帝都居住区",
      "quest": "魔列车的呼唤声"
    },
    "awake": [
      ["水迅击流斩", "激水剑", "坚石剑", "急速", "土耐性", "物理攻击提升 10%"],
      ["水灵一体之刃", "狂水剑", "垒石剑", "顺手缓慢", "随时急速"],
      ["水地之剑", "水地之舞"]
    ],
    "masterAp": 110
  },
  {
    "name": "维多利亚",
    "origin": "FFBE",
    "role": "攻击者",
    "attrs": ["ice", "wind", "dark"],
    "attrsText": "冰 风 暗",
    "resonance": {
      "name": "傲慢",
      "desc": "全体暗属性魔法，施加中毒、失明"
    },
    "acquire": {
      "kind": "side",
      "raw": "支线「增殖！维多利亚的恐怖」",
      "detail": "第 5 章密西迪亚",
      "quest": "增殖！维多利亚的恐怖"
    },
    "awake": [
      ["冰冻", "烈风", "昏暗", "毒化", "法力值提升 20%", "混乱无效"],
      ["溢出", "冰封", "暴风", "幽暗", "重力", "即死", "维多利亚的魔法药"],
      ["强重力", "陨石"]
    ],
    "masterAp": 100
  },
  {
    "name": "维鲁赫鲁姆",
    "origin": "FFBE",
    "role": "防御者",
    "attrs": ["water", "earth"],
    "attrsText": "水 土",
    "resonance": {
      "name": "伟大圣壁",
      "desc": "赋予全体队员挡一次伤害 70% 的屏障"
    },
    "acquire": {
      "kind": "side",
      "raw": "支线「被称为叛徒的将军」",
      "detail": "第 5 章佐尔达多城前广场",
      "quest": "被称为叛徒的将军"
    },
    "awake": [
      ["D·溃刃", "坚石破防", "激水破防", "勇气", "即刻护盾", "暴击提升 5%"],
      ["完全防御态势", "垒石破防", "狂水破防", "超护盾", "睡眠无效", "生命值提升 30%"],
      ["不动之盾", "堡垒"]
    ],
    "masterAp": 90
  },
  {
    "name": "彩花",
    "origin": "FFBE",
    "role": "治疗者",
    "attrs": [],
    "attrsText": "无",
    "resonance": {
      "name": "天使轻羽",
      "desc": "恢复全体 HP，治疗除无法战斗外的所有状态异常，解除弱化效果"
    },
    "acquire": {
      "kind": "side",
      "raw": "支线「宝贝徒弟」",
      "detail": "第 7 章紫安镇",
      "quest": "宝贝徒弟"
    },
    "awake": [
      ["净化", "救疗", "复活", "魔盾", "沉默无效", "速度提升 10%"],
      ["强渐愈", "愈疗", "渐愈", "大复活", "即死无效", "法力值提升 20%"],
      ["强复原", "重生", "天之福音"]
    ],
    "masterAp": 95
  },
  {
    "name": "夏洛特",
    "origin": "FFBE",
    "role": "防御者",
    "attrs": ["ice", "water"],
    "attrsText": "冰 水",
    "resonance": {
      "name": "不破要塞",
      "desc": "恢复全体 HP，提升物理防御与魔法防御"
    },
    "acquire": {
      "kind": "side",
      "raw": "支线「弱者之盾」",
      "detail": "第 7 章格兰珀特",
      "quest": "弱者之盾"
    },
    "awake": [
      ["力量溃击", "冰冻破防", "激水破防", "超魔盾", "单挑", "冰耐性"],
      ["皇家臂环", "冰封破防", "狂水破防", "反射", "速度提升 10%", "随时魔盾"],
      ["格兰谢尔特之盾", "冰无效"]
    ],
    "masterAp": 105
  },
  {
    "name": "萨菲罗斯",
    "origin": "FFVII",
    "role": "攻击者",
    "attrs": ["dark"],
    "attrsText": "暗",
    "resonance": {
      "name": "真·八刀一闪",
      "desc": "全体无属性物理"
    },
    "acquire": {
      "kind": "battle",
      "raw": "战斗",
      "detail": "漩涡洞窟 Lv45（第 5 章起）",
      "quest": null
    },
    "awake": [
      ["昏暗破防", "爆炎", "冰封", "暴雷", "魔法攻击提升 30%", "始终勇气"],
      ["灭刃", "幽暗破防", "愈疗", "暴击提升 20%", "传奇战士"],
      ["陨石", "单翼天使"]
    ],
    "masterAp": 130
  }
];
})();
