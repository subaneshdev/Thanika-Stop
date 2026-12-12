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
