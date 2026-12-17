# Invlyra project handoff

Invlyra is a multi-sector product for organizations. Follow `Invlyra-Multi-Sector-PWA-Blueprint-v3.pdf` as the current product plan. Version 2 is superseded. Estate is the only workspace open for ordinary public signups; the allowlisted super-admin can create workspaces across sectors for internal testing. Label unbuilt sector tools as in progress/coming soon.

## Product structure

- Ordinary public organization sign-up is open for estate only. Church, hotel, restaurant, pharmacy, schools, security, and general business pages are marked in progress/coming soon. A server-side email allowlist grants the designated super-admin account cross-sector workspace creation for testing; new test workspaces receive Growth without subscription checkout. This does not bypass organization membership or expose other organizations' records. Existing organization invitations still join the invited workspace.
- A successful sign-up creates the Better Auth user, an organization, and an owner membership in Cloudflare D1. Turnstile protects signup. Email verification and invitation email delivery remain deferred. Estate Growth card billing, dashboard billing page, recurring plan checkout, payment history, and Paystack webhook support are implemented. Complete Paystack API credentials and scope setup before testing automatic renewals and cancellation.
- `/dashboard` routes the user to `/dashboard/{sector}` using the organization sector.
- One email identifies one Invlyra account. That account can belong to multiple organizations, but the membership key allows only one membership per user per organization. An organization can see only its own records and members; access to another organization requires a separate membership.
- Owners and admins can invite people from `/dashboard/team`. Invitations are bound to an email, grant a member or admin role, expire after seven days, and can be revoked. The invitee signs in or creates an account with the invited email, then accepts the link. The in-app organization switcher lists only organizations where the signed-in user has membership. Invite links are currently shared manually; email delivery is a future integration.
- Estate is the active sector under construction. Free limits are one property, 20 units, and 2 managers. Growth limits are multiple properties, 100 units, and 5 managers. Growth includes expanded charge types, expense records, assigned maintenance and progress tracking, and CSV reports. The shared account billing rule for all sectors is ₦15,000 monthly; the first paid plan can instead be annual at ₦150,000 for year one, then ₦180,000 per annual renewal. Both renew automatically by card until cancelled. Starting monthly consumes the one-time annual offer without a free domain. Only an account's first annual plan includes one .com, .app, or .site domain for its first year. Dashboard billing, payment history, and Paystack subscription management are part of the Estate billing flow; other sectors follow the same price rule as they launch.
- The allowlisted platform owner email is `henryfrancis238@gmail.com`. Its dedicated platform-admin login at `/platform-admin/sign-in` uses a separate password from the same email's normal Invlyra account. The owner can create multiple Growth organizations across sectors from `/dashboard/admin-workspaces`; the organization switcher lists each workspace. Subscription checkout is bypassed for this account's organization plan changes. Growth quotas still apply per workspace. Domain purchases and any other external paid provider services are not included in the exemption. Change the separate admin password from the dashboard Settings tab; do not put it in project docs.
- Platform administration lives separately at `/platform-admin`. The current dashboard includes account/organization totals, Free and Growth tier counts, sector mix, 30-day public traffic, PWA install/offline signals, searchable user and organization directories, CSV organization export, and audited staff access roles. Growth is a plan entitlement, not proof of payment; confirmed paid status and revenue await Paystack. Traffic is approximate, based on a browser-generated anonymous daily identifier; it excludes dashboard paths, does not store IP addresses or query strings, and can be disabled in the Cookie Notice.
- Platform staff roles are limited: Analyst sees aggregates; Support can look up accounts and organizations; Operations can review both directories. Only the platform owner can grant/revoke these roles. Current staff must already have an Invlyra account. Owner-only controls can change organization plan tier, grant member/admin membership, transfer ownership, suspend/restore organizations and accounts, and delete organizations or accounts with typed confirmation. User deletion is blocked until owned organizations are transferred or deleted. Organization/user actions are audit logged. Secure password reset remains unavailable until email is integrated; administrators cannot view passwords.
- Other sectors will have their own dashboards, records, plan benefits, usage limits, and prices. Build church, hotel, restaurant, pharmacy, schools, security, and general business after estate. A subscription to one sector does not include another sector.
- Platform-wide domain, website, PWA, and optional Zyctra AI capabilities apply to organizations in every sector; they are separate from sector-specific workflows and plan features.
- Account annual-plan domain promotion: only an account's first paid plan, if annual, costs ₦150,000 for year one and includes one eligible .com, .app, or .site domain free for one year. The annual renewal is ₦180,000 without another free domain. If the account starts monthly at ₦15,000, it consumes the one-time annual offer without a free domain, across all sectors. The free year starts on the annual payment date. Other extensions, extra domains, and renewals are separately purchased.
- Every organization has domain management in its own workspace. Users can buy a domain through Invlyra there, connect a domain registered on another platform, or manage a domain they bought through Invlyra and point it to an external website. The central Domains page is an additional entry point, not a required route for organization domain management or purchases.
- Organizations in every sector can publish an Invlyra-built website on an Invlyra subdomain without buying a domain, or on a connected domain. They can upload their logo and install their branded website on phones as a PWA. Domains may also point to external websites; changing those sites requires access to their configuration.
- An organization in any sector may optionally connect a Zyctra API key generated by its user in Zyctra and add the AI widget to its website. Bind each connected key and every AI request to the organization that configured it; the widget can use only that organization's approved website and business information and must never retrieve another organization's information. Store keys securely and never expose them in public website code. The AI widget does not build the website. Adding it to an external website requires access to that site's configuration.
- Keep all organization records, websites, branding, and AI configuration private by requiring signed-in membership and organization-scoped access for every read and write.
- Website and AI plan packaging and usage charges remain to be decided; domain charges stay separate from sector subscriptions.

