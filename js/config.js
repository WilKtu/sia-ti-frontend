/**
 * Configuracion del frontend.
 * La URL base del backend se puede cambiar sin tocar el codigo:
 *   - definiendo window.SIA_API_BASE_URL antes de cargar los modulos, o
 *   - guardando localStorage.setItem('sia_api_base_url', 'http://host:puerto').
 * No contiene credenciales.
 */
export const config = {
  API_BASE_URL:
    window.SIA_API_BASE_URL ||
    localStorage.getItem('sia_api_base_url') ||
    'http://localhost:3000',
  REQUEST_TIMEOUT_MS: 15000,
  TOKEN_STORAGE_KEY: 'sia_token',
};

/**
 * Catalogos de estado y prioridad alineados con src/utils/constantes.js del backend (D).
 */
export const INCIDENT_STATUS = {
  ABIERTO: { label: 'Abierto', badge: 'status-open' },
  EN_PROGRESO: { label: 'En progreso', badge: 'status-progress' },
  RESUELTO: { label: 'Resuelto', badge: 'status-resolved' },
  CERRADO: { label: 'Cerrado', badge: 'status-closed' },
};

export const INCIDENT_PRIORITY = {
  BAJA: { label: 'Baja', badge: 'priority-low' },
  MEDIA: { label: 'Media', badge: 'priority-medium' },
  ALTA: { label: 'Alta', badge: 'priority-high' },
  CRITICA: { label: 'Crítica', badge: 'priority-critical' },
};
