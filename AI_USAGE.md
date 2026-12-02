# Registro de Uso de IA (AI_USAGE) — Rol W (Developer Front)

## Herramientas de IA usadas
- Asistente de programación con IA para acelerar maquetación vanilla, estructura modular JS/Express, redacción técnica de artículos semilla y generación de casos de prueba unitarios y de interfaz.

## Participación
- **Frontend (`sia-ti-frontend`):** Diseño e implementación del sistema CSS (`base.css`, `components.css`, `layout.css`), cliente HTTP (`client.js`), utilidades seguras contra XSS (`textContent`), componentes (`navbar.js`, `toast.js`, `modal.js`, `table.js`), páginas (`incidentes.html`, `conocimiento.html`) y alineación de `js/api/incidents.api.js` / `js/config.js` / `js/pages/incidentes.js` con el contrato de D.
- **Backend (`sia-ti-back-end`):** Implementación por capas (`routes`, `controllers`, `services`, `repositories`, `dtos`) de los módulos `catalogs` (`W-04`), `knowledge` (`W-05`) y `ratings` (`W-09`), adaptación de `triggerReindex()` a `crearClienteN8n().indexarArticulo(mapearArticuloAContrato(fila))`, migración SQL `sql/migrations/002_articulo_knowledge_fields.sql` (MySQL 8.0) y pruebas automatizadas con `node --test`.
- **IA y Datos (`sia-ti-back-end` + `sia-ti-ia-n8n-db`):** Redacción de `sql/seed/03_articulos.sql` (`W-06`: 30 artículos elegibles + 4 inactivos/sin verificar para prueba #6) y 36 consultas de evaluación en `evaluation/evaluation-dataset.json` y `.csv` (`W-08`: 30 con artículo esperado + 6 `SIN_RESPUESTA`).

## Decisiones técnicas revisadas por W
- Se evitó `innerHTML` en todo el frontend usando `createElement` + `textContent` para prevenir XSS.
- Se mantuvo compatibilidad con `sql/schema.sql` de D mediante la migración aditiva `sql/migrations/002_articulo_knowledge_fields.sql` (sintaxis MySQL 8.0 sin `ADD COLUMN IF NOT EXISTS`) conservando la columna exacta `verificado` que consumen `n8n.mapper.js` y `consultaIa.repository.js`.
- Se alineó `js/api/incidents.api.js` al contrato real de D (`titulo`, `descripcion`, `usuario_id`, `estado`, `PATCH /api/incidents/:id/estado`, filtros `q`, `estado`, `categoria_id`, `prioridad`, `fecha_desde`, `fecha_hasta`) y se protegió `.env` en `.gitignore`.
- Se documentó explícitamente qué pruebas usaron DTOs reales/pools simulados y qué validaciones requieren MySQL, n8n, Qdrant y Gemini en vivo.
