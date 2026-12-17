# Invlyra Cloudflare setup

## Current application

- Cloudflare Worker service: `koradesk-preview` (internal legacy name); public custom domains are `invlyra.com` and `www.invlyra.com`. A service rename requires migrating the account-only Turnstile secret first.
- D1 database: `invlyra-db`
- D1 binding: `DB`
- Authentication: email and password; Turnstile protects signup; email verification is not yet enabled
- Organization data: `organizations`, `memberships`, and email-bound `organization_invitations`
- Current sector work: estate units and residents, visitor passes, and service-charge records

The signup flow writes the account, organization, and owner membership to the connected D1 database. The sector dashboard reads and writes records under the selected organization where the signed-in user has a membership. Existing organization profiles are copied into the new organization and membership tables by migration `0001_sector_workspaces.sql`. Organization admins can create seven-day invitations; the invitee accepts with the invited email, then can switch organizations inside the app. Invitation links are currently shared manually.

## Database changes

Apply schema changes locally with:

```sh
npm run db:migrate:local
```

Apply schema changes to Cloudflare D1 with:

```sh
npm run db:migrate:remote
```

Migrations `0002` through `0012` are applied remotely. Migration `0005` created a Main property for existing estate organizations and attached their legacy records to it. Migration `0006` allows the allowlisted owner to own multiple organizations while preserving membership relationships, and upgrades those organizations to Growth. Migration `0007` adds first-party aggregate site metrics, limited platform staff roles, and an admin audit log. Migration `0008` adds account and organization suspension fields. Migration `0009` stores a password hash and lockout state for a separate platform-admin login. Migration `0010` adds organization websites/domains, `0011` adds branded public-site fields, and `0012` adds Estate billing and domain-credit records. Remote D1 exports are saved under `.backups/` before production migrations.

Earlier Estate and platform-admin releases were deployed to the existing Worker. The current production update includes the Invlyra-branded sites/PWAs, Estate price display, and test-mode Paystack checkout; migration `0012` is applied. The owner uses a distinct platform-admin password; staff use their normal Invlyra sign-in with role-limited access.

## Build and deploy

```sh
npm run build:vinext
npm run deploy:vinext
```

The connected GitHub build also deploys changes pushed to `main`.

## Domain management and Zyctra widget

The organization website publisher, per-organization subdomains, branding, PWA manifest, and domain ownership verification are implemented. A published organization subdomain and its organization-specific manifest were checked on 2026-12-17. The `/domains` page remains marketing UI. Domain purchase, customer-owned custom-hostname routing, Zyctra key storage, and the widget proxy are not implemented.

Before domain purchasing can be implemented with Cloudflare Registrar, the Cloudflare account needs Registrar API permission, an enabled billing profile/default payment method, registrant contact details, and acceptance of the registration agreement. Domain registration creates a paid purchase except for a qualifying annual-plan promotion, whose one-year clock starts on plan payment whether or not the customer connects the domain. Registration should be an explicit user action with price and renewal terms shown before purchase. Customer-owned domains need a Cloudflare for SaaS custom-hostname configuration and hostname validation. Decide whether Cloudflare Registrar is the registrar before implementing provider-specific purchase routes.

### Current Cloudflare access check (2026-12-17)

Wrangler is logged into the account that owns the legacy-named Worker and `invlyra-db`. The current OAuth token has `zone (read)` but no zone DNS write or Registrar permission. It cannot register domains or change DNS through Wrangler. Existing wildcard DNS does resolve, and the published organization subdomain responds with its own branded page. Customer-owned domains still need Cloudflare for SaaS/custom-hostname setup. For that work, create a scoped API token with Account → Registrar → Edit if domain purchases are enabled and Zone → SSL and Certificates → Edit for custom-hostname setup; include Zone → DNS → Edit only if Invlyra needs to create DNS records. The account owner must configure a billing profile, registrant contact, and registration agreement before domain purchases. Keep tokens out of chat and Git.

Cloudflare for SaaS must be enabled on the `invlyra.com` zone, with its proxied fallback origin and hostname validation configured before customer domains can route. Cloudflare currently includes 100 custom hostnames on Free/Pro/Business plans and lists $0.10 per additional hostname, so confirm the account plan and expected usage before enabling paid overages. No customer hostname was created and no domain was purchased during this access check.

Before the optional Zyctra widget can be securely connected, obtain Zyctra's API documentation for authentication, chat requests, allowed origins, and usage limits. Implement organization-scoped key storage in Worker secrets or encrypted storage, then proxy requests server-side and restrict each key to its owning organization's approved site and information. Never place the customer's Zyctra key in public widget code. The widget only answers from that organization's authorized information; it does not create the website.

Email verification and invitation email delivery remain future work. Estate Growth now uses recurring card plans: ₦15,000 monthly or ₦150,000 yearly, automatically renewed until cancelled. The dashboard has a billing page and payment history. Paystack plan creation needs `plans:write`, checkout needs `transactions:write`, and subscription management needs a key Paystack permits to call the subscription API. Webhooks use `PAYSTACK_WEBHOOK_SECRET` (`whsec_`). For local Cloudflare development, use ignored `.dev.vars`; `.env.local` is not read by the Cloudflare request runtime. In production, set API and webhook keys as Worker secrets, then set the Paystack webhook to `https://invlyra.com/api/billing/paystack/webhook`. Keep provider credentials out of Git. The public product and domains are branded Invlyra; the service's internal Cloudflare name is legacy and not exposed through workers.dev.
