import { parse } from 'smol-toml';

export const feeds = {
  google: 'https://developers.google.com/static/crawling/ipranges/common-crawlers.json',
  bing: 'https://www.bing.com/toolbox/bingbot.json',
  search: 'https://openai.com/searchbot.json',
  chat: 'https://openai.com/chatgpt-user.json',
  gpt: 'https://openai.com/gptbot.json',
  claude: 'https://claude.com/crawling/bots.json',
  browser: 'https://claude.com/.well-known/sail',
  perplexity: 'https://www.perplexity.ai/perplexitybot.json',
  ask: 'https://www.perplexity.ai/perplexity-user.json',
};

export const agents = {
  Googlebot: ['google', '搜索引擎'],
  bingbot: ['bing', '搜索引擎'],
  'ChatGPT-User': ['chat', 'AI 代查'],
  'Claude-User': ['claude', 'AI 代查'],
  'Claude-Agent': ['browser', 'AI 代查'],
  'Perplexity-User': ['ask', 'AI 代查'],
  'OAI-SearchBot': ['search', 'AI 搜索抓取'],
  'Claude-SearchBot': ['claude', 'AI 搜索抓取'],
  PerplexityBot: ['perplexity', 'AI 搜索抓取'],
  ClaudeBot: ['claude', '模型开发抓取'],
  GPTBot: ['gpt', '模型开发抓取'],
};

export const maxAge = key => key === 'browser' ? 3600000 : 7 * 86400000;
export function prefixesFor(key, text) {
  if (key !== 'browser') return JSON.parse(text).prefixes.map(p => p.ipv4Prefix || p.ipv6Prefix);
  // Claude's hosted browser uses a distinct SAIL feed. Never reuse crawler ranges.
  const data = parse(text);
  const service = data.services.find(s => s.name === 'Claude-Agent');
  if (!service || !(data.expires_after >= 3600)) throw Error('Unsupported browser feed');
  return data.prefix_sets.filter(s => service.prefix_sets.includes(s.name) && s.exclusive === true)
    .flatMap(s => [...s.ipv4_prefixes, ...s.ipv6_prefixes])
    .map(ip => ip.includes('/') ? ip : ip + (ip.includes(':') ? '/128' : '/32'));
}
