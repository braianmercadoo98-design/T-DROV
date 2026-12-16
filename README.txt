T DROV CORPORATION — V13 SMART GLOBAL COMPARISON
================================================

WHAT THIS VERSION ADDS
- The main search uses Google Shopping through SerpApi by default.
- Product results are normalized for the existing T DROV product cards and 3-item comparison workspace.
- Results can include product title, retailer, listed price, market, image, rating/reviews and source link when Google provides them.
- The market selector cycles United States, Argentina, United Kingdom, Germany, Spain, Brazil, Mexico and Japan. Each query uses the selected Google Shopping market.
- Mercado Libre remains available as a regional search mode. If MELI_ACCESS_TOKEN is configured, Argentina listings are also appended as a complementary source during Google Shopping searches. It is not required for Google Shopping.
- The cinematic intro and global Google Shopping search are retained, with a more compact interface and a typographic T brand mark.

REQUIRED SETUP FOR LIVE INTERNATIONAL SEARCH
1. Create a SerpApi account yourself and obtain an API key from its dashboard. Do not send the key in chat.
2. In Render, open the T-DROV service -> Environment. Add SERPAPI_API_KEY with the key as its value. Save changes and let Render deploy.
3. Keep the key private. Do not put it in index.html, script.js, GitHub, screenshots or public messages.
4. Open https://YOUR-SITE/api/health. The google-shopping provider should show status configured and keyConfigured true.
5. Search a common product. If the key is absent, /api/global-search returns a clear setup error rather than fake products.

LOCAL START
- Node.js 20+
- Extract ZIP, open terminal in T_DROV_CORPORATION_V13, run npm start, open http://localhost:3000
- For local live searches, set SERPAPI_API_KEY in the environment or copy .env.example to .env and fill the key locally. Never commit .env.

API ROUTES
GET /api/health
GET /api/global-search?q=iphone%2016&gl=us
GET /api/search?q=notebook&site=MLA&limit=24
GET /api/rates

IMPORTANT LIMITATIONS
- This is a Google Shopping integration via SerpApi, not an official Google API. It retrieves the Google Shopping results available for the selected market; it does not index every store or every product worldwide.
- One global-search request uses one SerpApi Google Shopping search. Changing the market and searching again makes another provider request. Usage is subject to SerpApi plan limits, current pricing, rate limits and terms. Check your SerpApi dashboard before scaling.
- Google Shopping does not guarantee all product attributes. Some offers may not expose exact retailer URL, image, condition, shipping, stock or currency metadata. When no retailer URL is supplied, the result links to its Google Shopping product page.
- Currency is inferred from the selected Google market. Prices may be incomplete or localized. Verify the final price, currency, stock, shipping, taxes and seller conditions at the retailer.
- Product identity checks are heuristic signals, not manufacturer verification. Missing data lowers confidence; verify exact model, capacity, generation, region and condition manually.
- Mercado Libre is optional and still depends on its own API authorization. Amazon and eBay are not directly integrated in this release.
- This site does not process purchases or payments.

SECURITY
- SERPAPI_API_KEY and MELI_ACCESS_TOKEN are server-side environment variables. Never expose them in browser code or public repositories.
- Do not upload a real .env file to GitHub.



V13 SMART COMPARISON
- Improved identity checks for model codes, memory, storage, generation, screen, battery, color and condition.
- Conservative verdicts: T DROV avoids calling offers identical when key data is missing or conflicts.
- Google Shopping result metadata now preserves shipping, installment and previous-price details when supplied.
- Brand mark uses a clean typographic T lockup; the previous image logo is no longer referenced in the interface.
- Existing SERPAPI_API_KEY setting is unchanged.
