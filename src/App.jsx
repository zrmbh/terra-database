import { HashRouter } from 'react-router-dom';
import AppRoutes from './AppRoutes.jsx';

/**
 * 路由使用 HashRouter：GitHub Pages 等静态托管无需额外的 404 重写规则，
 * 任意页面刷新都能直接命中 index.html。
 */
export default function App() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}
