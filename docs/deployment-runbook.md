# Deployment runbook

Deployment and production content imports are currently paused. These steps are for an owner-approved rollout.

## Local checks

Use Node 22.12+ (or Node 24) and install dependencies with `npm ci` in both `backend` and `frontend`.
From `frontend`, run `npm run build`, `npm run lint`, `npm run test:seo`, `npx playwright install chromium`, `npm run test:ui`, and `npm run test:smoke`.
From the repository root, run `node scripts/check-csp.cjs` and `node --test backend/tests/*.test.js`.
The build reads the public catalogue API; missing approved chapters or inconsistent counts fail the build. `SEO_API_BASE` can point at an intended staging API.

UI checks intercept APIs with isolated sample responses. `npm run screenshots` recaptures actual React screens using those samples; captions must retain that disclosure. HTTP smoke fixtures validate generated pages and routing, not hosted Vercel middleware or real authentication.

## Rollout order

1. Confirm the intended branch/commit, owner keyword map, environment configuration, and Atlas backup.
2. Deploy Express to Render first and check its public catalogue summary and unauthenticated auth responses. Preserve the existing environment secrets; never copy them into source or logs. See `security-operations.md` for configuration.
3. Build and deploy the frontend to Vercel. Keep the same-origin `/api` proxy to Render. The frontend source requires the repository's `shared` directory, including `jee-structure.json`; do not upload only the frontend folder.
4. Confirm the canonical domain is `https://www.learnium.in`. Run `npm run smoke:production` from `frontend` (or append `-- https://your-preview-host` for a preview).
5. Complete the manual account checks below before promoting the release. Keep CSP report-only until real Google login and application traffic have been validated.

Code deployment does not import questions. Do not run `seed` or `seed:content` as a deployment step: existing seed routines may replace content.

## JEE structure

The website provides `/exams/jee` with Physics, Chemistry, and Mathematics even before database setup. These empty pages are noindex and omitted from the sitemap. They contain no chapters or questions.

Optional database setup, from `backend`:

```sh
npm run setup:jee
# Only after confirming the target MONGO_URI and approval:
npm run setup:jee -- --apply
```

The first command previews without connecting to MongoDB. Apply additively upserts the exam and three subjects, preserving existing records. Keep `shared/jee-structure.json` available beside `backend`. Adding question content and approving indexing are separate future tasks.

## Manual test-account checks

- Browse public chapters while signed out. Open a chapter practice link and confirm login is required.
- Complete Google Sign-In with an owner-controlled test account on the deployed domain.
- In browser developer tools, verify the session cookie has HttpOnly, Secure in production, SameSite=Lax, `/api` path, and an eight-hour lifetime. Do not record or share its value.
- Reload and confirm the session persists; submit a practice answer and verify progress and mistake-review persistence after another reload.
- Sign out and confirm `/api/auth/me` returns 401 and protected practice requires login again.
- Check mobile navigation, Google login, and browser CSP reports. Admin access additionally requires the linked Google identity, database admin role, and current `ADMIN_EMAILS` membership.

The automated production smoke script performs read-only HTTP checks. It does not verify Google authentication, cookie issuance, or authenticated answer persistence.

## Recovery

If release checks fail, restore the previous Vercel deployment and compatible Render release. Diagnose using redacted logs. Restore database content only through the separately approved backup procedure; frontend rollback does not undo database writes.
