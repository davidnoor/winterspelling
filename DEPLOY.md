# Deploying Winter's Spelling (Vercel + Supabase)

This app runs in **local guest mode** out of the box, and automatically enables **cloud sync + per-user accounts** as soon as you connect a free Supabase project.

## 1. Set Up Supabase (Database + Auth)

1. Go to [supabase.com](https://supabase.com) and create a new free project (e.g. `winters-spelling`).
2. Open **SQL Editor** → **New query**, paste the contents of `supabase/schema.sql`, and click **Run**.
   - This creates the `public.player_states` table with Row-Level Security (RLS) so each signed-in user can only read and write their own character, stars, custom words, and progress.
3. Open **Authentication** → **Providers**:
   - **Email** is enabled by default. (Tip: under **Authentication → Providers → Email**, you can toggle off *"Confirm email"* if you want instant sign-up for family accounts without checking email.)
   - *(Optional)* Enable **Google** if you want 1-click Google Sign-In, and add your Vercel URL to **Authentication → URL Configuration → Site URL** and **Redirect URLs**.
4. Open **Project Settings** → **API** and copy:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon / public key** (`VITE_SUPABASE_ANON_KEY`)

## 2. Test Locally (Optional)

Create a `.env.local` file in the project root (ignored by git):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Run `npm run dev` — you'll see the **Sign In / Sync** button active on the home screen. When you sign in for the first time, any local guest progress (character, stars, custom words) is automatically migrated to your account!

## 3. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New… → Project** and import `davidnoor/winterspelling`.
2. Framework preset will auto-detect **Vite**.
3. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Click **Deploy**. Every future `git push` to `main` will auto-deploy!
5. Copy your live Vercel URL (e.g. `https://winterspelling.vercel.app`) and paste it into Supabase **Authentication → URL Configuration → Site URL** so Google Sign-In and email redirects work seamlessly.
