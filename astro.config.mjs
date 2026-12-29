import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

const siteUrl = process.env.SITE_URL || 'https://sanjayv1992.github.io';
const basePath = process.env.BASE_PATH !== undefined ? process.env.BASE_PATH : '/vetanmeter';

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
