import { identify } from './identify.mjs';
import { agents } from './providers.mjs';

// Treat an ISP's name as a hint only. Never infer that a cloud visitor is a bot.
export function network(cf) {
  const org = cf?.asOrganization || '';
  if (/\b(amazon(?:\.com)?|aws|google[ -]cloud|google llc|microsoft[ -]corp(?:oration)?|digitalocean|hetzner|ovh|linode|vultr|cloudflare|alibaba cloud|alicloud|oracle corporation|hosting|datacenter|data center)\b/i.test(org)) return 'hosting';
  if (/\b(cellular|wireless|mobility|t-mobile|mobile|mobilfunk|lte)\b/i.test(org)) return 'mobile';
  if (/\b(broadband|residential|cable|comcast|charter communications|fios|ftth|dsl|fibre|fiber)\b/i.test(org)) return 'access';
  return 'unknown';
}

export function excluded(request) {
  const h=request.headers;
  return new URL(request.url).searchParams.has('preview') || h.get('dnt')==='1' ||
    h.get('sec-gpc')==='1' || /(?:^|;\s*)site_optout=1(?:;|$)/.test(h.get('cookie')||'');
}

const day=()=>new Date(Date.now()+28800000).toISOString().slice(0,10);
const trafficSQL='INSERT INTO traffic(day,resource,network,signal) VALUES(?,?,?,?) '+
  'ON CONFLICT(day,resource,network,signal) DO UPDATE SET hits=hits+1';
const dailySQL='INSERT INTO daily(day,resource,agent,confidence) VALUES(?,?,?,?) '+
  'ON CONFLICT(day,resource,agent,confidence) DO UPDATE SET hits=hits+1';
const automated=/HeadlessChrome|bot\b|crawler|spider|curl\/|wget\/|python-requests|playwright|selenium|lighthouse|facebookexternalhit|go-http-client|\b(?:ChatGPT-User|Claude-Agent|Claude-User|Perplexity-User)\b/i;

export async function countRequest(request,db,resource,test=false) {
  const [agent,confidence]=await identify(request.headers,db);
  const date=day();
  await db.prepare(dailySQL).bind(date,resource,agent,test?'test':confidence).run();
  if (test) return;
  let signal='unclassified';
  if (confidence==='verified') signal=agents[agent][1]==='搜索引擎'?'search':'ai';
  else if (confidence==='claimed') signal='claimed';
  else if (automated.test(request.headers.get('user-agent')||'')) signal='bot';
  await db.prepare(trafficSQL).bind(date,resource,network(request.cf),signal).run();
}

const allowed=new Set(['open','auto','engaged','t5','t15','t30','t60','d25','d50','d90']);
export async function reading(request,db,paths) {
  const headers=request.headers;
  const response=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
  if (excluded(request)) return response(204);
  if (headers.get('origin')!=='https://fangnster.pages.dev' ||
      (headers.has('sec-fetch-site') && headers.get('sec-fetch-site')!=='same-origin')) return response(403);
  if (new URL(request.url).search || !/^text\/plain(?:;|$)/i.test(headers.get('content-type')||'') ||
      !(Number(headers.get('content-length'))>0 && Number(headers.get('content-length'))<=160)) return response(400);
  const [path,signal,...extra]=(await request.text()).split('|');
  if (extra.length || !paths.has(path) || !allowed.has(signal)) return response(400);
  // Neither a browser nor a payload can assign a verified identity.
  if (signal!=='auto' && automated.test(headers.get('user-agent')||'')) return response(204);
  await db.prepare(trafficSQL).bind(day(),'page:'+path,network(request.cf),signal).run();
  return response(204);
}
