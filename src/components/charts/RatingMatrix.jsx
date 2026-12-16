import { useMemo } from 'react';
import Chart from './Chart.jsx';
import { EXAM_FIELDS } from '../../data/mappings/ratings.js';
import { CHART_TEXT, CHART_TEXT_DIM, TOOLTIP_STYLE, axisLabelStyle } from '../../utils/chartTheme.js';
import { contrastText } from '../../utils/color.js';
import { formatPercent } from '../../utils/format.js';

/** 少于此人数的评级段不显示段内数字（宽度不足），仍可通过悬停查看 */
const MIN_LABEL_COUNT = 3;

/**
 * 六项综合体检评价 · 绝对人数堆叠条形图矩阵
 *
 * 数据口径：
 * - 条形长度 = 获得该评级的干员人数（绝对人数，不是百分比）。
 * - 六项共用同一评级颜色映射；「■■」「——」「-」与复合评级均按原始值作为独立类别。
 * - 缺失值不计入任何评级；缺失人数在组件下方单独说明。
 * - 不计算平均分，不假定评级等距。
 */
export default function RatingMatrix({ distributions, height = 344, showMissing = true, compact = false }) {
  const { option, categories, missingByField } = useMemo(() => {
    // 出现过的评级类别（跨六项取并集），按 order 升序 → 堆叠时最高评级在右端
    const keyMap = new Map();
    for (const field of EXAM_FIELDS) {
      const dist = distributions?.[field.key];
      for (const row of dist?.rows || []) {
        if (!keyMap.has(row.key)) keyMap.set(row.key, row);
      }
    }
    const cats = [...keyMap.values()].sort((a, b) => a.order - b.order);

    const rows = EXAM_FIELDS.map((field) => {
      const dist = distributions?.[field.key];
      const map = new Map((dist?.rows || []).map((r) => [r.key, r.count]));
      return { field, dist, map };
    });

    const series = cats.map((cat) => ({
      name: cat.key,
      type: 'bar',
      stack: 'exam',
      barWidth: compact ? '46%' : '52%',
      itemStyle: { color: cat.color },
      emphasis: { focus: 'series' },
      label: {
        show: true,
        position: 'inside',
        color: contrastText(cat.color),
        fontFamily: 'JetBrains Mono, Consolas, monospace',
        fontSize: 10,
        lineHeight: 14,
        // 极小人数（1—2 人）的段宽度不足以容纳文字，交给 tooltip 显示，避免标签互相覆盖
        formatter: ({ value }) => (value >= MIN_LABEL_COUNT ? String(value) : ''),
      },
      labelLayout: { hideOverlap: true },
      data: rows.map((row) => {
        const count = row.map.get(cat.key) || 0;
        return count > 0 ? count : null;
      }),
    }));

    const missing = EXAM_FIELDS.map((field) => ({
      key: field.key,
      label: field.short,
      missing: distributions?.[field.key]?.missing || 0,
      valid: distributions?.[field.key]?.valid || 0,
    }));

    // x 轴上限：按最大有效样本量收紧刻度，使条形尽量占满画布（小人数段也更清楚）
    const rawMax = Math.max(1, ...missing.map((m) => m.valid));
    const step = rawMax > 200 ? 50 : rawMax > 80 ? 20 : 10;
    const axisMax = Math.ceil((rawMax * 1.04) / step) * step;

    const totalMissing = missing.reduce((acc, item) => acc + item.missing, 0);

    const option = {
      grid: {
        top: 8,
        left: 4,
        right: compact ? 16 : 28,
        bottom: 4,
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(79,195,217,0.06)' } },
        ...TOOLTIP_STYLE,
        formatter: (params) => {
          const list = (Array.isArray(params) ? params : [params]).filter((p) => p.value > 0);
          if (!list.length) return '';
          const fieldLabel = list[0]?.axisValue;
          const field = EXAM_FIELDS.find((f) => f.short === fieldLabel);
          const dist = field ? distributions?.[field.key] : null;
          const valid = dist?.valid || 0;
          const rowsHtml = list
            .slice()
            .reverse()
            .map(
              (p) =>
                `<div style="display:flex;justify-content:space-between;gap:20px;line-height:1.85;">
                  <span style="display:flex;align-items:center;gap:6px;color:${CHART_TEXT_DIM};font-size:11px;">
                    <i style="width:7px;height:7px;background:${p.color};display:inline-block;"></i>${p.seriesName}
                  </span>
                  <span style="color:#eaf7fb;font-family:monospace;">${p.value} 人${
                    valid ? `<span style="color:${CHART_TEXT_DIM};"> · ${formatPercent(p.value, valid)}</span>` : ''
                  }</span>
                </div>`
            )
            .join('');
          const foot = dist
            ? `<div style="margin-top:6px;padding-top:5px;border-top:1px solid rgba(120,168,186,0.16);font-size:10px;color:${CHART_TEXT_DIM};">
                有效评价 ${dist.valid} 人${dist.missing ? ` · 缺失 ${dist.missing} 人` : ''}</div>`
            : '';
          return `<div style="font-size:12px;color:#eaf7fb;margin-bottom:4px;">${fieldLabel}</div>${rowsHtml}${foot}`;
        },
      },
      xAxis: {
        type: 'value',
        max: axisMax,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: 'rgba(120,168,186,0.12)', type: 'dashed' } },
        axisLabel: axisLabelStyle(),
        minInterval: 1,
      },
      yAxis: {
        type: 'category',
        inverse: true,
        data: EXAM_FIELDS.map((f) => f.short),
        axisLine: { lineStyle: { color: 'rgba(120,168,186,0.18)' } },
        axisTick: { show: false },
        axisLabel: axisLabelStyle({
          color: CHART_TEXT,
          fontSize: compact ? 10.5 : 11.5,
          fontFamily: 'inherit',
          margin: 12,
        }),
      },
      series,
      animationDuration: 460,
    };

    return { option, categories: cats, missingByField: missing, totalMissing };
  }, [distributions, compact]);

  return (
    <div className="rating-matrix">
      <Chart option={option} height={height} />
      {showMissing ? (
        <div className="chart-panel__foot" style={{ fontSize: 10.5 }}>
          <span>条形长度＝该评级的人数（绝对人数，非百分比）；少于 3 人的评级段不标注数字，可悬停查看</span>
          <span>
            {missingByField.every((m) => m.missing === 0)
              ? '六项均无缺失值'
              : `缺失值（不计入任何评级）：${missingByField
                  .filter((m) => m.missing > 0)
                  .map((m) => `${m.label} ${m.missing} 人`)
                  .join(' · ')}`}
          </span>
        </div>
      ) : null}
    </div>
  );
}
