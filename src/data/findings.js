// Curated public aggregates only. Each row supplies both the chart and the text alternatives.
const series = {
  transfer: {
    en: ['How much of the original advantage remained?', 'AgentRSI · Experiment 283',
      'The original teaching run sets the 100% reference. Lines show simultaneous 95% intervals. Zero means no advantage over random inheritance.'],
    zh: ['原来的选择优势还剩多少？', 'AgentRSI · 第 283 轮',
      '以原教学条件下的优势为 100%。横线表示 95% 同时区间。零表示与随机继承持平。'],
    columns: ['condition','retained_advantage_pct','simultaneous_95_low_pct','simultaneous_95_high_pct'],
    rows: [
      ['Original inputs and feedback','原样教学',100,null,null],
      ['New feedback noise','只换反馈扰动',44.6,31.8,58.2],
      ['New examples and noise','换同分布样本和扰动',8.5,-5.9,23],
    ],
  },
  budget: {
    en: ['Mean score after the third generation', 'AgentRSI · Experiment 282',
      'Higher scores mean more normalized cost saved per million inputs. All four groups had the same total feedback budget.'],
    zh: ['第三代的平均得分', 'AgentRSI · 第 282 轮',
      '分数越高，每百万次输入节省的归一化成本越多。四组可用的反馈总数相同。'],
    columns: ['selection','mean_normalized_cost_saved_per_million_inputs'],
    rows: [
      ['Choose by trial','试学后按结果选',0.10634],
      ['Trial, then keep the winner','试学后仍选上代胜者',0.10465],
      ['Keep the winner, no trial','不试学，沿用上代胜者',0.30516],
      ['Choose randomly, no trial','不试学，随机选',0.30491],
    ],
  },
  events: {
    en: ['How four games changed the count', 'Polymarket · 1–14 Dec 2026',
      'Each mark is one simulated fill. The four games account for 12 fills before the limit and four after it. The other 24 remain unchanged.'],
    zh: ['4 场比赛怎样改变成交笔数？', 'Polymarket · 2026 年 12 月 1–14 日',
      '每一格代表一笔模拟成交。4 场比赛涉及的成交从 12 笔降到 4 笔，其他 24 笔不变。'],
    columns: ['beijing_calendar','total_simulated_fills','four_games','other_fills'],
    rows: [
      ['Baseline','原方案',36,12,24],
      ['One fill per game','每场限一笔',28,4,24],
    ],
  },
};

export function figure(key,lang) {
  if (!key) return;
  const data=series[key];
  const [title,source,caption]=data[lang];
  const rows=data.rows.map(([en,zh,value,lo,hi]) => {
    const label=lang==='zh' ? zh : en;
    const amount=key==='transfer' ? value+'%' : key==='budget' ? value.toFixed(5) : String(value);
    const detail=key==='transfer' && lo!=null ? '['+lo.toFixed(1)+'%, '+hi.toFixed(1)+'%]' : '';
    return {label,amount,detail,value,lo,hi};
  });
  const text=[source+' · '+title,...rows.map(r=>'- '+r.label+' — '+r.amount+(r.detail?' '+r.detail:'')),caption].join('\n');
  return {key,title,source,caption,rows,text,csv:'/figures/'+key+'.csv'};
}

export const datasets=Object.entries(series).map(([key,{columns,rows}])=>({
  key,
  content:[columns,...rows.map(([label,zh,...values])=>[label,...values].map(v=>v==null?'':'"'+String(v).replaceAll('"','""')+'"'))]
    .map(row=>row.join(',')).join('\r\n')+'\r\n',
}));
