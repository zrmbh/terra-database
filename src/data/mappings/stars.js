/** 星级配置（1—6 星） */
export const STARS = [
  { value: 1, label: '一星', en: '1★', color: '#5a616b' },
  { value: 2, label: '二星', en: '2★', color: '#67717d' },
  { value: 3, label: '三星', en: '3★', color: '#3f8fa8' },
  { value: 4, label: '四星', en: '4★', color: '#4fb0c9' },
  { value: 5, label: '五星', en: '5★', color: '#6fd6e8' },
  { value: 6, label: '六星', en: '6★', color: '#b8f4ff' },
];

export const STAR_VALUES = STARS.map((s) => s.value);
const STAR_MAP = new Map(STARS.map((s) => [s.value, s]));

export function getStarMeta(value) {
  return STAR_MAP.get(Number(value)) || { value, label: `${value}星`, en: `${value}★`, color: '#8a8f98' };
}

export const STAR_COLORS = Object.fromEntries(STARS.map((s) => [s.value, s.color]));
