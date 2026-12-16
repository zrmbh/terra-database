import { Link, useLocation } from 'react-router-dom';
import { DATA_TOTAL, DATA_VERSION } from '../../data/index.js';

const NAV_ITEMS = [
  { to: '/', en: 'WORLD MAP', cn: '泰拉世界', match: (path) => path === '/' },
  { to: '/statistics', en: 'STATISTICS', cn: '整体统计', match: (p) => p.startsWith('/statistics') },
  { to: '/operators', en: 'OPERATORS', cn: '干员数据库', match: (p) => p.startsWith('/operators') },
  { to: '/comparison', en: 'COMPARISON', cn: '国家比较', match: (p) => p.startsWith('/comparison') },
  { to: '/main-story', en: 'MAIN STORY', cn: '主线档案', match: (p) => p.startsWith('/main-story') },
  { to: '/about', en: 'ABOUT', cn: '关于', match: (p) => p.startsWith('/about') },
];

function BrandMark() {
  return (
    <svg className="nav-brand__mark" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 2 30 9v14L16 30 2 23V9Z" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.85" />
      <path d="M16 7 25 11.5v9L16 25 7 20.5v-9Z" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
      <path d="M16 11.5 21 14v4.5L16 21l-5-2.5V14Z" fill="currentColor" opacity="0.65" />
      <path d="M16 2v5M16 25v5" stroke="currentColor" strokeWidth="0.7" opacity="0.4" />
    </svg>
  );
}

export default function TopNav() {
  const { pathname } = useLocation();

  return (
    <header className="nav">
      <Link to="/" className="nav-brand" aria-label="TERRA DATABASE 首页">
        <BrandMark />
        <span className="nav-brand__text">
          <span className="nav-brand__title">TERRA DATABASE</span>
          <span className="nav-brand__sub">THE WORLD OF ARKNIGHTS</span>
        </span>
      </Link>

      <nav className="nav-links" aria-label="主导航">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`nav-link${item.match(pathname) ? ' is-active' : ''}`}
            aria-current={item.match(pathname) ? 'page' : undefined}
          >
            <span className="nav-link__en">{item.en}</span>
            <span className="nav-link__cn">{item.cn}</span>
          </Link>
        ))}
      </nav>

      <div className="nav-meta">
        <span className="nav-meta__dot" />
        <span>REC {DATA_TOTAL}</span>
        <span style={{ opacity: 0.45 }}>|</span>
        <span title={`数据集版本：${DATA_VERSION}`}>DB {DATA_VERSION || 'ONLINE'}</span>
      </div>
    </header>
  );
}
