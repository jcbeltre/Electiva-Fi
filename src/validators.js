const MAX_TITULO = 120;

/** Valida y normaliza el título de una tarea. */
function validarTitulo(titulo) {
  if (typeof titulo !== 'string') {
    return { valido: false, error: 'El título es obligatorio' };
  }
  const valor = titulo.trim();
  if (!valor) {
    return { valido: false, error: 'El título es obligatorio' };
  }
  if (valor.length > MAX_TITULO) {
    return { valido: false, error: `El título no puede superar ${MAX_TITULO} caracteres` };
  }
  return { valido: true, valor };
}

/** Convierte un parámetro de ruta en un id entero positivo (o null). */
function parsearId(crudo) {
  const n = Number(crudo);
  return Number.isInteger(n) && n > 0 ? n : null;
}

module.exports = { validarTitulo, parsearId, MAX_TITULO };
