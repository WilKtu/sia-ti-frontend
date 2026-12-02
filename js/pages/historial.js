import { initNavbar } from '../components/navbar.js';
import { obtenerHistorialAsistencia } from '../api/assist.api.js';

initNavbar();

const formulario = document.getElementById('history-form');
const campoIncidenteId = document.getElementById('historial-incidente-id');
const botonBuscar = document.getElementById('btn-buscar-historial');

const estadoCarga = document.getElementById('historial-carga');
const estadoVacio = document.getElementById('historial-vacio');
const estadoError = document.getElementById('historial-error');
const mensajeError = document.getElementById('historial-mensaje-error');
const listaHistorial = document.getElementById('historial-lista');

function limpiarNodo(nodo) {
  while (nodo.firstChild) nodo.removeChild(nodo.firstChild);
}

function ocultarEstados() {
  estadoCarga.classList.add('is-hidden');
  estadoVacio.classList.add('is-hidden');
  estadoError.classList.add('is-hidden');
  limpiarNodo(listaHistorial);
}

function parsearRespuesta(texto) {
  if (!texto) return null;
  try {
    const parsed = JSON.parse(texto);
    return parsed.answer || texto;
  } catch {
    return texto;
  }
}

function crearTarjetaHistorial(item) {
  const tarjeta = document.createElement('article');
  tarjeta.className = 'history-item';

  const cabecera = document.createElement('div');
  cabecera.className = 'history-item__top';

  const fecha = document.createElement('span');
  fecha.textContent = item.fecha ? new Date(item.fecha).toLocaleString('es-ES') : 'Sin fecha';

  const estado = document.createElement('span');
  estado.className = 'history-item__status';
  estado.textContent = item.estado || 'Desconocido';

  cabecera.append(fecha, estado);

  const pregunta = document.createElement('p');
  pregunta.textContent = `Consulta: ${item.pregunta || ''}`;

  tarjeta.append(cabecera, pregunta);

  const textoCrudo = typeof item.respuesta === 'object' && item.respuesta !== null
    ? (item.respuesta.texto ?? item.respuesta.respuesta)
    : item.respuesta;
  const respuestaTexto = parsearRespuesta(textoCrudo);
  if (respuestaTexto) {
    const respuesta = document.createElement('p');
    respuesta.textContent = `Respuesta: ${respuestaTexto}`;
    tarjeta.append(respuesta);
  }

  const calObj = (typeof item.respuesta === 'object' && item.respuesta !== null && item.respuesta.calificacion)
    ? item.respuesta.calificacion
    : item.calificacion;
  const puntuacion = typeof calObj === 'object' && calObj !== null ? calObj.puntuacion : calObj;
  const comentario = typeof calObj === 'object' && calObj !== null ? calObj.comentario : item.comentario;
  if (puntuacion) {
    const calif = document.createElement('p');
    calif.textContent = `Calificación: ${puntuacion}/5${comentario ? ` — ${comentario}` : ''}`;
    tarjeta.append(calif);
  }

  return tarjeta;
}

async function cargarHistorial(incidenteId) {
  ocultarEstados();
  botonBuscar.disabled = true;
  estadoCarga.classList.remove('is-hidden');

  try {
    const datos = await obtenerHistorialAsistencia(incidenteId);
    estadoCarga.classList.add('is-hidden');

    const lista = Array.isArray(datos?.data)
      ? datos.data
      : Array.isArray(datos?.results) ? datos.results : [];
    if (lista.length === 0) {
      estadoVacio.classList.remove('is-hidden');
      return;
    }

    lista.forEach((item) => {
      listaHistorial.append(crearTarjetaHistorial(item));
    });
  } catch (error) {
    estadoCarga.classList.add('is-hidden');
    mensajeError.textContent = error.message || 'No se pudo cargar el historial del incidente.';
    estadoError.classList.remove('is-hidden');
  } finally {
    botonBuscar.disabled = false;
  }
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const incidenteId = Number(campoIncidenteId.value);
  if (!Number.isInteger(incidenteId) || incidenteId <= 0) {
    ocultarEstados();
    mensajeError.textContent = 'Ingrese un ID de incidente válido.';
    estadoError.classList.remove('is-hidden');
    return;
  }
  cargarHistorial(incidenteId);
});

const paramsUrl = new URLSearchParams(window.location.search);
if (paramsUrl.get('incidentId')) {
  campoIncidenteId.value = paramsUrl.get('incidentId');
  cargarHistorial(Number(paramsUrl.get('incidentId')));
}
