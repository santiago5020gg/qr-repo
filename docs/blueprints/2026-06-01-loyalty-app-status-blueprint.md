# Loyalty App - Blueprint De Estado

Fecha de congelamiento: 2026-06-01  
Rama: `master`  
Ultimo commit estable auditado: `066f169 localize owner auth errors`

## Objetivo Del Documento

Este blueprint congela el trabajo actual sin descartar archivos parciales. Resume:

1. Funcionalidad implementada y versionada.
2. Trabajo en progreso no versionado.
3. Funcionalidad pendiente.
4. TODO operativo para reanudar sin perder contexto.

## Estado Git Congelado

El codigo versionado llega hasta autenticacion y pantallas de acceso del dueno.

Cambios de implementacion parciales preservados fuera de commit:

```text
M  app/package-lock.json
M  app/package.json
M  app/server/auth/ownerSession.ts
?? app/pages/api/business/
?? app/server/business/businessSchemas.ts
?? app/server/business/businessService.ts
?? app/tests/api/business.test.ts
?? app/tests/components/business/
?? app/tests/server/business/businessSchemas.test.ts
?? app/tests/server/business/businessService.test.ts
```

Material de referencia preexistente sin versionar:

```text
?? prompt app.md
?? prompt guia dominios.md
?? referencias/
```

No se deben eliminar ni revertir estos archivos al reanudar.

## Verificacion Actual

Comandos ejecutados al congelar:

```powershell
cd app
npm test
npm run lint
npm run typecheck
npm run build
```

Resultado:

| Gate | Estado | Detalle |
| --- | --- | --- |
| `npm test` | Pasa | `113` tests pasan. |
| `npm run lint` | Pasa | Sin errores. |
| `npm run typecheck` | Pasa | Sin errores. |
| `npm run build` | Pasa | Build de produccion completo con rutas de negocio, cliente, QR, escaneo, dashboard y gestion de clientes. |

## Implementado Y Versionado

### Fundacion Next.js

- [x] Aplicacion Next.js estable `16.2.6` bajo `app/`.
- [x] Pages Router con TypeScript.
- [x] Tailwind CSS, ESLint, Vitest, Testing Library y Playwright configurados.
- [x] SWR y Zod instalados.
- [x] Scripts `test`, `test:watch`, `test:e2e`, `lint`, `typecheck`, `build`.
- [x] `.env.example` versionado.
- [x] Root directory de Vercel documentado como `app/`.
- [x] Advisories upstream moderados documentados en `app/README.md`.

### UI Compartida

- [x] `Button`, `TextField`, `LoadingState`, `ErrorState`.
- [x] Accesibilidad ARIA endurecida y cubierta por pruebas.
- [x] `LocaleSwitcher` accesible.
- [x] `AppShell` responsive reutilizable.

### Idiomas

- [x] Base bilingue Espanol/Ingles.
- [x] Cookie `loyalty_locale`.
- [x] Sincronizacion post-hidratacion compatible con SSR.
- [x] Parser tolerante de cookies y cookie `Secure` en produccion.
- [x] Landing traducida.

### Persistencia Base

- [x] Prisma `7.8.0` con generator moderno `prisma-client`.
- [x] Cliente generado bajo `app/generated/prisma/`.
- [x] Adapter PostgreSQL `@prisma/adapter-pg`.
- [x] Singleton lazy `getPrisma()`.
- [x] `GET /api/health` con `503` consistente ante fallo.
- [x] `fetcher<T>` robusto ante errores HTTP y JSON invalido.
- [x] Migracion SQL offline inicial creada.
- [ ] Aplicar migracion contra PostgreSQL real. Requiere `DATABASE_URL`.
- [x] Bloqueo validado el `2026-06-01`: `npx prisma migrate deploy` falla antes de conectar porque `DATABASE_URL` no esta configurada.

### Landing Publica

- [x] Landing responsive.
- [x] CTA `Registrarse` hacia `/registro`.
- [x] CTA `Ingresar` hacia `/ingresar`.
- [x] Preview de tarjeta localizado.
- [x] Patron container/presentational.

### Dueno: Datos Y Autenticacion

