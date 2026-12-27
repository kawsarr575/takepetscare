# takepetscare.com — Next.js design demo

Design demo for the Node/Next.js rebuild: homepage, blog, single post,
category, About/Contact/Privacy/Terms. Fresh start: no posts are bundled; new guides will be added gradually.

## Run locally (Windows)
Double-click `Run_Local_Test.bat`, or:
```
npm install
npm run dev
```
Then open http://localhost:3000

## Build
```
npm run build
npm start
```

## Dashboard (/admin)
Open http://localhost:3000/admin
- There is no default login. Create the admin account once via the setup
  page: set `SETUP_TOKEN` (32+ random characters) in the environment,
  restart, open `/admin/setup?token=<SETUP_TOKEN>`, and choose your admin
  email + password. The scrypt hash and a generated session secret are
  saved to `data/admin.json`; setup then closes permanently — remove
  `SETUP_TOKEN` from the environment afterwards. Alternatively set
  `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` and `SESSION_SECRET` in `.env`
  directly (see `.env.example`).
- Posts (create/edit/delete, draft/publish/schedule, SEO meta, featured image upload),
  categories, comment moderation.
- Forgot password: /admin/forgot emails a 1-hour reset link to the admin email.
  Without SMTP configured (local demo) the link is printed in the server console
  and shown on the page; set SMTP_* in `.env` (see `.env.example`) for real email.
- Production: use the one-time `/admin/setup` flow above, or set
  `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET` in `.env`.
- Demo storage: `data/posts.json`, `data/categories.json`, `data/comments.json`
  (seeded with categories and no posts). TODO: move to MySQL and wire public pages to it.
