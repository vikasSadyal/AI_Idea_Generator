# AI Idea Generator

Turns ad research from the browser extension into business ideas, and helps test one before building it.

- `/` landing page
- `/app` user dashboard: overview, research, ideas, settings
- `/admin` admin dashboard, sample data only

Run `npm run dev`, then open http://localhost:3000.

## Adding Supabase

- **User data:** all reading and saving goes through `src/lib/repo.ts`. Write a `WorkspaceRepo` that uses Supabase and export it there. Turn on row level security so people only see their own rows.
- **Login:** replace `src/app/login/page.tsx`, and protect `/app` on the server.
- **Admin:** the owner logs in at `/admin-login` with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env.local`, separate from user accounts. Every admin page and action awaits `requireAdmin` in `src/lib/admin.ts`. Without those two settings, `/admin` is "not found" on a live site and open on your own computer.
- **Messages, customers, payments, settings:** saved in `data/desk.json` through `src/lib/deskfile.ts`. Move `readDesk` and `changeDesk` to Supabase before going live on a host that does not keep files.

## The account book on the home page

The 3D book is drawn ahead of time so visitors don't run any 3D code. To change it, edit `tools/ledger/scene.js` (book) or `silk.js` (velvet) and run `python tools/ledger/render.py`.

## Scan test

`npm run scan "online yoga classes"` checks one idea without the extension. Google suggestions work without a key. For Facebook ads, Trends and Google Search, add `SERPAPI_KEY=...` to `.env.local` (git ignores this file).

## Scans, checks and AI

- Desktop: `src/lib/checks.ts` talks to the Chrome extension (`bridge.js` in the `extension` folder next to this one). The `key` in its `manifest.json` keeps people's saved research when the folder moves, so don't change it. The extension only works on the addresses listed under `content_scripts` in its `manifest.json`. Add your real domain there before launch.
- Phone: `/api/check` matches the idea with `src/data/research.json`. After new research in the extension, refresh it with `npm run research "path/to/research-for-claude-....json"`.
- AI (optional, explains quick checks and powers "Improve with AI" on the home page): put a key in `.env.local`; `.env.example` lists every service. `GROQ_API_KEYS` takes several keys with commas between them and moves to the next when one fails. `AI_DAY_LIMIT` (200) stops a surprise bill, but it is counted per server, so also set a spending limit with the AI company.
- Prices of other tools on the Pricing page are in `COMPARE` in `src/lib/content.ts`. Check them again before changing the date.
