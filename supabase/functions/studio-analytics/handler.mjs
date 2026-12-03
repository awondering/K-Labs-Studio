// Public, cookie-free relay. Build Google payloads from the allowlist, never forward request metadata.
export const STUDIO_ORIGIN = "https://studio.klabs.co.nz";
const STREAM = "G-9BS9FPVLQK";
const SOURCES = new Set(["direct", "internal", "k_labs", "search", "social", "referral", "campaign"]);
const TOURS = new Set(["settings", "components", "rod", "workshop"]);
const EVENTS = new Set(["landing", "article", "demo_start", "demo_complete", "sign_up", "begin_checkout"]);
const KEYS = new Set(["event", "detail", "source", "client", "session", "elapsed"]);
const MAX_BODY = 768;

async function readPayload(request) {
  if (!request.body || Number(request.headers.get("content-length")) > MAX_BODY) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_BODY) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export function measurement(payload, articles, now) {
  if (!payload || Array.isArray(payload) || typeof payload !== "object" ||
      Object.keys(payload).some((key) => !KEYS.has(key))) return null;
  const { event, detail, source, client, session, elapsed } = payload;
  if (!EVENTS.has(event) || !SOURCES.has(source) || typeof client !== "string" ||
      !/^[1-9]\d{0,9}\.[1-9]\d{0,9}$/.test(client) ||
      !Number.isSafeInteger(session) || session < now - 86400 || session > now + 300 ||
      !Number.isSafeInteger(elapsed) || elapsed < 0 || elapsed > 300000) return null;
  const params = { session_id: session, traffic_source: source };
  if (elapsed > 0) params.engagement_time_msec = elapsed;
  let name = event;
  switch (event) {
    case "article":
      if (!articles.has(detail)) return null;
      name = "page_view";
      params.page_location = `${STUDIO_ORIGIN}/knowledge/${detail}/`;
      break;
    case "demo_start":
    case "demo_complete":
      if (!TOURS.has(detail)) return null;
      params.demo_type = detail;
      break;
    default:
      if (detail !== undefined) return null;
      if (event === "landing") {
        name = "page_view";
        params.page_location = `${STUDIO_ORIGIN}/`;
      }
  }
  return {
    client_id: client,
    consent: { ad_user_data: "DENIED", ad_personalization: "DENIED" },
    events: [{ name, params }],
  };
}

export function createAnalyticsHandler({ secret, articles, send = fetch, now = () => Math.floor(Date.now() / 1000) }) {
  const allowedHeaders = {
    "Access-Control-Allow-Origin": STUDIO_ORIGIN,
    "Cache-Control": "no-store",
    "Vary": "Origin",
  };
  let destination;
  if (secret) {
    destination = new URL("https://www.google-analytics.com/mp/collect");
    destination.searchParams.set("measurement_id", STREAM);
    destination.searchParams.set("api_secret", secret);
  }
  return async (request) => {
    if (request.headers.get("origin") !== STUDIO_ORIGIN) return new Response(null, { status: 403 });
    const reply = (status) => new Response(null, { status, headers: allowedHeaders });
    if (request.method !== "POST") return reply(405);
    if (!destination) return reply(503);
    if (!/^text\/plain(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) return reply(415);
    const body = measurement(await readPayload(request), articles, now());
    if (!body) return reply(400);

    try {
      const response = await send(destination.href, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        redirect: "error",
        signal: AbortSignal.timeout(3000),
      });
      return reply(response.ok ? 204 : 502);
    } catch {
      return reply(502);
    }
  };
}
