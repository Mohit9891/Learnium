# Learnium: frontend update (branch `ux-landing-quiz-seo`)

All changes are in `frontend/`. The backend is untouched. The changes sit on top of
`main` at commit `2485a86` ("category edit feature + logo added") and are **not committed**.

## What's in this folder

| File | What it is |
|---|---|
| `learnium-changes.patch` | Every change against `main`, including new files. This is the recommended way to apply the update. |
| `learnium-updated.zip` | The whole repo with the changes applied, without `node_modules`, `dist`, `.git` and `.env` files. |
| `CHANGES.md` | This file. |

## How to apply

```bash
git checkout main
git pull                      # should be at 2485a86 or later
git checkout -b ux-landing-quiz-seo
git apply learnium-changes.patch
cd frontend
npm install
npm run build
```

`git apply --check` was run against a clean copy of `main` at `2485a86`, and the patch applies cleanly.

## Summary of changes

### Landing page
- The top bar has **Sign in** and **Create account** (shortened to "Sign up" on small phones). The hero has an **Enter Learnium** button that works for guests, with no sign-up needed to start practising.
- A **fun demo quiz card** ("Try a demo question") sits in the hero: Class 8–12 and CUET tabs, 2 light-hearted questions each, instant right/wrong feedback with a short explanation, a running score, and Play again (`components/LandingDemo.jsx`).
- **Responsive fixes:**
  - The top bar no longer overflows on 320–360px phones.
  - Headings scale per breakpoint.
  - Hero buttons stack full-width on phones.
  - The demo card sits under the text below `lg`.
  - Feature cards go 1 / 2 / 3 columns, and section padding is smaller on phones.
  - Tap targets are at least 40px.
  - The dead "Students" nav link was removed, because there was no `#testimonials` section.
- Checked at 320, 360, 390, 430, 768, 1024, 1280 and 1440px, plus 844×390 landscape. There is no horizontal scroll at any of these widths.

### Practice flow (exams → subjects → chapters)
- The logo image was removed from the exam and subject cards and from the back link.
- On the exams page, "← Home" now goes to `/dashboard` instead of the landing page.
- On the chapter list, "← Back" now returns to that exam's subject list (history back) instead of `/exams`.

### Quiz (`pages/Solve.jsx`) and mock test runner (`pages/MockRunner.jsx`)
- **Right-side question navigator** on laptops (`lg+`): a numbered grid in green (correct), red (wrong), grey (skipped) and light grey (not answered), with a ring on the current question, a legend with counts, and the score.
- **Mobile/tablet pop-up navigator:** a grid button in the quiz header ("4/20") opens the same grid as a bottom sheet. Tapping a number jumps to that question. The sheet closes on backdrop tap, the X or Esc, locks body scroll, and blocks the pause shortcuts while open. In mock tests it replaces the old inline palette row and has Submit in its footer. Code: `components/QuestionNavPanel.jsx`, which exports `QuestionNavPanel`, `QuestionNavButton` and `QuestionNavSheet`.
- **Skip** button. Skipped questions show grey, and the score screen has **Review skipped**.
- **Pause menu** (`components/PauseMenu.jsx`) with Resume and Quit. It opens from the Pause button or the P/Esc keys, and Esc resumes. The clock stops while paused, and the question is hidden behind a blur.
- **Bouncing-ball timer** (`components/BouncingBallTimer.jsx`). The ball is hidden on phones (below `sm`), and only the mm:ss readout shows there.
- **Quiz-only dark mode:**
  - A sun/moon toggle sits in the quiz header and in the pause menu (`components/ThemeToggle.jsx`, `hooks/useTheme.js`).
  - The colours are the landing page's dark tokens on a **plain solid** background, with no dot texture.
  - The choice is saved in `localStorage` (`learnium_theme`), and an inline script in `index.html` applies it before first paint, so there's no flash.
  - How it works: Tailwind v4 `@custom-variant dark` only matches inside elements with the `data-theme-scope` attribute, which only the quiz screens have. **Every other page always stays light.**
- The stale "Could not submit" error is cleared when moving to another question, and an empty gap above the Skip/Submit buttons was removed.

