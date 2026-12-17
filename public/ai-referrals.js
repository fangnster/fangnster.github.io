// Count a visit from an AI service separately from requests to the agent endpoint.
// Send only an allowlisted label, never the original link, query string or conversation ID.
(() => {
  if (navigator.doNotTrack === '1' || !window.umami?.track) return;
  const service = (host) => {
    if (/^(?:[\w-]+\.)*(?:chatgpt\.com|chat\.openai\.com)$/i.test(host)) return 'ChatGPT';
    if (/^(?:[\w-]+\.)*claude\.ai$/i.test(host)) return 'Claude';
    if (/^(?:[\w-]+\.)*perplexity\.ai$/i.test(host)) return 'Perplexity';
    if (host === 'gemini.google.com') return 'Gemini';
    if (host === 'copilot.microsoft.com') return 'Copilot';
  };
  const referrer = document.referrer && new URL(document.referrer).hostname;
  if (referrer === location.hostname) return;
  const source = service(referrer) || service(new URLSearchParams(location.search).get('utm_source'));
  if (source) window.umami.track('ai-referral', { source });
})();

// Browser observations only. No raw UA, keys, coordinates or persistent ID are sent.
(() => {
  if (navigator.doNotTrack === '1' || !window.umami?.track || !document.addEventListener) return;
  try { if (window.localStorage.getItem('umami.disabled')) return; } catch { return; }
  const ua = navigator.userAgent || '';
  const group = /\b(?:Googlebot|bingbot)\b/i.test(ua) ? 'search'
    : /\b(?:Claude-Agent|Claude-User|ChatGPT-User|Perplexity-User)\b/i.test(ua) ? 'assistant'
    : /\b(?:OAI-SearchBot|Claude-SearchBot|PerplexityBot)\b/i.test(ua) ? 'ai-search'
    : /\b(?:ClaudeBot|GPTBot)\b/i.test(ua) ? 'model'
    : navigator.webdriver || /HeadlessChrome|\b\w+bot\b|crawler|spider/i.test(ua) ? 'automation' : '';
  if (group) {
    window.umami.track('automation-signal', { group });
    return;
  }
  // One observation per page, with both visible time and deliberate input.
  let remaining = 10000, start, timer, interacted = false, sent = false;
  const inputs = ['pointerdown','wheel','keydown'];
  function check() {
    if (sent || document.visibilityState !== 'visible' || !interacted || remaining > 0) return;
    sent = true;
    document.removeEventListener('visibilitychange', visibility);
    window.umami.track('engaged-page');
  }
  function input(e) {
    if (!e.isTrusted || document.visibilityState !== 'visible') return;
    interacted = true;
    for (const type of inputs) document.removeEventListener(type, input);
    check();
  }
  function visibility() {
    clearTimeout(timer);
    if (start !== undefined) remaining = Math.max(0,remaining - (performance.now() - start));
    start = undefined;
    if (document.visibilityState !== 'visible') return;
    start = performance.now();
    if (!remaining) return check();
    timer = setTimeout(() => { remaining = 0; check(); }, remaining);
  }
  for (const type of inputs) document.addEventListener(type, input, { passive:true });
  document.addEventListener('visibilitychange', visibility);
  visibility();
})();
