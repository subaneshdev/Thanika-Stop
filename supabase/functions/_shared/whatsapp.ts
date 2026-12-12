import { env } from "./env.ts";

export type TemplateResult = { sent: boolean; skipped?: string; error?: string };

/**
 * Sends a pre-approved WhatsApp template via the Meta WhatsApp Cloud API.
 * Without WHATSAPP_TOKEN / WHATSAPP_PHONE_NUMBER_ID it does nothing (dry run), so the
 * site works before the office's WhatsApp Business account and templates are approved.
 */
export async function sendTemplate(
  to: string,
  template: string,
  lang: "ta" | "en",
  params: string[],
): Promise<TemplateResult> {
  const token = env("WHATSAPP_TOKEN");
  const phoneId = env("WHATSAPP_PHONE_NUMBER_ID");
  if (!token || !phoneId) {
    console.log(`[whatsapp dry-run] ${template}/${lang} to …${to.slice(-4)}`);
    return { sent: false, skipped: "not_configured" };
  }
  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name: template,
        language: { code: lang === "ta" ? "ta" : "en" },
        components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text })) }],
      },
    }),
  });
  if (!res.ok) {
    const error = (await res.text()).slice(0, 300);
    console.error(`[whatsapp] ${template} failed: ${res.status} ${error}`);
    return { sent: false, error };
  }
  return { sent: true };
}
