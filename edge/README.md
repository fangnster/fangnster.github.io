# Publishing the personal site

Push to `main` in `fangnster/fangnster.github.io`. The **Publish personal website** workflow builds once on GitHub's runner. No workstation or local login is required. Use **Run workflow** on the current main branch to retry a release. To roll back, revert the offending change on main.

1. Build and test the bilingual site with Umami, Google, Bing and the existing IndexNow proof. Compare revisions against the previous live site.
2. Package the canonical site in `dist` and a separate copy under `.astro/legacy-*` with guarded redirects. Only the Cloudflare package contains the Pages Worker. Never redirect the separate ApplyMentor project.
3. Deploy the canonical build with Wrangler to the existing Direct Upload project `fangnster`. The Worker serves local assets and records eligible visits in the existing D1 binding. It makes no GitHub request on a visitor's path.
4. Check the production release manifest and every expected file against the local SHA-256 values. Retry propagation delays. A mismatch fails the run and blocks the GitHub Pages update and IndexNow notification. A failing check after upload does not roll back Cloudflare automatically.
5. Publish the redirect copy. Fetch both production manifests and compare them to the original build digest. Check the actual pages and assets on both hosts, removing only the exact redirect expected for each GitHub page. Persistent mismatches, missing pages and failed deployments fail the workflow, so normal GitHub failure notifications apply.
6. Submit changed URLs to IndexNow only after both hosts pass. IndexNow is optional. Lookup of the previous revisions gets three attempts. Verification and submission each get up to six attempts, with delays of 5, 10, 20, 40 and 80 seconds. Respect longer Retry-After delays up to two minutes, and stop on a longer delay or invalid submission. Failures produce a warning in the run summary. The proof and content-revisions.json have separate handling and are excluded from mandatory file probes. There is no background queue after retries are exhausted.

## Settings

The `cloudflare-production` environment allows the `main` branch only. Its encrypted secrets are `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` (Pages Write on the target account). Only the Wrangler step uses them. Keep the existing repository variables for site verification and analytics and the `INDEXNOW_KEY` secret. Never put a deployment credential into the public bundle. The separate analytics Worker has its own deployment and remains unchanged.

## Local checks

Run `npm ci`, `npm run build`, `npm run check`, and `node --test agent-stat/test.mjs`. Then run `node scripts/legacy.mjs` and use its printed directory with `LEGACY_DIR=.astro/legacy-… node --test edge/site.test.mjs scripts/check-live.test.mjs scripts/indexnow.test.mjs`. The production check expects the original artifact from that run. Independently rebuilt manifests have a different timestamp. Use HEAD or `?preview=1` for other live probes.
