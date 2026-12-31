# SPEC 03 — Página "Acerca de" y contacto

> **Status:** implementado
> **Depends on:** SPEC 01, SPEC 02
> **Date:** 2026-12-30
> **Objective:** Reemplazar el placeholder de `/acerca-de` por la página de `references/templates/home-about/about.jsx`, con un formulario de contacto que envía el mensaje por correo mediante Resend.

---

## Scope

**In:**

- Sección "Acerca de": kicker, título, misión y tres destacados con sus iconos SVG.
- Divisor de píxeles animado.
- Sección de contacto: intro, tres "tips" y formulario (nombre, correo, mensaje).
- Animación `.reveal` en divisor y contacto, como en la plantilla.
- "Shake" del formulario si hay campos vacíos.
- Envío real de un correo al equipo con Resend, con `reply-to` = correo del visitante.
- Validación en servidor y honeypot.
- Estados: formulario, enviando, éxito (terminal verde) y error (terminal roja).
- Estilos "ABOUT PAGE" de `home-about/styles.css` en `app/globals.css`.
- `.env.template` y nota de configuración en `README.md`.

**Out of scope (for future specs):**

- Correo de confirmación al visitante.
- Verificación de dominio propio.
- Rate limit y CAPTCHA.
- Guardar los mensajes (base de datos).
- Plantillas HTML de correo (React Email).
- Cambios en nav, footer u otras pantallas.

---

## Data model

`lib/contact.ts` (compartido entre cliente y servidor):

```ts
export type ContactInput = { name: string; email: string; msg: string };

export type ContactResult = { ok: true } | { ok: false };

export const CONTACT_LIMITS = { name: 80, email: 254, msg: 2000 };
```

`app/acerca-de/actions.ts` (`"use server"`):

```ts
export async function sendContact(
  input: ContactInput & { website: string }, // website = honeypot
): Promise<ContactResult>;
```

Variables de entorno (solo servidor, sin `NEXT_PUBLIC_`):

| Variable | Valor |
| --- | --- |
| `RESEND_API_KEY` | API key de Resend |
| `CONTACT_TO_EMAIL` | Correo dueño de la cuenta Resend |
| `CONTACT_FROM_EMAIL` | `Arcade Vault <onboarding@resend.dev>` |

Correo enviado, en texto plano:

- Asunto: `[Arcade Vault] Mensaje de {name}`
- Cuerpo: nombre, correo y mensaje.
- `replyTo`: `email`.

---

## Comportamiento del formulario

| Situación | Resultado |
| --- | --- |
| Algún campo vacío (tras `trim`) | "Shake", sin envío |
| Correo con formato inválido | Validación nativa de `type="email"` |
| Enviando | Botón "ENVIANDO…" deshabilitado |
| Resend acepta el correo | Terminal de la plantilla: "MENSAJE RECIBIDO… GRACIAS, {NOMBRE}." |
| "ENVIAR OTRO MENSAJE" | Formulario vacío |
| Fallo (Resend, red, variables ausentes, validación de servidor) | Terminal con borde rojo, línea `[ERROR] No se pudo transmitir el mensaje.` y botón "REINTENTAR" |
| "REINTENTAR" | Formulario con lo escrito intacto |
| Honeypot relleno | Se responde `ok: true` sin enviar |

El servidor repite `trim`, campos obligatorios, formato de correo y `CONTACT_LIMITS`. Los inputs llevan `maxLength` con los mismos límites. El nombre no puede contener saltos de línea (va en el asunto).

---

## Implementation plan

Antes de escribir código: leer en `node_modules/next/dist/docs/` las guías de Server Actions, variables de entorno y `cacheComponents`. Consultar la documentación vigente del SDK de Resend. Usar `/frontend-design` para la interfaz.

1. Añadir a `app/globals.css` las clases "ABOUT PAGE" de la plantilla, con su responsive y keyframes.
2. Crear `components/about.tsx` con hero, destacados, iconos y divisor; montarlo en `app/acerca-de/page.tsx`.
3. Crear `components/contact-form.tsx` (cliente) con intro, campos, "shake" y terminal de éxito simulada; envolver contacto y divisor con `Reveal`, ampliándolo solo si hace falta.
4. Instalar `resend`. Crear `.env.template`, añadir `!.env.template` a `.gitignore` y documentar la configuración en `README.md`.
5. Crear `lib/contact.ts` y `app/acerca-de/actions.ts` con validación, honeypot y envío.
6. Conectar el formulario a `sendContact`: honeypot oculto, "ENVIANDO…" y terminal de error.

Para el paso 6 en adelante, el usuario debe crear `.env.local` con su API key.

---

## Acceptance criteria

- [x] `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` terminan sin errores.
- [x] `npm run build` funciona sin `.env.local`.
- [x] `/acerca-de` carga sin errores ni avisos de hidratación y ya no muestra "PRÓXIMAMENTE".
- [x] La página coincide visualmente con "Acerca de" de `arcade-vault-standalone.html`.
- [x] En 390px no hay scroll horizontal y destacados y contacto quedan en una columna.
- [x] Divisor y contacto aparecen al hacer scroll, también al volver desde otra ruta.
- [x] Enviar con un campo vacío o solo espacios produce "shake" y ninguna petición.
- [x] Un envío válido llega a `CONTACT_TO_EMAIL` con asunto, nombre, correo y mensaje; "Responder" apunta al visitante.
- [x] Tras el éxito se ve la terminal con el nombre en mayúsculas; "ENVIAR OTRO MENSAJE" deja el formulario vacío.
- [x] Mientras envía, el botón está deshabilitado y un doble clic manda un solo correo.
- [x] Con una API key inválida aparece la terminal de error y "REINTENTAR" conserva los datos.
- [x] Con el honeypot relleno no llega ningún correo.
- [x] `RESEND_API_KEY` no aparece en el bundle del cliente (`.next/static`) ni en el repositorio.

---

## Decisions

- **Sí:** Server Action. Sin endpoint público que mantener ni `fetch` manual.
- **No:** Route Handler en `/api/contact`.
- **Sí:** `onboarding@resend.dev`, porque no hay dominio verificado. Cambiable por variable de entorno.
- **Sí:** solo correo al equipo.
- **No:** acuse al visitante. Requiere dominio y permite enviar spam a terceros.
- **Sí:** terminal roja para errores. Mantiene el lenguaje visual de la plantilla, que no define este estado.
- **Sí:** honeypot, sin dependencias.
- **No:** rate limit. En serverless exige almacén externo.
- **Sí:** texto plano. Evita inyección de HTML.
- **Sí:** textos de la plantilla tal cual, incluido "RESPUESTA EN 24-48H".

---

## Risks

| Riesgo | Mitigación |
| --- | --- |
| Sin dominio, Resend solo entrega al correo dueño de la cuenta | `CONTACT_TO_EMAIL` debe ser ese correo; documentado en `README.md` |
| El SDK de Resend devuelve `error` en lugar de lanzar | Comprobar `error` y además capturar excepciones |
| Bots avanzados saltan el honeypot y agotan la cuota | Aceptado; rate limit en spec futuro |
| `cacheComponents`: `<Activity>` conserva el estado del formulario al navegar (la plantilla lo reinicia) | Aceptado conservar borrador; verificar `.reveal` tras ida y vuelta |

---

## What is **not** in this spec

- Acuse de recibo, dominio propio y plantillas de correo.
- Rate limit, CAPTCHA.
- Persistencia de mensajes.

Cada uno va en su propio spec.
