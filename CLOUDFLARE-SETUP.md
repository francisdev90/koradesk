# KoraDesk account and Cloudflare setup

You keep control of the Cloudflare account and sign in directly. KoraDesk does not need your Cloudflare password or email verification codes.

## 1. Sign in to Cloudflare from this computer

Create or sign in to your Cloudflare account at [dash.cloudflare.com](https://dash.cloudflare.com) using your own browser and verify the email address there.

Then open PowerShell in this project folder and run:

```powershell
npx wrangler login
```

Wrangler opens Cloudflare's approval page. Approve it while signed in to your account. The login is stored on this computer, not in the project files.

## 2. Create KoraDesk's D1 database

Run:

```powershell
npx wrangler d1 create koradesk-db
```

Cloudflare prints a database ID. Replace `replace-with-your-cloudflare-d1-database-id` in `wrangler.toml` with that ID. Then create the account tables in the remote database:

```powershell
npm run db:migrate:remote
```

The local D1 database already has the first account migration applied.

## 3. Add Turnstile keys

In Cloudflare Dashboard, open **Turnstile**, create a widget, and allow the KoraDesk hostnames you plan to use. Add its **site key** to the Cloudflare Pages build environment as `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Add its **secret key** as a Pages secret named `TURNSTILE_SECRET_KEY`:

```powershell
npx wrangler pages secret put TURNSTILE_SECRET_KEY --project-name koradesk
```

The site key is public. The secret key must only be stored as a secret. Local development uses Cloudflare's official test keys when these values are blank.

## 4. Enable verification and welcome emails

Create a Resend account, add a sender domain you control, and complete its DNS verification. Set the resulting API key as a Pages secret:

```powershell
npx wrangler pages secret put RESEND_API_KEY --project-name koradesk
```

Set `EMAIL_FROM` in the Pages environment to an address on the verified sender domain, for example `KoraDesk <accounts@your-domain.com>`.

Also set `AUTH_SECRET` as a Pages secret. Generate a private value locally with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Copy the generated value when Wrangler prompts for it:

```powershell
npx wrangler pages secret put AUTH_SECRET --project-name koradesk
```

Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to the final KoraDesk site URL in the Pages environment. `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` must be available to the build because they are public application settings.

## What the account flow does

- Turnstile protects signup and sign-in, with server-side token validation.
- New accounts must verify their email before they can sign in.
- Successful verification sends a separate welcome email and opens the user's sector dashboard.
- Organization profiles are created in D1 when the account is registered.

Email verification and welcome messages use Resend's transactional email API. Real email delivery requires the Resend key and verified sender domain above.
