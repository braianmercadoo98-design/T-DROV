T DROV CORPORATION — V21.1 AURORA GLASS REMASTER

This update is a visual remaster of V21.0. It keeps the native shopping assistant, global Google Shopping search, accounts, favorites, search history, price alerts, regional preferences, comparison tools and existing database structure.

WHAT CHANGED
- Fixed the hero heading decoration that could appear as an unwanted white bar. The small eyebrow rule is removed and decorative layers cannot cover the headline.
- Full visual redesign using deep petrol blue, graphite, luminous cyan, blue and violet accents.
- New glass surfaces, layered lighting, refined borders, depth, shadows and hover states.
- Remastered intro, navigation, hero, search surface, product cards, comparison workspace, categories, editorial sections, account and product dialogs, locale panel, assistant and footer.
- Typography-built T DROV logo retained. No logo image added.
- Responsive layouts and reduced-motion support retained.

DEPLOY
1. Extract this ZIP.
2. Open the T-DROV GitHub repository on branch main.
3. Choose Add file > Upload files.
4. Upload the seven project files directly into the repository root, replacing the existing versions.
5. Do not upload a local .env file. Do not delete or change DATABASE_URL or SERPAPI_API_KEY in Render.
6. Commit the changes and wait for the Render deployment to finish.
7. Open https://t-drov.onrender.com and force-refresh with Ctrl+F5.

VERIFY
- Open /api/health. Expected version: 3.3.0. Assistant engine: native-shopping-intelligence.
- Test product search, comparison and the assistant.
- Test sign-in, favorites, history, alerts and region/language preferences.

NOTES
- This is a visual and presentation update. It does not require a new paid AI API or new external service.
- Web research still uses the existing SerpApi key and its existing plan quota.
- Keep your existing Neon DATABASE_URL and SERPAPI_API_KEY configured in Render.
- Never share API keys, database URLs or passwords in screenshots or chat.


T DROV V23.0 — INTEGRATED COMPARISON & PRICE WATCH
Version: 3.3.0

NEW IN THIS RELEASE
- Advanced live-result filters: market, source and minimum published rating.
- Expanded sorting: most relevant, lowest price, highest price, best rated and A–Z.
- Result filters operate on the offers already returned; they do not trigger extra provider searches.
- Improved market scan control panel with responsive layout.
- Integrated floating comparison dock stays visible with product results; no forced page jump. Quick verdict first, full technical comparison on demand.
- Comparison workbench retains currency conversion, estimated landed-cost inputs, model/specification signals, seller and shipping data, and explicit missing-data warnings.
- Global search now caches identical query/market combinations for 3 minutes to reduce repeated provider calls.
- Global search has a per-IP temporary request limit to protect provider quota from accidental bursts.
- Static responses add clickjacking, MIME-sniffing, referrer and permissions headers; HTML revalidates while assets use short caching.
- Health endpoint reports version 3.3.0 and built-in assistant capabilities.
- SEO metadata refined for indexability and social previews.

IMPORTANT LIMITATIONS
- Google Shopping searches still use the existing SERPAPI_API_KEY and its current quota/plan. Selecting more markets increases search usage.
- Ratings, seller details, shipping, inventory and delivery dates are shown only when supplied by the provider. Missing data is not guessed.
- Currency rates are indicative reference rates, not bank/card/customs quotes.
- Price alerts are stored in the account; automatic monitoring/notifications are not yet active.
- Amazon and eBay are not integrated in this release.

DEPLOYMENT
Upload the seven project files to the GitHub repository root and commit to main. Render should deploy automatically. Keep DATABASE_URL and SERPAPI_API_KEY configured in Render. Do not upload .env or overwrite private secrets.
After deployment, check /api/health and confirm version 3.3.0. Test one query across two markets, then filter by market/source/rating, test each sorting mode, compare two or three offers, and verify account login/favorites/history.


V23.0 — Integrated Comparison & Price Watch
- The comparison workspace is a compact floating dock attached to the live results experience; selecting offers no longer scrolls the page to a separate comparison section.
- Quick comparison cards show selected listings and a cautious first-pair identity assessment; the full specification matrix is collapsed until requested.
- Remove offers directly from the comparison dock; up to three offers remain supported.
- Search requests use a client-side timeout and keep the server's three-minute search cache. Global Google Shopping market requests and the optional Mercado Libre request execute concurrently.
- Saved price targets are checked when a signed-in user performs another search and the exact same listing ID and currency reappear. This is not continuous background monitoring and does not send email/push notifications.
- No new external services, paid AI APIs, database migrations, or environment variables are required.
