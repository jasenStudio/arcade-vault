## Arcade Vault

Es una plataforma para jugar online y competir por la mayor cantidad de puntos.

## Usa Spec Driven Design

Basado en /spec y /spec-impl

Siguiendo las buenas practicas recomendadas aquí:
https://github.com/Klerith/fernando-skills

## Skills usadas

```bash
npx skills@latest add Klerith/fernando-skills
```

## Commands

```bash
npm run dev      # dev server, http://localhost:3000
npm run build    # production build
npm run start    # serve the build
npm run lint     # ESLint (flat config); single file: npm run lint -- app/page.tsx
npx next typegen && npx tsc --noEmit   # typecheck; typegen creates route types such as LayoutProps
```
## Configuración del formulario de contacto

El formulario de `/acerca-de` envía los mensajes por correo con [Resend](https://resend.com). La app compila sin estas variables.

```bash
cp .env.template .env.local
```

| Variable | Valor |
| --- | --- |
| `RESEND_API_KEY` | API key creada en el panel de Resend |
| `CONTACT_TO_EMAIL` | Correo que recibe los mensajes |
| `CONTACT_FROM_EMAIL` | Remitente; por defecto `Arcade Vault <onboarding@resend.dev>` |

Sin un dominio verificado, Resend solo entrega al correo dueño de la cuenta: `CONTACT_TO_EMAIL` debe ser ese correo.

Reinicia `npm run dev` después de cambiar `.env.local`.
