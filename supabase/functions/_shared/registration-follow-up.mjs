import { sendWithResend } from "./access-email.mjs";
import { escapeHtml, matchesSecret } from "./owner-registration-email.mjs";

const replyTo = "kevin@klabs.co.nz";
const subject = "Can we help with K-Labs Studio?";

export function registrationFollowUpMessage(firstName) {
  const name = String(firstName || "").trim();
  const paragraphs = [
    name ? `Hi ${name},` : "Hi there,",
    "Thanks for registering with K-Labs Studio.",
    "I just wanted to check whether you need any assistance getting started or completing your subscription.",
    "If you have any questions, please feel free to get in touch.",
    "Kind regards,\nKevin\nK-Labs Studio"
  ];
  const optOut = "To unsubscribe from Studio follow-up emails, reply with Unsubscribe in the subject.";
  const contact = ["K-Labs Studio", "Waitakaruru, Thames RD6", "Waikato, New Zealand"];
  const text = [...paragraphs, optOut, [...contact, replyTo].join("\n")].join("\n\n");
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
  const paragraphsHtml = paragraphs.map((paragraph, index) =>
    `<p style="margin:0 0 ${index === paragraphs.length - 1 ? "0" : "16px"};font-family:${font};font-size:16px;line-height:1.6;color:#ddd6c9;">${escapeHtml(paragraph).replaceAll("\n", "<br>")}</p>`).join("\n");
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${subject}</title>
  <style>@media (max-width:520px) { .kl-card { padding:30px 22px !important; } }</style>
</head>
<body style="margin:0;padding:0;background-color:#060708;" bgcolor="#060708">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#060708" style="background-color:#060708;">
    <tr><td align="center" style="padding:40px 12px;">
      <!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
        <tr><td style="padding:0 6px 18px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td width="40" style="width:40px;padding:0 14px 0 0;"><img src="https://studio.klabs.co.nz/assets/email/k-labs-studio-mark-144.png" width="40" height="40" alt="" style="display:block;width:40px;height:40px;border:0;outline:none;text-decoration:none;border-radius:9px;"></td>
              <td style="font-family:${font};font-size:12px;line-height:16px;font-weight:600;letter-spacing:0.32em;text-transform:uppercase;color:#ada99d;">K-Labs Studio</td>
            </tr>
          </table>
        </td></tr>
        <tr><td class="kl-card" bgcolor="#0d1012" style="background-color:#0d1012;border:1px solid #242a2d;border-radius:16px;padding:36px 34px;">
          ${paragraphsHtml}
        </td></tr>
        <tr><td style="padding:20px 6px 0;font-family:${font};font-size:12px;line-height:1.6;color:#9a9c94;">
          ${optOut}<br>
          ${contact.map(escapeHtml).join("<br>")}<br>
          <a href="mailto:${replyTo}?subject=Unsubscribe" style="color:#cfc8ba;text-decoration:underline;overflow-wrap:anywhere;">${replyTo}</a>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
  </table>
</body>
</html>`;
  return { subject, text, html };
}

export function createRegistrationFollowUpWorker({ serviceClient, workerSecret, apiKey, from, fetchImpl = fetch, log = console }) {
  async function rpc(name, args) {
    const { data, error } = await serviceClient.rpc(`klabs_${name}_registration_follow_up`, args);
    if (error) throw new Error(name);
    return data;
  }

  return async function handle(request) {
    if (request.method !== "POST") return new Response(null, { status: 405 });
    if (!await matchesSecret(request.headers.get("x-studio-notice-secret"), workerSecret)) {
      return new Response(null, { status: 401 });
    }
    if (!apiKey || !from) {
      log.error("Studio registration follow-up sender is not configured.");
      return new Response(null, { status: 503 });
    }

    const totals = { accepted: 0, pending: 0, failed: 0, suppressed: 0 };
    try {
      for (let count = 0; count < 5; count++) {
        const notice = await rpc("claim");
        if (!notice) break;
        const lease = { p_user_id: notice.id, p_lease_id: notice.lease };
        const recipient = await rpc("prepare", lease);
        let messageId = null;
        if (recipient) {
          const result = await sendWithResend({
            fetchImpl, apiKey, from, replyTo, to: recipient.email, ...registrationFollowUpMessage(recipient.first_name),
            idempotencyKey: `klabs-registration-follow-up-${notice.id}`, timeoutMs: 8000
          });
          if (result.accepted) messageId = result.messageId;
        }
        const status = await rpc("finish", { ...lease, p_message_id: messageId, p_suppressed: !recipient });
        if (!Object.hasOwn(totals, status)) throw new Error("finish");
        totals[status]++;
        if (status === "pending" || status === "failed") log.error(`Studio registration follow-up outcome: ${status}.`);
      }
    } catch {
      log.error("Studio registration follow-up queue processing interrupted.");
      return new Response(null, { status: 503 });
    }
    return Response.json(totals);
  };
}
