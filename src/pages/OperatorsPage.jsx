import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Pagination from '../components/common/Pagination.jsx';
import Notice from '../components/common/Notice.jsx';
import FilterPanel from '../components/operators/FilterPanel.jsx';
import OperatorCard from '../components/operators/OperatorCard.jsx';
import OperatorTable from '../components/operators/OperatorTable.jsx';
import OperatorHeatmap from '../components/operators/OperatorHeatmap.jsx';
import { ALL_OPERATORS, DATA_VERSION } from '../data/index.js';
import { useOperatorFilters } from '../hooks/useOperatorFilters.js';
import { EXAM_FIELDS } from '../data/mappings/ratings.js';

const VIEWS = [
  { key: 'card', label: '卡片', en: 'CARDS', pageSize: 24 },
  { key: 'table', label: '表格', en: 'TABLE', pageSize: 30 },
  { key: 'heatmap', label: '六维热力图', en: 'HEATMAP', pageSize: 40 },
];

const PAGE_SIZES = {
  card: [24, 48, 96],
  table: [30, 60, 120],
  heatmap: [40, 80, 160],
};

export default function OperatorsPage() {
  const [searchParams] = useSearchParams();
  const [view, setView] = useState('card');

  const initial = useMemo(
    () => ({
      profession: searchParams.get('profession') || '',
      origin: searchParams.get('origin') || '',
      rarity: searchParams.get('rarity') || '',
      faction: searchParams.get('faction') || '',
      q: searchParams.get('q') || '',
    }),
    [searchParams]
  );

  const state = useOperatorFilters({ source: ALL_OPERATORS, initial, initialPageSize: 24 });

  // 切换视图时调整每页数量
  useEffect(() => {
    const size = VIEWS.find((v) => v.key === view)?.pageSize || 24;
    state.setPageSize(size);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  const activeView = VIEWS.find((v) => v.key === view) || VIEWS[0];

  return (
    <div className="page">
      <PageHeader
        eyebrow="03 / OPERATORS"
        title="干员数据库"
        subtitle="OPERATOR DATABASE"
        desc={`收录 ${ALL_OPERATORS.length} 条干员记录，支持按星级、职业、性别、出身地、种族、所属势力组合筛选，并提供六项综合体检评价的个体档案与热力图查询。出身地未知的干员同样可以在这里检索到。`}
        meta={
          <>
            <span className="tag tag--accent">数据快照 {DATA_VERSION}</span>
            <span className="tag">记录 {ALL_OPERATORS.length}</span>
            <span className="tag">六项考核 {EXAM_FIELDS.length}</span>
          </>
        }
      />

      <Panel title="检索与筛选" en="SEARCH &amp; FILTER">
        <FilterPanel
          filters={state.filters}
          setFilter={state.setFilter}
          resetFilters={state.resetFilters}
          total={state.total}
          showing={state.pageItems.length}
        />
      </Panel>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            结果列表
            <span className="section__sub">RESULTS / {activeView.en}</span>
          </h2>
          <div className="row gap-8 wrap">
            <div className="segmented" role="tablist" aria-label="视图切换">
              {VIEWS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={view === item.key}
                  className={`segmented__item${view === item.key ? ' is-active' : ''}`}
                  onClick={() => setView(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {view === 'heatmap' ? (
          <Notice title="六维热力图说明">
            行代表干员，列代表六项考核，单元格颜色对应档案原始评级；悬停单元格可查看「干员 · 考核项目：原始评级」。
            颜色仅用于区分等级，评级之间并非等距。当前列表按筛选与排序结果分页显示，共 {state.total} 名干员。
          </Notice>
        ) : null}

        {state.total === 0 ? (
          <EmptyState
            title="没有符合条件的干员"
            action={
              <button type="button" className="btn btn--sm" onClick={state.resetFilters}>
                清空全部筛选条件
              </button>
            }
          >
            尝试减少筛选条件，或检查搜索关键词。
          </EmptyState>
        ) : view === 'card' ? (
          <div className="operator-grid">
            {state.pageItems.map((op) => (
              <OperatorCard key={op.id} operator={op} />
            ))}
          </div>
        ) : view === 'table' ? (
          <OperatorTable
            operators={state.pageItems}
            sort={state.filters.sort}
            onSortChange={(sort) => state.setFilter('sort', sort)}
          />
        ) : (
          <OperatorHeatmap
            operators={state.pageItems}
            sort={state.filters.sort}
            onSortChange={(sort) => state.setFilter('sort', sort)}
          />
        )}

        {state.total > 0 ? (
          <Pagination
            page={state.page}
            totalPages={state.totalPages}
            onChange={state.setPage}
            total={state.total}
            pageSize={state.pageSize}
            onPageSizeChange={state.setPageSize}
            pageSizes={PAGE_SIZES[view]}
          />
        ) : null}
      </section>
    </div>
  );
}
