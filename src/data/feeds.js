import { articles, route, site } from './site.js';

export const notesFor = lang => articles.filter(a => a.lang === lang && a.group === 'notes')
  .sort((a,b) => b.published.localeCompare(a.published) || a.order - b.order);

const escapeXML = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function feed(lang, json) {
  const language = lang === 'zh' ? 'zh-Hans' : 'en';
  const title = lang === 'zh' ? '方宁博士 · 研究笔记' : 'Ning Fang, PhD · Research notes';
  const home = site + route(lang, 'notes');
  const feedUrl = site + route(lang) + (json ? 'feed.json' : 'rss.xml');
  const items = notesFor(lang).map(a => {
    const url = site + route(lang, a.path);
    return {
      // Keep stable IDs so feed readers do not re-announce existing articles on migration.
      id: 'https://fangnster.github.io' + route(lang, a.path), url, title: a.headline, summary: a.abstract, content_text: a.markdown,
      date_published: new Date(a.published).toISOString(), date_modified: new Date(a.updated).toISOString(),
    };
  });
  if (json) return Response.json({
    version: 'https://jsonfeed.org/version/1.1', title, language,
    home_page_url: home, feed_url: feedUrl, authors: [{name:'Ning Fang',url:site + route(lang)}], items,
  });
  const xml = items.map(i => `<item><title>${escapeXML(i.title)}</title>
    <link>${i.url}</link><guid isPermaLink="false">${i.id}</guid>
    <description>${escapeXML(i.summary)}</description>
    <pubDate>${new Date(i.date_published).toUTCString()}</pubDate></item>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${title}</title><link>${home}</link><description>${title}</description><language>${language}</language>
<atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>
${xml}
</channel></rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