## Domain, website, and Zyctra implementation status

- Organization-level website and domain management is implemented for all sector organizations. The manager is at `/dashboard/website`; website settings, branding, publication state, subdomain selection, and domains are organization-scoped. Migration `0010_organization_websites_domains.sql` is applied remotely and the code is deployed.
- Published public pages are available at `/site/{organization-slug}` and at each organization's `{subdomain}.invlyra.com` host. A live published subdomain and its organization-specific manifest were checked on 2026-12-17. Organization install help and private draft preview are in the local code; deploy the current changes before users can access those improvements.
- Domain ownership TXT verification and organization-scoped domain records are implemented. Wildcard DNS for Invlyra subdomains resolves and a published organization site is reachable. Customer-owned custom-hostname routing, domain purchase, and DNS automation remain provider/Cloudflare setup work; a verified TXT record alone does not put a customer domain live.
- The current `/domains` page is a marketing page with a demo search form. It does not search availability, sell, connect, transfer, or manage domains.
- The deployed Worker serves `invlyra.com`, `www.invlyra.com`, and the configured Invlyra organization subdomains. The current local website-preview and mobile-install improvements have not been deployed.
- No registrar is configured for domain purchases. Cloudflare Registrar is a possible provider, but its API needs Registrar write permission plus a Cloudflare billing profile, registrant contact, and accepted registration agreement. The current Wrangler OAuth permissions do not include Registrar write. Cloudflare for SaaS/custom-hostname setup is also needed for customer-owned domains.
- Zyctra's public developer page confirms a Developer API and embeddable chat widget, but the API request/authentication contract needed for a secure Invlyra proxy is not in the public page. No per-organization key storage or widget proxy is implemented yet. Do not put customer API keys in public website code.
- Remaining sequence: configure the Paystack test secret and webhook URL, test checkout, confirmation, plan expiry, and annual domain credit; then configure Cloudflare custom hostnames for customer-owned domains, connect a registrar and automate DNS/purchase, and integrate the Zyctra key and chat API. Email verification and invitation delivery remain later work.
- Recommended team-access follow-ups: enable email verification before production invites, send invitations by email, let owners manage member roles and remove access, rate-limit invite creation, and keep an audit history of access changes.

## Blueprint data model

The core tables are `organizations`, `memberships`, `organization_invitations`, `estate_properties`, `inventory_items`, `stock_movements`, `invoices`, and `module_records`, alongside Better Auth's account tables. Organizations store a slug, sector, free/growth plan, active modules, owner, and Zyctra widget settings. Sector-specific data belongs to its organization. The `memberships` user/organization pair is unique; the same account may join other organizations through an invitation.

