# SPEC 01 — MVP visual de Arcade Vault

> **Status:** Implementado
> **Depends on:** —
> **Date:** 2026-12-25
> **Objective:** Implementar en Next.js todas las pantallas de `references/templates/` como MVP visual, con datos mock y sin ningún juego real.

---

## Scope

**In:**

- Navegación superior (con menú móvil) y footer comunes a todas las pantallas.
- Rutas reales:
  - `/`: biblioteca, con búsqueda por nombre, chips de categoría y estado "NO HAY RESULTADOS".
  - `/juegos/[id]`: detalle del juego y tabla de mejores puntuaciones.
  - `/juegos/[id]/jugar`: reproductor con juego simulado.
  - `/auth`: iniciar sesión, crear cuenta e invitado.
  - `/salon`: salón de la fama con pestañas por juego, podio y tabla.
- Datos mock portados de `data.jsx`.
- Sesión mock en memoria.
- Fidelidad visual a la plantilla, incluido el responsive.

**Out of scope (for future specs):**

- Juegos jugables.
- Autenticación real, incluido Google y GitHub (botones sin acción).
- Persistencia (localStorage, base de datos).
- API y puntuaciones reales.
- Tests automatizados (no hay test runner).

---

## Data model

`lib/games.ts`:

```ts
export type Category = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";

export type Game = {
  id: string;            // slug, p. ej. "bloque-buster"
  title: string;
  short: string;
  long: string;
  cat: Category;
  cover: string;         // clase CSS, p. ej. "cover-bricks"
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number;
  plays: string;
};

export type ScoreRow = { rank: number; name: string; score: number; date: string };

export const GAMES: Game[];                     // los 8 juegos; definidos en lib/games-data.ts, re-exportados aquí
export const CATS: ("TODOS" | Category)[];
export function seededScores(seed: number, count?: number): ScoreRow[];
```

Sesión mock (`components/session.tsx`, contexto de cliente):

```ts
type User = { name: string } | null;   // name: mayúsculas, máx. 10
```

Convenciones:

- Semillas iguales a la plantilla: detalle `id.length * 17 + 3` (10 filas), salón `id.length * 23 + 7` (12 filas).
- Números con `toLocaleString("es-ES")`.
- Textos de UI en español, copiados de la plantilla.

---

## Implementation plan

Antes de escribir código: leer en `node_modules/next/dist/docs/` las guías de rutas dinámicas, `cacheComponents`, `<Link>` y `<Activity>`.

1. Crear `lib/games.ts` con tipos, datos y `seededScores`.
2. Crear `components/session.tsx`, `components/nav.tsx` y `components/footer.tsx`; montarlos en `app/layout.tsx` junto a `<main className="av-main">`. Quitar el `<main>` de `app/page.tsx`.
3. Biblioteca: `components/library.tsx` y `components/game-card.tsx` (efecto tilt) en `app/page.tsx`.
4. Detalle: `app/juegos/[id]/page.tsx` con `generateStaticParams` y `notFound()` para ids desconocidos.
5. Reproductor, HUD: `app/juegos/[id]/jugar/page.tsx` y `components/game-player.tsx` con CRT, puntuación simulada, pausa y salir.
6. Reproductor, fin: modal con nombre, "GUARDAR PUNTUACIÓN" (solo muestra el aviso), jugar de nuevo y volver.
7. Auth: `app/auth/page.tsx` y `components/auth-form.tsx`, conectado a la sesión mock.
8. Salón: `app/salon/page.tsx` y `components/hall-of-fame.tsx`, con fila "tu mejor marca" si hay sesión.

Estilos: las clases ya están en `app/globals.css`; solo se ajusta si algo difiere de la plantilla.

---

## Acceptance criteria

- [ ] `npm run lint`, `npx next typegen && npx tsc --noEmit` y `npm run build` terminan sin errores.
- [ ] Las 5 rutas cargan sin errores ni avisos de hidratación en consola.
- [ ] La biblioteca muestra 8 juegos; buscar y filtrar por categoría se combinan.
- [ ] Una búsqueda sin coincidencias muestra "NO HAY RESULTADOS".
- [ ] Clic en tarjeta o en "JUGAR" abre `/juegos/[id]`.
- [ ] `/juegos/no-existe` y `/juegos/no-existe/jugar` muestran 404.
- [ ] "JUGAR AHORA" abre el reproductor y la puntuación sube sola.
- [ ] "PAUSA" detiene la puntuación y muestra "EN PAUSA"; "REANUDAR" continúa.
- [ ] "FIN" abre el modal; guardar muestra "PUNTUACIÓN GUARDADA"; "JUGAR DE NUEVO" reinicia a 0.
- [ ] Salir del reproductor y volver a entrar empieza una partida nueva.
- [ ] Enviar el formulario de auth muestra el nombre en la nav y redirige a `/`.
- [ ] Clic en el nombre cierra la sesión; "JUGAR COMO INVITADO" va a `/` sin sesión.
- [ ] Recargar la página borra la sesión.
- [ ] El salón cambia podio y tabla al cambiar de pestaña; "tu mejor marca" solo aparece con sesión.
- [ ] La nav marca "Biblioteca" en `/` y `/juegos/*`, y "Salón de la Fama" en `/salon`.
- [ ] En móvil, el menú hamburguesa abre y cierra, y se cierra al navegar.
- [ ] Cada pantalla coincide visualmente con `references/templates/Arcade Vault.html`.

---

## Decisions

- **Sí:** rutas reales de App Router. URLs compartibles.
- **No:** SPA con hash como la plantilla.
- **Sí:** simulación en el reproductor. Permite ver todos sus estados.
- **No:** reproductor estático.
- **Sí:** sesión solo en memoria.
- **No:** localStorage. La persistencia va en otro spec.
- **Sí:** un único spec. Es solo visual y comparte datos.
- **Sí:** reutilizar las clases de `app/globals.css`. La plantilla es el diseño; no se rediseña.
- **Sí:** componentes en `components/` y datos en `lib/`.

---

## Risks

| Riesgo | Mitigación |
| --- | --- |
| `cacheComponents`: `<Activity>` conserva el estado del reproductor entre navegaciones | Reiniciar la partida al reentrar y verificar que el intervalo se detiene al salir |
| `cacheComponents`: `params` o `usePathname` pueden exigir `<Suspense>` | Seguir las guías locales de Next; verificar con `npm run build` |
| Diferencias servidor/cliente causan errores de hidratación | `seededScores` es determinista; `Math.random` solo dentro de efectos |

---

## What is **not** in this spec

- Juegos reales.
- Autenticación real.
- Persistencia.
- Backend y puntuaciones reales.

Cada uno va en su propio spec.
