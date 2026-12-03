import { sendWithResend } from "./access-email.mjs";

export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const regions = new Intl.DisplayNames(["en-NZ"], { type: "region", fallback: "none" });
const registrationDate = new Intl.DateTimeFormat("en-NZ", {
  dateStyle: "full", timeStyle: "long", timeZone: "Pacific/Auckland"
});
const subject = "K-Labs Studio — New Builder Registration";

export function registrationMessage({ details, registered_at: registeredAt }) {
  const code = String(details.country_code || "").trim().toUpperCase();
  const country = /^[A-Z]{2}$/.test(code) && regions.of(code);
  const fields = [
    ["Full name", String(details.full_name || "").trim() || "Not provided"],
    ["Email address", details.email],
    ["Country", country ? `${country} (${code})` : "Not provided"],
    ["Registered", `${registrationDate.format(new Date(registeredAt))} (New Zealand time)`]
  ];
  const text = ["K-Labs Studio", "", "A new builder account has been registered.", "",
    ...fields.map(([label, value]) => `${label}: ${value}`)].join("\n");
  const rows = fields.map(([label, value]) =>
    `<tr><th scope="row" align="left" style="padding:8px 12px 8px 0;color:#646B73">${label}</th><td style="padding:8px 0;overflow-wrap:anywhere">${escapeHtml(value)}</td></tr>`).join("");
  const html = `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;background:#E5E6E8;color:#30353B;font:16px Arial,sans-serif"><main style="max-width:560px;margin:auto;padding:24px;background:#F5F5F6">
<p style="color:#8F1F2B;font-weight:bold">K-Labs Studio</p><h1 style="font-size:24px">New builder registration</h1>
<p>A new builder account has been registered.</p><table style="width:100%;border-collapse:collapse">${rows}</table>
</main></body></html>`;
  return { subject, html, text };
}

export async function matchesSecret(supplied, expected) {
  if (!expected || expected.length < 32 || !supplied || supplied.length > 256) return false;
  const encoder = new TextEncoder();
  const digests = await Promise.all([supplied, expected].map((value) => crypto.subtle.digest("SHA-256", encoder.encode(value))));
  const [a, b] = digests.map((digest) => new Uint8Array(digest));
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];
  return difference === 0;
}

export function createRegistrationNoticeWorker({ serviceClient, workerSecret, recipient, apiKey, from, replyTo,
  fetchImpl = fetch, log = console }) {
  return async function handle(request) {
    if (request.method !== "POST") return new Response(null, { status: 405 });
    if (!await matchesSecret(request.headers.get("x-studio-notice-secret"), workerSecret)) {
      return new Response(null, { status: 401 });
    }
    if (!apiKey || !from || !replyTo || !/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(recipient || "")) {
      log.error("Studio owner registration email is not configured.");
      return new Response(null, { status: 503 });
    }

    const totals = { accepted: 0, retry: 0, failed: 0 };
    try {
      for (let count = 0; count < 10; count++) {
        const { data: notice, error } = await serviceClient.rpc("klabs_claim_owner_registration_notice");
        if (error) throw new Error("claim");
        if (!notice) break;

        let messageId = null;
        try {
          const result = await sendWithResend({
            fetchImpl, apiKey, from, replyTo, to: recipient, ...registrationMessage(notice),
            idempotencyKey: `klabs-owner-registration-${notice.id}`, timeoutMs: 8000
          });
          if (result.accepted) messageId = result.messageId;
        } catch {
          // Persist an outcome even if the data or provider response is malformed.
        }
        const { data: status, error: finishError } = await serviceClient.rpc("klabs_finish_owner_registration_notice", {
          p_user_id: notice.id, p_lease_id: notice.lease, p_message_id: messageId
        });
        if (finishError || !["accepted", "pending", "failed"].includes(status)) throw new Error("finish");
        if (status !== "accepted") log.error(`Studio owner registration email ${status === "failed" ? "failed after retries" : "will retry"}.`);
        totals[status === "pending" ? "retry" : status]++;
      }
    } catch {
      log.error("Studio owner registration worker could not process its queue. Unfinished work remains eligible for recovery.");
      return new Response(null, { status: 503 });
    }
    return Response.json(totals);
  };
}
