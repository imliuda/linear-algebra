import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';

export const siteBase = (process.env.SITE_BASE || '').replace(/\/$/, '');

// Astro prefixes its bundles and stylesheets, but preserves URLs authored
// in MDX, navigation data, templates and public/legacy.html verbatim.
export const prefixLinks = {
  name: 'textbook-links',
  hooks: {
    'astro:build:done': ({ dir }) => {
      if (!siteBase) return;
      const root = fileURLToPath(dir);
      for (const file of fs.readdirSync(root, { recursive: true })) {
        if (!file.endsWith('.html')) continue;
        const target = path.join(root, file);
        const $ = load(fs.readFileSync(target, 'utf8'));
        for (const attr of ['href', 'src', 'action']) {
          $(`[${attr}^="/"]`).each((_, el) => {
            const url = $(el).attr(attr);
            if (!url.startsWith('//') && !url.startsWith(siteBase + '/')) {
              $(el).attr(attr, siteBase + url);
            }
          });
        }
        fs.writeFileSync(target, $.html());
      }
    },
  },
};
