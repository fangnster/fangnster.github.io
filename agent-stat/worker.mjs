import { timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { identify, sync } from './identify.mjs';
import { dashboard } from './report.mjs';

const site='https://fangnster.pages.dev';
const headers = {
  'Cache-Control':'private, no-store',
  'X-Robots-Tag':'noindex',
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer',
  'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
};
function reply(body,status=200,extra={}) {
  return new Response(body,{ status, headers:{...headers,...extra} });
}
function admin(request,env) {
  if (!env.REPORT_KEY) return false;
  const expected=Buffer.from('Basic '+btoa('ning:'+env.REPORT_KEY));
  const value=Buffer.from(request.headers.get('authorization')||'');
  return value.length === expected.length && timingSafeEqual(value,expected);
}
const robots = 'User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nDisallow: /stats\nAllow: /\n';
export const insert = 'INSERT INTO daily(day, resource, agent, confidence) VALUES(?,?,?,?) ' +
  'ON CONFLICT(day, resource, agent, confidence) DO UPDATE SET hits=hits+1';
async function count(request,env,key,probe) {
  const [name,confidence]=await identify(request.headers,env.DB);
  const day = new Date(Date.now()+8*3600000).toISOString().slice(0,10);
  await env.DB.prepare(insert).bind(day,key,name,probe ? 'test' : confidence).run();
}
async function handle(request,env,ctx) {
  const url=new URL(request.url);
  const path=url.pathname;
  if (url.protocol!=='https:') return reply('Use HTTPS',400);
  if (path==='/stats' || path.startsWith('/stats/')) {
    if (!admin(request,env)) return reply('Private report',401,{'WWW-Authenticate':'Basic realm="Ning Fang Research"'});
    if (path==='/stats/sync' && request.method==='POST' && request.headers.get('X-Refresh')==='feeds')
      return reply(JSON.stringify(await sync(env.DB,true)));
    if (request.method!=='GET') return reply('Method not allowed',405);
    return reply(await dashboard(env.DB,url.searchParams.get('days')),200,{'Content-Type':'text/html; charset=utf-8'});
  }
  if (!['GET','HEAD'].includes(request.method)) return reply('Method not allowed',405);
  if (path==='/robots.txt') return reply(robots);
  if (path==='/') return Response.redirect(url.origin+'/profile.json',302);
  const slug=/^\/projects\/([a-z0-9-]{1,64})\.json$/.exec(path)?.[1];
  if (path!=='/profile.json' && !slug) return reply('Not found',404);
  const row=await env.DB.prepare("SELECT body FROM cache WHERE name='profile'").first();
  if (!row) return reply('Visit '+site+'/profile.json',503);
  const { details, ...profile } = JSON.parse(row.body);
  if (slug && !Object.hasOwn(details,slug)) return reply('Not found',404);
  const output=slug ? details[slug] : profile;
  if (!slug) {
    profile.projectFiles=Object.fromEntries(Object.keys(details).map(s=>[s,url.origin+'/projects/'+s+'.json']));
    profile.source=site+'/profile.json';
  }
  if (request.method === 'GET' && !url.searchParams.has('preview')) {
    ctx.waitUntil(count(request,env,slug || 'profile',admin(request,env)).catch(()=>{}));
  }
  return reply(request.method==='HEAD'?null:JSON.stringify(output),200,{
    'Content-Type':'application/json; charset=utf-8', 'Access-Control-Allow-Origin':'*',
    'X-Robots-Tag': url.search ? 'noindex' : 'index, follow',
    Link:'<'+(slug ? output.en.url : site+'/')+'>; rel="canonical"',
  });
}
export default {
  async fetch(request,env,ctx) {
    try { return await handle(request,env,ctx); }
    catch { return reply('Temporarily unavailable. Public profile: '+site+'/profile.json',503); }
  },
  async scheduled(event,env) { await sync(env.DB); },
};
