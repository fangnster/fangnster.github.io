import { articles, languages, person, papers, route, site } from '../data/site.js';

export function GET() {
  const lines = ['# Ning Fang, PhD · 方宁博士', '', site + '/', person.github, person.orcid, person.email];
  for (const lang of languages) {
    const zh = lang === 'zh';
    const data = person[lang];
    lines.push('', '## ' + (zh ? '方宁博士' : 'Ning Fang, PhD'), '', data.title, data.bio, '',
      site + route(lang,'about'), ...data.work.map(w => '- ' + w.description),
      '', site + route(lang,'opportunities'), ...data.opportunities.map(t => '- ' + t));
    for (const a of articles.filter(a=>a.lang===lang)) {
      lines.push('', '### ' + a.headline, '', site + route(lang,a.path),
        [zh ? '方宁博士' : 'Ning Fang, PhD',a.status,a.updated].join(' · '), '',
        a.summary, '', a.markdown.replace(/^## /gm,'#### '));
      if (a.code) lines.push('', '[GitHub](' + a.code + ')');
      if (a.proof) lines.push('[Reference](' + a.proof + ')');
    }
  }
  lines.push('', '## Selected patents, dissertation and papers · 学术成果', '', site + '/publications/');
  for (const p of papers) {
    lines.push('', '### ' + [p.code,p.title].filter(Boolean).join(' · '), p.zh, p.venue, p.url);
    if (p.summary) lines.push('',p.summary,p.summaryZh);
    if (p.publication) lines.push('',p.citationNote,p.citationNoteZh,p.publication);
  }
  return new Response(lines.join('\n')+'\n',{ headers:{'Content-Type':'text/plain; charset=utf-8'} });
}
