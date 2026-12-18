// Both the packager and the live verifier use this exact GitHub-only addition.
export function redirectFor(url) {
  return `<!--legacy--><script>
if(location.hostname==='fangnster.github.io'){
  const dest=new URL('${url}'+location.search+location.hash);
  try{
    const from=new URL(document.referrer).hostname;
    if(!dest.search && /^(?:[a-z0-9-]+\\.)*(?:linkedin\\.com|github\\.com|chatgpt\\.com|claude\\.ai|perplexity\\.ai)$/.test(from))
      dest.searchParams.set('utm_source',from.replace(/^www\\./,''));
  }catch{}
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),3500);
  fetch('${url}',{method:'HEAD',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal})
    .then(r=>{if(r.ok && r.url==='${url}' && (r.headers.get('content-type')||'').includes('text/html'))location.replace(dest.href)})
    .catch(()=>{}).finally(()=>clearTimeout(timeout));
}
</script><noscript><meta http-equiv="refresh" content="0;url=${url}"></noscript><!--/legacy-->`;
}
