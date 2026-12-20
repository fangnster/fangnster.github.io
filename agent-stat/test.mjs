import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { identify, networkList } from './identify.mjs';
import { agents, prefixesFor } from './providers.mjs';
import app from './worker.mjs';

const sql = new DatabaseSync(':memory:');
sql.exec(readFileSync(new URL('schema.sql',import.meta.url),'utf8'));
const env = {
  REPORT_KEY: 'fixture-only',
  DB: { prepare(query) {
    const stmt=sql.prepare(query);
    const bind=(...params)=>({bind, first:()=>stmt.get(...params), run:()=>stmt.run(...params), all:()=>({results:stmt.all(...params)})});
    return bind();
  }},
};
const cache = sql.prepare('INSERT OR REPLACE INTO cache VALUES (?,?,?)');
const now=Date.now();
const headers=(name,ip)=>new Headers({'User-Agent': 'Mozilla/5.0 (compatible; '+name+'/1.0)', 'CF-Connecting-IP':ip});
for(const [key] of Object.values(agents)) cache.run(key,now,JSON.stringify(['192.0.2.0/24','2001:db8::/32']));
cache.run('profile',now,JSON.stringify({name:'Example',details:{applymentor:{en:{url:'https://example.com/'}}}}));
test('matches whole agent names and recent v4/v6 networks only',async()=>{
  for(const name of Object.keys(agents)){
    for(const ip of ['192.0.2.31','2001:db8::2'])assert.deepEqual(await identify(headers(name,ip),env.DB,now),[name,'verified']);
    assert.deepEqual(await identify(headers(name,'198.51.100.1'),env.DB,now),[name,'claimed']);
  }
  for(const label of ['Chrome','FakeClaude-User','Claude-User ChatGPT-User']){
    assert.deepEqual(await identify(headers(label,'192.0.2.2'),env.DB,now),['unknown','unknown']);
  }
  assert.throws(()=>networkList(['0.0.0.0/0']));
  assert.deepEqual(await identify(headers('ChatGPT-User','192.0.2.25'),env.DB,now+8*86400000),['ChatGPT-User','claimed']);
});
test('each successful request counts once, no headers or query strings persist, reports stay private',async()=>{
  async function request(path,method='GET',privateAccess=false){
    const h=headers('Claude-User','192.0.2.17');
    if (privateAccess) h.set('authorization','Basic '+btoa('ning:'+env.REPORT_KEY));
    const work=[];
    const r=await app.fetch(new Request('https://example.com'+path,{method,headers:h}),env,{waitUntil:p=>work.push(p)});
    await Promise.all(work);
    return r;
  }
  const privatePage = await request('/stats/');
  assert.equal(privatePage.status,401);
  assert.equal(privatePage.headers.get('X-Robots-Tag'),'noindex');
  for (const path of ['/profile.json','/projects/applymentor.json']) {
    const head = await request(path,'HEAD');
    assert.equal(head.headers.get('X-Robots-Tag'),'index, follow');
    assert.match(head.headers.get('Link'), /rel="canonical"/);
    assert.equal((await request(path+'?preview=1')).headers.get('X-Robots-Tag'),'noindex');
  }
  assert.equal((await request('/projects/bogus.json')).status,404);
  assert.equal((await request('/profile.json','HEAD')).status,200);
  assert.equal((await request('/profile.json','POST')).status,405);
  assert.equal((await request('/profile.json?preview=1')).status,200);
  assert.equal((await request('/profile.json','GET',true)).status,200);
  for(let i=0;i<2;i++)assert.equal((await request('/projects/applymentor.json?private=value')).status,200);
  const rows=sql.prepare('SELECT * FROM daily').all();
  assert.equal(rows.length,2);
  assert.equal(rows.find(r=>r.confidence==='verified').hits,2);
  assert.equal(rows.find(r=>r.confidence==='test').hits,1);
  assert.doesNotMatch(JSON.stringify(rows),/192\.0\.2\.17|Mozilla|private/);
  const report=await request('/stats/?days=7','GET',true);
  assert.equal(report.status,200);
  assert.match(await report.text(),/已核验请求<b>2<\/b>/);
});

