import { Link } from 'react-router-dom';
import { DATA_TOTAL, DATA_VERSION } from '../../data/index.js';

export default function SiteFooter() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div>
          <div className="footer__brand">TERRA DATABASE · THE WORLD OF ARKNIGHTS</div>
          <div style={{ marginTop: 6 }}>
            泰拉世界干员与国家数据可视化平台 · 数字人文课程项目 · 数据快照 {DATA_VERSION} · 共 {DATA_TOTAL} 条干员记录
          </div>
          <div style={{ marginTop: 4, opacity: 0.72 }}>
            非官方粉丝研究项目。《明日方舟》及相关设定的权利归 Hypergryph / 鹰角网络所有；本项目仅用于学术研究与数据可视化演示。
          </div>
        </div>
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
          <Link to="/about">数据来源与统计口径</Link>
          <Link to="/statistics">整体统计</Link>
          <Link to="/operators">干员数据库</Link>
        </div>
      </div>
    </footer>
  );
}
