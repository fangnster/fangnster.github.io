import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {serve} from './site.mjs';

const site='https://fangnster.pages.dev';
const old='https://fangnster.github.io';
const dir=process.env.LEGACY_DIR;
assert(dir?.startsWith('.astro/legacy-'));
const read=p=>readFileSync(dir+p,'utf8');
test('original links keep path, query and fragment, and fail open on the original page',async()=>{
  const manifest=JSON.parse(read('/release.json'));
  assert.equal(read('/release.json'),readFileSync('dist/release.json','utf8'));
  assert(!Object.hasOwn(manifest,'/_worker.js'));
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
    const body=readFileSync('dist'+p+'index.html','utf8');
    assert.equal(legacy.replace(/<!--legacy-->[\s\S]*?<!--\/legacy-->/,''),body);
    assert.equal(createHash('sha256').update(body).digest('hex'),manifest[p]);
    assert(!body.includes('<!--legacy-->'));
  }
});
test('only canonical HTML GET requests count and ApplyMentor stays independent',async t=>{
  const external=t.mock.method(globalThis,'fetch',async()=>{throw Error('offline')});
  const saved=[],work=[];
  const env={ASSETS:{fetch:async()=>new Response('OK',{headers:{'Content-Type':'text/html'}})},
    DB:{prepare:()=>({bind:(...args)=>({run:async()=>saved.push(args)})})}};
  const call=(p,init)=>serve(new Request(site+p,init),env,{waitUntil:w=>work.push(w)});
  assert.equal((await call('/applymentor/?lang=en')).headers.get('Location'),old+'/applymentor/?lang=en');
  assert.equal((await call('/zh/index.html')).headers.get('Location'),site+'/zh/');
  assert.equal((await call('/notes')).headers.get('Location'),site+'/notes/');
  assert.equal((await call('/',{method:'HEAD'})).headers.get('Access-Control-Allow-Origin'),old);
  await call('/analytics-preferences/');
  await call('/?preview=1');
  await call('/',{headers:{cookie:'site_optout=1'}});
  await call('/',{headers:{DNT:'1'}});
  await call('/zh/?term=private',{headers:{'User-Agent':'Claude-User'}});
  assert.equal(await (await call('/new-page/?preview=1')).text(),'OK');
  await Promise.all(work);
  assert.equal(external.mock.callCount(),0,'Page loads must not fetch remote releases');
  assert.deepEqual(saved.map(r=>r.slice(1)),[['page:/zh/','Claude-User','claimed'],['page:/zh/','unknown','claimed']]);
});

test('the deployed page list and analytics opt-out protect both tracking paths',()=>{
  const wrapper=readFileSync('dist/_worker.js','utf8');
  const paths=JSON.parse(wrapper.match(/const paths=new Set\((\[.*\])\)/)[1]);
  assert.deepEqual(paths.sort(),[...read('/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(m=>new URL(m[1]).pathname).sort());
  const source=readFileSync('src/pages/[...route].astro','utf8');
  const guard=source.match(/<script is:inline>\s*(window.allowAnalytics[\s\S]+?)<\/script>/)[1];
  for(const reason of ['normal','preview','cookie','dnt','gpc','local','legacy']) {
    const window={localStorage:{getItem:()=>reason==='local'?'1':null}};
    runInNewContext(guard,{window,URLSearchParams,location:{
      hostname:new URL(reason==='legacy'?old:site).hostname,search:reason==='preview'?'?preview=1':''},
      navigator:{doNotTrack:reason==='dnt'?'1':'0',globalPrivacyControl:reason==='gpc'},
      document:{cookie:reason==='cookie'?'a=1; site_optout=1':''}});
    assert.equal(window.allowAnalytics(),reason==='normal');
    assert.equal(window.filterAnalytics('event','ok'),reason==='normal'?'ok':false);
  }
});

test('reading counters only accept fixed signals for public pages from this origin',async()=>{
  const saved=[];
  const DB={prepare:()=>({bind:(...args)=>({run:async()=>saved.push(args)})})};
  async function post(body,headers={},suffix=''){
    const req=new Request(site+'/_read'+suffix,{method:'POST',body,headers:{origin:site,
      'content-length':String(body.length),'cf-connecting-ip':'192.0.2.168','user-agent':'TestBrowser',...headers}});
    req.cf={asOrganization:'Amazon.com, Inc.'};
    return (await serve(req,{DB},{},new Set(['/','/zh/']))).status;
  }
  for (const body of ['/private/|t5','/|ai','/|verified','/|engaged|foo','/?id=1|d25'])
    assert.equal(await post(body),400);
  assert.equal(await post('/|open',{origin:'https://example.com'}),403);
  assert.equal(await post('/|open',{'content-length':'9999'}),400);
  await post('/|open',{},'?preview=1');
  for (const headers of [{DNT:'1'},{'Sec-GPC':'1'},{cookie:'site_optout=1'},{'User-Agent':'HeadlessChrome'}])
    await post('/|engaged',headers);
  assert.equal(saved.length,0);
  assert.equal(await post('/zh/|t15'),204);
  assert.deepEqual(saved.map(r=>r.slice(1)),[['page:/zh/','hosting','t15']]);
});
