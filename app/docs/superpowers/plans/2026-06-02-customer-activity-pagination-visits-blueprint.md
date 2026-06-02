# Blueprint: actividad paginada y visitas netas de clientes

**Estado general:** Fases 0 a 5 completadas. La implementacion acumulada vive en el worktree aislado `app/.worktrees/customer-activity-pagination-phase1/app`, sobre la rama `codex/customer-activity-pagination-phase1`. La puerta de calidad final esta verde.

**Objetivo:** mejorar el modal de `http://localhost:3000/panel/clientes` para que la actividad reciente muestre eventos ordenados del mas reciente al mas antiguo, con fecha y hora, textos legibles y paginacion de 30 registros. Corregir el conteo de visitas para que agregar un sello sume una visita y quitar un sello reste una visita.

**Regla de continuidad entre sesiones:** ejecutar una sola fase por sesion. Al terminar una fase, actualizar este archivo con los resultados y detener el trabajo. No iniciar la fase siguiente hasta que el usuario limpie el contexto y solicite continuar.

## Decisiones de diseno

### Definicion de visita

- Una visita neta equivale a `ADD - REMOVE` sobre todos los ciclos de una membresia.
- Completar el ultimo sello conserva esas visitas, registra la recompensa y crea el ciclo activo vacio como ocurre actualmente.
- Quitar un sello solo afecta el ciclo activo, conserva el evento historico `REMOVE` para auditoria y disminuye `totalVisits` en uno.
- `lastVisitAt` debe representar el sello agregado mas reciente que no haya sido revertido. Para derivarlo de eventos inmutables se aplicara semantica LIFO dentro de cada ciclo: cada `REMOVE` cancela el `ADD` activo mas reciente de ese ciclo.

### Actividad reciente

- La actividad es un historial inmutable compuesto por eventos de sello y recompensas.
- El modal muestra tres etiquetas en espanol:
  - `Sello agregado`
  - `Sello quitado`
  - `Recompensa dada`
- Cada fila muestra dia, mes, ano y hora local. Formato recomendado: `dd/MM/yyyy, HH:mm`.
- El orden es descendente por instante: primero el registro mas reciente.
- El modal pagina 30 registros por pagina y muestra controles `Anterior` y `Siguiente`, con estado deshabilitado cuando corresponda.
- Si dos eventos comparten el mismo instante, se usa el `id` como desempate estable para evitar saltos visibles entre recargas.

### Contrato de API

- Mantener `GET /api/owner/customers/[id]` como endpoint del modal.
- Agregar el query parameter opcional `activityPage`; el valor por defecto es `1`.
- Validar que `activityPage` sea un entero positivo. Responder `400` si es invalido.
- Extender la respuesta `customer` con:

```ts
activity: Array<{
  id: string;
  occurredAt: string;
  type: "STAMP_ADDED" | "STAMP_REMOVED" | "REWARD_DELIVERED";
}>;
activityPagination: {
  page: number;
  pageSize: 30;
  total: number;
  totalPages: number;
};
```

### Consulta de actividad

- No agregar tablas ni migraciones: `StampEvent` y `RewardEvent` ya contienen el historial requerido.
- Consultar y contar los eventos relacionados con la membresia desde Prisma.
- Combinar eventos de sellos y recompensas en el servicio, ordenar descendentemente con desempate estable y devolver solo la ventana solicitada de 30 registros.
- Mantener la autorizacion existente por `businessId` y `membershipId`.

### Actualizacion del modal

- `CustomerDetailContainer` mantiene `activityPage` en estado local y vuelve a pagina `1` cuando cambia `membershipId`.
- `useCustomerDetail` incluye `activityPage` en su key de SWR y en el query string.
- `CustomerDetailDialog` renderiza textos legibles, fecha con hora y controles de pagina.
- Despues de agregar o quitar un sello, la invalidacion SWR existente debe refrescar todas las keys de `/api/owner/customers`, incluyendo el detalle paginado abierto.

## Archivos previstos

