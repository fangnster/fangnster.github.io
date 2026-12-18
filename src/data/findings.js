// Curated public aggregates only. Each row supplies both the chart and the text alternatives.
const series = {
  teaching: {
    en: ['Did a third generation teach better than the second?', 'AgentRSI · Experiment 284',
      'Each dot shows the change in the learner’s score, measured in normalized cost saved per million inputs. The 95% intervals account for all nine comparisons. Three are shown here.'],
    zh: ['第三代比第二代更会教吗？', 'AgentRSI · 第 284 轮',
      '圆点表示接手者的得分变化，单位为每百万次输入节省的归一化成本。横线是对全部九项比较校正后的 95% 同时区间。图中选取三项。'],
    columns: ['condition','generation_3_minus_2','simultaneous_95_low','simultaneous_95_high'],
    rows: [
      ['Same environment · fresh inputs','原环境 · 新输入',0.00105,-0.00619,0.00835],
      ['New environment · original learner','新环境 · 原接手者',0.03295,-0.07413,0.13663],
      ['New environment · local learner','新环境 · 当地接手者',0.00320,-0.00367,0.01011],
    ],
  },
  tradeoff: {
    en: ['How a change in teaching examples affected the learner', 'AgentRSI · Experiment 296',
      'Change in mean normalized cost saved per million inputs after replacing some examples. Positive values mean better performance. A and B are two historical simulation batches.'],
    zh: ['换掉一部分教学样本后，接手者表现如何？', 'AgentRSI · 第 296 轮',
      '每百万次输入平均节省的归一化成本变化，正数表示表现改善。甲、乙为两批历史模拟回放。'],
    columns: ['batch_environment_teacher','change_in_mean_savings_per_million_inputs'],
    rows: [
      ['A · matched · recursive','甲 · 原环境 · 递归组',-0.003806],
      ['A · matched · fixed','甲 · 原环境 · 固定组',-0.003903],
      ['A · transfer · recursive','甲 · 迁移 · 递归组',0.051512],
      ['A · transfer · fixed','甲 · 迁移 · 固定组',0.055690],
      ['B · matched · recursive','乙 · 原环境 · 递归组',-0.004216],
      ['B · matched · fixed','乙 · 原环境 · 固定组',-0.004349],
      ['B · transfer · recursive','乙 · 迁移 · 递归组',0.047400],
      ['B · transfer · fixed','乙 · 迁移 · 固定组',0.045103],
    ],
  },
  coverage: {
    en: ['Records checked each day', 'Polymarket · 5–18 Dec 2026',
      'Every eligible record mapped to a market in all 14 checks. Each bar starts at zero. Dates are audit dates in Beijing time. The windows overlap.'],
    zh: ['每天核查了多少条记录？', 'Polymarket · 2026 年 12 月 5–18 日',
      '14 次检查中，纳入核查的记录都能对应到市场。横条从零起算。日期按北京时间的检查日标注，相邻检查的时间窗口有重叠。'],
    columns: ["audit_date_utc_plus_8", "eligible_role_rows", "mapped_role_rows", "coverage_pct", "missing_event_group_keys"],
    rows: [
      ["2026-12-05", "2026-12-05", 781825, 781825, 100, 0],
      ["2026-12-06", "2026-12-06", 1093323, 1093323, 100, 0],
      ["2026-12-07", "2026-12-07", 903978, 903978, 100, 0],
      ["2026-12-08", "2026-12-08", 598593, 598593, 100, 0],
      ["2026-12-09", "2026-12-09", 486931, 486931, 100, 0],
      ["2026-12-10", "2026-12-10", 553856, 553856, 100, 0],
      ["2026-12-11", "2026-12-11", 568681, 568681, 100, 0],
      ["2026-12-12", "2026-12-12", 505242, 505242, 100, 0],
      ["2026-12-13", "2026-12-13", 265876, 265876, 100, 0],
      ["2026-12-14", "2026-12-14", 375363, 375363, 100, 0],
      ["2026-12-15", "2026-12-15", 332066, 332066, 100, 0],
      ["2026-12-16", "2026-12-16", 377001, 377001, 100, 0],
      ["2026-12-17", "2026-12-17", 329132, 329132, 100, 0],
      ["2026-12-18", "2026-12-18", 365836, 365836, 100, 0],
    ],
  },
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
    if (key === 'coverage') {
      const date = new Date(en + 'T00:00:00Z');
      const label = lang === 'zh' ? '12月' + date.getUTCDate() + '日' : 'Dec ' + date.getUTCDate();
      return {label, amount:value.toLocaleString('en-US'), detail:hi+'%', value, date:en};
    }
    const label=lang==='zh' ? zh : en;
    if (key === 'teaching' || key === 'tradeoff') {
      const amount=(value>0?'+':'')+value.toFixed(key==='teaching'?5:6);
      const detail=lo==null?'':'['+lo.toFixed(5)+', '+hi.toFixed(5)+']';
      return {label,amount,detail,value,lo,hi};
    }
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
