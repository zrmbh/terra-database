import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import Notice from '../components/common/Notice.jsx';
import StatCard from '../components/common/StatCard.jsx';
import GroupedBar from '../components/charts/GroupedBar.jsx';
import RatingMatrix from '../components/charts/RatingMatrix.jsx';
import RatingLegend, { collectRatingCategories } from '../components/charts/RatingLegend.jsx';
import { CLASS_ORDER } from '../data/mappings/classes.js';
import { STARS } from '../data/mappings/stars.js';
import { GENDERS, getGenderMeta } from '../data/mappings/genders.js';
import { countryAggregate, countriesWithData, OVERALL } from '../utils/aggregate.js';
import { formatPercent } from '../utils/format.js';

const RACE_COMPARE_LIMIT = 12;

function compareRows(aggregateA, aggregateB, labels, extract) {
  return labels.map((label) => {
    const a = extract(aggregateA, label);
    const b = extract(aggregateB, label);
    return {
      label,
      a,
      b,
      diffShare: (aggregateA.total ? a / aggregateA.total : 0) - (aggregateB.total ? b / aggregateB.total : 0),
    };
  });
}

export default function ComparisonPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const options = useMemo(() => countriesWithData(), []);
  const validIds = useMemo(() => new Set(options.map((item) => item.country.id)), [options]);

  const leftId = validIds.has(searchParams.get('left')) ? searchParams.get('left') : options[0]?.country.id;
  const rightId = validIds.has(searchParams.get('right'))
    ? searchParams.get('right')
    : options.find((item) => item.country.id !== leftId)?.country.id;

  const left = countryAggregate(leftId);
  const right = countryAggregate(rightId);

  const setSide = (side, value) => {
    const next = { left: leftId, right: rightId };
    next[side] = value;
    setSearchParams(next);
  };

  const classLabels = useMemo(
    () => CLASS_ORDER.filter((name) => left.classes.some((c) => c.key === name) || right.classes.some((c) => c.key === name)),
    [left, right]
  );

  const classRows = useMemo(
    () => compareRows(left, right, classLabels, (aggregate, label) => aggregate.classes.find((c) => c.key === label)?.count || 0),
    [left, right, classLabels]
  );

  const starLabels = useMemo(() => STARS.map((s) => s.label), []);
  const starRows = useMemo(
    () =>
      compareRows(left, right, STARS.map((s) => s.value), (aggregate, value) => aggregate.stars.find((s) => s.key === value)?.count || 0),
    [left, right]
  );

  const genderRows = useMemo(() => {
    const labels = GENDERS.map((g) => g.key).filter(
      (key) => left.genders.some((g) => g.key === key) || right.genders.some((g) => g.key === key)
    );
    return compareRows(left, right, labels, (aggregate, key) => aggregate.genders.find((g) => g.key === key)?.count || 0);
  }, [left, right]);

  const raceRows = useMemo(() => {
    const allLabels = [...new Set([...left.races.map((r) => r.key), ...right.races.map((r) => r.key)])];
    const rows = compareRows(left, right, allLabels, (aggregate, key) => aggregate.races.find((r) => r.key === key)?.count || 0);
    return rows.sort((a, b) => b.a + b.b - (a.a + a.b));
  }, [left, right]);

  const raceTop = raceRows.slice(0, RACE_COMPARE_LIMIT);
  const raceRestCount = raceRows.length - raceTop.length;

  const ratingCategories = useMemo(
    () => collectRatingCategories({ ...left.exams, ...right.exams }),
    [left, right]
  );

  const smallSample =
    left.total < 10 || right.total < 10;

  return (
    <div className="page">
      <PageHeader
        eyebrow="04 / COMPARISON"
        title="国家数据比较"
        subtitle="REGION COMPARISON"
        desc="选择两个国家或地区，比较干员规模、职业、星级、性别、种族构成与六项综合体检评价的绝对人数分布。两侧样本量同时显示；人数差异受地区干员规模影响，不能直接解释为能力或评价差异。"
        actions={
          <>
            <Link className="btn btn--sm" to={`/country/${leftId}`}>
              {left.country.name} 分析页
            </Link>
            <Link className="btn btn--sm btn--ghost" to={`/country/${rightId}`}>
              {right.country.name} 分析页
            </Link>
            <Link className="btn btn--sm btn--ghost" to="/">
              返回地图
            </Link>
          </>
        }
      />

      <Panel title="选择比较对象" en="SELECT REGIONS">
        <div className="compare-selects">
          <label className="field" style={{ minWidth: 200 }}>
            <span className="field__label">REGION A / 地区 A</span>
            <select className="select" value={leftId} onChange={(event) => setSide('left', event.target.value)}>
              {options.map(({ country, count }) => (
                <option key={country.id} value={country.id}>
                  {country.name}（{count} 人）
                </option>
              ))}
            </select>
          </label>

          <div className="compare-vs">VS</div>

          <label className="field" style={{ minWidth: 200 }}>
            <span className="field__label">REGION B / 地区 B</span>
            <select className="select" value={rightId} onChange={(event) => setSide('right', event.target.value)}>
              {options.map(({ country, count }) => (
                <option key={country.id} value={country.id}>
                  {country.name}（{count} 人）
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="btn btn--sm btn--ghost"
            onClick={() => setSearchParams({ left: rightId, right: leftId })}
          >
            ⇄ 交换
          </button>
        </div>
      </Panel>

      <section className="section">
        <div className="compare-head">
          <Link
            className="compare-pick"
            to={`/operators?origin=${left.country.id}`}
            aria-label={`查看 ${left.country.name} 的干员汇总`}
          >
            <div className="compare-pick__label">REGION A</div>
            <div className="compare-pick__name">{left.country.name}</div>
            <div className="compare-pick__meta">
              {left.total} 人 · 占纳入统计 {formatPercent(left.total, OVERALL.mappedTotal)}
            </div>
            <div className="compare-pick__hint">点击查看 {left.total} 名干员 →</div>
          </Link>
          <div className="compare-vs">VS</div>
          <Link
            className="compare-pick compare-pick--right"
            to={`/operators?origin=${right.country.id}`}
            aria-label={`查看 ${right.country.name} 的干员汇总`}
          >
            <div className="compare-pick__label">REGION B</div>
            <div className="compare-pick__name">{right.country.name}</div>
            <div className="compare-pick__meta">
              {right.total} 人 · 占纳入统计 {formatPercent(right.total, OVERALL.mappedTotal)}
            </div>
            <div className="compare-pick__hint">点击查看 {right.total} 名干员 →</div>
          </Link>
        </div>

                {leftId === rightId ? (
          <div style={{ marginTop: 12 }}>
            <Notice variant="warn" title="两侧选择了同一个地区">
              请为地区 B 选择另一个国家或地区以查看对比结果。
            </Notice>
          </div>
        ) : null}

        {smallSample ? (
          <div style={{ marginTop: 12 }}>
            <Notice variant="warn" title="样本量提示">
              至少一侧的样本量少于 10 人（{left.country.name} {left.total} 人 / {right.country.name} {right.total} 人）。
              在这样的小样本下，构成比例与评级分布波动很大，比较结果仅供参考，不具推断意义。
            </Notice>
          </div>
        ) : null}
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            规模对比
            <span className="section__sub">SAMPLE SIZE</span>
          </h2>
          <div className="section__aside">绝对人数比较必须同时查看样本量</div>
        </div>
        <div className="stat-grid">
          <StatCard label={`${left.country.name} · 干员数`} value={left.total} unit="人" hint={`职业 ${left.classCount} 类 / 种族 ${left.raceCount} 种`} />
          <StatCard label={`${right.country.name} · 干员数`} value={right.total} unit="人" hint={`职业 ${right.classCount} 类 / 种族 ${right.raceCount} 种`} />
          <StatCard
            label="人数差"
            value={Math.abs(left.total - right.total)}
            unit="人"
            hint={`${left.total >= right.total ? left.country.name : right.country.name} 较多`}
          />
          <StatCard
            label="两侧合计"
            value={left.total + right.total}
            unit="人"
            hint={`占纳入国家统计 ${formatPercent(left.total + right.total, OVERALL.mappedTotal)}`}
          />
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            职业分布对比
            <span className="section__sub">CLASS DISTRIBUTION</span>
          </h2>
          <div className="section__aside">绝对人数 · 并列条形</div>
        </div>
        <Panel note="两组数据的样本量不同，条形长度差异部分来自干员总数差异；右侧表格给出各职业在两个地区内部的占比与差值（百分点）。">
          <GroupedBar
            labels={classLabels}
            seriesA={{ name: left.country.name, color: '#4fc3d9', values: classLabels.map((l) => left.classes.find((c) => c.key === l)?.count || 0), sample: left.total }}
            seriesB={{ name: right.country.name, color: '#d8973c', values: classLabels.map((l) => right.classes.find((c) => c.key === l)?.count || 0), sample: right.total }}
            height={Math.max(240, classLabels.length * 38)}
          />

          <div className="table-wrap" style={{ marginTop: 14 }}>
            <table className="data-table" style={{ minWidth: 520 }}>
              <thead>
                <tr>
                  <th>职业</th>
                  <th style={{ textAlign: 'right' }}>{left.country.name}</th>
                  <th style={{ textAlign: 'right' }}>占比</th>
                  <th style={{ textAlign: 'right' }}>{right.country.name}</th>
                  <th style={{ textAlign: 'right' }}>占比</th>
                  <th style={{ textAlign: 'right' }}>占比差</th>
                </tr>
              </thead>
              <tbody>
                {classRows.map((row) => (
                  <tr key={row.label}>
                    <td className="cell-name">{row.label}</td>
                    <td style={{ textAlign: 'right' }}>{row.a}</td>
                    <td style={{ textAlign: 'right' }}>{formatPercent(row.a, left.total)}</td>
                    <td style={{ textAlign: 'right' }}>{row.b}</td>
                    <td style={{ textAlign: 'right' }}>{formatPercent(row.b, right.total)}</td>
                    <td
                      style={{
                        textAlign: 'right',
                        color: Math.abs(row.diffShare) < 0.0001 ? 'var(--text-faint)' : row.diffShare > 0 ? 'var(--accent)' : 'var(--warn)',
                      }}
                    >
                      {row.diffShare > 0 ? '+' : ''}
                      {(row.diffShare * 100).toFixed(1)} pp
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            星级与性别对比
            <span className="section__sub">RARITY &amp; GENDER</span>
          </h2>
        </div>
        <div className="grid grid-2">
          <Panel title="星级分布" en="RARITY">
            <GroupedBar
              labels={starLabels}
              seriesA={{ name: left.country.name, color: '#4fc3d9', values: starRows.map((r) => r.a), sample: left.total }}
              seriesB={{ name: right.country.name, color: '#d8973c', values: starRows.map((r) => r.b), sample: right.total }}
              height={260}
              labelWidth={72}
            />
          </Panel>
          <Panel title="性别构成" en="GENDER">
            <GroupedBar
              labels={genderRows.map((row) => getGenderMeta(row.label).label)}
              seriesA={{ name: left.country.name, color: '#4fc3d9', values: genderRows.map((r) => r.a), sample: left.total }}
              seriesB={{ name: right.country.name, color: '#d8973c', values: genderRows.map((r) => r.b), sample: right.total }}
              height={260}
              labelWidth={72}
            />
          </Panel>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            种族分布对比
            <span className="section__sub">RACE DISTRIBUTION</span>
          </h2>
          <div className="section__aside">按两地区合计人数降序 · 前 {RACE_COMPARE_LIMIT} 类</div>
        </div>
        <Panel
          note={
            raceRestCount > 0
              ? `其余 ${raceRestCount} 个种族类别未在图中展开（两侧合计人数较少，未被删除）。可在干员数据库中按地区筛选后查看完整构成。`
              : '两地区的种族类别已全部展示。'
          }
        >
          <GroupedBar
            labels={raceTop.map((row) => row.label)}
            seriesA={{ name: left.country.name, color: '#4fc3d9', values: raceTop.map((r) => r.a), sample: left.total }}
            seriesB={{ name: right.country.name, color: '#d8973c', values: raceTop.map((r) => r.b), sample: right.total }}
            height={Math.max(240, raceTop.length * 26)}
            labelWidth={110}
          />
        </Panel>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            六项综合体检评价对比
            <span className="section__sub">SIX EXAM ITEMS / ABSOLUTE COUNTS</span>
          </h2>
          <div className="section__aside">
            {left.country.name} {left.total} 人 · {right.country.name} {right.total} 人
          </div>
        </div>
        <div className="grid grid-2">
          <Panel title={left.country.name} en={`SAMPLE ${left.total}`}>
            <RatingMatrix distributions={left.exams} height={320} showMissing={false} compact />
          </Panel>
          <Panel title={right.country.name} en={`SAMPLE ${right.total}`}>
            <RatingMatrix distributions={right.exams} height={320} showMissing={false} compact />
          </Panel>
        </div>
        <Panel>
          <RatingLegend categories={ratingCategories} />
          <div className="tiny faint" style={{ marginTop: 8, lineHeight: 1.8 }}>
            两侧共用同一评级颜色映射；条形长度均为绝对人数，不使用百分比替代。样本量差异较大时，请优先比较分布形态而非绝对长度。
            「■■」为档案保密标记，原样保留并显示在最高评级位置；缺失值不计入任何评级。
          </div>
        </Panel>
      </section>

      <section className="section">
        <Notice variant="warn" title="解释限制">
          两国干员人数差异会直接影响所有绝对人数的对比结果。本页仅做描述性对比，
          不构成对任何国家、组织或虚构角色的能力评价，也不将虚构档案数据与现实人群特征相联系。
        </Notice>
      </section>
    </div>
  );
}
