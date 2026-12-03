# botnist-landing

Funnel landing page for [botnist.com](https://botnist.com): Instagram traffic into projects, products, hire, and community.

## Stack

- Vite 8, React 19, TypeScript
- Tailwind CSS 4 (`@tailwindcss/vite`)
- Framer Motion (staggered reveals, `prefers-reduced-motion`)
- React Router (`/` and `/privacy`)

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