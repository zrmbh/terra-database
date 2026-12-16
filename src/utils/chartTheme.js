/** ECharts 通用主题配置 */
export const CHART_TEXT = '#9aa9b6';
export const CHART_TEXT_DIM = '#6b7a88';
export const CHART_LINE = 'rgba(120, 168, 186, 0.18)';
export const CHART_BG = 'transparent';

/**
 * tooltip 定位：优先显示在光标上方；上方空间不足时翻到下方；
 * 左右边界也会自动收进视口，避免出现"贴着窗口顶部就看不见"的情况。
 * 注意：配合 appendToBody 使用，坐标与尺寸均以浏览器窗口为参照。
 */
export function tooltipPosition(point, params, dom, rect, size) {
  const [pointerX, pointerY] = point;
  const [contentW, contentH] = size.contentSize;
  const [viewW, viewH] = size.viewSize;

  const gap = 14;
  let x = pointerX + gap;
  let y = pointerY - contentH - gap;

  // 上方放不下 → 翻到光标下方
  if (y < 8) y = pointerY + 20;
  // 下方也放不下 → 贴住视口底部
  if (y + contentH > viewH - 8) y = Math.max(8, viewH - contentH - 8);
  // 右侧放不下 → 翻到光标左侧
  if (x + contentW > viewW - 8) x = Math.max(8, pointerX - contentW - gap);
  if (x < 8) x = 8;

  return [x, y];
}

export const TOOLTIP_STYLE = {
  backgroundColor: 'rgba(8, 14, 19, 0.96)',
  borderColor: 'rgba(79, 195, 217, 0.42)',
  borderWidth: 1,
  padding: [9, 12],
  textStyle: { color: '#dfe8ee', fontSize: 12, fontFamily: 'inherit' },
  extraCssText: 'box-shadow: 0 14px 34px -20px #000; border-radius: 2px; z-index: 3000;',
  // 挂到 body，避开面板的 overflow: hidden 裁切
  appendToBody: true,
  position: tooltipPosition,
};

export function axisLabelStyle(extra = {}) {
  return {
    color: CHART_TEXT_DIM,
    fontSize: 10,
    fontFamily: 'JetBrains Mono, Consolas, monospace',
    ...extra,
  };
}

export function valueAxis() {
  return {
    type: 'value',
    axisLine: { show: false },
    axisTick: { show: false },
    splitLine: { lineStyle: { color: CHART_LINE, type: 'dashed' } },
    axisLabel: axisLabelStyle(),
    minInterval: 1,
  };
}

export function categoryAxis(data, extra = {}) {
  return {
    type: 'category',
    data,
    axisLine: { lineStyle: { color: CHART_LINE } },
    axisTick: { show: false },
    axisLabel: axisLabelStyle({ color: CHART_TEXT, fontSize: 11 }),
    ...extra,
  };
}

export const GRID_DEFAULT = { top: 16, left: 8, right: 24, bottom: 8, containLabel: true };

/** 图表 tooltip 的标题格式 */
export function tooltipTitle(text) {
  return `<div style="font-size:12px;color:#eaf7fb;letter-spacing:.03em;margin-bottom:4px;">${text}</div>`;
}
