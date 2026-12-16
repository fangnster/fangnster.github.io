# Public profile and private request counts

The Pages site still serves its original profile, HTML and llms.txt without a Worker dependency. The additional workers.dev links expose a bilingual profile and project files. Only successful GETs to these endpoints are counted. Requests to the Pages site, including the public sync source, are outside this dataset. A browser referral in Umami is a separate signal. Do not sum these counts to infer people, training use, hiring interest or citations.

## Maintenance

- Run `npm run build && npm run check && node --test agent-stat/test.mjs` with Node 26. Publishing to Pages updates the source for the scheduled refresh. Only put public Markdown in the article bodies. Never put draft or confidential material in them.
- Worker code is deployed independently with `wrangler deploy --config agent-stat/wrangler.jsonc`. Keep the existing REPORT_KEY secret in Cloudflare. The report at /stats/ uses HTTP Basic over HTTPS with username ning. The secret must never be committed, passed as a URL parameter or inserted into Pages.
- On a new database apply schema.sql first. For an optional initial cache or fallback, run `node agent-stat/refresh.mjs` after building, then apply the ignored seed.sql with Wrangler D1. These contain only public data.
- The Worker refreshes the profile hourly and the official provider ranges daily. Failed refreshes leave the last snapshot in place. Networks older than seven days do not count as verified. The private refresh endpoint accepts authenticated POST /stats/sync with X-Refresh set to feeds. No browser visits are sent to the providers to check IP addresses.
- GET requests made with report credentials are marked as tests. Use ?preview=1 for checks without any counting. No IP, raw user agent, request parameters or visitor identifiers are written to D1. Platform infrastructure may separately process request metadata.
- Anonymous requests that match one listed label and its provider network count as verified. Claude publishes a shared list across its agents, so the precise purpose is inferred from the label. Other claimed labels and unknown traffic are separate. Report dates use UTC+8.
- Umami records ai-referral with an allowlisted service label for recognised referrers or utm_source markers. A referral is not evidence of a direct crawler fetch. No direct-request counts flow to Umami.
