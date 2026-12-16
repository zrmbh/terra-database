import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import TopNav from './TopNav.jsx';
import SiteFooter from './SiteFooter.jsx';

/** 路由切换时回到页面顶部 */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function AppShell() {
  return (
    <div className="app-shell">
      <ScrollToTop />
      <TopNav />
      <main className="app-main" id="main">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
