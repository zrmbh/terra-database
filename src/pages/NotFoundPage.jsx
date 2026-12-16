import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="page">
      <div className="notfound">
        <div className="notfound__code">404</div>
        <h1 style={{ fontSize: 18, letterSpacing: '0.08em' }}>档案索引不存在</h1>
        <p className="dim" style={{ maxWidth: 420 }}>
          请求的页面不在本数据库中。可以返回泰拉世界地图，或直接进入干员数据库。
        </p>
        <div className="row gap-8 wrap">
          <Link className="btn btn--primary" to="/">
            返回世界地图
          </Link>
          <Link className="btn" to="/operators">
            打开干员数据库
          </Link>
        </div>
      </div>
    </div>
  );
}