### App shell (dashboard and sidebar pages, `components/AppShell.jsx`, `App.jsx`)
- Guests now see the full shell (sidebar on laptops, bottom tabs on phones) on `/dashboard`, `/mocks`, `/mistakes`, `/revision`, `/suggestions`, `/plan`, `/analysis`, `/pyq`, `/profile` and `/settings`. Before, these redirected to `/login`.
- In place of the page content, guests see one small line: "Sign in to see your dashboard… / create an account / Practice without an account". Sign in returns to the page the user came from.
- `ProtectedRoute` is now only used for `/mocks/run` and `/mocks/result`.
- **Mobile "More" tab** in the bottom bar opens an "All features" sheet with every sidebar destination. It also has Admin for admins, Log out when signed in, and Sign in / Create account for guests. More is highlighted on pages only reachable through it. PYQ Explorer is now 2 taps away on phones.

### API client (`api/axios.js`)
- The timeout was raised from 15s to 60s, and GET requests that get no response are retried up to 2 times with backoff. Render's free tier sleeps and takes about 30–60s to wake, which caused "Could not load exams".

### SEO
- `index.html` has a full meta description, keywords, canonical, Open Graph and Twitter tags, and JSON-LD.
- `public/robots.txt` and `public/sitemap.xml` are new.
- `hooks/usePageMeta.js` gives each route its own title, description and canonical, and adds `noindex` on the quiz page and the guest app-shell page.

### Bug fixes
- The `ink-deep` colour was used about 110 times but **never defined**, so text inherited the wrong colour (for example white text on lime buttons). It's now defined in `index.css` (`--color-ink-deep: #150f23`).
- The landing page overflowed horizontally on phones.
- The "Students" nav link was dead.
- The chapter Back link went to the wrong page.
- The stale submit error and the empty button gap in the quiz (both listed above).

## Files changed (27)

```
M  frontend/index.html
A  frontend/public/robots.txt
A  frontend/public/sitemap.xml
M  frontend/src/App.jsx
M  frontend/src/api/axios.js
M  frontend/src/components/AppShell.jsx
A  frontend/src/components/BouncingBallTimer.jsx
M  frontend/src/components/FeedbackPanel.jsx
M  frontend/src/components/FilterBar.jsx
A  frontend/src/components/LandingDemo.jsx
A  frontend/src/components/PauseMenu.jsx
M  frontend/src/components/QuestionCard.jsx
A  frontend/src/components/QuestionNavPanel.jsx
M  frontend/src/components/SkeletonLoader.jsx
A  frontend/src/components/ThemeToggle.jsx
A  frontend/src/hooks/usePageMeta.js
A  frontend/src/hooks/useTheme.js
M  frontend/src/index.css
M  frontend/src/pages/ChapterSelect.jsx
M  frontend/src/pages/ExamSelect.jsx
M  frontend/src/pages/Landing.jsx
M  frontend/src/pages/Login.jsx
M  frontend/src/pages/MockRunner.jsx
M  frontend/src/pages/Register.jsx
M  frontend/src/pages/Solve.jsx
M  frontend/src/pages/SubjectSelect.jsx
M  frontend/vite.config.js
```

## Notes for the developer

- **`vite.config.js` `/api` proxy is dev-only.** It was added so the site could be tested from a phone on the same Wi-Fi (the Render API's CORS only allows `localhost:5173` and `www.learnium.in`). It forwards `/api` to `https://learnium-wxsl.onrender.com` and drops the `Origin` header. It has no effect on production builds and can be kept or removed. To use it locally, set `VITE_API_BASE_URL=/api` in `frontend/.env.local` and run `npm run dev -- --host`.
- **Production still uses `VITE_API_BASE_URL`**, so no deploy configuration changes are needed.
- **The production database has a duplicate "Class 10" exam**, which shows twice on `/exams`. This is a data issue, not code.
- **`npm install` reports 10 vulnerable dependencies.** They haven't been looked at. Run `npm audit` to review.
- **Not tested with a real account:** running a mock test (runner and result), the content of the signed-in pages (dashboard stats, mistake notebook, analysis, suggestions, PYQ explorer, planner, study plan, profile, settings), the admin pages, and the signed-in top bar on the landing page. Everything guest-facing was tested in the browser at phone, tablet and laptop widths, and `npm run build` passes.
- There is no ESLint config in `frontend/`, so lint wasn't run.
