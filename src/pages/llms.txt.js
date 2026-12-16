import { agentFile, articles, person, route, site } from '../data/site.js';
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
    '## Structured data for assistants',
    '',
    '- [Professional profile](' + agentFile() + '): Public experience, education, research, patents, project index and contact information in English and Chinese.',
    ...articles.filter((a) => a.lang === 'en').map((a) =>
      '- [' + (a.project || a.title) + '](' + agentFile(a.slug) + '): Full project notes in English and Chinese, with original links.'),
    '',
    'These endpoints count requests by day, document, bot label and verification status. No raw addresses or user-agent strings are stored in the counts.',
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
