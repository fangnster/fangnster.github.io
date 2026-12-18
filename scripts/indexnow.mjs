// Build a public proof file for IndexNow. Submit canonical HTML URLs only, after Pages deploys.
import { appendFileSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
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

function prepare(proofKey) {
  const next = JSON.stringify(revisions());
  writeFileSync('dist/' + proofKey + '.txt', proofKey);
  writeFileSync('dist/' + manifest, next);
  appendFileSync(process.env.GITHUB_OUTPUT, 'revisions=' + next + '\n');
}

function parseRevisions(json) {
  const pages = JSON.parse(json);
  if (!pages || !pages[base+'/'] || !Object.entries(pages).every(([url, hash]) =>
    isPage(url) && typeof hash === 'string' && /^[a-f0-9]{64}$/.test(hash))) {
    throw Error('Invalid IndexNow revisions');
  }
  return pages;
}

// Public URLs and content hashes only. A live manifest proves deployment, not delivery.
export function lastAccepted() {
  const repo = process.env.GITHUB_REPOSITORY;
  const name = 'indexnow-accepted-v1';
  const gh = (...args) => execFileSync('gh', args, {
    encoding:'utf8', timeout:30000, stdio:['ignore','pipe','pipe'],
    env:{...process.env, INDEXNOW_KEY:''},
  });
  const api = path => JSON.parse(gh('api','repos/'+repo+'/actions/'+path));
  const {artifacts} = api('artifacts?name='+name+'&per_page=100');
  const latest = artifacts.filter(a => !a.expired && a.name===name &&
    a.workflow_run?.head_branch==='main' &&
    a.workflow_run.head_repository_id===Number(process.env.GITHUB_REPOSITORY_ID))
    .sort((a,b)=>b.id-a.id)[0];
  if (!latest) return {};
  const id = String(latest.workflow_run.id);
  const run = api('runs/'+id);
  const publish = run.path==='.github/workflows/pages.yml' && ['push','workflow_dispatch'].includes(run.event);
  const weekly = run.path==='.github/workflows/indexnow.yml' && ['schedule','workflow_dispatch'].includes(run.event);
  if (!(publish || weekly) || run.head_repository?.full_name!==repo || run.head_branch!=='main') {
    throw Error('Unexpected IndexNow artifact source');
  }
  const dir = mkdtempSync(join(process.env.RUNNER_TEMP,'previous-indexnow-'));
  gh('run','download',id,'--repo',repo,'--name',name,'--dir',dir);
  return parseRevisions(readFileSync(join(dir,'accepted.json'),'utf8'));
}

export async function reconcile(current, restore, submit, save, log=report) {
  const next = parseRevisions(current);
  let previous;
  try { previous = restore(); }
  catch {
    log('IndexNow history unavailable. Resubmitting current public pages.',true);
    previous = {};
  }
  const pending = changes(previous,next);
  log('IndexNow: '+pending.length+' of '+Object.keys(next).length+' pages pending.');
  if (pending.length) await submit(pending);
  // A failed proof or POST throws before this point. Refresh on quiet releases too.
  save(current);
}

function saveAccepted(current) {
  writeFileSync(join(process.env.RUNNER_TEMP,'accepted.json'),current);
  appendFileSync(process.env.GITHUB_OUTPUT,'accepted=true\n');
}

function submitPending(proofKey) {
  return reconcile(process.env.CURRENT_REVISIONS, lastAccepted,
    urls=>notify(urls,proofKey), saveAccepted);
}

// The weekly job has no build directory. Only use a revision map authenticated
// by matching live release manifests, never data from an unpublished checkout.
export async function liveRevisions(load=fetch) {
  const read = async (origin,file)=>{
    const response = await load(origin+'/'+file+'?preview=1&check='+Date.now(),
      {...options(),headers:{DNT:'1'}});
    if (response.status!==200) throw Error('Live manifest unavailable');
    return response.text();
  };
  const [release, mirror] = await Promise.all(
    [base,'https://fangnster.github.io'].map(origin=>read(origin,'release.json')));
  if (release!==mirror) throw Error('Site versions differ');
  const files = JSON.parse(release);
  const current = await read(base,manifest);
  if (createHash('sha256').update(current).digest('hex')!==files['/'+manifest]) {
    throw Error('Stale revision map');
  }
  for (const url of Object.keys(parseRevisions(current))) {
    if (!files[new URL(url).pathname]) throw Error('Page outside release');
  }
  return current;
}

export async function weeklyCheck(proofKey, {load=fetch, restore=lastAccepted,
    submit=urls=>notify(urls,proofKey), save=saveAccepted, log=report}={}) {
  const current = await liveRevisions(load);
  // A temporary lookup failure is not evidence that the whole site is pending.
  const previous = restore();
  if (!Object.keys(previous).length) throw Error('No accepted history available');
  return reconcile(current,()=>previous,submit,save,log);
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
    const detail = /^IndexNow (verification|submission) attempt /.test(error.message)
      ? error.message : 'IndexNow '+action+' was unsuccessful';
    log(detail+'. Pending pages will be retried on Friday or at the next verified release.',true);
  }
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const action=process.argv[2];
  const operations = {prepare,notify:submitPending,weekly:weeklyCheck};
  if (!Object.hasOwn(operations, action)) throw Error('Expected prepare, notify or weekly');
  await optionalIndexNow(action,key,operations[action]);
}
