# Public profile and private request counts

The Cloudflare Pages site serves the main website. The GitHub copy retains readable content and checks reachability before redirecting. The additional workers.dev links expose a bilingual profile and project files. Successful JSON endpoint requests and canonical HTML page GETs are recorded separately. The page counters use a page: prefix. The sync source and static assets are not counted. A browser referral in Umami is a separate signal. Do not sum these counts to infer people, training use, hiring interest or citations.

## Maintenance

- Run `npm run build && npm run check && node --test agent-stat/test.mjs` with Node 26. Publishing to Pages updates the source for the scheduled refresh. Only put public Markdown in the article bodies. Never put draft or confidential material in them.
- Worker code is deployed independently with `wrangler deploy --config agent-stat/wrangler.jsonc`. Keep the existing REPORT_KEY secret in Cloudflare. The report at /stats/ uses HTTP Basic over HTTPS with username ning. The secret must never be committed, passed as a URL parameter or inserted into Pages.
- On a new database apply schema.sql first. For an optional initial cache or fallback, run `node agent-stat/refresh.mjs` after building, then apply the ignored seed.sql with Wrangler D1. These contain only public data.
- The Worker refreshes the profile and the Claude-Agent SAIL feed hourly and other official provider ranges daily. Claude-Agent uses its own exclusive prefixes with a one-hour maximum age. Failed refreshes leave the last snapshot in place. Networks older than seven days do not count as verified. The private refresh endpoint accepts authenticated POST /stats/sync with X-Refresh set to feeds. No browser visits are sent to the providers to check IP addresses.
- GET requests made with report credentials are marked as tests. Use ?preview=1 for checks without any counting. No IP, raw user agent, request parameters or visitor identifiers are written to D1. Platform infrastructure may separately process request metadata.
- Anonymous requests that match one listed label and its provider network count as verified. Claude publishes a shared list across its agents, so the precise purpose is inferred from the label. Other claimed labels and unknown traffic are separate. Report dates use UTC+8.
- Umami records ai-referral with an allowlisted service label for recognised referrers or utm_source markers. A referral is not evidence of a direct crawler fetch. No direct-request counts flow to Umami.

## Interpreting the two reports

- In Umami Events, look at visitors with `engaged-page` and examine their sessions for navigation and contact clicks. One event per page after 10 cumulative seconds visible and one trusted pointer, wheel or keyboard event. It can include automation. A visitor without the event might still be human.
- `automation-signal` is a browser clue only. The property `group` is search, assistant, ai-search, model or automation. No raw user agent or input goes into the event. Some crawlers never execute JS or are filtered by Umami. Allowlisted AI referral sources remain separate.
- The private Worker report groups HTML and JSON requests by declared purpose. Only names with a current matching official network count as verified. Direct GitHub Pages GETs never reach this Worker. These are independent datasets with no common ID. Do not subtract one from the other.
- Historic unclassified records cannot be backfilled. Do not infer a person or crawler from location, screen size or timing.
