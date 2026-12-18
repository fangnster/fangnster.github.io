// Build a public proof file for IndexNow. Submit canonical HTML URLs only, after Pages deploys.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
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

// All messages here are fixed text or status codes. Never log the key, proof
// URL, request body or a raw network error that may include the proof URL.
function report(message, warning=false) {
  console.log((warning ? '::warning title=IndexNow::' : '') + message);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY,message+'\n');
}

const options = () => ({redirect:'error', signal:AbortSignal.timeout(12000)});
const delays = [5000,10000,20000,40000,80000];
async function retry(label, work, pause, backoff=delays) {
  for (let i=0; ; i++) {
    let result;
    try { result = await work(); }
    catch { result = {reason:'network error or timeout'}; }
    if (result.ok) return result;
    const summary = 'IndexNow '+label+' attempt '+(i+1)+': '+result.reason;
    if (result.permanent || i===backoff.length) throw new Error(summary);
    const delay = Math.max(backoff[i], result.retryAfter || 0);
    if (delay>120000) throw new Error(summary+' (retry window exceeded)');
    console.log(summary+' — retrying in '+delay/1000+'s');
    await pause(delay);
  }
}

function httpError(response) {
  const hint = response.headers.get('Retry-After');
  const retryAfter = !hint ? 0 : /^\d+$/.test(hint) ? Number(hint)*1000 : Date.parse(hint)-Date.now();
  return {reason:'HTTP '+response.status, retryAfter};
}

async function prepare(proofKey) {
  const next = revisions();
  writeFileSync('dist/' + proofKey + '.txt', proofKey);
  writeFileSync('dist/' + manifest, JSON.stringify(next));
  const previous = await retry('revision lookup', async () => {
    const response = await fetch(base + '/' + manifest, options());
    if (response.status===404) return {ok:true, value:{}};
    if (!response.ok) return httpError(response);
    return {ok:true, value:await response.json()};
  },wait,[2000,5000]);
  const urls = changes(previous.value, next);
  appendFileSync(process.env.GITHUB_OUTPUT, 'urls=' + JSON.stringify(urls) + '\n');
  console.log(urls.length + ' new or updated canonical pages');
}

export async function notify(urlList, proofKey, load=fetch, pause=wait, log=report) {
  if (!Array.isArray(urlList) || !urlList.every(isPage)) throw Error('Invalid URL in submission');
  if (!urlList.length) return;
  const keyLocation = base + '/' + proofKey + '.txt';
  await retry('verification', async()=>{
    const proof = await load(keyLocation, options());
    if (!proof.ok) return httpError(proof);
    return (await proof.text()).trim()===proofKey ? {ok:true} : {reason:'proof not yet available'};
  },pause);
  const submitted = await retry('submission',async()=>{
    const response = await load('https://api.indexnow.org/indexnow', {
      ...options(), method:'POST', headers:{'Content-Type':'application/json; charset=utf-8'},
      body: JSON.stringify({ host, key:proofKey, keyLocation, urlList }),
    });
    if ([200,202].includes(response.status)) return {ok:true,status:response.status};
    // A malformed request or a URL outside this site needs a configuration fix.
    return {...httpError(response),permanent:[400,422].includes(response.status)};
  },pause);
  log('IndexNow HTTP '+submitted.status+' for '+urlList.length+' URLs');
}

export async function optionalIndexNow(action, proofKey, operation, log=report) {
  if (!/^[a-f0-9]{32,128}$/.test(proofKey || '')) {
    log('IndexNow skipped. Check the verification key.',true);
    return;
  }
  try { await operation(proofKey); }
  catch (error) {
    const detail = /^IndexNow (verification|submission|revision lookup) attempt /.test(error.message)
      ? error.message : 'IndexNow '+action+' was unsuccessful';
    log(detail+'. Search notification incomplete. Website checks run separately.',true);
  }
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const action=process.argv[2];
  if (!['prepare','notify'].includes(action)) throw Error('Expected prepare or notify');
  await optionalIndexNow(action,key,action==='prepare' ? prepare :
    proofKey=>notify(JSON.parse(process.env.CHANGED_URLS),proofKey));
}
