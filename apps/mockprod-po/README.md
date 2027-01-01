# MockProd PO automation (BOTNIST client demo)

Next.js App Router demo for **MockProd** purchase-order automation: PDF upload → xAI Grok extraction → validation chips → human review → five simulated writes (ERP, CRM, customer folder, order log, Resend email).

Lives under `apps/mockprod-po` so the main [botnist.com](https://botnist.com) Vite marketing site is unchanged.

## Client demo suite

- **`/demos`** — index of six planned demos (demo 1 live, 2–6 placeholders).
- **`/sample-order-entry`** — purchase order entry with happy path and error-case triggers (fixture extraction for consistent timing on preview).

## Quick start

```bash
cd apps/mockprod-po
cp .env.example .env.local
npm install
npm run dev
```

Sample PO PDFs:

```bash
npm run generate:sample-pos
# seed-assets/sample-pos/mockprod-*.pdf
```

## Vercel Preview demo login

Set `DEMO_LOGIN_EMAIL`, `DEMO_LOGIN_PASSWORD`, and `DEMO_PROVISION_SECRET` on the **mockprod-po** project (Preview). After deploy, call `POST /api/internal/provision-demo` with `Authorization: Bearer <DEMO_PROVISION_SECRET>` once. See `docs/mockprod-vercel-preview.md`.

## Environment variables

| Variable | Purpose |
|----------|---------|
| `MOCKPROD_DEMO_ORG_ID` | Seeded org UUID |
| `XAI_API_KEY` | Grok extraction |
| `DEMO_EMAIL_TO` | All outbound demo mail |

Full list: `.env.example`.

## Deploy

Vercel project **`mockprod-po`**, root directory **`apps/mockprod-po`**. Legacy **`oakmere-po`** project is deprecated (do not delete without copying env).