# Publishing the personal site

Push to `main` in `fangnster/fangnster.github.io`. The **Publish personal website** workflow builds once on GitHub's runner. No workstation or local login is required. Use **Run workflow** on the current main branch to retry a release. To roll back, revert the offending change on main.

1. Build and test the bilingual site with Umami, Google, Bing and the existing IndexNow proof. Compare revisions against the previous live site.
2. Package the canonical site in `dist` and a separate copy under `.astro/legacy-*` with guarded redirects. Only the Cloudflare package contains the Pages Worker. Never redirect the separate ApplyMentor project.
3. Deploy the canonical build with Wrangler to the existing Direct Upload project `fangnster`. The Worker serves local assets and records eligible visits in the existing D1 binding. It makes no GitHub request on a visitor's path.
4. Check the production release manifest and every expected file against the local SHA-256 values. Retry propagation delays. A mismatch fails the run and blocks the GitHub Pages update and IndexNow notification. A failing check after upload does not roll back Cloudflare automatically.
5. Publish the redirect copy and submit changed URLs to IndexNow.

## Settings

The `cloudflare-production` environment allows the `main` branch only. Its encrypted secrets are `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` (Pages Write on the target account). Only the Wrangler step uses them. Keep the existing repository variables for site verification and analytics and the `INDEXNOW_KEY` secret. Never put a deployment credential into the public bundle. The separate analytics Worker has its own deployment and remains unchanged.

## Local checks

Run `npm ci`, `npm run build`, `npm run check`, and `node --test agent-stat/test.mjs`. Then run `node scripts/legacy.mjs` and use its printed directory with `LEGACY_DIR=.astro/legacy-… node --test edge/site.test.mjs scripts/check-live.test.mjs`. The production check expects the original artifact from that run. Independently rebuilt manifests have a different timestamp. Use HEAD or `?preview=1` for other live probes.
