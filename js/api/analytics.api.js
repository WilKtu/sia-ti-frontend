import { api, unwrap } from './client.js';

export const analyticsApi = {
  async obtenerResumen({ fechaDesde, fechaHasta, categoriaId, prioridad, granularidad = 'semana' } = {}) {
    const params = {
      fecha_desde: fechaDesde,
      fecha_hasta: fechaHasta,
      categoria_id: categoriaId,
      prioridad,
      granularidad,
    };
    return unwrap(await api.get('/api/analytics/summary', { params }));
  },
};
