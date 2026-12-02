# SIA TI — Frontend

Interfaz web del **Sistema Inteligente de Análisis de Incidentes Tecnológicos y Asistencia mediante IA (SIA TI)**. Permite gestionar incidentes y artículos de conocimiento, consultar al asistente inteligente y revisar el historial de asistencia.

## Funcionalidades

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

1. Clona este repositorio y abre la carpeta con un servidor web local. Por ejemplo, puedes usar la extensión **Live Server** de VS Code y abrir `incidentes.html` o cualquier otra página. No abras los HTML directamente con `file://`, porque la aplicación utiliza módulos JavaScript.
2. Inicia el backend por separado, siguiendo las instrucciones de [`sia-ti-back-end`](https://github.com/danielAVAR/sia-ti-back-end).
3. La URL predeterminada de la API es `http://localhost:3000`. Para cambiarla, antes de cargar los módulos define `window.SIA_API_BASE_URL`, o configura en la consola del navegador:

   ```js
   localStorage.setItem('sia_api_base_url', 'http://localhost:3000');
   ```

4. Si el backend requiere autenticación, el cliente adjunta el token almacenado con la clave `sia_token` como cabecera `Authorization: Bearer`.

La URL también se define en [`js/config.js`](js/config.js). Asegúrate de que el backend permita solicitudes desde el origen del servidor local del frontend (CORS).

## Documentación relacionada

- [Presentación final y arquitectura](docs/presentacion-final.md)
- [Registro de uso de IA](AI_USAGE.md)
- [Backend `sia-ti-back-end`](https://github.com/danielAVAR/sia-ti-back-end)
- [Orquestación n8n `sia-ti-ia-n8n-db`](https://github.com/lemical07/sia-ti-ia-n8n-db)
