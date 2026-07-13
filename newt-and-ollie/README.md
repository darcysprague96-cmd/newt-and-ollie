# Newt & Ollie

Darcy + Bryan's household hub: daily habit tracker, shared expense log, and a
one-tap "push to the Darcy+Bryan Google Calendar" button. Nothing writes to
Google Calendar automatically — only when you tap "Add to calendar."

## Deploy steps

1. **Supabase**: open your project → SQL Editor → paste in `sql/schema.sql` → Run.
2. **Supabase Auth**: Authentication → Providers → Google → toggle on, paste in
   your Google OAuth Client ID and Client Secret. Copy the "Redirect URL" shown
   there (looks like `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`)
   and add it as an extra Authorized redirect URI on your Google OAuth client.
3. **Push this code to GitHub**: upload every file in this folder (except
   `node_modules`, which doesn't exist yet) to the `newt-and-ollie` repo.
4. **Vercel**: Import the GitHub repo as a new project. Framework preset
   should auto-detect as Next.js.
5. **Vercel → Settings → Environment Variables**: add these four (values from
   Supabase's Project Settings → API, and your Google Cloud OAuth client):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `GOOGLE_CALENDAR_ID` (already defaulted in `.env.example` to the
     Darcy+Bryan calendar ID)
6. Deploy. Once it's live at `https://newt-and-ollie.vercel.app`, open it,
   tap "Sign in with Google," and approve calendar access.
7. On both iPhones: open the site in Safari → Share icon → **Add to Home
   Screen**. It'll launch full-screen like a native app from then on.

## Local development (optional)

```
npm install
cp .env.example .env.local   # fill in real values
npm run dev
```
