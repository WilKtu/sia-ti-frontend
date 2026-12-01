export function crearTarjetaFuente(fuente) {
  const tarjeta = document.createElement('article');
  tarjeta.className = 'source-card';

  const cabecera = document.createElement('div');
  cabecera.className = 'source-card__header';

  const titulo = document.createElement('h4');
  titulo.className = 'source-card__title';
  titulo.textContent = fuente.title || `Artículo #${fuente.articleId}`;

  const porcentaje = Math.round(Number(fuente.similarity || 0) * 100);
  const insignia = document.createElement('span');
  insignia.className = 'source-card__badge';
  insignia.textContent = `${porcentaje}% similitud`;

  cabecera.append(titulo, insignia);

  const meta = document.createElement('p');
  meta.className = 'source-card__meta';
  meta.textContent = `ID Artículo: #${fuente.articleId}${fuente.category ? ` · ${fuente.category}` : ''}`;

  tarjeta.append(cabecera, meta);
  return tarjeta;
}
