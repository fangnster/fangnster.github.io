export const feeds = {
  search: 'https://openai.com/searchbot.json',
  chat: 'https://openai.com/chatgpt-user.json',
  gpt: 'https://openai.com/gptbot.json',
  claude: 'https://claude.com/crawling/bots.json',
  perplexity: 'https://www.perplexity.ai/perplexitybot.json',
  ask: 'https://www.perplexity.ai/perplexity-user.json',
};

export const agents = {
  'ChatGPT-User': ['chat', '问答请求'],
  'Claude-User': ['claude', '问答请求'],
  'Perplexity-User': ['ask', '问答请求'],
  'OAI-SearchBot': ['search', '搜索抓取'],
  'Claude-SearchBot': ['claude', '搜索抓取'],
  PerplexityBot: ['perplexity', '搜索抓取'],
  ClaudeBot: ['claude', '训练抓取'],
  GPTBot: ['gpt', '训练抓取'],
};
