# Tanav Bassi's portfolio

The public site, plus a private dashboard at `/admin` for editing it. Built with Next.js, PostgreSQL (Prisma) and Auth.js.

## Run it

```powershell
npm install
npm run dev
```

Open http://localhost:3000. Without a database the site shows the content in `data/content.ts`, and the dashboard and contact form are off.

## Set up the backend

1. Create an empty PostgreSQL database (Neon, Supabase, or PostgreSQL on your computer).
2. Copy `.env.example` to `.env` and fill it in.
3. Create the tables, then the admin login and starting content:

```powershell
npm run db:deploy
npm run db:seed
```

4. Restart `npm run dev` and sign in at http://localhost:3000/admin.

To change the admin password, change `ADMIN_PASSWORD` in `.env` and run `npm run db:seed` again. It leaves your content alone.

`npm run db:replace` overwrites all site content in the database with `data/content.ts`. Messages and visits are kept.

## Edit the site

Everything on the public page comes from the database and is edited at `/admin`. Saving refreshes the page straight away, with no redeploy.

- **Your sections** adds new sections: a timeline, steps, cards or a list, placed after any built-in section.
- **Uploads** (portrait, screenshots, CV) can be up to 4 MB. They are kept in the database, or images on Cloudinary if it is set up.

After pulling a version with new migrations, run `npm run db:deploy` before you push or deploy.

## Where things are

| Path | What it is |
|---|---|
| `app/(site)` | Public pages and their styles |
| `app/admin` | Dashboard |
| `app/api` | Contact form, visit counting, content editing, uploads, login |
| `app/files` | Serves uploaded files |
| `components`, `components/admin` | Parts of the site, parts of the dashboard |
| `data/content.ts` | Starting content |
| `lib/content` | Reads and saves content |
| `prisma` | Database tables, migrations and seed |
| `proxy.ts` | Sends visitors who aren't signed in from `/admin` to the login page |

## Put it online

On Vercel, add every filled-in value from `.env` except `ADMIN_EMAIL` and `ADMIN_PASSWORD` to the project's environment variables. Run `npm run db:deploy` against the live database before the first deploy.
