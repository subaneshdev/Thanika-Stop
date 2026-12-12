# Security and privacy review (launch QA)

Reviewed 12 Dec 2026 against §13 of the brief. Automated checks run in `pnpm db:test` (pgTAP,
48 tests) and Playwright (`tests/e2e`).

## Database (Supabase)

| Check                                                                                                                                                                                             | Result                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| RLS enabled on every `public` table                                                                                                                                                               | Yes, enforced by a test                                                 |
| Citizens write only through `security definer` RPCs (`submit_grievance`, `attach_citizen_media`, `rate_grievance`, `reopen_grievance`)                                                            | Yes; no INSERT grant on `grievances`                                    |
| Every `security definer` function pins `search_path`                                                                                                                                              | Yes (checked in `pg_proc`)                                              |
| Staff powers checked inside the database (`is_staff()` / `staff_role_of()`), not just the UI. **The office chose password-only staff sign-in (no MFA) on 2026-12-12**: use a long unique password | Yes; `is_staff()` / `staff_role_of()` check an active staff row; tested |
| Coordinators see only their areas; volunteers only assigned tickets                                                                                                                               | Yes; tested                                                             |
| Internal notes never reach citizens (RLS + public timeline)                                                                                                                                       | Yes; tested                                                             |
| Citizen mobile hidden from plain SELECT, even for staff                                                                                                                                           | Yes; column privilege. Reveal and phone search go through audited RPCs  |
| Tracking needs ticket **and** matching mobile; result has no name/phone/internal notes                                                                                                            | Yes; tested                                                             |
| Rate limits on submissions (per session and per mobile)                                                                                                                                           | Yes, in `submit_grievance`                                              |
| `TRUNCATE`/`TRIGGER`/`REFERENCES` revoked from API roles; public can't write CMS tables                                                                                                           | Yes (migration 0008); tested                                            |
| Public statistics contain no personal fields                                                                                                                                                      | Yes; tested                                                             |
| Audit log of staff actions (status, assign, notes, reveals, CMS, staff, requests)                                                                                                                 | Yes; super-admin read only                                              |
| Storage: `grievance-media` private, 5 MB, MIME allow-list; citizens limited to their own folder                                                                                                   | Yes                                                                     |
| Edge Functions: shared secret (constant-time), ids-only payloads, service role server-side                                                                                                        | Yes; `call_edge()` not callable by API roles; tested                    |

## Web app

| Check                                                                                           | Result                                                                                                                                            |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Service-role key only in server code (`lib/supabase/admin.ts` is `server-only`)                 | Yes                                                                                                                                               |
| Turnstile on every public form; fails closed in production without a secret                     | Yes                                                                                                                                               |
| Zod validation and length limits on every server action                                         | Yes                                                                                                                                               |
| Security headers: CSP, HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy | Yes (`next.config.ts`)                                                                                                                            |
| CSP note                                                                                        | `script-src` keeps `'unsafe-inline'` for Next.js hydration scripts; everything else is restricted to this site, Supabase, Turnstile and OSM tiles |
| Forms POST before hydration (no mobile numbers or passwords in URLs)                            | Yes                                                                                                                                               |
| Admin pages: `noindex`, `Cache-Control: no-store`, separate layout                              | Yes                                                                                                                                               |
| CSV export: no names/phones; spreadsheet-formula injection neutralised                          | Yes                                                                                                                                               |
| Demo mobiles (+91 00000…) accepted only with `NEXT_PUBLIC_ALLOW_DEMO_NUMBERS=1` (local)         | Yes                                                                                                                                               |
| Analytics: cookie-less, query strings stripped                                                  | Yes                                                                                                                                               |

## Privacy (DPDP Act 2023)

- Consent checkbox at submission (Tamil/English); data used only to resolve the grievance.
- Retention job: residents' photos/voice notes deleted 12 months after closure; name and mobile anonymised after 3 years (configurable).
- Data request form (`/privacy#delete`) → **Admin → Requests**, 30-day response.
- The privacy notice text is a draft for the office to approve.

## Content honesty

- Every AI image of him carries `<AiLabel />`; election mode enlarges labels to ≥10% of the image.
- No video avatar, no voice, no invented quotes; welcome/guide text is CMS, office-approved.
- No party flag/emblem drawn; only `/public/brand/tvk-flag.png` if the office supplies it.
- `public/real/community-meals` is not used: residents' faces and a poster are visible, so it needs consent first.

## Open items for the office

- Verify areas/wards, helplines, civic contacts and office details (see PLACEHOLDERS.md).
- Approve WhatsApp templates in Meta Business before enabling notifications.
- Turn on anonymous sign-ins in the Supabase dashboard (DEPLOY.md). Staff sign in with password only (office decision); keep the password long and unique.
