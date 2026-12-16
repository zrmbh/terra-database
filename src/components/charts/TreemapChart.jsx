import { useMemo } from 'react';
import Chart from './Chart.jsx';
import { TOOLTIP_STYLE, tooltipTitle } from '../../utils/chartTheme.js';
import { formatPercent } from '../../utils/format.js';

/**
 * 出身地 / 国家矩形树图（Treemap）
 * props.items [{ id, label, en, count, color? }]
 * props.onItemClick(item)
 */
export default function TreemapChart({ items = [], total = 0, height = 320, onItemClick }) {
  const option = useMemo(() => {
    const max = Math.max(...items.map((i) => i.count), 1);
    return {
      tooltip: {
        ...TOOLTIP_STYLE,
        formatter: (p) => {
          const item = p.data?.raw;
          if (!item) return '';
          return `${tooltipTitle(item.label)}
            <div style="display:flex;justify-content:space-between;gap:18px;">
              <span style="color:#6b7a88;font-size:11px;">干员人数</span>
              <span style="color:#eaf7fb;font-family:monospace;">${item.count} 人</span>
            </div>
            <div style="display:flex;justify-content:space-between;gap:18px;">
              <span style="color:#6b7a88;font-size:11px;">占纳入国家统计</span>
              <span style="color:#eaf7fb;font-family:monospace;">${formatPercent(item.count, total)}</span>
            </div>
            <div style="margin-top:6px;font-size:10px;color:#6b7a88;">点击查看国家分析</div>`;
        },
      },
      series: [
        {
          type: 'treemap',
          roam: false,
          nodeClick: false,
          breadcrumb: { show: false },
          width: '100%',
          height: '100%',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          itemStyle: { borderColor: '#080d12', borderWidth: 6, gapWidth: 2 },
          label: {
            show: true,
            formatter: (p) => {
              const item = p.data?.raw;
              if (!item) return '';
              return `{n|${item.label}}\n{c|${item.count}}`;
            },
            rich: {
              n: { fontSize: 12, color: '#dff7ff', fontWeight: 600, lineHeight: 18, padding: [0, 0, 0, 6] },
              c: {
                fontSize: 15,
                fontFamily: 'JetBrains Mono, Consolas, monospace',
                color: '#8df0ff',
                lineHeight: 18,
                padding: [0, 0, 0, 6],
              },
            },
          },
          upperLabel: { show: false },
          data: items.map((item) => {
            const ratio = item.count / max;
            // 用同色相的深浅区分数量级，避免彩虹色；深底配亮字保证可读性
            return {
              name: item.label,
              value: item.count,
              raw: item,
              itemStyle: {
                color: `rgba(31, 92, 110, ${(0.28 + ratio * 0.62).toFixed(2)})`,
                borderColor: '#080d12',
              },
            };
          }),
        },
      ],
      animationDuration: 420,
    };
  }, [items, total]);

  const events = useMemo(
    () =>
      onItemClick
        ? {
            click: (params) => {
              const item = params?.data?.raw;
              if (item) onItemClick(item);
            },
          }
        : undefined,
    [onItemClick]
  );

  return <Chart option={option} height={height} onEvents={events} />;
}
