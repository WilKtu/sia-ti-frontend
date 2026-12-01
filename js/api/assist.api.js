import { api } from './client.js';

export async function solicitarAsistenciaIncidente(incidenteId, { query, topK, threshold }) {
  const payload = { query };
  if (topK !== undefined) payload.topK = Number(topK);
  if (threshold !== undefined) payload.threshold = Number(threshold);
  return api.post(`/incidents/${incidenteId}/assist`, payload);
}

export async function buscarSemanticamente({ query, topK, threshold }) {
  const payload = { query };
  if (topK !== undefined) payload.topK = Number(topK);
  if (threshold !== undefined) payload.threshold = Number(threshold);
  return api.post('/search/semantic', payload);
}

export async function obtenerHistorialAsistencia(incidenteId) {
  return api.get(`/incidents/${incidenteId}/assist/history`);
}

export async function enviarCalificacionRespuesta(respuestaId, { puntuacion, comentario = '' }) {
  return api.post(`/responses/${respuestaId}/rating`, {
    puntuacion: Number(puntuacion),
    comentario: comentario.trim() || null,
  });
}
