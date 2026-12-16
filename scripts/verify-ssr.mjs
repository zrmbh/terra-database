/**
 * 开发期的页面渲染冒烟检查（不参与构建，可删除）
 * 用 Vite 的 SSR 加载器渲染真实 React 组件树，捕获渲染期异常与关键内容缺失。
 *
 * 运行：node scripts/verify-ssr.mjs
 */
import { createServer } from 'vite';

const ROUTES = [
  { path: '/', name: '首页', expect: ['TERRA DATABASE', '泰拉世界地图', '地区干员人数', '六项综合体检评价'] },
  { path: '/statistics', name: '整体统计', expect: ['整体数据统计', '星级构成', '出身地分布', '种族分布'] },
  { path: '/operators', name: '干员数据库', expect: ['干员数据库', '检索与筛选', '命中'] },
  { path: '/operators/op-001', name: '个体档案', expect: ['基本信息', '六项综合体检评价', 'Lancet-2'] },
  { path: '/country/victoria', name: '国家页（维多利亚）', expect: ['维多利亚', '职业构成', '六项综合体检评价', '本地区干员'] },
  { path: '/country/sami', name: '国家页（小样本萨米）', expect: ['萨米', '样本量较小'] },
  { path: '/comparison?left=victoria&right=leithanien', name: '国家比较', expect: ['国家数据比较', '职业分布对比', '六项综合体检评价对比'] },
  { path: '/main-story', name: '主线档案', expect: ['主线剧情档案', '剧情关联地区分布', '数据来源与口径', '黑暗时代·上', '相变临界'] },
  { path: '/about', name: '关于/来源', expect: ['关于本项目', '数据来源与版本', '国家 / 地区映射表'] },
  { path: '/country/not-a-country', name: '无效国家', expect: ['NO REGION'] },
  { path: '/operators/op-999', name: '无效干员', expect: ['NO RECORD'] },
  { path: '/unknown-route', name: '404', expect: ['404', '档案索引不存在'] },
];

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { renderRoute } = await vite.ssrLoadModule('/scripts/ssr-entry.jsx');

let failures = 0;

for (const route of ROUTES) {
  try {
    const html = renderRoute(route.path);
    const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const missing = route.expect.filter((keyword) => !text.includes(keyword));
    const status = missing.length === 0 ? 'OK  ' : 'FAIL';
    if (missing.length) failures += 1;
    console.log(
      `${status} ${route.path.padEnd(44)} 长度=${String(html.length).padStart(6)}` +
        (missing.length ? ` 缺少：${missing.join('、')}` : '')
    );
  } catch (error) {
    failures += 1;
    console.log(`FAIL ${route.path.padEnd(44)} 渲染异常：${error.message}`);
    if (process.env.VERBOSE) console.log(error.stack);
  }
}

await vite.close();
console.log(failures === 0 ? '\n全部页面渲染通过' : `\n有 ${failures} 个页面存在问题`);
process.exit(failures === 0 ? 0 : 1);
