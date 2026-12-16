/**
 * 评级图例：展示该数据集出现过的全部评级类别（含「■■」与复合评级）。
 * counts 可选，用于显示每个类别的人数。
 */
export default function RatingLegend({ categories, counts }) {
  if (!categories || !categories.length) return null;
  return (
    <div className="rating-legend">
      {categories.map((category) => (
        <span key={category.key} className="legend__item" title={category.note || category.label}>
          <span className="legend__swatch" style={{ background: category.color }} />
          <span style={{ fontFamily: "'JetBrains Mono', Consolas, monospace", color: '#cfe0e8' }}>{category.label}</span>
          {counts ? <span className="faint tiny">{counts[category.key] ?? 0}</span> : null}
        </span>
      ))}
    </div>
  );
}

/** 从分布表提取出现过的评级类别（按 order 升序） */
export function collectRatingCategories(distributions) {
  const keys = new Map();
  for (const dist of Object.values(distributions || {})) {
    for (const row of dist?.rows || []) {
      if (!keys.has(row.key)) keys.set(row.key, row);
    }
  }
  return [...keys.values()]
    .sort((a, b) => a.order - b.order)
    .map((row) => ({ key: row.key, label: row.key, color: row.color, note: row.note }));
}
