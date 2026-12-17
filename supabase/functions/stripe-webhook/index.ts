// GirlGym 💖 — Webhook de Stripe: cuando una chica paga, renueva o cancela, actualiza su plan.
// Secretos necesarios (Supabase → Edge Functions → Secrets):
//   STRIPE_SECRET_KEY      (sk_live_... o sk_test_...)  — NUNCA en el código ni en el chat
//   STRIPE_WEBHOOK_SECRET  (whsec_...)
// SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY ya los pone Supabase automáticamente.
// Despliegue: Supabase → Edge Functions → stripe-webhook, con "Verify JWT" DESACTIVADO (Stripe no manda JWT).

import { createClient } from "npm:@supabase/supabase-js@2";

const GRACE_DAYS = 3; // margen por si un cobro tarda en entrar
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const enc = new TextEncoder();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function verify(body: string, header: string | null, secret: string): Promise<boolean> {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=", 2)).filter((p) => p.length === 2).map(([k, v]) => [k, v]));
  const sigs = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  const t = parts["t"];
  if (!t || !sigs.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false; // máx. 5 minutos
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`${t}.${body}`)));
  const hex = [...mac].map((b) => b.toString(16).padStart(2, "0")).join("");
  return sigs.some((s) => s.length === hex.length && [...s].reduce((d, c, i) => d | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}

async function stripeGet(path: string) {
  const r = await fetch(`https://api.stripe.com/v1/${path}`, {
    headers: { Authorization: `Bearer ${Deno.env.get("STRIPE_SECRET_KEY")}` },
  });
  if (!r.ok) throw new Error(`stripe ${r.status}: ${await r.text()}`);
  return await r.json();
}

// Fin del periodo pagado (en versiones nuevas de la API está en los items)
function periodEnd(sub: any): number | null {
  return sub.current_period_end ?? sub.items?.data?.[0]?.current_period_end ?? null;
}

async function applySubscription(sub: any, userId?: string) {
  const customer = typeof sub.customer === "string" ? sub.customer : sub.customer?.id;
  let uid = userId;
  if (!uid) {
    const { data } = await admin.from("user_plans").select("user_id").eq("stripe_customer", customer).maybeSingle();
    uid = data?.user_id;
  }
  if (!uid) { console.warn("sin usuaria para", customer); return; }
  const active = ["active", "trialing", "past_due"].includes(sub.status);
  const end = periodEnd(sub);
  const until = active && end ? new Date((end + GRACE_DAYS * 86400) * 1000).toISOString() : new Date().toISOString();
  const { error } = await admin.from("user_plans").upsert({
    user_id: uid, plan: "premium", premium_until: until,
    stripe_customer: customer, stripe_subscription: sub.id, updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const body = await req.text();
  if (!(await verify(body, req.headers.get("stripe-signature"), Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? ""))) {
    return new Response("bad signature", { status: 400 });
  }
  const ev = JSON.parse(body);
  try {
    const o = ev.data.object;
    if (ev.type === "checkout.session.completed" && o.mode === "subscription") {
      const uid = UUID.test(o.client_reference_id ?? "") ? o.client_reference_id : undefined;
      const sub = await stripeGet(`subscriptions/${o.subscription}`);
      await applySubscription(sub, uid);
    } else if (ev.type.startsWith("customer.subscription.")) {
      await applySubscription(o);
    } else if (ev.type === "invoice.paid" && o.subscription) {
      await applySubscription(await stripeGet(`subscriptions/${o.subscription}`));
    }
  } catch (e) {
    console.error(e);
    return new Response("error", { status: 500 }); // Stripe lo reintentará
  }
  return new Response(JSON.stringify({ received: true }), { headers: { "Content-Type": "application/json" } });
});
