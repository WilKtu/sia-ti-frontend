const SVG_NS = 'http://www.w3.org/2000/svg';

function crearSvg(tag, attrs = {}, texto = null) {
  const nodo = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    nodo.setAttribute(k, String(v));
  }
  if (texto !== null) nodo.textContent = String(texto);
  return nodo;
}

function limpiar(contenedor) {
  while (contenedor.firstChild) contenedor.removeChild(contenedor.firstChild);
}

export function renderizarGraficoBarras(contenedor, filas, { etiquetaClave, valorClave, sufijo = '', color = '#2f7bff' }) {
  limpiar(contenedor);
  if (!Array.isArray(filas) || filas.length === 0) {
    const vacio = document.createElement('p');
    vacio.className = 'chart-empty';
    vacio.textContent = 'Sin datos para los filtros seleccionados.';
    contenedor.append(vacio);
    return;
  }

  const maximo = Math.max(...filas.map((f) => Number(f[valorClave] || 0)), 1);
  const ancho = 540;
  const alturaFila = 34;
  const alto = filas.length * alturaFila + 16;
  const margenIzq = 155;
  const margenDer = 75;
  const anchoBarraMax = ancho - margenIzq - margenDer;

  const svg = crearSvg('svg', {
    viewBox: `0 0 ${ancho} ${alto}`,
    class: 'chart-svg',
    role: 'img',
    'aria-label': 'Gráfico de barras',
  });

  filas.forEach((fila, i) => {
    const y = i * alturaFila + 10;
    const valor = Number(fila[valorClave] || 0);
    const anchoBarra = Math.max(2, (valor / maximo) * anchoBarraMax);
    const etiqueta = String(fila[etiquetaClave] ?? '');
    const etiquetaCorta = etiqueta.length > 22 ? `${etiqueta.slice(0, 20)}…` : etiqueta;

    svg.append(
      crearSvg('text', { x: margenIzq - 8, y: y + 15, 'text-anchor': 'end', class: 'chart-label' }, etiquetaCorta),
      crearSvg('rect', { x: margenIzq, y: y + 2, width: anchoBarraMax, height: 18, rx: 4, class: 'chart-track' }),
      crearSvg('rect', { x: margenIzq, y: y + 2, width: anchoBarra, height: 18, rx: 4, fill: color }),
      crearSvg('text', { x: margenIzq + anchoBarraMax + 8, y: y + 15, class: 'chart-value' }, `${valor}${sufijo}`),
    );
  });

  contenedor.append(svg);
}

export function renderizarGraficoLinea(contenedor, puntos) {
  limpiar(contenedor);
  if (!Array.isArray(puntos) || puntos.length === 0) {
    const vacio = document.createElement('p');
    vacio.className = 'chart-empty';
    vacio.textContent = 'Sin datos de tendencia para el periodo seleccionado.';
    contenedor.append(vacio);
    return;
  }

  const ancho = 620;
  const alto = 230;
  const padIzq = 44;
  const padDer = 20;
  const padSup = 20;
  const padInf = 40;
  const areaAncho = ancho - padIzq - padDer;
  const areaAlto = alto - padSup - padInf;
  const maximo = Math.max(...puntos.map((p) => Number(p.total || 0)), 1);

  const svg = crearSvg('svg', {
    viewBox: `0 0 ${ancho} ${alto}`,
    class: 'chart-svg',
    role: 'img',
    'aria-label': 'Gráfico de tendencia de incidentes',
  });

  for (let i = 0; i <= 4; i += 1) {
    const y = padSup + (areaAlto / 4) * i;
    const val = Math.round(maximo - (maximo / 4) * i);
    svg.append(
      crearSvg('line', { x1: padIzq, y1: y, x2: ancho - padDer, y2: y, class: 'chart-grid' }),
      crearSvg('text', { x: padIzq - 6, y: y + 4, 'text-anchor': 'end', class: 'chart-label' }, val),
    );
  }

  const pasoX = puntos.length > 1 ? areaAncho / (puntos.length - 1) : 0;
  const coordsTotal = puntos.map((p, i) => {
    const x = padIzq + (puntos.length > 1 ? i * pasoX : areaAncho / 2);
    const y = padSup + areaAlto - (Number(p.total || 0) / maximo) * areaAlto;
    return { x, y, periodo: p.periodo, total: Number(p.total || 0) };
  });

  const pathD = coordsTotal.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  svg.append(crearSvg('path', { d: pathD, fill: 'none', stroke: '#22e5ff', 'stroke-width': 2.5 }));

  const saltoEtiqueta = Math.max(1, Math.ceil(puntos.length / 6));
  coordsTotal.forEach((c, i) => {
    svg.append(crearSvg('circle', { cx: c.x, cy: c.y, r: 3.5, fill: '#22e5ff' }));
    if (i % saltoEtiqueta === 0 || i === coordsTotal.length - 1) {
      svg.append(crearSvg('text', { x: c.x, y: alto - 12, 'text-anchor': 'middle', class: 'chart-label' }, String(c.periodo).slice(5)));
    }
  });

  contenedor.append(svg);
}
