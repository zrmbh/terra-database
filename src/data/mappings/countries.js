/**
 * 国家 / 地区配置与出身地映射（数据口径核心文件）
 *
 * 统计规则：
 * 1. 只有出身地明确、可对应泰拉地图某国家或地区的干员，才纳入国家统计。
 * 2. 「未知 / 不明 / 未公开 / 未录入 / 空白」以及自称的异世界地区等，一律不纳入任何国家。
 * 3. 不根据所属势力、剧情关联地区或角色背景推测出身地。
 * 4. 别名只处理同一地区的不同写法（如「汐斯塔（独立城邦）」→ 汐斯塔），不合并实际不同的地区。
 *
 * 地图字段说明：
 * - map.x / map.y：在 1280×822 底图坐标系下的「标签锚点」，决定国家名与人数徽标的位置。
 * - map.geo：对应 src/data/maps/terra-geo.json 中的地块 id（轮廓按设定集地图描摹）。
 *   geo 为 null 表示该地区在底图上没有独立地块（龙门为炎境内城邦，阿戈尔为深海文明），
 *   这类地区以点标记呈现，不虚构新的地理轮廓。
 * - 修改标签坐标或替换底图时，只需同步调整此处与 terra-geo.json。
 */

export const COUNTRIES = [
  {
    id: 'sami',
    name: '萨米',
    en: 'SAMI',
    region: '北方',
    map: { x: 470, y: 122, geo: 'sami' },
    aliases: [],
    summary:
      '泰拉极北的雪原与森林地带，部族与猎人文化为主，自然环境严酷，与乌萨斯、卡西米尔接壤。',
  },
  {
    id: 'ursus',
    name: '乌萨斯',
    en: 'URSUS',
    region: '北方',
    map: { x: 795, y: 205, geo: 'ursus' },
    aliases: [],
    summary:
      '横跨泰拉北方的庞大帝国，军事与重工业传统深厚，社会层级分明，长期对外扩张。',
  },
  {
    id: 'kazimierz',
    name: '卡西米尔',
    en: 'KAZIMIERZ',
    region: '北方',
    map: { x: 587, y: 258, geo: 'kazimierz' },
    aliases: [],
    summary: '以骑士竞技与商业赞助为核心的国家，骑士传统与现代娱乐产业高度结合。',
  },
  {
    id: 'kjerag',
    name: '谢拉格',
    en: 'KJERAG',
    region: '北方',
    map: { x: 470, y: 350, geo: 'kjerag' },
    aliases: [],
    summary: '雪山环绕的宗教性小国，由喀兰贸易等家族势力与宗教传统共同维系。',
  },
  {
    id: 'columbia',
    name: '哥伦比亚',
    en: 'COLUMBIA',
    region: '西方',
    map: { x: 330, y: 300, geo: 'columbia' },
    aliases: [],
    summary:
      '新兴强国，科研机构与企业力量突出，莱茵生命等大型企业在此具有巨大影响力。',
  },
  {
    id: 'victoria',
    name: '维多利亚',
    en: 'VICTORIA',
    region: '西方',
    map: { x: 575, y: 400, geo: 'victoria' },
    aliases: [],
    summary:
      '工业革命发源地的老牌强国，蒸汽与机械技术领先，王权与议会、地方贵族的关系错综复杂。',
  },
  {
    id: 'leithanien',
    name: '莱塔尼亚',
    en: 'LEITHANIEN',
    region: '中部',
    map: { x: 690, y: 342, geo: 'leithanien' },
    aliases: [],
    summary: '以源石技艺与音乐传统闻名的国家，术师地位崇高，学术与艺术氛围浓厚。',
  },
  {
    id: 'siesta',
    name: '汐斯塔',
    en: 'SIESTA',
    region: '西方',
    map: { x: 503, y: 503, geo: 'siesta' },
    aliases: ['汐斯塔（独立城邦）'],
    summary: '海滨度假城市，独立城邦性质，以旅游业与音乐节闻名。',
  },
  {
    id: 'kazdel',
    name: '卡兹戴尔',
    en: 'KAZDEL',
    region: '中部',
    map: { x: 868, y: 336, geo: 'kazdel' },
    aliases: [],
    summary: '萨卡兹的历史故土，长期处于战乱与流散状态，是理解萨卡兹处境的关键地区。',
  },
  {
    id: 'laterano',
    name: '拉特兰',
    en: 'LATERANO',
    region: '中部',
    map: { x: 711, y: 481, geo: 'laterano' },
    aliases: [],
    summary: '萨科塔的宗教圣城，以「律法」与铳械文化为核心，对外相对封闭。',
  },
  {
    id: 'rim',
    name: '雷姆必拓',
    en: 'RIM BILLITON',
    region: '西方',
    map: { x: 876, y: 485, geo: 'rim-billiton' },
    aliases: [],
    summary: '矿业与重工业发达的西部高原地区，资源开采与劳工议题突出。',
  },
  {
    id: 'siracusa',
    name: '叙拉古',
    en: 'SIRACUSA',
    region: '南方',
    map: { x: 763, y: 364, geo: 'siracusa' },
    aliases: [],
    summary: '以家族与「事业」体系运作的国家，黑手党式社会结构影响深远。',
  },
  {
    id: 'bolivar',
    name: '玻利瓦尔',
    en: 'BOLIVAR',
    region: '南方',
    map: { x: 228, y: 300, geo: 'bolivar' },
    aliases: [],
    summary: '长期陷入内战与势力割据的地区，多方武装与外部势力在此角力。',
  },
  {
    id: 'iberia',
    name: '伊比利亚',
    en: 'IBERIA',
    region: '南方',
    map: { x: 690, y: 615, geo: 'iberia' },
    aliases: [],
    summary: '曾以航海与宗教强盛、后因「大静谧」而衰落的半岛国家，对海洋保持警惕。',
  },
  {
    id: 'sargon',
    name: '萨尔贡',
    en: 'SARGON',
    region: '南方',
    map: { x: 350, y: 558, geo: 'sargon' },
    aliases: [],
    summary: '幅员辽阔的南方大国，沙漠与绿洲交错，王权与地方部族势力并存。',
  },
  {
    id: 'minos',
    name: '米诺斯',
    en: 'MINOS',
    region: '南方',
    map: { x: 400, y: 480, geo: 'minos' },
    aliases: [],
    summary: '以英雄传统与竞技文化著称的地中海式地区，城邦与神殿遗迹遍布。',
  },
  {
    id: 'lungmen',
    name: '龙门',
    en: 'LUNGMEN',
    region: '东方',
    map: { x: 925, y: 296, geo: null },
    aliases: [],
    summary: '位于炎国与乌萨斯边境地带的特别行政区式城邦，商业繁荣，龙门近卫局负责治安。',
  },
  {
    id: 'yan',
    name: '炎',
    en: 'YAN',
    region: '东方',
    map: { x: 1000, y: 320, geo: 'yan' },
    aliases: ['炎国'],
    summary: '泰拉东方的庞大帝国，历史悠久、体制完备，宗族与官制传统深厚。',
  },
  {
    id: 'higashi',
    name: '东国',
    en: 'HIGASHI',
    region: '东方',
    map: { x: 1041, y: 160, geo: 'higashi' },
    aliases: ['东'],
    summary: '泰拉东方的岛国，妖怪与武士文化并存，长期处于内部纷争之中。',
  },
  {
    id: 'aegir',
    name: '阿戈尔',
    en: 'AEGIR',
    region: '海域',
    map: { x: 712, y: 730, geo: null },
    aliases: ['阿戈尔地区'],
    summary: '位于深海的海底文明，科技高度发达，与陆地诸国的关系长期疏离。',
  },
];

