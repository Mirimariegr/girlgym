// GirlGym 💖 — Borrar mi cuenta: borra fotos, perfil, entrenos, publicaciones y la cuenta.
// Las tablas se borran solas al borrar la usuaria (on delete cascade). La prueba de consentimientos se conserva.
// Si tiene suscripción de Stripe, se cancela antes. Despliegue: Edge Functions → delete-account (Verify JWT activado).
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
const URL_ = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function removeFolder(bucket: string, uid: string) {
  for (let i = 0; i < 20; i++) {
    const { data, error } = await admin.storage.from(bucket).list(uid, { limit: 1000 });
    if (error || !data?.length) return;
    await admin.storage.from(bucket).remove(data.map((f) => `${uid}/${f.name}`));
    if (data.length < 1000) return;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return json({ error: "unauthorized" }, 401);
  const uid = user.id;
  try {
    // 1) Cancelar la suscripción de Stripe, si la hay
    const key = Deno.env.get("STRIPE_SECRET_KEY");
    const { data: plan } = await admin.from("user_plans").select("stripe_subscription").eq("user_id", uid).maybeSingle();
    if (key && plan?.stripe_subscription) {
      const r = await fetch(`https://api.stripe.com/v1/subscriptions/${plan.stripe_subscription}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${key}` },
      });
      if (!r.ok && r.status !== 404) throw new Error(`stripe ${r.status}`);
    }
    // 2) Fotos y archivos
    for (const b of ["photos", "feed", "avatars"]) await removeFolder(b, uid);
    // 3) La cuenta (y con ella, todas sus filas)
    const { error } = await admin.auth.admin.deleteUser(uid);
    if (error) throw error;
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: "delete_failed" }, 500);
  }
});
