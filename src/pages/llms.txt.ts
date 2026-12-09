import type { APIContext } from 'astro';
import type { Locale } from '@/i18n';
import { getPosts, postUrl } from '@/utils/blog';

/**
 * A short, factual summary of the site for AI assistants (https://llmstxt.org/).
 * Generated from the blog collection, so every published post is listed without manual edits.
 */
const sections: { locale: Locale; title: string; prefix: string }[] = [
  { locale: 'en', title: 'Articles (English)', prefix: '' },
  { locale: 'pt-br', title: 'Artigos (português)', prefix: '/pt-br' },
  { locale: 'es', title: 'Artículos (español)', prefix: '/es' }
];

const day = (date: Date) => date.toISOString().slice(0, 10);

export const GET = async ({ site }: APIContext) => {
  const posts = (await getPosts()).filter((post) => !post.data.draft);
  const url = (path: string) => new URL(path, site).toString();
  const updated = posts.reduce((latest, post) => {
    const date = post.data.updatedDate ?? post.data.pubDate;
    return date > latest ? date : latest;
  }, new Date(0));

  const lines = [
    '# Julio Cesar — jcesar.dev.br',
    '',
    '> Personal site of Julio Cesar, a software engineer building reliable APIs, financial integrations and developer tools with PHP, Laravel, Vue and Rust. It has a portfolio and a technical blog in English, Portuguese and Spanish.',
    '',
    `- Last updated: ${day(updated)}.`,
    '- Author of LocalCodePilot, an open-source desktop app for local development projects: https://localcodepilot.com.br/',
    '',
    '## Pages',
    '',
    ...sections.flatMap(({ prefix, title }) => [
      `- [Home${prefix ? ` (${title.split(' ')[1].replace(/[()]/g, '')})` : ''}](${url(`${prefix}/`)})`,
      `- [Blog${prefix ? ` (${title.split(' ')[1].replace(/[()]/g, '')})` : ''}](${url(`${prefix}/blog/`)}) · [RSS](${url(`${prefix}/rss.xml`)})`
    ]),
    `- [About](${url('/about/')})`,
    `- [Projects](${url('/projects/')})`,
    ...sections.flatMap(({ locale, title }) => {
      const items = posts.filter((post) => post.data.locale === locale);
      if (!items.length) return [];
      return [
        '',
        `## ${title}`,
        '',
        ...items.map((post) => `- [${post.data.title}](${url(postUrl(post))}): ${post.data.description} (${day(post.data.pubDate)})`)
      ];
    })
  ];

  return new Response(`${lines.join('\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
