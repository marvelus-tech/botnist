# Oakmere PO automation (BOTNIST client demo)

Next.js App Router demo for **Oakmere Industrial** purchase-order automation: PDF upload → xAI Grok extraction → validation chips → human review → five simulated writes (ERP, CRM, customer folder, order log, Resend email).

Lives under `apps/oakmere-po` so the main [botnist.com](https://botnist.com) Vite marketing site is unchanged.

## Quick start

```bash
cd apps/oakmere-po
cp .env.example .env.local
# Fill in Supabase, xAI, and Resend values (see below)
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in.

Generate three sample PO PDFs for uploads:

```bash
npm run generate:sample-pos
# files in seed-assets/sample-pos/
```

## Supabase setup

1. Create a Supabase project.
2. Run SQL in order:
   - `supabase/schema.sql`
   - `supabase/seed.sql`
3. Create storage buckets `po-pdfs` and `customer-folders` (see `supabase/storage.md`).
4. Enable Email auth (or your preferred provider) under Authentication.
5. Sign up once in the app, then link your user to the demo org (SQL editor):

```sql
INSERT INTO org_members (user_id, org_id)
VALUES ('<your-auth-users-uuid>', '11111111-1111-4111-8111-111111111111');
```

6. Copy Project URL, anon key, and **service role** key into `.env.local`.

### Vercel Preview demo login

For E2E on Preview, set `DEMO_LOGIN_EMAIL`, `DEMO_LOGIN_PASSWORD`, and `DEMO_PROVISION_SECRET` in the **oakmere-po** project (Preview only). After deploy, call `POST /api/internal/provision-demo` with header `Authorization: Bearer <DEMO_PROVISION_SECRET>` once to create a confirmed user and `org_members` link. See `docs/oakmere-vercel-preview.md`. Do not commit demo passwords.

If Supabase blocks sign-up with **email rate limit**, provision via the API or Dashboard → Authentication → Users → Add user (auto-confirm), then run the `org_members` SQL above.

## Environment variables

See `.env.example`. Required for full flow:

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser + server auth |
| `SUPABASE_SERVICE_ROLE_KEY` | Server APIs (upload, extract, approve) |
| `XAI_API_KEY` | Grok PDF extraction (server only) |
| `XAI_MODEL` | Optional; default `grok-4-fast-non-reasoning` |
| `RESEND_API_KEY` | Demo confirmation emails |
| `DEMO_EMAIL_TO` | **All** outbound mail goes here — never the PO buyer address |
| `RESEND_FROM_EMAIL` | Verified sender in Resend |
| `OAKMERE_DEMO_ORG_ID` | Defaults to seeded org UUID |

## Features (MVP)

- Auth gate + RLS on org-scoped tables
- PO PDF upload with **50 uploads / user / hour** in-memory rate limit stub
- xAI Grok read from parsed PDF text (PO wrapped as untrusted data)
- Review UI: PDF left, editable fields + email draft right
- Approve → pipeline animation + receipt (timings + token cost estimate)
- Pages: pipeline, queue, ERP, CRM, customer folders, order log (Excel export), outbox, activity log
- BOTNIST header wordmark + demo pill, light theme per design system

## Deploy / Preview

Use the Vercel project **`oakmere-po`** (root directory **`apps/oakmere-po`**). The **`botnist`** project stays at repo root for botnist.com — do not change its root directory.

PR previews for branch `cursor/oakmere-po-demo-fa59` deploy from **oakmere-po**, not the marketing preview. See **`docs/oakmere-vercel-preview.md`** for env checklist and URLs.

## Lint & build

```bash
npm run lint
npm run build
```

For CI/build without real secrets, export placeholder Supabase URL/keys so Next can compile (runtime still needs real values).