export const COUNTRY_MAP = new Map(COUNTRIES.map((c) => [c.id, c]));

/** 按出身地原文查找国家（含别名） */
const ORIGIN_INDEX = new Map();
for (const c of COUNTRIES) {
  ORIGIN_INDEX.set(c.name, c.id);
  for (const alias of c.aliases) ORIGIN_INDEX.set(alias, c.id);
}

/**
 * 不纳入国家统计的出身地取值及原因。
 * category: missing 缺失 / unknown 状态不明 / nonCountry 非国家实体 / selfClaimed 自称区域
 */
export const UNMAPPED_ORIGINS = {
  '': { category: 'missing', reason: '档案中出身地为空（多为机械单位）' },
  未知: { category: 'unknown', reason: '档案标注为「未知」' },
  不明: { category: 'unknown', reason: '档案标注为「不明」' },
  未公开: { category: 'unknown', reason: '档案标注为「未公开」' },
  未录入: { category: 'unknown', reason: '档案标注为「未录入」' },
  因经纪公司要求不公开: { category: 'unknown', reason: '因经纪公司要求未公开' },
  罗德岛: { category: 'nonCountry', reason: '罗德岛为组织 / 移动舰船，不属于国家或地区' },
  瓦伊凡: { category: 'nonCountry', reason: '与种族同名的表述，档案未指明具体国家或地区' },
  杜林: { category: 'nonCountry', reason: '与种族同名的表述，档案未指明具体国家或地区' },
  '北方大陆（自称）': { category: 'selfClaimed', reason: '自称的异世界大陆，无法对应泰拉地图' },
  '东方大陆（自称）': { category: 'selfClaimed', reason: '自称的异世界大陆，无法对应泰拉地图' },
  '伊兹甘达（自称）': { category: 'selfClaimed', reason: '自称的异世界地区，无法对应泰拉地图' },
};

export const UNMAPPED_CATEGORY_LABELS = {
  missing: '档案缺失',
  unknown: '状态不明',
  nonCountry: '非国家实体',
  selfClaimed: '自称区域',
};

/** 解析出身地原文 → 国家 id 或 null */
export function resolveCountryId(rawOrigin) {
  const value = rawOrigin === null || rawOrigin === undefined ? '' : String(rawOrigin).trim();
  if (!value) return null;
  return ORIGIN_INDEX.get(value) || null;
}

/** 解析出身地原文 → 完整解析结果 */
export function resolveOrigin(rawOrigin) {
  const value = rawOrigin === null || rawOrigin === undefined ? '' : String(rawOrigin).trim();
  const countryId = resolveCountryId(value);
  if (countryId) {
    return { raw: value, countryId, mapped: true, reason: null, category: 'mapped' };
  }
  const note = UNMAPPED_ORIGINS[value] || {
    category: 'unknown',
    reason: '无法确认对应泰拉地图上的国家或地区',
  };
  return { raw: value, countryId: null, mapped: false, reason: note.reason, category: note.category };
}

export function getCountry(id) {
  return COUNTRY_MAP.get(id) || null;
}

/** 地图图例分组顺序 */
export const REGION_ORDER = ['北方', '西方', '中部', '南方', '东方', '海域'];
