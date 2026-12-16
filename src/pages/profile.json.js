import { agentFile, articles, languages, papers, person, route, site } from '../data/site.js';

export function GET() {
  const profiles = Object.fromEntries(
    languages.map((lang) => [
      lang,
      {
        ...person[lang],
        url: site + route(lang),
        contact: site + route(lang, 'opportunities'),
        projects: articles
          .filter((a) => a.lang === lang)
          .map((a) => ({
            name: a.title,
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
    email: person.email,
    updated: person.updated,
    agentProfile: agentFile(),
    profiles,
    publications: papers,
  });
}
