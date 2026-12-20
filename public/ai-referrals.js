// Count a visit from an AI service separately from requests to the agent endpoint.
// Send only an allowlisted label, never the original link, query string or conversation ID.
(() => {
  if (!window.allowAnalytics?.() || !window.umami?.track) return;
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
  if (!window.allowAnalytics?.() || !document.addEventListener) return;
  // Same-origin counters are independent of Umami's bounce and duration metrics.
  // A milestone can fire once per document, including across tab switches.
  const sent = new Set();
  function emit(signal) {
    if (sent.has(signal) || !window.allowAnalytics()) return;
    sent.add(signal);
    fetch('/_read', {
      method:'POST', body:location.pathname + '|' + signal, keepalive:true,
      mode:'same-origin', referrerPolicy:'origin', credentials:'same-origin',
    }).catch(()=>{});
  }
  const ua = navigator.userAgent || '';
  const group = /\b(?:Googlebot|bingbot)\b/i.test(ua) ? 'search'
    : /\b(?:Claude-Agent|Claude-User|ChatGPT-User|Perplexity-User)\b/i.test(ua) ? 'assistant'
    : /\b(?:OAI-SearchBot|Claude-SearchBot|PerplexityBot)\b/i.test(ua) ? 'ai-search'
    : /\b(?:ClaudeBot|GPTBot)\b/i.test(ua) ? 'model'
    : navigator.webdriver || /HeadlessChrome|\b\w+bot\b|crawler|spider/i.test(ua) ? 'automation' : '';
  if (group) {
    emit('auto');
    window.umami?.track('automation-signal', { group });
    return;
  }

  const thresholds = [5000, 10000, 15000, 30000, 60000];
  let visible = 0, start, timer, interacted = false;
  function measure() {
    clearTimeout(timer);
    const now = performance.now();
    if (start !== undefined) visible += Math.max(0, now - start);
    const active = document.visibilityState === 'visible';
    start = active ? now : undefined;
    if (active) emit('open');
    while (thresholds.length && visible >= thresholds[0]) {
      const seconds = thresholds.shift() / 1000;
      if (seconds !== 10) emit('t' + seconds);
    }
    if (interacted && visible >= 10000 && !sent.has('engaged') && window.allowAnalytics()) {
      emit('engaged');
      window.umami?.track('engaged-page');
    }
    if (active && thresholds.length) timer = setTimeout(measure,thresholds[0]-visible);
  }
  function input(e) {
    if (!e.isTrusted || document.visibilityState !== 'visible' || interacted) return;
    interacted = true;
    measure();
  }
  function depth() {
    if (!interacted || document.visibilityState !== 'visible' || sent.has('d90')) return;
    const el = document.scrollingElement;
    if (!el || el.scrollHeight <= el.clientHeight) return;
    const pct = 100 * el.scrollTop / (el.scrollHeight - el.clientHeight);
    for (const n of [25, 50, 90]) if (pct >= n) emit('d' + n);
  }
  for (const type of ['pointerdown','touchstart','wheel','keydown'])
    document.addEventListener(type,input,{passive:true});
  document.addEventListener('scroll',depth,{passive:true});
  document.addEventListener('visibilitychange',measure);
  measure();
})();
