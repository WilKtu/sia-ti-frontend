/**
 * API de incidentes y catalogos.
 *
 * Alineada al contrato real del backend (D - incidents.dto.js / incidents.routes.js):
 *   GET   /api/incidents?q&estado&categoria_id&prioridad&fecha_desde&fecha_hasta
 *   GET   /api/incidents/:id
 *   POST  /api/incidents            { titulo, descripcion, categoria_id, usuario_id, prioridad? }
 *   PATCH /api/incidents/:id/estado { estado }
 *   GET   /api/categories           (W-04)
 *   GET   /api/users                (W-04)
 */
import { api, unwrap, unwrapList } from './client.js';

const pick = (obj, ...keys) => {
  for (const k of keys) if (obj[k] !== undefined && obj[k] !== null) return obj[k];
  return null;
};

/** Convierte un incidente del servidor a la forma que usa la UI. */
export function normalizeIncident(raw = {}) {
  const category = pick(raw, 'categoria', 'category', 'categoria_nombre', 'category_name');
  const user = pick(raw, 'usuario', 'assigned_user', 'user', 'usuario_asignado', 'assigned_to');
  const titulo = pick(raw, 'titulo', 'title') ?? '';
  const descripcion = pick(raw, 'descripcion', 'description') ?? '';
  const categoriaId =
    pick(raw, 'categoria_id', 'category_id') ??
    (category && typeof category === 'object' ? category.id : null);
  const categoriaNombre =
    category && typeof category === 'object' ? category.nombre ?? category.name ?? '' : category ?? '';
  const usuarioId =
    pick(raw, 'usuario_id', 'user_id') ??
    (user && typeof user === 'object' ? user.id : null);
  const usuarioNombre =
    user && typeof user === 'object' ? user.nombre ?? user.name ?? user.correo ?? '' : user ?? '';
  const prioridad = String(pick(raw, 'prioridad', 'priority') ?? '').toUpperCase();
  const estado = String(pick(raw, 'estado', 'status') ?? '').toUpperCase();

  return {
    id: pick(raw, 'id', 'incidente_id', 'incident_id'),
    titulo,
    title: titulo,
    descripcion,
    description: descripcion,
    categoria_id: categoriaId,
    categoryId: categoriaId,
    category: categoriaNombre,
    prioridad,
    priority: prioridad,
    estado,
    status: estado,
    usuario_id: usuarioId,
    userId: usuarioId,
    assignedTo: usuarioNombre,
    usuario: user && typeof user === 'object' ? user : null,
    createdAt: pick(raw, 'fecha_creacion', 'created_at', 'createdAt', 'fecha'),
    updatedAt: pick(raw, 'fecha_actualizacion', 'updated_at', 'updatedAt'),
    resolvedAt: pick(raw, 'fecha_resolucion', 'resolved_at'),
  };
}

export const incidentsApi = {
  async list(filters = {}) {
    const estado = filters.estado ?? filters.status;
    const prioridad = filters.prioridad ?? filters.priority;
    const params = {
      q: filters.q ?? filters.search,
      estado: estado ? String(estado).toUpperCase() : '',
      categoria_id: filters.categoria_id ?? filters.categoryId,
      prioridad: prioridad ? String(prioridad).toUpperCase() : '',
      fecha_desde: filters.fecha_desde ?? filters.from,
      fecha_hasta: filters.fecha_hasta ?? filters.to,
    };
    return unwrapList(await api.get('/api/incidents', { params })).map(normalizeIncident);
  },

  async get(id) {
    return normalizeIncident(unwrap(await api.get(`/api/incidents/${encodeURIComponent(id)}`)));
  },

  async create(payload = {}) {
    const body = {
      titulo: payload.titulo ?? payload.title,
      descripcion: payload.descripcion ?? payload.description,
      categoria_id: Number(payload.categoria_id ?? payload.category_id ?? payload.categoryId),
      usuario_id: Number(payload.usuario_id ?? payload.user_id ?? payload.userId ?? payload.assignedTo),
    };
    const prioridad = payload.prioridad ?? payload.priority;
    if (prioridad) body.prioridad = String(prioridad).toUpperCase();
    return normalizeIncident(unwrap(await api.post('/api/incidents', body)));
  },

  async updateStatus(id, estado) {
    const next = String(estado).toUpperCase();
    return normalizeIncident(
      unwrap(await api.patch(`/api/incidents/${encodeURIComponent(id)}/estado`, { estado: next })),
    );
  },
};

export const catalogsApi = {
  async categories() {
    return unwrapList(await api.get('/api/categories')).map((c) => ({
      id: pick(c, 'id', 'category_id'),
      name: pick(c, 'nombre', 'name') ?? '',
    }));
  },
  async users() {
    return unwrapList(await api.get('/api/users')).map((u) => ({
      id: pick(u, 'id', 'user_id'),
      name: pick(u, 'nombre', 'name', 'full_name', 'correo', 'email') ?? '',
    }));
  },
};
