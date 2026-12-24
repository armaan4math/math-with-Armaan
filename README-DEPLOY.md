# Maths with Armaan Sir — share it with your class

Class 7 Ganita Prakash study app (Triangles · Fractions · Data). Offline-first PWA,
3D labs, question bank, mock test, rule-based doubt solver.

## Run it on your own machine

    npm install
    cp .env.example .env        # optional: set DATABASE_URL if you want class-wide sync
    npm run build && npm start  # http://localhost:3000

The database is **optional**. With no `DATABASE_URL` the app still works completely:
each student's progress and chat are stored in their own browser (localStorage), and
the API routes answer with `database: false`.

## Free hosting (recommended for a class)

1. Push this folder to a GitHub repository (do not commit `.env`).
2. Sign in at vercel.com → Add New → Project → import the repo.
   Vercel detects Next.js automatically. Leave all environment variables empty.
3. Deploy. You get a permanent `https://<name>.vercel.app` link.
4. Open the app → **Share with Students** page → send the link or print the QR poster.
5. On each phone: Chrome → `⋮` → *Install app* → open **Download** → *Save ALL for offline*.
   After that the app works with no internet at all.

Netlify works the same way (import repo, build command `npm run build`).

## Optional: store progress centrally (so you can see the class)

1. Create a free Postgres at neon.tech, copy its connection string.
2. Vercel → Settings → Environment Variables → add `DATABASE_URL` (redeploy).
3. Create the tables once against that database:

       npx drizzle-kit push

4. Health check: `GET /api/health` should return `{"ok":true,"database":true}`.

## Notes

- No login. A random device code (`sir-sid` in localStorage) identifies a student,
  so progress follows the browser, not a name. Clearing site data resets it.
- `npm run build` must pass before deploying; the app targets Next.js 16 / React 19.
- Browsers need HTTPS for install + offline caching, so use the hosted link (not a raw IP).
