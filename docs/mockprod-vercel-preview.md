# MockProd PO demo — Vercel Preview

## Projects (do not mix)

| Vercel project | Root directory | Purpose | Notes |
|----------------|----------------|---------|--------|
| **botnist** | *(repo root)* | Marketing site → botnist.com | `main` only |
| **mockprod-po** | `apps/mockprod-po` | **Current** PO automation demo | Use for PR **#3** previews |
| ~~oakmere-po~~ | *(deprecated)* | Legacy project name | Retained in dashboard; switch previews to **mockprod-po** |

PR **#3** (`cursor/oakmere-po-demo-fa59`) should deploy from **mockprod-po** after the rebrand.

## Preview URL pattern

`https://mockprod-po-git-cursor-oakmere-po-demo-fa59-marvelus-projects-436fa53a.vercel.app`

(Hash segment may vary — Vercel → **mockprod-po** → Deployments → branch `cursor/oakmere-po-demo-fa59`.)

## Environment variables (Preview)

Set in **mockprod-po** → Settings → Environment Variables → **Preview** (and Production when merged).

Copy from the legacy **oakmere-po** project if you migrated; required keys:

| Variable | Notes |
|----------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase API |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only |
| `MOCKPROD_DEMO_ORG_ID` | Default `11111111-1111-4111-8111-111111111111` |
| `XAI_API_KEY` / `XAI_MODEL` | Grok extraction |
| `DEMO_EMAIL_TO` / `RESEND_*` | Demo email |
| `DEMO_LOGIN_EMAIL` / `DEMO_LOGIN_PASSWORD` / `DEMO_PROVISION_SECRET` | Preview sign-in + provision |
| `GROK_*_COST_PER_M` | Optional receipt display |

## Supabase auth redirects

Add each new preview host to Supabase → Authentication → URL configuration (site URL + redirect URLs), e.g. `https://mockprod-po-git-*.vercel.app/**` and deployment-specific `*.vercel.app` URLs.

## One-time demo user + storage

After deploy, once per environment:

`GET /api/internal/provision-demo?token=<DEMO_PROVISION_SECRET>`

Creates confirmed demo user, `org_members` row, and storage buckets. See `apps/mockprod-po/README.md`.

## Database display name

If the org still shows an old name:

```sql
UPDATE organizations SET name = 'MockProd' WHERE id = '11111111-1111-4111-8111-111111111111';
```