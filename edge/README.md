# Publishing the personal site

Push to `main` in `fangnster/fangnster.github.io`. The **Publish personal website** workflow builds once on GitHub's runner. No workstation or local login is required. Use **Run workflow** on the current main branch to retry a release. To roll back, revert the offending change on main.

1. Build and test the bilingual site with Umami, Google, Bing and the existing IndexNow proof. Calculate revisions from each canonical page's title, description and main content.
2. Package the canonical site in `dist` and a separate copy under `.astro/legacy-*` with guarded redirects. Only the Cloudflare package contains the Pages Worker. Never redirect the separate ApplyMentor project.
3. Deploy the canonical build with Wrangler to the existing Direct Upload project `fangnster`. The Worker serves local assets and records eligible visits in the existing D1 binding. It makes no GitHub request on a visitor's path.
4. Check the production release manifest and every expected file against the local SHA-256 values. Retry propagation delays. A mismatch fails the run and blocks the GitHub Pages update and IndexNow notification. A failing check after upload does not roll back Cloudflare automatically.
5. Publish the redirect copy. Fetch both production manifests and compare them to the original build digest. Check the actual pages and assets on both hosts, removing only the exact redirect expected for each GitHub page. Persistent mismatches, missing pages and failed deployments fail the workflow, so normal GitHub failure notifications apply.
6. After both hosts pass, compare the current sitemap's revisions to the latest accepted revisions from this workflow on main. Submit each pending URL once per batch, including changes missed by earlier releases. Verification and submission each get up to six attempts, with delays of 5, 10, 20, 40 and 80 seconds. Respect longer Retry-After delays up to two minutes, and stop on a longer delay or invalid submission. IndexNow failure only warns. The proof and content-revisions.json are excluded from mandatory file probes.
7. Save only public URLs and hashes in the indexnow-accepted-v1 Actions artifact after HTTP 200 or 202, or refresh it when nothing changed. Acceptance does not guarantee indexing. A failed submission leaves the previous record in place. The next verified deployment retries outstanding changes even if no pages changed since the failed attempt. Missing, expired or unreadable history during deployment triggers a full submission of the current canonical pages. A lost acknowledgment or failed artifact upload can cause duplicates.

## Friday IndexNow check

At 18:37 Shanghai time on Fridays, indexnow.yml compares the two live release manifests and validates the public revision file against their shared digest. It uses the same accepted history and retries as the publish job. It sends no request to IndexNow when there are no outstanding pages, and refreshes the history to keep it from expiring during quiet periods. Inconsistent manifests or unavailable history defer the check without a bulk submission. Inspect the run summary and the accepted artifact to confirm the outcome. To retry manually, run **Friday IndexNow check** on main. This workflow cannot publish the site and needs no Cloudflare credentials.

## Settings

The `cloudflare-production` environment allows the `main` branch only. Its encrypted secrets are `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` (Pages Write on the target account). Only the Wrangler step uses them. Keep the existing repository variables for site verification and analytics and the `INDEXNOW_KEY` secret. Never put a deployment credential into the public bundle. The private report Worker is deployed separately as described in agent-stat/README.md.

## Local checks

Run `npm ci`, `npm run build`, `npm run check`, and `node --test agent-stat/test.mjs`. Then run `node scripts/legacy.mjs` and use its printed directory with `LEGACY_DIR=.astro/legacy-… node --test edge/site.test.mjs scripts/check-live.test.mjs scripts/indexnow.test.mjs`. The production check expects the original artifact from that run. Independently rebuilt manifests have a different timestamp. Use HEAD or `?preview=1` for other live probes.
