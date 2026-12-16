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
