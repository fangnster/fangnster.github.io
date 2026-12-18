// The local manifest, never the live site's current inventory, defines success.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';

const site='https://fangnster.pages.dev';
const manifest=readFileSync('dist/release.json');
const expected=JSON.parse(manifest);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const paths=Object.keys(expected).filter(p=>p.startsWith('/'));
assert(paths.includes('/') && paths.includes('/zh/') && paths.includes('/sitemap.xml'));
export async function check(path,digest,attempt,load=fetch) {
  const label=/^\/[a-f\d]{32,128}\.txt$/.test(path)?'IndexNow proof':path;
  const request=async method=>{
    const url=new URL(path,site);
    if(method==='GET') {
      url.searchParams.set('preview','1');
      url.searchParams.set('check',expected.builtAt+'-'+attempt);
    }
    const r=await load(url,{method,headers:{DNT:'1'},redirect:'error',signal:AbortSignal.timeout(14000)});
    assert.equal(r.status,200,label);
    return r;
  };
  const r=await request('GET');
  const bytes=Buffer.from(await r.arrayBuffer());
  assert.equal(hash(bytes),digest,label+' returned a different build');
  if (path.endsWith('/') && path!=='/analytics-preferences/') {
    const html=bytes.toString();
    assert.match(r.headers.get('content-type')||'',/^text\/html/i,label);
    assert(html.includes('rel="canonical" href="'+site+path+'"'),label);
    assert(!html.includes('<!--legacy-->'),label);
  }
  if(path==='/'){
    const head=await request('HEAD');
    assert.equal(head.headers.get('access-control-allow-origin'),'https://fangnster.github.io');
    assert.match(head.headers.get('content-type')||'',/^text\/html/i);
  }
}

async function verify(pending) {
  for(let attempt=1;attempt<=12;attempt++){
    const failures=[];
    for(let i=0;i<pending.length;i+=5){
      await Promise.all(pending.slice(i,i+5).map(async path=>{
        try {await check(path,path==='/release.json'?hash(manifest):expected[path],attempt);}
        catch(error) {failures.push({path,error});}
      }));
    }
    if(!failures.length)return;
    console.warn('Attempt',attempt,'failed checks:',failures.length,failures[0].error.message);
    if(attempt===12)throw failures[0].error;
    pending=failures.map(f=>f.path);
    await wait(10000);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await verify(['/release.json']);
  await verify(paths);
  console.log('Verified exact release',expected.builtAt,paths.filter(p=>p.endsWith('/')&&p!=='/analytics-preferences/').length,
    'canonical pages and',paths.length,'total files with SHA-256, HTTPS and redirect CORS.');
}
