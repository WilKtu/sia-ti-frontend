# Documento de Pruebas Funcionales — SIA TI (Consolidación W-11)

> **Estado de consolidación:** Al cierre de esta rama, el archivo de evidencias de L (`docs/evidencias-pruebas.md`) aún no se encontraba publicado en los repositorios remotos (`sia-ti-frontend`, `sia-ti-back-end`, `sia-ti-ia-n8n-db`). Por ello, este documento consolida los resultados **realmente ejecutados y verificados** por W en código, UI y `node --test`, diferenciando explícitamente lo validado contra contratos/mocks controlados de lo que depende de MySQL, n8n y Qdrant en vivo (no instalados en esta estación de trabajo).

---

## Prueba 1 — Carga inicial, navegación y visualización de incidentes (W)
- **Objetivo:** Verificar navegación compartida y listado inicial de incidentes consumiendo el contrato real del backend (`/api/incidents`, `/api/categories`, `/api/users`).
- **Requisitos:** RF01, W-01, W-02, W-03, W-04.
- **Pasos de ejecución:**
  1. Abrir `http://localhost:8080/incidentes.html` conectado a servidor Express en `http://localhost:3000` con los middlewares/DTOs reales de D (`validate.middleware.js`, `listIncidentsDto`, `error.middleware.js`).
  2. Verificar carga inicial de tabla, badges `ABIERTO` / `EN_PROGRESO` y catálogos en selects.
- **Resultado obtenido:** Carga HTTP 200 sin errores de consola (`0` errores), renderizado de 2 incidentes iniciales con columnas `ID`, `Título`, `Categoría`, `Prioridad`, `Estado`, `Usuario`, `Creado` y carga correcta de selectores de Categoría y Usuario.
- **Estado:** Aprobada (Navegador Chromium contra Express DTOs reales) / Pendiente E2E con MySQL real.

## Prueba 2 — Filtros, búsqueda y creación de incidentes con alineación a D (W)
- **Objetivo:** Comprobar alta (`POST /api/incidents`), filtrado (`GET /api/incidents?q&estado&categoria_id&prioridad&fecha_desde&fecha_hasta`) y cambio de estado (`PATCH /api/incidents/:id/estado`).
- **Requisitos:** RF01, W-03, alineación Step 4.
- **Pasos de ejecución:**
  1. En `incidentes.html`, pulsar `＋ Nuevo incidente` y crear incidente `#3` (`titulo`, `descripcion`, `categoria_id`, `prioridad`, `usuario_id` obligatorio).
  2. Aplicar simultáneamente filtros `#f-search="Outlook"`, `#f-status="ABIERTO"`, `#f-category="Software"`, `#f-priority="ALTA"`, `#f-from="2026-12-01"`, `#f-to="2026-12-31"` y luego pulsar `Limpiar`.
  3. Pulsar `Estado` en `#3`, elegir `Resuelto` (`RESUELTO`) y confirmar modal.
  4. Ejecutar además `verify_fe_contract.mjs` sobre `incidentsApi` para inspeccionar query params, payload y método HTTP exactos.
- **Resultado obtenido:**
  - Navegador: creación exitosa de `#3`, filtrado a `1 registro` y restauración a `3 registros` tras `Limpiar`; cambio a `Resuelto` con toast `Estado actualizado a "Resuelto".` y `0` errores de consola.
  - Verificación de contrato JS (`FE_INCIDENTS_CONTRACT_VERIFIED`): confirmó `GET /api/incidents?q=VPN&estado=ABIERTO&categoria_id=3&prioridad=ALTA&fecha_desde=2026-12-01&fecha_hasta=2026-12-31`, `POST /api/incidents` (`201`) con `{ titulo, descripcion, categoria_id, usuario_id, prioridad }` y `PATCH /api/incidents/99/estado` (`200`) con `{ estado: 'RESUELTO' }`.
- **Estado:** Aprobada (Navegador + DTOs Express reales + script de contrato) / Pendiente MySQL real.

