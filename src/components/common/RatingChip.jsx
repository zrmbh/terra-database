import { getRatingMeta } from '../../data/mappings/ratings.js';
import { withAlpha } from '../../utils/color.js';

/** 单个评级胶囊（保留原始文本，含「■■」与复合评级） */
export default function RatingChip({ value, count, compact = false }) {
  const meta = getRatingMeta(value);
  const isEmpty = !value;

  return (
    <span
      className="rating-chip"
      style={{
        borderLeftColor: meta.color,
        background: isEmpty ? 'rgba(255,255,255,0.02)' : withAlpha(meta.color, 0.14),
        fontSize: compact ? 10.5 : 11.5,
      }}
      title={meta.note || meta.label}
    >
      <span style={{ color: isEmpty ? 'var(--text-faint)' : '#eaf7fb' }}>{isEmpty ? '缺失' : value}</span>
      {count !== undefined ? <span className="rating-chip__count">{count}</span> : null}
    </span>
  );
}
