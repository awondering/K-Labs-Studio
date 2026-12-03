import { createClient } from "jsr:@supabase/supabase-js@2";
import { createRegistrationFollowUpWorker } from "../_shared/registration-follow-up.mjs";
import { supabaseKeys } from "../_shared/billing-core.mjs";

const env = (name: string) => Deno.env.get(name) || "";
const { url, serverKey } = supabaseKeys(env);
if (!url || !serverKey) throw new Error("Supabase server credentials are required.");
const serviceClient = createClient(url, serverKey, { auth: { autoRefreshToken: false, persistSession: false } });

Deno.serve(createRegistrationFollowUpWorker({
  serviceClient,
  workerSecret: env("OWNER_REGISTRATION_WORKER_SECRET"),
  apiKey: env("RESEND_API_KEY"),
  from: env("ACCESS_EMAIL_FROM")
}));
