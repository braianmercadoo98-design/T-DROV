T DROV CORPORATION — V20.1 ASSISTANT RELIABILITY UPDATE
============================================================

V16 builds on V15 Global Price Intelligence. It keeps the V14 global Google Shopping search, multi-market selection, indicative FX conversion, comparison engine, typographic logo and cinematic intro.

NEW IN V15
----------
- Account registration and sign-in.
- Passwords hashed with Node.js scrypt; passwords are never stored in plain text.
- HttpOnly, Secure, SameSite=Lax session cookie; server-side session hashes and expiry.
- PostgreSQL persistence for users, sessions, favorites, search history and price targets.
- Favorites sync across sessions/devices after sign-in.
- Search history for signed-in users.
- Price targets can be saved against a product and viewed/deleted in the account dashboard.
- Account API reports database readiness through /api/health.

IMPORTANT: DATABASE REQUIRED FOR ACCOUNTS
-----------------------------------------
The Render web service's local filesystem is not a reliable permanent database. V16 therefore uses PostgreSQL for persistent account data. A PostgreSQL database must be created with a managed provider and its connection URL stored as DATABASE_URL in the Render service environment.

Deployment outline:
1. Create a PostgreSQL database with a managed PostgreSQL provider (for example, Neon or another PostgreSQL host).
2. Copy its PostgreSQL connection string. Keep it private; do not paste it into chat or commit it to GitHub.
3. In Render, open the T-DROV web service > Environment > Add Environment Variable.
4. Name: DATABASE_URL
5. Value: the private PostgreSQL connection string supplied by the database provider. Use the provider's pooled connection string if it offers one.
6. Save changes and redeploy. The server creates the required tables automatically on startup.
7. Check https://t-drov.onrender.com/api/health. Expected: version 2.0.0 and database "connected".
8. Open the website, create a test account, sign out, and sign in again. Save a favorite and confirm it remains after signing back in.

Do not change or delete SERPAPI_API_KEY. V15 does not require a new search API key. MELI_ACCESS_TOKEN remains optional.

SECURITY / OPERATIONS
---------------------
- Never expose DATABASE_URL, SERPAPI_API_KEY or session cookies.
- Use HTTPS in production (Render provides HTTPS).
- The account feature is unavailable until DATABASE_URL is configured; global product search remains independent.
- Back up the PostgreSQL database periodically using the provider's backup/export options.
- Use a unique, strong database password and rotate it if exposed.
- For a production launch, add email verification, password reset, stronger rate limiting, monitoring and a privacy policy before inviting public users.

PRICE ALERT SCOPE
-----------------
V15 saves user-defined price targets. It does not yet run scheduled retailer checks or send email/push notifications. The dashboard clearly identifies that automatic monitoring is a future feature. Do not market saved targets as active notifications yet.

RUNTIME
-------
Node.js 20+
Install: npm install
Start: npm start
Health: GET /api/health

Environment variables:
SERPAPI_API_KEY   Required for Google Shopping search
DATABASE_URL      Required for persistent accounts and dashboard data
MELI_ACCESS_TOKEN Optional Mercado Libre integration

All product prices, stock, shipping, duties and taxes must be verified with the retailer. Exchange rates are indicative reference values.


V16 ADDITIONS
-------------
- Personalized, rotating welcome message; signed-in users are greeted by first name.
- Automatic country/language defaults from browser locale and time zone (no precise geolocation permission requested).
- User-controlled country, language and display currency settings; local preferences persist in the browser and signed-in preferences sync to PostgreSQL.
- Added sign-out-all-devices control.
- Added server-side authentication attempt throttling, same-origin checks for state-changing account requests, and additional response security headers.
- Existing search, comparison, favorites, history, price targets and account data are retained.

LANGUAGE SCOPE
--------------
The V16 interface language selector supports Spanish, English and Portuguese. Product names and retailer-provided listing text remain in the language supplied by the source. Country detection is an estimate from browser language/time zone; users can override it.

SECURITY LIMITATIONS
-------------------
This version adds baseline protections but is not a formal security audit. Email verification, password recovery, MFA/passkeys, and email notifications require a verified email delivery provider and are not claimed as active features. Do not launch public paid accounts until privacy, terms, data retention and security review are completed.


V17 — GEO-AWARE ACCOUNT EXPERIENCE
- Corrected signed-in header state: the account trigger displays the signed-in user's first name and returns to the sign-in label after logout.
- Added server-side IP-country lookup through ipwho.is with a 12-hour in-memory cache and browser locale/time-zone fallback. Country detection is approximate and may be affected by VPNs, mobile carriers, corporate networks or proxy routing.
- Manual country and currency choices are preserved; automatic detection updates the country/currency only when the user has not explicitly chosen them. Existing V16 auto-detected values are re-evaluated once on upgrade.
- The geolocation provider receives the visitor IP address to estimate country. No GPS permission or precise device location is requested.
- API version: 2.1.0.


