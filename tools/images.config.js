/* =====================================================================
   tools/images.config.js —— 官方素材 → 图位 的对应表（手写）
   ---------------------------------------------------------------------
   图位 key 的约定见 docs/image-slots.md 或 assets/data/site.js 的 slotSpecs。
   优先级：images/own/（自己截的图）> tools/images.external.json（攻略站截图）> 这里的 official。
   两类图会自动进站点，不需要写在这里：
     1. images/own/<key>.jpg|png|webp   主人自己截的图，文件名就是图位 key
     2. images/official/<key>.jpg|…     官方图文件名恰好等于 key 的情况
   这里只登记「文件名不是图位 key」的官方素材怎么用：
     from    images/official 下的相对路径
     source  来源页（下面 sources 里的键）
     alt     替代文字（页面上手写的图位自带 alt 时以页面为准）
     crop    [x, y, 宽, 高] 原图里的裁切区域（像素），用来从一张图里截出头像 / 半身像
     fit     cover（默认，铺满并居中裁切）或 contain（完整放进图位，透明底保留）
   同一张官方图可以用在多个图位（例如章节缩略图轮换使用）。
   ===================================================================== */
'use strict';

module.exports = {
  /* 官方图的版权标注与来源页（资料库页会把 sources 列出来） */
  credit: '© SQUARE ENIX',
  sources: {
    'Steam 商店页': 'https://store.steampowered.com/app/3259780/FINAL_FANTASY_RESONANCE/',
    'SE 日本官网': 'https://www.jp.square-enix.com/FFRS/',
    'SE 日本官网 角色页': 'https://www.jp.square-enix.com/FFRS/character/',
    'game8.jp（日文界面）': 'https://game8.jp/ffrs',
    'Fextralife（英文界面）': 'https://finalfantasyresonance.wiki.fextralife.com/Walkthrough',
    'PS Store HK（官方截图）': 'https://www.playstation.com/zh-hans-hk/games/final-fantasy-resonance/',
    '游民星空（英文界面）': 'https://www.gamersky.com/handbook/202610/2234220.shtml',
    'Game8（英文界面）': 'https://game8.co/games/Final-Fantasy-Resonance'
  },

  /* 外部攻略站截图（第十轮）：原图在 images/external/<目录>/，映射由 tools/fetch-images.js 生成到
     tools/images.external.json。攻略站截图随站点公开上线（2026-12-28 主人决定）：署名 + 侵删，口径见 research/00 §一；ffresonance.wiki 图片禁用。
     每个站点：source 资料来源库分组名（要在上面 sources 里有来源页）、credit 页面角标与图注前缀、
     license 许可 / 使用范围（写进 docs/image-credits.md）。 */
  externalSites: {
    'se-char': { source: 'SE 日本官网 角色页', credit: '© SQUARE ENIX', license: 'Square Enix 官方公开素材（角色页立绘）；版权归原作者所有 © SQUARE ENIX',
      url: 'https://www.jp.square-enix.com/FFRS/character/', label: 'SE 日本官网 角色页' },
    'fextralife': { source: 'Fextralife（英文界面）', credit: '截图：Fextralife（英文界面）', license: 'Fextralife 攻略站截图；公开站含各攻略站截图，版权归原作者所有，如有侵权请联系删除',
      url: 'https://finalfantasyresonance.wiki.fextralife.com/Walkthrough', label: 'Fextralife Walkthrough' },
    'game8': { source: 'game8.jp（日文界面）', credit: '截图：game8.jp（日文界面）', license: 'game8.jp 攻略站截图；公开站含各攻略站截图，版权归原作者所有，如有侵权请联系删除',
      url: 'https://game8.jp/ffrs', label: 'game8.jp 攻略站' },
    'ps': { source: 'PS Store HK（官方截图）', credit: '© SQUARE ENIX', license: 'Square Enix 官方公开素材（PS Store 官方截图，3840×2160）；版权归原作者所有 © SQUARE ENIX',
      url: 'https://www.playstation.com/zh-hans-hk/games/final-fantasy-resonance/', label: 'PS Store HK 官方截图' },
    'gamersky': { source: '游民星空（英文界面）', credit: '截图：游民星空（英文界面）', license: '游民星空攻略站截图（《最终幻想共鸣》全流程图文攻略，英文界面）；公开站含各攻略站截图，版权归原作者所有，如有侵权请联系删除',
      url: 'https://www.gamersky.com/handbook/202610/2234220.shtml', label: '游民星空全流程图文攻略' },
    'game8co': { source: 'Game8（英文界面）', credit: '截图：Game8（英文界面）', license: 'Game8（game8.co）攻略站截图（英文界面）；公开站含各攻略站截图，版权归原作者所有，如有侵权请联系删除',
      url: 'https://game8.co/games/Final-Fantasy-Resonance', label: 'Game8 英文站' }
  },
  external: require('./images.external.json').entries,

  official: {
    /* ---- 首页 ---- */
    'home-hero': { from: 'steam/steam-01.jpg', source: 'Steam 商店页', alt: '原野战斗演出：火属性攻击命中敌方' },
    'home-overview': { from: 'steam/steam-11.jpg', source: 'Steam 商店页', alt: '世界地图：红色飞空艇飞越群岛' },
    'home-logo': { from: 'se/top_kv_logo.webp', source: 'SE 日本官网', alt: 'FINAL FANTASY RESONANCE 游戏标志', fit: 'contain' },

    /* ---- 八章缩略图：官方图不是按章节给的，这里按画面轮换；图注只描述画面，不说它属于哪一章 ---- */
    'chapter-1': { from: 'steam/steam-05.jpg', source: 'Steam 商店页', alt: '原野小路上的对话：雷因「对啊，我们要出发去冒险了。」' },
    'chapter-2': { from: 'steam/steam-11.jpg', source: 'Steam 商店页', alt: '世界地图：红色飞空艇飞越群岛' },
    'chapter-3': { from: 'steam/steam-03.jpg', source: 'Steam 商店页', alt: '海边洞窟的战斗画面，右侧是指令菜单' },
    'chapter-4': { from: 'steam/steam-04.jpg', source: 'Steam 商店页', alt: '过场：铠甲军团立于王座大厅阶梯' },
    'chapter-5': { from: 'steam/steam-10.jpg', source: 'Steam 商店页', alt: '过场：带翼强敌登场的像素化剪影' },
    'chapter-6': { from: 'steam/steam-07.jpg', source: 'Steam 商店页', alt: '城镇探索：石板广场、莫古力、蓝色水晶传送点与宝箱' },
    'chapter-7': { from: 'steam/steam-09.jpg', source: 'Steam 商店页', alt: '过场：大厅里的吉尔伽美什「驾到！」，队伍与幻兵列阵' },
    'chapter-8': { from: 'steam/steam-02.jpg', source: 'Steam 商店页', alt: '战斗画面：中央弹出「全面破防」横幅' },

    /* ---- 战斗系统页 ---- */
    'battle-fullbreak': { from: 'steam/steam-02.jpg', source: 'Steam 商店页', alt: '战斗画面：中央弹出「全面破防」横幅，上方是行动顺序条，敌人血条下方标着 BREAK' },
    'battle-command': { from: 'steam/steam-03.jpg', source: 'Steam 商店页', alt: '海边洞窟的战斗画面，右侧是指令菜单：战斗、招式、提达的招式、防御、道具、逃走' },
    'battle-equip': { from: 'steam/steam-06.jpg', source: 'Steam 商店页', alt: '菜单「装备 & 能力」：菲娜 Lv.40，ROLE 治疗者，状态、装备、幻兵、能力列表与可装备列表' },

    /* ---- 装备与能力页 ---- */
    'equipment-menu': { from: 'steam/steam-06.jpg', source: 'Steam 商店页', alt: '菜单「装备 & 能力」：菲娜 Lv.40，ROLE 治疗者，状态、装备、幻兵、能力列表与可装备列表' },

    /* ---- 幻兵图鉴：克劳德的过场特写，以及从头像位用的正方形裁切 ---- */
    'visions-cloud-scene': { from: 'steam/steam-08.jpg', source: 'Steam 商店页', alt: '过场：克劳德的特写，身前是带电流的护手' },
    'vision-cloud': { from: 'steam/steam-08.jpg', source: 'Steam 商店页', alt: '幻兵 克劳德', crop: [600, 20, 960, 960] },

    /* ---- BOSS 与怪物：吉尔伽美什 ---- */
    'boss-gilgamesh': { from: 'steam/steam-09.jpg', source: 'Steam 商店页', alt: '过场：大厅里的吉尔伽美什「驾到！」，队伍与幻兵列阵' },

    /* ---- 角色页：整张立绘（透明底）与从立绘里截出的半身像 ---- */
    'characters-trio': { from: 'se/top_character_chara2.webp', source: 'SE 日本官网', alt: '拉斯韦尔、雷因、菲娜 三人立绘', fit: 'contain' },
    'char-lasswell': { from: 'se/top_character_chara2.webp', source: 'SE 日本官网', alt: '拉斯韦尔', crop: [0, 515, 345, 485] },
    'char-rain': { from: 'se/top_character_chara2.webp', source: 'SE 日本官网', alt: '雷因', crop: [340, 565, 390, 520] },
    'char-fina': { from: 'se/top_character_chara2.webp', source: 'SE 日本官网', alt: '菲娜', crop: [705, 575, 319, 425] },
    /* 剧透角色：立绘只放在角色页的折叠区里 */
    'characters-dark': { from: 'se/top_character_chara.webp', source: 'SE 日本官网', alt: '魔人菲娜与常暗之维利亚斯的立绘', fit: 'contain' },
    'char-dark-fina': { from: 'se/top_character_chara.webp', source: 'SE 日本官网', alt: '魔人菲娜（剧透角色）', crop: [60, 60, 460, 613] }
  }
};
