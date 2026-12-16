import { Link, useParams } from 'react-router-dom';
import Panel from '../components/common/Panel.jsx';
import Notice from '../components/common/Notice.jsx';
import { getOperator, DATA_TOTAL } from '../data/index.js';
import { EXAM_FIELDS, getRatingMeta, EMPTY_RATING_LABEL } from '../data/mappings/ratings.js';
import { getStarMeta } from '../data/mappings/stars.js';
import { getClassMeta } from '../data/mappings/classes.js';
import { getCountry } from '../data/mappings/countries.js';
import { withAlpha } from '../utils/color.js';

function RatingCard({ field, value }) {
  const meta = getRatingMeta(value);
  return (
    <div className="rating-card" style={{ '--rating-color': value ? meta.color : '#2a2f36' }}>
      <div className="rating-card__label">{field.en}</div>
      <div className="rating-card__name">{field.short}</div>
      {value ? (
        <div className="rating-card__value">
          <span className="swatch" style={{ background: meta.color }} />
          {value}
        </div>
      ) : (
        <div className="rating-card__value is-empty">{EMPTY_RATING_LABEL}</div>
      )}
    </div>
  );
}

function DefItem({ label, children, emptyText = '档案未提供' }) {
  const isEmpty = children === null || children === undefined || children === '' || (Array.isArray(children) && !children.length);
  return (
    <div className="def-item">
      <div className="def-item__label">{label}</div>
      <div className={`def-item__value${isEmpty ? ' is-empty' : ''}`}>{isEmpty ? emptyText : children}</div>
    </div>
  );
}

