# 🗺️ GirlGym · Plan de acción

Marcamos `[x]` cuando algo esté hecho. Lo vamos actualizando juntas.

---

## ✅ Ya hecho
- [x] App web instalable (PWA): entrenos, plan semanal, retos, logros, progreso, fotos
- [x] Cuentas (registro, login, recuperar contraseña) y datos en la nube (Supabase)
- [x] Ciclo menstrual, check-in de energía, modo suave, "hoy no me apetece"
- [x] Feed: @usuario, foto de perfil, publicaciones con foto, reacciones, respuestas, ánimos
- [x] Coach con IA (Claude) con **límite de uso por plan** (energía del coach)
- [x] Rediseño: estilo editorial, iconos propios, menos emojis, botones y tarjetas más limpios
- [x] Guía de bienvenida para nuevas socias (6 pantallas, se puede volver a ver)
- [x] La fundadora es amiga de todas las socias automáticamente (etiqueta "Fundadora")
- [x] Sección Ciencia con estudios y enlaces a la fuente
- [x] Running (RunGirl) construido y **guardado** para una futura app GirlRun (oculto con `FEATURES.running`)

---

## 🎯 Objetivo: lanzamiento en enero
**Plan realista:** en enero se lanza como **app web instalable con suscripción (Stripe)**: funciona en cualquier móvil,
se prueba con un enlace y se puede cobrar ya. App Store y Google Play llegan justo después (la revisión de Apple,
las compras integradas y Apple Salud llevan más tiempo).

---

## 1 · Idiomas
- [x] Español, inglés y noruego (bokmål), con selector en la entrada y en Ajustes, y detección automática
- [x] Hoy enfocado en una sola cosa: tu cita de hoy, citas de la semana y truco del día
- [x] Plan como compromiso: citas con hora, añadir al calendario, edición con freno y cambios de días desde el lunes
- [x] Trucos para ir al gym + estudios de hábito en Ciencia
- [ ] Revisión del noruego por una persona nativa

## 2 · Objetivos (retos) con ciencia
- [x] Sistema de objetivos: 1 principal + 1 complementario (bloque de ~10 min), pasos, progreso visible, XP
- [x] 👑 Pull-up (adaptar el camino actual)
- [x] 🤸‍♀️ Handstand (pino): 9 pasos medibles, bloque de hombros/core, consejos de seguridad
- [x] 🧘‍♀️ Apertura de piernas (splits): mediciones en cm, gráfica, 7 pasos, bloque de movilidad + fuerza
- [x] 🍑 Super Booty: 8 marcas medibles (hip thrust ×0,5/×1/×1,5 de tu peso, búlgara, peso muerto rumano, puente a una pierna), bloque de glúteo y 2 estudios de hipertrofia
- [x] 💪 GymGirl: 10 misiones de confianza, plan de máquinas para principiantes, misión del día en Hoy
- [ ] Estudios de cada objetivo en la sección Ciencia

## 3 · Legal y privacidad (en paralelo, con el agente legal → `docs/agente-legal.md`)
- [ ] Política de privacidad, consentimientos de salud, términos, exención médica, aviso de IA, normas de la comunidad
- [ ] Revisión por una abogada + valorar seguro de responsabilidad civil
- [x] Seguir a la fundadora es opcional (casilla al registrarse) · Glow ya no recibe datos de salud (ciclo, energía, síntomas)
- [ ] Ejecutar `supabase/founder-optional.sql` y volver a desplegar la función `coach`
- [x] Pantallas de permiso: registro (18+, términos, emails), ciclo, fotos, Glow; Ajustes → Privacidad con interruptores
- [x] Borrar mi cuenta (cancela también Stripe) y descargar mis datos (fotos incluidas)
- [x] Prueba de cada permiso en la tabla `consents` · compartir en el Feed apagado por defecto
- [x] Fuentes y librería servidas desde la propia app (sin Google Fonts ni jsDelivr)
- [ ] Tú: ejecutar `supabase/privacy.sql` y desplegar `delete-account`
- [ ] Tú: aceptar los DPA de Supabase y Anthropic, comprobar que Supabase está en la UE, publicar los textos legales y pegar sus enlaces en `config.js`
- [ ] Botón "denunciar" + moderación

## 4 · Base técnica para vender
- [ ] Supabase: `founder.sql`, `ai-limits.sql`, coach activado (ver README)
- [ ] Dos entornos (pruebas y real) + app en la rama `main`
- [ ] Dominio propio + correo de contacto (`hola@…`)
- [ ] Emails: bienvenida, fin de la prueba, novedades (con permiso)
- [ ] Notificaciones push (app instalada): recordatorio de entreno, ánimo de una amiga
- [x] Suscripción web con Stripe programada (Payment Links + webhook): 30 días gratis sin tarjeta → Premium 2,99 €/mes o 19,99 €/año, plan gratis limitado, códigos de descuento
- [ ] Crear la cuenta de Stripe y seguir `docs/stripe.md`

## 5 · Lanzamiento (enero)
- [ ] Beta privada con 20–50 chicas (enlace + código de invitación)
- [ ] Redes sociales de la marca + tu perfil como fundadora
- [ ] Lanzamiento público

## 6 · Tiendas (febrero–marzo)
- [ ] Cuenta de desarrolladora de Apple (como autónoma = cuenta individual) y Google Play
- [ ] App nativa (Capacitor) → TestFlight → App Store y Google Play
- [ ] Compras dentro de la app (RevenueCat) conectadas con la suscripción web
- [ ] Apple Salud (HealthKit)

## 7 · Crecer
- [ ] Panel de administración: socias, planes, códigos, mensajes
- [ ] CRM externo solo si hace falta
- [ ] Coach por voz

---

## 🔢 Números para decidir

**Coste del coach por pregunta** (aprox., pregunta normal):
| Modelo | Por pregunta | 100 preguntas |
|---|---|---|
| Claude Opus 5.5 (el actual, el mejor) | ~1,5 céntimos | ~1,50 $ |
| Claude Sonnet 5.5 | ~0,7 céntimos | ~0,70 $ |
| Claude Haiku 5.5 (el más barato) | ~0,04 céntimos | ~0,04 $ |

**Lo que te queda de una suscripción de 2 €/mes** (iPhone): −15 % Apple, −IVA (21–25 %) ≈ **1,30–1,40 €**.
Con Opus, una usuaria que pregunte mucho podría costar más que eso. Los límites por plan (tabla `plans`) lo controlan.

**Límites actuales** (se cambian en Supabase → Table Editor → `plans`):
| Plan | Coach al mes | Preguntas al día |
|---|---|---|
| Prueba gratis (30 días) | 0,50 $ | 30 |
| Premium | 0,40 $ | 40 |
| Gratis (tras la prueba) | 0,05 $ | 5 |

---

## ❓ ¿Necesito un CRM?
**Todavía no.** Supabase ya guarda tus miembras y sus planes. Para empezar basta con:
1. Un **panel de administración** dentro de GirlGym (solo para ti).
2. Una herramienta de **email** (Brevo/Loops) para campañas.
3. **Stripe/RevenueCat** para pagos y códigos de descuento.

Un CRM tiene sentido cuando tengas cientos de miembras, colaboraciones con marcas o un equipo.
