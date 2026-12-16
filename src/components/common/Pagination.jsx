/** 分页控件 */
export default function Pagination({ page, totalPages, onChange, total, pageSize, onPageSizeChange, pageSizes = [24, 48, 96] }) {
  const pages = [];
  const push = (value) => {
    if (!pages.includes(value)) pages.push(value);
  };
  push(1);
  for (let i = page - 1; i <= page + 1; i += 1) {
    if (i > 1 && i < totalPages) push(i);
  }
  if (totalPages > 1) push(totalPages);
  pages.sort((a, b) => a - b);

  const rendered = [];
  pages.forEach((value, index) => {
    const prev = pages[index - 1];
    if (prev && value - prev > 1) {
      rendered.push(
        <span key={`gap-${value}`} className="faint" style={{ padding: '0 4px' }}>
          ···
        </span>
      );
    }
    rendered.push(
      <button
        key={value}
        type="button"
        className={`pagination__page${value === page ? ' is-active' : ''}`}
        onClick={() => onChange(value)}
        aria-current={value === page ? 'page' : undefined}
      >
        {value}
      </button>
    );
  });

  return (
    <div className="pagination">
      <div className="row gap-12 wrap">
        <span>
          共 {total} 条 · 第 {page} / {totalPages} 页
        </span>
        {onPageSizeChange ? (
          <label className="row gap-4" style={{ fontSize: 11 }}>
            每页
            <select
              className="select"
              style={{ width: 'auto', padding: '3px 24px 3px 8px', backgroundPosition: 'calc(100% - 12px) 10px, calc(100% - 7px) 10px' }}
              value={pageSize}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
            >
              {pageSizes.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
      <div className="pagination__pages">
        <button type="button" className="pagination__page" onClick={() => onChange(Math.max(1, page - 1))} disabled={page <= 1}>
          ‹
        </button>
        {rendered}
        <button
          type="button"
          className="pagination__page"
          onClick={() => onChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
        >
          ›
        </button>
      </div>
    </div>
  );
}
