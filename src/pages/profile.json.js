import { agentFile, articles, expertise, languages, papers, person, route, site } from '../data/site.js';

export function GET() {
  const profiles = Object.fromEntries(
    languages.map((lang) => [
      lang,
      {
        ...person[lang],
        url: site + route(lang),
        contact: site + route(lang, 'opportunities'),
        expertise: expertise(lang),
        feeds: { rss: site + route(lang) + 'rss.xml', json: site + route(lang) + 'feed.json' },
        notes: articles.filter(a => a.lang === lang && a.group === 'notes').map(a => ({
          headline: a.headline, abstract: a.abstract, status: a.status, published: a.published,
          updated: a.updated, url: site + route(lang, a.path), sources: a.sources,
          research: site + route(lang, 'research/' + a.parent), agentFile: agentFile(a.slug),
        })),
        projects: articles
          .filter((a) => a.lang === lang && a.group !== 'notes')
          .map((a) => ({
            name: a.title,
            headline: a.headline,
            abstract: a.abstract,
            sources: a.sources,
            project: a.project,
            description: a.summary,
            agentFile: agentFile(a.slug),
            status: a.status,
            url: site + route(lang, a.path),
            updated: a.updated,
            repository: a.code,
            reference: a.proof,
          })),
      },
    ]),
  );
  return Response.json({
    name: person.name,
    image: site + '/art/ning-fang.webp',
    alternateName: [person.nameZh, person.handle],
    degree: person.degree,
    github: person.github,
    orcid: person.orcid,
    email: person.email,
    updated: person.updated,
    url: site + '/',
    id: site + '/#ning-fang',
    education: person.education,
    researchPosts: person.researchPosts,
    readingGuide: site + '/llms.txt',
    agentProfile: agentFile(),
    profiles,
    publications: papers,
  });
}
