/**
 * 聚合统计层：所有页面的数字都从这里来，保证统计口径一致。
 *
 * 口径：
 * - 全体统计包含全部干员（含出身地未知者）。
 * - 国家统计只包含出身地明确、可映射到国家/地区的干员。
 * - 多值字段（其他所属势力、剧情关联地区）按干员去重统计，避免重复计数。
 * - 六项评级按原始字符串计数，不计算平均分，不转换为分值。
 */
import { ALL_OPERATORS, DATASET_META, MAPPED_OPERATORS, OPERATORS } from '../data/index.js';
import { CLASSES, CLASS_ORDER, getClassMeta } from '../data/mappings/classes.js';
import { STARS, getStarMeta } from '../data/mappings/stars.js';
import { GENDERS, getGenderMeta } from '../data/mappings/genders.js';
import { EXAM_FIELDS, countAllExams } from '../data/mappings/ratings.js';
import {
  COUNTRIES,
  UNMAPPED_CATEGORY_LABELS,
  getCountry,
} from '../data/mappings/countries.js';

/** 通用计数：返回保持首次出现顺序的 Map */
export function countBy(items, keyFn) {
  const map = new Map();
  for (const item of items) {
    const key = keyFn(item);
    if (key === null || key === undefined) continue;
    map.set(key, (map.get(key) || 0) + 1);
  }
  return map;
}

function toRows(counts, total, metaOf, order) {
  const entries = [...counts.entries()].filter(([, count]) => count > 0);
  let rows = entries.map(([key, count]) => {
    const meta = metaOf(key);
    return {
      key,
      label: meta.label ?? key,
      color: meta.color,
      count,
      share: total ? count / total : 0,
    };
  });
  if (order?.length) {
    const indexOf = new Map(order.map((k, i) => [k, i]));
    rows = rows.sort((a, b) => (indexOf.get(a.key) ?? 99) - (indexOf.get(b.key) ?? 99));
  } else {
    rows = rows.sort((a, b) => b.count - a.count);
  }
  return rows;
}

/** 职业分布（固定八大职业顺序） */
export function classDistribution(operators) {
  const counts = countBy(operators, (op) => op.profession || '未记录');
  return toRows(counts, operators.length, (key) => ({ ...getClassMeta(key), label: key }), CLASS_ORDER);
}

/** 星级分布（1—6 顺序） */
export function starDistribution(operators) {
  const counts = countBy(operators, (op) => op.rarity);
  return toRows(
    counts,
    operators.length,
    (key) => {
      const meta = getStarMeta(key);
      return { ...meta, label: meta.en.replace('★', ' 星') };
    },
    STARS.map((s) => s.value)
  );
}

/** 性别分布（保留档案原始表述） */
export function genderDistribution(operators) {
  const counts = countBy(operators, (op) => op.gender);
  return toRows(
    counts,
    operators.length,
    (key) => {
      const meta = getGenderMeta(key);
      return { ...meta, label: meta.label };
    },
    GENDERS.map((g) => g.key)
  );
}

/** 种族分布（按人数降序） */
export function raceDistribution(operators) {
  const counts = countBy(operators, (op) => op.race || '未记录');
  return toRows(counts, operators.length, (key) => ({ label: key, color: null }));
}

/** 所属势力分布（主势力，单值） */
export function factionDistribution(operators) {
  const counts = countBy(operators, (op) => op.faction || '未记录');
  return toRows(counts, operators.length, (key) => ({ label: key, color: null }));
}

/** 其他所属势力分布（多值，按干员去重） */
export function otherFactionDistribution(operators) {
  const counts = new Map();
  for (const op of operators) {
    for (const name of op.otherFactions) counts.set(name, (counts.get(name) || 0) + 1);
  }
  return toRows(counts, operators.length, (key) => ({ label: key, color: null }));
}

/** 剧情关联地区分布（多值，按干员去重） */
export function storyRegionDistribution(operators) {
  const counts = new Map();
  for (const op of operators) {
    for (const name of op.storyRegions) counts.set(name, (counts.get(name) || 0) + 1);
  }
  return toRows(counts, operators.length, (key) => ({ label: key, color: null }));
}

