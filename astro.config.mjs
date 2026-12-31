import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

const basePath = process.env.BASE_PATH !== undefined ? process.env.BASE_PATH : '/vetanmeter';
const siteUrl =
  process.env.SITE_URL ||
  (basePath === '/' ? 'https://vetanmeter.sanjayverma828828.workers.dev' : 'https://sanjayv1992.github.io');

export default defineConfig({
  site: siteUrl,
  base: basePath,
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.includes('/404'),
    }),
  ],
  build: {
    inlineStylesheets: 'auto',
  },
  vite: {
    build: {
      target: 'es2020',
    },
  },
});