| Archivo | Responsabilidad del cambio |
| --- | --- |
| `server/customers/customerQueryService.ts` | Calcular visitas netas y ultima visita no revertida; obtener actividad paginada y metadata. |
| `server/customers/customerSchemas.ts` | Validar `activityPage` como entero positivo. |
| `pages/api/owner/customers/[id].ts` | Parsear el query parameter y responder `400` ante paginacion invalida. |
| `hooks/useCustomerDetail.ts` | Incorporar pagina de actividad a la key SWR y a la URL. |
| `containers/customers/CustomerDetailContainer.tsx` | Administrar la pagina seleccionada del historial. |
| `components/customers/CustomerDetailDialog.tsx` | Mostrar etiquetas, fecha y hora, estado vacio y paginacion. |
| `tests/server/customers/customerQueryService.test.ts` | Cubrir visitas netas, ultima visita revertida, orden descendente y ventana de 30. |
| `tests/api/customers.test.ts` | Cubrir default, pagina valida e `activityPage` invalida en el endpoint del detalle. |
| `tests/components/customers/CustomerDetailDialog.test.tsx` | Cubrir etiquetas, fecha con hora y botones de pagina. |
| `tests/containers/customers/CustomerDetailContainer.test.tsx` | Cubrir cambio de pagina y reset al cambiar cliente. |
| `tests/e2e/stamp-cycle.spec.ts` | Cubrir que quitar sello resta visita y completar tarjeta registra recompensa visible. |

## Fases

### Fase 0: blueprint y continuidad

**Objetivo:** dejar un mapa persistente antes de modificar comportamiento.

**Subtasks:**

- Inspeccionar modelos, servicios, endpoint, hook, contenedor, modal y pruebas actuales.
- Documentar decisiones, contrato, archivos afectados y fases.
- Crear el TODO persistente.

**Criterio de cierre:** este documento existe, refleja el codigo actual y no contiene implementacion funcional.

**Parada obligatoria:** detener la sesion despues de guardar y revisar el blueprint.

### Fase 1: pruebas rojas del dominio y contrato

**Objetivo:** expresar el comportamiento esperado antes de cambiar produccion.

**Subtasks:**

- Leer la guia local relevante de Pages Router/API Routes bajo `node_modules/next/dist/docs/` antes de editar el endpoint.
- Extender `tests/server/customers/customerQueryService.test.ts` con casos para:
  - `ADD` suma una visita.
  - `REMOVE` resta una visita.
  - un ciclo completado conserva sus visitas.
  - la ultima visita ignora el `ADD` mas reciente si fue revertido.
  - actividad descendente con desempate estable.
  - pagina 1 contiene 30 registros y pagina 2 contiene el resto.
- Crear `tests/api/customers.test.ts` para el detalle:
  - omitir `activityPage` usa pagina `1`.
  - `activityPage=2` llega al servicio.
  - valores como `0`, `-1`, `abc` o multiples valores responden `400`.
- Ejecutar las pruebas enfocadas y confirmar que fallen por las capacidades ausentes.

**Criterio de cierre:** pruebas rojas enfocadas creadas y fallo esperado documentado en este TODO.

**Parada obligatoria:** detener la sesion al completar la fase 1.

### Fase 2: dominio y API paginada

**Objetivo:** hacer pasar las pruebas de servicio y endpoint.

**Subtasks:**

- Crear `server/customers/customerSchemas.ts` con el schema de `activityPage`.
- Refactorizar `server/customers/customerQueryService.ts`:
  - derivar sellos activos por ciclo;
  - derivar visitas netas;
  - derivar la ultima visita no revertida con semantica LIFO;
  - obtener conteos y eventos de actividad;
  - mezclar, ordenar y paginar a 30 registros;
  - devolver `activityPagination`.
- Actualizar `getCustomerDetail` para aceptar la pagina solicitada.
- Actualizar `pages/api/owner/customers/[id].ts` para validar el query parameter y pasar la pagina al servicio.
- Ejecutar las pruebas enfocadas de servicio y API.

**Criterio de cierre:** pruebas de dominio y API verdes; ningun cambio visual iniciado.

**Parada obligatoria:** detener la sesion al completar la fase 2.

### Fase 3: UI del modal y paginacion