V18 — GLOBAL SHOPPING INTELLIGENCE
----------------------------------
- Keeps the V17 global Google Shopping search across up to four selected markets, optional Mercado Libre results for Argentina when its token is configured, exchange-rate estimates, product comparison, accounts, PostgreSQL favorites, history, price targets, preferences, geo detection and sign-out controls.
- The default global scan selects the detected market plus the United States and United Kingdom (three markets maximum). Users can change the selection; each selected market makes a separate Google Shopping request and consumes provider quota.
- Adds the T DROV Shopping Assistant below search results. It analyzes the current live listings only: comparable listed prices when reference FX rates are available, seller/market details supplied by the provider, available ratings, and buyer verification checks. It does not invent missing attributes, certify product equivalence, verify sellers, or calculate official import charges.
- The assistant is a deterministic, browser-side guidance feature; it does not call a generative AI model and requires no new API key or service. This keeps user search data within the existing T DROV flow and avoids an additional paid AI dependency.
- Assistant guidance refreshes after each successful search and asks the user to run a search before analyzing products. It does not change existing account or database schemas.

V18 VALIDATION NOTES
--------------------
- Node.js syntax checks and ZIP integrity should be run before deployment. Live Google Shopping, Neon and external FX behavior must be checked after deployment using /api/health and a real search.
- The assistant compares listed offers, not guaranteed final checkout costs. Shipping, taxes, payment fees, stock and product authenticity remain subject to retailer confirmation.
- Global searches use up to three markets by default and up to four by manual selection. More markets increase SerpApi usage.


V19 — PREMIUM INTERFACE + FLOATING SHOPPING ASSISTANT (2.3.0)
- Replaces the embedded assistant section with a floating animated assistant orb and expandable chat panel.
- Chat can initiate a global product search from a natural-language product request.
- Compares only live offers returned by the existing search API; it does not invent prices, shipping, taxes, ratings or seller facts.
- Includes quick prompts, conversation reset, unread indicator, keyboard Escape close, responsive mobile layout and reduced-motion support.
- Refines the visual system with glass navigation, silver gradients, restrained glow, product-card depth, hover feedback and section motion.
- Preserves the existing Node server, Neon/PostgreSQL account features, SerpApi integration, favorites, history, price alerts, region/language preferences and comparison logic.
- No new dependencies or environment variables. Keep DATABASE_URL and SERPAPI_API_KEY configured in Render. Do not upload .env.


V20 — HYBRID AI SHOPPING INTELLIGENCE (2.4.0)
============================================
- Keeps V19 global shopping search, accounts, favorites, history, alerts, regional settings and floating assistant.
- Adds a secure server-side OpenAI Responses API integration. The API key is never sent to the browser.
- Uses real product listings as bounded context; the assistant is instructed not to invent price, shipping, availability or seller facts.
- If OPENAI_API_KEY is absent or the AI provider is unavailable, the existing deterministic product-analysis assistant remains available.
- Adds an account-synced shopping preference profile. A signed-in user can tell the assistant “recordá que…”, “prefiero…” or “mi presupuesto…”. These notes are stored with that account and can be changed by adding updated preferences or cleared by asking it to forget the saved shopping preferences.
- Assistant requests are size-limited, rate-limited, time-limited and sent with store=false.

OPTIONAL AI CONFIGURATION
-------------------------
To enable conversational AI, configure OPENAI_API_KEY in Render > T-DROV > Environment. Optionally set OPENAI_MODEL to a model enabled for your API project. Never put the key in index.html, script.js, GitHub or a public .env file. The key is optional: without it, the local product analysis remains active. API usage may incur charges; an adult account owner should review provider terms, billing and spending limits before enabling it.

New database table assistant_profiles is created automatically with CREATE TABLE IF NOT EXISTS. Existing user data is not deleted or reset.


V20.1 — ASSISTANT RELIABILITY UPDATE (2.4.1)
===========================================
- Preserves the V20 design, global search, accounts, favorites, search history, price targets, regional preferences and OpenAI Responses API integration.
- Improves product grounding: sends up to 20 live listings with source, model/title, description, market, currency, seller, rating, shipping and original product link where available. The assistant receives indicative USD-equivalent prices when the site's reference FX data is available; it must label those conversions as estimates and must not compare unlike currencies when no conversion is supplied. It also must not claim product equivalence without evidence.
- Passes the signed-in account's saved country, language and currency preferences into the assistant instructions. Guest locale preferences are passed from the browser.
- Adds persistent assistant conversation history for signed-in accounts in a new PostgreSQL table, and local browser history for guests. Each account conversation keeps the most recent 30 messages; the Clear control deletes that conversation history.
- Fixes preference-save confirmation: the assistant only confirms a save/delete after the server accepts it. Guests are told that account sign-in is needed for cross-session saved shopping preferences.
- Makes API failures visible and uses a clearly labeled local product-analysis fallback when live listings exist. Removes silent AI request failures.
- Adds a typing indicator and clearer loading/error states while retaining the existing floating chat interface.
- Existing database records are preserved. The server creates the new assistant_messages table and index automatically on startup. No new package dependencies or environment variables are required.

MODEL NOTE
----------
The existing default model ID gpt-6.3-astra is a valid model for the OpenAI Responses API according to the current official API documentation. Keep OPENAI_MODEL unset unless you intentionally want to select another model enabled for the API project.

DEPLOYMENT
----------
Keep DATABASE_URL, SERPAPI_API_KEY and OPENAI_API_KEY configured in Render. Keep MELI_ACCESS_TOKEN optional. Do not upload .env or share secret values. The new assistant conversation table is created automatically; no manual SQL or database reset is needed.

VALIDATION SCOPE
----------------
Run Node.js syntax checks and ZIP integrity checks before deployment. Live OpenAI, Neon and Google Shopping behavior must still be verified on the deployed Render service with a signed-in test account and real product search.
