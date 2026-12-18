// Compare each host with the same trusted build. The second job has no dist
// directory, so it authenticates the downloaded manifest against the build hash.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';
import {redirectFor} from './redirect.mjs';

const site='https://fangnster.pages.dev';
const legacy='https://fangnster.github.io';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const page=p=>p.endsWith('/') && p!=='/analytics-preferences/';

// IndexNow owns its key proof and change tracking. They have separate retries.
export function releasePaths(files) {
  const paths=Object.keys(files).filter(p=>p.startsWith('/') &&
    p!=='/content-revisions.json' && !/^\/[a-f\d]{32,128}\.txt$/.test(p));
  assert(paths.includes('/') && paths.includes('/zh/') && paths.includes('/sitemap.xml'));
  return paths;
}

export async function check(path,digest,attempt,load=fetch,origin=site) {
  const label=origin+path;
  const request=async method=>{
    const url=new URL(path,origin);
    assert.equal(url.origin,origin);
    if(method==='GET') {
      url.searchParams.set('preview','1');
      url.searchParams.set('check',digest.slice(0,16)+'-'+attempt);
    }
    const r=await load(url,{method,headers:{DNT:'1'},redirect:'error',signal:AbortSignal.timeout(14000)});
    assert.equal(r.status,200,label);
    return r;
  };
  const r=await request('GET');
  let bytes=Buffer.from(await r.arrayBuffer());
  if (page(path) && origin===legacy) {
    const html=bytes.toString();
    const redirect=redirectFor(site+path);
    assert(html.includes(redirect),label+' missing or incorrect redirect');
    bytes=Buffer.from(html.replace(redirect,''));
  }
  assert.equal(hash(bytes),digest,label+' returned a different build');
  if (page(path)) {
    const html=bytes.toString();
    assert.match(r.headers.get('content-type')||'',/^text\/html/i,label);
    assert(html.includes('rel="canonical" href="'+site+path+'"'),label);
    assert(!html.includes('<!--legacy-->'),label);
  }
  if(path==='/' && origin===site){
    const head=await request('HEAD');
    assert.equal(head.headers.get('access-control-allow-origin'),legacy);
    assert.match(head.headers.get('content-type')||'',/^text\/html/i);
  }
  if(path==='/release.json')return JSON.parse(bytes.toString());
}

async function verify(pending,inspect) {
  for(let attempt=1;attempt<=12;attempt++){
    const failures=[];
    for(let i=0;i<pending.length;i+=5){
      await Promise.all(pending.slice(i,i+5).map(async path=>{
        try {await inspect(path,attempt);}
        catch(error) {failures.push({path,error});}
      }));
    }
    if(!failures.length)return;
    console.warn('Attempt',attempt,'failed checks:',failures.length,failures[0].path,failures[0].error.message);
    if(attempt===12)throw failures[0].error;
    pending=failures.map(f=>f.path);
    await wait(10000);
  }
}

async function verifyHost(origin,digest) {
  let files;
  await verify(['/release.json'],async (path,attempt)=>{
    files=await check(path,digest,attempt,fetch,origin);
  });
  const paths=releasePaths(files);
  await verify(paths,(path,attempt)=>check(path,files[path],attempt,fetch,origin));
  console.log('Verified',origin,'release',files.builtAt,paths.filter(page).length,
    'canonical pages and',paths.length,'site files including data and assets.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--both')) {
    const digest=process.env.EXPECTED_RELEASE;
    assert.match(digest || '',/^[a-f0-9]{64}$/);
    await Promise.all([site,legacy].map(origin=>verifyHost(origin,digest)));
  } else {
    await verifyHost(site,hash(readFileSync('dist/release.json')));
  }
}
