import { routes, languages, route, site, lastModified } from '../data/site.js';

export function GET() {
  const urls = languages.flatMap(lang => routes.map(path => {
    const alternates = [['en','en'], ['zh-Hans','zh'], ['x-default','en']].map(([locale, code]) =>
      '<xhtml:link rel="alternate" hreflang="' + locale + '" href="' + site + route(code, path) + '"/>');
    return '<url><loc>' + site + route(lang, path) + '</loc><lastmod>' + lastModified(lang, path) +
      '</lastmod>' + alternates.join('') + '</url>';
  }));
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
      urls.join('\n') + '\n</urlset>',
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
}
