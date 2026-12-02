import { initNavbar } from '../components/navbar.js';
import { analyticsApi } from '../api/analytics.api.js';
import { catalogsApi } from '../api/incidents.api.js';
import { renderizarGraficoBarras, renderizarGraficoLinea } from '../components/charts.js';

initNavbar();

const formulario = document.getElementById('dashboard-filters');
const campoDesde = document.getElementById('d-desde');
const campoHasta = document.getElementById('d-hasta');
const campoCategoria = document.getElementById('d-categoria');
const campoPrioridad = document.getElementById('d-prioridad');
const campoGranularidad = document.getElementById('d-granularidad');
const botonLimpiar = document.getElementById('btn-limpiar');

const estadoCarga = document.getElementById('dash-carga');
const estadoError = document.getElementById('dash-error');
const textoError = document.getElementById('dash-error-texto');

const kpiTotal = document.getElementById('kpi-total');
const kpiTotalMeta = document.getElementById('kpi-total-meta');
const kpiTasa = document.getElementById('kpi-tasa');
const kpiTasaMeta = document.getElementById('kpi-tasa-meta');
const kpiTiempo = document.getElementById('kpi-tiempo');
const kpiTopCat = document.getElementById('kpi-top-cat');
const kpiTopCatMeta = document.getElementById('kpi-top-cat-meta');

const chartTendencia = document.getElementById('chart-tendencia');
const chartCategoria = document.getElementById('chart-categoria');
const chartPrioridad = document.getElementById('chart-prioridad');
const chartTiempoCategoria = document.getElementById('chart-tiempo-categoria');

async function cargarCategorias() {
  try {
    const categorias = await catalogsApi.categories();
    categorias.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = String(c.id);
      opt.textContent = c.name;
      campoCategoria.append(opt);
    });
  } catch {
    // El filtro de categorias es opcional si el catalogo no responde
  }
}

function pintarMetricas(datos) {
  kpiTotal.textContent = String(datos?.total ?? 0);
  const tasa = datos?.tasa_resolucion;
  kpiTasa.textContent = tasa ? `${tasa.tasa_resolucion}%` : '—';
  kpiTasaMeta.textContent = tasa ? `${tasa.resueltos} resueltos · ${tasa.pendientes} pendientes` : '';
  kpiTotalMeta.textContent = datos?.tendencia?.granularidad === 'dia' ? 'Agrupación diaria' : 'Agrupación semanal';

  const promedioGlobal = datos?.tiempo_promedio_resolucion?.global?.promedio_horas;
  kpiTiempo.textContent = promedioGlobal !== undefined && promedioGlobal !== null ? `${promedioGlobal} h` : '—';

  const top = datos?.categoria_mas_recurrente;
  kpiTopCat.textContent = top?.categoria || 'Sin datos';
  kpiTopCatMeta.textContent = top?.total !== undefined ? `${top.total} incidentes (${top.porcentaje ?? 0}%)` : '';

  renderizarGraficoLinea(chartTendencia, datos?.tendencia?.datos || []);
  renderizarGraficoBarras(chartCategoria, datos?.por_categoria || [], {
    etiquetaClave: 'categoria',
    valorClave: 'total',
    color: '#2f7bff',
  });
  renderizarGraficoBarras(chartPrioridad, datos?.por_prioridad || [], {
    etiquetaClave: 'prioridad',
    valorClave: 'total',
    color: '#22e5ff',
  });
  renderizarGraficoBarras(chartTiempoCategoria, datos?.tiempo_promedio_resolucion?.por_categoria || [], {
    etiquetaClave: 'categoria',
    valorClave: 'promedio_horas',
    sufijo: ' h',
    color: '#f59e0b',
  });
}

async function cargarDashboard() {
  estadoError.classList.add('is-hidden');
  estadoCarga.classList.remove('is-hidden');

  try {
    const datos = await analyticsApi.obtenerResumen({
      fechaDesde: campoDesde.value || undefined,
      fechaHasta: campoHasta.value || undefined,
      categoriaId: campoCategoria.value || undefined,
      prioridad: campoPrioridad.value || undefined,
      granularidad: campoGranularidad.value || 'semana',
    });
    pintarMetricas(datos);
  } catch (error) {
    textoError.textContent = error.message || 'No se pudieron cargar las métricas del dashboard.';
    estadoError.classList.remove('is-hidden');
  } finally {
    estadoCarga.classList.add('is-hidden');
  }
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  cargarDashboard();
});

botonLimpiar.addEventListener('click', () => {
  formulario.reset();
  cargarDashboard();
});

cargarCategorias();
cargarDashboard();
