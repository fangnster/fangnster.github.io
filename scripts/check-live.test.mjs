import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {check,releasePaths} from './check-live.mjs';

const manifest=readFileSync('dist/release.json');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const files=JSON.parse(manifest);
const paths=Object.keys(files).filter(p=>p.endsWith('/') && p!=='/analytics-preferences/');

test('a healthy but stale manifest missing four pages cannot pass',async()=>{
  const old={...files};
  for (const p of paths.slice(-4)) delete old[p];
  await assert.rejects(check('/release.json',hash(manifest),1,async()=>Response.json(old)), /different build/);
});
test('missing or stale content fails even when the URL has not changed',async()=>{
  const p=paths.at(-1);
  await assert.rejects(check(p,files[p],1,async()=>new Response('',{status:404})),{actual:404});
  await assert.rejects(check(p,files[p],1,async()=>new Response('old')),/different build/);
});
test('canonical build passes, probes are excluded from analytics',async()=>{
  for(const p of paths) await check(p,files[p],1,async (url,opts)=>{
    assert.equal(opts.headers.DNT,'1');
    if(opts.method==='GET')assert.equal(url.searchParams.get('preview'),'1');
    assert.equal(url.pathname,p);
    return new Response(readFileSync('dist'+p+'index.html'),{headers:{
      'Content-Type':'text/html','Access-Control-Allow-Origin':'https://fangnster.github.io'
    }});
  });
});

test('IndexNow proof and bookkeeping use separate retries, site files remain mandatory',()=>{
  const proof='/'+ 'a'.repeat(48)+'.txt';
  const required=releasePaths({...files,[proof]:'x','/content-revisions.json':'y'});
  assert(!required.includes(proof) && !required.includes('/content-revisions.json'));
  for (const p of ['/sitemap.xml','/robots.txt','/profile.json','/figures/transfer.csv',...paths]) {
    assert(required.includes(p),p);
  }
});

test('GitHub must match the build after removing only the correct redirect',async()=>{
  const legacy='https://fangnster.github.io';
  const p='/zh/';
  const html=readFileSync(process.env.LEGACY_DIR+p+'index.html','utf8');
  const mock=body=>async url=>{
    assert.equal(url.origin,legacy);
    return new Response(body,{headers:{'Content-Type':'text/html'}});
  };
  await check(p,files[p],1,mock(html),legacy);
  await assert.rejects(check(p,files[p],1,mock(html+'stale'),legacy),/different build/);
  const wrong=html.replace('new URL(\'https://fangnster.pages.dev/zh/','new URL(\'https://fangnster.pages.dev/en/');
  await assert.rejects(check(p,files[p],1,mock(wrong),legacy),/incorrect redirect/);
});
