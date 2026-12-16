import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import Panel from '../components/common/Panel.jsx';
import Notice from '../components/common/Notice.jsx';
import StatCard from '../components/common/StatCard.jsx';
import DistributionBar from '../components/charts/DistributionBar.jsx';
import DonutChart from '../components/charts/DonutChart.jsx';
import RatingMatrix from '../components/charts/RatingMatrix.jsx';
import RatingLegend, { collectRatingCategories } from '../components/charts/RatingLegend.jsx';
import OperatorCard from '../components/operators/OperatorCard.jsx';
import { COUNTRIES } from '../data/mappings/countries.js';
import { countryAggregate, OVERALL } from '../utils/aggregate.js';
import StoryCard from '../components/story/StoryCard.jsx';
import STORY_EVENTS from '../data/story/events.json';
import { formatPercent } from '../utils/format.js';

const RACE_TOP_N = 12;

/**
 * 国家 / 地区统一分析模板
 * 所有国家共用同一套组件，数据来自 countryAggregate(countryId)。
 */
export default function CountryPage() {
  const { countryId } = useParams();
  const aggregate = countryAggregate(countryId);

  const raceView = useMemo(() => {
    if (!aggregate) return null;
    const rows = aggregate.races.slice(0, RACE_TOP_N).map((row) => ({ ...row, color: '#4fc3d9' }));
    const rest = aggregate.races.slice(RACE_TOP_N);
    const restCount = rest.reduce((acc, row) => acc + row.count, 0);
    if (restCount > 0) {
      rows.push({ label: `其他 ${rest.length} 类`, count: restCount, color: '#2f5f74', isGroup: true });
    }
    return { rows, rest, restCount };
  }, [aggregate]);

  const ratingCategories = useMemo(
    () => (aggregate ? collectRatingCategories(aggregate.exams) : []),
    [aggregate]
  );

  const overallClassCompare = useMemo(
    () => OVERALL.classes.map((row) => ({ label: row.label, count: row.count })),
    []
  );

  if (!aggregate) {
    return (
      <div className="page">
        <div className="notfound">
          <div className="notfound__code">NO REGION</div>
          <p className="dim">未找到编号为「{countryId}」的国家或地区，或该地区没有纳入统计的干员。</p>
          <Link className="btn" to="/">
            返回泰拉世界地图
          </Link>
        </div>
      </div>
    );
  }

  const { country, operators } = aggregate;
  const stories = useMemo(
    () => STORY_EVENTS.events.filter((story) => story.countryId === countryId),
    [countryId]
  );
  const index = COUNTRIES.findIndex((c) => c.id === country.id) + 1;
  const female = aggregate.genders.find((g) => g.key === '女')?.count || 0;
  const male = aggregate.genders.find((g) => g.key === '男')?.count || 0;
  const otherGender = aggregate.total - female - male;
  const smallSample = aggregate.total < 10;

  return (
    <div className="page">
      <div className="crumbs">
        <Link to="/">WORLD MAP</Link>
        <span className="crumbs__sep">/</span>
        <span>{country.en}</span>
        <span className="crumbs__sep">/</span>
        <span>{country.name}</span>
      </div>

      <section className="country-hero">
        <div>
          <div className="country-hero__code">
            REGION DOSSIER / REG-{String(index).padStart(2, '0')} · {country.en}
          </div>
          <h1 className="country-hero__name">
            {country.name}
            <span>{country.en}</span>
          </h1>
          <div className="country-hero__region">
            <span className="dot" style={{ color: 'var(--accent)' }} />
            地理分区：{country.region} · 数据口径：仅统计出身地明确的干员
          </div>
          <p className="country-hero__summary">{country.summary}</p>
        </div>
        <div className="country-hero__side">
          <div className="country-hero__ratio">
            <strong>{aggregate.total}</strong>
            名干员
            <br />
            占纳入国家统计 {formatPercent(aggregate.total, OVERALL.mappedTotal)}
          </div>
          <div className="row gap-8 wrap">
            <Link className="btn btn--sm" to={`/comparison?left=${country.id}`}>
              与其他地区比较
            </Link>
            <Link className="btn btn--sm btn--ghost" to="/">
              ← 返回地图
            </Link>
          </div>
        </div>
      </section>

      {smallSample ? (
        <div style={{ marginTop: 12 }}>
          <Notice variant="warn" title="样本量较小">
            该地区符合条件的干员仅 {aggregate.total} 名。人数较少时，任何构成比例与评级分布都容易剧烈波动，
            请勿据此推断该地区的整体特征或进行跨地区强弱比较。
          </Notice>
        </div>
      ) : null}

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            基本信息
            <span className="section__sub">REGION PROFILE</span>
          </h2>
          <div className="section__aside">样本量 {aggregate.total} 人 · 异格形态独立计数</div>
        </div>
        <div className="stat-grid">
          <StatCard label="干员总人数" value={aggregate.total} unit="人" hint={`占全体干员 ${formatPercent(aggregate.total, OVERALL.total)}`} />
          <StatCard label="涉及职业" value={aggregate.classCount} unit="类" hint={aggregate.classes.map((c) => c.label).join(' / ')} />
          <StatCard label="涉及种族" value={aggregate.raceCount} unit="种" hint={`人数最多：${aggregate.races[0]?.label || '—'}`} />
          <StatCard
            label="性别构成"
            value={`${female} / ${male}`}
            unit="女 / 男"
            hint={otherGender > 0 ? `另有 ${otherGender} 人保留其他原始表述` : '无其他表述'}
          />
          <StatCard label="五星及以上" value={aggregate.highRarity} unit="人" hint={`占本地区 ${formatPercent(aggregate.highRarity, aggregate.total)}`} />
          <StatCard label="所属势力数" value={aggregate.factionCount} unit="个" hint="主势力字段去重" />
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            职业构成
            <span className="section__sub">CLASS COMPOSITION</span>
          </h2>
          <div className="section__aside">
            <span className="legend__item" style={{ display: 'inline-flex', marginRight: 10 }}>
              <span className="legend__swatch" style={{ background: '#4fc3d9' }} />
              本地区人数
            </span>
            <span className="legend__item" style={{ display: 'inline-flex' }}>
              <span className="legend__swatch" style={{ background: 'rgba(150, 185, 200, 0.45)' }} />
              全体干员同职业人数
            </span>
          </div>
        </div>
        <Panel note="两组数据分别按各自口径统计：本地区仅含出身地明确的干员；全体干员包含全部记录。人数差异同时受样本量影响。">
          <DistributionBar
            items={aggregate.classes}
            compareItems={overallClassCompare}
            compareLabel="全体干员"
            currentLabel={country.name}
            total={aggregate.total}
            height={280}
          />
        </Panel>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            星级构成
            <span className="section__sub">RARITY COMPOSITION</span>
          </h2>
          <div className="section__aside">样本 {aggregate.total} · 同时显示人数与百分比</div>
        </div>
        <div className="grid grid-2">
          <Panel title="星级分布" en="RARITY">
            <DonutChart items={aggregate.stars} total={aggregate.total} centerLabel="本地区干员" height={250} />
            <p className="panel__note">
              未出现的星级表示本地区当前没有该星级、且出身地明确的干员。
              {aggregate.stars.length < 6 ? ` 本地区覆盖 ${aggregate.stars.length} 个星级档位。` : ''}
            </p>
          </Panel>
          <Panel title="性别构成" en="GENDER">
            <DonutChart items={aggregate.genders} total={aggregate.total} centerLabel="本地区干员" height={250} />
            <p className="panel__note">
              性别字段保留档案原始表述：女性 {female} 人、男性 {male} 人
              {otherGender > 0 ? `、其他表述 ${otherGender} 人` : ''}。未将「未知」「未公开」等归入男 / 女。
            </p>
          </Panel>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            种族构成
            <span className="section__sub">RACE COMPOSITION</span>
          </h2>
          <div className="section__aside">按人数降序 · Top {RACE_TOP_N}</div>
        </div>
        <Panel>
          <DistributionBar items={raceView.rows} total={aggregate.total} height={Math.max(200, raceView.rows.length * 26)} labelWidth={110} />
          <p className="panel__note">
            {raceView.restCount > 0
              ? `「其他 ${raceView.rest.length} 类」合计 ${raceView.restCount} 人，具体为：${raceView.rest
                  .map((r) => `${r.label} ${r.count}`)
                  .join('、')}。少数类别仅做汇总，未被删除。`
              : '本地区种族类别较少，已全部展示。'}
          </p>
        </Panel>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            六项综合体检评价
            <span className="section__sub">PHYSICAL EXAMINATION / ABSOLUTE COUNTS</span>
          </h2>
          <div className="section__aside">样本量 {aggregate.total} 人 · 绝对人数堆叠</div>
        </div>
        <Panel>
          <RatingMatrix distributions={aggregate.exams} height={340} />
          <RatingLegend categories={ratingCategories} />
          <div className="tiny faint" style={{ marginTop: 10, lineHeight: 1.8 }}>
            条形长度为人数，不使用百分比。评级为有序分类变量，不计算平均分、不假定等级等距；「■■」为档案保密标记，原样保留在最高评级位置。
            本地区样本量 {aggregate.total} 人，人数较少的评级类别在跨地区比较时需谨慎解释。
          </div>
        </Panel>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            该地区的故事
            <span className="section__sub">SIDE STORIES &amp; COLLECTIONS</span>
          </h2>
          <div className="section__aside">按故事主要发生地区归属 · 共 {stories.length} 个</div>
        </div>
        <Notice title="关于该区块">
          收录以本地区为主要发生地的 SideStory、插曲与故事集，摘要来自社区整理的 AI 生成资料，非官方原文。每个故事只按主要发生地区归入一个国家，跨国或多地区活动不在此列出；该区块仅作剧情索引，不参与干员统计。点击卡片可展开核心剧情。关键人物中，已实装干员以青色 ◆ 标记，可点击跳转其档案；未实装剧情人物以灰色 ◇ 标记。
        </Notice>
        <div className="chapter-list" style={{ marginTop: 12 }}>
          {stories.length ? (
            stories.map((story) => <StoryCard key={story.id} story={story} />)
          ) : (
            <div className="empty">
              <div className="empty__title">暂未收录发生在本地区的故事</div>
              <div className="small">
                在当前 SideStory 与插曲的摘要数据中，没有以该地区为主要舞台的故事；这不代表该地区在游戏中没有相关剧情。
              </div>
            </div>
          )}
        </div>
        {stories.length ? (
          <p className="panel__note">
            摘要数据共收录 {STORY_EVENTS.meta.count} 个活动（SideStory / 插曲 {STORY_EVENTS.meta.categoryCounts.sidestory} 个、故事集 {STORY_EVENTS.meta.categoryCounts.collection} 个；生成于 {STORY_EVENTS.meta.generatedAt}，
            {STORY_EVENTS.meta.source}）；另有 {STORY_EVENTS.meta.unassigned.length} 个跨地区或以罗德岛为主舞台的故事未归入单一国家，
            {STORY_EVENTS.meta.missing.length} 个 2026 年 5 月之后的活动尚未收录。
          </p>
        ) : null}
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            本地区干员
            <span className="section__sub">OPERATORS IN THIS REGION</span>
          </h2>
          <div className="section__aside">
            共 {operators.length} 人 ·{' '}
            <Link to={`/operators?origin=${country.id}`} style={{ fontSize: 11 }}>
              在数据库中查看全部 →
            </Link>
          </div>
        </div>
        <div className="operator-grid">
          {operators.slice(0, 12).map((op) => (
            <OperatorCard key={op.id} operator={op} />
          ))}
        </div>
        {operators.length > 12 ? (
          <p className="panel__note">
            仅显示前 12 名干员，<Link to={`/operators?origin=${country.id}`}>前往干员数据库查看全部 {operators.length} 名 →</Link>
          </p>
        ) : null}
      </section>

      <section className="section">
        <Notice title="数据口径说明">
          本页仅统计档案「出身地」明确指向 {country.name} 的干员（共 {aggregate.total} 人）。
          所属势力为 {country.name} 但出身地为其他地区的干员不计入本页；
          出身地未公开或无法对应地图地区的干员不会被推测分配到本地区。
          国家简介为编辑整理的世界观概述，非官方档案原文。
        </Notice>
      </section>
    </div>
  );
}
