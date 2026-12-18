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

export async function serve(request,env,ctx) {
  const url=new URL(request.url);
  const path=url.pathname;
  if (!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed',{status:405});
  if (url.origin!==origin) return Response.redirect(origin+path+url.search,302);
  if (path==='/applymentor' || path.startsWith('/applymentor/')) return Response.redirect(legacy+path+url.search,301);
  if (path.endsWith('/index.html')) return Response.redirect(origin+path.slice(0,-10)+url.search,301);
  if (/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+$/.test(path)) return Response.redirect(origin+path+'/'+url.search,301);

  // Every deployment contains a complete, verified build. Serving it never
  // depends on the availability or cache state of GitHub Pages.
  const res = await env.ASSETS.fetch(request);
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
