# Publishing the personal site

`https://fangnster.pages.dev/` is canonical. The GitHub Pages action checks the live site before publishing. It keeps a readable copy with a guarded redirect and a hash manifest. The edge uses the static Cloudflare snapshot and checks the public manifest for newer content. It verifies each changed file after removing the legacy redirect. Only public artifacts belong in dist. Never set a Pages custom domain pointing at github.io or forward the separate ApplyMentor project.

For an edge code change or to refresh the independent static fallback, load the repository's PUBLIC_* verification and analytics variables, then run:
```
npm ci
npm run build
npm run check
node --test agent-stat/test.mjs
node scripts/cloudflare-build.mjs
node scripts/legacy.mjs --cloudflare
npx wrangler@4.171.1 pages deploy dist --project-name fangnster --branch main
node scripts/check-live.mjs
```

For ordinary writing updates GitHub Actions handles the release. Keep the two artifacts separate. Rebuild before running the legacy packager without --cloudflare. Do not put credentials in either public bundle. Deploy the separate stats Worker via its own agent-stat/wrangler.jsonc. Use HEAD or ?preview=1 for probes.
