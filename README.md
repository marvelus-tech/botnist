# botnist-landing

Landing page for [botnist.com](https://botnist.com): projects, products, hire, and community on one scroll page.

## Stack

- Vite 8, React 19, TypeScript
- Tailwind CSS 4 (`@tailwindcss/vite`)
- Framer Motion (staggered reveals, `prefers-reduced-motion`)
- React Router (`/` and `/privacy`)

## Client demo app (MockProd PO)

The **purchase-order automation** demo (fictional **MockProd** manufacturer) is a separate Next.js app and does not affect the marketing deploy:

```bash
cd apps/mockprod-po
cp .env.example .env.local
npm install
npm run dev
```

See **`apps/mockprod-po/README.md`** for Supabase, xAI Grok, and Resend setup.

## Development

```bash
npm install
npm run dev
```

## Build and lint

```bash
npm run build
npm run lint
```

**Contributing:** User-facing prices use `$` without an `A` prefix (e.g. `$1,500`). Do not add `AUD ex GST` footnotes or “priced in AUD” wording. `npm run lint` runs `check:copy` to enforce this.

## Edit content before launch

All copy, links, and SEO strings live in **`src/config/site.ts`**. Search for `TODO: set before launch`.

See **`docs/project-context.md`** for brand notes and **`docs/deploy-vercel.md`** for production deploy steps.

## Structure

```
src/
  config/site.ts       # Single source of truth for URLs and copy
  components/sections/ # Hero, Paths, Projects, ...
  components/layout/   # SiteShell, anchor nav
  styles/tokens.css    # Design tokens
  pages/               # HomePage, PrivacyPage
```