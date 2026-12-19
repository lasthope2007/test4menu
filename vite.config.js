import { defineConfig } from 'vite';

// Repository site: https://lasthope2007.github.io/test4menu/
// The base path is always /test4menu/, so dev, preview and the production build
// all resolve public assets the same way as GitHub Pages.
export default defineConfig({
  base: '/test4menu/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    target: 'es2020',
    cssTarget: 'chrome100',
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
});
