import { FILTER_OPTIONS, SORT_OPTIONS, countActiveFilters } from '../../utils/filter.js';

/** 干员筛选栏：所有条件可组合使用 */
export default function FilterPanel({ filters, setFilter, resetFilters, total, showing }) {
  const active = countActiveFilters(filters);

  return (
    <div className="stack gap-12">
      <div className="filter-bar">
        <label className="field filter-bar__search">
          <span className="field__label">SEARCH / 代号检索</span>
          <input
            className="input"
            type="search"
            placeholder="输入干员代号、画师、势力、种族或出身地…"
            value={filters.q}
            onChange={(event) => setFilter('q', event.target.value)}
            aria-label="搜索干员"
          />
        </label>

        <label className="field">
          <span className="field__label">RARITY / 星级</span>
          <select className="select" value={filters.rarity} onChange={(e) => setFilter('rarity', e.target.value)}>
            <option value="">全部星级</option>
            {FILTER_OPTIONS.rarities.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">CLASS / 职业</span>
          <select className="select" value={filters.profession} onChange={(e) => setFilter('profession', e.target.value)}>
            <option value="">全部职业</option>
            {FILTER_OPTIONS.professions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">GENDER / 性别</span>
          <select className="select" value={filters.gender} onChange={(e) => setFilter('gender', e.target.value)}>
            <option value="">全部</option>
            {FILTER_OPTIONS.genders.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">ORIGIN / 出身地</span>
          <select className="select" value={filters.origin} onChange={(e) => setFilter('origin', e.target.value)}>
            <option value="">全部出身地</option>
            {FILTER_OPTIONS.origins.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">RACE / 种族</span>
          <select className="select" value={filters.race} onChange={(e) => setFilter('race', e.target.value)}>
            <option value="">全部种族</option>
            {FILTER_OPTIONS.races.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">FACTION / 所属势力</span>
          <select className="select" value={filters.faction} onChange={(e) => setFilter('faction', e.target.value)}>
            <option value="">全部势力</option>
            {FILTER_OPTIONS.factions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">SORT / 排序</span>
          <select className="select" value={filters.sort} onChange={(e) => setFilter('sort', e.target.value)}>
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="filter-summary">
        <span>
          命中 <b style={{ color: 'var(--accent-strong)' }}>{total}</b> 条记录
          {showing && showing < total ? ` · 当前显示 ${showing} 条` : ''}
        </span>
        {active > 0 ? <span className="tag tag--accent">已启用 {active} 个筛选条件</span> : <span className="tag tag--muted">未启用筛选</span>}
        <button type="button" className="btn btn--sm btn--ghost" onClick={resetFilters} disabled={active === 0}>
          重置筛选
        </button>
        <span className="faint tiny">提示：出身地未知的干员仍可通过其他条件检索到</span>
      </div>
    </div>
  );
}
