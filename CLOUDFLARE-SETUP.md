# KoraDesk Cloudflare setup

## Current preview

- Public preview: `https://koradesk-preview.koradesk.workers.dev`
- Worker: `koradesk-preview`
- Account data: Cloudflare D1 database `koradesk-db`
- GitHub source: `francisdev90/koradesk`, branch `main`
- Cloudflare Workers Builds runs `npm run build:vinext` and `npm run deploy:vinext` when `main` changes.

The preview uses Cloudflare's official Turnstile test keys. They always pass and are only for testing. `ACCOUNT_MODE=preview` lets accounts sign up and sign in without email verification, so the actual dashboard flow can be checked before an email sender is configured. Preview accounts are stored in the connected D1 database. Do not use these settings for a public launch.

## Before public launch

1. Create a real Turnstile widget and configure its site key for the final hostname. Store its secret key as a Cloudflare Worker secret named `TURNSTILE_SECRET_KEY`.
2. Add a private `AUTH_SECRET` Worker secret with at least 32 random characters. Do not commit secret values or place them in `.env.example`.
3. Configure Resend with a verified sending domain. Store `RESEND_API_KEY` as a Worker secret and set `EMAIL_FROM` to an address on that domain.
4. Set `ACCOUNT_MODE` to `production`, configure the final `BETTER_AUTH_URL` and public app URL, then deploy.

Production signup requires email verification. Successful verification sends a separate welcome email. The signup form also validates Turnstile tokens on the server.

## Local development

Run `npm run dev` for the local Next.js development server. Local development can use Cloudflare's official Turnstile test keys; email previews are written to the development terminal when no email provider is configured.
