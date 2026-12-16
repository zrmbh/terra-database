# TERRA DATABASE

**泰拉世界干员与国家数据可视化平台 · THE WORLD OF ARKNIGHTS**

以《明日方舟》虚构世界「泰拉」为研究对象的数字人文项目：整理国服干员档案数据，建立国家与地区交互地图、国家统一分析模板、干员数据库、六项综合体检评价可视化与国家比较系统。

> 本项目为非官方粉丝研究项目，仅用于数字人文课程教学与研究演示。《明日方舟》及其世界观、角色设定的权利归 Hypergryph（鹰角网络）所有。
> 数据快照：**2026-12-09（国服）**，共 **443** 条干员记录。

---

## 一、功能模块

| 模块 | 路由 | 说明 |
| --- | --- | --- |
| WORLD MAP | `#/` | 泰拉世界交互地图。悬停显示国家与干员人数，点击进入国家分析页；支持拖拽平移与滚轮缩放。 |
| STATISTICS | `#/statistics` | 全体干员整体统计：星级、职业、性别、种族、出身地（Treemap）与六项评价矩阵。 |
| OPERATORS | `#/operators` | 干员数据库：按代号搜索，按星级 / 职业 / 性别 / 出身地 / 种族 / 所属势力组合筛选，卡片 / 表格 / 六维热力图三种视图。 |
| OPERATOR ARCHIVE | `#/operators/:id` | 个体档案：完整字段与六项评级卡。 |
| COUNTRY | `#/country/:countryId` | 国家统一分析模板：基本信息、职业、星级、性别种族、六项评价、本地区干员、该地区的故事（SideStory / 插曲 / 故事集摘要）。 |
| COMPARISON | `#/comparison` | 国家数据比较：规模、职业（含占比差表）、星级、性别、种族、六项评价并列对比。 |
| MAIN STORY | `#/main-story` | 主线剧情档案：序章—EP17 的章节概要（社区整理，AI 生成，非官方）与可展开的核心剧情、关键人物、场景标签；保留「剧情关联地区」分布。 |
| ABOUT | `#/about` | 研究问题、数据来源、字段说明、统计口径、国家映射表与已知局限。 |

---

## 二、技术栈

- **React 19** + **Vite 8**
- **ECharts 6**（按需引入：Bar / Pie / Treemap）
- **React Router 7**：`HashRouter`，静态托管刷新无需 404 重写
- 构建时数据导入脚本（Node + `xlsx`）：从 Excel 生成 JSON
- 纯静态站点，无后端依赖，可直接部署 GitHub Pages

---

## 三、目录结构

```text
terra-database/
├─ data/
│  ├─ source/                    原始 Excel 数据（不修改）
│  └─ external/                  地图轮廓源数据（terra-atlas-cn 副本）
├─ scripts/
│  ├─ import-data.mjs            数据清洗 → src/data/generated/*.json
│  └─ inspect-xlsx.mjs           数据结构检查（字段、缺失、取值分布）
├─ public/
│  ├─ favicon.svg
│  └─ maps/terra-base.jpg        地图底图（设定集地图公开转载）
├─ src/
│  ├─ components/
│  │  ├─ common/                 AppShell、TopNav、Panel、StatCard、Pagination、Notice 等
│  │  ├─ charts/                 Chart 封装、DistributionBar、DonutChart、TreemapChart、GroupedBar、RatingMatrix、RatingLegend
│  │  ├─ map/                    TerraMap（自制示意底图 + SVG 交互标记 + 缩放拖拽）
│  │  └─ operators/              OperatorCard、OperatorTable、OperatorHeatmap、FilterPanel
│  ├─ data/
│  │  ├─ generated/              operators.json、dataset-meta.json（自动生成，勿手改）
│  │  ├─ maps/terra-geo.json     地块轮廓坐标（1280×822）
│  │  ├─ story/mainline.json     主线序章—EP17 章节概要（社区整理）
│  │  ├─ mappings/               countries / classes / stars / genders / ratings 配置
│  │  └─ index.js                数据入口与按出身地分类的干员集合
│  ├─ hooks/
│  │  └─ useOperatorFilters.js   筛选 + 排序 + 分页状态
│  ├─ pages/                     7 个页面 + 404
│  ├─ styles/                    tokens / base / layout / components / charts / map / pages
│  ├─ utils/
│  │  ├─ aggregate.js            全部聚合统计（口径唯一来源）
│  │  ├─ filter.js               筛选、排序、选项生成
│  │  ├─ chartTheme.js           ECharts 主题
│  │  ├─ color.js                颜色与对比度工具
│  │  └─ format.js               数字 / 百分比格式化
│  ├─ App.jsx                    HashRouter 挂载
│  ├─ AppRoutes.jsx              路由表（可复用于测试）
│  └─ main.jsx                   入口与全局样式
├─ index.html
├─ vite.config.js
├─ package.json
├─ .gitignore
└─ README.md
```