- [x] Modelos Prisma `Owner`, `OwnerSession`, `Business`, `LoyaltyProgram`.
- [x] Validacion Instagram estricta: solo `@usuario` o URL limpia de perfil.
- [x] Rechazo de query, hash, puerto, userinfo, subdominios falsos y paths extra.
- [x] Hash de password Argon2id.
- [x] Sesiones opacas con token SHA-256 en DB.
- [x] Cookie `owner_session` HTTP-only, SameSite Lax y Secure en produccion.
- [x] APIs `/api/auth/owner/register`, `/login`, `/logout`, `/me`.
- [x] Paginas `/registro` y `/ingresar`.
- [x] Formularios presentacionales y containers.
- [x] Errores de autenticacion localizados.

## Implementado En Plan 2 / Task 5

### Plan 2 / Task 5: Negocio, Logo Y Ajustes

Backend:

- [x] Dependencia `@vercel/blob` agregada localmente.
- [x] `businessSchemas.ts` con Zod e Instagram normalizado.
- [x] `businessService.ts` para leer, crear y actualizar negocio.
- [x] Generacion de `registrationToken` aleatorio.
- [x] Upload Blob publico con limite de 2 MB, imagenes unicamente y errores visibles.
- [x] API `/api/business`.
- [x] API `/api/business/logo`.
- [x] Helper `requireOwnerSession`.
- [x] Tests backend de schema, servicio y API.

Frontend:

- [x] `hooks/useBusiness.ts`.
- [x] `components/business/BusinessIdentityStep.tsx`.
- [x] `components/business/BusinessProgramStep.tsx`.
- [x] `components/business/BusinessSettingsForm.tsx`.
- [x] `containers/business/BusinessOnboardingContainer.tsx`.
- [x] `containers/business/BusinessSettingsContainer.tsx`.
- [x] `pages/configurar-negocio.tsx`.
- [x] `pages/panel/ajustes.tsx`.

Validacion del bloque:

- [x] Corregir `RequestInit.duplex` en `pages/api/business/logo.ts`.
- [x] Corregir cast del mock `ApiResponse` en `tests/api/business.test.ts`.
- [x] Crear `BusinessSettingsForm.tsx` para completar el test rojo existente.
- [x] Ejecutar y corregir `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`.
- [x] Revisar encoding UTF-8 de mensajes `Instagram no valido` en archivos parciales.
- [x] Auditar si `requireOwnerSession` debe lanzar error o devolver `null`; las APIs mantienen contrato coherente con `null` para sesion ausente.
- [x] Versionar el bloque solo cuando todos los gates pasen.

### Plan 3: Cliente, OTP Y Tarjeta

- [x] Modelos `Customer`, `Membership`, `CustomerSession`, `OtpChallenge`, `Notification`.
- [x] Migracion SQL offline `20260602000000_customer_membership_otp`.
- [x] OTP por email con expiracion de 10 minutos y maximo 5 intentos.
- [x] Adapter Resend y templates bilingues.
- [x] Registro publico desde QR de negocio.
- [x] Consentimiento Ley 81.
- [x] Sesion cliente separada.
- [x] Pantalla OTP.
- [x] Tarjeta digital movil con sellos, premio, QR SVG real e historial inicial vacio hasta que Plan 4 agregue eventos.

Validacion del bloque:

- [x] Ejecutar pruebas focalizadas de cliente, OTP, email, APIs y componentes: `17` tests pasan.
- [x] Ejecutar `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`.
- [x] Confirmar build de rutas `/unirme/[token]`, `/cliente/verificar`, `/cliente/tarjeta/[token]` y APIs de cliente.
- [x] Mantener fuera de alcance modelos y reglas de sellos de Plan 4.

### Plan 4: Sellos, QR Y Escaneo

- [x] Modelos `StampCycle`, `StampEvent`, `RewardEvent`.
- [x] Migracion SQL offline `20260602010000_stamp_cycles_rewards`.
- [x] Reglas atomicas para agregar y retirar sellos con transaccion serializable.
- [x] Reinicio automatico del ciclo al completar premio.
- [x] Emails bilingues de sello y premio con persistencia de fallos.
- [x] QR publico de negocio descargable como PNG.
- [x] QR personal del cliente hacia escaneo del dueno.
- [x] Scanner por camara con inicio explicito.
- [x] Busqueda manual de respaldo por nombre, telefono o correo.
- [x] Editor optimista de sellos con rollback y confirmacion al retirar.