test('referral tracking emits a fixed label only and ignores internal, unknown and DNT visits',async()=>{
  const {runInNewContext}=await import('node:vm');
  const js=readFileSync(new URL('../public/ai-referrals.js',import.meta.url),'utf8');
  const events=[];
  const visit=(referrer,search='',doNotTrack='0')=>runInNewContext(js,{
    document:{referrer}, location:{hostname:'fangnster.github.io',search}, URL,URLSearchParams,
    navigator:{doNotTrack},window:{allowAnalytics:()=>doNotTrack!=='1',umami:{track:(name,{source})=>events.push([name,source])}},
  });
  visit('https://claude.ai/chat/redacted');
  visit('','?utm_source=chatgpt.com&unrelated=private');
  visit('https://fangnster.github.io/','?utm_source=chatgpt.com');
  visit('https://claude.ai.example.com');
  visit('https://www.perplexity.ai/', '', '1');
  assert.deepEqual(events,[['ai-referral','Claude'],['ai-referral','ChatGPT']]);
});

test('reports search engines separately and ignores unmatched and expired browser networks',async()=>{
  const {dashboard}=await import('./report.mjs');
  const day=new Date(now+28800000).toISOString().slice(0,10);
  const add=sql.prepare('INSERT INTO daily VALUES(?,?,?,?,?)');
  add.run(day,'profile','Googlebot','verified',7);
  add.run(day,'profile','bingbot','claimed',3);
  add.run(day,'profile','Googlebot','test',15);
  const doc=await dashboard(env.DB,'7',now);
  assert.match(doc,/搜索引擎<\/td><td>7<\/td><td>3</);
  assert.match(doc,/AI 代查<\/td><td>2<\/td><td>0</);
  assert.match(doc,/已核验请求<b>9</);
  assert.match(doc,/已排除 16 次测试/);
  assert.deepEqual(await identify(headers('Claude-Agent','192.0.2.20'),env.DB,now+3600001),['Claude-Agent','claimed']);
  assert.deepEqual(prefixesFor('browser',`
expires_after=3600
[[prefix_sets]]
name="only"
exclusive=true
ipv4_prefixes=["192.0.2.7"]
ipv6_prefixes=[]
[[prefix_sets]]
name="other"
exclusive=true
ipv4_prefixes=["198.51.100.7"]
ipv6_prefixes=[]
[[services]]
name="Claude-Agent"
prefix_sets=["only"]
`),['192.0.2.7/32']);
});

