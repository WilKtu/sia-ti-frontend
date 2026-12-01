# Registro de Uso de IA (AI_USAGE) — Rol W (Developer Front)

## Herramientas de IA usadas
- Asistente de programación con IA (Gemini) para acelerar maquetación vanilla, estructura modular JS/Express, redacción técnica de artículos semilla y generación de casos de prueba unitarios y de interfaz.

## Participación
- **Frontend (`sia-ti-frontend`):** Diseño e implementación del sistema CSS (`base.css`, `components.css`, `layout.css`), cliente HTTP (`client.js`), utilidades seguras contra XSS (`textContent`), componentes (`navbar.js`, `toast.js`, `modal.js`, `table.js`), páginas (`incidentes.html`, `conocimiento.html`) y mejoras de precarga, skeletons, KPIs y atajos (`W-10`).
- **Backend (`sia-ti-back-end`):** Implementación por capas (`routes`, `controllers`, `services`, `repositories`, `dtos`, `constants`) de los módulos `catalogs` (`W-04`), `knowledge` (`W-05`) y `ratings` (`W-09`), migración SQL aditiva para `articulo_conocimiento` y pruebas automatizadas con `node --test`.
- **IA y Datos (`sia-ti-back-end` + `sia-ti-ia-n8n-db`):** Redacción de 30 artículos técnicos en `database/seed/03_articulos.sql` (`W-06`) y 36 consultas de evaluación en JSON/CSV (`W-08`: 30 con artículo esperado + 6 sin respuesta).

## Decisiones técnicas revisadas por W
- Se evitó `innerHTML` en todo el frontend usando `createElement` + `textContent` para prevenir XSS.
- Se mantuvo compatibilidad con `sql/schema.sql` de D mediante una migración SQL aditiva (`001_articulo_knowledge_fields.sql`) sin sobrescribir archivos de D ni de L.
- Los endpoints provisionales del frontend se centralizaron en `js/api/*.api.js` y `js/config.js` para alinear el prefijo `/api/v1` al integrar con el backend real.
- Se documentó explícitamente qué pruebas usaron servidores/pools simulados y qué pruebas requieren MySQL, n8n, Qdrant y Gemini reales.
