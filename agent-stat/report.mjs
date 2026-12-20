import { readingReport } from './reading-report.mjs';
import { agents, feeds, maxAge } from './providers.mjs';
const labels = {profile:'个人资料', 'ai-agents':'AI 智能体', 'agent-rsi':'AgentRSI', polymarket:'Polymarket', applymentor:'千里策', solonai:'SolonAI', 'audit-ai':'AuditAI', skillseal:'SkillSeal',
  'agent-rsi-transfer':'AgentRSI · 迁移实验', 'agent-rsi-feedback-budget':'AgentRSI · 反馈预算',
  'polymarket-data-quality':'Polymarket · 数据核查',
  'polymarket-event-overlap':'Polymarket · 事件重合', 'testing-agent-learning':'智能体学习评测',
  'replaying-a-trade':'交易回放', 'credit-review-evidence':'信贷复核证据'};
const styles = `
:root{font:16px/1.65 system-ui,sans-serif;color:#152f30;background:#faf9f5}
body{margin:0 auto;padding:32px 5vw 60px;max-width:980px}
header,nav,.metrics,.pair{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
header{padding-bottom:18px;border-bottom:2px solid #173c3f}header strong{font:24px Georgia,serif}
a{color:#046258;text-underline-offset:5px}a[aria-current]{font-weight:bold;text-decoration-thickness:3px}
h1{margin:32px 0 0;font-size:clamp(26px,4vw,40px)}h2{font-size:19px;margin:0 0 12px}
p{margin:6px 0 18px;color:#526364;font-size:14px}
.metrics{margin:25px 0 35px;gap:0;border-block:1px solid #b7c6bf}
.metrics div{padding:20px 0;flex:1;min-width:112px;font-size:14px}
.metrics b{display:block;font:40px Georgia;color:#08665d;font-variant-numeric:tabular-nums}
.metrics div:nth-child(n+3) b{color:#6c6358}
.pair{align-items:start;gap:36px;margin:30px 0}section{min-width:0;flex:1 1 345px}
.scroll{overflow-x:auto;margin-bottom:20px}.scroll table{min-width:540px}.scroll th{white-space:nowrap}.scroll td:first-child{min-width:115px}table{border-collapse:collapse;width:100%;font-size:14px;font-variant-numeric:tabular-nums}
th,td{border-bottom:1px solid #d9dfd9;padding:8px 0;text-align:right}th{color:#697476;font-size:13px;font-weight:500}
td:first-child,th:first-child{text-align:left;overflow-wrap:anywhere}small{color:#647573;display:block}td:nth-child(2){color:#046258;font-weight:bold}
aside{border-left:3px solid #bf7039;padding-left:14px}footer{border-top:1px solid #b7c6bf;margin-top:30px;padding-top:18px}
@media(max-width:540px){.metrics div{flex:1 1 50%}body{padding-top:18px}}
`;
export async function dashboard(db,period,now=Date.now()) {
  const days=['1','7','30','90'].includes(period)?Number(period):30;
  const date=(back)=>new Date(now+8*3600000-back*86400000).toISOString().slice(0,10);
  const {results:all}=await db.prepare('SELECT * FROM daily WHERE day BETWEEN ? AND ? ORDER BY day DESC').bind(date(days-1),date(0)).all();
  const {results:signals}=await db.prepare('SELECT resource, network, signal, SUM(hits) AS hits FROM traffic WHERE day BETWEEN ? AND ? GROUP BY resource, network, signal').bind(date(days-1),date(0)).all();
  const {results:cache}=await db.prepare('SELECT name,fetched FROM cache').all();
  const current=cache.filter(x=>Object.hasOwn(feeds,x.name) && now>=x.fetched && now-x.fetched < maxAge(x.name)).length;
  const sum=rows=>rows.reduce((n,r)=>n+r.hits,0);
  const rows=all.filter(x=>x.confidence!=='test');
  const html=rows.filter(r=>r.resource.startsWith('page:'));
  const files=rows.filter(r=>!r.resource.startsWith('page:'));
  const pages=[...new Set(html.map(r=>r.resource))].filter(k=>/^page:\/(?:[a-z0-9-]+\/)*$/.test(k));
  const counts=rs=>['verified','claimed','unknown'].map(c=>sum(rs.filter(r=>r.confidence===c)));
  const [verified,claimed,unknown]=counts(rows);
  const categories=[...new Set(Object.values(agents).map(([,category])=>category))];
  const grouped=rows.map(r=>({...r,category:agents[r.agent]?.[1]}));
  const title=['已核验请求','仅声明身份','来源不明','全部请求'];
  const table=(keys,field,heading,label,unknown=true,source=rows)=>{
    const entries=keys.map(k=>[label(k),...counts(source.filter(r=>r[field]===k))]);
    if(field!=='day') entries.sort((a,b)=>b[1]-a[1]||b[2]-a[2]);
    return '<table><thead><tr><th>'+heading+'</th><th>已核验</th><th>仅声明</th>'+(unknown?'<th>不明</th>':'')+'</tr></thead><tbody>'+
      entries.map(([name,v,c,u])=>'<tr><td>'+name+'</td><td>'+v+'</td><td>'+c+'</td>'+(unknown?'<td>'+u+'</td>':'')+'</tr>').join('')+'</tbody></table>';
  };
  return `<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>资料访问统计 · 方宁</title><style>${styles}</style>
  <header><strong>Ning Fang / Research</strong><nav>${[1,7,30,90].map(d=>'<a href="?days='+d+'" '+(d===days?'aria-current="page"':'')+'>'+(d===1?'今天':d+' 天')+'</a>').join('')}</nav></header>
  <main><h1>网站阅读、搜索与 AI 访问</h1><p>${date(days-1)} 至 ${date(0)} · 北京时间 · 私人报表</p>
  <div class="metrics">${[verified,claimed,unknown,sum(rows)].map((v,i)=>'<div>'+title[i]+'<b>'+v+'</b></div>').join('')}</div>
  <aside>统计 Cloudflare 主站成功返回的网页与资料接口请求。旧网址未跳转的请求不在此列。来源和点击另见 <a href="https://cloud.umami.is/analytics/us/websites/f6f8e790-92b0-41f5-8f1c-1f88ae2f6e3b/events?date=7day">Umami 互动记录</a>。两边无法逐人对应。</aside>
  ${readingReport(signals)}
  <div class="pair"><section><h2>按请求用途</h2>${table(categories,'category','类别',k=>k,false,grouped)}
  <p>用途根据请求标识推断。Googlebot 和 bingbot 从 2026 年 12 月 17 日起单列，历史未知记录保留原分类。</p></section>
  <section><h2>如何看网页浏览</h2>
  <p><b>engaged-page</b>　页面在前台累计可见至少 10 秒，且有点击、触摸、滚轮或键盘操作。每页最多一次，不能证明操作者是真人。</p>
  <p><b>automation-signal</b>　浏览器显示自动化迹象或声明爬虫身份，未经网段核验。</p>
  <p><b>ai-referral</b>　来源链接指向 AI 服务或带有对应推广标记。没有信号时，身份仍然未知。</p></section></div>
  <div class="pair"><section><h2>网页请求 · ${sum(html)}</h2>${table(categories,'category','用途',k=>k,false,grouped.filter(r=>r.resource.startsWith('page:')))}
  <p>网页来源不明 ${counts(html)[2]} 次。浏览器和未表明身份的程序都可能在其中。</p></section>
  <section><h2>资料接口 · ${sum(files)}</h2>${table(categories,'category','用途',k=>k,false,grouped.filter(r=>!r.resource.startsWith('page:')))}
  <p>接口来源不明 ${counts(files)[2]} 次。网页与资料均按请求计数。</p></section></div>
  <h2>访问的网页</h2>${pages.length ? table(pages,'resource','路径',k=>k.slice(5)):'<p>本期尚无网页请求。</p>'}
  <div class="pair"><section><h2>哪些服务来过</h2>${table(Object.keys(agents),'agent','请求标识',k=>k+'<small>'+agents[k][1]+'</small>',false)}</section>
  <section><h2>读了哪些资料</h2>${table(Object.keys(labels),'resource','资料',k=>labels[k])}<p>只记成功请求的文件。读取个人资料不会给每个项目分别计数。</p></section></div>
  <h2>按日记录</h2>${table(Array.from({length:days},(_,i)=>date(i)).filter(d=>d===date(0)||rows.some(r=>r.day===d)),'day','日期',d=>d)}
  <footer><strong>如何读这份报表</strong>
  <p>已核验表示请求标识和厂商公布的网络地址范围相符。仅声明表示标识匹配但地址未获核验。普通浏览器、未标明身份的助手和其他流量都归入来源不明。计数不能代表人数、引用次数或招聘意向。</p>
  <p>有效网段清单 ${current} / ${Object.keys(feeds).length} · 已排除 ${sum(all)-sum(rows)} 次测试。只汇总日期、公开页面、网络类别、访问类型和行为计数。不保存原始 IP 或个人轨迹。</p>
  <a href="https://cloud.umami.is/analytics/us/websites/f6f8e790-92b0-41f5-8f1c-1f88ae2f6e3b">查看 Umami 网站来源和点击</a></footer></main></html>`;
}
