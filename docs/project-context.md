# Botnist.com project context

## Purpose

**botnist.com** landing for the Botanist/BOTNIST brand: one scroll page that routes visitors to projects, products, hire, and community via editable config.

## Ethos

AI automation and builds explained in plain language, with a clear path to work with Botanist.

## Brand

- Display: **BOTNIST** (domain spelling)
- Instagram handle: set in `src/config/site.ts` (`instagramHandle`)
- Visual: duotone B&W, blueprint grid, halftone dots, pixel accents, original pill-eye mascot (not xAI/Grok trademark assets)

## Config

Edit **`src/config/site.ts`** before launch. Search for `TODO: set before launch`.

Sections map to exports: `site`, `social`, `projects`, `products`, `hire`, `community`, `seo`.

## Routes

- `/` home scroll page (`HomePage`)
- `/hire` hire inquiry form (`HireInquiryPage`)
- `/privacy` placeholder legal stub with shared chrome

## Deploy

Vercel: import `marvelus-tech/botnist-landing`, build `npm run build`, output `dist`. See `docs/deploy-vercel.md`.