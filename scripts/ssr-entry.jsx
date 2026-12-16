// SSR 渲染入口：供 scripts/verify-ssr.mjs 通过 Vite ssrLoadModule 调用
import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import AppRoutes from '../src/AppRoutes.jsx';

export function renderRoute(path) {
  return renderToString(
    React.createElement(MemoryRouter, { initialEntries: [path] }, React.createElement(AppRoutes))
  );
}

export default renderRoute;
