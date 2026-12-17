// Run before changing the GitHub Pages artifact. Never send probes to analytics.
import assert from 'node:assert/strict';
const site='https://fangnster.pages.dev';
const get=async(path,method='GET')=>{
  const r=await fetch(site+path+(method==='GET'?'?preview=1':''), {method,redirect:'error',signal:AbortSignal.timeout(14000)});
  assert.equal(r.status,200,path);
  return r;
};
const head=await get('/','HEAD');
assert.equal(head.headers.get('access-control-allow-origin'),'https://fangnster.github.io');
assert.match(head.headers.get('content-type'),/text\/html/);
const map=await (await get('/sitemap.xml')).text();
const paths=[...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
assert(paths.includes('/')&&paths.includes('/zh/')&&paths.length>=40);
for(let i=0;i<paths.length;i+=5) await Promise.all(paths.slice(i,i+5).map(async path=>{
  const html=await (await get(path)).text();
  assert(html.includes('rel="canonical" href="'+site+path+'"'),path);
  assert(!html.includes('<!--legacy-->'),path);
}));
console.log('Validated HTTPS, CORS and canonical content on',paths.length,'Cloudflare pages');
