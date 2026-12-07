# Deploy Botnist.com on Vercel

## Prerequisites

- GitHub repo `marvelus-tech/botnist` pushed to `main`
- DNS access for `botnist.com`

## Import

1. Open [Vercel New Project](https://vercel.com/new) and import `marvelus-tech/botnist`.
2. Framework preset: **Vite**
3. Build command: `npm run build` (Vercel skips Playwright prerender; production still ships the Vite `dist` SPA)
4. Output directory: `dist`
5. Install command: `npm install` (default)

For full static HTML snapshots (SEO), run `npm run build` on a machine with Playwright browsers installed and deploy that `dist`, or add a CI job that does prerender before upload.

No environment variables are required for v1.

## Custom domain

1. In the Vercel project, open **Settings → Domains**.
2. Add `botnist.com` and `www.botnist.com`.
3. Point DNS to Vercel (apex `A` / `ALIAS` and `www` `CNAME` per Vercel’s shown records).
4. Prefer redirecting `www` to apex in Vercel if that matches your DNS habit.

## SPA routing

`vercel.json` rewrites all paths to `index.html` so `/privacy` works on refresh.

## Pre-launch checklist

- Edit `src/config/site.ts` and resolve every `TODO: set before launch` comment.
- Confirm `site.canonicalUrl` is `https://botnist.com`.
- Rebuild after config changes: `npm run build`.

## Local preview of production build

```bash
npm run build
npm run preview
```