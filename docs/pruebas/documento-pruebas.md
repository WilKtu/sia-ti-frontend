# Documento de Pruebas Funcionales — SIA TI (Rol W)

> **Nota de alcance:** Las pruebas marcadas como **Aprobada (Mock / Unitaria)** fueron ejecutadas en entorno local contra mocks controlados (`mock_api.py` en frontend y `fakePool` / `fakeFetch` en `node --test` para backend) porque MySQL, n8n, Qdrant y los módulos de D y L (`index.html`, `asistente.html`, `historial.html`, `incidents` backend, `workflows/*.json`) aún no están desplegados. Las pruebas de integración real quedan **Pendientes de entorno real**.

---

## Prueba 1 — Carga inicial, navegación y visualización de incidentes
- **Objetivo:** Verificar navegación compartida y listado de incidentes con prioridades y estados.
- **Requisitos:** RF01, W-01, W-02, W-03.
- **Pasos de ejecución:**
  1. Abrir `incidentes.html` en escritorio y en viewport móvil (`375px`).
  2. Observar enlace activo en navbar, badges de prioridad/estado y tabla responsiva.
- **Resultado esperado:** Navbar consistente, enlace `Incidentes` activo, tabla cargada sin errores de consola ni scroll horizontal.
- **Resultado obtenido:** Comportamiento verificado contra `mock_api.py` (`12/12` validaciones UI pasaron, incluyendo `375px` con menú hamburguesa y tabla apilada).
- **Estado de aprobación:** Aprobada (Mock UI) / Pendiente integración real.
- **Evidencia:** Capturas en sesión del subagente de navegador (`step_2_shot_1.png`, `step_16_shot_1.png`).

## Prueba 2 — Filtros, búsqueda y creación de incidentes con validación
- **Objetivo:** Comprobar filtros por estado/búsqueda, validación cliente y creación de incidente.
- **Requisitos:** RF01, W-03.
- **Pasos de ejecución:**
  1. Filtrar por estado `Abierto`, buscar `VPN` y pulsar `Limpiar`.
  2. Abrir `Nuevo incidente`, enviar vacío y luego completar campos válidos.
  3. Verificar prevención XSS con payload `<img src=x onerror=alert(1)>` en el detalle.
- **Resultado esperado:** Filtros exactos, errores visuales bajo campos inválidos, alta exitosa y renderizado seguro con `textContent`.
- **Resultado obtenido:** Pasó contra `mock_api.py` sin errores de consola ni ejecución de `alert()`.
- **Estado de aprobación:** Aprobada (Mock UI) / Pendiente integración real.

## Prueba 3 — Consultas RAG sin respuesta en set de evaluación
- **Objetivo:** Validar que el set de evaluación contenga casos deliberadamente fuera de alcance para calibración.
- **Requisitos:** RF04, W-08.
- **Pasos de ejecución:**
  1. Revisar `sia-ti-ia-n8n-db/evaluation/evaluation-dataset.json` y `.csv`.
  2. Ejecutar validación automática de conteos, columnas y paridad JSON/CSV.
- **Resultado esperado:** ~30 consultas con artículo esperado + >= 5 consultas sin respuesta (`SIN_RESPUESTA:`).
- **Resultado obtenido:** `36` consultas validadas (`30` técnicas en 8 categorías + `6` fuera de alcance). Calibración de umbral en Qdrant/n8n pendiente de L.
- **Estado de aprobación:** Dataset validado (Python + Node) / Ejecución RAG pendiente de L (`workflows/flow2-rag.json`).

## Prueba 4 — Dashboard y métricas generales (D)
- **Objetivo:** Validar métricas y gráficas del dashboard.
- **Requisitos:** Responsabilidad de D (`index.html`, `dashboard.js`, `charts.js`).
- **Estado de aprobación:** Pendiente (archivos pertenecen a D y aún no existen en el repo).

## Prueba 5 — Consulta al asistente inteligente y fuentes (L)
- **Objetivo:** Validar flujo RAG completo con fuentes y similitud.
- **Requisitos:** Responsabilidad de L (`asistente.html`, `flow2-rag.json`).
- **Estado de aprobación:** Pendiente (archivos y flujos n8n pertenecen a L).

