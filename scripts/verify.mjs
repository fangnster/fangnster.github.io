import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const read = (path) => readFileSync('dist/' + path, 'utf8');
const profile = JSON.parse(read('profile.json'));
assert.equal(profile.degree,'PhD');
assert(profile.education.some(row => row[0].startsWith('PhD')));
const base = 'https://fangnster.pages.dev';
const sitemap = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const urls = new Set(sitemap);
assert.equal(urls.size, sitemap.length, 'Duplicate URL in sitemap');
const preferences = 'analytics-preferences/index.html';
const prefHtml = read(preferences);
assert.match(prefHtml, /name="robots" content="noindex,nofollow"/);
assert.doesNotMatch(prefHtml, /<script[^>]*src=|data-website-id|umami\.track/);
assert(!urls.has(base + '/analytics-preferences/'));
const pages = readdirSync('dist', { recursive: true }).filter((x) => x !== preferences && x.endsWith('.html'));
assert.deepEqual(
  new Set(pages.map((x) => base + '/' + x.replace(/index\.html$/, ''))),
  urls,
  'Sitemap mismatch',
);
const robots = read('robots.txt');
assert.match(robots, /User-agent: GPTBot\s+Disallow: \//i);
assert.match(robots, /User-agent: \*\s+Allow: \//i);
assert(robots.includes('Sitemap: ' + base + '/sitemap.xml'));
assert(read('llms.txt').includes(base + '/profile.json'));
const guide = read('llms.txt');
const fullText = read('llms-full.txt');
assert(guide.includes(base + '/llms-full.txt'));
assert.doesNotMatch(fullText, /REPORT_KEY|data-umami|<script|<!--|\/Users\/|-----BEGIN .*PRIVATE KEY/);
for (const paper of profile.publications) assert(fullText.includes(paper.url));
const titles = new Set();
const descriptions = new Set();
const built = new Map();
let trackerId;
for (const url of urls) {
  const path = new URL(url).pathname;
  const html = read(path.slice(1) + 'index.html');
  built.set(url, html);
  assert.doesNotMatch(html,/Ning Fang, PhD|方宁博士|honorificSuffix/);
  const zh = path.startsWith('/zh/');
  const lang = zh ? 'zh-Hans' : 'en';
  const enPath = zh ? path.slice(3) : path;
  assert(html.includes('<html lang="' + lang + '"'), url);
  assert(html.includes('rel="canonical" href="' + url + '"'), url);
  assert.equal(html.match(/<h1\b/g)?.length, 1, url);
  assert.doesNotMatch(
    html,
    /\/Users\/|[?&]access_token=|0x[a-f0-9]{40}\b|(?<!\d)1[3-9]\d{9}(?!\d)|-----BEGIN .*PRIVATE KEY|tel:/i,
    url,
  );
  for (const locale of ['en', 'zh-Hans', 'x-default']) {
    const target = base + (locale === 'zh-Hans' ? '/zh' : '') + enPath;
    assert(urls.has(target) && html.includes('hreflang="' + locale + '" href="' + target + '"'), url);
  }
  const scripts = [...html.matchAll(/<script\b([^>]*)>(.*?)<\/script>/gs)];
  const tracker = scripts.find(([, attrs]) => attrs.includes('data-website-id'));
  assert.equal(scripts.length, tracker ? 4 : 1, url);
  if (tracker) {
    assert(scripts[1][2].includes('window.filterAnalytics') && scripts[2]===tracker, url);
    assert(tracker[1].includes('data-before-send="filterAnalytics"'),url);
    assert(scripts[3][1].includes('src="/ai-referrals.js"'), url);
  }
  const id = tracker?.[1].match(/data-website-id="([^"]+)"/)?.[1] || '';
  trackerId ??= id;
  assert.equal(id, trackerId, url);
  if (tracker) {
    assert(id && tracker[2] === '', url);
    for (const attr of ['src="https://cloud.umami.is/script.js"', 'data-domains="fangnster.pages.dev"',
      'data-do-not-track="true"', 'data-exclude-search="true"', 'data-exclude-hash="true"']) {
      assert(tracker[1].includes(attr), url + ' ' + attr);
    }
  }
  const eventCount = name => html.split('data-umami-event="' + name + '"').length - 1;
  if (enPath === '/projects/applymentor/') {
    assert.equal(eventCount('demo-recruiter'), 1);
    assert.equal(eventCount('open-recruiter'), 1);
    assert.equal(eventCount('open-job-seeker'), 1);
    const locale = zh ? 'zh' : 'en';
    const urls = [...html.matchAll(/href="(https:\/\/fangnster\.github\.io\/applymentor\/[^"]*)"/g)]
      .map(m => new URL(m[1].replaceAll('&amp;', '&')));
    for (const fragment of ['', '#/web-recruit', '#/web-seeker', '#/demo-recruit/role/inference', '#/demo/discover']) {
      const link = urls.find(u => u.hash === fragment);
      assert(link && link.pathname === '/applymentor/' && link.searchParams.get('lang') === locale);
      assert.deepEqual(link.searchParams.getAll('utm_source'), ['profile']);
      if (fragment === '#/demo/discover') assert.equal(link.searchParams.get('case'), zh ? 'developer' : 'tech');
    }
    assert.equal(eventCount('demo-job-seeker'), 1);
  }
  if (enPath === '/projects/solonai/') assert.equal(eventCount('preview-solonai'), 1);
  if (enPath === '/projects/skillseal/') assert.equal(eventCount('demo-skillseal'), 1);
  if (enPath !== '/opportunities/') assert(eventCount('contact-open') > 0, url);
  assert(scripts[0][1].includes('application/ld+json'), url);
  const graph = JSON.parse(scripts[0][2])['@graph'];
  const [person, page] = graph;
  assert.equal(person['@type'], 'Person');
  assert.equal(person.name, profile.name);
  assert.equal(person.email, profile.email);
  assert(person.sameAs.includes(profile.orcid) && person.sameAs.includes(profile.github));
  assert(guide.includes(profile.orcid) && fullText.includes(profile.orcid));
  if (enPath === '/about/') assert(html.includes('href="' + profile.orcid + '"'));
  assert.equal(person.image, base + '/art/ning-fang.webp');
  assert.equal(person.image, profile.image);
  if (enPath === '/') {
    assert(html.includes('src="/art/ning-fang.webp"') && html.includes(zh ? 'alt="方宁"' : 'alt="Ning Fang"'), url);
  }
  assert.equal(page.url, url);
  assert(html.includes('href="/llms.txt"'), url);
  assert(read('sitemap.xml').includes('<loc>'+url+'</loc><lastmod>'+page.dateModified+'</lastmod>'));
  assert.equal(graph[2]['@id'], page.isPartOf['@id']);
  assert.equal(graph[2].publisher['@id'], person['@id']);
  assert.equal(page.inLanguage, lang);
  assert(
    page.description && page.name && html.includes('<title>') && html.includes('name="description"'),
    url,
  );
  titles.add(page.name);
  descriptions.add(page.description);
  if (enPath === '/' || enPath === '/about/') {
    assert.equal(page['@type'], 'ProfilePage');
    assert.equal(page.mainEntity['@id'], person['@id']);
  }
  if (enPath === '/publications/') {
    assert.equal(page.mainEntity.length, profile.publications.length);
    assert.equal(new Set(profile.publications.map((p) => p.url)).size, profile.publications.length);
    assert.doesNotMatch(
      html,
      /name="author"|第[一二三四五六七八九十]+(?:作者|发明人)|(?:first|second)[ -](?:named|author|inventor)/i,
    );
    for (const paper of profile.publications) {
      if (paper.code) {
        assert.equal(paper.type, 'patent');
        assert.match(paper.code, /^CN\d+B$/);
        assert.equal(paper.granted.slice(0, 4), String(paper.year));
        assert(html.includes('id="' + paper.code + '"'), paper.code);
        for (const ref of paper.examinerCitations || []) {
          assert(html.includes('href="' + ref.url + '"'), ref.code);
        }
      }
      const entry = page.mainEntity.find((x) => x.url === paper.url);
      assert(html.includes('href="' + paper.url + '"') && entry, url);
      assert.equal(
        entry['@type'],
        paper.code ? 'CreativeWork' : paper.type === 'thesis' ? 'Thesis' : 'ScholarlyArticle',
      );
      assert.doesNotMatch(
        JSON.stringify([entry, paper]),
        /"(?:authors?|inventors?|contributor|byline|rank|position|authorOrder|creator)"\s*:/i,
      );
      assert.equal(entry.name, zh ? paper.zh : paper.title);
      assert(html.includes(entry.name), paper.url);
    }
  }
  let mailCount = 0;
  for (const [, raw] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = new URL(raw.replaceAll('&amp;', '&'), url);
    if (target.protocol === 'mailto:') {
      assert.equal(target.pathname, profile.email);
      assert(target.searchParams.get('subject') && target.searchParams.get('body'), url);
      mailCount++;
    } else {
      assert.equal(target.protocol, 'https:', raw);
      if (target.origin === base && raw.startsWith('/')) {
        const p = target.pathname.slice(1);
        assert(
          existsSync('dist/' + p + (target.pathname.endsWith('/') ? 'index.html' : '')),
          url + ' -> ' + raw,
        );
      }
    }
  }
  assert.equal(eventCount('contact-email'), mailCount, url);
  if (enPath === '/opportunities/')
    assert(mailCount >= profile.profiles[zh ? 'zh' : 'en'].opportunities.length + 1, url);
}
assert.equal(titles.size, urls.size, 'Each page needs its own title');
assert.equal(descriptions.size, urls.size, 'Each page needs its own description');
const { en, zh } = profile.profiles;
const source = JSON.parse(read('agent-source.json'));
const agentOrigin = 'https://fang-research-profile.applymentor.workers.dev';
assert.equal(profile.agentProfile, agentOrigin + '/profile.json');
assert(read('llms.txt').includes(profile.agentProfile));
assert.equal(Object.keys(source.details).length, en.projects.length + en.notes.length);
assert.doesNotMatch(JSON.stringify(source), /\/Users\/|REPORT_KEY|data-umami|<script|<!--|-----BEGIN .*PRIVATE KEY/i);
for (const lang of ['en', 'zh']) {
  const sources = readdirSync('src/writing/' + lang).filter((file) => file.endsWith('.md'));
  assert(sources.length > 0);
  const data = profile.profiles[lang];
  assert.equal(data.projects.length + data.notes.length, sources.length, lang+' document count');
  assert.equal(data.notes.length, en.notes.length);
  assert(data.notes.length >= 6);
  const studies = data.notes.filter(n => n.sources.some(url => url.startsWith(base + '/figures/')));
  assert(studies.length >= 3);
  for (const study of studies) {
    const url = study.sources.find(url => url.startsWith(base + '/figures/'));
    const csv = read(new URL(url).pathname.slice(1));
    const article = built.get(study.url);
    const key = study.url.split('/').at(-2);
    const body = source.details[key][lang].markdown;
    assert(article.includes('<figcaption') && article.includes('href="' + url + '"'));
    assert(article.includes('"contentUrl":"' + url + '"') && body.includes(url));
    assert(fullText.includes(url));
    assert.deepEqual(source.details[key].en.sources,source.details[key].zh.sources);
    assert.doesNotMatch(csv + body, /0x[a-f0-9]{40}|\/Users\/|bbi9k6pg|\.npz|\.dylib|access_token/i);
    const records = csv.trim().split(/\r?\n/).slice(1);
    if (key === 'polymarket-data-quality') {
      assert.equal(records.length,14);
      for (const [i,line] of records.entries()) {
        const [date,total,mapped,pct,missing] = line.replaceAll('"','').split(',');
        assert.equal(date, '2026-12-' + String(i+5).padStart(2,'0'));
        assert(+total>0 && +mapped===+total && +pct===100 && +missing===0);
        const amount = Number(total).toLocaleString('en-US');
        assert(article.includes(amount) && body.includes(amount) && article.includes(date));
      }
      continue;
    }
    for (const line of records) {
      const value = line.match(/^"(?:[^"]|"")*","([^"]+)"/)?.[1];
      assert(value, key + ' missing numeric column');
      assert(article.includes(value) && body.includes(value), key + ' missing chart value ' + value);
    }
  }
  const about = built.get(data.url + 'about/');
  assert.deepEqual(data.expertise.map(item=>item.id), en.expertise.map(item=>item.id));
  assert(data.expertise.length >= 10);
  for (const item of data.expertise) {
    assert(about.includes(item.description) && about.includes(item.skill));
    assert(item.links.length > 0);
    for (const ref of item.links) {
      assert(about.includes('href="' + ref.url + '"'));
      if (ref.url.startsWith(base)) assert(urls.has(ref.url));
      else assert(data.projects.some(p=>p.repository===ref.url) || profile.publications.some(p=>p.url===ref.url));
    }
  }
  const rss = read(data.feeds.rss.slice(base.length+1));
  const feed = JSON.parse(read(data.feeds.json.slice(base.length+1)));
  assert.equal(feed.feed_url,data.feeds.json);
  assert.equal(feed.items.length,data.notes.length);
  assert.equal(rss.match(/<item>/g)?.length,data.notes.length);
  for (const note of data.notes) {
    const detail = source.details[note.url.split('/').at(-2)][lang];
    const item = feed.items.find(i=>i.url===note.url);
    assert.equal(item.content_text,detail.markdown);
    assert.equal(item.title,note.headline);
    assert.equal(detail.url,note.url);
    assert.equal(detail.group,'notes');
    assert.equal(detail.published,note.published);
    assert(rss.includes('<link>'+note.url+'</link>'));
    assert(guide.includes(note.url) && fullText.includes(note.url));
    const html = built.get(note.url);
    assert(html.includes('BlogPosting') && html.includes(note.headline));
    assert(html.includes('href="'+new URL(note.research).pathname+'"'));
    assert(built.get(note.research).includes('href="'+new URL(note.url).pathname+'"'));
    for (const ref of note.sources) assert(html.includes('href="'+ref+'"'));
    assert(html.includes(data.feeds.rss) && html.includes(data.feeds.json));
    assert.equal(source.details[note.url.split('/').at(-2)].en.published,note.published);
  }
}
assert.equal(en.projects.length, zh.projects.length);
for (const entry of en.projects) {
  const other = zh.projects.find((p) => p.url === entry.url.replace(base + '/', base + '/zh/'));
  assert(other, entry.url);
  for (const key of ['updated', 'repository', 'reference', 'project'])
    if (key === 'reference' && entry.url === base + '/projects/applymentor/') {
      for (const item of [entry, other]) {
        const lang = item === entry ? 'en' : 'zh';
        assert.equal(item.reference, 'https://fangnster.github.io/applymentor/?lang='+lang+'&utm_source=profile');
      }
    } else assert.equal(entry[key], other[key], entry.url);
  for (const item of [entry, other]) {
    const html = built.get(item.url);
    const slug = item.url.split('/').at(-2);
    const detail = source.details[slug][item === entry ? 'en' : 'zh'];
    assert.equal(detail.url, item.url);
    assert.equal(detail.summary, item.description);
    assert.equal(detail.profile.id,profile.id);
    assert.equal(detail.headline,item.headline);
    assert(fullText.includes(item.headline) && fullText.includes(item.url) && guide.includes(item.url));
    assert(html.includes(item.headline) && html.includes(item.abstract),item.url);
    assert.deepEqual(detail.sources,item.sources);
    for(const link of item.sources) {
      assert(link.startsWith('https://') && fullText.includes(link),link);
      assert(html.replaceAll('&amp;', '&').includes(link),link);
    }
    assert(detail.markdown.length > 60);
    assert.equal(item.agentFile, agentOrigin + '/projects/' + slug + '.json');
    assert(read('llms.txt').includes(item.agentFile) && html.includes(item.agentFile));
    assert(
      html?.includes('<article') && html.includes(item.updated) && html.includes(item.status),
      item.url,
    );
    if (item.repository)
      assert(
        html.includes('SoftwareSourceCode') && html.includes('href="' + item.repository + '"'),
        item.url,
      );
  }
}
console.log(
  'Checked ' +
    urls.size +
    ' static pages, bilingual links, JSON-LD, sources, contact links, assets, crawler directives and profile metadata.',
);
