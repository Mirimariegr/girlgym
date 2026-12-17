# 💳 Cobros con Stripe: guía paso a paso

La app ya está preparada. Solo falta crear la cuenta en Stripe y pegar unos datos.
**Empieza en modo de prueba** (Test mode): todo funciona igual, pero con tarjetas de mentira.

## Precios
- **Premium mensual:** 2,99 € al mes (IVA incluido)
- **Premium anual:** 19,99 € al año (IVA incluido, ahorra un 44 %)
- **Prueba:** 30 días gratis **sin tarjeta**. La gestiona la app; en Stripe no hace falta configurar prueba.

## 1 · Cuenta
1. Crea la cuenta en stripe.com con tu empresa en Noruega y verifica tu identidad.
2. Activa **Managed Payments**: Stripe actúa como vendedor y se encarga del IVA de cada país.
   Comprueba en sus requisitos que tu tipo de empresa y una app de fitness por suscripción están admitidos.

## 2 · Producto y precios
1. **Product catalog → Add product:** "GirlGym Premium".
2. Añade dos precios **recurrentes** en EUR: 2,99 € mensual y 19,99 € anual.
   Marca que el precio **incluye impuestos** (tax inclusive), para que las chicas paguen exactamente eso.

## 3 · Enlaces de pago (Payment Links)
Crea un Payment Link para cada precio:
- Activa **"Allow promotion codes"** (para los códigos de descuento).
- En **"After payment"**, elige redirigir a: `https://LA-DIRECCIÓN-DE-TU-APP/?pago=ok`
- Copia los dos enlaces (empiezan por `https://buy.stripe.com/...`).

## 4 · Portal para gestionar o cancelar
**Settings → Billing → Customer portal:** actívalo, permite cancelar y cambiar de plan, y copia el **enlace de acceso** (login link).

## 5 · Webhook (para que la app sepa quién ha pagado)
1. **Developers → Webhooks → Add endpoint**
   - URL: `https://mitgknmflqqktjxtumuk.supabase.co/functions/v1/stripe-webhook`
   - Eventos: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`,
     `customer.subscription.deleted`, `invoice.paid`
2. Copia el **Signing secret** (empieza por `whsec_`).

## 6 · Supabase
1. **SQL Editor:** pega `supabase/billing.sql` y dale a Run.
2. **Edge Functions → Secrets:** añade
   - `STRIPE_SECRET_KEY` → tu clave secreta de Stripe (`sk_test_...` y luego `sk_live_...`)
   - `STRIPE_WEBHOOK_SECRET` → el `whsec_...`
   ⚠️ Estas claves son secretas: **nunca** las pegues en el chat ni en el código.
3. **Despliega la función** `stripe-webhook` (el código está en `supabase/functions/stripe-webhook/index.ts`)
   con **"Verify JWT" desactivado** (Stripe no manda sesión de usuaria).

## 7 · Pegar los enlaces en la app
En `config.js`, rellena `monthly`, `yearly` y `portal` con los tres enlaces. Son públicos:
puedes pasármelos y los pongo yo.

## 8 · Probar
Con el modo de prueba, paga con la tarjeta `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC.
Al volver a la app debería salir "💎 ¡Bienvenida a Premium!" y en Ajustes → Mi suscripción, la fecha de renovación.
Cuando todo funcione, repite los pasos 2–7 en modo real (live).

## Códigos de descuento
- **Descuento en %:** Product catalog → Coupons → por ejemplo 50 % durante 3 meses, y crea un código de promoción
  (LANZAMIENTO) con fecha de caducidad y "una vez por cliente".
- **Prueba más larga** (por ejemplo, 60 días para amigas): no es un código de Stripe. Se cambia en Supabase →
  Table Editor → `user_plans` → `trial_ends_at` de esa chica (y en `note` apuntas por qué).
- Stripe solo deja usar un código por pago, así que no se pueden combinar.

## Qué incluye cada plan
| | Gratis | Prueba (30 días) y Premium |
|---|---|---|
| Plan, citas, entrenos, historial, ciclo, objetivo principal, tus datos | ✅ | ✅ |
| Glow (coach) | — | ✅ |
| Objetivo complementario | — | ✅ |
| Fotos de progreso | — | ✅ |
| Publicar en el Feed (reaccionar y animar es gratis) | — | ✅ |
