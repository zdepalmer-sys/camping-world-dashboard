# Camping World — Inventory Dashboard

A role-aware web dashboard for the Camping World inventory-posting tool. It connects to your
Supabase backend and shows each person only what their role allows — sales rep sees their store,
store manager sees their store's whole team, regional manager sees their region, corporate sees
everything. All of that scoping is enforced by Supabase Row Level Security, so the same app code
shows different data depending on who logs in.

## What you'll need
- The Supabase project you already set up (schema + your corporate account).
- A free GitHub account — https://github.com
- A free Vercel account — https://vercel.com (you can sign up with GitHub)

## Your two settings
The app needs two values, both of which you already have:
- `NEXT_PUBLIC_SUPABASE_URL` = `https://sbttkceshgonktgahprs.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase **publishable (public)** key

## Deploy to Vercel (no coding, no terminal)
1. On https://github.com, create a new repository (e.g. `camping-world-dashboard`).
2. On the repo page, click **Add file → Upload files**, then drag in ALL of this project's files
   and folders (keep the structure — the `app` folder, the `lib` folder, `package.json`, etc.).
   Commit the upload.
3. Go to https://vercel.com → **Add New → Project** → import that GitHub repo.
4. Before clicking deploy, open **Environment Variables** and add the two settings above
   (variable name on the left, value on the right).
5. Click **Deploy**. After a minute Vercel gives you a live URL.
6. (Optional) Add your Hostinger domain under the project's **Domains** tab.

## Run it on your own computer first (optional)
1. Install Node.js (the "LTS" version) from https://nodejs.org
2. Open a terminal in this folder and run: `npm install`
3. Make a copy of `.env.local.example` named `.env.local`, and paste your publishable key into it.
4. Run `npm run dev`, then open http://localhost:3000

## Signing in
Use the email + password you created in Supabase (Authentication → Users).
If you log in and the dashboard is empty, your account just needs a role: make sure you ran the
`corporate_admin` insert into the `memberships` table during setup.

## What's here
- `app/page.js` — login screen + the role-aware dashboard (stats, recent listings, inventory)
- `app/globals.css` — styling
- `lib/supabaseClient.js` — the connection to Supabase
- `app/layout.js`, `package.json`, `next.config.mjs` — Next.js project files
