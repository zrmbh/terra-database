import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import Notice from '../components/common/Notice.jsx';
import { DATASET_META, DATA_VERSION } from '../data/index.js';
import { COUNTRIES, UNMAPPED_CATEGORY_LABELS } from '../data/mappings/countries.js';
import { RATINGS } from '../data/mappings/ratings.js';
import { OVERALL, countryAggregate } from '../utils/aggregate.js';
import MAINLINE from '../data/story/mainline.json';
import STORY_EVENTS from '../data/story/events.json';

const STORY_META = { ...MAINLINE.meta, ...STORY_EVENTS.meta };

const FIELDS = [
  { name: '干员代号', use: '主键；异格以括号后缀区分形态，独立成行' },
  { name: '星级', use: '1—6 星稀有度；用于星级分布与筛选' },
  { name: '职业', use: '八大职业；用于职业构成与筛选' },
  { name: '性别', use: '保留档案原文（女 / 男 / 未知 / 未公开 / 未录入 / 女士 / 断罪等），不强行二元归并' },
  { name: '画师', use: '档案标注原画师；仅作展示与检索，不参与统计图表' },
  { name: '实装日期', use: '保留，但本项目不展示实装日期趋势' },
  { name: '出身地', use: '国家地图入口与国家统计的唯一依据；未知、未公开、空白不纳入' },
  { name: '种族', use: '种族构成统计与筛选' },
  { name: '所属势力', use: '组织分类与筛选；与出身地是独立概念' },
  { name: '其他所属势力', use: '多值字段（中文分号分隔），按干员去重统计，仅作展示' },
  { name: '剧情关联地区', use: '档案正文提及的地点（多值），用于剧情模块检索，不参与国家统计' },
  { name: '物理强度 / 战场机动 / 生理耐受 / 战术规划 / 战斗技巧 / 源石技艺适应性', use: '六项综合体检评价；保留原始评级字符串，按绝对人数统计' },
];

const RESOURCES = [
  { name: 'PRTS 明日方舟中文 Wiki', url: 'https://prts.wiki/', note: '干员档案结构化字段（性别、出身地、种族、六项评级、画师、阵营）、国服实装时间' },
  { name: 'Kengxxiao / ArknightsGameData', url: 'https://github.com/Kengxxiao/ArknightsGameData', note: '国服客户端解包数据；用于干员名单与星级的逐条交叉核验' },
  { name: 'BWiki 明日方舟 Wiki', url: 'https://wiki.biligame.com/arknights/', note: '基础信息辅助核对' },
];

