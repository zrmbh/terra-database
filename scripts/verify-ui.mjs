/**
 * 开发期的 UI 冒烟检查（不参与构建，可删除）
 * 用法：先 `npm run preview -- --port 4173`，再 `node scripts/verify-ui.mjs`
 *
 * 检查项：控制台错误、页面崩溃、关键内容是否存在、地图标记数量、图表 canvas 数量。
 */
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173';
const SHOT_DIR = '.tmp/shots';
fs.mkdirSync(SHOT_DIR, { recursive: true });

const ROUTES = [
  { path: '/#/', name: 'home' },
  { path: '/#/statistics', name: 'statistics' },
  { path: '/#/operators', name: 'operators' },
  { path: '/#/operators/op-001', name: 'operator-detail' },
  { path: '/#/country/victoria', name: 'country-victoria' },
  { path: '/#/country/kjerag', name: 'country-kjerag' },
  { path: '/#/comparison?left=victoria&right=leithanien', name: 'comparison' },
  { path: '/#/main-story', name: 'main-story' },
  { path: '/#/about', name: 'about' },
  { path: '/#/nope', name: 'notfound' },
];

const browser = await chromium.launch({ channel: 'msedge' });
const context = await browser.newContext({ viewport: { width: 1500, height: 950 }, deviceScaleFactor: 1 });
const page = await context.newPage();

const problems = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') problems.push(`[console] ${msg.text()}`);
});
page.on('pageerror', (error) => problems.push(`[pageerror] ${error.message}`));

const results = [];

for (const route of ROUTES) {
  const before = problems.length;
  await page.goto(BASE + route.path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);

  const stats = await page.evaluate(() => ({
    title: document.title,
    h1: document.querySelector('h1')?.textContent?.trim().slice(0, 60) || '',
    canvases: document.querySelectorAll('canvas').length,
    markers: document.querySelectorAll('.map-pin').length,
    emptyCharts: [...document.querySelectorAll('.chart')].filter((el) => {
      const c = el.querySelector('canvas');
      return !c || c.width < 10 || c.height < 10;
    }).length,
    bodyText: document.body.innerText.length,
  }));

  await page.screenshot({ path: `${SHOT_DIR}/${route.name}.png`, fullPage: false });

  results.push({
    route: route.path,
    ...stats,
    newProblems: problems.slice(before),
  });
}

// 交互检查：地图标记 → 国家页；筛选；热力图切换
await page.goto(`${BASE}/#/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
const firstPinBox = await page.locator('.map-pin').first().boundingBox();
await page.mouse.click(firstPinBox.x + firstPinBox.width / 2, firstPinBox.y + 8);
await page.waitForTimeout(700);
const countryAfterClick = page.url();
const countryTitle = await page.locator('.country-hero__name').first().textContent().catch(() => null);

await page.goto(`${BASE}/#/operators`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.locator('.segmented__item', { hasText: '六维热力图' }).click();
await page.waitForTimeout(500);
const heatmapCells = await page.locator('.heatmap__cell').count();
await page.screenshot({ path: `${SHOT_DIR}/heatmap.png` });

await page.locator('.segmented__item', { hasText: '表格' }).click();
await page.waitForTimeout(400);
const tableRows = await page.locator('.data-table tbody tr').count();
await page.screenshot({ path: `${SHOT_DIR}/table.png` });

// 筛选：职业=近卫
await page.selectOption('select >> nth=1', '近卫');
await page.waitForTimeout(500);
const filteredText = await page.locator('.filter-summary').textContent();

await page.goto(`${BASE}/#/statistics`, { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
const statCanvases = await page.locator('canvas').count();
await page.screenshot({ path: `${SHOT_DIR}/statistics-full.png`, fullPage: true });

// 关键图表局部截图
await page.locator('.rating-matrix').first().screenshot({ path: `${SHOT_DIR}/matrix.png` });
const treemapPanel = page.locator('.panel').filter({ hasText: '国家 / 地区干员数' }).first();
await treemapPanel.screenshot({ path: `${SHOT_DIR}/treemap.png` });
const racePanel = page.locator('.panel').filter({ hasText: '种族分布（Top 16）' }).first();
await racePanel.screenshot({ path: `${SHOT_DIR}/race.png` });

await page.goto(`${BASE}/#/country/victoria`, { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
await page.locator('.rating-matrix').first().screenshot({ path: `${SHOT_DIR}/country-matrix.png` });
await page.screenshot({ path: `${SHOT_DIR}/country-full.png`, fullPage: true });

// 地图悬停信息卡
await page.goto(`${BASE}/#/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
const hoverPinBox = await page.locator('.map-pin').nth(9).boundingBox();
await page.mouse.move(hoverPinBox.x + hoverPinBox.width / 2, hoverPinBox.y + 8, { steps: 4 });
await page.waitForTimeout(500);
await page.screenshot({ path: `${SHOT_DIR}/map-hover.png` });

// 卡片视图 & 个体档案
await page.goto(`${BASE}/#/operators`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.screenshot({ path: `${SHOT_DIR}/operators-cards.png` });
await page.goto(`${BASE}/#/operators/op-100`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.screenshot({ path: `${SHOT_DIR}/archive-full.png`, fullPage: true });

await page.goto(`${BASE}/#/comparison?left=victoria&right=leithanien`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.screenshot({ path: `${SHOT_DIR}/comparison-full.png`, fullPage: true });

await browser.close();

console.log('\n=== 页面检查 ===');
for (const r of results) {
  console.log(
    `${r.route.padEnd(48)} canvas=${r.canvases} markers=${r.markers} emptyCharts=${r.emptyCharts} h1="${r.h1}"`
  );
  if (r.newProblems.length) r.newProblems.forEach((p) => console.log('   !! ' + p));
}
console.log('\n=== 交互检查 ===');
console.log('地图点击后 URL:', countryAfterClick, '| 国家页标题:', countryTitle?.trim());
console.log('热力图单元格数:', heatmapCells);
console.log('表格行数:', tableRows);
console.log('筛选后摘要:', filteredText?.replace(/\s+/g, ' ').trim());
console.log('统计页 canvas 数:', statCanvases);
console.log('\n=== 全部控制台错误 ===');
console.log(problems.length ? problems.join('\n') : '无');
