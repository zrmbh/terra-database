/**
 * 职业配置
 * 八大职业的显示顺序、英文名与配色。
 * 新增职业时只需在此追加一项。
 */
export const CLASSES = [
  { key: '先锋', en: 'VANGUARD', color: '#3f8fa8', code: 'VAN' },
  { key: '近卫', en: 'GUARD', color: '#d96f3a', code: 'GRD' },
  { key: '重装', en: 'DEFENDER', color: '#5b7fb0', code: 'DEF' },
  { key: '狙击', en: 'SNIPER', color: '#6fb3c9', code: 'SNP' },
  { key: '术师', en: 'CASTER', color: '#8f7fd1', code: 'CST' },
  { key: '医疗', en: 'MEDIC', color: '#4fbf9b', code: 'MED' },
  { key: '辅助', en: 'SUPPORTER', color: '#c9a44f', code: 'SUP' },
  { key: '特种', en: 'SPECIALIST', color: '#b0607f', code: 'SPC' },
];

export const CLASS_ORDER = CLASSES.map((c) => c.key);

const CLASS_MAP = new Map(CLASSES.map((c) => [c.key, c]));

export function getClassMeta(key) {
  return CLASS_MAP.get(key) || { key: key || '未知', en: 'UNKNOWN', color: '#6b7280', code: 'UNK' };
}

export const CLASS_COLORS = Object.fromEntries(CLASSES.map((c) => [c.key, c.color]));