/** 出身地分布：仅统计可映射的干员 */
export function countryDistribution() {
  const counts = countBy(MAPPED_OPERATORS, (op) => op.originCountryId);
  return COUNTRIES.map((country) => ({
    key: country.id,
    id: country.id,
    label: country.name,
    en: country.en,
    region: country.region,
    color: null,
    count: counts.get(country.id) || 0,
  }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);
}

/** 未纳入国家统计的出身地汇总 */
export function unmappedOriginSummary() {
  const byCategory = new Map();
  for (const op of ALL_OPERATORS) {
    if (op.originMapped) continue;
    const category = op.originCategory || 'unknown';
    const bucket = byCategory.get(category) || { category, label: UNMAPPED_CATEGORY_LABELS[category] || category, count: 0, values: new Map() };
    bucket.count += 1;
    const value = op.origin || '（空白）';
    bucket.values.set(value, (bucket.values.get(value) || 0) + 1);
    byCategory.set(category, bucket);
  }
  const order = ['missing', 'unknown', 'nonCountry', 'selfClaimed'];
  return order
    .filter((category) => byCategory.has(category))
    .map((category) => {
      const bucket = byCategory.get(category);
      return {
        ...bucket,
        values: Object.fromEntries([...bucket.values.entries()].sort((a, b) => b[1] - a[1])),
      };
    });
}

/** 六项考核分布（含缺失计数） */
export function examDistributions(operators) {
  return countAllExams(operators);
}

/** 综合概览：某个干员集合的描述性统计 */
export function summarize(operators) {
  const classes = classDistribution(operators);
  const stars = starDistribution(operators);
  const genders = genderDistribution(operators);
  const races = raceDistribution(operators);
  const female = genders.find((g) => g.key === '女')?.count || 0;
  const male = genders.find((g) => g.key === '男')?.count || 0;

  return {
    total: operators.length,
    classCount: classes.length,
    raceCount: races.length,
    factionCount: new Set(operators.map((op) => op.faction).filter(Boolean)).size,
    female,
    male,
    otherGender: operators.length - female - male,
    classes,
    stars,
    genders,
    races,
    exams: examDistributions(operators),
    highRarity: operators.filter((op) => op.rarity >= 5).length,
    sixStar: operators.filter((op) => op.rarity === 6).length,
  };
}

const countryCache = new Map();

/** 单个国家的完整聚合结果（带缓存） */
export function countryAggregate(countryId) {
  if (countryCache.has(countryId)) return countryCache.get(countryId);
  const country = getCountry(countryId);
  if (!country) return null;
  const operators = OPERATORS.filter((op) => op.originCountryId === countryId);
  const summary = summarize(operators);
  const result = {
    country,
    operators,
    ...summary,
    shareOfMapped: MAPPED_OPERATORS.length ? operators.length / MAPPED_OPERATORS.length : 0,
    shareOfAll: ALL_OPERATORS.length ? operators.length / ALL_OPERATORS.length : 0,
  };
  countryCache.set(countryId, result);
  return result;
}

/** 有干员数据的国家列表（按人数降序） */
export function countriesWithData() {
  return COUNTRIES.map((country) => {
    const aggregate = countryAggregate(country.id);
    return { country, count: aggregate?.total || 0 };
  })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);
}

/** 全体统计（包含未知出身地的干员） */
export const OVERALL = (() => {
  const summary = summarize(ALL_OPERATORS);
  return {
    ...summary,
    mappedTotal: MAPPED_OPERATORS.length,
    unmappedTotal: ALL_OPERATORS.length - MAPPED_OPERATORS.length,
    countryRows: countryDistribution(),
    unmapped: unmappedOriginSummary(),
    factions: factionDistribution(ALL_OPERATORS),
    otherFactions: otherFactionDistribution(ALL_OPERATORS),
    storyRegions: storyRegionDistribution(ALL_OPERATORS),
    artistCount: new Set(ALL_OPERATORS.map((op) => op.artist).filter(Boolean)).size,
    datasetMeta: DATASET_META,
  };
})();

export { COUNTRIES, CLASSES, STARS, GENDERS, EXAM_FIELDS };
