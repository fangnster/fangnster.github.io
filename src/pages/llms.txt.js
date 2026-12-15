import { articles, person, route, site } from '../data/site.js';
export function GET() {
  const sources = articles
    .filter((a) => a.lang === 'en')
    .map((a) => '- [' + a.title + '](' + site + route('en', a.path) + '): ' + a.summary);
  const lines = [
    '# Ning Fang, PhD | 方宁',
    '',
    '> ' + person.en.bio,
    '',
    '## Research and projects',
    '',
    ...sources,
    '',
    '## More information',
    '',
    '- [About](' + site + '/about/)',
    '- [Publications](' + site + '/publications/)',
    '- [Opportunities](' + site + '/opportunities/)',
    '- [中文主页](' + site + '/zh/)',
    '- [Bilingual profile](' + site + '/profile.json)',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