**Objetivo:** mostrar el nuevo contrato en el modal de clientes.

**Subtasks:**

- Crear pruebas de componente para etiquetas traducidas, fecha con hora, vacio y controles de paginacion.
- Crear pruebas del contenedor para navegacion y reset de pagina al cambiar membresia.
- Actualizar `hooks/useCustomerDetail.ts` con `activityPage`.
- Actualizar `containers/customers/CustomerDetailContainer.tsx` con estado y callbacks de pagina.
- Actualizar `components/customers/CustomerDetailDialog.tsx`:
  - etiquetas legibles;
  - fecha y hora local;
  - mensaje de actividad vacia;
  - controles `Anterior` y `Siguiente`;
  - indicador de pagina.
- Verificar que la mutacion de sello revalide el detalle abierto y mantenga la pagina actual cuando siga siendo valida.
- Ejecutar pruebas enfocadas de componentes y contenedores.

**Criterio de cierre:** modal funcional con paginas de 30 y pruebas UI verdes.

**Parada obligatoria:** detener la sesion al completar la fase 3.

### Fase 4: flujo integrado y regresion

**Objetivo:** validar el recorrido real desde `/panel/clientes`.

**Subtasks:**

- Extender `tests/e2e/stamp-cycle.spec.ts` o agregar un spec enfocado para:
  - abrir un cliente desde `/panel/clientes`;
  - agregar sello y observar aumento de visitas;
  - quitar sello y observar disminucion de visitas;
  - completar el ultimo sello;
  - observar `Recompensa dada` con fecha y hora;
  - comprobar orden descendente;
  - comprobar navegacion entre paginas con mas de 30 eventos.
- Ejecutar Playwright contra PostgreSQL disposable con `E2E_MAILBOX_ENABLED=true`.
- Corregir solamente regresiones ligadas a esta funcionalidad.

**Criterio de cierre:** flujo E2E verde con disminucion de visitas y recompensa visible.

**Parada obligatoria:** detener la sesion al completar la fase 4.

### Fase 5: verificacion final

**Objetivo:** ejecutar la puerta de calidad completa antes de declarar terminado el trabajo.

**Subtasks:**

- Ejecutar:

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

- Ejecutar `npm run test:e2e` con PostgreSQL disposable si no se ejecuto sobre el commit final.
- Ejecutar `git diff --check`.
- Revisar que no haya secretos, cambios generados manuales ni modificaciones ajenas incorporadas.
- Actualizar este TODO con evidencia de los comandos y estado final.

**Criterio de cierre:** todos los comandos requeridos pasan o cualquier bloqueo externo queda documentado con precision.

**Parada obligatoria:** detener la sesion y entregar el resumen final.

## TODO persistente

### Estado de fases

- [x] Fase 0: blueprint y continuidad.
- [x] Fase 1: pruebas rojas del dominio y contrato.
- [x] Fase 2: dominio y API paginada.
- [x] Fase 3: UI del modal y paginacion.
- [x] Fase 4: flujo integrado y regresion.
- [x] Fase 5: verificacion final.

### Trabajo realizado

- [x] Revisado `prisma/schema.prisma`: ya existen `StampEvent`, `StampCycle` y `RewardEvent`; no se requiere migracion.
- [x] Revisado `server/stamps/stampService.ts`: `ADD`, `REMOVE`, cierre de ciclo y recompensa ya se persisten.
- [x] Revisado `server/customers/customerQueryService.ts`: `totalVisits` usa solo cantidad de `ADD`, por eso no disminuye con `REMOVE`.
- [x] Revisado `server/customers/customerQueryService.ts`: el detalle carga toda la actividad, la ordena descendentemente y no pagina.
- [x] Revisado `components/customers/CustomerDetailDialog.tsx`: muestra fecha sin hora y enum tecnico sin traduccion.
- [x] Revisado `containers/stamps/StampEditorContainer.tsx`: la invalidacion SWR ya incluye keys de clientes y debe reutilizarse.
- [x] Blueprint y TODO persistente creados.

### Proxima sesion

- [x] Trabajo terminado y verificado en el worktree `app/.worktrees/customer-activity-pagination-phase1/app`.

