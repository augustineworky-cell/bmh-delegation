# Bansal Metal House — Delegation App

Task and approval delegation between Anshu Bansal (Owner) and the EA.
Frontend on Vercel, live data on Supabase, finished records archived to
Google Sheets + Drive (next phase).

## 1. Supabase — create the hosted project

Your local `supabase start` is a dev sandbox only; the deployed app needs
a real hosted project.

1. Go to supabase.com, create a free project.
2. Dashboard > SQL Editor > New query > paste the contents of
   `supabase/schema.sql` > Run.
3. Dashboard > Authentication > Users > Add user — create two users
   (Anshu Bansal, the EA), each with an email + password.
4. Copy each user's UID from the Users table, then in SQL Editor run
   (once per person, using the real UID and name):
   ```sql
   insert into profiles (id, name, role) values
   ('paste-uid-here', 'Anshu Bansal', 'Owner');
   ```
5. Dashboard > Project Settings > API — copy the Project URL and the
   `anon` public key. You'll need both next.

## 2. Run it locally

```bash
cp .env.local.example .env.local
# paste your Project URL and anon key into .env.local
npm install
npm run dev
```
Open http://localhost:3000 — should redirect to /login.

## 3. Icons (required for install prompt)

Add two files to `public/`: `icon-192.png` and `icon-512.png` (a square
BMH logo works fine — even a simple monogram). Without these the app
still works, it just won't show a proper icon when added to a home screen.

## 4. Deploy

1. Push this folder to a GitHub repo.
2. vercel.com > New Project > import the repo.
3. In Vercel's project settings > Environment Variables, add the same
   two Supabase values from `.env.local`.
4. Deploy. Open the Vercel URL on a phone > browser menu > "Add to Home
   Screen".

## Editing workflow

- Ask Gemini to write or modify a specific file (e.g. "add a due-date
  filter to app/tasks/page.js").
- Paste the diff/file into VS Code, save.
- Bring the changed file back here — I'll review it against the schema
  and the rest of the app before you push, so mistakes get caught before
  they reach the two people using it daily.
- `npm run dev` locally to sanity-check before every push.

## What's next

- **Approvals tab** — same pattern as Tasks, table already exists
  (`approvals` in the schema), just needs the UI.
- **Archive job** — a scheduled Supabase Edge Function that moves
  `Done`/`Rejected` records older than N days into Google Sheets +
  Drive, then deletes them from Supabase. Say the word when you're
  ready and I'll build it.
- **Push notifications** for new task assignments — possible via a
  service worker + web push, worth doing once the core loop feels solid.
