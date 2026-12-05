const { validarTitulo, parsearId, MAX_TITULO } = require('../../src/validators');

describe('validarTitulo', () => {
  test('acepta un título válido y lo recorta', () => {
    expect(validarTitulo('  Estudiar Docker  ')).toEqual({ valido: true, valor: 'Estudiar Docker' });
  });

  test.each([undefined, null, 42, {}, []])('rechaza valores que no son texto (%p)', (valor) => {
    expect(validarTitulo(valor).valido).toBe(false);
  });

  test('rechaza títulos vacíos o solo espacios', () => {
    expect(validarTitulo('').valido).toBe(false);
    expect(validarTitulo('    ').valido).toBe(false);
  });

  test('rechaza títulos demasiado largos', () => {
    expect(validarTitulo('a'.repeat(MAX_TITULO + 1)).valido).toBe(false);
    expect(validarTitulo('a'.repeat(MAX_TITULO)).valido).toBe(true);
  });
});

describe('parsearId', () => {
  test('convierte enteros positivos', () => {
    expect(parsearId('7')).toBe(7);
  });

  test.each(['0', '-1', 'abc', '1.5', '', undefined])('devuelve null para %p', (crudo) => {
    expect(parsearId(crudo)).toBeNull();
  });
});
