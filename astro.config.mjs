import { defineConfig } from 'astro/config';
import { siteBase, prefixLinks } from './scripts/site-base.mjs';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { fileURLToPath } from 'node:url';

const mathPlugins = {
  remarkPlugins: [remarkMath],
  rehypePlugins: [[rehypeKatex, { output: 'htmlAndMathml', throwOnError: false }]],
};

// Set SITE_URL at build time for canonical URLs and the sitemap.
const site = process.env.SITE_URL || 'http://localhost:4321';

export default defineConfig({
  site,
  base: siteBase + '/',
  integrations: [
    mdx(mathPlugins),
    react(),
    prefixLinks,
    sitemap({ filter: (page) => !page.endsWith('/search/') && !page.endsWith('/404/') }),
  ],
  markdown: {
    ...mathPlugins,
    shikiConfig: { theme: 'github-light-high-contrast' },
  },
  vite: {
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  },
  build: {
    format: 'directory',
  },
});
