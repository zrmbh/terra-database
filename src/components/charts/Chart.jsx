import { useEffect, useRef } from 'react';
// 按需引入 ECharts 模块，控制打包体积（只用到条形、环形、矩形树图）
import * as echarts from 'echarts/core';
import { BarChart, PieChart, TreemapChart } from 'echarts/charts';
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  GraphicComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([
  BarChart,
  PieChart,
  TreemapChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  GraphicComponent,
  CanvasRenderer,
]);

/**
 * ECharts 封装：负责实例生命周期、尺寸响应与事件绑定。
 * option 由调用方通过 useMemo 生成，避免无谓的重绘。
 */
export default function Chart({ option, height, className = '', onEvents }) {
  const hostRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const chart = echarts.init(host, null, { renderer: 'canvas' });
    chartRef.current = chart;

    const resize = () => chart.resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    window.addEventListener('resize', resize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || !option) return;
    chart.setOption(option, { notMerge: true });
  }, [option]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || !onEvents) return undefined;
    const entries = Object.entries(onEvents).filter(([, handler]) => typeof handler === 'function');
    entries.forEach(([name, handler]) => chart.on(name, handler));
    return () => {
      entries.forEach(([name, handler]) => chart.off(name, handler));
    };
  }, [onEvents]);

  return <div ref={hostRef} className={`chart ${className}`} style={height ? { height } : undefined} />;
}
