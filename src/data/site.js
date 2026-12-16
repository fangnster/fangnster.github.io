import { figure } from './findings.js';
import { evidence } from './evidence.js';
import person from './profile.json';
import papers from './publications.json';

export { person, papers };
export const site = 'https://fangnster.github.io';
const agentBase = 'https://fang-research-profile.applymentor.workers.dev';
export const agentFile = (slug) => agentBase + (slug ? '/projects/' + slug + '.json' : '/profile.json');
export const languages = ['en', 'zh'];
export const menus = {
  en: {
    home: 'Home',
    research: 'Research',
    notes: 'Notes',
    projects: 'Projects',
    publications: 'Publications',
    about: 'About',
    opportunities: 'Get in touch',
  },
  zh: {
    home: '首页',
    research: '研究',
    notes: '研究笔记',
    projects: '项目',
    publications: '学术成果',
    about: '关于我',
    opportunities: '联系我',
  },
};
const texts = import.meta.glob('../writing/*/*.md', { query: '?raw', import: 'default', eager: true });
function publicNotes(file, entry) {
  const markdown = texts[file].replace(/^---[\s\S]*?\n---\s*/, '')
    .replace(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g, '[$2]($1)')
    .replaceAll('&amp;', '&').trim();
  const links = [...markdown.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(m => m[1]);
  const sources = [...new Set([entry.code, entry.proof, ...links].filter(Boolean))];
  const portable = markdown.replaceAll('](/', '](' + site + '/');
  const chart = figure(entry.finding, file.split('/').at(-2));
  if (!chart) return { markdown: portable, sources };
  const csv = site + chart.csv;
  return { chart, markdown: chart.text + '\n[CSV](' + csv + ')\n\n' + portable, sources: [...sources, csv] };
}
const writing = import.meta.glob('../writing/*/*.md', { eager: true });
export const articles = Object.entries(writing)
  .map(([file, doc]) => ({
    ...doc.frontmatter,
    title: doc.frontmatter.title || doc.frontmatter.headline,
    ...publicNotes(file, doc.frontmatter),
    lang: file.split('/').at(-2),
    path: doc.frontmatter.group + '/' + doc.frontmatter.slug,
    Content: doc.Content,
  }))
  .sort((a, b) => a.order - b.order);

export function route(lang, path = '') {
  const prefix = lang === 'zh' ? '/zh/' : '/';
  return prefix + (path ? path + '/' : '');
}
export const routes = [
  '',
  'research',
  'notes',
  'projects',
  'publications',
  'about',
  'opportunities',
  ...articles.filter((a) => a.lang === 'en').map((a) => a.path),
];

export function expertise(lang) {
  return evidence.map(item => {
    const [skill, description] = item[lang];
    const links = [];
    const results = articles.filter(a => a.lang === lang && a.finding && a.parent === item.work);
    for (const slug of [item.work, ...results.map(a => a.slug), item.note].filter(Boolean)) {
      const a = articles.find(a => a.lang === lang && a.slug === slug);
      links.push({ type: a.group, title: a.headline, url: site + route(lang, a.path) });
      if (a.code) links.push({ type: 'code', title: 'GitHub', url: a.code });
    }
    if (item.record) {
      const p = papers.find(p => p.code === item.record || p.url === 'https://doi.org/' + item.record);
      links.push({ type: p.type, title: p.code || 'WWW Companion 2025', url: p.url });
    }
    return { id: item.id, skill, description, links };
  });
}

export function lastModified(lang, path) {
  const dates = articles.filter(a => a.lang === lang && (!path || a.group === path || a.path === path))
    .map(a => a.updated);
  if (!path || !dates.length) dates.push(person.updated);
  return dates.sort().at(-1);
}

export function invitation(lang, topic = '') {
  const zh = lang === 'zh';
  const subject = topic || (zh ? '技术交流与合作' : 'Research and engineering inquiry');
  const body = zh
    ? '方宁博士，您好！\n\n我的团队或个人介绍：\n想讨论的问题：\n希望您参与的方式：\n地点、时间或预算（如适用）：\n相关链接：\n'
    : 'Hello Ning,\n\nA little about my team or me:\nThe problem we are working on:\nHow we could work together:\nLocation, timing or budget (if relevant):\nMore information:\n';
  return (
    'mailto:' +
    person.email +
    '?subject=' +
    encodeURIComponent(subject) +
    '&body=' +
    encodeURIComponent(body)
  );
}

export function structuredData(lang, path, title, description, article) {
  const url = site + route(lang, path);
  const id = site + '/#ning-fang';
  const author = { '@id': id };
  const data = person[lang];
  const profile = {
    '@type': 'Person',
    '@id': id,
    name: person.name,
    alternateName: [person.nameZh, person.handle],
    honorificSuffix: person.degree,
    url: site + '/',
    image: site + '/art/ning-fang.webp',
    sameAs: [person.github, person.orcid],
    email: person.email,
    jobTitle: data.title,
    description: data.intro,
    identifier: [person.handle, { '@type': 'PropertyValue', propertyID: 'ORCID', value: person.orcid.split('/').at(-1), url: person.orcid }],
    subjectOf: articles.filter(a => a.lang === lang).map(a => ({
      '@type': 'WebPage', '@id': site + route(lang, a.path) + '#page',
      name: a.headline, url: site + route(lang, a.path),
    })),
    knowsAbout: data.skills,
    alumniOf: person.education.map((e) => ({ '@type': 'CollegeOrUniversity', name: e[2] })),
  };
  const page = {
    '@type':
      !path || path === 'about'
        ? 'ProfilePage'
        : path === 'opportunities'
          ? 'ContactPage'
          : article
            ? 'WebPage'
            : 'CollectionPage',
    '@id': url + '#page',
    url,
    name: title,
    description,
    inLanguage: lang === 'zh' ? 'zh-Hans' : 'en',
    dateModified: lastModified(lang, path),
    isPartOf: { '@id': site + '/#website' },
    about: author,
  };
  if (!path || path === 'about') page.mainEntity = author;
  if (article) {
    page.relatedLink = [agentFile(article.slug), ...article.sources];
    if (article.parent) {
      page.relatedLink.push(site + route(lang, 'research/' + article.parent));
    }
    page.mainEntity = {
      '@type': article.code ? 'SoftwareSourceCode' : article.group === 'notes' ? 'BlogPosting' : 'Article',
      '@id': url + '#work',
      name: article.project || article.title,
      headline: article.headline,
      inLanguage: page.inLanguage,
      mainEntityOfPage: { '@id': page['@id'] },
      image: site + '/art/' + article.art + '.webp',
      abstract: article.abstract,
      creativeWorkStatus: article.status,
      description: article.summary,
      url,
      dateModified: article.updated,
      ...(article.published ? { datePublished: article.published } : {}),
      ...(article.chart ? { associatedMedia: { '@type': 'MediaObject', name: article.chart.title,
        contentUrl: site + article.chart.csv, encodingFormat: 'text/csv' } }
        : article.sources.length && article.published ? {citation:article.sources} : {}),
      ...(article.project ? { keywords: [article.project, article.title] } : {}),
      ...(article.code ? { codeRepository: article.code, contributor: author } : { author }),
    };
  } else if (path === 'publications') {
    // These are selected works, not full bibliographic bylines.
    page.mainEntity = papers.map((p) => ({
      '@type': p.code ? 'CreativeWork' : p.type === 'thesis' ? 'Thesis' : 'ScholarlyArticle',
      name: lang === 'zh' ? p.zh : p.title,
      url: p.url,
      datePublished: p.granted || String(p.year),
      ...(p.summary ? { description: lang === 'zh' ? p.summaryZh : p.summary } : {}),
      ...(p.code
        ? { identifier: p.code, genre: lang === 'zh' ? p.venueZh : p.venue }
        : p.type === 'paper'
          ? { isPartOf: { '@type': 'CreativeWork', name: p.venue } }
          : { inSupportOf: 'PhD' }),
    }));
  } else if (path === 'research' || path === 'projects' || path === 'notes') {
    page.mainEntity = {
      '@type': 'ItemList',
      itemListElement: articles
        .filter((a) => a.lang === lang && a.group === path)
        .map((a, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: a.headline,
          url: site + route(lang, a.path),
        })),
    };
  }
  const website = { '@type':'WebSite', '@id':site + '/#website', name:'Ning Fang, PhD',
    alternateName:'方宁博士', url:site + '/', inLanguage:['en','zh-Hans'], publisher:author };
  return { '@context': 'https://schema.org', '@graph': [profile, page, website] };
}
