import { countRequest, excluded, reading } from '../agent-stat/traffic.mjs';

const origin = 'https://fangnster.pages.dev';
const legacy = 'https://fangnster.github.io';
const page = /^\/(?:[a-z0-9-]+\/)*$/;
const isHtml = path => page.test(path) && path !== '/analytics-preferences/';
export async function serve(request,env,ctx,paths) {
  const url=new URL(request.url);
  if (url.origin===origin && url.pathname==='/_read' && request.method==='POST')
    return reading(request,env.DB,paths).catch(()=>new Response(null,{status:503}));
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
      && (!paths || paths.has(path)) && !excluded(request)) {
    ctx.waitUntil(countRequest(request,env.DB,'page:'+path).catch(()=>{}));
  }
  return res;
}
