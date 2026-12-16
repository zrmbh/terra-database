import { Route, Routes } from 'react-router-dom';
import AppShell from './components/common/AppShell.jsx';
import HomePage from './pages/HomePage.jsx';
import StatisticsPage from './pages/StatisticsPage.jsx';
import OperatorsPage from './pages/OperatorsPage.jsx';
import OperatorDetailPage from './pages/OperatorDetailPage.jsx';
import CountryPage from './pages/CountryPage.jsx';
import ComparisonPage from './pages/ComparisonPage.jsx';
import MainStoryPage from './pages/MainStoryPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

/**
 * 路由表（不含 Router），便于在不同 Router 环境（浏览器 HashRouter / 测试 MemoryRouter）复用。
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="statistics" element={<StatisticsPage />} />
        <Route path="operators" element={<OperatorsPage />} />
        <Route path="operators/:id" element={<OperatorDetailPage />} />
        <Route path="country/:countryId" element={<CountryPage />} />
        <Route path="comparison" element={<ComparisonPage />} />
        <Route path="main-story" element={<MainStoryPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