## Prueba 6 — Desactivar artículo y comprobar que no se utilice como fuente (W)
- **Objetivo:** Garantizar que un artículo inactivo (o sin verificar) no sea elegible como fuente ni enviado a reindexación en n8n.
- **Requisitos:** RF02, RF03, W-05, W-07.
- **Pasos de ejecución:**
  1. En `conocimiento.html`, desactivar un artículo mediante el switch y confirmar en el modal.
  2. En backend (`tests/knowledge.test.js`), crear artículo (inactivo/no verificado), activarlo, verificarlo y luego enviar `PATCH /api/v1/knowledge/:id/active` con `{ active: false }`.
  3. Consultar `GET /api/v1/knowledge/eligible` y ejecutar `POST /api/v1/knowledge/reindex`.
- **Resultado esperado:** El artículo desactivado deja de aparecer en `/knowledge/eligible` y no se incluye en el payload enviado a n8n.
- **Resultado obtenido:**
  - UI (`conocimiento.html` contra `mock_api.py`): confirmación, actualización de estado y toast verificados.
  - Backend (`node --test tests/knowledge.test.js`): artículo `#1` excluido de `/knowledge/eligible` y del payload de reindexación tras desactivarlo.
- **Estado de aprobación:** Aprobada (Mock UI + Prueba automatizada Backend con pool simulado) / Pendiente E2E con MySQL + n8n + Qdrant reales.

## Prueba 7 — Alta y edición de artículos en Base de Conocimiento (W)
- **Objetivo:** Comprobar creación, edición precargada y validaciones de artículos técnicos.
- **Requisitos:** RF02, W-05, W-07.
- **Pasos de ejecución:**
  1. Abrir `conocimiento.html`, enviar formulario vacío y luego crear artículo válido.
  2. Pulsar `Editar` en artículo existente y comprobar precarga de campos.
- **Resultado esperado:** Validación en cliente, creación en estado no elegible por defecto y edición funcional.
- **Resultado obtenido:** Verificado en UI contra `mock_api.py` y en `tests/knowledge.test.js` (`400` con DTO inválido, `201` con `activo: false`, `verificado: false`).
- **Estado de aprobación:** Aprobada (Mock UI + Prueba automatizada Backend).

## Prueba 8 — Reindexación vía backend (W)
- **Objetivo:** Confirmar que el botón `Reindexar` llama únicamente al backend y este orquesta a n8n con artículos elegibles.
- **Requisitos:** RF03, W-05, W-07.
- **Pasos de ejecución:**
  1. Pulsar `Reindexar` en `conocimiento.html` y confirmar el modal.
  2. Verificar petición `POST` al backend (sin llamadas directas a n8n desde frontend).
- **Resultado esperado:** Backend recibe solicitud, filtra solo artículos activos+verificados y reenvía al webhook n8n.
- **Resultado obtenido:** Verificado en UI contra `mock_api.py` y en `tests/knowledge.test.js`. Pendiente contra n8n + Qdrant reales.
- **Estado de aprobación:** Aprobada (Mock UI + Prueba automatizada Backend) / Pendiente E2E real.

## Prueba 9 — Historial de consultas e incidentes (L)
- **Objetivo:** Verificar listado y detalle histórico de consultas IA.
- **Requisitos:** Responsabilidad de L (`historial.html`).
- **Estado de aprobación:** Pendiente (archivos pertenecen a L).

## Prueba 10 — Calificar una respuesta y verificar persistencia (W)
- **Objetivo:** Validar `POST /api/v1/responses/:id/rating` con puntuación `1-5`, comentario opcional y bloqueo de doble calificación.
- **Requisitos:** RF08, W-09.
- **Pasos de ejecución:**
  1. Enviar `POST /api/v1/responses/10/rating` con `puntuacion: 6` (inválido).
  2. Enviar `POST /api/v1/responses/999/rating` (respuesta inexistente).
  3. Enviar `POST /api/v1/responses/10/rating` con `rating: 5` y comentario opcional.
  4. Consultar `GET /api/v1/responses/10/rating` y reintentar `POST` duplicado sobre `10`.
- **Resultado esperado:** `400` fuera de rango, `404` si no existe la respuesta, `201` al crear, `200` al leer persistencia y `409` en intento duplicado.
- **Resultado obtenido:** `tests/ratings.test.js` ejecutado con `node --test`: todas las aserciones pasaron (`201`, `200`, `400`, `404`, `409`). Pendiente de verificación sobre MySQL real (`calificacion` + `respuesta_ia`).
- **Estado de aprobación:** Aprobada (Prueba automatizada Backend con pool simulado) / Pendiente persistencia en MySQL real.
