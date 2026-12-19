# Oakmere PO demo — Vercel Preview

## Projects (do not mix)

| Vercel project | Root directory | Purpose | Production |
|----------------|----------------|---------|------------|
| **botnist** | *(repo root)* | Marketing site → botnist.com | `main` only |
| **oakmere-po** | `apps/oakmere-po` | PO automation client demo | After merge to `main` |

PR **#3** (`cursor/oakmere-po-demo-fa59`) preview URL comes from the **oakmere-po** project, not the **botnist** marketing preview.

## Preview URL pattern

After a push to the PR branch, Vercel creates:

`https://oakmere-po-git-cursor-oakmere-po-demo-fa59-marvelus-projects-436fa53a.vercel.app`

(Exact hash segment may vary — see PR comment or Vercel dashboard → **oakmere-po** → Deployments → branch `cursor/oakmere-po-demo-fa59`.)

## Environment variables (Preview)

Set in **oakmere-po** → Settings → Environment Variables → **Preview** (and Production when merged):

| Variable | Required for | Notes |
|----------|----------------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Sign-in, all data | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sign-in, client | Same |
| `SUPABASE_SERVICE_ROLE_KEY` | Upload, extract, approve | Server only — never expose to client |
| `OAKMERE_DEMO_ORG_ID` | Seed org | Default `11111111-1111-4111-8111-111111111111` |
| `XAI_API_KEY` | PDF extraction | Grok via xAI API |
| `XAI_MODEL` | PDF extraction | Optional; default `grok-4-fast-non-reasoning` |
| `DEMO_EMAIL_TO` | Safe demo email | All Resend mail goes here |
| `RESEND_API_KEY` | Confirmation email | Optional until approve step |
| `RESEND_FROM_EMAIL` | Confirmation email | Verified domain in Resend |
| `GROK_INPUT_COST_PER_M` | Receipt display | Optional |
| `GROK_OUTPUT_COST_PER_M` | Receipt display | Optional |
| `DEMO_LOGIN_EMAIL` | Preview sign-in hint | e.g. `okeito.s@gmail.com` — **Preview only** |
| `DEMO_LOGIN_PASSWORD` | Preview sign-in | **Sensitive** — set in Vercel, never commit |
| `DEMO_PROVISION_SECRET` | Provision API | **Sensitive** — `POST /api/internal/provision-demo` |

Without Preview env vars, the deployment still shows **BOTNIST shell + login** with a setup banner listing missing keys.

## Preview demo user (password sign-in)

1. Set `DEMO_LOGIN_EMAIL`, `DEMO_LOGIN_PASSWORD`, and `DEMO_PROVISION_SECRET` on **Preview**.
2. After deploy, run once (`DEMO_PROVISION_SECRET`):

   `POST /api/internal/provision-demo` with header `Authorization: Bearer <secret>`, or

   `GET /api/internal/provision-demo?token=<secret>` (Preview automation / Vercel MCP fetch only).

   This uses the service role to create or update a **confirmed** Supabase user and `org_members` row for `OAKMERE_DEMO_ORG_ID`.

   Alternatively, with preview env in `.env.preview.local`:

   `node apps/oakmere-po/scripts/provision-demo-user.mjs`

3. Open `/login` on Preview — email and password are prefilled when those env vars exist.

If sign-up hits Supabase **email rate limits**, use the provision flow instead of self-service sign-up. In Supabase → Authentication → Providers → Email, you can disable **Confirm email** for internal demos (optional).

## Supabase one-time (not Vercel)

Run `apps/oakmere-po/supabase/schema.sql` and `seed.sql`, create buckets per `storage.md`, then add your user to `org_members` (or use provision API above).

## SSO note

Team **Marvelus projects** may require Vercel SSO on `*.vercel.app` previews. Log in to Vercel in the browser before opening the preview link.