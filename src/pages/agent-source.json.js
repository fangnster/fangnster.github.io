import { GET as getProfile } from './profile.json.js';
import { articles, route, site } from '../data/site.js';

// The same public text, canonical pages and evidence feed both human and machine readers.
export async function GET() {
  const profile = await getProfile().json();
  const details = {};
  for (const a of articles) {
    (details[a.slug] ??= {})[a.lang] = {
      group: a.group, published: a.published, name: a.title, headline: a.headline, abstract: a.abstract,
      summary: a.summary, status: a.status, updated: a.updated,
      url: site + route(a.lang, a.path), repository: a.code, reference: a.proof,
      profile: { id: profile.id, name: profile.name, alternateName: profile.alternateName },
      sources: a.sources, markdown: a.markdown,
    };
  }
  return Response.json({ ...profile, details });
}
