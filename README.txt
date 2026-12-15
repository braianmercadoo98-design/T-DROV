T DROV CORPORATION — V11 GLOBAL MARKET INTELLIGENCE
===================================================

WHAT'S NEW
- Global Scan searches Mercado Libre across Argentina, Brazil, Mexico, Chile, Colombia, Uruguay, Peru and Ecuador in one request.
- Partial results are retained when some markets cannot be reached; the API reports which markets failed.
- Results retain their source market, currency, seller, original listing and price.
- Currency-normalized USD estimates are used when the exchange-rate service is reachable. Original listed prices remain visible.
- Comparison workspace adds a transparent delivered-cost planning model. Enter your own shipping estimate in USD and combined import-tax/duty percentage.
- Existing V7/V8 visual identity, intro, motion, catalog, search and V10 product identity analysis are retained.

START
1. Install Node.js 20 or newer (Node 26 is fine).
2. Extract this ZIP into a new folder.
3. Optional: copy .env.example to .env and configure an authorized MELI_ACCESS_TOKEN if required by your Mercado Libre application/account. Keep tokens private and server-side.
4. Open CMD in this folder and run: npm start
5. Visit http://localhost:3000

HOW TO USE GLOBAL SCAN
- Type a product in the main search field.
- Turn on “Global scan” to query the eight supported markets in parallel.
- Select listings and compare them in the comparison workspace.
- Enter your own shipping and import assumptions to see an estimated delivered cost in USD.

IMPORTANT LIMITATIONS
- Global Scan uses Mercado Libre only. Amazon, eBay and other marketplaces are not connected in this version.
- Search results depend on provider availability, API access, rate limits and the terms applicable to your account. Some markets may return partial or no results.
- Exchange rates are indicative and can be unavailable or delayed. The original listing currency/price is retained.
- The delivered-cost model is a planning calculator only. It does not retrieve official destination-specific customs rates, classify goods, determine eligibility, calculate brokerage, payment fees or guarantee delivery cost. Enter assumptions supplied by a carrier/customs professional and verify current rules before purchase.
- Product matching remains heuristic, based on visible listing titles/specifications; it is not manufacturer verification.
- This site does not process purchases or payments. Always review the original listing and seller terms.

API ROUTES
GET /api/health
GET /api/search?q=notebook&site=MLA&limit=24
GET /api/global-search?q=notebook&limit=8
GET /api/rates

Node.js built-in modules only; no npm dependencies required.