export default function AboutPage() {
  return (
    <div className="page">
      <PageHeader
        eyebrow="06 / ABOUT &amp; SOURCES"
        title="关于本项目"
        subtitle="ABOUT / SOURCES / METHOD"
        desc="研究目的、数据来源、清洗规则、国家映射表与统计口径，这一页同时也是本项目的数据说明书。"
        meta={
          <>
            <span className="tag tag--accent">数据快照 {DATA_VERSION}</span>
            <span className="tag">记录 {OVERALL.total}</span>
            <span className="tag">纳入国家统计 {OVERALL.mappedTotal}</span>
            <span className="tag tag--warn">未纳入 {OVERALL.unmappedTotal}</span>
          </>
        }
      />

      <div className="doc">
        <h3>一、项目定位</h3>
        <p>
          TERRA DATABASE 是一个面向《明日方舟》虚构世界「泰拉」的数字人文数据可视化项目。它以游戏内国服干员档案为数据源，
          建立国家 / 地区导航、干员数据库与统计分析系统，用于考察不同国家与组织下干员群体的构成特征，以及六项综合体检评价的分布结构。
        </p>
        <p>项目的核心研究问题：</p>
        <ul>
          <li>泰拉世界中不同国家和地区的干员数量及构成有什么差异？</li>
          <li>不同国家和地区的干员在职业、星级、种族和性别方面呈现什么样的分布？</li>
          <li>不同地区或组织的干员，在六项综合体检评价方面是否存在不同的分布特征？</li>
          <li>不同国家之间的干员数据有哪些异同？</li>
          <li>全体干员的六项综合体检评价呈现出怎样的整体结构？</li>
        </ul>
        <Notice variant="warn" title="解释边界">
          以上均为描述性与探索性问题。本项目不把数据中的相关性解释为因果关系，也不把虚构角色的档案评级解释为现实人群的生理特征。
          六项评级是有序分类变量，项目不计算平均分、不假定等级等距。
        </Notice>

        <h3>二、数据来源与版本</h3>
        <div className="doc__meta-grid">
          <div className="doc__meta-row">
            <dt>数据文件</dt>
            <dd>{DATASET_META.sourceFile}</dd>
          </div>
          <div className="doc__meta-row">
            <dt>读取工作表</dt>
            <dd>{DATASET_META.sourceSheet}</dd>
          </div>
          <div className="doc__meta-row">
            <dt>记录总数</dt>
            <dd>{DATASET_META.totalRecords} 条（一名干员一条记录，异格形态独立成行）</dd>
          </div>
          <div className="doc__meta-row">
            <dt>服务器 / 时点</dt>
            <dd>中国大陆国服（简体中文），数据截至 2026-12-09</dd>
          </div>
          <div className="doc__meta-row">
            <dt>纳入国家统计</dt>
            <dd>{DATASET_META.mappedToCountry} 条；未纳入 {DATASET_META.unmappedFromCountry} 条</dd>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table" style={{ minWidth: 640 }}>
            <thead>
              <tr>
                <th>来源</th>
                <th>用途</th>
              </tr>
            </thead>
            <tbody>
              {RESOURCES.map((resource) => (
                <tr key={resource.name}>
                  <td className="cell-name">
                    <a href={resource.url} target="_blank" rel="noreferrer noopener">
                      {resource.name}
                    </a>
                  </td>
                  <td>{resource.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h4>剧情摘要数据来源（主线与国家页「该地区的故事」）</h4>
        <div className="doc__meta-grid">
          <div className="doc__meta-row">
            <dt>摘要仓库</dt>
            <dd>
              <a
                href="https://github.com/littlepangding/arknights_lore_wiki_lib/tree/main/kb/summaries/events"
                target="_blank"
                rel="noreferrer noopener"
              >
                littlepangding/arknights_lore_wiki_lib · kb/summaries/events
              </a>
              ：主线 `main_0.md`—`main_17.md`（18 章）与活动 `act*.md`（71 个：SideStory / 插曲 51 个、故事集 20 个）。
              每份含一句话概要、核心剧情、关键人物与场景标签，由 AI 生成（gemini-3-pro-preview / gemini-3-flash-preview，生成于 2026-05-10/11），
              <b>属社区整理的二次摘要，非官方原文</b>。每张卡片底部都附有对应的源文件链接。
            </dd>
          </div>
          <div className="doc__meta-row">
            <dt>章节与活动清单</dt>
            <dd>
              <a href="https://prts.wiki/w/剧情一览" target="_blank" rel="noreferrer noopener">
                PRTS · 剧情一览
              </a>
              （主线章节名称与顺序、活动「支线」列表）；第 16—17 章的地点与势力另核对自 PRTS{' '}
              <a href="https://prts.wiki/w/反常光谱" target="_blank" rel="noreferrer noopener">
                反常光谱
              </a>{' '}
              与{' '}
              <a href="https://prts.wiki/w/相变临界" target="_blank" rel="noreferrer noopener">
                相变临界
              </a>{' '}
              页面。
            </dd>
          </div>
          <div className="doc__meta-row">
            <dt>交叉核对</dt>
            <dd>
              序章至第 2 章对照{' '}
              <a href="https://arknights.wiki.gg/wiki/Story" target="_blank" rel="noreferrer noopener">
                Arknights Terra Wiki（wiki.gg）
              </a>{' '}
              的 Synopsis（社区人工摘要，英文）；第 3 章以后的主线仅采用上述摘要，尚未逐章对照原文。
            </dd>
          </div>
          <div className="doc__meta-row">
            <dt>分部名称</dt>
            <dd>主线第二幕「残阳」、第三幕「裂变」的名称依据萌娘百科各章条目导航；PRTS 未标注 Act 名称。第一幕未使用官方 Act 名称。</dd>
          </div>
          <div className="doc__meta-row">
            <dt>地区归属</dt>
            <dd>
              国家页「该地区的故事」只按「故事主要发生地区」归入一个国家，由编者依据摘要中的场景标签与剧情人工判定；
              跨地区或以罗德岛为主舞台的故事不归入，当前 {STORY_META.unassigned.length} 个未归类；
              另有 {STORY_META.missing.length} 个 2026-05 之后上线的活动（{STORY_META.missing.join('、')}）暂无摘要，未收录。
            </dd>
          </div>
        </div>
        <p>
          上述摘要均为二次整理，个别细节可能与游戏原文有出入，引用前请以游戏内文本或 PRTS 页面为准。
        </p>

        <h3>三、字段说明</h3>
        <div className="table-wrap">
          <table className="data-table" style={{ minWidth: 680 }}>
            <thead>
              <tr>
                <th>字段</th>
                <th>在本项目中的用途</th>
              </tr>
            </thead>
            <tbody>
              {FIELDS.map((field) => (
                <tr key={field.name}>
                  <td className="cell-name">{field.name}</td>
                  <td>{field.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3>四、清洗与统计口径</h3>
        <ul>
          <li>一名干员对应一条记录；异格形态按 Excel 实际记录处理，不自行合并。</li>
          <li>缺失值保持为空，不做推测补全；空白与非空但含义不明（如「未知」「未公开」）区分对待。</li>
          <li>多值字段（其他所属势力、剧情关联地区）按中文分号「；」拆分；涉及人数的统计按干员去重，避免重复计数。</li>
          <li>国家统计仅包含出身地明确、可映射到地图地区的干员；未知、不明、未公开、未录入、空白以及自称的异世界地区一律不纳入。</li>
          <li>不根据所属势力、剧情关联地区、角色背景或其他信息推测出身地；不把「所属势力为某地」的干员计入该地。</li>
          <li>未纳入国家统计的干员仍保留在全体数据库与整体统计中。</li>
          <li>六项评级按原始字符串计数，缺失值不计入任何评级；条形图为绝对人数，不转换为百分比。</li>
          <li>「■■」为档案保密标记，原样保留为独立类别，并显示在堆叠条形的最高评级位置；复合评级（如「普通/■■」）同样作为独立类别保留。</li>
          <li>不计算评级平均分，不将评级转换为分值，不使用平均分雷达图作为主要分析。</li>
          <li>比较不同规模的国家时，同时显示样本量；样本量小于 10 时给出谨慎解释提示。</li>
        </ul>

        <h3>五、国家 / 地区映射表</h3>
        <p>
          别名只用于处理同一地区的不同写法，不合并实际不同的国家或地区；也不把组织、种族、自称大陆当作国家。
        </p>
        <div className="table-wrap">
          <table className="data-table" style={{ minWidth: 720 }}>
            <thead>
              <tr>
                <th>中文名</th>
                <th>英文名</th>
                <th>地理分区</th>
                <th>接受的出身地写法</th>
                <th style={{ textAlign: 'right' }}>干员数</th>
              </tr>
            </thead>
            <tbody>
              {COUNTRIES.map((country) => {
                const count = countryAggregate(country.id)?.total || 0;
                return (
                  <tr key={country.id}>
                    <td className="cell-name">
                      <Link to={`/country/${country.id}`} style={{ color: 'inherit' }}>
                        {country.name}
                      </Link>
                    </td>
                    <td style={{ fontFamily: "'JetBrains Mono', Consolas, monospace", fontSize: 11 }}>{country.en}</td>
                    <td>{country.region}</td>
                    <td>{[country.name, ...country.aliases].join(' / ')}</td>
                    <td style={{ textAlign: 'right' }}>{count}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <h4>未纳入国家统计的出身地</h4>
        <ul>
          {OVERALL.unmapped.map((bucket) => (
            <li key={bucket.category}>
              <b style={{ color: 'var(--text-dim)' }}>
                {UNMAPPED_CATEGORY_LABELS[bucket.category] || bucket.label}（{bucket.count} 人）
              </b>
              ：{Object.entries(bucket.values).map(([value, count]) => `${value} × ${count}`).join('、')}
            </li>
          ))}
        </ul>
        <Notice title="为什么排除「罗德岛」「瓦伊凡」「杜林」">
          罗德岛是组织 / 移动舰船，不是国家；「瓦伊凡」「杜林」与种族同名，档案并未指明具体国家或地区。
          按照「不推测出身地」的原则，这些记录不进入国家统计，但仍完整保留在数据库与整体统计中。
          「北方大陆」「东方大陆」「伊兹甘达」为联动角色自称的异世界地点，无法对应泰拉地图。
        </Notice>

        <h3>六、六项综合体检评价的类别与配色</h3>
        <p>
          评级颜色在整体统计、国家页、比较页与热力图中完全一致；「■■」使用独立的警示色，并与最高评级位置一致。
        </p>
        <div className="table-wrap">
          <table className="data-table" style={{ minWidth: 560 }}>
            <thead>
              <tr>
                <th>原始评级</th>
                <th>英文</th>
                <th>说明</th>
                <th>色值</th>
              </tr>
            </thead>
            <tbody>
              {RATINGS.slice()
                .sort((a, b) => b.order - a.order)
                .map((rating) => (
                  <tr key={rating.key}>
                    <td className="cell-name">
                      <span className="legend__swatch" style={{ background: rating.color, display: 'inline-block', marginRight: 8 }} />
                      {rating.label}
                    </td>
                    <td style={{ fontFamily: "'JetBrains Mono', Consolas, monospace", fontSize: 10.5 }}>{rating.en}</td>
                    <td>{rating.note || '档案标准评级'}</td>
                    <td style={{ fontFamily: "'JetBrains Mono', Consolas, monospace", fontSize: 10.5 }}>{rating.color}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <h3>七、可视化与交互设计说明</h3>
        <ul>
          <li>
            <b>世界地图</b>：底图为《大地巡旅》设定集中「泰拉诸国行政概略图」的公开转载照片（经色彩与对比处理用于深色界面）；
            18 个国家/地区的可点击轮廓依据该底图 1280×822 原生像素描摹（坐标来自开源项目 terra-atlas-cn）。
            轮廓仅作阅读索引，不代表精确行政边界；龙门（炎境内城邦）与阿戈尔（深海文明）没有独立地块，以点标记呈现，不虚构地理轮廓。
          </li>
          <li><b>主线剧情档案</b>：收录序章至第 17 章的章节概要（社区整理的 AI 生成摘要，非官方原文，来源见页面内标注），支持展开核心剧情、关键人物与场景标签；同时保留干员档案「剧情关联地区」分布。</li>
          <li><b>国家分析页</b>：所有国家共用同一套页面模板与组件，新增国家只需补充配置与数据。</li>
          <li><b>六项评价矩阵</b>：六条横向堆叠条形图，段长代表人数，颜色代表评级，最高评级（「■■」）位于最右端。</li>
          <li><b>六维热力图</b>：行代表干员、列代表六项考核；单元格显示原始评级文本，悬停显示「干员 · 考核项目：评级」，支持筛选、排序与分页。</li>
          <li><b>国家比较</b>：两组数据共用评级颜色映射，人数与样本量同时展示，职业与星级使用并列条形图与占比差表。</li>
        </ul>

        <h3>地图素材来源与许可</h3>
        <div className="doc__meta-grid">
          <div className="doc__meta-row">
            <dt>底图</dt>
            <dd>
              《大地巡旅》泰拉诸国行政概略图实拍照片，公开转载自{' '}
              <a href="https://www.vgover.com/news/126193" target="_blank" rel="noreferrer noopener">
                vgover 转载页
              </a>
              （仅作色调处理，未改绘内容）。
            </dd>
          </div>
          <div className="doc__meta-row">
            <dt>地块轮廓</dt>
            <dd>
              取自开源项目{' '}
              <a href="https://github.com/HainaHuang729/terra-atlas-cn" target="_blank" rel="noreferrer noopener">
                HainaHuang729/terra-atlas-cn
              </a>
              的地块轮廓数据（项目代码为 MIT 许可，游戏地图素材权利归原权利方）。
            </dd>
          </div>
          <div className="doc__meta-row">
            <dt>国徽图标</dt>
            <dd>
              地图上每个国家/地区的标记使用游戏内阵营纹章（官方原始图标，未改绘），
              取自社区镜像{' '}
              <a href="https://github.com/Aceship/Arknight-Images" target="_blank" rel="noreferrer noopener">
                Aceship/Arknight-Images
              </a>
              的 factions 图标库；
              卡兹戴尔采用 terra-atlas-cn 依据底图纹章描摹的透明矢量。
              阿戈尔标记使用深海猎人纹章作为示意，其固定地理位置在官方设定中并未公开。
            </dd>
          </div>
          <div className="doc__meta-row">
            <dt>许可范围</dt>
            <dd>
              本项目自行编写的代码与文档可自由用于学习与研究；上述地图底图、游戏名称与原始资料不在开源许可范围内，
              相关权利归 Hypergryph（鹰角网络）及原权利方所有。若权利人提出要求，将移除相关素材。
            </dd>
          </div>
        </div>
        <Notice title="关于地图准确性">
          底图为设定集印刷图，包含国家名、纹章与城市注记；描摹轮廓在文字与纹章遮挡处做了插值补线。
          地图用于「按国家浏览干员数据」的交互索引，不用于判断疆界、城市坐标或移动城市位置。
        </Notice>

        <h3>八、已知局限</h3>
        <ul>
          <li>地图底图为《大地巡旅》设定集地图的公开转载照片，轮廓为社区项目依据底图描摹，非官方地图数据；方位表达已简化，不代表精确行政边界。</li>
          <li>未收录干员头像与立绘素材，个体档案页仅展示档案字段与评级，以规避版权与素材缺失问题。</li>
          <li>主线剧情档案已收录序章至第 17 章的社区整理摘要（由 AI 生成、非官方原文），第 3 章以后的剧情细节尚未逐章对照原文；国家页已按「故事主要发生地区」补充 SideStory、插曲与故事集摘要（来源同为社区摘要仓库，地区归属为人工判定）；干员密录与玩法类剧情未收录，另有 2 个 2026-05 之后上线的活动（泡影苍霆、直到大地变成一颗酸橙）暂无摘要。</li>
          <li>复合评级（如「普通/■■」）与「-」「——」样本极少，在国家比较中容易出现空档，解释时应结合原始档案。</li>
          <li>数据为 2026-12-09 的国服静态快照，不包含此后新增的干员与剧情。</li>
        </ul>

        <h3>九、版权与免责声明</h3>
        <p>
          本项目为非官方粉丝研究项目，仅用于数字人文课程的研究与教学演示。《明日方舟》及其世界观、角色设定的权利归
          Hypergryph（鹰角网络）所有；干员档案数据的整理来源见上文「数据来源」一节。若权利人提出要求，本项目将删除相关内容。
        </p>

        <div className="row gap-8 wrap" style={{ marginTop: 20 }}>
          <Link className="btn btn--sm" to="/">
            返回世界地图
          </Link>
          <Link className="btn btn--sm btn--ghost" to="/statistics">
            查看整体统计
          </Link>
          <Link className="btn btn--sm btn--ghost" to="/operators">
            打开干员数据库
          </Link>
        </div>
      </div>
    </div>
  );
}
