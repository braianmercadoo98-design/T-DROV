T DROV CORPORATION — V14 GLOBAL PRICE INTELLIGENCE
==================================================

WHAT THIS VERSION ADDS
- Multi-market Google Shopping search: select up to four markets for one query. Each selected market is one SerpApi request; partial results are kept if a market fails.
- Market coverage expanded to 18 supported Google Shopping locales: US, Argentina, UK, Germany, France, Spain, Italy, Brazil, Mexico, Canada, Australia, Japan, India, Netherlands, Sweden, Switzerland, Poland, South Korea and Singapore.
- Country-aware language and currency normalization for each selected Google Shopping market.
- Currency conversion uses Frankfurter reference rates, cached server-side for 30 minutes. The response includes the reference date and per-currency dates. Rates are indicative, not card/bank settlement quotes.
- Comparison workspace can display reference values in a selected currency.
- Offer details preserve shipping amount and source-reported total when Google supplies them; missing costs remain explicitly unconfirmed.
- Existing product identity checks, seller/source links, condition and key specification signals remain in place.
- Original cinematic intro and typographic T DROV mark retained. No logo image asset is required.

REQUIRED SETUP
1. Keep the existing SERPAPI_API_KEY in Render exactly as configured. Do not paste it into the frontend or GitHub.
2. No new API key or paid provider is required for currency reference rates; Frankfurter is queried server-side.
3. Commit the contents of this release to the existing T-DROV GitHub repository and let Render deploy from main.
4. Check /api/health for version 1.8.0 and google-shopping status configured.
5. Test one-market search first. Then open “Compare multiple countries”, select two or more countries (maximum four), and search again.

LOCAL START
- Node.js 20+
- Extract ZIP, open terminal in this folder, run npm start, open http://localhost:3000
- For local Google Shopping searches, set SERPAPI_API_KEY in your environment or copy .env.example to .env and fill the key locally. Never commit .env.

API ROUTES
GET /api/health
GET /api/global-search?q=iphone%2016&markets=us,de,ar
GET /api/global-search?q=iphone%2016&gl=us  (legacy single-market format remains supported)
GET /api/search?q=notebook&site=MLA&limit=24
GET /api/rates

SEARCH QUOTA AND COVERAGE
- One selected market = one Google Shopping request. Four selected markets = up to four requests for one search. Failed markets are reported and successful markets remain visible.
- The interface limits each scan to four markets to control provider usage. Choose only the countries that matter for the query.
- Google Shopping coverage varies by country, query, retailer and product. This is not a complete index of every global store or item. The user should review the SerpApi dashboard and plan limits before increasing usage.
- This integration uses SerpApi's Google Shopping engine. It is not an official Google API. See https://serpapi.com/google-shopping-api.

PRICING AND LANDED-COST SAFETY
- Original retailer price and currency remain visible. Converted values use reference FX rates and are not guaranteed bank, card, cash or checkout rates.
- Frankfurter reference rates are published by central banks and other official sources; they may have different observation dates by currency. The API date and source are displayed. See https://frankfurter.dev/.
- Shipping, taxes, customs, payment fees and delivery eligibility are not guessed. User-entered shipping and duty assumptions are estimates only, not official customs calculations.
- A source-reported total is shown only when supplied by Google Shopping. It is not necessarily the final delivered price in the buyer's country.
- Product identity analysis is heuristic, not manufacturer verification. Check exact model, variant, generation, capacity, condition and seller details.

PROVIDERS / LIMITATIONS
- Mercado Libre remains optional and depends on its own API authorization. If configured, Argentina listings may be appended when Argentina is included in a multi-market scan.
- Amazon and eBay are not integrated in this release.
- This site does not process purchases or payments.

SECURITY
- SERPAPI_API_KEY and MELI_ACCESS_TOKEN stay server-side as environment variables.
- Never expose credentials in browser code, GitHub, screenshots or public messages.
- Do not upload a real .env file to GitHub.

V14 ENGINEERING NOTES
- Concurrent market requests use Promise.allSettled so one provider failure does not discard other markets.
- Search results are deduplicated without merging offers across different currencies.
- Currency rates are cached server-side to reduce external calls and latency.
- Existing V13.1 typographic brand and comparison logic are preserved.
