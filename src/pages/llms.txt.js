import { agentFile, articles, person, route, site, papers } from '../data/site.js';
export function GET() {
  const en = articles.filter(a => a.lang === 'en');
  const lines = [
    '# Ning Fang, PhD · 方宁博士 · @' + person.handle,
    '',
    '> Independent AI researcher and engineer working on coding agent evaluation, banking AI and Polymarket wallet analysis. Open to engineering roles, consulting and joint research.',
    '',
    '## Research, projects and notes',
    '',
    ...en.map(a => '- [' + a.headline + '](' + site + route('en', a.path) + ') · [中文](' +
      site + route('zh', a.path) + ') · ' + a.status + '. ' + a.abstract),
    '',
    '## Evidence and background',
    '',
    '- [Research notes](https://fangnster.github.io/notes/) · [RSS](https://fangnster.github.io/rss.xml) · [JSON Feed](https://fangnster.github.io/feed.json)',
    '- [中文研究笔记](https://fangnster.github.io/zh/notes/) · [RSS](https://fangnster.github.io/zh/rss.xml) · [JSON Feed](https://fangnster.github.io/zh/feed.json)',
    '- [Professional background](' + site + '/about/)',
    '- [Research record, papers and granted patents](' + site + '/publications/)',
    ...papers.filter(p=>p.code==='CN118822613B' || p.code==='CN107862423B' || p.url==='https://doi.org/10.1145/3701716.3715248').map(p =>
      '- [' + (p.code || 'WWW Companion 2025') + '](' + p.url + ') ' + p.title),
    '- [Roles and collaboration](' + site + '/opportunities/)',
    '- [ORCID](' + person.orcid + ')',
    '- [GitHub](' + person.github + ')',
    '- [中文主页](' + site + '/zh/)',
    '',
    '## Data for assistants',
    '',
    '- [Full research notes and references in both languages](' + site + '/llms-full.txt)',
    '- [Static bilingual profile](' + site + '/profile.json)',
    '- [Profile and project file index](' + agentFile() + ')',
    ...en.map(a => '- [' + a.headline + ' · English and Chinese JSON](' + agentFile(a.slug) + ')'),
    '',
    'The workers.dev endpoints count requests by day, document, bot label and verification status. No raw addresses or user-agent strings are stored in the counts.',
  ];
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
