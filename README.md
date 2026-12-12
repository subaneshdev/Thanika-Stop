# தணிகா ஸ்டாப் · Thanika Stop

Bilingual (Tamil default, English) public grievance portal for Kolathur Assembly Constituency, Chennai 600099.
Next.js 15 (App Router) · Tailwind CSS v4 · shadcn/ui · next-intl · Supabase.

## Getting started

```bash
pnpm install
cp .env.example .env.local      # fill in keys
pnpm db:start                   # local Supabase (needs Docker)
pnpm dev                        # http://localhost:3000 → /ta
```

## Docs

- [docs/DEPLOY.md](docs/DEPLOY.md): Supabase + Vercel go-live steps
- [docs/NOTIFICATIONS.md](docs/NOTIFICATIONS.md): WhatsApp updates, SLA reminders, retention (no SMS)
- [docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md): RLS, headers, privacy checks
- [docs/PLACEHOLDERS.md](docs/PLACEHOLDERS.md): facts the office must confirm
- [docs/ASSETS_TODO.md](docs/ASSETS_TODO.md): images still needed

## Local demo logins

After `pnpm db:reset`: staff sign in at `/admin` with `admin@demo.local` / `demo-admin-password`
(also `coordinator@…` and `volunteer@…` with `demo-coordinator-password` / `demo-volunteer-password`).
The first sign-in asks you to set up an authenticator app. Demo residents track with
`+91 00000 00001` / `00002` when `NEXT_PUBLIC_ALLOW_DEMO_NUMBERS=1`.

## Scripts

| Script                                               | What it does                                                                       |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `pnpm lint` / `pnpm typecheck` / `pnpm format:check` | Static checks                                                                      |
| `pnpm test`                                          | Unit tests (Vitest)                                                                |
| `pnpm test:e2e`                                      | End-to-end tests (Playwright, runs `pnpm start`)                                   |
| `pnpm screenshots <phase> [routes…]`                 | Screenshots at 390px and 1440px in Tamil and English → `docs/screenshots/phase-N/` |
| `pnpm db:reset` / `pnpm db:test` / `pnpm db:types`   | Supabase migrations + seed, pgTAP tests, generated types                           |

## Layout

```
app/[locale]/          citizen site (/ta, /en)
app/admin/             staff panel (own auth, English UI)
components/ui/         shadcn primitives restyled to our tokens
components/kolathur-vectors/   inline SVG line-art
i18n/ · messages/      next-intl routing and Tamil/English strings
lib/supabase/          browser, server and middleware clients
supabase/              config, migrations, seed, edge functions, tests
assets-src/            raw images dropped in for the asset pipeline
references/thanika/    approved reference photos (never published directly)
docs/                  ASSETS_TODO.md, phase screenshots
```

Placeholders that the office must confirm (title, helpline numbers, address, ward list, domain) are marked **[PLACEHOLDER]** in code and content. Never invent them.
