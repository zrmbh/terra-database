import { Link } from 'react-router-dom';
import { EXAM_FIELDS, getRatingMeta } from '../../data/mappings/ratings.js';
import { getStarMeta } from '../../data/mappings/stars.js';
import { getClassMeta } from '../../data/mappings/classes.js';

/** 表格形式的干员列表（含六项评级色块） */
export default function OperatorTable({ operators, sort, onSortChange }) {
  const sortArrow = (field) => {
    if (sort === `${field}-desc`) return '↓';
    if (sort === `${field}-asc`) return '↑';
    return '';
  };

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th className="is-sortable" onClick={() => onSortChange(sort === 'name-asc' ? 'name-desc' : 'name-asc')}>
              干员代号{sortArrow('name') ? <span className="sort-arrow">{sortArrow('name')}</span> : null}
            </th>
            <th className="is-sortable" onClick={() => onSortChange(sort === 'rarity-desc' ? 'rarity-asc' : 'rarity-desc')}>
              星级{sortArrow('rarity') ? <span className="sort-arrow">{sortArrow('rarity')}</span> : null}
            </th>
            <th>职业</th>
            <th>性别</th>
            <th>出身地</th>
            <th>种族</th>
            <th>所属势力</th>
            {EXAM_FIELDS.map((field) => (
              <th key={field.key} style={{ textAlign: 'center' }} title={field.sheet}>
                {field.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {operators.map((op) => {
            const classMeta = getClassMeta(op.profession);
            const starMeta = getStarMeta(op.rarity);
            return (
              <tr key={op.id} className="is-clickable">
                <td className="cell-name">
                  <Link to={`/operators/${op.id}`} style={{ color: 'inherit' }}>
                    {op.name}
                  </Link>
                </td>
                <td style={{ color: starMeta.color }}>{op.rarity ? `${op.rarity} 星` : '—'}</td>
                <td>
                  <span style={{ color: classMeta.color }}>{op.profession || '—'}</span>
                </td>
                <td>{op.gender || '—'}</td>
                <td>{op.origin || '未记录'}</td>
                <td>{op.race || '—'}</td>
                <td>{op.faction || '—'}</td>
                {EXAM_FIELDS.map((field) => {
                  const value = op.ratings[field.key];
                  const meta = getRatingMeta(value);
                  return (
                    <td key={field.key} style={{ textAlign: 'center', padding: '4px 6px' }}>
                      <span
                        title={`${op.name} · ${field.short}：${value || '缺失'}`}
                        style={{
                          display: 'inline-block',
                          padding: '1px 6px',
                          minWidth: 54,
                          fontSize: 10.5,
                          fontFamily: "'JetBrains Mono', Consolas, monospace",
                          color: value ? '#eaf7fb' : 'var(--text-faint)',
                          background: value ? `${meta.color}33` : 'transparent',
                          borderLeft: `2px solid ${value ? meta.color : 'var(--line)'}`,
                        }}
                      >
                        {value || '缺失'}
                      </span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
