// Build a public proof file for IndexNow. Submit canonical HTML URLs only, after Pages deploys.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';

const host = 'fangnster.pages.dev';
const base = 'https://' + host;
const key = process.env.INDEXNOW_KEY?.trim();
const manifest = 'content-revisions.json';
const isPage = url => typeof url === 'string' && url.startsWith(base + '/') &&
  /^(?:[a-z0-9-]+\/)*$/.test(url.slice(base.length + 1));

export function revisions() {
  const urls = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)];
  return Object.fromEntries(urls.map(([, url]) => {
    if (!isPage(url)) throw Error('Expected a public canonical page');
    const html = readFileSync('dist' + new URL(url).pathname + 'index.html', 'utf8');
    const content = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    if (!content || !title || !description) throw Error('Missing page content in '+url);
    return [url, createHash('sha256').update([title, description, content].join('\n')).digest('hex')];
  }));
}

export function changes(prev, next) {
  return Object.keys(next).filter(url => prev[url] !== next[url]);
}

const options = () => ({redirect:'error', signal:AbortSignal.timeout(12000)});
async function prepare() {
  const next = revisions();
  writeFileSync('dist/' + key + '.txt', key);
  writeFileSync('dist/' + manifest, JSON.stringify(next));
  const response = await fetch(base + '/' + manifest, options());
  if (!response.ok && response.status !== 404) throw Error('Previous revisions unavailable');
  const urls = changes(response.ok ? await response.json() : {}, next);
  appendFileSync(process.env.GITHUB_OUTPUT, 'urls=' + JSON.stringify(urls) + '\n');
  console.log(urls.length + ' new or updated canonical pages');
}

async function notify() {
  const urlList = JSON.parse(process.env.CHANGED_URLS);
  if (!urlList.length) return;
  if (!urlList.every(isPage)) throw Error('Invalid URL in submission');
  const keyLocation = base + '/' + key + '.txt';
  for (let i = 0; i < 12; i++) {
    const proof = await fetch(keyLocation, options());
    if (proof.ok && (await proof.text()).trim() === key) break;
    if (i === 11) throw Error('Waiting for the public validation file');
    await wait(10000);
  }
  const response = await fetch('https://api.indexnow.org/indexnow', {
    ...options(), method:'POST', headers:{'Content-Type':'application/json; charset=utf-8'},
    body: JSON.stringify({ host, key, keyLocation, urlList }),
  });
  const message = 'IndexNow HTTP ' + response.status + ' for ' + urlList.length + ' URLs';
  console.log(message);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY,message+'\n');
  if (![200,202].includes(response.status)) throw Error('Submission was not accepted');
}

const action = process.argv[2];
if (key && ['prepare','notify'].includes(action)) {
  if (!/^[a-f0-9]{32,128}$/.test(key)) throw Error('Invalid IndexNow key');
  await (action === 'prepare' ? prepare() : notify());
}
