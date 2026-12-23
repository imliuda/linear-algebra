import { defineConfig } from 'astro/config';
import { siteBase, prefixLinks } from './scripts/site-base.mjs';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { toHtml } from 'hast-util-to-html';
import { fileURLToPath } from 'node:url';

// Collapse KaTeX HAST subtrees in MDX into single set:html spans so Rollup
// does not allocate gigabytes of JSX AST nodes while keeping identical HTML.
function rehypeFreezeKatex() {
  const walk = (node) => {
    if (!node || !Array.isArray(node.children)) return;
    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i];
      const cls = child?.properties?.className;
      const classes = Array.isArray(cls) ? cls : typeof cls === 'string' ? cls.split(/\s+/) : [];
      if (child?.type === 'element' && (classes.includes('katex-display') || classes.includes('katex'))) {
        node.children[i] = {
          type: 'mdxJsxTextElement',
          name: child.tagName,
          attributes: [
            { type: 'mdxJsxAttribute', name: 'class', value: classes.join(' ') },
            { type: 'mdxJsxAttribute', name: 'set:html', value: toHtml(child.children) },
          ],
          children: [],
        };
      } else {
        walk(child);
      }
    }
  };
  return (tree) => walk(tree);
}

const mathPlugins = {
  remarkPlugins: [remarkMath],
  rehypePlugins: [[rehypeKatex, { output: 'htmlAndMathml', throwOnError: false }]],
};

const mdxMathPlugins = {
  remarkPlugins: [remarkMath],
  rehypePlugins: [[rehypeKatex, { output: 'htmlAndMathml', throwOnError: false }], rehypeFreezeKatex],
};

// Set SITE_URL at build time for canonical URLs and the sitemap.
const site = process.env.SITE_URL || 'http://localhost:4321';

export default defineConfig({
  site,
  base: siteBase + '/',
  integrations: [
    mdx(mdxMathPlugins),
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
