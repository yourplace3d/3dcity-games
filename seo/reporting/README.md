# Optional 3DA measurement pilot

Status: local staging only. Neither the ordinary game build nor the city release step includes the collector. No live OAuth grant, cron job, account setting or SQL change is required to run tests.

## Reproduce locally

From the repository root, build a fresh city preview as described in ../README.md. Use a new destination for each test. PHP CLI needs PDO SQLite, with cURL also needed for Google access. Python needs Playwright and a local Chromium executable.

    node seo/reporting/stage.mjs .cache/metrics-example
    php seo/reporting/search-test.php
    python seo/reporting/test.py .cache/metrics-example

The stage command copies dist to a separate directory, creates a private page allowlist and adds the browser client and PHP endpoint only to that copy. The test binds PHP to loopback port 3086, uses a disposable database, sends fixture rows, drives a Berlin launch, blocks the London game bundle and stops the server. It suppresses Supabase traffic. The map still requires internet access. Set PHP or CHROME to override binary paths. The OAuth test injects a fake transport and contacts no service.

## Measurement contract

* A visible guide records a view. A normal same-tab play click records a launch. A return from back-forward cache counts a new view. An abandoned or failed navigation can produce a launch without a start.
* A start requires a matching guide referrer, coordinate link, nearby world, play screen, same-tab handoff under two minutes old and a fresh navigation. The one-time handoff uses sessionStorage for the guide key, source category and time. The client clears it on game entry. The three counters refer to events, not unique visitors. The game language still follows the player's own preference.
* Google means a recognized Google referring hostname. Missing referrers are unknown. Other hosts, including internal referrals, are other. This cannot separate paid from organic Google traffic. Search Console remains the source for organic search clicks. Do not divide all starts by Search Console clicks or associate queries with individual players.
* The client honors DNT and GPC. Requests omit credentials and referrers. The database holds counts by Search Console day (Pacific time), guide, source and event, with a minute bucket and burst count. No names, player IDs, exact coordinates, saves or IP addresses are stored by the collector. Host access logs have their own retention. Review disclosures, consent requirements, logs and retention before enabling. Storage restrictions, privacy tools, other tabs and network errors can cause undercounting. Requests are best effort and never retried during play.
* PHP checks the exact origin, method, content type, size and fixed values. It caps increments at 120 per minute per counter. This limits bursts but cannot authenticate a public browser event. Treat anomalous results as signals to investigate.

## Preparation for an approved rollout

1. Confirm ownership in Search Console and use the exact verified URL-prefix property or sc-domain:mindmacher.com. Confirm that Search Console API access is enabled in the owner's Google project. Use OAuth with only https://www.googleapis.com/auth/webmasters.readonly and offline access. Use an owner-controlled OAuth client. Keep all tokens outside the repository, web root, command arguments and logs.
2. Keep the private directory outside public_html with restricted permissions. It holds pages.json, report.php, search.php, weekly.sh and the SQLite database. Only reporting/client.js and reporting/count.php belong under the staged game's reporting directory. PHP and cron need THREEDA_PRIVATE pointing to that private directory. Verify web and CLI have access to the same SQLite file and that Hostinger permits the private path. Set GSC_CLIENT_ID, GSC_CLIENT_SECRET, GSC_REFRESH_TOKEN and GSC_PROPERTY only for the reporting CLI. The web endpoint needs none of those credentials.
3. After approval, initialize via php report.php init. A separate private file named enabled gates writes. Removing it immediately stops collection. Remove the instrumented client from the next build to stop requests entirely. The existing FTP job does not delete old files. Never upload the private directory. Keep staging disjoint from the live deployment process.
4. For a first read, php report.php sync YYYY-MM-DD 7 retrieves seven final days ending on that Pacific date. The default end is four days ago. The sync accepts only lowercase /3da/ URLs, imports canonical guides, replaces returned days transactionally and retains days absent from the response. Empty responses and results reaching 25,000 rows stop the import. Narrow the date range if needed. The API can omit low-volume data. A blank search metric means no matching row. Check gsc_days for coverage before comparing periods.
5. The optional weekly Hostinger cron command is sh /absolute/private/path/weekly.sh with environment configured privately. It refreshes 56 days and writes two 28-day summaries via temporary files. Use PHP_BIN for an absolute PHP CLI path. Test the PHP version, permissions, time zone and a read-only sync before scheduling. Use a slot away from existing work. No GitHub Actions schedule is needed.
6. php report.php queries YYYY-MM-DD 28 writes a separate query CSV to standard output for seo/demand.py. Redirect it to a restricted private file. The report lists visible query rows for published guides and infers language from the landing URL. Review query language and intent manually. Google omits anonymized queries. Use a separate property-wide export to discover cities without guides. Do not commit any real exports.
