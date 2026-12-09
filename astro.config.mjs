import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

// lastmod for the sitemap: each post's updatedDate (or pubDate), and for each blog index and home
// page the date of the newest post in that language.
const prefixes = { en: '', 'pt-br': '/pt-br', es: '/es' };
const lastmod = new Map();
for (const [locale, prefix] of Object.entries(prefixes)) {
  let newest = '';
  for (const file of readdirSync(`./src/content/blog/${locale}`)) {
    const text = readFileSync(`./src/content/blog/${locale}/${file}`, 'utf8');
    if (/^draft:\s*true\s*$/m.test(text)) continue;
    const read = (name) => new RegExp(`^${name}:\\s*['"]?([^'"\\r\\n]+)`, 'm').exec(text)?.[1]?.trim();
    const date = read('updatedDate') ?? read('pubDate');
    if (!date) continue;
    const day = new Date(date).toISOString().slice(0, 10);
    lastmod.set(`${prefix}/blog/${file.replace(/\.mdx?$/, '')}/`, day);
    if (day > newest) newest = day;
  }
  lastmod.set(`${prefix}/blog/`, newest);
  lastmod.set(`${prefix}/`, newest);
}

export default defineConfig({
  site: 'https://www.jcesar.dev.br',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap({
      serialize(item) {
        const day = lastmod.get(new URL(item.url).pathname);
        if (day) item.lastmod = day;
        return item;
      }
    })
  ],
  compressHTML: true,
  prefetch: {
    prefetchAll: true
  },
  markdown: {
    syntaxHighlight: 'shiki',
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark'
      }
    }
  }
});
