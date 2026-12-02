import { initNavbar } from '../components/navbar.js';
import { crearTarjetaFuente } from '../components/sourceCard.js';
import { crearSelectorEstrellas } from '../components/stars.js';
import {
  enviarCalificacionRespuesta,
  solicitarAsistenciaIncidente,
} from '../api/assist.api.js';

initNavbar();

const formulario = document.getElementById('assist-form');
const campoIncidenteId = document.getElementById('incidente-id');
const campoTopK = document.getElementById('top-k');
const campoConsulta = document.getElementById('consulta-texto');
const errorFormulario = document.getElementById('form-error');
const botonConsultar = document.getElementById('btn-consultar');

const estadoCarga = document.getElementById('estado-carga');
const estadoSinResultados = document.getElementById('estado-sin-resultados');
const mensajeSinResultados = document.getElementById('mensaje-sin-resultados');
const estadoError = document.getElementById('estado-error');
const mensajeError = document.getElementById('mensaje-error');
const panelResultado = document.getElementById('panel-resultado');

const textoRespuesta = document.getElementById('texto-respuesta');
const listaPasos = document.getElementById('lista-pasos');
const listaFuentes = document.getElementById('lista-fuentes');

const cajaCalificacion = document.getElementById('caja-calificacion');
const contenedorEstrellas = document.getElementById('contenedor-estrellas');
const campoComentario = document.getElementById('comentario-calificacion');
const botonGuardarCalificacion = document.getElementById('btn-guardar-calificacion');
const estadoCalificacion = document.getElementById('estado-calificacion');

let respuestaActualId = null;
const selectorEstrellas = crearSelectorEstrellas({ valorInicial: 0 });
contenedorEstrellas.append(selectorEstrellas.elemento);

const paramsUrl = new URLSearchParams(window.location.search);
if (paramsUrl.get('incidentId')) {
  campoIncidenteId.value = paramsUrl.get('incidentId');
}

function ocultarEstados() {
  estadoCarga.classList.add('is-hidden');
  estadoSinResultados.classList.add('is-hidden');
  estadoError.classList.add('is-hidden');
  panelResultado.classList.add('is-hidden');
  cajaCalificacion.classList.add('is-hidden');
  errorFormulario.textContent = '';
}

function limpiarNodo(nodo) {
  while (nodo.firstChild) nodo.removeChild(nodo.firstChild);
}

function mostrarResultado(datos) {
  textoRespuesta.textContent = datos.answer || '';

  limpiarNodo(listaPasos);
  const pasos = Array.isArray(datos.steps) ? datos.steps : [];
  pasos.forEach((paso) => {
    const item = document.createElement('li');
    item.textContent = paso;
    listaPasos.append(item);
  });

  limpiarNodo(listaFuentes);
  const fuentes = Array.isArray(datos.sources) ? datos.sources : [];
  fuentes.forEach((fuente) => {
    listaFuentes.append(crearTarjetaFuente(fuente));
  });

  respuestaActualId = datos.respuestaId || null;
  if (respuestaActualId) {
    selectorEstrellas.establecerValor(0);
    campoComentario.value = '';
    estadoCalificacion.textContent = '';
    cajaCalificacion.classList.remove('is-hidden');
  }

  panelResultado.classList.remove('is-hidden');
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  ocultarEstados();

  const incidenteId = Number(campoIncidenteId.value);
  const query = campoConsulta.value.trim();
  const topK = Number(campoTopK.value);

  if (!Number.isInteger(incidenteId) || incidenteId <= 0) {
    errorFormulario.textContent = 'Ingrese un ID de incidente válido.';
    return;
  }
  if (!query) {
    errorFormulario.textContent = 'La descripción del incidente no puede estar vacía.';
    return;
  }

  botonConsultar.disabled = true;
  estadoCarga.classList.remove('is-hidden');

  try {
    const respuesta = await solicitarAsistenciaIncidente(incidenteId, { query, topK });
    estadoCarga.classList.add('is-hidden');

    if (respuesta.status === 'no_results') {
      mensajeSinResultados.textContent = respuesta.message
        || 'No se encontró información suficiente en la base de conocimiento.';
      estadoSinResultados.classList.remove('is-hidden');
      return;
    }

    mostrarResultado(respuesta);
  } catch (error) {
    estadoCarga.classList.add('is-hidden');
    mensajeError.textContent = error.message || 'Ocurrió un error al consultar el asistente.';
    estadoError.classList.remove('is-hidden');
  } finally {
    botonConsultar.disabled = false;
  }
});

botonGuardarCalificacion.addEventListener('click', async () => {
  const puntuacion = selectorEstrellas.obtenerValor();
  if (!respuestaActualId || puntuacion < 1 || puntuacion > 5) {
    estadoCalificacion.textContent = 'Seleccione una calificación de 1 a 5 estrellas.';
    return;
  }

  botonGuardarCalificacion.disabled = true;
  estadoCalificacion.textContent = 'Guardando...';

  try {
    await enviarCalificacionRespuesta(respuestaActualId, {
      puntuacion,
      comentario: campoComentario.value,
    });
    estadoCalificacion.textContent = 'Calificación registrada correctamente.';
  } catch (error) {
    estadoCalificacion.textContent = error.message || 'No se pudo guardar la calificación.';
  } finally {
    botonGuardarCalificacion.disabled = false;
  }
});