### Registro por fase

#### Fase 0

- **Estado:** completada.
- **Fecha:** 2026-06-02.
- **Archivos creados:** `docs/superpowers/plans/2026-06-02-customer-activity-pagination-visits-blueprint.md`.
- **Implementacion funcional:** ninguna.
- **Verificacion:** revision manual del documento contra modelos, servicios, endpoint, hook, contenedor, modal y pruebas existentes.

#### Fase 1

- **Estado:** completada.
- **Fecha:** 2026-06-02.
- **Worktree aislado:** `app/.worktrees/customer-activity-pagination-phase1` sobre la rama `codex/customer-activity-pagination-phase1`.
- **Archivos cambiados:** `tests/server/customers/customerQueryService.test.ts`, `tests/api/customers.test.ts`.
- **Guia local revisada:** `node_modules/next/dist/docs/02-pages/03-building-your-application/01-routing/07-api-routes.md`.
- **Comandos ejecutados:**

```bash
npm install --prefix .\.worktrees\customer-activity-pagination-phase1\app
npm test --prefix .\.worktrees\customer-activity-pagination-phase1\app -- tests/server/customers/customerQueryService.test.ts
npm test --prefix .\.worktrees\customer-activity-pagination-phase1\app -- tests/server/customers/customerQueryService.test.ts tests/api/customers.test.ts
```

- **Baseline:** el test enfocado existente del servicio paso con `1` test verde antes de agregar casos.
- **Resultado rojo esperado:** `13` tests ejecutados; `3` pasan y `10` fallan por capacidades ausentes.
- **Fallos documentados:**
  - `REMOVE` todavia no resta de `totalVisits`.
  - `lastVisitAt` todavia conserva el `ADD` mas reciente aunque haya sido revertido.
  - la actividad descendente todavia no desempata por `id`.
  - la actividad todavia devuelve `31` registros sin ventana de `30` ni metadata.
  - el endpoint todavia no aplica pagina por defecto, no pasa `activityPage` valido al servicio y no rechaza valores invalidos.
- **Implementacion funcional:** ninguna.

#### Fase 2

- **Estado:** completada.
- **Fecha:** 2026-06-02.
- **Archivos cambiados:** `server/customers/customerSchemas.ts`, `server/customers/customerQueryService.ts`, `pages/api/owner/customers/[id].ts`.
- **Implementacion:** `activityPage` se valida como entero positivo con default `1`; visitas usa `ADD - REMOVE`; `lastVisitAt` usa replay LIFO por ciclo; actividad se ordena por instante e `id`, pagina a `30` y devuelve metadata.
- **Comandos ejecutados:**

```bash
npm test -- tests/server/customers/customerQueryService.test.ts tests/api/customers.test.ts
npm run typecheck
git diff --check
```

- **Resultado:** `13` pruebas enfocadas verdes; typecheck verde; `git diff --check` sin errores de whitespace.

#### Fase 3

- **Estado:** completada.
- **Fecha:** 2026-06-02.
- **Worktree aislado:** `app/.worktrees/customer-activity-pagination-phase1/app` sobre la rama `codex/customer-activity-pagination-phase1`.
- **Archivos cambiados:** `hooks/useCustomerDetail.ts`, `containers/customers/CustomerDetailContainer.tsx`, `components/customers/CustomerDetailDialog.tsx`, `tests/hooks/useCustomerDetail.test.tsx`, `tests/containers/customers/CustomerDetailContainer.test.tsx`, `tests/components/customers/CustomerDetailDialog.test.tsx`.
- **Implementacion:** la pagina forma parte de la key SWR y del query string; el contenedor mantiene `activityPage` y lo reinicia al cambiar membresia; el modal muestra etiquetas legibles, fecha y hora local, estado vacio, indicador de pagina y controles deshabilitados en los limites.
- **Invalidacion SWR:** se conservo la invalidacion existente de `StampEditorContainer`; su predicado acepta las keys paginadas porque inspecciona el primer elemento `/api/owner/customers`.
- **Comandos ejecutados:**

