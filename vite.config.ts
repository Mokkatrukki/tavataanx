import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  root: './',
  build: {
    outDir: './public',
    emptyOutDir: false,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'public/css/main.css'),
      },
      output: {
        assetFileNames: 'css/[name].css',
      },
    },
  },
  css: {
    postcss: './postcss.config.js',
  },
});