## Prueba 3 — Consultas RAG sin respuesta en set de evaluación (W-08)
- **Objetivo:** Validar que el set de evaluación incluya consultas técnicas cubiertas y consultas deliberadamente fuera de alcance (`SIN_RESPUESTA`).
- **Requisitos:** RF04, W-08.
- **Pasos de ejecución:** Revisar `evaluation/evaluation-dataset.json` y `.csv` en `sia-ti-ia-n8n-db` (PR #2 ya mergeado en `dev`).
- **Resultado obtenido:** `36` consultas validadas (`30` en las 7 categorías oficiales de `02_categorias.sql` + `6` `SIN_RESPUESTA`).
- **Estado:** Dataset aprobado y mergeado (`PR #2` en `sia-ti-ia-n8n-db:dev`). Evidencia de calibración en Qdrant/n8n pendiente de `docs/evidencias-pruebas.md` (L).

## Prueba 4 — Dashboard y métricas generales (D)
- **Objetivo:** Validar métricas, filtros y gráficas del dashboard (`analytics.routes.js` / UI D).
- **Estado:** Pendiente de integración de `docs/evidencias-pruebas.md` (L) y vista de dashboard (D).

## Prueba 5 — Consulta al asistente inteligente y fuentes (L)
- **Objetivo:** Validar flujo RAG completo en `asistente.html` -> `/api/incidents/:id/assist` -> `flow2-rag.json`.
- **Estado:** Pendiente de `docs/evidencias-pruebas.md` (L) con n8n + Qdrant + Gemini en vivo.

## Prueba 6 — Artículo inactivo/no verificado excluido como fuente y en semilla (W-05, W-06)
- **Objetivo:** Garantizar que artículos con `activo = 0` o `verificado = 0` no sean elegibles como fuente y se envíen como `status: "inactive"` hacia n8n.
- **Requisitos:** RF02, RF03, W-05, W-06, W-07.
- **Pasos de ejecución:**
  1. Validar `sql/migrations/002_articulo_knowledge_fields.sql` (MySQL 8.0, columna `verificado`) y `sql/seed/03_articulos.sql` mediante `tests/seed.test.js`.
  2. Ejecutar `tests/knowledge.test.js`: crear artículo `#3` (`elegible: false`), activarlo, verificarlo, desactivar `#1` (`PATCH /api/knowledge/1/active` `{ active: false }`), consultar `GET /api/knowledge/eligible` y ejecutar `POST /api/knowledge/reindex`.
- **Resultado obtenido:**
  - `tests/seed.test.js`: `34` artículos válidos (`30` `PUBLICADO, activo=1, verificado=1` + `4` inactivos/no verificados `ARCHIVADO`/`BORRADOR`). Carga en MySQL local no ejecutada por ausencia de servidor MySQL en esta estación.
  - `tests/knowledge.test.js`: `#1` quedó excluido de `/api/knowledge/eligible` y `triggerReindex()` envió `{ articleId: 1, status: 'inactive' }` con cabecera `X-Webhook-Secret` mediante `ClienteN8n` + `mapearArticuloAContrato`.
- **Estado:** Aprobada (Pruebas automatizadas `node --test` con pool y `fetchImpl` simulados) / Pendiente carga en MySQL y n8n reales.

## Prueba 7 — Alta y edición de artículos en Base de Conocimiento (W-05, W-07)
- **Objetivo:** Validar creación en estado no elegible por defecto (`BORRADOR`, `activo=0`, `verificado=0`), validaciones DTO y edición.
- **Resultado obtenido:** `tests/knowledge.test.js` verificó `400` con DTO inválido y `201` con `elegible: false` en `node --test`.
- **Estado:** Aprobada (`node --test`).

## Prueba 8 — Reindexación vía backend con `ClienteN8n` y `mapearArticuloAContrato` (W-05)
- **Objetivo:** Confirmar que `triggerReindex()` en `src/services/knowledge.service.js` recorre los artículos uno por uno usando `crearClienteN8n().indexarArticulo(mapearArticuloAContrato(fila))` con `X-Webhook-Secret` y agrega estados `indexed`, `unchanged` y `removed`.
- **Resultado obtenido:** `tests/knowledge.test.js` verificó 3 llamadas individuales a `POST .../index-article` con header `X-Webhook-Secret` y contrato de 9 campos (`articleId, title, category, problem, symptoms, cause, solution, status, verified`), contabilizando `indexed: 1, unchanged: 1, removed: 1, failed: 0`.
- **Estado:** Aprobada (`node --test` con `fetchImpl` simulado) / Pendiente n8n + Qdrant reales.

## Prueba 9 — Historial de consultas e incidentes (L)
- **Objetivo:** Verificar listado y detalle en `historial.html` (`GET /api/incidents/:id/assists`).
- **Estado:** Pendiente de `docs/evidencias-pruebas.md` (L).

## Prueba 10 — Calificar una respuesta y verificar persistencia (W-09)
- **Objetivo:** Validar `POST /api/responses/:id/rating` (`1..5`, comentario opcional), `GET /api/responses/:id/rating` y rechazo `409` ante doble calificación.
- **Resultado obtenido:** `tests/ratings.test.js` pasó en `node --test` (`400` fuera de rango, `404` respuesta inexistente, `201` alta, `200` consulta, `409` duplicado).
- **Estado:** Aprobada (`node --test` con pool simulado) / Pendiente persistencia en MySQL real.

---

## Resumen de suites ejecutadas tras últimos cambios
- `sia-ti-back-end` (simulación secuencial `origin/dev` + `W-06` + `W-04` + `W-05` + `W-09`): **14/14** pruebas pasaron (`node --test tests/`), importación completa de `src/app.js` exitosa (`FULL_APP_IMPORT_OK`).
- `sia-ti-frontend`: verificación sintáctica `node --check` en todos los `.js` (`ALL_FRONTEND_JS_SYNTAX_OK`), `git check-ignore -v .env` válido, flujo UI end-to-end en Chromium (`0` errores de consola) y `FE_INCIDENTS_CONTRACT_VERIFIED`.
- `sia-ti-ia-n8n-db`: PR `#2` (`W-08`) aprobado y mergeado en `origin/dev`.
