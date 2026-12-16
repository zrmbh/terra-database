import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import Notice from '../components/common/Notice.jsx';
import StatCard from '../components/common/StatCard.jsx';
import DistributionBar from '../components/charts/DistributionBar.jsx';
import DonutChart from '../components/charts/DonutChart.jsx';
import TreemapChart from '../components/charts/TreemapChart.jsx';
import RatingMatrix from '../components/charts/RatingMatrix.jsx';
import RatingLegend, { collectRatingCategories } from '../components/charts/RatingLegend.jsx';
import { DATA_VERSION } from '../data/index.js';
import { resolveCountryId } from '../data/mappings/countries.js';
import { OVERALL } from '../utils/aggregate.js';
import { formatPercent } from '../utils/format.js';

const RACE_TOP_N = 16;

export default function StatisticsPage() {
  const navigate = useNavigate();

  const racesTop = useMemo(() => {
    const rows = OVERALL.races;
    const head = rows.slice(0, RACE_TOP_N).map((row) => ({ ...row, color: '#4fc3d9' }));
    const rest = rows.slice(RACE_TOP_N);
    const restCount = rest.reduce((acc, row) => acc + row.count, 0);
    if (restCount > 0) {
      head.push({
        label: `其他 ${rest.length} 类`,
        count: restCount,
        color: '#2f5f74',
        isGroup: true,
        members: rest,
      });
    }
    return { rows: head, rest, restCount };
  }, []);

  // 地图上有对应国家 / 地区的主势力（含别名）单独列出，不并入「其他」；
  // 罗德岛是组织，单独保留在首位；「炎-龙门」是炎国与龙门的联合阵营，按地区相关处理。
  const factionsTop = useMemo(() => {
    const rows = OVERALL.factions;
    const FACTION_COUNTRY_ALIAS = { '炎-龙门': 'lungmen' };
    const isCountryFaction = (key) => Boolean(FACTION_COUNTRY_ALIAS[key] || resolveCountryId(key));
    const keepSeparate = (row) => row.key === '罗德岛' || isCountryFaction(row.key);
    const head = rows.filter(keepSeparate).map((row) => ({ ...row, color: '#6fb3c9' }));
    const rest = rows.filter((row) => !keepSeparate(row));
    const restCount = rest.reduce((acc, row) => acc + row.count, 0);
    if (restCount > 0) {
      head.push({ label: `其他 ${rest.length} 个势力`, count: restCount, color: '#2f5f74', isGroup: true });
    }
    return { rows: head, rest };
  }, []);

  const ratingCategories = useMemo(() => collectRatingCategories(OVERALL.exams), []);

  const femaleCount = OVERALL.genders.find((g) => g.key === '女')?.count || 0;
  const maleCount = OVERALL.genders.find((g) => g.key === '男')?.count || 0;

  return (
    <div className="page">
      <PageHeader
        eyebrow="02 / STATISTICS"
        title="整体数据统计"
        subtitle="OVERALL STATISTICS"
        desc={`对全部 ${OVERALL.total} 条干员记录的描述性统计。整体统计包含出身地未知的干员；出身地分布图只统计能够明确对应国家或地区的 ${OVERALL.mappedTotal} 名干员，并单独说明未纳入的记录数。`}
        meta={
          <>
            <span className="tag tag--accent">数据快照 {DATA_VERSION}</span>
            <span className="tag">样本量 {OVERALL.total}</span>
            <span className="tag">纳入国家统计 {OVERALL.mappedTotal}</span>
            <span className="tag tag--warn">未纳入 {OVERALL.unmappedTotal}</span>
          </>
        }
      />

      <div className="stat-grid">
        <StatCard label="干员记录" value={OVERALL.total} unit="条" hint="异格形态独立成行" />
        <StatCard label="纳入国家统计" value={OVERALL.mappedTotal} unit="人" hint={`占全体 ${formatPercent(OVERALL.mappedTotal, OVERALL.total)}`} />
        <StatCard label="未纳入国家统计" value={OVERALL.unmappedTotal} unit="人" hint={`占全体 ${formatPercent(OVERALL.unmappedTotal, OVERALL.total)}`} warn />
        <StatCard label="职业大类" value={OVERALL.classCount} unit="类" hint="八大职业" />
        <StatCard label="种族类别" value={OVERALL.raceCount} unit="种" hint="按档案原始表述" />
        <StatCard label="所属势力" value={OVERALL.factionCount} unit="个" hint="主势力字段去重" />
        <StatCard label="女性干员" value={femaleCount} unit="人" hint={`占全体 ${formatPercent(femaleCount, OVERALL.total)}`} />
        <StatCard label="男性干员" value={maleCount} unit="人" hint={`占全体 ${formatPercent(maleCount, OVERALL.total)}`} />
        <StatCard label="六星干员" value={OVERALL.sixStar} unit="人" hint={`占全体 ${formatPercent(OVERALL.sixStar, OVERALL.total)}`} />
      </div>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            星级与职业构成
            <span className="section__sub">RARITY &amp; CLASS</span>
          </h2>
          <div className="section__aside">全部 {OVERALL.total} 名干员</div>
        </div>
        <div className="grid grid-2">
          <Panel title="星级构成" en="RARITY DISTRIBUTION" aside={`样本 ${OVERALL.total}`}>
            <DonutChart items={OVERALL.stars} total={OVERALL.total} centerLabel="干员总数" height={250} />
            <p className="panel__note">
              五星干员人数最多（{OVERALL.stars.find((s) => s.key === 5)?.count} 人，
              {formatPercent(OVERALL.stars.find((s) => s.key === 5)?.count || 0, OVERALL.total)}）。
              星级反映游戏内的稀有度设定，不代表档案评价高低。
            </p>
          </Panel>

          <Panel title="八大职业分布" en="CLASS DISTRIBUTION" aside={`样本 ${OVERALL.total}`}>
            <DistributionBar
              items={OVERALL.classes}
              total={OVERALL.total}
              height={250}
              onItemClick={(row) => navigate(`/operators?profession=${encodeURIComponent(row.key)}`)}
            />
            <p className="panel__note">近卫人数最多（{OVERALL.classes[0]?.count} 人），医疗最少（{OVERALL.classes[OVERALL.classes.length - 1]?.count} 人）。点击职业可跳转到筛选后的干员数据库。</p>
          </Panel>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            出身地分布
            <span className="section__sub">ORIGIN / REGION TREEMAP</span>
          </h2>
          <div className="section__aside">仅统计出身地明确、可对应地图地区的 {OVERALL.mappedTotal} 名干员</div>
        </div>
        <div className="grid" style={{ gap: 12 }}>
          <Notice variant="warn" title={`有 ${OVERALL.unmappedTotal} 条记录未纳入国家 / 地区统计`}>
            {OVERALL.unmapped
              .map((bucket) => `${bucket.label} ${bucket.count} 人（${Object.keys(bucket.values).join('、')}）`)
              .join('；')}
            。这些干员仍然保留在全体统计与干员数据库中，未被分配到任何国家。
          </Notice>
          <Panel title="国家 / 地区干员数" en="TREEMAP" aside="点击色块进入国家分析页">
            <TreemapChart
              items={OVERALL.countryRows.map((row) => ({ ...row, id: row.key }))}
              total={OVERALL.mappedTotal}
              height={340}
              onItemClick={(item) => navigate(`/country/${item.id || item.key}`)}
            />
            <p className="panel__note">
              矩形面积代表该地区符合条件的干员人数；颜色深浅用于辅助区分数量级，不作其他含义。
              未在图中出现的国家/地区表示当前数据中没有出身地明确的干员。
            </p>
          </Panel>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            六项综合体检评价 · 整体分布
            <span className="section__sub">SIX EXAM ITEMS / ABSOLUTE COUNTS</span>
          </h2>
          <div className="section__aside">绝对人数堆叠条形图矩阵 · 不使用百分比绘图</div>
        </div>
        <Panel>
          <RatingMatrix distributions={OVERALL.exams} height={340} />
          <RatingLegend categories={ratingCategories} />
          <div className="grid grid-2" style={{ marginTop: 12, gap: 12 }}>
            <Notice title="关于评级类别">
              评级保留档案原文：缺陷 / 普通 / 标准 / 优良 / 卓越，以及保密标记「■■」、复合标注（如「普通/■■」）与无测评标记「-」。
              「■■」作为独立类别原样保留，并显示在堆叠条形的最高评级位置。
            </Notice>
            <Notice variant="warn" title="关于解释">
              六项评级是有序分类变量，等级之间的距离并不相等，因此本项目不计算平均分、不将评级转换为分值，
              也不把评级差异解释为现实意义上的能力差异。{OVERALL.exams.physical.missing} 台机械单位档案无体检评级，按缺失处理，不计入任何评级。
            </Notice>
          </div>
        </Panel>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            性别与种族构成
            <span className="section__sub">GENDER &amp; RACE</span>
          </h2>
          <div className="section__aside">性别保留档案原始表述，未强行归入男 / 女</div>
        </div>
        <div className="grid grid-2">
          <Panel title="性别构成" en="GENDER DISTRIBUTION" aside={`样本 ${OVERALL.total}`}>
            <DonutChart items={OVERALL.genders} total={OVERALL.total} centerLabel="干员总数" height={260} />
            <p className="panel__note">
              女性 {femaleCount} 人（{formatPercent(femaleCount, OVERALL.total)}），男性 {maleCount} 人（
              {formatPercent(maleCount, OVERALL.total)}）。其余 {OVERALL.otherGender} 人保留「未知」「未公开」「未录入」「女士」「断罪」等档案原文，未做二元归并。
            </p>
          </Panel>

          <Panel title="种族分布（Top 16）" en="RACE DISTRIBUTION" aside={`共 ${OVERALL.raceCount} 个类别`}>
            <DistributionBar items={racesTop.rows} total={OVERALL.total} height={300} labelWidth={92} />
            <p className="panel__note">
              菲林（{OVERALL.races[0]?.count} 人）与黎博利（{OVERALL.races[1]?.count} 人）人数最多。
              {racesTop.restCount > 0
                ? ` 图中「其他 ${racesTop.rest.length} 类」合计 ${racesTop.restCount} 人，具体为：${racesTop.rest
                    .map((r) => `${r.label} ${r.count}`)
                    .join('、')}。少数类别未被删除，仅做汇总展示。`
                : ''}
            </p>
          </Panel>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            所属势力分布（补充）
            <span className="section__sub">FACTION OVERVIEW</span>
          </h2>
          <div className="section__aside">所属势力与出身地是两个独立字段，不可混为一谈</div>
        </div>
        <Panel>
          <DistributionBar items={factionsTop.rows} total={OVERALL.total} height={Math.max(330, factionsTop.rows.length * 22)} labelWidth={130} />
          <p className="panel__note">
            罗德岛（{OVERALL.factions[0]?.count} 人）是纳入人数最多的主势力，但它属于组织而非国家，因此不出现在国家地图统计中。
            地图上有对应国家 / 地区的主势力（含「炎-龙门」「东」等写法）均单独列出，不并入「其他」。
            「其他 {factionsTop.rest.length} 个势力」合计 {factionsTop.rest.reduce((a, b) => a + b.count, 0)} 人，均为非国家组织：{factionsTop.rest.map((row) => row.label).join('、')}。
          </p>
        </Panel>
      </section>
    </div>
  );
}
