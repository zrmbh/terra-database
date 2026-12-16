import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import Notice from '../components/common/Notice.jsx';
import CharacterTags from '../components/story/CharacterTags.jsx';
import { OPERATORS } from '../data/index.js';
import { OVERALL } from '../utils/aggregate.js';
import { formatPercent } from '../utils/format.js';
import MAINLINE from '../data/story/mainline.json';

const REGION_TOP_N = 20;
const { meta: STORY_META, acts: STORY_ACTS, chapters: STORY_CHAPTERS } = MAINLINE;

function scrollToAct(actId) {
  const el = document.getElementById(`act-${actId}`);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function MainStoryPage() {
  const rows = useMemo(() => OVERALL.storyRegions.slice(0, REGION_TOP_N), []);
  const max = rows[0]?.count || 1;
  const covered = useMemo(() => OVERALL.factionCount, []);
  const storyOperatorCount = useMemo(() => OPERATORS.filter((op) => op.storyRegions.length > 0).length, []);
  const noStoryCount = OPERATORS.length - storyOperatorCount;
  const storyPairCount = useMemo(() => OPERATORS.reduce((acc, op) => acc + op.storyRegions.length, 0), []);

  return (
    <div className="page">
      <PageHeader
        eyebrow="05 / MAIN STORY"
        title="主线剧情档案"
        subtitle="MAIN THEME / STORY SUMMARIES"
        desc="收录《明日方舟》主线（主题曲）序章至第 17 章「相变临界」的剧情概要。每章包含一句话概要与可展开的核心剧情、关键人物、场景标签；剧情摘要来自社区整理的二次资料（AI 生成），并非官方原文，请以游戏内剧情与 PRTS 为准。"
        meta={
          <>
            <span className="tag tag--accent">主线 {STORY_META.chapterCount} 章</span>
            <span className="tag">至 EP17 相变临界</span>
            <span className="tag tag--warn">完整主线剧透</span>
            <span className="tag">摘要生成于 {STORY_META.generatedAt}</span>
          </>
        }
      />

      <section className="story-hero">
        <div className="section__sub" style={{ marginBottom: 8 }}>
          MAIN THEME / PROLOGUE — EP17
        </div>
        <h2 style={{ fontSize: 18, letterSpacing: '0.04em' }}>从切尔诺伯格，到乌萨斯的雪原</h2>
        <p className="dim" style={{ marginTop: 10, maxWidth: 860, fontSize: 13, lineHeight: 1.9 }}>
          主线以失忆的博士被罗德岛从切尔诺伯格唤醒为起点，经历切尔诺伯格事变与整合运动、维多利亚伦蒂尼姆的萨卡兹战争，
          直至普瑞赛斯苏醒与乌萨斯的能源危机。本页按三幕组织：第一幕（序章—第 8 章）为切尔诺伯格与整合运动，
          第二幕（第 9—14 章，「残阳」）为维多利亚，第三幕（第 15—17 章，「裂变」）为普瑞赛斯与乌萨斯。
        </p>
        <p className="dim" style={{ marginTop: 8, maxWidth: 860, fontSize: 12, lineHeight: 1.9 }}>
          每个章节默认只显示一句话概要，点击「展开核心剧情」可查看核心剧情段落、关键人物与场景标签；关键人物中青色 ◆ 为已实装干员（可点击进入档案），灰色 ◇ 为未实装的剧情人物。
        </p>
        <div className="act-nav">
          {STORY_ACTS.map((act) => (
            <button key={act.id} type="button" className="tag tag--accent" onClick={() => scrollToAct(act.id)}>
              {act.label} · {act.title}
            </button>
          ))}
        </div>
      </section>

      <section className="section">
        <Notice variant="warn" title="剧透提示 & 资料来源说明">
          本页包含主线序章至第 17 章的全部剧透。剧情摘要来自社区仓库{' '}
          <a href={STORY_META.sourceUrl} target="_blank" rel="noreferrer noopener">
            {STORY_META.source}
          </a>{' '}
          的编译整理（每章标注生成日期与模型：{STORY_META.model}），属于二次资料而非官方原文；
          章节名称与顺序已对照 PRTS 剧情一览，序章至第 2 章与 wiki.gg Synopsis 核对过，第 3 章以后尚未逐章核对原文。
        </Notice>
      </section>

      {STORY_ACTS.map((act) => {
        const list = STORY_CHAPTERS.filter((ch) => ch.act === act.id);
        return (
          <section className="section" id={`act-${act.id}`} key={act.id}>
            <div className="section__head">
              <h2 className="section__title">
                {act.label} · {act.title}
                <span className="section__sub">{act.en}</span>
              </h2>
              <div className="section__aside">
                {act.range} · {list.length} 章
              </div>
            </div>
            <div className="chapter-list">
              {list.map((ch) => (
                <article key={ch.id} className="chapter-card">
                  <div className="chapter-card__top">
                    <div className="chapter-card__heading">
                      <span className="chapter-card__index">{ch.chapterLabel}</span>
                      <h3 className="chapter-card__title">{ch.title}</h3>
                    </div>
                    <span className="chapter-card__en">{ch.titleEn}</span>
                  </div>

                  <p className="chapter-card__summary">{ch.summary}</p>

                  <details className="chapter-details">
                    <summary>展开核心剧情 · 关键人物 · 场景</summary>
                    <div className="chapter-card__plot">
                      {ch.plot.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                    </div>

                    {ch.characters.length ? (
                      <div className="chapter-card__meta">
                        <span className="chapter-card__meta-label">关键人物</span>
                        <CharacterTags names={ch.characters} />
                      </div>
                    ) : null}

                    {ch.scenes.length ? (
                      <div className="chapter-card__meta">
                        <span className="chapter-card__meta-label">场景标签</span>
                        <div className="tag-row">
                          {ch.scenes.map((name) => (
                            <span key={name} className="tag tag--muted">
                              {name}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    <div className="chapter-card__source">
                      摘要来源：
                      <a href={ch.sourceUrl} target="_blank" rel="noreferrer noopener">
                        {ch.sourceFile}
                      </a>
                      （社区整理 · 非官方原文）
                    </div>
                  </details>
                </article>
              ))}
            </div>
          </section>
        );
      })}

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            数据来源与口径
            <span className="section__sub">SOURCES &amp; NOTES</span>
          </h2>
        </div>
        <Panel>
          <div className="doc__meta-grid" style={{ margin: 0 }}>
            <div className="doc__meta-row">
              <dt>覆盖范围</dt>
              <dd>{STORY_META.coverage}，共 {STORY_META.chapterCount} 章</dd>
            </div>
            <div className="doc__meta-row">
              <dt>摘要来源</dt>
              <dd>
                <a href={STORY_META.sourceUrl} target="_blank" rel="noreferrer noopener">
                  {STORY_META.source}
                </a>{' '}
                的 <code>kb/summaries/events/main_0.md … main_17.md</code>
              </dd>
            </div>
            <div className="doc__meta-row">
              <dt>生成信息</dt>
              <dd>
                生成日期 {STORY_META.generatedAt} · 模型 {STORY_META.model}
              </dd>
            </div>
            <div className="doc__meta-row">
              <dt>内容性质</dt>
              <dd>{STORY_META.sourceNote}</dd>
            </div>
            <div className="doc__meta-row">
              <dt>已核对</dt>
              <dd>{STORY_META.checkedAgainst.join('；')}</dd>
            </div>
          </div>
          <p className="panel__note" style={{ marginTop: 12 }}>
            第二幕「残阳」与第三幕「裂变」的分组名称依据萌娘百科各章节条目导航（搜索片段），PRTS 未标注 Act 名称。
            若用于正式发布，建议逐章对照游戏原文或 PRTS 剧情页校订。
          </p>
        </Panel>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            剧情关联地区分布
            <span className="section__sub">STORY-LINKED REGIONS</span>
          </h2>
          <div className="section__aside">来自干员档案正文的地点词表匹配 · 按干员去重</div>
        </div>
        <Panel
          note="该字段为派生数据：对干员档案「客观履历」「档案资料」等正文做泰拉地区词表匹配，取明确提及的地点。它反映「档案明确提及」，不等同于出场时长、主线归属或出身地，也不等同于上方按章节整理的剧情概要。"
        >
          <div className="region-bars">
            {rows.map((row) => (
              <Link
                key={row.key}
                to={`/operators?q=${encodeURIComponent(row.key)}`}
                className="region-bar"
                style={{ color: 'inherit' }}
                title={`在干员数据库中搜索「${row.key}」`}
              >
                <span>{row.label}</span>
                <span className="region-bar__track">
                  <span className="region-bar__fill" style={{ width: `${Math.round((row.count / max) * 100)}%` }} />
                </span>
                <span className="region-bar__value">
                  {row.count}
                  <span className="faint" style={{ fontSize: 9.5 }}>
                    {' '}
                    {formatPercent(row.count, OVERALL.total)}
                  </span>
                </span>
              </Link>
            ))}
          </div>
          <p className="panel__note">
            共 {OVERALL.storyRegions.length} 个地区被档案正文提及，按干员去重统计，合计 {storyPairCount} 条「干员—地区」关联。
            拥有剧情关联地区记录的干员共 {storyOperatorCount} 人，其余 {noStoryCount} 人档案未提及具体地区（主要为机械单位与部分低星干员）。
          </p>
        </Panel>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            三个字段的区别
            <span className="section__sub">ORIGIN ≠ FACTION ≠ STORY REGION</span>
          </h2>
        </div>
        <div className="grid grid-3">
          <Panel title="出身地" en="ORIGIN">
            <p className="small dim" style={{ lineHeight: 1.9 }}>
              用于国家地图入口与国家统计。只有明确可对应地图地区的出身地才纳入统计；未知、未公开、空白一律不纳入，也不做任何推测。
            </p>
          </Panel>
          <Panel title="所属势力" en="FACTION">
            <p className="small dim" style={{ lineHeight: 1.9 }}>
              用于组织分类与筛选（如罗德岛、企鹅物流、莱茵生命）。罗德岛是组织而非国家，因此不会出现在国家地图统计中。当前共 {covered} 个主势力。
            </p>
          </Panel>
          <Panel title="剧情关联地区" en="STORY REGION">
            <p className="small dim" style={{ lineHeight: 1.9 }}>
              表示档案正文中明确提及的地点，用于剧情模块与检索，不参与国家统计，也不用于推断出身地或阵营归属。
            </p>
          </Panel>
        </div>
      </section>
    </div>
  );
}
