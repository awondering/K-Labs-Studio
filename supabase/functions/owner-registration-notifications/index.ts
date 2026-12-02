import { createClient } from "jsr:@supabase/supabase-js@2";
import { createRegistrationNoticeWorker } from "../_shared/owner-registration-email.mjs";
import { supabaseKeys } from "../_shared/billing-core.mjs";

const env = (name: string) => Deno.env.get(name) || "";
const { url, serverKey } = supabaseKeys(env);
if (!url || !serverKey) throw new Error("Supabase server credentials are required.");
const serviceClient = createClient(url, serverKey, { auth: { autoRefreshToken: false, persistSession: false } });

Deno.serve(createRegistrationNoticeWorker({
  serviceClient,
  workerSecret: env("OWNER_REGISTRATION_WORKER_SECRET"),
  recipient: env("OWNER_REGISTRATION_EMAIL_TO"),
  apiKey: env("RESEND_API_KEY"),
  from: env("ACCESS_EMAIL_FROM"),
  replyTo: env("ACCESS_EMAIL_REPLY_TO")
}));
