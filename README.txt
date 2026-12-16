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
- Open /api/health. Expected version: 3.1.0. Assistant engine: native-shopping-intelligence.
- Test product search, comparison and the assistant.
- Test sign-in, favorites, history, alerts and region/language preferences.

NOTES
- This is a visual and presentation update. It does not require a new paid AI API or new external service.
- Web research still uses the existing SerpApi key and its existing plan quota.
- Keep your existing Neon DATABASE_URL and SERPAPI_API_KEY configured in Render.
- Never share API keys, database URLs or passwords in screenshots or chat.
