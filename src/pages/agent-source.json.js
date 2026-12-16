import { GET as getProfile } from './profile.json.js';
import { articles, person, route, site } from '../data/site.js';

const texts = import.meta.glob('../writing/*/*.md', { query: '?raw', import: 'default', eager: true });

// Public text only. The Worker refreshes this document on a schedule.
export async function GET() {
  const profile = await getProfile().json();
  const details = {};
  for (const a of articles) {
    const text = texts['../writing/' + a.lang + '/' + a.slug + '.md']
      .replace(/^---[\s\S]*?\n---\s*/, '')
      .replace(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g, '[$2]($1)')
      .replaceAll('&amp;', '&').trim();
    (details[a.slug] ??= {})[a.lang] = {
      name: a.title, summary: a.summary, status: a.status, updated: a.updated,
      url: site + route(a.lang, a.path), repository: a.code, reference: a.proof,
      markdown: text,
    };
  }
  return Response.json({ ...profile, education: person.education, researchPosts: person.researchPosts, details });
}
