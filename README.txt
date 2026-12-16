T DROV CORPORATION — V21.0
Native Shopping Intelligence + Full Visual Remaster
===================================================

WHAT CHANGED
------------
- The OpenAI API integration has been removed. The application does not call OpenAI or require OPENAI_API_KEY / OPENAI_MODEL.
- The assistant now runs a native rule-based shopping-intelligence engine in the Node.js server. It handles greetings, capabilities, product ranking, comparable-price checks, ratings, ordinal references (first/second/etc.), purchase checklists and conversation follow-ups.
- Product analysis uses only live listings supplied by T DROV. It does not invent prices, ratings, seller trust, warranties, shipping or taxes.
- Explicit web-research questions can use Google organic results through the existing SerpApi account. Source titles, snippets and original URLs are shown in the chat. Identical queries are cached for 15 minutes.
- Web research shares the existing SerpApi quota with Google Shopping. It is not an unlimited free search service and may use quota from the existing SerpApi plan. No new provider or AI subscription is added.
- Existing account authentication, Neon/PostgreSQL data, favorites, search history, price alerts, language, region, currency, assistant preferences and conversation history are preserved. No tables are dropped.
- The full page has a visual remaster: cinematic intro, typographic-only logo (no logo image), glassmorphism, silver/blue lighting, refined hero, responsive search surface, glass product cards, categories, account dialogs and assistant panel.
- No new npm dependencies.

RENDER ENVIRONMENT
------------------
Keep these existing variables: 
- DATABASE_URL (Neon PostgreSQL)
- SERPAPI_API_KEY (Google Shopping and optional web research)
- MELI_ACCESS_TOKEN (optional Mercado Libre integration)

OPENAI_API_KEY and OPENAI_MODEL are no longer read by V21. You may leave any old values in Render; V21 will not use them or send requests to OpenAI. Removing them is optional and not needed for deployment.

DEPLOYMENT
----------
1. Download and extract the V21 ZIP.
2. Upload the seven project files to the root of the existing GitHub repository, replacing the previous versions.
3. Do not upload .env. Do not delete or overwrite DATABASE_URL or SERPAPI_API_KEY in Render.
4. Commit the GitHub changes and wait for Render to deploy.
5. Open the website and force-refresh (Ctrl+F5).

TESTS AFTER DEPLOYMENT
----------------------
- Open /api/health. Expected: version 3.0.0 and assistant.engine native-shopping-intelligence.
- Chat: “Hola T DROV, ¿qué podés hacer?”
- Run a product search, then ask: “¿Cuál es la más barata?”
- Ask: “¿Cuál me recomendás?” and “¿Qué debería revisar antes de comprar?”
- Web research: “Investigá qué diferencias hay entre OLED y Mini LED”. This uses the existing SerpApi search quota.
- Verify account login, favorites, history, alerts and saved preferences.

VALIDATION SCOPE
----------------
Node.js syntax checks, local assistant endpoint smoke tests and ZIP integrity are checked before release. A local smoke test does not prove the live Render deployment, Neon connection or external SerpApi provider. Those require the post-deployment tests above.
