# SIA TI — Frontend

Interfaz web del **Sistema Inteligente de Análisis de Incidentes Tecnológicos y Asistencia mediante IA (SIA TI)**. Incluye un dashboard para consultar indicadores, permite gestionar incidentes y artículos de conocimiento, consultar al asistente inteligente y revisar el historial de asistencia.

## Funcionalidades

- **Dashboard (`index.html`):** presenta indicadores y gráficas de incidentes. Permite filtrar por fechas, categoría, prioridad y granularidad diaria o semanal.
- **Incidentes:** consulta y gestión de incidentes, con filtros y estados.
- **Base de conocimiento:** consulta y administración de artículos; los artículos activos y verificados son los que pueden servir como fuentes para la asistencia.
- **Asistente inteligente:** envía una consulta vinculada a un incidente y muestra la orientación sugerida junto con sus fuentes verificadas.
- **Historial y calificaciones:** permite consultar asistencias previas y calificar respuestas.
- **Interfaz adaptable:** componentes compartidos, mensajes de estado y formularios con validación en el cliente.

## Arquitectura y repositorios

El sistema se organiza en tres repositorios. El frontend consume la API del backend; **no** se conecta directamente a n8n, Qdrant ni Gemini.

| Componente | Repositorio | Responsabilidad y tecnologías |
|---|---|---|
| Interfaz web | [`sia-ti-frontend`](https://github.com/WilKtu/sia-ti-frontend) (este repositorio) | HTML5, CSS y JavaScript ES Modules sin framework ni proceso de compilación. |
| API y persistencia | [`sia-ti-back-end`](https://github.com/danielAVAR/sia-ti-back-end) | Backend descrito para la arquitectura del proyecto: Node.js, Express 5 y MySQL 8. Centraliza la API, la lógica de negocio y la comunicación con n8n. |
| Orquestación de IA | [`sia-ti-ia-n8n-db`](https://github.com/lemical07/sia-ti-ia-n8n-db) | Repositorio para flujos de n8n, Qdrant como base de datos vectorial y Gemini para embeddings y generación. Su README describe una estructura inicial; consulta ese repositorio para confirmar el estado actual de sus flujos. |

Flujo general: **Frontend → API backend → n8n → Qdrant/Gemini**. El backend devuelve a la interfaz la respuesta y las fuentes de conocimiento.

## Tecnologías del frontend

- **HTML5** para las páginas y formularios.
- **CSS3** organizado en hojas base, componentes, layout y estilos específicos del asistente.
- **JavaScript moderno** con módulos ES, Fetch API y sin dependencias de framework.
- **Web Storage** (`localStorage`) para el token de sesión y la configuración local de la URL de la API.

## Estructura

```text
sia-ti-frontend/
├── asistente.html             # Consulta al asistente y calificación de respuestas
├── conocimiento.html          # Base de conocimiento
├── historial.html             # Historial de asistencias
├── incidentes.html            # Gestión de incidentes
├── index.html                 # Dashboard analítico (página de inicio)
├── css/
│   ├── asistente.css          # Estilos específicos del asistente
│   ├── base.css               # Estilos y variables base
│   ├── components.css         # Componentes reutilizables
│   └── layout.css             # Estructura y distribución de páginas
├── js/
│   ├── config.js              # Configuración de API y catálogos de UI
│   ├── api/                   # Cliente HTTP y módulos de acceso a la API
│   ├── components/            # Navegación, tablas, modales, avisos y otros
│   ├── pages/                 # Lógica específica de cada página
│   └── utils/                 # Utilidades del DOM, formato y validación
└── docs/                      # Presentación y documentación de pruebas
```

## Ejecución local

### Requisitos

- Un navegador actualizado.
- Un servidor web local para servir los archivos del frontend. En VS Code se puede usar la extensión **Live Server**; no se necesita instalar paquetes de Node.js para este repositorio.
- Para ver la estructura visual y navegar entre páginas, basta con el frontend servido localmente. Para cargar datos y utilizar las funciones, también se necesita el backend de SIA TI en ejecución. El dashboard, incidentes, conocimiento e historial requieren que la API correspondiente esté disponible.
- Para utilizar la asistencia con IA y reindexar artículos también deben estar configurados y funcionando los servicios que usa el backend, incluidos n8n y sus dependencias. El frontend no se conecta directamente a n8n, Qdrant ni Gemini.

### Pasos para iniciar y verlo

1. Clona el repositorio y abre la carpeta `sia-ti-frontend` en VS Code.
2. Inicia el backend siguiendo las instrucciones de [`sia-ti-back-end`](https://github.com/danielAVAR/sia-ti-back-end). Confirma que la API esté disponible; por defecto, el frontend espera `http://localhost:3000`.
3. La URL predeterminada de la API es `http://localhost:3000`. Si el backend utiliza otra dirección, abre primero una página con Live Server, abre las herramientas de desarrollador del navegador y ejecuta en la consola:

   ```js
   localStorage.setItem('sia_api_base_url', 'http://localhost:3000');
   ```

   Cambia la URL del ejemplo por la dirección real de la API. Recarga la página para aplicar el cambio. También se puede establecer `window.SIA_API_BASE_URL` antes de cargar los módulos.
4. En VS Code, haz clic derecho en `index.html` y selecciona **Open with Live Server**. Se abrirá el **Dashboard**, que es la página de inicio. Desde el menú superior puedes navegar a Incidentes, Base de conocimiento, Asistente inteligente e Historial. También puedes abrir directamente cualquiera de los archivos `.html` desde Live Server.
5. Si el backend requiere autenticación, guarda el token de sesión en el almacenamiento local del navegador:

   ```js
   localStorage.setItem('sia_token', 'TOKEN_DE_SESION');
   ```

   El cliente HTTP lo enviará como cabecera `Authorization: Bearer`. Usa un token válido emitido por el backend.

6. Si una página muestra un error de conexión, verifica que el backend esté iniciado, que la URL configurada sea correcta y que el backend permita el origen local del frontend mediante CORS. Si la página carga pero muestra listas vacías, confirma que existan datos en la base de datos.

No abras los archivos directamente con `file://`: la aplicación utiliza módulos JavaScript y necesita servirse mediante HTTP, por ejemplo con Live Server. La URL predeterminada de la API y el tiempo de espera se definen en [`js/config.js`](js/config.js).

## Documentación relacionada

- [Presentación final y arquitectura](docs/presentacion-final.md)
- [Registro de uso de IA](AI_USAGE.md)
- [Backend `sia-ti-back-end`](https://github.com/danielAVAR/sia-ti-back-end)
- [Orquestación n8n `sia-ti-ia-n8n-db`](https://github.com/lemical07/sia-ti-ia-n8n-db)
