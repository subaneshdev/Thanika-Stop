# Going live

Production = **Supabase** (database, auth, storage, functions) + **Vercel** (the website).
Nothing here needs SMS. Do the steps in order.

## 1. Supabase project

Project ref: `sprumlrgwojyxpjqvwpe` · URL: `https://sprumlrgwojyxpjqvwpe.supabase.co`

```bash
pnpm install
pnpm supabase login
pnpm supabase link --project-ref sprumlrgwojyxpjqvwpe
pnpm supabase db push            # applies supabase/migrations (no demo data)
```

Dashboard settings (Authentication):

- **Sign In / Providers → Anonymous sign-ins: ON.** Residents get a private anonymous session when they submit; without it the complaint form cannot save.
- **Allow new users to sign up: ON** (anonymous sign-ins need it), but **Email provider → "Allow new users to sign up": OFF**, so only staff created in the admin panel can log in with email.
- Multi-Factor is not needed: the office chose password-only staff sign-in.
- **URL Configuration → Site URL:** `https://<your-domain>`.
- Rate limits: keep the defaults (anonymous sign-ins are rate limited per IP).

Create the first super admin (once):

1. Authentication → Users → **Add user** → email + strong password, "Auto confirm".
2. SQL editor:
   ```sql
   insert into public.staff (user_id, role, display_name)
   select id, 'super_admin', 'Office Admin' from auth.users where email = '<that email>';
   ```
3. Sign in at `https://<your-domain>/admin/login` with that email and password.
   Add other staff from **Admin → Staff** (needs the service-role key on Vercel).

## 2. Vercel

Import the GitHub repo, framework **Next.js**, then set these environment variables
(Production and Preview):

| Variable                         | Value                                           |
| -------------------------------- | ----------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`           | `https://<your-domain>`                         |
| `NEXT_PUBLIC_SUPABASE_URL`       | `https://sprumlrgwojyxpjqvwpe.supabase.co`      |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | the publishable key (`sb_publishable_…`)        |
| `SUPABASE_SERVICE_ROLE_KEY`      | the secret key (`sb_secret_…`), **server only** |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile site key for your domain   |
| `TURNSTILE_SECRET_KEY`           | Turnstile secret, **server only**               |

Turnstile is optional: with neither Turnstile key set, forms work without the check (database rate limits still apply). Set both keys to switch it on.

Never set `NEXT_PUBLIC_ALLOW_DEMO_NUMBERS` in production. In production, forms refuse to
submit without a Turnstile secret (fail closed).

Enable **Vercel Analytics** in the project (cookie-less page counts; ticket numbers in URLs are stripped).

Connect the domain **[PLACEHOLDER]** under Settings → Domains, then update
`NEXT_PUBLIC_SITE_URL` and Supabase's Site URL.

## 3. Notifications (optional, WhatsApp only)

See [NOTIFICATIONS.md](NOTIFICATIONS.md): deploy the four functions, set `WEBHOOK_SECRET`,
`SITE_URL`, and later `WHATSAPP_TOKEN` + `WHATSAPP_PHONE_NUMBER_ID`, then add the two Vault
secrets. Until then everything else works and nothing is sent.

## 4. Before announcing

- [ ] Office fills **Admin → Site settings** (title, phone, WhatsApp, address, hours, map point, helplines) and **Admin → Areas** (verified list with ward numbers) — see [PLACEHOLDERS.md](PLACEHOLDERS.md).
- [ ] Office approves the welcome/guide texts (**Admin → Messages**) and the privacy notice wording.
- [ ] Only real, consented photos in Activities.
- [ ] Submit one test grievance from a phone, track it, update it from the admin panel, then close it.
- [ ] Demo data: production is never seeded. If `seed.sql` was ever run there, use `supabase/remove-demo-data.sql`.

## Regenerating the share images

`node scripts/og.mjs` (needs the Noto Sans Tamil Bold and Archivo Black fonts installed locally).