开发辅助脚本（可选，不参与构建）：

| 脚本 | 作用 |
| --- | --- |
| `npm run inspect` | 打印 Excel 字段结构与取值分布 |
| `npm run verify` | 用 Vite SSR 渲染全部页面，检查渲染异常与关键内容 |
| `npm run verify:ui` | 真实浏览器冒烟检查（需另行安装 Playwright 与本机 Chromium / Edge） |

---

## 四、本地运行

环境要求：Node.js ≥ 20.19 或 ≥ 22.12（Vite 8 的要求；开发时使用 Node 24）。

```bash
# 1. 安装依赖（在项目根目录）
npm install

# 2. 启动开发服务器
npm run dev
# 浏览器打开终端提示的地址，默认 http://localhost:5173

# 3. 生产构建（会自动先执行数据导入）
npm run build

# 4. 预览构建结果
npm run preview
```

常用脚本：

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 本地开发服务器（热更新） |
| `npm run build` | 数据导入 + 生产构建，输出到 `docs/` |
| `npm run preview` | 本地预览 `docs/` |
| `npm run data` | 只执行数据导入（Excel → JSON） |
| `npm run inspect` | 打印 Excel 字段结构与取值分布 |

---

## 五、数据更新流程

1. 用新版本 Excel 覆盖 `data/source/` 中的文件（保持字段列名不变）。
2. 运行 `npm run data`，脚本会：
   - 读取 `干员数据` 工作表；
   - 拆分多值字段（中文分号 `；`）；
   - 按 `src/data/mappings/countries.js` 解析出身地 → 国家 id；
   - 生成 `src/data/generated/operators.json` 与 `dataset-meta.json`；
   - 在终端打印记录总数、国家分布、未纳入原因与六项评级取值，便于核对。
3. 若出现新的国家或地区，在 `src/data/mappings/countries.js` 中新增配置即可（地图标记、国家页、比较页会自动生效）。
4. 若出现新的评级写法，在 `src/data/mappings/ratings.js` 中补充类别与颜色。

**不要**手工修改 `src/data/generated/` 下的 JSON，也不要修改 `data/source/` 中的原始 Excel。

---

## 六、统计口径（重要）

1. **一名干员一条记录**，异格形态按 Excel 实际记录独立成行，不合并。
2. **国家统计只包含出身地明确的干员**：出身地为「未知」「不明」「未公开」「未录入」、空白、或无法对应泰拉地图的文字（如自称的异世界大陆、与种族同名的表述、组织名「罗德岛」）一律不纳入，也不做任何推测分配。
3. 未纳入国家统计的干员**仍然保留**在全体数据库与整体统计中。
4. 当前数据：**443** 条记录中，**379** 条纳入国家/地区统计，**64** 条未纳入（缺失 8、状态不明 46、非国家实体 6、自称区域 4）。
5. 国家地图只显示有明确干员数据的 **20** 个国家/地区。
6. **出身地 ≠ 所属势力 ≠ 剧情关联地区**：三者分别用于国家统计、组织筛选与剧情检索，绝不混用。
7. 六项评级保留原始字符串（缺陷 / 普通 / 标准 / 优良 / 卓越 / `■■` / `-` / `——` / 复合标注），作为**有序分类变量**处理：
   - 条形图使用**绝对人数**，不转换为百分比；
   - 「■■」为档案保密标记，原样保留为独立类别，并置于最高评级位置；
   - 不计算平均分、不转换为分值、不假定等级等距；
   - 缺失值不计入任何评级，页面单独标注缺失人数。
