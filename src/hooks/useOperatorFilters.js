import { useCallback, useEffect, useMemo, useState } from 'react';
import { EMPTY_FILTERS, filterOperators } from '../utils/filter.js';

/**
 * 干员筛选 + 分页状态管理。
 * @param {object} options.initial 初始筛选条件
 * @param {number} options.initialPageSize 初始每页数量
 * @param {Array} options.source 数据源（默认全体干员）
 */
export function useOperatorFilters({ initial = {}, initialPageSize = 24, source } = {}) {
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, ...initial });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const filtered = useMemo(() => filterOperators(source || [], filters), [source, filters]);

  // 筛选条件变化时回到第一页
  useEffect(() => {
    setPage(1);
  }, [filters, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({ ...EMPTY_FILTERS });
  }, []);

  return {
    filters,
    setFilter,
    setFilters,
    resetFilters,
    filtered,
    pageItems,
    page: safePage,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    total: filtered.length,
  };
}