```bash
npm test -- tests/components/customers/CustomerDetailDialog.test.tsx tests/containers/customers/CustomerDetailContainer.test.tsx tests/hooks/useCustomerDetail.test.tsx
npm test -- tests/components/customers/CustomerDetailDialog.test.tsx tests/containers/customers/CustomerDetailContainer.test.tsx tests/hooks/useCustomerDetail.test.tsx tests/containers/stamps/StampEditorContainer.test.tsx
npm test -- tests/server/customers/customerQueryService.test.ts tests/api/customers.test.ts tests/components/customers/CustomerDetailDialog.test.tsx tests/containers/customers/CustomerDetailContainer.test.tsx tests/hooks/useCustomerDetail.test.tsx tests/containers/stamps/StampEditorContainer.test.tsx
npm run typecheck
git diff --check
```

- **Resultado rojo esperado:** `6` pruebas nuevas fallaron antes de cambiar produccion por key SWR sin pagina, navegacion/reset ausentes y modal sin etiquetas, hora, vacio ni controles.
- **Resultado verde:** `20` pruebas enfocadas verdes en `6` suites; typecheck verde; `git diff --check` sin errores de whitespace.

#### Fase 4

- **Estado:** completada.
- **Fecha:** 2026-06-02.
- **Archivos cambiados:** `tests/e2e/stamp-cycle.spec.ts`, `playwright.config.ts`.
- **Implementacion:** el spec integrado parte de `/panel/clientes`, comprueba que agregar y quitar sello sube y baja visitas, completa una recompensa visible con fecha y hora, verifica orden descendente e inserta historial antiguo determinista para navegar entre dos paginas. Playwright acepta `E2E_PORT` para levantar el worktree en un puerto aislado cuando existe otro servidor local.
- **Diagnostico:** el primer intento ampliado reutilizo un servidor existente del checkout principal en el puerto `3000`, por lo que sirvio la UI anterior. Se confirmo el PID local y se ejecuto el worktree en `3100`.
- **Comandos ejecutados:**

```bash
$env:DOTENV_CONFIG_PATH='../../../.env'; npm run test:e2e -- tests/e2e/stamp-cycle.spec.ts
$env:DOTENV_CONFIG_PATH='../../../.env'; $env:E2E_PORT='3100'; npm run test:e2e -- tests/e2e/stamp-cycle.spec.ts
$env:DOTENV_CONFIG_PATH='../../../.env'; $env:E2E_PORT='3100'; npm run test:e2e
git diff --check
```

- **Resultado:** baseline previo verde con `1` spec; primer intento ampliado fallo al reutilizar el servidor ajeno; spec aislado verde; suite Playwright completa verde con `5` pruebas. `git diff --check` sin errores de whitespace, con avisos LF/CRLF de Windows.

#### Fase 5

- **Estado:** completada.
- **Fecha:** 2026-06-02.
- **Archivos cambiados:** `containers/customers/CustomerDetailContainer.tsx`, `docs/superpowers/plans/2026-06-02-customer-activity-pagination-visits-blueprint.md`.
- **Ajuste durante verificacion:** lint detecto `react-hooks/set-state-in-effect` en el reset de `activityPage`. El contenedor ahora guarda la pagina junto con su `membershipId` y deriva pagina `1` inmediatamente al cambiar de membresia, sin efecto sincronico ni carga transitoria de la pagina anterior.
- **Comandos ejecutados:**

```bash
npm test
npm run lint
npm run typecheck
npm test -- tests/containers/customers/CustomerDetailContainer.test.tsx
npm run lint
npm run typecheck
npm test
npm run build
$env:DOTENV_CONFIG_PATH='../../../.env'; $env:E2E_PORT='3100'; npm run test:e2e
git diff --check
```

- **Resultado:** `npm test` verde con `48` suites y `146` pruebas; lint verde; typecheck verde; build de produccion verde; Playwright verde con `5` pruebas; `git diff --check` sin errores de whitespace, con avisos LF/CRLF de Windows.
- **Revision final:** no se incorporaron secretos, cambios en `generated/prisma`, migraciones ni archivos de entorno. Los archivos modificados y no rastreados corresponden a la funcionalidad y a este blueprint.
