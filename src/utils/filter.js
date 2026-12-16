/** 干员数据库的筛选、排序与选项构建 */
import { ALL_OPERATORS, OPERATORS } from '../data/index.js';
import { CLASS_ORDER, getClassMeta } from '../data/mappings/classes.js';
import { getStarMeta, STAR_VALUES } from '../data/mappings/stars.js';
import { GENDERS } from '../data/mappings/genders.js';
import { COUNTRIES } from '../data/mappings/countries.js';

export const SORT_OPTIONS = [
  { value: 'default', label: '实装顺序' },
  { value: 'rarity-desc', label: '星级 ↓' },
  { value: 'rarity-asc', label: '星级 ↑' },
  { value: 'name-asc', label: '代号 A→Z' },
  { value: 'name-desc', label: '代号 Z→A' },
];

const compareZh = new Intl.Collator('zh-Hans-CN', { sensitivity: 'base' });

/** 空筛选状态 */
export const EMPTY_FILTERS = {
  q: '',
  rarity: '',
  profession: '',
  gender: '',
  origin: '',
  race: '',
  faction: '',
  sort: 'default',
};

/** 选项集合（按数据实际取值生成，新增数据后自动更新） */
export const FILTER_OPTIONS = (() => {
  const rarities = [...new Set(OPERATORS.map((op) => op.rarity).filter(Boolean))].sort((a, b) => a - b);
  const professions = CLASS_ORDER.filter((name) => OPERATORS.some((op) => op.profession === name));
  const genders = GENDERS.map((g) => g.key).filter((key) => OPERATORS.some((op) => op.gender === key));
  const races = [...new Set(OPERATORS.map((op) => op.race).filter(Boolean))].sort((a, b) => compareZh.compare(a, b));
  const factions = [...new Set(OPERATORS.map((op) => op.faction).filter(Boolean))].sort((a, b) => compareZh.compare(a, b));
  const origins = COUNTRIES.slice()
    .sort((a, b) => compareZh.compare(a.name, b.name))
    .map((c) => ({ value: c.id, label: c.name }));

  return {
    rarities: rarities.map((value) => ({ value: String(value), label: getStarMeta(value).en.replace('★', ' 星') })),
    professions: professions.map((value) => ({ value, label: value, color: getClassMeta(value).color })),
    genders: genders.map((key) => ({
      value: key === '' ? '__empty__' : key,
      label: key === '' ? '档案缺失' : key,
    })),
    origins: [...origins, { value: '__unmapped__', label: '未纳入国家统计' }],
    races: races.map((value) => ({ value, label: value })),
    factions: factions.map((value) => ({ value, label: value })),
  };
})();

/** 单一干员是否命中所选筛选条件 */
export function matchesFilters(op, filters) {
  if (filters.q) {
    const q = filters.q.trim().toLowerCase();
    if (q) {
      const haystack = [op.name, op.artist, op.faction, op.race, op.origin, ...op.otherFactions, ...op.storyRegions]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
  }
  if (filters.rarity && String(op.rarity) !== filters.rarity) return false;
  if (filters.profession && op.profession !== filters.profession) return false;
  if (filters.gender === '__empty__' && op.gender !== '') return false;
  if (filters.gender && filters.gender !== '__empty__' && op.gender !== filters.gender) return false;
  if (filters.origin === '__unmapped__' && op.originMapped) return false;
  if (filters.origin && filters.origin !== '__unmapped__' && op.originCountryId !== filters.origin) return false;
  if (filters.race && op.race !== filters.race) return false;
  if (filters.faction && op.faction !== filters.faction) return false;
  return true;
}

/** 排序（不修改原数组） */
export function sortOperators(list, sort) {
  const arr = list.slice();
  switch (sort) {
    case 'rarity-desc':
      return arr.sort((a, b) => (b.rarity || 0) - (a.rarity || 0) || a.index - b.index);
    case 'rarity-asc':
      return arr.sort((a, b) => (a.rarity || 0) - (b.rarity || 0) || a.index - b.index);
    case 'name-asc':
      return arr.sort((a, b) => compareZh.compare(a.name, b.name));
    case 'name-desc':
      return arr.sort((a, b) => compareZh.compare(b.name, a.name));
    default:
      return arr.sort((a, b) => a.index - b.index);
  }
}

export function filterOperators(operators, filters) {
  return sortOperators(
    operators.filter((op) => matchesFilters(op, filters)),
    filters.sort
  );
}

/** 已启用的筛选条件数量（用于"重置"提示） */
export function countActiveFilters(filters) {
  let n = 0;
  for (const key of ['q', 'rarity', 'profession', 'origin', 'race', 'faction']) {
    if (filters[key]) n += 1;
  }
  if (filters.gender !== '') n += 1;
  return n;
}

export { ALL_OPERATORS };
