import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {overlay,serve} from './site.mjs';

const site='https://fangnster.pages.dev';
const old='https://fangnster.github.io';
const read=p=>readFileSync('dist'+p,'utf8');
test('original links keep path, query and fragment, and fail open on the original page',async()=>{
  const manifest=JSON.parse(read('/release.json'));
  const paths=Object.keys(manifest).filter(p=>p.endsWith('/')&&p!='/analytics-preferences/');
  assert(paths.length>=40);
  for(const p of paths){
    const legacy=read(p+'index.html');
    const js=legacy.match(/<!--legacy--><script>([\s\S]*?)<\/script>/)[1];
    assert(legacy.includes('content="0;url='+site+p+'"'));
    for(const ok of [false,true]){
      let dest;
      runInNewContext(js,{location:{hostname:'fangnster.github.io',search:'?t=one',hash:'#test',replace:u=>dest=u},URL,
        fetch:async url=>{assert.equal(url,site+p);if(!ok)throw Error('offline');return {ok,url,headers:new Headers({'Content-Type':'text/html'})}},
        document:{referrer:'https://www.linkedin.com/'},AbortController,clearTimeout,setTimeout});
      await new Promise(resolve=>setImmediate(resolve));
      assert.equal(dest,ok?site+p+'?t=one#test':undefined);
    }
    const result=await overlay(p,{},async file=>file==='/release.json'?Response.json(manifest):new Response(legacy));
    const body=await result.text();
    assert.equal(createHash('sha256').update(body).digest('hex'),manifest[p]);
    assert(!body.includes('<!--legacy-->'));
  }
});
test('only canonical HTML GET requests count and ApplyMentor stays independent',async t=>{
  t.mock.method(globalThis,'fetch',async()=>{throw Error('offline')});
  const saved=[],work=[];
  const env={ASSETS:{fetch:async()=>new Response('OK',{headers:{'Content-Type':'text/html'}})},
    DB:{prepare:()=>({bind:(...args)=>({run:async()=>saved.push(args)})})}};
  const call=(p,init)=>serve(new Request(site+p,init),env,{waitUntil:w=>work.push(w)},{});
  assert.equal((await call('/applymentor/?lang=en')).headers.get('Location'),old+'/applymentor/?lang=en');
  assert.equal((await call('/zh/index.html')).headers.get('Location'),site+'/zh/');
  assert.equal((await call('/notes')).headers.get('Location'),site+'/notes/');
  assert.equal((await call('/',{method:'HEAD'})).headers.get('Access-Control-Allow-Origin'),old);
  await call('/analytics-preferences/');
  await call('/?preview=1');
  await call('/',{headers:{cookie:'site_optout=1'}});
  await call('/',{headers:{DNT:'1'}});
  await call('/zh/?term=private',{headers:{'User-Agent':'Claude-User'}});
  await Promise.all(work);
  assert.deepEqual(saved.map(r=>r.slice(1)),[['page:/zh/','Claude-User','claimed']]);
});
