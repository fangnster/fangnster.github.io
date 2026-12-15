import { routes, languages, route, site } from '../data/site.js';

export function GET() {
  const urls = languages.flatMap((lang) =>
    routes.map((path) => '<url><loc>' + site + route(lang, path) + '</loc></url>'),
  );
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.join('\n') +
      '\n</urlset>',
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
