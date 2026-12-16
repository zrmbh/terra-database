import { Link } from 'react-router-dom';
import { getClassMeta } from '../../data/mappings/classes.js';
import { getStarMeta } from '../../data/mappings/stars.js';
import { getRatingMeta } from '../../data/mappings/ratings.js';
import { EXAM_FIELDS } from '../../data/mappings/ratings.js';

export default function OperatorCard({ operator }) {
  const classMeta = getClassMeta(operator.profession);
  const starMeta = getStarMeta(operator.rarity);

  return (
    <Link
      to={`/operators/${operator.id}`}
      className="operator-card"
      style={{ '--class-color': classMeta.color }}
      aria-label={`${operator.name} 个体档案`}
    >
      <div className="operator-card__top">
        <div>
          <div className="operator-card__name">{operator.name}</div>
          <div className="operator-card__id">{operator.id.toUpperCase()}</div>
        </div>
        <span className="operator-card__stars" title={starMeta.label}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <span
              key={n}
              className={`operator-card__star${n <= operator.rarity ? '' : ' is-off'}`}
              style={n <= operator.rarity ? { background: starMeta.color } : undefined}
            />
          ))}
        </span>
      </div>

      <div className="operator-card__meta">
        <span>
          <b>{operator.profession || '—'}</b>
        </span>
        <span>{operator.gender || '—'}</span>
        <span>{operator.origin || '未记录'}</span>
        <span>{operator.race || '—'}</span>
      </div>

      <div className="operator-card__ratings" aria-hidden="true" title="六项综合体检评价（颜色代表评级）">
        {EXAM_FIELDS.map((field) => {
          const value = operator.ratings[field.key];
          return (
            <i
              key={field.key}
              style={{ background: value ? getRatingMeta(value).color : 'rgba(255,255,255,0.07)' }}
            />
          );
        })}
      </div>
    </Link>
  );
}
