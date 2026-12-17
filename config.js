// ☁️ Conexión con la nube (Supabase)
// Pega aquí los dos datos de tu proyecto: Supabase → Project Settings → API
//   - Project URL      → supabaseUrl
//   - Publishable key (sb_publishable_...) o anon public key → supabaseAnonKey (es pública, se puede poner aquí)
// Si los dejas vacíos, la app funciona sin cuentas (solo en el móvil).
window.GLOWFIT_CONFIG = {
  supabaseUrl: 'https://mitgknmflqqktjxtumuk.supabase.co',
  supabaseAnonKey: 'sb_publishable_KE8m3xLC3aU3pnxZxJ02Rg_BiRnhTPz',
  // 💳 Stripe → Payment Links (son públicos). Vacíos = "Muy pronto podrás hacerte Premium".
  stripe: {
    monthly: '',   // enlace del plan mensual (2,99 €)
    yearly:  '',   // enlace del plan anual (19,99 €)
    portal:  '',   // Stripe → Settings → Billing → Customer portal → enlace de acceso
  },
  // 📜 Enlaces a los textos legales publicados (vacíos = "se publican antes del lanzamiento")
  legal: {
    terms:   '',   // Términos y condiciones
    privacy: '',   // Política de privacidad
  },
};