export default function OperatorDetailPage() {
  const { id } = useParams();
  const operator = getOperator(id);

  if (!operator) {
    return (
      <div className="page">
        <div className="notfound">
          <div className="notfound__code">NO RECORD</div>
          <p className="dim">未找到编号为 {id} 的干员档案。</p>
          <Link className="btn" to="/operators">
            返回干员数据库
          </Link>
        </div>
      </div>
    );
  }

  const country = operator.originCountryId ? getCountry(operator.originCountryId) : null;
  const classMeta = getClassMeta(operator.profession);
  const starMeta = getStarMeta(operator.rarity);

  const filteredOperators = (key, value) => `/operators?${key}=${encodeURIComponent(value)}`;

  return (
    <div className="page">
      <div className="crumbs">
        <Link to="/">WORLD MAP</Link>
        <span className="crumbs__sep">/</span>
        <Link to="/operators">OPERATORS</Link>
        <span className="crumbs__sep">/</span>
        <span>{operator.name}</span>
      </div>

      <section className="archive-hero">
        <div className="archive-hero__main">
          <div className="archive-hero__label">PERSONNEL ARCHIVE / {operator.id.toUpperCase()}</div>
          <h1 className="archive-hero__name">{operator.name}</h1>
          <div className="archive-hero__sub">
            <span className="tag" style={{ color: starMeta.color, borderColor: withAlpha(starMeta.color, 0.45) }}>
              {starMeta.label}
            </span>
            <span className="tag" style={{ color: classMeta.color, borderColor: withAlpha(classMeta.color, 0.45) }}>
              {operator.profession || '职业未记录'}
            </span>
            <span className="tag">{operator.gender || '性别未记录'}</span>
            {country ? (
              <Link className="tag tag--accent" to={`/country/${country.id}`}>
                出身地 · {country.name} →
              </Link>
            ) : (
              <span className="tag tag--warn">出身地未纳入国家统计</span>
            )}
            <span className="archive-hero__id">REC {String(operator.index).padStart(3, '0')} / {DATA_TOTAL}</span>
          </div>
        </div>
        <div className="row gap-8 wrap">
          <Link className="btn btn--sm" to={`/comparison?left=${operator.originCountryId || ''}`}>
            国家比较
          </Link>
          <Link className="btn btn--sm btn--ghost" to="/operators">
            返回列表
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            基本信息
            <span className="section__sub">BASIC PROFILE</span>
          </h2>
        </div>
        <div className="def-grid">
          <DefItem label="干员代号">{operator.name}</DefItem>
          <DefItem label="星级">{operator.rarity ? `${operator.rarity} 星` : ''}</DefItem>
          <DefItem label="职业">{operator.profession}</DefItem>
          <DefItem label="性别">{operator.gender}</DefItem>
          <DefItem label="画师">{operator.artist}</DefItem>
          <DefItem label="实装日期">{operator.releaseDate}</DefItem>
          <DefItem label="出身地（档案原文）">
            <span>
              {operator.origin || ''}
              {country ? (
                <>
                  {' '}
                  <Link to={`/country/${country.id}`} style={{ fontSize: 11 }}>
                    → {country.name} 分析
                  </Link>
                </>
              ) : null}
            </span>
          </DefItem>
          <DefItem label="出身地是否纳入国家统计">{operator.originMapped ? '是' : '否（不纳入任何国家）'}</DefItem>
          <DefItem label="种族">{operator.race}</DefItem>
          <DefItem label="所属势力">
            {operator.faction ? (
              <Link to={filteredOperators('faction', operator.faction)} style={{ color: 'inherit' }}>
                {operator.faction}
              </Link>
            ) : (
              ''
            )}
          </DefItem>
          <DefItem label="其他所属势力">
            {operator.otherFactions.length ? operator.otherFactions.join('、') : ''}
          </DefItem>
          <DefItem label="剧情关联地区" emptyText="档案未提及具体地区">
            {operator.storyRegions.length ? operator.storyRegions.join('、') : ''}
          </DefItem>
        </div>
        {!operator.originMapped ? (
          <div style={{ marginTop: 12 }}>
            <Notice variant="warn" title="该干员不纳入国家统计">
              档案出身地为「{operator.origin || '空白'}」，无法对应泰拉地图上的国家或地区。按照统计口径，不将其推测分配到任何国家，
              但其记录仍保留在全体数据库与整体统计中。
            </Notice>
          </div>
        ) : null}
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            六项综合体检评价
            <span className="section__sub">PHYSICAL EXAMINATION</span>
          </h2>
          <div className="section__aside">
            有效评价 {operator.ratedCount} / 6
            {operator.ratedCount < 6 ? ' · 缺失项按缺失处理' : ''}
          </div>
        </div>
        <div className="rating-cards">
          {EXAM_FIELDS.map((field) => (
            <RatingCard key={field.key} field={field} value={operator.ratings[field.key]} />
          ))}
        </div>
        <p className="panel__note" style={{ marginTop: 12 }}>
          评级保留游戏档案原文，包含「■■」保密标记与复合标注。评级为有序分类变量，等级之间距离不等，
          因此不计算综合分、不将评级转换为数值。
        </p>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="section__title">
            相关检索
            <span className="section__sub">RELATED QUERIES</span>
          </h2>
        </div>
        <Panel>
          <div className="tag-row">
            <Link className="tag tag--accent" to={filteredOperators('profession', operator.profession)}>
              同职业 · {operator.profession}
            </Link>
            <Link className="tag" to={filteredOperators('rarity', String(operator.rarity))}>
              同星级 · {operator.rarity} 星
            </Link>
            {operator.faction ? (
              <Link className="tag" to={filteredOperators('faction', operator.faction)}>
                同势力 · {operator.faction}
              </Link>
            ) : null}
            {operator.race ? (
              <Link className="tag" to={filteredOperators('race', operator.race)}>
                同种族 · {operator.race}
              </Link>
            ) : null}
            {country ? (
              <Link className="tag" to={filteredOperators('origin', country.id)}>
                同出身地 · {country.name}
              </Link>
            ) : null}
            <Link className="tag tag--muted" to="/about">
              数据口径说明
            </Link>
          </div>
        </Panel>
      </section>
    </div>
  );
}
