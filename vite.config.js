import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages 部署：使用相对基准路径，可直接放在任意仓库子路径下。
// 若部署到自定义域名或根路径，可改为 base: '/'。
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: 'docs',
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 1500,
  },
});