Estate workflows are:

- Unit register with primary resident contact details.
- Six-digit visitor gate passes with expected, checked-in, checked-out, and cancelled statuses.
- Basic service charge tracking on Free; additional diesel levy types on Growth, all with paid/unpaid status and Naira amounts.
- Property-scoped resident, visitor, charge, maintenance, and expense records. Free limits are enforced at 20 units and 2 manager accounts; Growth supports multiple properties, 100 units, and 5 managers.
- Growth-only extra charge types, property expenses, maintenance assignment/status, and organization-scoped CSV exports. Growth cannot be purchased until the later billing phase.

## Cloudflare

- Cloudflare Worker service: `koradesk-preview` (internal legacy name), serving the Invlyra public domains. Its workers.dev hostname is disabled. Rename after the account-only Turnstile secret has been safely migrated.
- Existing D1 database: `invlyra-db`
- Worker binding: `DB`
- The public application domain is `https://invlyra.com`.
- Apply D1 migrations before deploying code that depends on new tables.
- Migrations `0002` through `0012` are applied remotely. `0005_estate_properties.sql` created a Main property for each existing estate workspace and attached the legacy records. `0006_admin_multi_workspaces.sql` removes the unique owner constraint, retains organization-scoped foreign keys, and upgrades the allowlisted owner's existing organizations to Growth. `0007` adds platform analytics/staff/audit tables; `0008` adds account/organization suspension fields; `0009` stores the separate admin password hash and lockout state; `0010` adds organization websites and domains; `0011` adds public website experience fields; `0012` adds time-limited Growth billing and annual domain-credit records.
- Admin workspace access and Estate plan/sign-up availability were deployed to Worker version `2d805135-8481-42bf-b596-e5ecb45803f2` on 2026-12-14. The separate `/platform-admin` dashboard and dedicated admin login deployed to Worker version `ae8eb829-6e73-4a23-a031-721fc2ea0515`. Organization websites/domains deployed to Worker version `d66d28e1-d904-4324-8a1a-fd0a9fb79ed3` on 2026-12-14. Checks confirmed `invlyra.com` 200, `www.invlyra.com/sign-in` 200, unauthenticated `/dashboard/website` redirects to sign-in, and unauthenticated website API requests return 401. Normal Invlyra authentication remains separate.
- Email verification is not implemented yet. Add it before relying on invited email addresses as verified identity for sensitive production data.
- Keep `AUTH_SECRET` and `PAYSTACK_SECRET_KEY` private. Configure the Paystack test secret on the existing Worker and run an end-to-end test before enabling live payments. Custom-domain purchasing/routing and email verification remain future integrations.

## Useful files

- `app/dashboard/`: dashboard routing and sector workspaces.
- `app/dashboard/team/` and `app/api/organizations/invitations/`: organization member and invitation management.
- `app/join/[token]/` and `app/api/organization-invitations/[token]/`: email-bound invitation acceptance.
- `app/components/OrganizationSwitcher.tsx`: in-app organization switching for current memberships.
- `drizzle/migrations/0002_organization_invitations.sql`: invitation storage; apply before deploying team access.
- `drizzle/migrations/0003_expand_sector_constraints.sql`: expands D1 sector constraints; applied to the current remote database.
- `Invlyra-Multi-Sector-PWA-Blueprint-v3.pdf`: current sector, plan, and domain-promotion blueprint.
- `app/api/estate/records/route.ts`: estate record access and validation.
- `app/dashboard/website/`: organization website branding, publishing, and domain management.
- `app/api/organization/website/` and `app/api/organization/domains/`: organization-scoped website and domain APIs.
- `src/lib/auth.ts`: account setup and organization creation.
- `src/lib/organization-access.ts`: organization and membership access.
- `src/db/schema.ts` and `drizzle/migrations/`: D1 data model.
- `cloudflare.config.ts`: Worker and D1 binding.
- `INVLYRA-CLOUDFLARE-SETUP.md`: migration and deployment commands.
