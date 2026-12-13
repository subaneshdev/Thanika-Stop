# Notifications and scheduled jobs

There is **no SMS** anywhere in Kolathur Kural. Residents track with ticket number + mobile.
Updates go out on **WhatsApp** (Meta WhatsApp Cloud API) once the office has a WhatsApp
Business account with approved templates. Until then every function runs in "dry run" mode and
only logs what it would have sent.

## How it fits together

| Function        | Triggered by                                             | Does                                                                                                                              |
| --------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `notify-status` | insert on `grievance_updates` where `is_public` (pg_net) | WhatsApp to the resident: ticket, new status, short public note, track link                                                       |
| `notify-staff`  | insert on `grievances` (pg_net)                          | WhatsApp to coordinators of that area (and super admins for emergencies)                                                          |
| `sla-reminders` | pg_cron, daily 09:00 IST                                 | internal note on each overdue ticket + one WhatsApp summary per responsible staff                                                 |
| `retention`     | pg_cron, 09:30 IST on the 1st of each month              | deletes residents' photos/voice notes 12 months after closure; anonymises name + mobile after 3 years (`site_settings.retention`) |

The database sends only ids; functions read details with the service role. Every function
checks the `x-webhook-secret` header (constant-time) and refuses anything else. Demo tickets and
demo numbers (`+91 00000…`) are never messaged. A failed notification never blocks a submission.

## Switch it on (production)

1. Deploy the functions:
   ```bash
   pnpm supabase functions deploy notify-status notify-staff sla-reminders retention
   ```
2. Pick a long random secret (e.g. `openssl rand -hex 32`) and set function secrets:
   ```bash
   pnpm supabase secrets set WEBHOOK_SECRET=<secret> SITE_URL=https://<your-domain>
   # once WhatsApp is approved:
   pnpm supabase secrets set WHATSAPP_TOKEN=<permanent token> WHATSAPP_PHONE_NUMBER_ID=<id>
   ```
3. In the SQL editor, tell the database where the functions live (stored encrypted in Vault):
   ```sql
   select vault.create_secret('https://<project-ref>.supabase.co/functions/v1', 'edge_base_url');
   select vault.create_secret('<same secret as WEBHOOK_SECRET>', 'edge_webhook_secret');
   ```
   Nothing is called until both exist.
4. Add each staff member's work mobile in **Admin → Staff** so they get alerts.

## WhatsApp templates to submit to Meta

Category **Utility**. Names can be changed with the `WA_TEMPLATE_*` secrets. The wording below is
a draft for the office to approve; it speaks for the office, not in his voice.

**`grievance_status_update`** (Tamil `ta` and English `en`), 4 variables

- ta: `கொளத்தூர் குரல்: உங்கள் புகார் {{1}} இப்போது "{{2}}". {{3}} நிலையை அறிய: {{4}}`
- en: `Kolathur Kural: your grievance {{1}} is now "{{2}}". {{3}} Track it here: {{4}}`

**`staff_new_grievance`** (en), 5 variables

- `New grievance {{1}}: {{2}} in {{3}} (urgency: {{4}}). Open: {{5}}`

**`staff_sla_overdue`** (en), 3 variables

- `{{1}} grievance(s) are past their deadline: {{2}}. Open the overdue list: {{3}}`

Optional secrets: `WA_TEMPLATE_STATUS_TA`, `WA_TEMPLATE_STATUS_EN`, `WA_TEMPLATE_STAFF_NEW`,
`WA_TEMPLATE_STAFF_SLA`.

## Local testing

```bash
pnpm supabase functions serve --env-file supabase/functions/.env.local
curl -X POST -H "x-webhook-secret: <secret>" -d '{}' http://127.0.0.1:54321/functions/v1/sla-reminders
```
