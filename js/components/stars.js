const MAX_ESTRELLAS = 5;

export function crearSelectorEstrellas({ valorInicial = 0, alCambiar }) {
  let valorActual = valorInicial;

  const contenedor = document.createElement('div');
  contenedor.className = 'stars-rating';
  contenedor.setAttribute('role', 'radiogroup');
  contenedor.setAttribute('aria-label', 'Calificación de 1 a 5 estrellas');

  const botones = [];

  function actualizarVisual(valorResaltado) {
    botones.forEach((btn, indice) => {
      const activo = indice < valorResaltado;
      btn.classList.toggle('is-active', activo);
      btn.setAttribute('aria-checked', String(indice + 1 === valorActual));
    });
  }

  for (let i = 1; i <= MAX_ESTRELLAS; i += 1) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'stars-rating__btn';
    boton.setAttribute('role', 'radio');
    boton.setAttribute('aria-label', `${i} de ${MAX_ESTRELLAS} estrellas`);
    boton.textContent = '★';

    boton.addEventListener('mouseenter', () => actualizarVisual(i));
    boton.addEventListener('mouseleave', () => actualizarVisual(valorActual));
    boton.addEventListener('click', () => {
      valorActual = i;
      actualizarVisual(valorActual);
      if (typeof alCambiar === 'function') alCambiar(valorActual);
    });

    botones.push(boton);
    contenedor.append(boton);
  }

  actualizarVisual(valorActual);

  return {
    elemento: contenedor,
    obtenerValor: () => valorActual,
    establecerValor: (nuevoValor) => {
      valorActual = nuevoValor;
      actualizarVisual(valorActual);
    },
  };
}