8. 比较不同规模的国家时同时显示样本量；样本量 < 10 时给出谨慎解释提示。
9. 多值字段统计按干员去重，避免重复计数。

详细说明见网站「ABOUT / SOURCES」页面（`#/about`）。

---

## 七、地图说明

- **底图**：《大地巡旅》设定集「泰拉诸国行政概略图」的公开转载照片，经色彩与对比处理用于深色界面，文件位于 `public/maps/terra-base.jpg`。
- **国家轮廓**：18 个国家/地区的可点击轮廓依据该底图 1280×822 原生像素描摹，坐标数据来自开源项目 [HainaHuang729/terra-atlas-cn](https://github.com/HainaHuang729/terra-atlas-cn)（项目代码 MIT 许可；地图素材权利归原权利方），本地副本位于 `data/external/region-geometry.json`，渲染用精简数据在 `src/data/maps/terra-geo.json`。
- **无独立地块的地区**：龙门（炎境内城邦）与阿戈尔（深海文明）没有独立轮廓，以橙色点标记呈现，不虚构地理轮廓；阿戈尔的位置仅为示意。
- **国徽标记**：每个国家/地区的标记使用游戏内阵营纹章（官方原始图标，未改绘），取自 [Aceship/Arknight-Images](https://github.com/Aceship/Arknight-Images) 的 factions 图标库，本地文件在 `public/icons/insignia/`；卡兹戴尔为 terra-atlas-cn 描摹的透明矢量 `kazdel.svg`；阿戈尔使用深海猎人纹章示意（官方未公开其固定地理位置）。
- **标签坐标**：`src/data/mappings/countries.js` 中的 `map.x` / `map.y`（1280×822 坐标系）决定徽标与名称位置，`map.geo` 指向地块 id。
- **非精确行政边界**：轮廓在文字、纹章遮挡处做了插值补线，仅用于「按国家浏览干员数据」的交互索引，不用于判断疆界或移动城市坐标。
- **替换底图**：若换成更清晰的素材，需保持 1280×822 尺寸并重新校准 `terra-geo.json` 与标签坐标，否则轮廓会错位。

> 站内 ABOUT 页（`#/about`）同样列出了底图、轮廓与许可的完整来源。

## 八、部署到 GitHub Pages

项目已按静态托管要求配置：

- `vite.config.js` 中 `base: './'`，可部署到 `https://用户名.github.io/仓库名/` 任意子路径；
- 路由使用 `HashRouter`（URL 形如 `#/country/victoria`），刷新页面不会 404，无需额外的 404 文件；
- `npm run build` 的产物输出到 **`docs/`**，该目录已随项目交付；**不需要**隐藏文件夹 `.github`，也不依赖 GitHub Actions。

### 方式 A：网页上传（不用装 Git，推荐）

1. 新建一个 Public 仓库（不要勾选 README / .gitignore）；
2. 用仓库页的 **Add file → Upload files** 上传项目文件（分批拖入即可）：
   - 第一批：`docs`、`data`、`public`、`scripts` 与根目录文件（`index.html`、`package.json`、`package-lock.json`、`README.md`、`vite.config.js`）；
   - 第二批：`src`；
   - **不要上传** `node_modules`、旧的 `dist`、`terra-database.zip`；`.gitignore` 是隐藏文件，上传时被提示 "This file is hidden" 直接跳过即可，不影响部署；
   - 每次上传后填提交说明并 Commit changes；
3. 仓库 **Settings → Pages → Build and deployment**：**Source** 选 **Deploy from a branch**，**Branch** 选 `main`，目录选 **`/docs`**，点 **Save**；
4. 等 1–2 分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。

### 方式 B：本地 Git 推送（可选）

```bash
git init
git add .
git commit -m "Initial commit: TERRA DATABASE"
git branch -M main
git remote add origin https://github.com/<用户名>/<仓库名>.git
git push -u origin main
```

推送后在 Pages 中同样选择 `Deploy from a branch` → `main` → `/docs`。以后修改后重新执行 `npm run build`（生成新的 `docs/`），再提交推送即可。

> 注意：本项目不包含任何账号、Token 或密钥。

---

## 九、已知局限与后续改进

- 地图为自制示意图，方位为简化表达；如需精确地理关系，应替换为有明确授权的地图素材并同步坐标。
- 未收录干员头像 / 立绘，个体档案以字段与评级卡呈现（规避素材与版权问题）。
- 主线剧情摘要来自社区仓库 [littlepangding/arknights_lore_wiki_lib](https://github.com/littlepangding/arknights_lore_wiki_lib/tree/main/kb/summaries/events) 的 AI 生成摘要（model: gemini-3-pro/flash-preview，生成于 2026-05-10/11），非官方原文，第 3 章以后尚未逐章对照原文；活动、插曲、别传与出场统计待补充。
- 复合评级（如「普通/■■」）与「-」「——」样本极少，跨地区比较时会出现空档，需结合原始档案解读。
- 数据为静态快照，新干员需要重新运行 `npm run data`。
- 尚未做自动化单元测试；核心统计逻辑集中于 `src/utils/aggregate.js`，便于后续补测。

---

## 十、交付状态

**已完成并验证**

- 数据导入：443 条记录、17 字段解析正确；国家映射 379 / 未纳入 64 与数据说明一致（缺失 8、状态不明 46、非国家实体 6、自称区域 4）。
- 生产构建成功（`npm run build`），产物约 1.18 MB（gzip 约 337 KB）。
- 国家页「该地区的故事」：71 个活动摘要（SideStory / 插曲 51 个 + 故事集 20 个）按「故事主要发生地区」归入国家（10 个跨地区故事未归类，2 个 2026-05 之后的活动未收录），数据在 `src/data/story/events.json`。
- 主线档案：序章—EP17 共 18 章的章节概要、核心剧情、关键人物、场景标签已接入 `#/main-story`；数据文件 `src/data/story/mainline.json`，来源与性质已在页面标注。
- 地图改造：设定集底图（1280×822，经色彩处理）+ 18 个描摹国土轮廓 + 20 个地区徽标；龙门、阿戈尔为点标记；悬停高亮、点击跳转、按钮缩放均已在 Edge 中验证。
- 浏览器实际渲染检查通过（Edge / Chromium 1500×950）：10 条路由均无控制台错误；20 个国家标记正常渲染；首页 1 个图表、统计页 7 个图表、国家页 5 个图表、比较页 6 个图表均成功绘制；地图标记点击可跳转国家页；表格 30 行/页、热力图 240 格/页；按职业筛选（近卫）命中 88 条。
- `npm run verify`（SSR 渲染）覆盖 12 条路由，包括无效国家、无效干员与 404 分支。

**尚未验证**

- 移动端小屏（≤ 720px）的逐机型视觉检查：已设置响应式断点，但未做真机测试。
- Safari / Firefox 下的字体与动画渲染差异。
- 鼠标滚轮缩放与拖拽平移已在浏览器中人工确认功能，但未做自动化断言。

**可后续改进**

- 数据导入脚本增加字段校验与数据 diff 报告（新增 / 删除 / 修改了哪些干员）。
- 增加 Vitest 单元测试，覆盖 `src/utils/aggregate.js` 的统计口径。
- 接入剧情数据后补全 MAIN STORY 模块。
- 路由级 code splitting，进一步减小首屏体积。

---

## 十一、许可证与声明

代码部分可自由用于学习与非商业研究；干员档案数据的整理来源为 PRTS、ArknightsGameData（Kengxxiao）与 BWiki，详见站内 ABOUT 页面。游戏相关内容版权归 Hypergryph 所有。
