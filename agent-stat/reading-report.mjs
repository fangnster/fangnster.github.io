// All labels are local constants or paths restricted to the site's slug alphabet.
const networks = {access:'疑似固定宽带',mobile:'疑似移动网络',hosting:'云与托管网络',unknown:'未分类网络'};
const count=(rows,signal)=>rows.reduce((n,r)=>n+(r.signal===signal?r.hits:0),0);
function grid(head,rows) {
  return '<div class="scroll"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(cells=>'<tr>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+
    '</tbody></table></div>';
}
function metric(label,rows) {
  const open=count(rows,'open'), engaged=count(rows,'engaged');
  return [label,open+count(rows,'auto'),engaged,count(rows,'auto'),Math.max(0,open-engaged)];
}
const levels=['t5','t15','t30','t60','d25','d50','d90'];
export function readingReport(rows) {
  const web=rows.filter(r=>/^page:\/(?:[a-z0-9-]+\/)*$/.test(r.resource));
  const byNetwork=Object.entries(networks).map(([key,name])=>[name,web.filter(r=>r.network===key)]);
  const totals=levels.map(key=>count(web,key));
  const pages=[...new Set(web.map(r=>r.resource))].map(resource=>{
    const group=web.filter(r=>r.resource===resource);
    return [resource.slice(5),count(group,'open'),count(group,'engaged'),...levels.map(k=>count(group,k))];
  }).filter(r=>r.slice(1).some(Boolean)).sort((a,b)=>b[2]-a[2]||b[1]-a[1]);
  const requests=['search','ai','claimed','bot','unclassified'];
  return `
  <h2>浏览器访问与互动</h2>
  <p>一页打开一次算一次。前台累计满 10 秒且有可信输入，才列为较可能真人。自动化信号包括浏览器控制标记和爬虫声明。没有足够证据的保留为未判定。</p>
  ${grid(['网络线索','浏览器记录','较可能真人','疑似自动化','未判定估计'],
    [metric('全部网络',web),...byNetwork.map(([name,group])=>metric(name,group))])}
  <p>未判定按普通前台打开次数减去达到互动条件的次数估算。跨日、换网或信号丢失会影响估计。网络类型来自运营商名称，不能证明身份。</p>
  <div class="pair"><section><h2>前台累计可见</h2>
  ${grid(['至少','页面次数'],[5,15,30,60].map((n,i)=>[n+' 秒',totals[i]]))}
  </section><section><h2>滚动深度</h2>
  ${grid(['达到','页面次数'],[25,50,90].map((n,i)=>[n+'%',totals[i+4]]))}
  </section></div>
  <p>各档每页最多一次，不能相加。滚动需先有输入，按可滚动距离计算。可见不等于专心阅读。时长和深度不计入 Umami 跳出率。</p>
  <h2>哪些页面有人互动</h2>
  ${pages.length?grid(['页面','前台打开','较可能真人','5 秒','15 秒','30 秒','60 秒','25%','50%','90%'],pages):'<p>本期还没有前台阅读信号。</p>'}
  <h2>网络与请求身份</h2>
  ${grid(['网络线索','已核验搜索','已核验 AI','仅声明','疑似脚本','未判定'],
    [...byNetwork,['资料接口（全部网络）',rows.filter(r=>!r.resource.startsWith('page:'))]]
    .map(([name,group])=>[name,...requests.map(k=>count(group,k))]))}
  <p>前四行只统计网页请求。网络和互动从新统计上线后开始记录。下方保留历史请求与具体服务明细。请求和浏览器记录可能重叠，不能相加或逐人匹配。</p>`;
}
