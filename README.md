# CTU Naga Queue Portal

The first Next.js screen for the electronic queuing system: a responsive login and registration page backed by Supabase Auth.

## Run locally

1. Install Node.js (18.18 or newer) if it is not already installed.
2. Copy `.env.example` to `.env.local` and fill in the project URL and publishable/anon key from **Supabase → Project Settings → API**.
3. In Supabase, open **SQL Editor**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it.
4. Run `npm install`, then `npm run dev`, and open `http://localhost:3000`.

The app uses Supabase email/password authentication. If email confirmation is enabled in Supabase Auth, a new registrant must confirm their email before logging in.

## Deploy to Vercel

Import this repository into Vercel. Vercel detects Next.js automatically. Add these environment variables in the project settings for each deployment environment:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Use the Supabase publishable key (or legacy anon key), never the `service_role` key. Redeploy after adding or changing environment variables. In Supabase Auth URL Configuration, set the production site URL and add your Vercel domain as a redirect URL.
