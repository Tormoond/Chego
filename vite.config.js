import { defineConfig } from 'vite';
import glob from 'glob';
import injectHTML from 'vite-plugin-html-inject';
import FullReload from 'vite-plugin-full-reload';
import productFacts from './vite/product-facts';
import headTransition from './vite/head-transition';

export default defineConfig(({ command }) => {
  return {
    define: {
      [command === 'serve' ? 'global' : '_global']: {},
    },
    root: 'src',
    build: {
      sourcemap: true,
      // keep small images as files, so the lazy ones do not weigh down the HTML
      assetsInlineLimit: 0,
      rollupOptions: {
        input: glob.sync('./src/*.html'),
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              return 'vendor';
            }
          },
          entryFileNames: 'commonHelpers.js',
        },
      },
      outDir: '../dist',
    },
    // productFacts goes after injectHTML: it fills in the finished pages
    plugins: [
      injectHTML(),
      productFacts(),
      headTransition(),
      FullReload(['./src/**/**.html', './src/data/*.json']),
    ],
  };
});
