// Only for the GitHub Pages artifact. Never redirect another repository's Pages project.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const base='https://fangnster.pages.dev';
const dir='dist';
const manifest={builtAt:Date.now()};
for(const file of readdirSync(dir,{recursive:true,withFileTypes:true})){
  if(!file.isFile()) continue;
  const name=file.parentPath.replace(/\/$/,'')+'/'+file.name;
  const path=name.replace(/^dist/,'').replace(/\/index\.html$/,'/');
  assert(!path.includes('_worker.js') && !path.includes('release.json'));
  manifest[path]=createHash('sha256').update(readFileSync(name)).digest('hex');
}
assert(manifest['/']);
writeFileSync(dir+'/release.json',JSON.stringify(manifest));
if (process.argv.includes('--cloudflare')) {
  writeFileSync('dist/_worker.js', "import {serve} from '../edge/site.mjs';\nconst snapshot="+JSON.stringify(manifest)+";\nexport default {fetch:(r,e,c)=>serve(r,e,c,snapshot)};\n");
  writeFileSync('dist/404.html','<!doctype html><title>Page not found</title><a href="/">Ning Fang · Home</a>');
  process.exit(0);
}
const urls=[...readFileSync(dir+'/sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
for(const url of urls) {
  const {origin,pathname}=new URL(url);
  assert(origin===base && /^\/(?:[a-z0-9-]+\/)*$/.test(pathname) && !pathname.startsWith('/applymentor/'));
  const file='dist'+pathname+'index.html';
  const html=readFileSync(file,'utf8');
  assert(html.includes('rel="canonical" href="'+url+'"') && !html.includes('<!--legacy-->'));
  // Keep the source readable in non-rendering clients. JS runs first to retain query and fragment.
  const redirect=`<!--legacy--><script>
if(location.hostname==='fangnster.github.io'){
  const dest=new URL('${url}'+location.search+location.hash);
  try{
    const from=new URL(document.referrer).hostname;
    if(!dest.search && /^(?:[a-z0-9-]+\\.)*(?:linkedin\\.com|github\\.com|chatgpt\\.com|claude\\.ai|perplexity\\.ai)$/.test(from))
      dest.searchParams.set('utm_source',from.replace(/^www\\./,''));
  }catch{}
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),3500);
  fetch('${url}',{method:'HEAD',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal})
    .then(r=>{if(r.ok && r.url==='${url}' && (r.headers.get('content-type')||'').includes('text/html'))location.replace(dest.href)})
    .catch(()=>{}).finally(()=>clearTimeout(timeout));
}
</script><noscript><meta http-equiv="refresh" content="0;url=${url}"></noscript><!--/legacy-->`;
  const output=html.replace('<meta charset="utf-8">','<meta charset="utf-8">'+redirect);
  assert(output.includes(redirect) && output.replace(redirect,'')===html);
  writeFileSync(file,output);
}
console.log('Legacy paths with individual destinations:',urls.length);
