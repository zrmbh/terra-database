import { useMemo } from 'react';
import Chart from './Chart.jsx';
import { CHART_TEXT_DIM, TOOLTIP_STYLE, tooltipTitle } from '../../utils/chartTheme.js';
import { formatPercent } from '../../utils/format.js';

/**
 * 环形分布图（星级 / 性别等）
 * props.items [{ label, count, color }]
 */
export default function DonutChart({
  items = [],
  total = 0,
  centerLabel = '样本',
  height = 260,
  onItemClick,
  legendPosition = 'right',
}) {
  const option = useMemo(() => {
    const sum = total || items.reduce((acc, item) => acc + item.count, 0);
    return {
      tooltip: {
        trigger: 'item',
        ...TOOLTIP_STYLE,
        formatter: (p) =>
          `${tooltipTitle(p.name)}<div style="display:flex;justify-content:space-between;gap:18px;">
            <span style="color:${CHART_TEXT_DIM};font-size:11px;">干员人数</span>
            <span style="color:#eaf7fb;font-family:monospace;">${p.value} 人</span></div>
          <div style="display:flex;justify-content:space-between;gap:18px;">
            <span style="color:${CHART_TEXT_DIM};font-size:11px;">占比</span>
            <span style="color:#eaf7fb;font-family:monospace;">${formatPercent(p.value, sum)}</span></div>`,
      },
      legend: {
        show: false,
      },
      series: [
        {
          type: 'pie',
          radius: ['56%', '80%'],
          center: ['50%', '50%'],
          avoidLabelOverlap: true,
          padAngle: 1.2,
          itemStyle: { borderColor: '#080d12', borderWidth: 1 },
          label: { show: false },
          labelLine: { show: false },
          emphasis: {
            scale: true,
            scaleSize: 4,
            itemStyle: { shadowBlur: 18, shadowColor: 'rgba(79,195,217,0.35)' },
          },
          data: items.map((item) => ({
            name: item.label,
            value: item.count,
            itemStyle: { color: item.color || '#4fc3d9' },
          })),
        },
      ],
      graphic: [
        {
          type: 'text',
          left: 'center',
          top: 'center',
          silent: true,
          style: {
            text: `{v|${sum}}\n{l|${centerLabel}}`,
            textAlign: 'center',
            rich: {
              v: {
                fill: '#eaf7fb',
                fontSize: 26,
                fontWeight: 600,
                fontFamily: 'JetBrains Mono, Consolas, monospace',
                lineHeight: 30,
                align: 'center',
              },
              l: {
                fill: CHART_TEXT_DIM,
                fontSize: 9.5,
                fontFamily: 'JetBrains Mono, Consolas, monospace',
                lineHeight: 16,
                align: 'center',
              },
            },
          },
        },
      ],
      animationDuration: 480,
    };
  }, [items, total, centerLabel]);

  const legendItems = items;

  return (
    <div className={`donut-wrap donut-wrap--${legendPosition}`}>
      <Chart
        option={option}
        height={height}
        onEvents={
          onItemClick
            ? {
                click: (params) => {
                  const item = items.find((i) => i.label === params.name);
                  if (item) onItemClick(item);
                },
              }
            : undefined
        }
      />
      <ul className="donut-legend">
        {legendItems.map((item) => (
          <li key={item.label} className="donut-legend__item">
            <span className="legend__swatch" style={{ background: item.color }} />
            <span className="donut-legend__label">{item.label}</span>
            <span className="donut-legend__value">
              {item.count}
              <em>{formatPercent(item.count, total || legendItems.reduce((a, b) => a + b.count, 0))}</em>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
