# English Book

English and TOEIC practice: listening, reading and writing. Next.js 16, Tailwind CSS 4 and Supabase.

## Run it

You need Node 20.9 or later.

1. `npm install`
2. Create a free project at supabase.com. In **SQL Editor**, run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local` and fill in the project URL and the **publishable** key. Never commit a secret key.
4. In **Authentication > URL Configuration**, set the Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/confirm` as a redirect URL. Do the same for the live address after deploying.
5. While building, turn off **Confirm email** under **Authentication > Sign In / Providers > Email**. Supabase's built-in mail only reaches members of your project team, so add an SMTP provider before launch and turn it back on.
6. `npm run dev`, then open http://localhost:3000

## Where things are

| Path | What it does |
| --- | --- |
| `src/app/(auth)/` | `/` (login) and `/signup` |
| `src/app/contents/` | The case board: first page after login, with the stages |
| `src/app/codename/` | Where a new user picks a name |
| `src/app/profile/`, `src/app/stage/[id]/` | Placeholders until their designs are ready |
| `src/content/stages.ts` | The stages and the score needed to pass |
| `src/lib/stages.ts` | Which stages a user has unlocked |
| `src/components/animations/DeskScene.tsx` | The desk, and the page turn after login |
| `src/components/auth/` | The two forms and their error messages |
| `src/proxy.ts` | Refreshes the session and guards pages |
| `public/desk/` | Background, sheet and clip, cut from the design |

## Working together

1. `git switch main && git pull`
2. `git switch -c feature/short-name`
3. Commit, push, open a pull request, and let the other person review it before merging.
