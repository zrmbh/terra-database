/**
 * 六项综合体检评价配置
 *
 * 数据口径（重要）：
 * - 评级是有序分类变量（缺陷 < 普通 < 标准 < 优良 < 卓越），不转换为分值、不计算平均分。
 * - 「■■」为档案保密标记，原样保留，作为独立类别，并显示在堆叠条形的最高位置。
 * - 「——」「-」等原始标记同样原样保留，作为独立类别。
 * - 复合评级（例如「普通/■■」「标准/——」）为档案原文，整体作为一个类别保留。
 * - 空白（Excel 空单元格）代表档案缺失，不计入任何评级。
 */

/** 六项考核的字段定义与显示顺序 */
export const EXAM_FIELDS = [
  { key: 'physical', sheet: '物理强度', en: 'PHYSICAL STRENGTH', short: '物理强度' },
  { key: 'mobility', sheet: '战场机动', en: 'MOBILITY', short: '战场机动' },
  { key: 'endurance', sheet: '生理耐受', en: 'ENDURANCE', short: '生理耐受' },
  { key: 'planning', sheet: '战术规划', en: 'TACTICAL PLANNING', short: '战术规划' },
  { key: 'combat', sheet: '战斗技巧', en: 'COMBAT SKILL', short: '战斗技巧' },
  { key: 'originium', sheet: '源石技艺适应性', en: 'ARTS ADAPTABILITY', short: '源石技艺适应性' },
];

export const EXAM_KEYS = EXAM_FIELDS.map((f) => f.key);

/**
 * 评级类别：order 数值越大显示位置越靠上/越靠右。
 * 同一套颜色在整体统计、国家页、比较页、热力图中共用。
 */
export const RATINGS = [
  { key: '-', label: '-', en: 'NO DATA', order: -1, color: '#3c444e', note: '档案无测评数据' },
  { key: '缺陷', label: '缺陷', en: 'DEFICIENT', order: 0, color: '#55606e' },
  { key: '普通', label: '普通', en: 'NORMAL', order: 1, color: '#2c6f86' },
  { key: '标准', label: '标准', en: 'STANDARD', order: 2, color: '#3f97b3' },
  { key: '优良', label: '优良', en: 'EXCELLENT', order: 3, color: '#4fc3d9' },
  { key: '卓越', label: '卓越', en: 'OUTSTANDING', order: 4, color: '#8df0ff' },
  { key: '普通/标准', label: '普通/标准', en: 'NORMAL/STANDARD', order: 5, color: '#7d8fa3', note: '档案复合标注' },
  { key: '标准/优良', label: '标准/优良', en: 'STANDARD/EXCELLENT', order: 6, color: '#6fa8bd', note: '档案复合标注' },
  { key: '普通/卓越', label: '普通/卓越', en: 'NORMAL/OUTSTANDING', order: 7, color: '#a9c78f', note: '档案复合标注' },
  { key: '标准/——', label: '标准/——', en: 'STANDARD/UNKNOWN', order: 8, color: '#8f9bb0', note: '档案复合标注' },
  { key: '卓越/——', label: '卓越/——', en: 'OUTSTANDING/UNKNOWN', order: 9, color: '#b9a2c9', note: '档案复合标注' },
  { key: '——', label: '——', en: 'UNKNOWN', order: 10, color: '#6b7280', note: '档案未给出评级' },
  { key: '普通/■■', label: '普通/■■', en: 'NORMAL/CLASSIFIED', order: 11, color: '#d99a3a', note: '档案复合标注（含保密项）' },
  { key: '■■', label: '■■', en: 'CLASSIFIED', order: 12, color: '#e0561f', note: '档案保密标记，原样保留' },
];

export const RATING_MAP = new Map(RATINGS.map((r) => [r.key, r]));

export const RATING_COLORS = Object.fromEntries(RATINGS.map((r) => [r.key, r.color]));

/** 未知 / 缺失的展示文案 */
export const EMPTY_RATING_LABEL = '缺失';

export function getRatingMeta(key) {
  if (!key) return { key: '', label: EMPTY_RATING_LABEL, color: '#2a2f36', order: -2, note: '档案缺失' };
  return (
    RATING_MAP.get(key) || {
      key,
      label: key,
      en: 'OTHER',
      order: 13,
      color: '#9aa4b2',
      note: '未在预设等级表中的原始值',
    }
  );
}

/**
 * 把一组评级原始值统计为「按评级顺序排序的计数数组」。
 * 缺失值（空）不计入任何评级，但会通过 missing 返回，供页面显示有效样本量。
 */
export function countRatings(values) {
  const counts = new Map();
  let missing = 0;
  for (const v of values) {
    if (v === null || v === undefined || v === '') {
      missing += 1;
      continue;
    }
    counts.set(v, (counts.get(v) || 0) + 1);
  }
  const rows = [...counts.entries()]
    .map(([key, count]) => ({ ...getRatingMeta(key), key, label: key, count }))
    .sort((a, b) => b.order - a.order);
  const valid = values.length - missing;
  return { rows, missing, valid, total: values.length };
}

/** 六项考核的完整分布表：{ [examKey]: { rows, missing, valid } } */
export function countAllExams(operators) {
  const out = {};
  for (const field of EXAM_FIELDS) {
    out[field.key] = countRatings(operators.map((op) => op.ratings[field.key]));
  }
  return out;
}
