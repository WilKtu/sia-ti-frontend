# Borrador de Presentación Final — SIA TI

## 1. Título y Propósito
**SIA TI — Sistema Inteligente de Análisis de Incidentes Tecnológicos y Asistencia mediante IA**
- **Problema:** Los equipos de soporte de TI pierden tiempo buscando soluciones dispersas en tickets pasados o documentos sin estructura, generando respuestas inconsistentes y escalamientos repetitivos.
- **Solución:** Plataforma web modular que centraliza el ciclo de vida de incidentes, gestiona una base de conocimiento verificada y asiste al técnico mediante búsqueda semántica y generación aumentada por recuperación (RAG) sobre fuentes trazables.

## 2. Arquitectura en 3 Repositorios
1. **Frontend (`sia-ti-frontend`):** HTML5 + CSS Design System + JavaScript ES Modules vanilla (sin build, prevención XSS con `textContent`, accesibilidad ARIA y diseño responsive).
2. **Backend (`sia-ti-back-end`):** Node.js + Express 5 + MySQL 8 (`mysql2`), validación declarativa con `express-validator` (`req.dto`), manejo centralizado de errores y cliente dedicado hacia n8n (`X-Webhook-Secret`).
3. **IA y Vector DB (`sia-ti-ia-n8n-db`):** Workflows n8n (`flow1-indexacion`, `flow2-semantic-search`, `flow2-rag`) conectados a Qdrant + Gemini, más dataset de evaluación RAG (`36` consultas).

## 3. Distribución del Equipo y Entregables de W (Developer Front)
- **D (Backend Core & Analytics):** Esquema SQL, incidentes CRUD y transiciones, historial IA, analíticas y validadores.
- **L (IA / n8n / RAG UI):** Flujos n8n, cliente/mapper n8n, endpoints `/assist` y `/search`, páginas `asistente.html` e `historial.html`.
- **W (Frontend Base, Módulos de Soporte, Semilla y Evaluación):**
  - `W-01 / W-02 / W-03`: Sistema de diseño CSS, cliente HTTP (`client.js`), utilidades seguras, componentes reutilizables (`navbar`, `table`, `modal`, `toast`), módulo `incidentes.html` alineado al contrato de D.
  - `W-04 / W-05 / W-09`: Endpoints de catálogos (`/api/categories`, `/api/users`, `/api/catalogs/constants`), CRUD de base de conocimiento + elegibilidad (`/api/knowledge`, `triggerReindex()` integrado con `ClienteN8n` y `mapearArticuloAContrato`) y calificaciones 1–5 (`/api/responses/:id/rating`).
  - `W-06 / W-07 / W-08`: Semilla de `34` artículos técnicos (`30` elegibles + `4` inactivos/sin verificar para prueba #6), interfaz `conocimiento.html` y dataset de evaluación (`30` consultas técnicas + `6` `SIN_RESPUESTA`).
  - `W-10 / W-11`: Optimizaciones UX/rendimiento y consolidación de pruebas y documentación.

## 4. Demostración Sugerida (Flujo Vivo)
1. **Registro y filtrado de incidentes (`incidentes.html`):** Mostrar alta con validación cliente+DTO (`titulo`, `descripcion`, `categoria_id`, `usuario_id`, `prioridad`), filtros combinados y transición de estado (`PATCH /api/incidents/:id/estado`).
2. **Base de conocimiento y trazabilidad (`conocimiento.html`):** Mostrar regla de elegibilidad (`activo + verificado`), desactivación de artículo (Prueba #6) y disparo de reindexación por backend hacia n8n (`POST /api/knowledge/reindex`).
3. **Asistente RAG y calificación (`asistente.html` + `historial.html`):** Consultar incidente, revisar fuentes citadas con similitud y calificar respuesta (`1–5` estrellas, bloqueo `409` ante duplicado).

## 5. Calidad, Seguridad y Resultados de Verificación
- **Seguridad:** Sin `innerHTML` en componentes UI, SQL 100% parametrizado, `.env` excluido en `.gitignore`, autenticación por cabecera `X-Webhook-Secret` hacia n8n y validación estricta de fuentes en MySQL antes de responder.
- **Pruebas automatizadas:** `14/14` suites backend pasando (`node --test`), verificación de contrato frontend en navegador (`0` errores de consola) y validación JSON/CSV de las `36` consultas de evaluación.

## 6. Siguientes Pasos para Puesta en Producción
- Merge ordenado de PRs pendientes de backend (`#13 W-06 -> #14 W-04 -> #11 W-05 -> #12 W-09`) y frontend (`fix/W-incidents-api-alignment`, `docs/W-11-pruebas-documentacion`).
- Carga secuencial de `sql/schema.sql`, `002_articulo_knowledge_fields.sql` y semillas `01`–`04` en MySQL 8, seguida de ejecución E2E con n8n + Qdrant + evidencias finales de L.
