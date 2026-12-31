# Setup

## Gallery and admin (Supabase)
1. Create a project at supabase.com (Free plan).
2. SQL Editor: run `supabase-setup.sql`.
3. Authentication: turn off new user sign-ups, then add your own user (email and a strong password).
4. SQL Editor: `insert into public.admins select id from auth.users where email = 'YOUR_EMAIL';`
5. Put the Project URL and publishable (anon) key in `config.js`. No environment variables are needed.
6. Push, then open `/admin.html` on your site and log in.

Free plan: 1 GB files, 500 MB database, 5 GB egress; projects pause after a week of inactivity (restore from the dashboard). Pro, from US$25/month, does not pause. Check supabase.com/pricing.

## CV
Upload it in `/admin.html`, or (without Supabase) add `Manjil_Bista_CV.pdf` next to `index.html`.
An admin upload takes priority. The buttons switch on automatically.

## Preview and deploy
Preview: `python3 -m http.server`, then open http://localhost:8000.
Deploy: commit to `main`; your existing GitHub Actions workflow publishes it.
