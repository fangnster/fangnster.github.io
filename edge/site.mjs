import { identify } from '../agent-stat/identify.mjs';

const origin = 'https://fangnster.pages.dev';
const legacy = 'https://fangnster.github.io';
const page = /^\/(?:[a-z0-9-]+\/)*$/;
const isHtml = path => page.test(path) && path !== '/analytics-preferences/';
const insert = 'INSERT INTO daily(day, resource, agent, confidence) VALUES(?,?,?,?) ON CONFLICT(day, resource, agent, confidence) DO UPDATE SET hits=hits+1';

async function count(headers, db, path) {
  const [agent, confidence] = await identify(headers,db);
  const date = new Date(Date.now()+28800000).toISOString().slice(0,10);
  await db.prepare(insert).bind(date,'page:'+path,agent,confidence).run();
}

// GitHub Actions publishes a manifest of the canonical build before adding the
// legacy redirect. Never pass the incoming query, referrer, cookies or headers upstream.
async function readRelease(path, ttl) {
  const response = await fetch(legacy+path, {
    redirect:'error', signal:AbortSignal.timeout(3000),
    cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':ttl,'400-599':-1}},
  });
  if (!response.ok) throw Error('Release unavailable');
  return response;
}

export async function overlay(path, snapshot, read=readRelease) {
  if (!/^\/[a-z0-9A-Z_./-]*$/.test(path) || path.split('/').includes('..') || path.includes('//')) return;
  const remote = await (await read('/release.json',60)).json();
  if (!remote['/'] || !remote['/sitemap.xml']) return;
  if (snapshot.builtAt && !(remote.builtAt>snapshot.builtAt)) return;
  if (!Object.hasOwn(remote,path)) {
    if (Object.hasOwn(snapshot,path) && isHtml(path)) return new Response('Not found',{status:404});
    return;
  }
  const hash = remote[path];
  if (hash===snapshot[path] || !/^[0-9a-f]{64}$/.test(hash)) return;
  const response = await read(path+'?release='+hash,86400);
  const data = isHtml(path)
    ? new TextEncoder().encode((await response.text()).replace(/<!--legacy-->[\s\S]*?<!--\/legacy-->/,''))
    : await response.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256',data);
  const actual = Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
  if (actual!==hash) return;
  return new Response(data,{headers:{
    'Content-Type':response.headers.get('Content-Type') || 'application/octet-stream',
    'Cache-Control':'public, max-age=60, must-revalidate',
    'X-Content-Type-Options':'nosniff',
  }});
}

export async function serve(request,env,ctx,snapshot) {
  const url=new URL(request.url);
  const path=url.pathname;
  if (!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed',{status:405});
  if (url.origin!==origin) return Response.redirect(origin+path+url.search,302);
  if (path==='/applymentor' || path.startsWith('/applymentor/')) return Response.redirect(legacy+path+url.search,301);
  if (path.endsWith('/index.html')) return Response.redirect(origin+path.slice(0,-10)+url.search,301);
  if (/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+$/.test(path)) return Response.redirect(origin+path+'/'+url.search,301);

  // Keep a complete static release on Pages, including when GitHub is unavailable.
  const updated = path.startsWith('/_astro/') && Object.hasOwn(snapshot,path)
    ? undefined : await overlay(path,snapshot).catch(()=>undefined);
  const res = updated || await env.ASSETS.fetch(request);
  if (request.method==='HEAD') {
    const headers=new Headers(res.headers);
    headers.set('Access-Control-Allow-Origin',legacy);
    return new Response(null,{status:res.status,headers});
  }
  if (request.method==='GET' && res.status===200 && isHtml(path) && /^text\/html/i.test(res.headers.get('content-type')||'')
      && !url.searchParams.has('preview') && request.headers.get('dnt')!=='1'
      && !/(?:^|;\s*)site_optout=1(?:;|$)/.test(request.headers.get('cookie')||'')) {
    ctx.waitUntil(count(request.headers,env.DB,path).catch(()=>{}));
  }
  return res;
}
