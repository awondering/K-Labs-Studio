// This public endpoint receives anonymous opt-in events. Deploy with JWT verification disabled.
import articles from "./articles.json" with { type: "json" };
import { createAnalyticsHandler } from "./handler.mjs";

Deno.serve(createAnalyticsHandler({
  secret: Deno.env.get("STUDIO_GA4_API_SECRET"),
  articles: new Set(articles),
}));
