import { Link } from 'react-router-dom';
import { EXAM_FIELDS, RATINGS, getRatingMeta } from '../../data/mappings/ratings.js';
import { getStarMeta } from '../../data/mappings/stars.js';
import { withAlpha, contrastText } from '../../utils/color.js';

/**
 * 干员 × 六项考核 热力图矩阵
 * - 颜色仅用于区分等级，不代表等级之间等距。
 * - 「■■」与复合评级保留原始文本与独立颜色。
 * - 每格通过 title 提供「干员 · 考核项目：原始评级」的悬停信息。
 */
export default function OperatorHeatmap({ operators, sort, onSortChange }) {
  const sortArrow = (field) => {
    if (sort === `${field}-desc`) return '↓';
    if (sort === `${field}-asc`) return '↑';
    return '';
  };

  return (
    <div className="heatmap">
      <table className="heatmap__table">
        <thead>
          <tr>
            <th className="is-sortable" style={{ cursor: 'pointer' }} onClick={() => onSortChange(sort === 'name-asc' ? 'name-desc' : 'name-asc')}>
              干员代号{sortArrow('name') ? <span className="sort-arrow">{sortArrow('name')}</span> : null}
            </th>
            <th
              className="is-sortable is-numeric"
              style={{ cursor: 'pointer' }}
              onClick={() => onSortChange(sort === 'rarity-desc' ? 'rarity-asc' : 'rarity-desc')}
            >
              星级{sortArrow('rarity') ? <span className="sort-arrow">{sortArrow('rarity')}</span> : null}
            </th>
            {EXAM_FIELDS.map((field) => (
              <th key={field.key} className="is-numeric" title={field.sheet}>
                {field.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {operators.map((op) => {
            const starMeta = getStarMeta(op.rarity);
            return (
              <tr key={op.id} className="heatmap__row">
                <td>
                  <Link to={`/operators/${op.id}`} className="heatmap__name" style={{ color: 'inherit' }}>
                    {op.name}
                    <small>{op.profession}</small>
                  </Link>
                </td>
                <td style={{ textAlign: 'center', fontFamily: "'JetBrains Mono', Consolas, monospace", color: starMeta.color, fontSize: 11 }}>
                  {op.rarity || '—'}
                </td>
                {EXAM_FIELDS.map((field) => {
                  const value = op.ratings[field.key];
                  const meta = getRatingMeta(value);
                  const wide = value && value.length > 3;
                  return (
                    <td key={field.key} className="heatmap__cell-wrap">
                      <div
                        className={`heatmap__cell${value ? '' : ' heatmap__cell--empty'}${wide ? ' heatmap__cell--wide' : ''}`}
                        style={
                          value
                            ? {
                                background: meta.color,
                                color: contrastText(meta.color),
                                borderColor: withAlpha(meta.color, 0.9),
                              }
                            : undefined
                        }
                        title={`${op.name} · ${field.sheet}：${value || '缺失'}`}
                      >
                        {value || '缺失'}
                      </div>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="heatmap__legend">
        {RATINGS.map((rating) => (
          <span key={rating.key} className="legend__item">
            <span className="legend__swatch" style={{ background: withAlpha(rating.color, 0.82) }} />
            <span style={{ fontFamily: "'JetBrains Mono', Consolas, monospace" }}>{rating.label}</span>
          </span>
        ))}
        <span className="legend__item">
          <span className="legend__swatch" style={{ background: 'transparent', borderStyle: 'dashed', borderColor: 'var(--line)' }} />
          缺失
        </span>
      </div>
    </div>
  );
}
