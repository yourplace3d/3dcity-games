# 3DA city guides · pilot

Seven hand-written routes in English, German and Brazilian Portuguese. The links use the game's existing #latitude,longitude format. Dresden is an extra starting point outside the built-in city list. The game keeps its own language preference. The challenges are self-guided and unscored. No changes to src, storage, shared links, analytics requests or game language files.

## Review a build

Use Node 22 or later. Run from the repository root in an isolated checkout.

    npm ci
    VITE_PREVIEW=seo-pilot npm run build
    node seo/build.mjs
    node seo/check.mjs
    mkdir -p .cache/site
    ln -s ../../dist .cache/site/3da
    python -m http.server 3000 --bind 127.0.0.1 --directory .cache/site

Open /3da/de/dresden/. The link is relative to the preview game. The preview has noindex. Canonical and language alternates always name the intended release URLs. Use a fresh preview build before each generation. Keep the symlink private and stop the server before building a release. A regular npm run build alone produces the existing game.

For repeatable checks use Python 3, Playwright, Pillow and Chromium (set CHROME to its path if needed). In another terminal run python seo/browser.py --drive. This checks 320, 390 and 1280 px layouts, follows one translated link per city, requires a game world near the requested location and checks exactly one local start event. Analytics requests are intercepted. A working connection to game map providers is required. Review the screenshots under .cache. Use the same language-specific URLs on a real phone before release.

## Add a city

1. Inspect Search Console queries, game city counts and map quality. Avoid alternate spellings as separate URLs. Check the city's centre against src/places.ts and record one launch point in seo/locations.json. Use an explicit stable ASCII slug if the normalizer cannot represent a name. Keep existing public URLs stable when names change.
2. Run npm run dev -- --host 127.0.0.1 --port 5173 and python seo/capture.py dresden (omit the slug for all). The script uses the local game's recording camera, morning light and real map geometry, hides the interface and saves one WebP shared by three guides. Review the view, look for empty tiles, then drive the proposed route on current maps. Check attribution if providers change.
3. Edit seo/guides.json. Each translation contains local name, challenge heading, orientation, route and driving tip. Have a speaker verify terms and playability. Keep incomplete towns on a work branch. Reject city-name swaps, unsupported sights and routes that require an impassable crossing.
4. Repeat the checks above. The slug and static sitemap approach adapt PR #55. Do not merge both page generators. At 61 cities replace the all-city list with region hubs and a few relevant neighbours. Add languages only with native review, controls and localized game support.
5. For a local release rehearsal run npm run build followed by node seo/build.mjs --release and node seo/check.mjs. Only the existing manual release workflow includes these steps. No new scheduled jobs. It retains the FTP destination guard, uploads the nested indexes, then sitemap, then game index. Nothing deletes obsolete files. Never use a preview build for release.

## Measure and decide

The game already counts a city load and stages of first play. Dresden falls under a regional square. A same-origin guide referrer counts as direct in the original visit logic. In previews and instrumented staging only, the separate 3da:guide-start DOM event fires locally once after a matching referrer, coordinate link, nearby world and play state within two minutes. It carries language and city slug only. Missing referrers and slow loads undercount. The event proves a start, not a delivery or movement. It does not send anything.

The [optional reporting integration](reporting/README.md) runs only in a separate staging copy. It uses a private SQLite database supported by the host. It leaves the existing MySQL database and Supabase analytics untouched.

Use a 28-day Search Console export scoped to /3da/. Label relevant driving queries by city and language, splitting ambiguous ones out for manual review. Supply UTF-8 CSV with headers city,language,query,clicks,impressions,position to python seo/demand.py path/to/reviewed.csv. Keep real exports outside Git. The script prioritizes observed positions 4–20 by impressions. It estimates no market volume. Run separately for the preceding period. Avoid double counting overlapping exports. Query text is for editorial review only.

The optional weekly job retrieves Search Analytics data with read-only OAuth. Compare clicks, impressions, CTR, average position, starts per click on the play button and starts per guide view. Keep Search Console clicks separate from guide launches. Compare by city and locale, flag weak starts for map QA, and review high-impression, low-CTR queries for better titles. Compare candidate languages across multiple cities. Do not infer language solely from country or attribute any individual start to a query. Use monthly batches and require sustained demand, a playable map and a useful route before publishing. No browser rendering or paid model calls on shared hosting.

## Route acceptance

With the local preview at /3da/ on port 3000, run python seo/routes.py or pass individual slugs. The harness launches via the guide, waits for the start event, pauses the normal frame loop, and steps the game's own driving simulation at 30 Hz without rendering. Traffic, road routing, collisions, water and map changes remain active. Only the test browser receives custom destinations. Each point in routes.json is metres east and north of the launch coordinates. A third value of 1 steers directly towards that point with the game's pilot, used to keep the car on Albertbrücke where automatic routing can turn back. These checkpoints are not scored or added to the playable game.

The test requires the car to reach every point within 19 m. It fails on loss of the car, sinking, a large position jump, a stall or a timeout. Traffic and the starting car vary. Recheck a failed trace before attributing it to broken map coverage. The preview tests exercised simulated controls, not manual touch driving. Inspect .cache/*.trace before running python seo/sketch.py to refresh the simplified north-up diagrams from successful example runs. Distances include turns and maneuvers and vary by drive.

| Guide | Checkpoints | Example distance | What to check |
|---|---:|---:|---|
| Berlin | 7 | 2.0 km | Four crossings via the short return |
| Hamburg | 7 | 2.4 km | Clockwise loop around the smaller lake |
| Dresden | 11 | 2.5 km | Augustusbrücke out, Albertbrücke back. One repeat lost the car before a successful rerun |
| Munich | 7 | 1.6 km | North first, then east to the ring |
| London | 3 | 0.9 km | Whitehall to the west approach of Westminster Bridge |
| São Paulo | 10 | 1.6 km | Lower valley hairpin instead of an inaccessible turn onto the upper deck |
| Rio de Janeiro | 7 | 2.1 km | Inland return west of airport access |
