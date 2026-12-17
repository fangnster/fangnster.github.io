## Site verification

Use local builds and previews for browser tests. For production checks, prefer
HTTP requests that do not run JavaScript. If a browser is needed on the live
site, open /analytics-preferences/ first in the same browser profile and
confirm the exclusion is active before opening any tracked page. Leave the
owner's existing exclusions in place. Use the local test fixtures for agent
requests and mark any necessary live probes as tests per the worker rules.
