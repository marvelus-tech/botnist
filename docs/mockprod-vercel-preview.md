# MockProd PO demo — Vercel Preview

## Projects (do not mix)

| Vercel project | Root directory | Purpose | Notes |
|----------------|----------------|---------|--------|
| **botnist** | *(repo root)* | Marketing site → botnist.com | `main` only |
| **mockprod-po** | `apps/mockprod-po` | **Current** PO automation demo | PR **#3** previews (canonical) |
| ~~oakmere-po~~ | `apps/mockprod-po` | Legacy project **name** (GitHub check) | Same app; has full secrets until copied to **mockprod-po** |

PR **#3** (`cursor/oakmere-po-demo-fa59`) deploys **mockprod-po** and **oakmere-po** on each push.

## Preview URLs (21 Dec 2026)

| Project | Branch alias (PR #3) | `demoReady` |
|---------|----------------------|-------------|
| **mockprod-po** | `https://mockprod-po-git-cursor-oakmer-99bb27-marvelus-projects-436fa53a.vercel.app` | **false** until secrets below |
| **oakmere-po** (interim) | `https://oakmere-po-git-cursor-oakmere-f562f3-marvelus-projects-436fa53a.vercel.app` | **true** (use for demo until mockprod secrets copied) |

Latest mockprod-po preview deployment: `https://mockprod-j6ov4yxwf-marvelus-projects-436fa53a.vercel.app` (`dpl_8orSRZGxswqPnMMMWjwPXxwaJBtP`).

Dashboard: [mockprod-po deployments](https://vercel.com/marvelus-projects-436fa53a/mockprod-po).

## Environment variables

### Already on **mockprod-po** (Preview + Production, cloud agent Dec 2026)

Plain: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `MOCKPROD_DEMO_ORG_ID` (`11111111-1111-4111-8111-111111111111`), `OAKMERE_DEMO_ORG_ID` (deprecated alias), `DEMO_EMAIL_TO`, `DEMO_LOGIN_EMAIL`, `RESEND_FROM_EMAIL` (`MockProd Demo <onboarding@resend.dev>`), `XAI_MODEL`.

Sensitive (set via API, not readable back): `DEMO_LOGIN_PASSWORD`, `DEMO_PROVISION_SECRET` (Preview + Production).

### One-time: copy from **oakmere-po** → **mockprod-po**

Vercel MCP and cloud VM cannot **read** existing sensitive values (`decrypted: false`). Copy once in the dashboard:

1. [oakmere-po env](https://vercel.com/marvelus-projects-436fa53a/oakmere-po/settings/environment-variables) — reveal each value.
2. [mockprod-po env](https://vercel.com/marvelus-projects-436fa53a/mockprod-po/settings/environment-variables) — add for **Preview** and **Production**:

| Variable | Targets on oakmere-po |
|----------|------------------------|
| `SUPABASE_SERVICE_ROLE_KEY` | Preview, Production |
| `XAI_API_KEY` | Preview, Production |
| `RESEND_API_KEY` | Preview, Production |

Or on a machine with `vercel login`: `vercel env pull` in `apps/mockprod-po` linked to **oakmere-po**, then `vercel env add` / push to **mockprod-po**.

After adding secrets, **redeploy** mockprod-po (Deployments → ⋯ → Redeploy).

### Health check

`GET /api/health` should return `"demoReady": true` and `"missingEnv": []`.

## Supabase auth redirects

Project: `hazgauccwmctegssbaet` → Authentication → URL configuration.

Add (keep existing oakmere/mockprod hosts):

- `https://mockprod-po-git-*.vercel.app/**`
- `https://mockprod-*.vercel.app/**` (deployment URLs)

Site URL can stay on the branch alias you use for login tests.

No Supabase management token on the cloud agent; set in dashboard or via API from a machine with `SUPABASE_ACCESS_TOKEN`.

## One-time demo user + storage

After `demoReady` is true:

`GET /api/internal/provision-demo?token=<DEMO_PROVISION_SECRET>`

Creates confirmed demo user, `org_members` row, and storage buckets. See `apps/mockprod-po/README.md`.

## Database display name

```sql
UPDATE organizations SET name = 'MockProd' WHERE id = '11111111-1111-4111-8111-111111111111';
```