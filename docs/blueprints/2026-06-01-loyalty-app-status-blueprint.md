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
| `npm test` | Falla | `78` tests pasan. Falla `tests/components/business/BusinessSettingsForm.test.tsx` porque `components/business/BusinessSettingsForm.tsx` aun no existe. |
| `npm run lint` | Pasa | Sin errores. |
| `npm run typecheck` | Falla | Upload parcial usa `duplex` fuera del tipo `RequestInit`; cast incompleto en `tests/api/business.test.ts`; falta `BusinessSettingsForm`. |
| `npm run build` | Falla | Mismo error de tipado de `duplex` en `pages/api/business/logo.ts`. |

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

## En Progreso No Versionado

### Plan 2 / Task 5: Negocio, Logo Y Ajustes

Backend parcial:

- [x] Dependencia `@vercel/blob` agregada localmente.
- [x] `businessSchemas.ts` parcial con Zod e Instagram normalizado.
- [x] `businessService.ts` parcial para leer, crear y actualizar negocio.
- [x] Generacion de `registrationToken` aleatorio.
- [x] Upload Blob publico parcial.
- [x] API parcial `/api/business`.
- [x] API parcial `/api/business/logo`.
- [x] Helper parcial `requireOwnerSession`.
- [x] Tests backend parciales de schema, servicio y API.

Frontend pendiente dentro del mismo task:

- [ ] `hooks/useBusiness.ts`.
- [ ] `components/business/BusinessIdentityStep.tsx`.
- [ ] `components/business/BusinessProgramStep.tsx`.
- [ ] `components/business/BusinessSettingsForm.tsx`.
- [ ] `containers/business/BusinessOnboardingContainer.tsx`.
- [ ] `containers/business/BusinessSettingsContainer.tsx`.
- [ ] `pages/configurar-negocio.tsx`.
- [ ] `pages/panel/ajustes.tsx`.

Errores conocidos que deben resolverse antes de versionar este bloque:

- [ ] Corregir `RequestInit.duplex` en `pages/api/business/logo.ts`.
- [ ] Corregir cast del mock `ApiResponse` en `tests/api/business.test.ts`.
- [ ] Crear `BusinessSettingsForm.tsx` para completar el test rojo existente.
- [ ] Ejecutar y corregir `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`.
- [ ] Revisar encoding UTF-8 de mensajes `Instagram no valido` en archivos parciales.
- [ ] Auditar si `requireOwnerSession` debe lanzar error o devolver `null`; mantener contrato coherente en APIs.
- [ ] Versionar el bloque solo cuando todos los gates pasen.

## Pendiente Por Implementar

### Plan 3: Cliente, OTP Y Tarjeta

- [ ] Modelos `Customer`, `Membership`, `CustomerSession`, `OtpChallenge`, `Notification`.
- [ ] Migracion SQL.
- [ ] OTP por email con expiracion de 10 minutos y maximo 5 intentos.
- [ ] Adapter Resend y templates bilingues.
- [ ] Registro publico desde QR de negocio.
- [ ] Consentimiento Ley 81.
- [ ] Sesion cliente separada.
- [ ] Pantalla OTP.
- [ ] Tarjeta digital movil con sellos, premio, QR e historial.

### Plan 4: Sellos, QR Y Escaneo

- [ ] Modelos `StampCycle`, `StampEvent`, `RewardEvent`.
- [ ] Reglas atomicas para agregar y retirar sellos.
- [ ] Reinicio automatico del ciclo al completar premio.
- [ ] Emails de sello y premio.
- [ ] QR publico de negocio descargable.
- [ ] QR personal del cliente.
- [ ] Scanner por camara.
- [ ] Busqueda manual de respaldo.
- [ ] Editor optimista de sellos con confirmacion al retirar.

### Plan 5: Dashboard Y Clientes

- [ ] Metricas del dashboard.
- [ ] UI dashboard responsive.
- [ ] Listado cacheado de clientes.
- [ ] Busqueda, filtros y paginacion.
- [ ] Detalle de cliente con historial.
- [ ] Navegacion protegida completa del dueno.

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

1. [ ] No modificar ni limpiar los archivos parciales actuales.
2. [ ] Completar Plan 2 / Task 5 desde el estado no versionado preservado.
3. [ ] Resolver los tres errores actuales de test/typecheck/build.
4. [ ] Completar UI onboarding y ajustes.
5. [ ] Verificar integracion real de `normalizeInstagram` en create y update.
6. [ ] Ejecutar suite completa, lint, typecheck y build.
7. [ ] Revisar cumplimiento y calidad del bloque de negocio.
8. [ ] Crear commit unico para onboarding y ajustes.
9. [ ] Configurar PostgreSQL real y ejecutar `npx prisma migrate deploy`.
10. [ ] Continuar Plan 3 en adelante.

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
