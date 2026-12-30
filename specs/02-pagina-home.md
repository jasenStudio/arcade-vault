# SPEC 02 — Página de inicio

> **Status:** Implementado
> **Depends on:** SPEC 01
> **Date:** 2026-12-30
> **Objective:** Mostrar en `/` la landing de `references/templates/home-about/`, mover la biblioteca a `/biblioteca` y actualizar la navegación.

---

## Scope

**In:**

- Home en `/`, portada de `home.jsx`: hero con siluetas, "¿Por qué Arcade Vault?", juegos disponibles, stats, actividad en vivo, precios con FAQ y CTA final.
- Animación de aparición al hacer scroll (`.reveal`).
- Biblioteca en `/biblioteca`, sin cambios de diseño ni de comportamiento.
- Nav de escritorio y móvil: "Inicio", "Biblioteca", "Salón de la Fama", "Acerca de".
- Placeholder mínimo en `/acerca-de` con el texto "PRÓXIMAMENTE".
- Enlaces de "volver a la biblioteca" y redirección de auth apuntando a `/biblioteca`.
- Estilos del home añadidos a `app/globals.css`.

**Out of scope (for future specs):**

- Contenido de "Acerca de" (`about.jsx`), incluido el formulario de contacto y sus estilos.
- Datos reales de actividad, ranking y stats.
- Cambios en textos o promesas de la plantilla.
- Cambios de diseño en el resto de pantallas.

---

## Data model

No introduce tipos ni estructuras compartidas nuevas.

- Juegos disponibles: `GAMES.slice(0, 6)` de `lib/games.ts`.
- Features, stats, últimas puntuaciones, top jugadores y FAQ: constantes locales del home, copiadas literalmente de `home.jsx`.

---

## Rutas y enlaces

| Ruta | Contenido |
| --- | --- |
| `/` | Home (nuevo) |
| `/biblioteca` | Biblioteca (antes en `/`) |
| `/acerca-de` | Placeholder |

| Origen | Destino |
| --- | --- |
| Logo, "Inicio" | `/` |
| "Biblioteca" (nav) | `/biblioteca` |
| "Acerca de" (nav) | `/acerca-de` |
| Home: "EXPLORAR JUEGOS", "VER TODOS LOS JUEGOS", "INSERTAR MONEDA" | `/biblioteca` |
| Home: "CREAR CUENTA", "EMPEZAR GRATIS" | `/auth` |
| Home: mini tarjeta | `/juegos/[id]` |
| Home: "VER SALÓN" | `/salon` |
| Detalle: volver | `/biblioteca` |
| Reproductor: "VOLVER AL VAULT" | `/biblioteca` |
| Salón: "VOLVER A LA BIBLIOTECA" | `/biblioteca` |
| Auth: enviar formulario e invitado | `/biblioteca` |

Enlace activo: "Inicio" solo en `/`; "Biblioteca" en `/biblioteca` y `/juegos/*`; "Salón de la Fama" en `/salon`; "Acerca de" en `/acerca-de`.

---

## Implementation plan

Antes de escribir código: leer en `node_modules/next/dist/docs/` las guías de `cacheComponents`, `<Link>` y `<Activity>`. Usar `/frontend-design` para la interfaz.

1. Crear `app/biblioteca/page.tsx` con `<Library />`. `/` sigue igual por ahora.
2. Cambiar a `/biblioteca` los enlaces de volver (`app/juegos/[id]/page.tsx`, `components/game-player.tsx`, `components/hall-of-fame.tsx`) y la redirección de `components/auth-form.tsx`.
3. Crear `app/acerca-de/page.tsx` (placeholder).
4. Actualizar `components/nav.tsx`: cuatro enlaces en escritorio y móvil, con estado activo.
5. Añadir a `app/globals.css` las clases del home desde `home-about/styles.css`, con su responsive.
6. Crear `components/home.tsx` con hero, siluetas y CTAs; montarlo en `app/page.tsx`.
7. Añadir las secciones "¿Por qué?" (con iconos), juegos disponibles y stats.
8. Añadir actividad en vivo, precios con FAQ y CTA final.
9. Crear `components/reveal.tsx` (cliente, `IntersectionObserver` sobre su propio `ref`) y envolver las secciones.

---

## Acceptance criteria

- [x] `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` terminan sin errores.
- [x] `/`, `/biblioteca` y `/acerca-de` cargan sin errores ni avisos de hidratación en consola.
- [x] `/` muestra hero, las cuatro secciones numeradas (`// 01` a `// 04`), stats y CTA final.
- [x] El home muestra 6 mini tarjetas; cada una abre su `/juegos/[id]`.
- [x] Cada enlace de la tabla "Rutas y enlaces" lleva a su destino.
- [x] La nav tiene los cuatro enlaces, en escritorio y en el menú móvil.
- [x] El estado activo de la nav cumple la regla descrita arriba.
- [x] `/biblioteca` conserva búsqueda, filtros y "NO HAY RESULTADOS".
- [x] Las secciones aparecen al hacer scroll, también al volver a `/` desde otra ruta.
- [x] En móvil (390px) el home no tiene scroll horizontal de página.
- [x] El home coincide visualmente con la pantalla de inicio de `arcade-vault-standalone.html`.

---

## Decisions

- **Sí:** `/biblioteca`. Coincide con el nombre del enlace.
- **No:** `/juegos` para la biblioteca.
- **Sí:** placeholder en `/acerca-de`. Evita un enlace roto.
- **No:** 404 ni enlace inerte.
- **Sí:** todos los "volver" y la redirección de auth van a `/biblioteca`. Mismo comportamiento que hoy.
- **Sí:** textos y datos mock tal cual la plantilla, aunque diga "12+ JUEGOS" (hay 8) y "Guarda tus puntuaciones" (no hay persistencia).
- **No:** ajustar textos a la realidad. Queda para cuando existan datos reales.
- **Sí:** `<Link>` en lugar de `onClick` + navegación manual. URLs reales.
- **Sí:** solo la animación de scroll como componente de cliente; el resto del home puede ser de servidor.

---

## Risks

| Riesgo | Mitigación |
| --- | --- |
| `cacheComponents`: `<Activity>` conserva el DOM y vuelve a ejecutar efectos | El observer se crea y desconecta en el efecto; probar ida y vuelta |
| `.reveal` deja contenido invisible si el observer no corre | Verificar todas las secciones en carga directa y tras navegar |
| Clases nuevas chocan con las existentes en `app/globals.css` | Añadir solo las del home; revisar las demás pantallas |

---

## What is **not** in this spec

- Página "Acerca de" real y contacto.
- Datos reales.
- Persistencia y autenticación real.

Cada uno va en su propio spec.
