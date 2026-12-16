import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import TerraMap from '../components/map/TerraMap.jsx';
import Panel from '../components/common/Panel.jsx';
import Notice from '../components/common/Notice.jsx';
import StatCard from '../components/common/StatCard.jsx';
import RatingMatrix from '../components/charts/RatingMatrix.jsx';
import RatingLegend, { collectRatingCategories } from '../components/charts/RatingLegend.jsx';
import { DATASET_META, DATA_VERSION } from '../data/index.js';
import { COUNTRIES } from '../data/mappings/countries.js';
import { OVERALL, countryAggregate, countriesWithData } from '../utils/aggregate.js';
import { formatPercent } from '../utils/format.js';

const MODULES = [
  {
    to: '/statistics',
    index: '01 / STATISTICS',
    en: 'OVERALL STATISTICS',
    cn: '整体数据统计',
    desc: '全体干员的星级、职业、性别、种族与六项综合体检评价的整体结构。',
  },
  {
    to: '/operators',
    index: '02 / DATABASE',
    en: 'OPERATOR DATABASE',
    cn: '干员数据库',
    desc: '搜索、筛选与排序全部干员，查看个体档案与六维考核热力图。',
  },
  {
    to: '/comparison',
    index: '03 / COMPARISON',
    en: 'COUNTRY COMPARISON',
    cn: '国家数据比较',
    desc: '任选两个国家或地区，对比干员构成与六项评价的绝对人数分布。',
  },
  {
    to: '/main-story',
    index: '04 / ARCHIVE',
    en: 'MAIN STORY',
    cn: '主线剧情档案',
    desc: '主线序章至第 17 章的剧情概要（社区整理），附关键人物、场景标签与剧情关联地区分布。',
  },
  {
    to: '/about',
    index: '05 / SOURCES',
    en: 'ABOUT & SOURCES',
    cn: '数据来源与口径',
    desc: '研究问题、数据来源、清洗规则、国家映射表与统计局限性说明。',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [hoveredId, setHoveredId] = useState(null);

  const counts = useMemo(() => {
    const map = {};
    for (const country of COUNTRIES) map[country.id] = countryAggregate(country.id)?.total || 0;
    return map;
  }, []);

  const countryRows = useMemo(() => countriesWithData(), []);
  const ratingCategories = useMemo(() => collectRatingCategories(OVERALL.exams), []);
  const maxCount = countryRows[0]?.count || 1;

  return (
    <div className="page">
      <section className="hero">
        <div>
          <div className="hero__eyebrow">DIGITAL HUMANITIES · ARKNIGHTS WORLD DATABASE</div>
          <h1 className="hero__title">
            TERRA DATABASE
            <span>THE WORLD OF ARKNIGHTS</span>
          </h1>
          <div className="hero__cn">泰拉世界干员与国家数据可视化平台</div>
          <p className="hero__desc">
            以《明日方舟》的虚构世界「泰拉」为研究对象，整理国服已实装干员的档案数据，建立国家与地区导航、干员数据库与数据可视化系统。
            项目关注不同国家与组织结构下干员群体的构成差异，以及六项综合体检评价的分布特征。所有描述均为对虚构档案数据的统计描述，不代表现实人群特征。
          </p>
          <div className="hero__actions">
            <Link to="/operators" className="btn btn--primary">
              进入干员数据库
            </Link>
            <Link to="/statistics" className="btn">
              查看整体统计
            </Link>
            <Link to="/about" className="btn btn--ghost">
              数据来源与口径 →
            </Link>
          </div>
        </div>

        <div className="hero__stats">
          <div className="hero__stat">
            <div className="hero__stat-label">TOTAL RECORDS</div>
            <div className="hero__stat-value">
              {OVERALL.total}
              <small>条</small>
            </div>
            <div className="hero__stat-note">干员档案记录（异格独立成行）</div>
          </div>
          <div className="hero__stat">
            <div className="hero__stat-label">MAPPED TO REGION</div>
            <div className="hero__stat-value">
              {OVERALL.mappedTotal}
              <small>人</small>
            </div>
            <div className="hero__stat-note">出身地明确、纳入国家统计</div>
          </div>
          <div className="hero__stat">
            <div className="hero__stat-label">REGIONS ON MAP</div>
            <div className="hero__stat-value">
              {countryRows.length}
              <small>个</small>
            </div>
            <div className="hero__stat-note">有明确干员数据的国家 / 地区</div>
          </div>
          <div className="hero__stat">
            <div className="hero__stat-label">NOT IN COUNTRY STATS</div>
            <div className="hero__stat-value">
              {OVERALL.unmappedTotal}
              <small>人</small>
            </div>
            <div className="hero__stat-note">出身地未知 / 未公开 / 空白</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            泰拉世界地图
            <span className="section__sub">WORLD MAP / INTERACTIVE REGION INDEX</span>
          </h2>
          <div className="section__aside">点击地图标记进入该国家或地区的统一分析页面</div>
        </div>

        <div className="map-layout">
          <TerraMap
            counts={counts}
            hoveredId={hoveredId}
            onHoverCountry={setHoveredId}
            onSelect={(id) => navigate(`/country/${id}`)}
          />

          <aside className="map-side">
            <Panel title="地区干员人数" en="REGION RANKING" aside={`${countryRows.length} 个地区`}>
              <div className="country-list">
                {countryRows.map(({ country, count }) => (
                  <Link
                    key={country.id}
                    to={`/country/${country.id}`}
                    className={`country-list__item${hoveredId === country.id ? ' is-active' : ''}`}
                    onMouseEnter={() => setHoveredId(country.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(country.id)}
                    onBlur={() => setHoveredId(null)}
                  >
                    <span className="country-list__name">
                      <span className="dot" style={{ color: 'var(--accent)' }} />
                      {country.name}
                      <span className="tiny faint">{country.en}</span>
                    </span>
                    <span className="country-list__count">{count}</span>
                    <span className="country-list__bar mini-bar">
                      <span
                        className="mini-bar__fill"
                        style={{ width: `${Math.round((count / maxCount) * 100)}%`, display: 'block', height: '100%' }}
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </Panel>

            <Panel title="统计口径提示" en="SCOPE NOTE">
              <Notice variant="warn" title="地图只展示有明确出身地的地区">
                出身地为「未知」「不明」「未公开」「未录入」或空白的 {OVERALL.unmappedTotal} 名干员不纳入任何国家的统计，
                但仍保留在全体数据库与整体统计中。地图为自制示意图，标记位置仅表示大致方位关系。
              </Notice>
              <div className="tiny faint" style={{ marginTop: 10, lineHeight: 1.8 }}>
                数据快照：{DATA_VERSION}（{DATASET_META.sourceSheet} 工作表，{DATASET_META.totalRecords} 条）
                <br />
                国家映射表位于 <code style={{ color: 'var(--accent)' }}>src/data/mappings/countries.js</code>
              </div>
            </Panel>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            六项综合体检评价 · 整体分布
            <span className="section__sub">PHYSICAL EXAMINATION MATRIX</span>
          </h2>
          <div className="section__aside">
            绝对人数堆叠 · 「■■」为档案保密标记，原样保留于最高评级位置
          </div>
        </div>
        <Panel>
          <RatingMatrix distributions={OVERALL.exams} height={300} />
          <RatingLegend categories={ratingCategories} />
          <div className="tiny faint" style={{ marginTop: 10, lineHeight: 1.8 }}>
            条形长度代表获得该评级的干员人数，不使用百分比。评级为有序分类变量，项目不计算平均分、不假定等级之间等距。
            全体统计包含 {OVERALL.total} 名干员；每项缺失值 {OVERALL.exams.physical.missing} 人（8 台机械单位档案无体检评级）。
          </div>
        </Panel>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            数据快照
            <span className="section__sub">DATASET OVERVIEW</span>
          </h2>
          <div className="section__aside">全部数字来自 Excel 原始档案，未做推测补全</div>
        </div>
        <div className="stat-grid">
          <StatCard label="职业大类" value={OVERALL.classCount} unit="类" hint="先锋 / 近卫 / 重装 / 狙击 / 术师 / 医疗 / 辅助 / 特种" />
          <StatCard label="种族类别" value={OVERALL.raceCount} unit="种" hint="含「未公开」「未知」等原始表述" />
          <StatCard label="所属势力" value={OVERALL.factionCount} unit="个" hint="主势力字段的去重数量" />
          <StatCard label="六星干员" value={OVERALL.sixStar} unit="人" hint={`占全体 ${formatPercent(OVERALL.sixStar, OVERALL.total)}`} />
          <StatCard label="画师" value={OVERALL.artistCount} unit="位" hint="档案标注的原画师" />
          <StatCard label="纳入国家统计" value={OVERALL.mappedTotal} unit="人" hint="出身地明确且可对应地图地区" />
          <StatCard label="未纳入国家统计" value={OVERALL.unmappedTotal} unit="人" hint="仍保留在整体统计与数据库中" warn />
          <StatCard label="数据版本" value={DATA_VERSION} unit="" hint="国服数据快照日期" />
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            模块导航
            <span className="section__sub">MODULE INDEX</span>
          </h2>
        </div>
        <div className="module-grid">
          {MODULES.map((module) => (
            <Link key={module.to} to={module.to} className="module-card">
              <div className="module-card__index">{module.index}</div>
              <div className="module-card__en">{module.en}</div>
              <div className="module-card__cn">{module.cn}</div>
              <p className="module-card__desc">{module.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