test('visible time and trusted input are required, automation and opt-out remain separate',async()=>{
  const {runInNewContext}=await import('node:vm');
  const js=readFileSync(new URL('../public/ai-referrals.js',import.meta.url),'utf8');
  function page(userAgent='Chrome',off=false,webdriver=false){
    const events=[], counters=[], handlers={};
    let t=0, due, cb;
    const document={scrollingElement:{scrollTop:0,scrollHeight:1500,clientHeight:500},referrer:'',visibilityState:'visible',addEventListener:(k,f)=>handlers[k]=f,removeEventListener:k=>delete handlers[k]};
    runInNewContext(js,{document,navigator:{userAgent,webdriver},location:{hostname:'example.org',pathname:'/',search:'?secret=never'},URL,URLSearchParams,
      fetch:async(path,opts)=>counters.push([path,opts.body,opts.referrerPolicy]),
      performance:{now:()=>t},setTimeout:(f,ms)=>{due=t+ms;cb=f},clearTimeout:()=>{due=undefined},
      window:{allowAnalytics:()=>!off,umami:{track:(name,data)=>events.push([name,data?.group])}}});
    return {events,counters,scroll:top=>{document.scrollingElement.scrollTop=top;handlers.scroll?.();},
      input:(isTrusted=true)=>handlers.wheel?.({isTrusted}),advance:n=>{t+=n;if(t>=due){due=undefined;cb()}},
      show:v=>{document.visibilityState=v?'visible':'hidden';handlers.visibilitychange?.()}};
  }
  const p=page();
  p.advance(4000);p.show(false);p.advance(70000);p.show(true);p.input();p.advance(5999);
  assert.deepEqual(p.events,[]);
  p.advance(1);p.input();p.advance(20000);
  assert.deepEqual(p.events,[['engaged-page',undefined]]);
  p.scroll(249);p.scroll(250);p.scroll(900);p.scroll(100);p.scroll(950);
  p.show(false);p.advance(60000);
  assert.equal(p.counters.length,8);
  p.show(true);p.advance(30000);p.show(false);p.show(true);p.advance(100000);
  assert.deepEqual(p.counters,['open','t5','engaged','t15','t30','d25','d50','d90','t60']
    .map(signal=>['/_read','/|'+signal,'origin']));
  const idle=page();idle.advance(20000);idle.input(false);assert.deepEqual(idle.events,[]);
  idle.input();assert.equal(idle.events.length,1);
  for(const [ua,type] of [['Googlebot','search'],['Claude-Agent','assistant'],['OAI-SearchBot','ai-search'],['ClaudeBot','model'],['HeadlessChrome','automation']]){
    const b=page(ua);b.input();b.advance(12000);
    assert.deepEqual(b.events,[['automation-signal',type]]);
    assert.deepEqual(b.counters,[['/_read','/|auto','origin']]);
  }
  assert.deepEqual(page('Chrome',false,true).events,[['automation-signal','automation']]);
  for(const ua of ['Chrome','Claude-Agent']){
    const off=page(ua,true);off.input();off.advance(15000);assert.deepEqual(off.events,[]);
    assert.deepEqual(off.counters,[]);
  }
});

test('private report separates broad network hints, verified agents and reading without personal records',async()=>{
  const {countRequest,network,reading}=await import('./traffic.mjs');
  const {dashboard}=await import('./report.mjs');
  assert.equal(network({asOrganization:'Example Mobile'}),'mobile');
  assert.equal(network({asOrganization:'Example Fiber Broadband'}),'access');
  assert.equal(network({asOrganization:'Unlisted Telecom'}),'unknown');
  assert.equal(network(), 'unknown');
  const path='/research/agent-rsi/';
  const req=(ua,body)=>{
    const h=headers(ua,'192.0.2.31');
    h.set('origin','https://fangnster.pages.dev');
    if(body)h.set('content-length',String(body.length));
    const request=new Request('https://fangnster.pages.dev/'+(body?'_read':'?private=secret'),
      {method:body?'POST':'GET',headers:h,body});
    request.cf={asOrganization:'Test Cloud Hosting'};
    return request;
  };
  for(const ua of ['ClaudeBot','Googlebot','HeadlessChrome','Chrome'])
    await countRequest(req(ua),env.DB,'page:'+path);
  for(const signal of ['open','open','t5','engaged','d25','auto'])
    assert.equal((await reading(req('Chrome',path+'|'+signal),env.DB,new Set([path]))).status,204);
  const saved=sql.prepare('SELECT * FROM traffic WHERE resource=?').all('page:'+path);
  assert.doesNotMatch(JSON.stringify(saved),/192\.0|Mozilla|Test Cloud|private|secret|Chrome/);
  const bySignal=Object.fromEntries(saved.map(r=>[r.signal,r.hits]));
  assert.deepEqual(bySignal,{ai:1,search:1,bot:1,unclassified:1,open:2,t5:1,d25:1,engaged:1,auto:1});
  const html=await dashboard(env.DB,'1');
  assert(html.includes('云与托管网络</td><td>3</td><td>1</td><td>1</td><td>1</td>'));
  assert(html.includes(path+'</td><td>2</td><td>1</td><td>1</td>'));
});
