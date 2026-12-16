import { useMemo } from 'react';
import Chart from './Chart.jsx';
import { CHART_TEXT, CHART_TEXT_DIM, TOOLTIP_STYLE, axisLabelStyle, tooltipTitle } from '../../utils/chartTheme.js';
import { formatPercent } from '../../utils/format.js';

/**
 * 横向条形分布图（人数 + 占比）
 *
 * props.items        [{ label, count, color? }]
 * props.total        样本量，用于计算占比
 * props.compareItems 可选的第二组数据（与 items 同 label），用于「当前样本 vs 全体」对比
 * props.onItemClick(item)
 */
export default function DistributionBar({
  items = [],
  total,
  compareItems = null,
  compareLabel = '全体干员',
  currentLabel = '当前样本',
  height = 280,
  onItemClick,
  maxItems,
  showPercent = true,
  labelWidth,
  color = '#4fc3d9',
}) {
  const rows = useMemo(() => (maxItems ? items.slice(0, maxItems) : items), [items, maxItems]);

  const option = useMemo(() => {
    const ordered = rows.slice().reverse();
    const labels = ordered.map((r) => r.label);
    const values = ordered.map((r) => r.count);
    const compareMap = new Map((compareItems || []).map((r) => [r.label, r.count]));
    const hasCompare = Boolean(compareItems);

    const series = [];

    if (hasCompare) {
      series.push({
        name: compareLabel,
        type: 'bar',
        barMaxWidth: 11,
        barGap: '22%',
        itemStyle: { color: 'rgba(150, 185, 200, 0.3)' },
        emphasis: { itemStyle: { color: 'rgba(180, 215, 230, 0.5)' } },
        data: ordered.map((r) => compareMap.get(r.label) || 0),
        label: { show: false },
        z: 2,
      });
    }

    series.push({
      name: hasCompare ? currentLabel : '人数',
      type: 'bar',
      barMaxWidth: hasCompare ? 11 : 15,
      barGap: '22%',
      data: ordered.map((r) => ({
        value: r.count,
        itemStyle: {
          color: r.color || color,
          borderRadius: [0, 1, 1, 0],
        },
      })),
      itemStyle: { borderRadius: [0, 1, 1, 0] },
      label: {
        show: true,
        position: 'right',
        distance: 6,
        color: CHART_TEXT,
        fontFamily: 'JetBrains Mono, Consolas, monospace',
        fontSize: 10.5,
        formatter: ({ dataIndex }) => {
          const row = ordered[dataIndex];
          if (!row) return '';
          return showPercent && total ? `${row.count} · ${formatPercent(row.count, total)}` : `${row.count}`;
        },
      },
      z: 3,
    });

    return {
      grid: { top: 6, left: 4, right: showPercent ? 96 : 44, bottom: 2, containLabel: true },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(79,195,217,0.06)' } },
        ...TOOLTIP_STYLE,
        formatter: (params) => {
          const list = Array.isArray(params) ? params : [params];
          const name = list[0]?.axisValue ?? '';
          const row = rows.find((r) => r.label === name);
          const body = list
            .map((p) => {
              const share = total ? formatPercent(p.value || 0, total) : '';
              return `<div style="display:flex;justify-content:space-between;gap:18px;line-height:1.8;">
                <span style="color:${CHART_TEXT_DIM};font-size:11px;">${p.seriesName}</span>
                <span style="color:#eaf7fb;font-family:monospace;">${p.value} 人${
                  share ? `<span style="color:${CHART_TEXT_DIM};"> · ${share}</span>` : ''
                }</span>
              </div>`;
            })
            .join('');
          const extra =
            row?.color && !hasCompare
              ? ''
              : '';
          return tooltipTitle(name) + body + extra;
        },
      },
      xAxis: {
        type: 'value',
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: 'rgba(120,168,186,0.14)', type: 'dashed' } },
        axisLabel: axisLabelStyle(),
        minInterval: 1,
      },
      yAxis: {
        type: 'category',
        data: labels,
        axisLine: { lineStyle: { color: 'rgba(120,168,186,0.18)' } },
        axisTick: { show: false },
        axisLabel: axisLabelStyle({
          color: CHART_TEXT,
          fontSize: 11,
          fontFamily: 'inherit',
          width: labelWidth || 96,
          overflow: 'truncate',
        }),
      },
      series,
      animationDuration: 420,
    };
  }, [rows, compareItems, total, showPercent, compareLabel, currentLabel, labelWidth, color]);

  const events = useMemo(
    () =>
      onItemClick
        ? {
            click: (params) => {
              const label = params?.axisValue ?? params?.name;
              const row = rows.find((r) => r.label === label);
              if (row) onItemClick(row);
            },
          }
        : undefined,
    [onItemClick, rows]
  );

  return <Chart option={option} height={height} onEvents={events} />;
}
