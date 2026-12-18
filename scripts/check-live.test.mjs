import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {check} from './check-live.mjs';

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
