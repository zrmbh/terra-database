import { useMemo } from 'react';
import Chart from './Chart.jsx';
import { CHART_TEXT, CHART_TEXT_DIM, TOOLTIP_STYLE, axisLabelStyle, tooltipTitle } from '../../utils/chartTheme.js';
import { formatPercent } from '../../utils/format.js';

/**
 * 双系列分组横向条形图（用于国家之间的并列比较）
 * props.labels   ['近卫', '术师', ...]
 * props.seriesA  { name, color, values: number[], sample }
 * props.seriesB  { name, color, values: number[], sample }
 */
export default function GroupedBar({ labels = [], seriesA, seriesB, height = 300, labelWidth = 96, unit = '人' }) {
  const option = useMemo(() => {
    const ordered = labels.slice().reverse();
    const valuesFor = (series) => labels.map((label, index) => series?.values?.[index] ?? 0).reverse();

    const makeSeries = (series, color, legendLabel) => ({
      name: series?.name || legendLabel,
      type: 'bar',
      barMaxWidth: 12,
      barGap: '20%',
      itemStyle: { color, borderRadius: [0, 1, 1, 0] },
      emphasis: { itemStyle: { color } },
      data: valuesFor(series),
      label: {
        show: true,
        position: 'right',
        distance: 4,
        color: CHART_TEXT,
        fontFamily: 'JetBrains Mono, Consolas, monospace',
        fontSize: 10,
        formatter: ({ value }) => (value > 0 ? `${value}` : ''),
      },
    });

    return {
      grid: { top: 6, left: 4, right: 42, bottom: 2, containLabel: true },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(79,195,217,0.06)' } },
        ...TOOLTIP_STYLE,
        formatter: (params) => {
          const list = Array.isArray(params) ? params : [params];
          const name = list[0]?.axisValue ?? '';
          const body = list
            .map((p, index) => {
              const sample = index === 0 ? seriesA?.sample : seriesB?.sample;
              const share = sample ? formatPercent(p.value || 0, sample) : '';
              return `<div style="display:flex;justify-content:space-between;gap:18px;line-height:1.85;">
                <span style="display:flex;align-items:center;gap:6px;color:${CHART_TEXT_DIM};font-size:11px;">
                  <i style="width:7px;height:7px;background:${p.color};display:inline-block;"></i>${p.seriesName}
                </span>
                <span style="color:#eaf7fb;font-family:monospace;">${p.value} ${unit}${
                  share ? `<span style="color:${CHART_TEXT_DIM};"> · ${share}</span>` : ''
                }</span>
              </div>`;
            })
            .join('');
          return tooltipTitle(name) + body;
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
        data: ordered,
        axisLine: { lineStyle: { color: 'rgba(120,168,186,0.18)' } },
        axisTick: { show: false },
        axisLabel: axisLabelStyle({
          color: CHART_TEXT,
          fontSize: 11,
          fontFamily: 'inherit',
          width: labelWidth,
          overflow: 'truncate',
        }),
      },
      series: [makeSeries(seriesA, seriesA?.color || '#4fc3d9', 'A'), makeSeries(seriesB, seriesB?.color || '#d8973c', 'B')],
      animationDuration: 420,
    };
  }, [labels, seriesA, seriesB, labelWidth, unit]);

  return <Chart option={option} height={height} />;
}