Validacion del bloque:

- [x] Ejecutar pruebas focalizadas de sellos, email, QR, scanner y editor.
- [x] Ejecutar `npm test`: `107` tests pasan.
- [x] Ejecutar `npm run lint`, `npm run typecheck`, `npm run build`.
- [x] Confirmar build de rutas `/panel/mi-qr`, `/panel/escanear`, `/api/owner/memberships/lookup` y `/api/owner/memberships/[id]/stamps`.
- [x] Mantener fuera de alcance dashboard, listado de clientes, E2E y despliegue de Plan 5 y Plan 6.

## Pendiente Por Implementar

### Plan 5: Dashboard Y Clientes

- [x] Metricas del dashboard.
- [x] UI dashboard responsive.
- [x] Listado cacheado de clientes.
- [x] Busqueda, filtros y paginacion.
- [x] Detalle de cliente con historial.
- [x] Navegacion protegida completa del dueno.

Validacion del bloque:

- [x] Agregar `Membership.createdAt` y migracion SQL offline `20260602020000_membership_created_at` para filtrar altas por mes.
- [x] Implementar claves SWR estables para listado y detalle.
- [x] Revalidar dashboard, listado y detalle tras mutaciones de sellos con claves string o tupla.
- [x] Ejecutar pruebas focalizadas, `npm run lint`, `npm run typecheck` y `npm run build`.
- [x] Mantener fuera de alcance E2E y despliegue de Plan 6.

### Plan 6: E2E Y Despliegue

- [ ] Seed determinista.
- [ ] Mailbox E2E.
- [ ] Rate limits PostgreSQL para login y OTP.
- [ ] Playwright para flujos criticos.
- [ ] Checks responsive.
- [ ] `vercel.json`.
- [ ] Guia final de despliegue.
- [ ] Variables de entorno completas.
- [ ] Gate de release sobre DB desechable.

## TODO Para Reanudar

Orden recomendado:

1. [x] No modificar ni limpiar los archivos parciales actuales.
2. [x] Completar Plan 2 / Task 5 desde el estado no versionado preservado.
3. [x] Resolver los tres errores actuales de test/typecheck/build.
4. [x] Completar UI onboarding y ajustes.
5. [x] Verificar integracion real de `normalizeInstagram` en create y update.
6. [x] Ejecutar suite completa, lint, typecheck y build.
7. [x] Revisar cumplimiento y calidad del bloque de negocio.
8. [x] Crear commit unico para onboarding y ajustes.
9. [ ] Configurar PostgreSQL real y ejecutar `npx prisma migrate deploy`. Bloqueado hasta recibir `DATABASE_URL`.
10. [x] Completar Plan 3: cliente, OTP y tarjeta digital.
11. [x] Completar Plan 4: sellos, QR y escaneo.
12. [x] Completar Plan 5: dashboard y clientes.
13. [ ] Continuar Plan 6: E2E y despliegue. Fuera del alcance solicitado.

## Commits Relevantes

```text
066f169 localize owner auth errors
06a5e39 feat: add owner registration and login screens
9d7eb67 feat: add owner password authentication
7ca2a18 fix: tighten instagram profile validation
ac52466 feat: model owners businesses and loyalty programs
5bb6bef fix: localize landing preview and test shell
d9029ed fix: modernize prisma health foundation
8fb7045 fix: defer locale hydration sync
288b83d feat: add responsive landing and application shell
```

## Referencias Principales

- Diseno aprobado: `docs/superpowers/specs/2026-06-01-loyalty-app-design.md`
- Plan fundacion: `docs/superpowers/plans/2026-06-01-01-loyalty-foundation.md`
- Plan dueno y negocio: `docs/superpowers/plans/2026-06-01-02-owner-business.md`
- Plan cliente: `docs/superpowers/plans/2026-06-01-03-customer-otp-card.md`
- Plan sellos: `docs/superpowers/plans/2026-06-01-04-stamps-scanning.md`
- Plan dashboard: `docs/superpowers/plans/2026-06-01-05-dashboard-customers.md`
- Plan despliegue: `docs/superpowers/plans/2026-06-01-06-e2e-deployment.md`
