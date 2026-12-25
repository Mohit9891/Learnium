# About, privacy and terms pages

- Routes: `/about`, `/privacy`, `/terms`.
- Copy: `frontend/src/content/trustPages.js`.
- Confirmed public contact: Mukul, `mukul07082005@gmail.com`.
- Proposed effective date: 19 December 2026. Update `siteInfo.js` and the `<time>` datetime in `TrustPage.jsx` if publication is later.
- Full operator name and City/State have not been supplied. The text uses the approved name Mukul and general Indian-law jurisdiction instead of inventing a location or displaying placeholders.

The supplied draft was aligned with current functionality: public browsing and homepage demo, signed-in chapter solving, HttpOnly session cookie, browser-local study plans, rule-based suggestions and available account deletion. Fixed question counts, external AI processing, automatic three-year account cleanup and fixed provider log-retention promises were not asserted without confirmation. The signup notice is not a verified parental-consent system.

`npm run build` generates three static HTML documents from the same React views used by SPA navigation. They contain full text, titles, descriptions and canonicals. Direct visits use ordinary links and CSS without the app runtime or an authentication request. Explicit Vercel rewrites map the clean paths to the generated files. Footer links appear globally and the sitemap includes all three pages.

The shared loading indicator covers route loading, session checks, sign-in/registration and study-data loading. It uses a status announcement, supports reduced motion, and shows a delayed explanation for slow server responses. Existing catalogue/quiz skeleton loaders are retained.

Checks: build, lint, `node scripts/check-csp.cjs` from the repository root, direct HTML inspection, SPA navigation from signup to terms, and narrow-width privacy-table overflow. The remaining chapter SEO/prerender plan is a separate rollout; this change prerenders only these three pages.
