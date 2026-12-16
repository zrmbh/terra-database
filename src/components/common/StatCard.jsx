import { Link } from 'react-router-dom';

/** 统计数字卡 */
export default function StatCard({ label, value, unit, hint, warn = false, to }) {
  const content = (
    <>
      <div className="stat-card__label">{label}</div>
      <div className="stat-card__value">
        {value}
        {unit ? <small>{unit}</small> : null}
      </div>
      {hint ? <div className="stat-card__hint">{hint}</div> : null}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`stat-card${warn ? ' stat-card--warn' : ''}`} style={{ color: 'inherit' }}>
        {content}
      </Link>
    );
  }
  return <div className={`stat-card${warn ? ' stat-card--warn' : ''}`}>{content}</div>;
}
