/**
 * 性别配置
 * 数据说明工作表明确要求：保留档案原表述，不强行归入男/女。
 * 因此这里为每个原始取值单独配色，不做二元归并。
 */
export const GENDERS = [
  { key: '女', en: 'FEMALE', color: '#4fc3d9' },
  { key: '男', en: 'MALE', color: '#6b8fd4' },
  { key: '未知', en: 'UNKNOWN', color: '#8a8f98' },
  { key: '未公开', en: 'CLASSIFIED', color: '#c9973f' },
  { key: '未录入', en: 'NOT RECORDED', color: '#9b7fbf' },
  { key: '女士', en: 'MADAME', color: '#d98fb0' },
  { key: '断罪', en: 'CONVICTION', color: '#d97f5f' },
  { key: '', en: 'BLANK', color: '#4a4f57' },
];

const GENDER_MAP = new Map(GENDERS.map((g) => [g.key, g]));

export function getGenderMeta(key) {
  if (key === null || key === undefined || key === '') {
    return { key: '', label: '档案缺失', en: 'BLANK', color: '#4a4f57' };
  }
  const meta = GENDER_MAP.get(key);
  return meta ? { ...meta, label: key } : { key, label: key, en: 'OTHER', color: '#8a8f98' };
}

export function genderLabel(key) {
  return key === '' ? '档案缺失' : key;
}

/** 是否为标准二进制性别（用于提示二元统计的局限） */
export const BINARY_GENDERS = ['女', '男'];
