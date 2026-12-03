import { sendWithResend } from "./access-email.mjs";
import { escapeHtml, matchesSecret } from "./owner-registration-email.mjs";

const replyTo = "kevin@klabs.co.nz";
const subject = "Thanks for exploring K-Labs Studio";

export function registrationFollowUpMessage(firstName) {
  const name = String(firstName || "").trim();
  const paragraphs = [
    name ? `Hi ${name},` : "Hi there,",
    "Thanks for registering with K-Labs Studio.",
    "If you have any questions about Studio, its features or how it could help with your rod building, please feel free to get in touch.",
    "I'd be happy to help.",
    "Kind regards,\nKevin\nK-Labs Studio"
  ];
  const optOut = "To unsubscribe from Studio follow-up emails, reply with Unsubscribe in the subject.";
  const text = [...paragraphs, optOut, replyTo].join("\n\n");
  const html = `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;background:#E5E6E8;color:#30353B;font:16px Arial,sans-serif"><main style="max-width:560px;margin:auto;padding:24px;background:#F5F5F6">
<p style="color:#8F1F2B;font-weight:bold">K-Labs Studio</p>
${paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph).replaceAll("\n", "<br>")}</p>`).join("\n")}
<p style="color:#646B73;font-size:14px">${optOut} <a href="mailto:${replyTo}?subject=Unsubscribe" style="color:#8F1F2B">${replyTo}</a></p>
</main></body></html>`;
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
